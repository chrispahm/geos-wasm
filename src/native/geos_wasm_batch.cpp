/* SPDX-License-Identifier: LGPL-3.0-or-later */
#include "geos_wasm_batch.h"

#define USE_UNSTABLE_GEOS_CPP_API
#include <geos/algorithm/locate/IndexedPointInAreaLocator.h>
#include <geos/algorithm/locate/PointOnGeometryLocator.h>
#include <geos/geom/Coordinate.h>
#include <geos/geom/CoordinateSequence.h>
#include <geos/geom/Geometry.h>
#include <geos/geom/GeometryFactory.h>
#include <geos/geom/LinearRing.h>
#include <geos/geom/Location.h>
#include <geos/geom/Point.h>
#include <geos/geom/Polygon.h>
#include <geos/geom/prep/PreparedGeometry.h>
#include <geos/geom/prep/PreparedPolygon.h>
#include <geos/index/strtree/TemplateSTRtree.h>

#include <algorithm>
#include <cmath>
#include <cstdlib>
#include <cstring>
#include <limits>
#include <memory>
#include <vector>

static_assert(sizeof(void*) == 4, "GEOSWASM batch functions require wasm32 pointers");
static_assert(sizeof(uintptr_t) == sizeof(uint32_t), "GEOSWASM tokens must be 32-bit");
static_assert(
    GEOS_VERSION_MAJOR == 3 && GEOS_VERSION_MINOR == 15 && GEOS_VERSION_PATCH == 1,
    "GEOSWASM direct C++ paths require the pinned GEOS 3.15.1 ABI");

namespace {

// geos_ts_c.cpp in the pinned, statically linked GEOS 3.15.1 build defines the
// public C opaque types as these exact C++ types. Crossing that boundary here
// avoids repeated C-wrapper/exception-dispatch costs in native hot loops. This
// is a build-local ABI assumption, not a portable GEOS C++ API guarantee.
using NativeGeometry = geos::geom::Geometry;
using NativePoint = geos::geom::Point;
using NativePreparedGeometry = geos::geom::prep::PreparedGeometry;
using NativeSTRtree = geos::index::strtree::TemplateSTRtree<void*>;

inline const NativeGeometry* asGeometry(const GEOSGeometry* geometry)
{
    return reinterpret_cast<const NativeGeometry*>(geometry);
}

inline GEOSGeometry* asCGeometry(NativeGeometry* geometry)
{
    return reinterpret_cast<GEOSGeometry*>(geometry);
}

inline const NativePreparedGeometry* asPreparedGeometry(
    const GEOSPreparedGeometry* geometry)
{
    return reinterpret_cast<const NativePreparedGeometry*>(geometry);
}

inline NativeSTRtree* asSTRtree(GEOSSTRtree* tree)
{
    return reinterpret_cast<NativeSTRtree*>(tree);
}

inline bool supportsDirectContains(const NativeGeometry* geometry)
{
    // Point arrays are the hottest predicate input. A same-hierarchy cast
    // avoids an additional virtual getGeometryTypeId call for every Point.
    if(dynamic_cast<const NativePoint*>(geometry) != nullptr) {
        return true;
    }
    const geos::geom::GeometryTypeId type = geometry->getGeometryTypeId();
    if(type >= geos::geom::GEOS_POINT && type <= geos::geom::GEOS_MULTIPOLYGON) {
        return true;
    }
    // convertToLineIfNeeded also linearizes curved children of collections.
    // Keep every such case on the C API so context curve parameters retain
    // exactly their existing ownership and evaluation semantics.
    return type == geos::geom::GEOS_GEOMETRYCOLLECTION &&
        !geometry->hasCurvedTypes() && !geometry->hasCurvedComponents();
}

inline const geos::geom::CoordinateXY* nonEmptyPointCoordinate(
    const NativePoint* point)
{
    const geos::geom::CoordinateSequence* coordinates = point->getCoordinatesRO();
    return coordinates->isEmpty()
        ? nullptr
        : &coordinates->getAt<geos::geom::CoordinateXY>(0);
}

// Below this batch size, building ring indexes is not worthwhile.
const uint32_t kMinIndexedContainsCount = 8;

// Indexed equivalent of GEOS's SimplePointInAreaLocator, which the unprepared
// contains predicate uses for Points. Every ring has its own index because
// counting crossings over all rings at once (as a PreparedPolygon does) gives
// different results for invalid input such as overlapping holes or polygons.
class PolygonalPointLocator {
public:
    // Returns false if the geometry must use the ordinary predicate instead.
    bool init(const NativeGeometry* geometry)
    {
        const geos::geom::GeometryTypeId type = geometry->getGeometryTypeId();
        if(type != geos::geom::GEOS_POLYGON && type != geos::geom::GEOS_MULTIPOLYGON) {
            return false;
        }
        m_envelope = geometry->getEnvelopeInternal();
        for(std::size_t i = 0; i < geometry->getNumGeometries(); ++i) {
            const auto* polygon = static_cast<const geos::geom::Polygon*>(
                geometry->getGeometryN(i));
            if(polygon->isEmpty()) {
                continue;
            }
            m_polygons.emplace_back();
            std::vector<Ring>& rings = m_polygons.back();
            rings.reserve(1 + polygon->getNumInteriorRing());
            if(!addRing(rings, polygon->getExteriorRing())) {
                return false;
            }
            for(std::size_t j = 0; j < polygon->getNumInteriorRing(); ++j) {
                if(!addRing(rings, polygon->getInteriorRingN(j))) {
                    return false;
                }
            }
        }
        return true;
    }

    bool contains(const NativePoint* point)
    {
        const geos::geom::CoordinateXY* coordinate = nonEmptyPointCoordinate(point);
        if(coordinate == nullptr || !m_envelope->covers(coordinate)) {
            return false;
        }
        for(std::vector<Ring>& rings : m_polygons) {
            const geos::geom::Location location = locateInPolygon(rings, coordinate);
            if(location != geos::geom::Location::EXTERIOR) {
                return location == geos::geom::Location::INTERIOR;
            }
        }
        return false;
    }

private:
    using Locator = geos::algorithm::locate::IndexedPointInAreaLocator;

    struct Ring {
        const geos::geom::Envelope* envelope;
        // The locator builds its index lazily on the first query.
        std::unique_ptr<Locator> locator;
    };

    static bool addRing(std::vector<Ring>& rings, const geos::geom::LinearRing* ring)
    {
        // Non-finite ordinates have no usable order in the interval index.
        const geos::geom::CoordinateSequence* coordinates = ring->getCoordinatesRO();
        for(std::size_t i = 0; i < coordinates->size(); ++i) {
            const auto& coordinate = coordinates->getAt<geos::geom::CoordinateXY>(i);
            if(!std::isfinite(coordinate.x) || !std::isfinite(coordinate.y)) {
                return false;
            }
        }
        rings.push_back({
            ring->getEnvelopeInternal(),
            std::unique_ptr<Locator>(new Locator(*ring))
        });
        return true;
    }

    static geos::geom::Location locateInPolygon(
        std::vector<Ring>& rings,
        const geos::geom::CoordinateXY* coordinate)
    {
        using geos::geom::Location;
        for(std::size_t i = 0; i < rings.size(); ++i) {
            const Location location = rings[i].envelope->covers(coordinate)
                ? rings[i].locator->locate(coordinate)
                : Location::EXTERIOR;
            if(location == Location::BOUNDARY) {
                return Location::BOUNDARY;
            }
            const bool isShell = i == 0;
            if(isShell != (location == Location::INTERIOR)) {
                // Outside the shell or inside a hole.
                return Location::EXTERIOR;
            }
        }
        return Location::INTERIOR;
    }

    const geos::geom::Envelope* m_envelope = nullptr;
    std::vector<std::vector<Ring>> m_polygons;
};

const uint32_t kNoIndex = std::numeric_limits<uint32_t>::max();
const int kPointBatchIneligible = -1;

inline double quietNaN()
{
    return std::numeric_limits<double>::quiet_NaN();
}

inline void resetBounds(double* bounds)
{
    bounds[0] = quietNaN();
    bounds[1] = quietNaN();
    bounds[2] = quietNaN();
    bounds[3] = quietNaN();
}

inline bool validItemBase(uint32_t itemBase)
{
    return itemBase != 0 && itemBase % 4 == 0;
}

inline bool tokenForIndex(uint32_t itemBase, uint32_t index, uint32_t* token)
{
    if(index > (kNoIndex - itemBase) / 4) {
        return false;
    }
    *token = itemBase + index * 4;
    return true;
}

inline bool indexForToken(
    const void* item,
    uint32_t itemBase,
    uint32_t geometryCount,
    uint32_t* index)
{
    const uint32_t token = static_cast<uint32_t>(reinterpret_cast<uintptr_t>(item));
    if(token < itemBase) {
        return false;
    }

    const uint32_t offset = token - itemBase;
    if(offset % 4 != 0) {
        return false;
    }

    const uint32_t candidate = offset / 4;
    if(candidate >= geometryCount) {
        return false;
    }

    *index = candidate;
    return true;
}

inline void* itemForToken(uint32_t token)
{
    return reinterpret_cast<void*>(static_cast<uintptr_t>(token));
}

class GeometryResultsCleanup {
public:
    GeometryResultsCleanup(
        GEOSContextHandle_t handle,
        GEOSGeometry** results,
        uint32_t count)
        : m_handle(handle), m_results(results), m_count(count), m_active(true)
    {
        if(m_results != nullptr) {
            std::fill(m_results, m_results + m_count, static_cast<GEOSGeometry*>(nullptr));
        }
    }

    ~GeometryResultsCleanup()
    {
        if(!m_active || m_results == nullptr) {
            return;
        }
        for(uint32_t i = 0; i < m_count; ++i) {
            if(m_results[i] != nullptr) {
                GEOSGeom_destroy_r(m_handle, m_results[i]);
                m_results[i] = nullptr;
            }
        }
    }

    void release()
    {
        m_active = false;
    }

private:
    GEOSContextHandle_t m_handle;
    GEOSGeometry** m_results;
    uint32_t m_count;
    bool m_active;

    GeometryResultsCleanup(const GeometryResultsCleanup&) = delete;
    GeometryResultsCleanup& operator=(const GeometryResultsCleanup&) = delete;
};

struct QueryPair {
    uint32_t queryIndex;
    uint32_t itemIndex;
};

static_assert(sizeof(QueryPair) == 2 * sizeof(uint32_t), "Query pairs must be contiguous");

struct QueryState {
    std::vector<QueryPair>* pairs;
    uint32_t queryIndex;
    uint32_t itemBase;
    bool failed;
};

void collectQueryPair(void* item, void* userdata)
{
    QueryState* state = static_cast<QueryState*>(userdata);
    if(state->failed) {
        return;
    }

    try {
        uint32_t itemIndex = 0;
        if(!indexForToken(item, state->itemBase, kNoIndex, &itemIndex)) {
            state->failed = true;
            return;
        }
        QueryPair pair = {state->queryIndex, itemIndex};
        state->pairs->push_back(pair);
    }
    catch(...) {
        // Allocation failures must not unwind through GEOS's C callback.
        state->failed = true;
    }
}

struct DistanceState {
    const GEOSGeometry* const* treeGeometries;
    uint32_t treeGeometryCount;
    uint32_t itemBase;
    bool failed;
};

int geometryDistance(
    const void* item1,
    const void* item2,
    double* distance,
    void* userdata)
{
    DistanceState* state = static_cast<DistanceState*>(userdata);
    if(state->failed || distance == nullptr) {
        return 0;
    }

    try {
        uint32_t itemIndex = 0;
        const NativeGeometry* query = asGeometry(static_cast<const GEOSGeometry*>(item2));
        if(query == nullptr ||
            !indexForToken(item1, state->itemBase, state->treeGeometryCount, &itemIndex)) {
            state->failed = true;
            return 0;
        }

        const NativeGeometry* treeGeometry = asGeometry(state->treeGeometries[itemIndex]);
        if(treeGeometry == nullptr) {
            state->failed = true;
            return 0;
        }
        *distance = treeGeometry->distance(query);
        return 1;
    }
    catch(...) {
        // Keep every GEOS exception inside the native distance callback.
        state->failed = true;
        return 0;
    }
}

} // namespace

extern "C" {

int GEOSWASMTotalBounds_r(
    GEOSContextHandle_t handle,
    const GEOSGeometry* const geometries[],
    uint32_t count,
    double bounds[4])
{
    if(bounds == nullptr) {
        return 0;
    }
    resetBounds(bounds);
    if(handle == nullptr || (count != 0 && geometries == nullptr)) {
        return 0;
    }

    try {
        double total[4] = {0.0, 0.0, 0.0, 0.0};
        bool found = false;
        for(uint32_t i = 0; i < count; ++i) {
            const NativeGeometry* geometry = asGeometry(geometries[i]);
            if(geometry == nullptr) {
                continue;
            }

            double extent[4];
            const NativePoint* point = dynamic_cast<const NativePoint*>(geometry);
            if(point != nullptr) {
                const geos::geom::CoordinateXY* coordinate =
                    nonEmptyPointCoordinate(point);
                if(coordinate == nullptr) {
                    continue;
                }
                extent[0] = extent[2] = coordinate->x;
                extent[1] = extent[3] = coordinate->y;
            }
            else {
                if(geometry->isEmpty()) {
                    continue;
                }
                const geos::geom::Envelope* envelope = geometry->getEnvelopeInternal();
                if(envelope->isNull()) {
                    // Non-empty NaN geometries have no usable extent. Avoid
                    // debug-only Envelope assertions before the NaN check below.
                    continue;
                }
                extent[0] = envelope->getMinX();
                extent[1] = envelope->getMinY();
                extent[2] = envelope->getMaxX();
                extent[3] = envelope->getMaxY();
            }
            // GEOS accepts non-empty Points with NaN ordinates. Such an extent
            // has no usable bounds and must not poison otherwise valid inputs.
            if(std::isnan(extent[0]) || std::isnan(extent[1]) ||
                std::isnan(extent[2]) || std::isnan(extent[3])) {
                continue;
            }

            if(!found) {
                std::copy(extent, extent + 4, total);
                found = true;
            }
            else {
                total[0] = std::min(total[0], extent[0]);
                total[1] = std::min(total[1], extent[1]);
                total[2] = std::max(total[2], extent[2]);
                total[3] = std::max(total[3], extent[3]);
            }
        }

        if(found) {
            std::copy(total, total + 4, bounds);
        }
        return 1;
    }
    catch(...) {
        resetBounds(bounds);
        return 0;
    }
}

int GEOSWASMReadPointCoordinates_r(
    GEOSContextHandle_t handle,
    const GEOSGeometry* const geometries[],
    uint32_t count,
    uint32_t dimensions,
    double* coordinates)
{
    if(handle == nullptr || (dimensions != 2 && dimensions != 3) ||
        (count != 0 && (geometries == nullptr || coordinates == nullptr))) {
        return 0;
    }

    try {
        for(uint32_t i = 0; i < count; ++i) {
            const NativeGeometry* geometry = asGeometry(geometries[i]);
            if(geometry == nullptr ||
                geometry->getGeometryTypeId() != geos::geom::GEOS_POINT) {
                return 0;
            }
            const NativePoint* point = static_cast<const NativePoint*>(geometry);
            if(point->isEmpty()) {
                // Shapely uses this distinct status to select its general
                // per-geometry transform fallback. Actual native errors stay 0.
                return kPointBatchIneligible;
            }

            const geos::geom::CoordinateXY* coordinate = point->getCoordinate();
            const size_t offset = static_cast<size_t>(i) * dimensions;
            coordinates[offset] = coordinate->x;
            coordinates[offset + 1] = coordinate->y;
            if(dimensions == 3) {
                coordinates[offset + 2] = point->getCoordinatesRO()->getZ(0);
            }
        }
        return 1;
    }
    catch(...) {
        return 0;
    }
}

int GEOSWASMCreatePointsFromCoordinates_r(
    GEOSContextHandle_t handle,
    const double* coordinates,
    uint32_t count,
    uint32_t dimensions,
    GEOSGeometry** results)
{
    if(results != nullptr) {
        std::fill(results, results + count, static_cast<GEOSGeometry*>(nullptr));
    }
    if(handle == nullptr || (dimensions != 2 && dimensions != 3) ||
        (count != 0 && (coordinates == nullptr || results == nullptr))) {
        return 0;
    }

    try {
        GeometryResultsCleanup cleanup(handle, results, count);
        // GEOS 3.15.1 initializes every public C context with this default
        // factory. It has SRID 0, matching both previous C API constructors.
        const geos::geom::GeometryFactory* factory =
            geos::geom::GeometryFactory::getDefaultInstance();
        for(uint32_t i = 0; i < count; ++i) {
            const size_t offset = static_cast<size_t>(i) * dimensions;
            std::unique_ptr<NativePoint> point;
            if(dimensions == 2) {
                point = factory->createPoint(geos::geom::CoordinateXY(
                    coordinates[offset], coordinates[offset + 1]));
            }
            else {
                // An explicitly XYZ sequence preserves hasZ even when Z is
                // NaN. createPoint(Coordinate) would not have that semantics.
                std::unique_ptr<geos::geom::CoordinateSequence> sequence(
                    new geos::geom::CoordinateSequence(1, 3));
                sequence->setAt(geos::geom::Coordinate(
                    coordinates[offset], coordinates[offset + 1], coordinates[offset + 2]), 0);
                point = factory->createPoint(std::move(sequence));
            }
            results[i] = asCGeometry(point.release());
        }
        cleanup.release();
        return 1;
    }
    catch(...) {
        return 0;
    }
}

int GEOSWASMArea_r(
    GEOSContextHandle_t handle,
    const GEOSGeometry* const geometries[],
    uint32_t count,
    double* areas)
{
    if(count != 0 && areas == nullptr) {
        return 0;
    }
    if(areas != nullptr) {
        std::fill(areas, areas + count, quietNaN());
    }
    if(handle == nullptr || (count != 0 && geometries == nullptr)) {
        return 0;
    }

    try {
        for(uint32_t i = 0; i < count; ++i) {
            if(geometries[i] == nullptr) {
                continue;
            }
            areas[i] = asGeometry(geometries[i])->getArea();
        }
        return 1;
    }
    catch(...) {
        if(areas != nullptr) {
            std::fill(areas, areas + count, quietNaN());
        }
        return 0;
    }
}

int GEOSWASMContains_r(
    GEOSContextHandle_t handle,
    const GEOSGeometry* left,
    const GEOSGeometry* const rightGeometries[],
    uint32_t count,
    uint8_t* results)
{
    if(count != 0 && results == nullptr) {
        return 0;
    }
    if(results != nullptr) {
        std::fill(results, results + count, static_cast<uint8_t>(0));
    }
    if(handle == nullptr || (count != 0 && rightGeometries == nullptr)) {
        return 0;
    }
    if(left == nullptr) {
        return 1;
    }

    try {
        const NativeGeometry* nativeLeft = asGeometry(left);
        const bool directLeft = supportsDirectContains(nativeLeft);
        PolygonalPointLocator pointLocator;
        const bool usePointLocator =
            count >= kMinIndexedContainsCount && pointLocator.init(nativeLeft);
        for(uint32_t i = 0; i < count; ++i) {
            const NativeGeometry* right = asGeometry(rightGeometries[i]);
            if(right == nullptr) {
                continue;
            }
            if(usePointLocator && right->getGeometryTypeId() == geos::geom::GEOS_POINT) {
                results[i] = pointLocator.contains(static_cast<const NativePoint*>(right)) ? 1 : 0;
                continue;
            }
            if(directLeft && supportsDirectContains(right)) {
                results[i] = nativeLeft->contains(right) ? 1 : 0;
                continue;
            }

            // Curved types may require context-configured linearization inside
            // convertToLineIfNeeded; retain the C API for those inputs.
            const char contains = GEOSContains_r(handle, left, rightGeometries[i]);
            if(contains == 2) {
                std::fill(results, results + count, static_cast<uint8_t>(0));
                return 0;
            }
            results[i] = contains == 1 ? 1 : 0;
        }
        return 1;
    }
    catch(...) {
        if(results != nullptr) {
            std::fill(results, results + count, static_cast<uint8_t>(0));
        }
        return 0;
    }
}

int GEOSWASMPreparedContains_r(
    GEOSContextHandle_t handle,
    const GEOSPreparedGeometry* preparedLeft,
    const GEOSGeometry* const rightGeometries[],
    uint32_t count,
    uint8_t* results)
{
    if(count != 0 && results == nullptr) {
        return 0;
    }
    if(results != nullptr) {
        std::fill(results, results + count, static_cast<uint8_t>(0));
    }
    if(handle == nullptr || (count != 0 && rightGeometries == nullptr)) {
        return 0;
    }
    if(preparedLeft == nullptr) {
        return 1;
    }

    try {
        const NativePreparedGeometry* nativeLeft = asPreparedGeometry(preparedLeft);
        const auto* preparedPolygon =
            dynamic_cast<const geos::geom::prep::PreparedPolygon*>(nativeLeft);
        const geos::geom::Envelope* leftEnvelope =
            nativeLeft->getGeometry().getEnvelopeInternal();
        for(uint32_t i = 0; i < count; ++i) {
            const NativeGeometry* right = asGeometry(rightGeometries[i]);
            if(right == nullptr) {
                continue;
            }
            if(preparedPolygon != nullptr &&
                right->getGeometryTypeId() == geos::geom::GEOS_POINT) {
                // PreparedPolygon::contains reduces to this lookup for Points.
                const geos::geom::CoordinateXY* coordinate =
                    nonEmptyPointCoordinate(static_cast<const NativePoint*>(right));
                results[i] = coordinate != nullptr && leftEnvelope->covers(coordinate) &&
                    preparedPolygon->getPointLocator()->locate(coordinate) ==
                        geos::geom::Location::INTERIOR ? 1 : 0;
                continue;
            }
            if(supportsDirectContains(right)) {
                results[i] = nativeLeft->contains(right) ? 1 : 0;
                continue;
            }

            const char contains = GEOSPreparedContains_r(handle, preparedLeft, rightGeometries[i]);
            if(contains == 2) {
                std::fill(results, results + count, static_cast<uint8_t>(0));
                return 0;
            }
            results[i] = contains == 1 ? 1 : 0;
        }
        return 1;
    }
    catch(...) {
        if(results != nullptr) {
            std::fill(results, results + count, static_cast<uint8_t>(0));
        }
        return 0;
    }
}

int GEOSWASMBufferWithParams_r(
    GEOSContextHandle_t handle,
    const GEOSGeometry* const geometries[],
    uint32_t count,
    const GEOSBufferParams* params,
    double width,
    GEOSGeometry** results)
{
    if(results != nullptr) {
        std::fill(results, results + count, static_cast<GEOSGeometry*>(nullptr));
    }
    if(handle == nullptr || params == nullptr ||
        (count != 0 && (geometries == nullptr || results == nullptr))) {
        return 0;
    }

    try {
        GeometryResultsCleanup cleanup(handle, results, count);
        for(uint32_t i = 0; i < count; ++i) {
            if(geometries[i] == nullptr) {
                return 0;
            }
            results[i] = GEOSBufferWithParams_r(handle, geometries[i], params, width);
            if(results[i] == nullptr) {
                return 0;
            }
        }
        cleanup.release();
        return 1;
    }
    catch(...) {
        return 0;
    }
}

int GEOSWASMClipByRect_r(
    GEOSContextHandle_t handle,
    const GEOSGeometry* const geometries[],
    uint32_t count,
    double xmin,
    double ymin,
    double xmax,
    double ymax,
    GEOSGeometry** results)
{
    if(results != nullptr) {
        std::fill(results, results + count, static_cast<GEOSGeometry*>(nullptr));
    }
    if(handle == nullptr ||
        (count != 0 && (geometries == nullptr || results == nullptr))) {
        return 0;
    }

    try {
        GeometryResultsCleanup cleanup(handle, results, count);
        for(uint32_t i = 0; i < count; ++i) {
            if(geometries[i] == nullptr) {
                return 0;
            }
            results[i] = GEOSClipByRect_r(handle, geometries[i], xmin, ymin, xmax, ymax);
            if(results[i] == nullptr) {
                return 0;
            }
        }
        cleanup.release();
        return 1;
    }
    catch(...) {
        return 0;
    }
}

int GEOSWASMSTRtreeInsert_r(
    GEOSContextHandle_t handle,
    GEOSSTRtree* tree,
    const GEOSGeometry* const geometries[],
    uint32_t count,
    uint32_t itemBase,
    uint32_t* insertedCount)
{
    if(insertedCount == nullptr) {
        return 0;
    }
    *insertedCount = 0;
    if(handle == nullptr || tree == nullptr || !validItemBase(itemBase) ||
        (count != 0 && geometries == nullptr)) {
        return 0;
    }

    try {
        std::vector<uint8_t> shouldInsert(count, static_cast<uint8_t>(0));
        for(uint32_t i = 0; i < count; ++i) {
            const NativeGeometry* geometry = asGeometry(geometries[i]);
            if(geometry == nullptr || geometry->isEmpty()) {
                continue;
            }

            uint32_t token = 0;
            if(!tokenForIndex(itemBase, i, &token)) {
                return 0;
            }
            shouldInsert[i] = 1;
        }

        for(uint32_t i = 0; i < count; ++i) {
            if(shouldInsert[i] == 0) {
                continue;
            }
            uint32_t token = 0;
            tokenForIndex(itemBase, i, &token);
            const NativeGeometry* geometry = asGeometry(geometries[i]);
            asSTRtree(tree)->insert(
                *geometry->getEnvelopeInternal(), itemForToken(token));
            ++*insertedCount;
        }
        return 1;
    }
    catch(...) {
        return 0;
    }
}

int GEOSWASMSTRtreeQuery_r(
    GEOSContextHandle_t handle,
    GEOSSTRtree* tree,
    const GEOSGeometry* const queryGeometries[],
    uint32_t queryCount,
    uint32_t itemBase,
    uint32_t** resultPairs,
    uint32_t* resultPairCount)
{
    if(resultPairs == nullptr || resultPairCount == nullptr) {
        return 0;
    }
    *resultPairs = nullptr;
    *resultPairCount = 0;
    if(handle == nullptr || tree == nullptr || !validItemBase(itemBase) ||
        (queryCount != 0 && queryGeometries == nullptr)) {
        return 0;
    }

    try {
        std::vector<QueryPair> pairs;
        for(uint32_t queryIndex = 0; queryIndex < queryCount; ++queryIndex) {
            const GEOSGeometry* query = queryGeometries[queryIndex];
            if(query == nullptr) {
                continue;
            }
            const char empty = GEOSisEmpty_r(handle, query);
            if(empty == 2) {
                return 0;
            }
            if(empty == 1) {
                continue;
            }

            const size_t queryStart = pairs.size();
            QueryState state = {&pairs, queryIndex, itemBase, false};
            GEOSSTRtree_query_r(handle, tree, query, collectQueryPair, &state);
            if(state.failed) {
                return 0;
            }

            std::sort(
                pairs.begin() + queryStart,
                pairs.end(),
                [](const QueryPair& a, const QueryPair& b) {
                    return a.itemIndex < b.itemIndex;
                });
        }

        if(pairs.empty()) {
            return 1;
        }
        if(pairs.size() > kNoIndex ||
            pairs.size() > std::numeric_limits<size_t>::max() / sizeof(QueryPair)) {
            return 0;
        }

        const size_t bytes = pairs.size() * sizeof(QueryPair);
        uint32_t* nativePairs = static_cast<uint32_t*>(std::malloc(bytes));
        if(nativePairs == nullptr) {
            return 0;
        }
        std::memcpy(nativePairs, pairs.data(), bytes);
        *resultPairs = nativePairs;
        *resultPairCount = static_cast<uint32_t>(pairs.size());
        return 1;
    }
    catch(...) {
        return 0;
    }
}

int GEOSWASMSTRtreeNearest_r(
    GEOSContextHandle_t handle,
    GEOSSTRtree* tree,
    const GEOSGeometry* const treeGeometries[],
    uint32_t treeGeometryCount,
    uint32_t itemBase,
    const GEOSGeometry* const queryGeometries[],
    uint32_t queryCount,
    uint32_t* resultIndices)
{
    if(resultIndices != nullptr) {
        std::fill(resultIndices, resultIndices + queryCount, kNoIndex);
    }
    if(handle == nullptr || tree == nullptr || !validItemBase(itemBase) ||
        (treeGeometryCount != 0 && treeGeometries == nullptr) ||
        (queryCount != 0 && (queryGeometries == nullptr || resultIndices == nullptr))) {
        return 0;
    }

    try {
        for(uint32_t queryIndex = 0; queryIndex < queryCount; ++queryIndex) {
            const GEOSGeometry* query = queryGeometries[queryIndex];
            if(query == nullptr) {
                continue;
            }
            const char empty = GEOSisEmpty_r(handle, query);
            if(empty == 2) {
                std::fill(resultIndices, resultIndices + queryCount, kNoIndex);
                return 0;
            }
            if(empty == 1) {
                continue;
            }

            DistanceState state = {
                treeGeometries, treeGeometryCount, itemBase, false
            };
            const void* nearest = GEOSSTRtree_nearest_generic_r(
                handle, tree, query, query, geometryDistance, &state);
            if(state.failed) {
                std::fill(resultIndices, resultIndices + queryCount, kNoIndex);
                return 0;
            }
            if(nearest == nullptr) {
                continue;
            }

            uint32_t itemIndex = 0;
            if(!indexForToken(nearest, itemBase, treeGeometryCount, &itemIndex)) {
                std::fill(resultIndices, resultIndices + queryCount, kNoIndex);
                return 0;
            }
            resultIndices[queryIndex] = itemIndex;
        }
        return 1;
    }
    catch(...) {
        if(resultIndices != nullptr) {
            std::fill(resultIndices, resultIndices + queryCount, kNoIndex);
        }
        return 0;
    }
}

} // extern "C"
