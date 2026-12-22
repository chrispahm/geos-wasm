import test from 'tape'
import { destroyGeoms, geos, geomToWkt, wktToGeom } from '../testUtils.mjs'

test('GEOS 3.15.1 is loaded', (t) => {
  t.ok(geos.GEOSversion().startsWith('3.15.1-CAPI-'), 'GEOSversion reports the upgraded library')
  t.end()
})

test('GEOSCoordSeq supports explicit Z/M dimensions and M ordinates', (t) => {
  for (const [hasZ, hasM] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
    const seq = geos.GEOSCoordSeq_createWithDimensions(2, hasZ, hasM)
    t.ok(seq, `coordinate sequence hasZ=${hasZ}, hasM=${hasM} is created`)
    t.equal(geos.GEOSCoordSeq_hasZ(seq), hasZ, 'hasZ matches the requested dimensions')
    t.equal(geos.GEOSCoordSeq_hasM(seq), hasM, 'hasM matches the requested dimensions')

    if (hasM) {
      const valuePtr = geos.Module._malloc(8)
      t.equal(geos.GEOSCoordSeq_setM(seq, 0, 42), 1, 'M ordinate is set')
      t.equal(geos.GEOSCoordSeq_getM(seq, 0, valuePtr), 1, 'M ordinate is read successfully')
      t.equal(geos.Module.getValue(valuePtr, 'double'), 42, 'M ordinate round-trips')
      geos.Module._free(valuePtr)
    }

    geos.GEOSCoordSeq_destroy(seq)
  }
  t.end()
})

test('GEOSGeoJSONWriter output dimension can be read and changed', (t) => {
  const input = wktToGeom('POINT Z (10 13 3)')
  const writer = geos.GEOSGeoJSONWriter_create()
  t.equal(geos.GEOSGeoJSONWriter_getOutputDimension(writer), 3, 'default output dimension is three')
  geos.GEOSGeoJSONWriter_setOutputDimension(writer, 2)
  t.equal(geos.GEOSGeoJSONWriter_getOutputDimension(writer), 2, 'output dimension is updated')

  const jsonPtr = geos.GEOSGeoJSONWriter_writeGeometry(writer, input, -1)
  const json = geos.Module.UTF8ToString(jsonPtr)
  t.deepEqual(JSON.parse(json).coordinates, [10, 13], 'Z is omitted in two-dimensional output')

  geos.GEOSFree(jsonPtr)
  geos.GEOSGeoJSONWriter_destroy(writer)
  destroyGeoms(input)
  t.end()
})

test('GEOSGeom_transformXYZ transforms all three ordinates', (t) => {
  const input = wktToGeom('POINT Z (1 2 3)')
  const callbackPtr = geos.Module.addFunction((xPtr, yPtr, zPtr) => {
    geos.Module.setValue(xPtr, geos.Module.getValue(xPtr, 'double') * 2, 'double')
    geos.Module.setValue(yPtr, geos.Module.getValue(yPtr, 'double') * 3, 'double')
    geos.Module.setValue(zPtr, geos.Module.getValue(zPtr, 'double') * 4, 'double')
    return 1
  }, 'iiiii')
  const result = geos.GEOSGeom_transformXYZ(input, callbackPtr, 0)

  t.ok(result, 'transformation returns a geometry')
  t.equal(geomToWkt(result, 0), 'POINT Z (2 6 12)', 'X, Y and Z are scaled')

  geos.Module.removeFunction(callbackPtr)
  destroyGeoms(input, result)
  t.end()
})

test('GEOSGetNumCurves and GEOSGetCurveN access compound curve members', (t) => {
  const input = wktToGeom('COMPOUNDCURVE (CIRCULARSTRING (0 0, 5 5, 10 0), (10 0, 10 10))')
  const expectedFirst = wktToGeom('CIRCULARSTRING (0 0, 5 5, 10 0)')
  const expectedSecond = wktToGeom('LINESTRING (10 0, 10 10)')

  t.equal(geos.GEOSGetNumCurves(input), 2, 'compound curve contains two curves')
  t.equal(geos.GEOSEqualsIdentical(geos.GEOSGetCurveN(input, 0), expectedFirst), 1, 'first curve is accessible')
  t.equal(geos.GEOSEqualsIdentical(geos.GEOSGetCurveN(input, 1), expectedSecond), 1, 'second curve is accessible')

  destroyGeoms(input, expectedFirst, expectedSecond)
  t.end()
})

test('GEOSHausdorffDistanceWithPoints returns distance and witness points', (t) => {
  const geom1 = wktToGeom('LINEARRING (1 1, 1 2, 5 1, 1 1)')
  const geom2 = wktToGeom('LINEARRING (0 0, -5 0, 0 -1, 0 0)')
  const valuesPtr = geos.Module._malloc(5 * 8)

  const status = geos.GEOSHausdorffDistanceWithPoints(geom1, geom2, valuesPtr, valuesPtr + 8, valuesPtr + 16, valuesPtr + 24, valuesPtr + 32)
  const values = Array.from({ length: 5 }, (_, i) => geos.Module.getValue(valuesPtr + i * 8, 'double'))

  t.equal(status, 1, 'distance calculation succeeds')
  t.ok(Math.abs(values[0] - 6.082763) < 1e-5, 'distance matches upstream GEOS')
  t.deepEqual(values.slice(1), [1, 1, -5, 0], 'witness points match upstream GEOS')

  geos.Module._free(valuesPtr)
  destroyGeoms(geom1, geom2)
  t.end()
})

test('GEOSHausdorffDistanceDensifyWithPoints returns distance and witness points', (t) => {
  const geom1 = wktToGeom('LINEARRING (1 1, 1 2, 5 1, 1 1)')
  const geom2 = wktToGeom('LINEARRING (0 0, -5 0, 0 -1, 0 0)')
  const valuesPtr = geos.Module._malloc(5 * 8)

  const status = geos.GEOSHausdorffDistanceDensifyWithPoints(geom1, geom2, 0.001, valuesPtr, valuesPtr + 8, valuesPtr + 16, valuesPtr + 24, valuesPtr + 32)
  const values = Array.from({ length: 5 }, (_, i) => geos.Module.getValue(valuesPtr + i * 8, 'double'))

  t.equal(status, 1, 'densified distance calculation succeeds')
  t.ok(Math.abs(values[0] - 6.082763) < 1e-5, 'densified distance matches upstream GEOS')
  t.deepEqual(values.slice(1), [1, 1, -5, 0], 'densified witness points match upstream GEOS')

  geos.Module._free(valuesPtr)
  destroyGeoms(geom1, geom2)
  t.end()
})

test('GEOSisSimpleDetail returns self-intersection locations', (t) => {
  const input = wktToGeom('LINESTRING (0 0, 2 2, 1 2, 1 0)')
  const resultPtr = geos.Module._malloc(4)
  geos.Module.setValue(resultPtr, 0, 'i32')

  const status = geos.GEOSisSimpleDetail(input, 0, resultPtr)
  const intersection = geos.Module.getValue(resultPtr, 'i32')
  t.equal(status, 0, 'self-intersecting line is not simple')
  t.ok(intersection, 'an intersection geometry is returned')
  t.equal(geomToWkt(intersection, 1), 'POINT (1 1)', 'intersection location is correct')

  geos.Module._free(resultPtr)
  destroyGeoms(input, intersection)
  t.end()
})

test('GEOSMinimumSpanningTree marks selected edges and component IDs', (t) => {
  const inputs = [
    wktToGeom('LINESTRING (0 0, 10 0)'),
    wktToGeom('LINESTRING (10 0, 5 10)'),
    wktToGeom('LINESTRING (5 10, 0 0)')
  ]
  const inputArray = new Uint32Array(inputs)
  const inputsPtr = geos.Module._malloc(inputArray.byteLength)
  geos.Module.HEAPU32.set(inputArray, inputsPtr / 4)

  const resultPtr = geos.GEOSMinimumSpanningTree(inputsPtr, inputs.length)
  const result = Array.from(new Uint32Array(geos.Module.HEAPU32.buffer, resultPtr, inputs.length))
  const selected = result.filter((id) => id > 0)

  t.ok(resultPtr, 'spanning tree returns a result array')
  t.equal(selected.length, 2, 'two edges are selected for the triangle')
  t.ok(result[0] > 0, 'the shortest edge is selected')
  t.equal(new Set(selected).size, 1, 'selected edges have the same component ID')

  geos.GEOSFree(resultPtr)
  geos.Module._free(inputsPtr)
  destroyGeoms(...inputs)
  t.end()
})

test('GEOSSplit splits a polygon with a line', (t) => {
  const input = wktToGeom('POLYGON ((0 0, 10 0, 10 10, 0 10, 0 0))')
  const splitter = wktToGeom('LINESTRING (-5 5, 5 5, 5 -5)')
  const expected = wktToGeom('GEOMETRYCOLLECTION (POLYGON ((0 0, 5 0, 5 5, 0 5, 0 0)), POLYGON ((0 5, 5 5, 5 0, 10 0, 10 10, 0 10, 0 5)))')
  const result = geos.GEOSSplit(input, splitter)

  t.ok(result, 'split returns a geometry')
  t.equal(geos.GEOSEquals(result, expected), 1, 'split result matches upstream GEOS')

  destroyGeoms(input, splitter, expected, result)
  t.end()
})

test('GEOSCurveToLine uses standalone and context conversion parameters', (t) => {
  const input = wktToGeom('CIRCULARSTRING (0 0, 100 100, 200 0)')
  const params = geos.GEOSCurveToLineParams_create()
  t.ok(params, 'curve-to-line parameters are created')
  t.equal(geos.GEOSCurveToLineParams_setMaxStepDegrees(params, 30), 1, 'maximum step is set')
  t.equal(geos.GEOSCurveToLineParams_setMaxDeviation(params, 100), 1, 'maximum deviation is set')
  geos.GEOSContext_setCurveToLineParams(params)

  const result = geos.GEOSCurveToLine(input, params)
  t.ok(result, 'curve is linearized')
  t.equal(geos.GEOSGeomTypeId(result), geos.GEOS_LINESTRING, 'result is a LineString')
  t.equal(geos.GEOSGeomGetNumPoints(result), 7, '30 degree steps produce seven coordinates')

  geos.GEOSCurveToLineParams_destroy(params)
  geos.GEOSContext_setCurveToLineParams(0)
  destroyGeoms(input, result)
  t.end()
})

test('GEOSLineToCurve uses standalone and context conversion parameters', (t) => {
  const input = wktToGeom('LINESTRING (0 0, 13.3975 50, 50 86.6025, 100 100, 150 86.6025, 186.6025 50, 200 0)')
  const expected = wktToGeom('CIRCULARSTRING (0 0, 100 100, 200 0)')
  const params = geos.GEOSLineToCurveParams_create()
  t.ok(params, 'line-to-curve parameters are created')
  t.equal(geos.GEOSLineToCurveParams_setRadiusTolerance(params, 1e-5), 1, 'radius tolerance is set')
  t.equal(geos.GEOSLineToCurveParams_setMaxStepDegrees(params, 90), 1, 'maximum step is set')
  t.equal(geos.GEOSLineToCurveParams_setMaxAngleDifferenceDegrees(params, 0.001), 1, 'maximum angle difference is set')
  geos.GEOSContext_setLineToCurveParams(params)

  const result = geos.GEOSLineToCurve(input, params)
  t.ok(result, 'line is converted to a curve')
  t.equal(geos.GEOSEqualsExact(result, expected, 1e-3), 1, 'converted curve matches upstream GEOS')

  geos.GEOSLineToCurveParams_destroy(params)
  geos.GEOSContext_setLineToCurveParams(0)
  destroyGeoms(input, expected, result)
  t.end()
})

test('GEOS context progress and interruption callbacks are invoked', (t) => {
  const geom1 = wktToGeom('POLYGON ((0 0, 10 0, 10 10, 0 10, 0 0))')
  const geom2 = wktToGeom('POLYGON ((5 5, 15 5, 15 15, 5 15, 5 5))')
  const progressValues = []
  let interruptCalls = 0
  const progressPtr = geos.Module.addFunction((progress) => {
    progressValues.push(progress)
  }, 'vdii')
  const interruptPtr = geos.Module.addFunction(() => {
    interruptCalls++
    return 0
  }, 'ii')

  geos.GEOSContext_setProgressCallback(progressPtr, 0)
  geos.GEOSContext_setInterruptCallback(interruptPtr, 0)
  const result = geos.GEOSDifference(geom1, geom2)

  t.ok(result, 'operation using context callbacks succeeds')
  t.ok(progressValues.length > 0, 'progress callback is invoked')
  t.ok(interruptCalls > 0, 'interruption callback is invoked')

  geos.GEOSContext_setProgressCallback(0, 0)
  geos.GEOSContext_setInterruptCallback(0, 0)
  geos.Module.removeFunction(progressPtr)
  geos.Module.removeFunction(interruptPtr)
  destroyGeoms(geom1, geom2, result)
  t.end()
})
