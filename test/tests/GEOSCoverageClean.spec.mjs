import test from 'tape'
import { destroyGeoms, geos, wktToGeom } from '../testUtils.mjs'

const dirtyCoverageWkt = 'GEOMETRYCOLLECTION (POLYGON ((0 0, 10.0001 0, 10 10, 0 10, 0 0)), POLYGON ((10 0, 20 0, 20 10, 10 10, 10 0)))'

test('GEOSCoverageClean returns a valid two-polygon coverage', (t) => {
  const input = wktToGeom(dirtyCoverageWkt)
  const cleaned = geos.GEOSCoverageClean(input)

  t.ok(cleaned, 'cleaning returns a geometry')
  t.equal(geos.GEOSGetNumGeometries(cleaned), 2, 'the number of coverage members is preserved')
  t.equal(geos.GEOSCoverageIsValid(cleaned, 0, 0), 1, 'the cleaned coverage is valid')

  destroyGeoms(input, cleaned)
  t.end()
})

test('GEOSCoverageCleanWithParams applies all parameter setters', (t) => {
  const input = wktToGeom(dirtyCoverageWkt)
  const params = geos.GEOSCoverageCleanParams_create()
  t.ok(params, 'parameter object is created')
  t.equal(geos.GEOSCoverageCleanParams_setSnappingDistance(params, 0.001), 1, 'snapping distance is set')
  t.equal(geos.GEOSCoverageCleanParams_setGapMaximumWidth(params, 0.01), 1, 'gap width is set')
  t.equal(geos.GEOSCoverageCleanParams_setOverlapMergeStrategy(params, geos.GEOSOverlapMerge.GEOS_MERGE_MIN_INDEX), 1, 'overlap merge strategy is set')

  const cleaned = geos.GEOSCoverageCleanWithParams(input, params)
  t.ok(cleaned, 'parameterized cleaning returns a geometry')
  t.equal(geos.GEOSGetNumGeometries(cleaned), 2, 'parameterized result contains both polygons')
  t.equal(geos.GEOSCoverageIsValid(cleaned, 0, 0), 1, 'parameterized result is a valid coverage')

  geos.GEOSCoverageCleanParams_destroy(params)
  destroyGeoms(input, cleaned)
  t.end()
})

test('GEOSCoverageEdges extracts interior and exterior edges', (t) => {
  const input = wktToGeom('GEOMETRYCOLLECTION (POLYGON ((1 1, 1 6, 6 5, 9 6, 9 1, 1 1)), POLYGON ((1 9, 6 9, 6 5, 1 6, 1 9)))')
  const expectedInterior = wktToGeom('MULTILINESTRING ((1 6, 6 5))')
  const expectedExterior = wktToGeom('MULTILINESTRING ((1 6, 1 1, 9 1, 9 6, 6 5), (1 6, 1 9, 6 9, 6 5))')
  const interior = geos.GEOSCoverageEdges(input, 2)
  const exterior = geos.GEOSCoverageEdges(input, 1)

  t.equal(geos.GEOSEquals(interior, expectedInterior), 1, 'interior shared edge is returned')
  t.equal(geos.GEOSEquals(exterior, expectedExterior), 1, 'exterior non-shared edges are returned')

  destroyGeoms(input, expectedInterior, expectedExterior, interior, exterior)
  t.end()
})
