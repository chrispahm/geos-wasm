/* SPDX-License-Identifier: LGPL-3.0-or-later */
#ifndef GEOS_WASM_BATCH_H
#define GEOS_WASM_BATCH_H

#include <geos_c.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

/**
 * Native batch helpers for geos-wasm.
 *
 * These functions expose a reentrant C ABI. Hot paths use the statically
 * linked, pinned GEOS 3.15.1 C++ API where noted in the implementation; fallbacks
 * use the public GEOS C API. All counts and tokens are 32-bit and all pointers
 * are native pointers (4 bytes in wasm32, 8 in wasm64). Array elements are
 * borrowed GEOS objects owned by the caller. Functions return 1 on success and
 * 0 on failure; GEOSWASMReadPointCoordinates_r additionally returns -1 when an
 * empty Point makes a transform batch ineligible. Output arrays must be
 * ignored on failure unless a more specific reset behavior is documented below.
 *
 * Unless stated otherwise, a null array pointer is valid only when its count
 * is zero. Input and output arrays must not overlap. All non-null GEOS objects
 * must be alive, belong to the supplied context, and remain alive for the
 * duration of the call. No C++ exception is allowed to cross this C ABI.
 */

/**
 * Compute [xmin, ymin, xmax, ymax] over all geometries.
 *
 * Null and empty inputs, and extents containing any NaN ordinate, are ignored.
 * If there is no usable extent, all four outputs are NaN. On failure, all four
 * outputs are also reset to NaN.
 */
int GEOSWASMTotalBounds_r(
    GEOSContextHandle_t handle,
    const GEOSGeometry* const geometries[],
    uint32_t count,
    double bounds[4]);

/**
 * Read an array of non-empty Point geometries into interleaved coordinates.
 *
 * dimensions must be 2 (XY) or 3 (XYZ). coordinates points to caller-allocated
 * storage for count * dimensions doubles, ordered point-major. Every input
 * must be a non-null, non-empty GEOS_POINT. Null and non-Point inputs are
 * errors (0). An empty Point returns -1 to mark the batch as ineligible for the
 * specialized transform path; callers may then use a general fallback. Other
 * native errors also return 0. Output contents are unspecified after either
 * non-success status.
 */
int GEOSWASMReadPointCoordinates_r(
    GEOSContextHandle_t handle,
    const GEOSGeometry* const geometries[],
    uint32_t count,
    uint32_t dimensions,
    double* coordinates);

/**
 * Create Points from point-major interleaved XY or XYZ coordinates.
 *
 * dimensions must be 2 or 3. coordinates points to count * dimensions doubles
 * and results to caller-allocated storage for count GEOSGeometry pointers.
 * Every result slot is reset to null before validation. On success, every
 * result is a newly allocated Point owned by the caller. On failure, partial
 * results and any not-yet-transferred coordinate sequence are destroyed and
 * every result slot is null. The caller retains ownership of the result array.
 */
int GEOSWASMCreatePointsFromCoordinates_r(
    GEOSContextHandle_t handle,
    const double* coordinates,
    uint32_t count,
    uint32_t dimensions,
    GEOSGeometry** results);

/**
 * Compute one area per input geometry.
 *
 * Null inputs produce NaN. Empty and non-areal inputs follow GEOSArea_r and
 * normally produce zero. On failure, every output is reset to NaN.
 */
int GEOSWASMArea_r(
    GEOSContextHandle_t handle,
    const GEOSGeometry* const geometries[],
    uint32_t count,
    double* areas);

/**
 * Test left.contains(right[i]) for each right-hand geometry.
 *
 * A null left-hand geometry makes every result false. Null right-hand
 * geometries are false. Results are uint8_t values containing only 0 or 1.
 * On failure, every output is reset to zero.
 */
int GEOSWASMContains_r(
    GEOSContextHandle_t handle,
    const GEOSGeometry* left,
    const GEOSGeometry* const rightGeometries[],
    uint32_t count,
    uint8_t* results);

/**
 * Prepared counterpart of GEOSWASMContains_r.
 *
 * preparedLeft must be a live GEOSPreparedGeometry created from the intended
 * left-hand geometry in the same context. Null handling and output reset
 * behavior are identical to GEOSWASMContains_r.
 */
int GEOSWASMPreparedContains_r(
    GEOSContextHandle_t handle,
    const GEOSPreparedGeometry* preparedLeft,
    const GEOSGeometry* const rightGeometries[],
    uint32_t count,
    uint8_t* results);

/**
 * Buffer every input geometry with shared params and width.
 *
 * Preconditions: params is non-null and every input geometry is non-null.
 * Empty geometries are accepted. results points to caller-allocated storage
 * for count GEOSGeometry pointers and is zeroed before processing.
 * A null input is treated as an error rather than being passed to GEOS.
 *
 * On success, every result is a newly allocated geometry owned by the caller;
 * destroy each with GEOSGeom_destroy[_r]. On failure, all partially created
 * result geometries are destroyed and every result slot is reset to null.
 * The caller retains ownership of the result pointer array itself.
 */
int GEOSWASMBufferWithParams_r(
    GEOSContextHandle_t handle,
    const GEOSGeometry* const geometries[],
    uint32_t count,
    const GEOSBufferParams* params,
    double width,
    GEOSGeometry** results);

/**
 * Clip every input geometry by the supplied rectangle.
 *
 * Input, empty-geometry, ownership, cleanup, and result-array rules are the
 * same as for GEOSWASMBufferWithParams_r. Rectangle validation is delegated
 * to GEOSClipByRect_r.
 */
int GEOSWASMClipByRect_r(
    GEOSContextHandle_t handle,
    const GEOSGeometry* const geometries[],
    uint32_t count,
    double xmin,
    double ymin,
    double xmax,
    double ymax,
    GEOSGeometry** results);

/**
 * Bulk-insert original geometries into an STRtree using address-sized tokens.
 *
 * itemBase must be non-null and four-byte aligned. For original index i, the
 * inserted item pointer is the numeric token itemBase + i * 4. The
 * helper does not read from or write to token memory; the caller typically
 * reserves count * 4 bytes so these tokens cannot collide with other uses.
 * Null and empty geometries are skipped. Every other original position,
 * including duplicate geometry pointers, receives its own token.
 *
 * insertedCount receives the number of inserted items. Validation is completed
 * before insertion starts. The tree does not take ownership of geometries or
 * token memory; both must remain valid as required by the caller's token use.
 */
int GEOSWASMSTRtreeInsert_r(
    GEOSContextHandle_t handle,
    GEOSSTRtree* tree,
    const GEOSGeometry* const geometries[],
    uint32_t count,
    uintptr_t itemBase,
    uint32_t* insertedCount);

/**
 * Query an STRtree with all query envelopes, without JavaScript callbacks.
 *
 * itemBase must be the same base used for GEOSWASMSTRtreeInsert_r, and the
 * tree must contain only compatible tokens. Null and empty queries are
 * skipped. Matches are query-major and sorted by original tree-item index
 * within each query. Duplicate tree entries remain distinct results.
 *
 * On success, resultPairs receives a malloc-allocated array of
 * 2 * resultPairCount uint32_t values: [queryIndex, treeItemIndex, ...].
 * The caller owns this contiguous buffer and must free it with Module._free,
 * GEOSFree, or GEOSFree_r. resultPairCount counts pairs, not uint32_t values.
 * With no matches, resultPairs is null and resultPairCount is zero. On failure,
 * any temporary native storage is released and both outputs are reset.
 */
int GEOSWASMSTRtreeQuery_r(
    GEOSContextHandle_t handle,
    GEOSSTRtree* tree,
    const GEOSGeometry* const queryGeometries[],
    uint32_t queryCount,
    uintptr_t itemBase,
    uint32_t** resultPairs,
    uint32_t* resultPairCount);

/**
 * Find one nearest original tree-item index per query, natively.
 *
 * treeGeometries and treeGeometryCount describe the original array used for
 * insertion; itemBase must be the insertion base. This enables the native
 * distance callback to map each tree token to its GEOSGeometry and evaluate
 * Geometry::distance without any JavaScript callback or per-candidate JS
 * crossing. The tree must contain only compatible tokens from that original array.
 *
 * Null and empty queries, an empty tree, and other no-result cases produce
 * UINT32_MAX (0xFFFFFFFF) for that query and do not fail the batch. Otherwise
 * resultIndices[i] is the original tree-item index. Ties follow GEOS STRtree
 * semantics. On failure, every output index is reset to UINT32_MAX.
 * This helper implements only ordinary nearest, not exclusive/all-matches.
 */
int GEOSWASMSTRtreeNearest_r(
    GEOSContextHandle_t handle,
    GEOSSTRtree* tree,
    const GEOSGeometry* const treeGeometries[],
    uint32_t treeGeometryCount,
    uintptr_t itemBase,
    const GEOSGeometry* const queryGeometries[],
    uint32_t queryCount,
    uint32_t* resultIndices);

#ifdef __cplusplus
}
#endif

#endif /* GEOS_WASM_BATCH_H */
