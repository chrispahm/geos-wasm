import test from 'tape'
import { geos, wktToGeom, destroyGeoms } from '../testUtils.mjs'

const Module = geos.Module

function pointerArray (values) {
  const ptr = Module._malloc(values.length * 4)
  Module.HEAPU32.set(values.map((value) => value >>> 0), ptr >>> 2)
  return ptr
}

function uint8Array (count) {
  return Module._malloc(count)
}

function float64Array (count) {
  return Module._malloc(count * 8)
}

function readPointers (ptr, count) {
  return Array.from(Module.HEAPU32.subarray(ptr >>> 2, (ptr >>> 2) + count))
}

function readDoubles (ptr, count) {
  return Array.from(Module.HEAPF64.subarray(ptr / 8, ptr / 8 + count))
}

function readBytes (ptr, count) {
  return Array.from(Module.HEAPU8.subarray(ptr, ptr + count))
}

function destroyResultArray (ptr, count) {
  if (!ptr) return
  for (const geometry of readPointers(ptr, count)) {
    if (geometry) geos.GEOSGeom_destroy(geometry)
  }
  Module.HEAPU32.fill(0, ptr >>> 2, (ptr >>> 2) + count)
}

function areaOf (geometry) {
  const areaPtr = float64Array(1)
  const status = geos.GEOSArea(geometry, areaPtr)
  const area = Module.HEAPF64[areaPtr / 8]
  Module._free(areaPtr)
  return status === 1 ? area : NaN
}

function lengthOf (geometry) {
  const lengthPtr = float64Array(1)
  const status = geos.GEOSLength(geometry, lengthPtr)
  const length = Module.HEAPF64[lengthPtr / 8]
  Module._free(lengthPtr)
  return status === 1 ? length : NaN
}

test('GEOSWASM batch functions are registered as reentrant and context wrappers', (t) => {
  const names = [
    'GEOSWASMTotalBounds',
    'GEOSWASMReadPointCoordinates',
    'GEOSWASMCreatePointsFromCoordinates',
    'GEOSWASMArea',
    'GEOSWASMContains',
    'GEOSWASMPreparedContains',
    'GEOSWASMBufferWithParams',
    'GEOSWASMClipByRect',
    'GEOSWASMSTRtreeInsert',
    'GEOSWASMSTRtreeQuery',
    'GEOSWASMSTRtreeNearest'
  ]
  for (const name of names) {
    t.equal(typeof geos[`${name}_r`], 'function', `${name}_r is bound`)
    t.equal(typeof geos[name], 'function', `${name} supplies the context`)
  }
  t.end()
})

test('GEOSWASMTotalBounds handles null, empty, and failures', (t) => {
  const point = wktToGeom('POINT (2 3)')
  const line = wktToGeom('LINESTRING (-4 10, 6 -5)')
  const empty = wktToGeom('POINT EMPTY')
  const nanPoint = geos.GEOSGeom_createPointFromXY(NaN, 1)
  const nanYPoint = geos.GEOSGeom_createPointFromXY(1, NaN)
  const geometries = pointerArray([0, point, empty, line, 0])
  const emptyGeometries = pointerArray([0, empty])
  const mixedNanGeometries = pointerArray([nanPoint, point])
  const pointOnlyGeometries = pointerArray([point, nanPoint, nanYPoint, empty])
  const onlyNanGeometries = pointerArray([nanPoint, nanYPoint, empty])
  const bounds = float64Array(4)

  try {
    t.equal(geos.GEOSWASMTotalBounds(geometries, 5, bounds), 1, 'bounds succeed')
    t.deepEqual(readDoubles(bounds, 4), [-4, -5, 6, 10], 'bounds include every non-empty geometry')

    t.equal(geos.GEOSWASMTotalBounds(emptyGeometries, 2, bounds), 1, 'only null/empty succeeds')
    t.ok(readDoubles(bounds, 4).every(Number.isNaN), 'no non-empty input gives four NaNs')

    t.equal(geos.GEOSWASMTotalBounds(mixedNanGeometries, 2, bounds), 1, 'NaN extents are skipped')
    t.deepEqual(readDoubles(bounds, 4), [2, 3, 2, 3], 'a NaN extent does not poison valid bounds')
    t.equal(geos.GEOSWASMTotalBounds(pointOnlyGeometries, 4, bounds), 1, 'Point-only bounds with NaN ordinates succeed')
    t.deepEqual(readDoubles(bounds, 4), [2, 3, 2, 3], 'Point fast path skips NaN X and Y without poisoning valid bounds')
    t.equal(geos.GEOSWASMTotalBounds(onlyNanGeometries, 3, bounds), 1, 'only invalid extents still succeed')
    t.ok(readDoubles(bounds, 4).every(Number.isNaN), 'only NaN/empty inputs give four NaNs')

    t.equal(geos.GEOSWASMTotalBounds(0, 0, bounds), 1, 'zero-length input succeeds')
    t.ok(readDoubles(bounds, 4).every(Number.isNaN), 'zero-length input gives four NaNs')

    t.equal(geos.GEOSWASMTotalBounds(0, 1, bounds), 0, 'invalid input array fails')
    t.ok(readDoubles(bounds, 4).every(Number.isNaN), 'failure resets all bounds to NaN')
  } finally {
    Module._free(bounds)
    Module._free(onlyNanGeometries)
    Module._free(pointOnlyGeometries)
    Module._free(mixedNanGeometries)
    Module._free(emptyGeometries)
    Module._free(geometries)
    destroyGeoms(point, line, empty, nanPoint, nanYPoint)
  }
  t.end()
})

test('GEOSWASM Point array I/O reads and roundtrips interleaved XY and XYZ', (t) => {
  const xyPoint = wktToGeom('POINT (1 2)')
  const xyPoint2 = wktToGeom('POINT (-3 4)')
  const xyzPoint = wktToGeom('POINT Z (5 6 7)')
  const xyzPoint2 = wktToGeom('POINT Z (-8 9 10)')
  const xyPoints = pointerArray([xyPoint, xyPoint2])
  const xyzPoints = pointerArray([xyzPoint, xyzPoint2])
  const xyCoordinates = float64Array(4)
  const xyzCoordinates = float64Array(6)
  const roundtripCoordinates = float64Array(6)
  const results = pointerArray([0, 0])

  try {
    t.equal(geos.GEOSWASMReadPointCoordinates(xyPoints, 2, 2, xyCoordinates), 1, 'XY read succeeds')
    t.deepEqual(readDoubles(xyCoordinates, 4), [1, 2, -3, 4], 'XY values are point-major and interleaved')
    t.equal(geos.GEOSWASMReadPointCoordinates(xyzPoints, 2, 3, xyzCoordinates), 1, 'XYZ read succeeds')
    t.deepEqual(readDoubles(xyzCoordinates, 6), [5, 6, 7, -8, 9, 10], 'XYZ values include Z')
    t.equal(geos.GEOSWASMReadPointCoordinates(xyPoints, 2, 3, xyzCoordinates), 1, 'XY Points can be read as XYZ')
    t.deepEqual(readDoubles(xyzCoordinates, 6), [1, 2, NaN, -3, 4, NaN], 'reading absent Z preserves the GEOS NaN result')
    t.equal(geos.GEOSWASMReadPointCoordinates(xyzPoints, 2, 3, xyzCoordinates), 1, 'XYZ read buffer is restored')

    t.equal(geos.GEOSWASMCreatePointsFromCoordinates(xyCoordinates, 2, 2, results), 1, 'XY creation succeeds')
    t.ok(readPointers(results, 2).every((geometry) => geometry !== 0), 'XY creation returns two owned Points')
    t.equal(geos.GEOSWASMReadPointCoordinates(results, 2, 2, roundtripCoordinates), 1, 'created XY Points can be read')
    t.deepEqual(readDoubles(roundtripCoordinates, 4), [1, 2, -3, 4], 'XY roundtrip preserves coordinates')
    destroyResultArray(results, 2)

    t.equal(geos.GEOSWASMCreatePointsFromCoordinates(xyzCoordinates, 2, 3, results), 1, 'XYZ creation succeeds')
    t.equal(geos.GEOSWASMReadPointCoordinates(results, 2, 3, roundtripCoordinates), 1, 'created XYZ Points can be read')
    t.deepEqual(readDoubles(roundtripCoordinates, 6), [5, 6, 7, -8, 9, 10], 'XYZ roundtrip preserves coordinates')
    t.ok(readPointers(results, 2).every((geometry) => geos.GEOSGetSRID(geometry) === 0), 'factory-created Points retain the default SRID')
    destroyResultArray(results, 2)

    Module.HEAPF64.set([11, 12, NaN, -13, 14, 15], xyzCoordinates >>> 3)
    t.equal(geos.GEOSWASMCreatePointsFromCoordinates(xyzCoordinates, 2, 3, results), 1, 'XYZ creation accepts a NaN Z ordinate')
    const nanZPoint = readPointers(results, 1)[0]
    t.equal(geos.GEOSHasZ(nanZPoint), 1, 'an explicitly XYZ result retains Z even when its value is NaN')
    t.equal(geos.GEOSWASMReadPointCoordinates(results, 2, 3, roundtripCoordinates), 1, 'NaN-Z result can be read')
    t.ok(Number.isNaN(readDoubles(roundtripCoordinates, 6)[2]), 'NaN Z roundtrips without changing dimension semantics')
    destroyResultArray(results, 2)
  } finally {
    destroyResultArray(results, 2)
    Module._free(results)
    Module._free(roundtripCoordinates)
    Module._free(xyzCoordinates)
    Module._free(xyCoordinates)
    Module._free(xyzPoints)
    Module._free(xyPoints)
    destroyGeoms(xyPoint, xyPoint2, xyzPoint, xyzPoint2)
  }
  t.end()
})

test('GEOSWASM Point array I/O rejects invalid inputs and resets created outputs', (t) => {
  const point = wktToGeom('POINT (1 2)')
  const empty = wktToGeom('POINT EMPTY')
  const line = wktToGeom('LINESTRING (0 0, 1 1)')
  const nullPoints = pointerArray([point, 0])
  const emptyPoints = pointerArray([empty])
  const linePoints = pointerArray([line])
  const validPoints = pointerArray([point])
  const coordinates = float64Array(4)
  const results = pointerArray([0xAAAAAAAA, 0xAAAAAAAA, 0xAAAAAAAA])

  try {
    t.equal(geos.GEOSWASMReadPointCoordinates(nullPoints, 2, 2, coordinates), 0, 'null Point input fails')
    t.equal(geos.GEOSWASMReadPointCoordinates(emptyPoints, 1, 2, coordinates), -1, 'empty Point marks the specialized batch as ineligible')
    t.equal(geos.GEOSWASMReadPointCoordinates(linePoints, 1, 2, coordinates), 0, 'non-Point input fails')
    t.equal(geos.GEOSWASMReadPointCoordinates(validPoints, 1, 4, coordinates), 0, 'invalid read dimension fails')
    t.equal(geos.GEOSWASMReadPointCoordinates(0, 0, 2, 0), 1, 'zero-length read succeeds')

    Module.HEAPF64.set([3, 4, 5, 6], coordinates >>> 3)
    t.equal(geos.GEOSWASMCreatePointsFromCoordinates(coordinates, 3, 4, results), 0, 'invalid creation dimension fails')
    t.deepEqual(readPointers(results, 3), [0, 0, 0], 'invalid creation resets every output slot')
    Module.HEAPU32.fill(0xAAAAAAAA, results >>> 2, (results >>> 2) + 3)
    t.equal(geos.GEOSWASMCreatePointsFromCoordinates(0, 3, 2, results), 0, 'missing coordinate input fails')
    t.deepEqual(readPointers(results, 3), [0, 0, 0], 'creation failure leaves no partial outputs')
    t.equal(geos.GEOSWASMCreatePointsFromCoordinates(0, 0, 2, 0), 1, 'zero-length creation succeeds')
  } finally {
    destroyResultArray(results, 3)
    Module._free(results)
    Module._free(coordinates)
    Module._free(validPoints)
    Module._free(linePoints)
    Module._free(emptyPoints)
    Module._free(nullPoints)
    destroyGeoms(point, empty, line)
  }
  t.end()
})

test('GEOSWASMArea computes arrays and maps null to NaN', (t) => {
  const polygon = wktToGeom('POLYGON ((0 0, 3 0, 3 2, 0 2, 0 0))')
  const empty = wktToGeom('POLYGON EMPTY')
  const line = wktToGeom('LINESTRING (0 0, 4 0)')
  const geometries = pointerArray([polygon, 0, empty, line])
  const areas = float64Array(4)

  try {
    t.equal(geos.GEOSWASMArea(geometries, 4, areas), 1, 'area batch succeeds')
    const values = readDoubles(areas, 4)
    t.equal(values[0], 6, 'polygon area is computed')
    t.ok(Number.isNaN(values[1]), 'null area is NaN')
    t.equal(values[2], 0, 'empty polygon area is zero')
    t.equal(values[3], 0, 'line area is zero')

    t.equal(geos.GEOSWASMArea(0, 4, areas), 0, 'invalid input array fails')
    t.ok(readDoubles(areas, 4).every(Number.isNaN), 'failure resets every area to NaN')
  } finally {
    Module._free(areas)
    Module._free(geometries)
    destroyGeoms(polygon, empty, line)
  }
  t.end()
})

test('GEOSWASMContains supports prepared/unprepared and null semantics', (t) => {
  const left = wktToGeom('POLYGON ((0 0, 10 0, 10 10, 0 10, 0 0))')
  const inside = wktToGeom('POINT (2 2)')
  const outside = wktToGeom('POINT (20 20)')
  const empty = wktToGeom('POINT EMPTY')
  const boundary = wktToGeom('POINT (0 0)')
  const right = pointerArray([inside, outside, 0, empty, boundary])
  const results = uint8Array(5)
  let prepared = 0

  try {
    t.equal(geos.GEOSWASMContains(left, right, 5, results), 1, 'unprepared contains succeeds')
    t.deepEqual(readBytes(results, 5), [1, 0, 0, 0, 0], 'unprepared values and null/empty handling match GEOS')

    prepared = geos.GEOSPrepare(left)
    t.ok(prepared !== 0, 'prepared geometry is created')
    t.equal(geos.GEOSWASMPreparedContains(prepared, right, 5, results), 1, 'prepared contains succeeds')
    t.deepEqual(readBytes(results, 5), [1, 0, 0, 0, 0], 'prepared values match unprepared values')

    Module.HEAPU8.fill(1, results, results + 5)
    t.equal(geos.GEOSWASMContains(0, right, 5, results), 1, 'null unprepared left is a successful false batch')
    t.deepEqual(readBytes(results, 5), [0, 0, 0, 0, 0], 'null unprepared left returns false for every item')

    Module.HEAPU8.fill(1, results, results + 5)
    t.equal(geos.GEOSWASMPreparedContains(0, right, 5, results), 1, 'null prepared left is a successful false batch')
    t.deepEqual(readBytes(results, 5), [0, 0, 0, 0, 0], 'null prepared left returns false for every item')

    Module.HEAPU8.fill(1, results, results + 5)
    t.equal(geos.GEOSWASMContains(left, 0, 5, results), 0, 'an invalid right-hand array fails')
    t.deepEqual(readBytes(results, 5), [0, 0, 0, 0, 0], 'contains failure resets every result to false')
  } finally {
    if (prepared) geos.GEOSPreparedGeom_destroy(prepared)
    Module._free(results)
    Module._free(right)
    destroyGeoms(left, inside, outside, empty, boundary)
  }
  t.end()
})

test('GEOSWASMContains point lookup matches the C API for valid and invalid polygons', (t) => {
  const polygons = {
    'polygon with hole': 'POLYGON ((0 0, 20 0, 20 20, 0 20, 0 0), (5 5, 10 5, 10 10, 5 10, 5 5))',
    multipolygon: 'MULTIPOLYGON (((0 0, 8 0, 8 8, 0 8, 0 0), (2 2, 6 2, 6 6, 2 6, 2 2)), ((12 0, 20 0, 16 10, 12 0)))',
    rectangle: 'POLYGON ((0 0, 20 0, 20 20, 0 20, 0 0))',
    'empty polygon': 'POLYGON EMPTY',
    'overlapping holes': 'POLYGON ((0 0, 20 0, 20 20, 0 20, 0 0), (2 2, 10 2, 10 10, 2 10, 2 2), (6 6, 14 6, 14 14, 6 14, 6 6))',
    'overlapping parts': 'MULTIPOLYGON (((0 0, 10 0, 10 10, 0 10, 0 0)), ((5 5, 15 5, 15 15, 5 15, 5 5)))',
    'adjacent parts': 'MULTIPOLYGON (((0 0, 10 0, 10 10, 0 10, 0 0)), ((10 0, 20 0, 20 10, 10 10, 10 0)))',
    'hole outside shell': 'POLYGON ((0 0, 10 0, 10 10, 0 10, 0 0), (8 2, 14 2, 14 6, 8 6, 8 2))',
    bowtie: 'POLYGON ((0 0, 10 10, 10 0, 0 10, 0 0))',
    'non-finite vertex': 'POLYGON ((0 0, 10 0, nan nan, 0 10, 0 0))'
  }
  const queries = [
    wktToGeom('POINT EMPTY'),
    geos.GEOSGeom_createPointFromXY(NaN, 1),
    geos.GEOSGeom_createPointFromXY(1, NaN),
    // Non-Point inputs in the same batch use the ordinary predicate.
    wktToGeom('LINESTRING (1 1, 1.5 1.5)'),
    wktToGeom('MULTIPOINT ((1 1), (0 0))')
  ]
  for (let x = -1; x <= 21; x++) {
    for (let y = -1; y <= 21; y++) {
      queries.push(geos.GEOSGeom_createPointFromXY(x, y))
      queries.push(geos.GEOSGeom_createPointFromXY(x + 0.5, y + 0.25))
    }
  }
  const count = queries.length
  const right = pointerArray(queries)
  const results = uint8Array(count)

  try {
    for (const [name, wkt] of Object.entries(polygons)) {
      const left = wktToGeom(wkt)
      const prepared = geos.GEOSPrepare(left)
      const scalarPrepared = geos.GEOSPrepare(left)
      try {
        t.equal(geos.GEOSWASMContains(left, right, count, results), 1, `${name}: batch succeeds`)
        t.deepEqual(
          readBytes(results, count),
          queries.map((query) => geos.GEOSContains(left, query)),
          `${name}: batch matches GEOSContains`
        )
        t.equal(geos.GEOSWASMPreparedContains(prepared, right, count, results), 1, `${name}: prepared batch succeeds`)
        t.deepEqual(
          readBytes(results, count),
          queries.map((query) => geos.GEOSPreparedContains(scalarPrepared, query)),
          `${name}: prepared batch matches GEOSPreparedContains`
        )
      } finally {
        geos.GEOSPreparedGeom_destroy(scalarPrepared)
        geos.GEOSPreparedGeom_destroy(prepared)
        destroyGeoms(left)
      }
    }
  } finally {
    Module._free(results)
    Module._free(right)
    destroyGeoms(...queries)
  }
  t.end()
})

test('GEOSWASMContains retains C API curve-linearization fallbacks', (t) => {
  const polygon = wktToGeom('POLYGON ((-20 -20, 20 -20, 20 20, -20 20, -20 -20))')
  const curve = wktToGeom('CIRCULARSTRING (0 0, 5 5, 10 0)')
  const curveCollection = wktToGeom('GEOMETRYCOLLECTION (CIRCULARSTRING (0 0, 5 5, 10 0))')
  const query = wktToGeom('POINT (5 5)')
  const right = pointerArray([curve, curveCollection])
  const curvedQuery = pointerArray([query])
  const results = uint8Array(2)
  const params = geos.GEOSCurveToLineParams_create()
  let prepared = 0

  try {
    t.ok(params, 'curve-to-line parameters are created')
    geos.GEOSCurveToLineParams_setMaxStepDegrees(params, 30)
    geos.GEOSCurveToLineParams_setMaxDeviation(params, 100)
    geos.GEOSContext_setCurveToLineParams(params)

    const expected = [
      geos.GEOSContains(polygon, curve),
      geos.GEOSContains(polygon, curveCollection)
    ]
    t.equal(geos.GEOSWASMContains(polygon, right, 2, results), 1, 'curved right-hand batch succeeds through the C fallback')
    t.deepEqual(readBytes(results, 2), expected, 'curved right-hand values match individual C API calls')

    prepared = geos.GEOSPrepare(polygon)
    t.equal(geos.GEOSWASMPreparedContains(prepared, right, 2, results), 1, 'prepared curved right-hand batch succeeds through the C fallback')
    t.deepEqual(readBytes(results, 2), expected, 'prepared curved values match the unprepared C API results')

    const expectedCurvedLeft = geos.GEOSContains(curve, query)
    t.equal(geos.GEOSWASMContains(curve, curvedQuery, 1, results), 1, 'curved left-hand geometry retains the C fallback')
    t.equal(readBytes(results, 1)[0], expectedCurvedLeft, 'curved left-hand value matches the individual C API call')
  } finally {
    geos.GEOSContext_setCurveToLineParams(0)
    if (prepared) geos.GEOSPreparedGeom_destroy(prepared)
    geos.GEOSCurveToLineParams_destroy(params)
    Module._free(results)
    Module._free(curvedQuery)
    Module._free(right)
    destroyGeoms(polygon, curve, curveCollection, query)
  }
  t.end()
})

test('GEOSWASMBufferWithParams returns owned geometries and cleans partial failures', (t) => {
  const polygon = wktToGeom('POLYGON ((0 0, 1 0, 1 1, 0 1, 0 0))')
  const point = wktToGeom('POINT (2 2)')
  const empty = wktToGeom('POLYGON EMPTY')
  const geometries = pointerArray([polygon, point, empty])
  const invalidGeometries = pointerArray([polygon, 0, point])
  const results = pointerArray([0, 0, 0])
  const params = geos.GEOSBufferParams_create()

  try {
    geos.GEOSBufferParams_setQuadrantSegments(params, 8)
    t.equal(geos.GEOSWASMBufferWithParams(geometries, 3, params, 0.5, results), 1, 'buffer batch succeeds')
    const buffered = readPointers(results, 3)
    t.ok(buffered.every((geometry) => geometry !== 0), 'every output is a new geometry pointer')
    t.ok(areaOf(buffered[0]) > 1, 'polygon buffer has increased area')
    t.ok(areaOf(buffered[1]) > 0, 'point buffer has positive area')
    t.equal(geos.GEOSisEmpty(buffered[2]), 1, 'empty input produces an empty output geometry')

    destroyResultArray(results, 3)
    Module.HEAPU32.fill(0xAAAAAAAA, results >>> 2, (results >>> 2) + 3)
    t.equal(geos.GEOSWASMBufferWithParams(invalidGeometries, 3, params, 0.5, results), 0, 'null input fails after one successful native buffer')
    t.deepEqual(readPointers(results, 3), [0, 0, 0], 'partial outputs are destroyed and all result slots reset')

    Module.HEAPU32.fill(0xAAAAAAAA, results >>> 2, (results >>> 2) + 3)
    t.equal(geos.GEOSWASMBufferWithParams(geometries, 3, 0, 0.5, results), 0, 'null params fail validation')
    t.deepEqual(readPointers(results, 3), [0, 0, 0], 'validation failure also resets outputs')
  } finally {
    destroyResultArray(results, 3)
    geos.GEOSBufferParams_destroy(params)
    Module._free(results)
    Module._free(invalidGeometries)
    Module._free(geometries)
    destroyGeoms(polygon, point, empty)
  }
  t.end()
})

test('GEOSWASMClipByRect handles empty results and cleans partial failures', (t) => {
  const line = wktToGeom('LINESTRING (-1 0.5, 2 0.5)')
  const outside = wktToGeom('POINT (5 5)')
  const empty = wktToGeom('LINESTRING EMPTY')
  const geometries = pointerArray([line, outside, empty])
  const invalidGeometries = pointerArray([line, 0, outside])
  const results = pointerArray([0, 0, 0])

  try {
    t.equal(geos.GEOSWASMClipByRect(geometries, 3, 0, 0, 1, 1, results), 1, 'clip batch succeeds')
    const clipped = readPointers(results, 3)
    t.ok(clipped.every((geometry) => geometry !== 0), 'all clipping operations return owned geometry pointers')
    t.equal(lengthOf(clipped[0]), 1, 'line is clipped to the rectangle')
    t.equal(geos.GEOSisEmpty(clipped[1]), 1, 'disjoint input produces an empty geometry')
    t.equal(geos.GEOSisEmpty(clipped[2]), 1, 'empty input remains empty')

    destroyResultArray(results, 3)
    Module.HEAPU32.fill(0xAAAAAAAA, results >>> 2, (results >>> 2) + 3)
    t.equal(geos.GEOSWASMClipByRect(invalidGeometries, 3, 0, 0, 1, 1, results), 0, 'null input fails after one successful native clip')
    t.deepEqual(readPointers(results, 3), [0, 0, 0], 'partial clips are destroyed and all result slots reset')
  } finally {
    destroyResultArray(results, 3)
    Module._free(results)
    Module._free(invalidGeometries)
    Module._free(geometries)
    destroyGeoms(line, outside, empty)
  }
  t.end()
})
