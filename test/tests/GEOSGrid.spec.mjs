import test from 'tape'
import { destroyGeoms, geos, wktToGeom } from '../testUtils.mjs'

const rectangleWkt = 'POLYGON ((0.5 0.5, 2.5 0.5, 2.5 2.5, 0.5 2.5, 0.5 0.5))'

test('GEOSSubdivideByGrid clips a polygon to grid cells', (t) => {
  const input = wktToGeom(rectangleWkt)
  const expected = wktToGeom('GEOMETRYCOLLECTION (POLYGON ((2 2.5, 1 2.5, 1 2, 2 2, 2 2.5)), POLYGON ((2.5 2, 2.5 2.5, 2 2.5, 2 2, 2.5 2)), POLYGON ((1 1, 2 1, 2 2, 1 2, 1 1)), POLYGON ((2.5 1, 2.5 2, 2 2, 2 1, 2.5 1)), POLYGON ((1 0.5, 2 0.5, 2 1, 1 1, 1 0.5)), POLYGON ((2 0.5, 2.5 0.5, 2.5 1, 2 1, 2 0.5)))')
  const result = geos.GEOSSubdivideByGrid(input, 1, 0, 5, 3, 4, 3, 0)

  t.ok(result, 'grid subdivision returns a geometry')
  t.equal(geos.GEOSGetNumGeometries(result), 6, 'six intersected cells are returned')
  t.equal(geos.GEOSEquals(result, expected), 1, 'subdivision matches the upstream GEOS result')

  destroyGeoms(input, expected, result)
  t.end()
})

test('GEOSSubdivideByGrid can include the exterior remainder', (t) => {
  const input = wktToGeom(rectangleWkt)
  const result = geos.GEOSSubdivideByGrid(input, 1, 0, 5, 3, 4, 3, 1)

  t.ok(result, 'grid subdivision with exterior returns a geometry')
  t.equal(geos.GEOSGetNumGeometries(result), 7, 'the exterior remainder is included as a seventh geometry')

  destroyGeoms(input, result)
  t.end()
})

test('GEOSGridIntersectionFractions writes row-major float coverage fractions', (t) => {
  const input = wktToGeom(rectangleWkt)
  const values = new Float32Array(12).fill(99)
  const valuesPtr = geos.Module._malloc(values.length * values.BYTES_PER_ELEMENT)
  geos.Module.HEAPF32.set(values, valuesPtr / values.BYTES_PER_ELEMENT)

  const status = geos.GEOSGridIntersectionFractions(input, 1, 0, 5, 3, 4, 3, valuesPtr)
  const result = Array.from(new Float32Array(geos.Module.HEAPF32.buffer, valuesPtr, values.length))

  t.equal(status, 1, 'grid intersection succeeds')
  t.deepEqual(result, [0.5, 0.25, 0, 0, 1, 0.5, 0, 0, 0.5, 0.25, 0, 0], 'fractions match and cells outside the geometry are zeroed')

  geos.Module._free(valuesPtr)
  destroyGeoms(input)
  t.end()
})
