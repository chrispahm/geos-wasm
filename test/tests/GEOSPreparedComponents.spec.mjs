import test from 'tape'
import initGeosJs from '../../build/package/geos.esm.js'

// Prepared predicates skip parts of the prepared geometry outside the envelope
// of the other geometry (patches/prepared-polygon-envelope.patch).
test('prepared predicates agree with unprepared ones for geometries with many parts', async (t) => {
  const geos = await initGeosJs()
  const reader = geos.GEOSWKTReader_create()
  const read = (wkt) => {
    const bytes = new TextEncoder().encode(wkt + '\0')
    const pointer = geos.Module._malloc(bytes.length)
    geos.Module.HEAPU8.set(bytes, pointer)
    const geometry = geos.GEOSWKTReader_read(reader, pointer)
    geos.Module._free(pointer)
    return geometry
  }
  const ring = (x, y, size) =>
    `(${x} ${y}, ${x + size} ${y}, ${x + size} ${y + size}, ${x} ${y + size}, ${x} ${y})`
  const squares = []
  for (let x = 0; x < 5; x++) {
    for (let y = 0; y < 5; y++) squares.push(`(${ring(x * 10, y * 10, 6)}, ${ring(x * 10 + 2, y * 10 + 2, 2)})`)
  }
  const target = read(`MULTIPOLYGON (${squares.join(', ')})`)
  const prepared = geos.GEOSPrepare(target)
  const others = []
  for (let x = -4; x < 50; x += 2) {
    for (let y = -4; y < 50; y += 6) {
      // Inside a square, inside a hole, in a gap, and around whole squares.
      for (const size of [1, 2, 6, 14]) others.push(`POLYGON (${ring(x, y, size)})`)
    }
  }
  others.push('MULTIPOLYGON (((1 1, 2 1, 2 2, 1 1)), ((-1 -1, 9 -1, 9 9, -1 9, -1 -1)))')
  others.push('GEOMETRYCOLLECTION (POINT (1 1), POLYGON ((-1 -1, 49 -1, 49 49, -1 49, -1 -1)))')
  others.push('POLYGON EMPTY')
  const counts = {}
  let differences = 0
  for (const wkt of others) {
    const other = read(wkt)
    for (const name of ['Contains', 'Covers', 'Intersects', 'Disjoint']) {
      const expected = geos[`GEOS${name}`](target, other)
      if (geos[`GEOSPrepared${name}`](prepared, other) !== expected) differences++
      counts[name] = (counts[name] ?? 0) + expected
    }
    // An intersection exists exactly if the distance is zero.
    if (geos.GEOSPreparedDistanceWithin(prepared, other, 0) !== geos.GEOSDistanceWithin(target, other, 0)) differences++
    geos.GEOSGeom_destroy(other)
  }
  t.equal(differences, 0, `${others.length} geometries`)
  for (const [name, count] of Object.entries(counts)) t.ok(count > 0 && count < others.length, `${name} has both results`)
  geos.GEOSPreparedGeom_destroy(prepared)
  geos.GEOSGeom_destroy(target)
  geos.GEOSWKTReader_destroy(reader)
  t.end()
})
