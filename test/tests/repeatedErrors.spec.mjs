import test from 'tape'
import initGeosJs from '../../build/package/geos.esm.js'

const geos = await initGeosJs()
const reader = geos.GEOSWKTReader_create()

const read = (wkt) => {
  const size = wkt.length + 1
  const pointer = geos.Module._malloc(size)
  geos.Module.stringToUTF8(wkt, pointer, size)
  try {
    return geos.GEOSWKTReader_read(reader, pointer)
  } finally {
    geos.Module._free(pointer)
  }
}

// Runs a failing function often enough to exhaust the 64 KiB stack if every
// error leaves something behind, and counts how often it fails as expected.
const countErrors = (func, message) => {
  let count = 0
  for (let i = 0; i < 20000; i++) {
    try {
      func()
    } catch (error) {
      if (error.message.includes(message)) count++
    }
  }
  return count
}

const checkModule = (t) => {
  const polygon = read('POLYGON ((0 0, 2 0, 2 2, 0 2, 0 0))')
  t.equal(geos.GEOSGetNumCoordinates(polygon), 5, 'the module still works')
  geos.GEOSGeom_destroy(polygon)
}

test('GEOS errors do not exhaust the module', (t) => {
  const stack = geos.Module.stackSave()
  const heap = geos.Module.HEAPU8.length
  t.equal(countErrors(() => read('NOT WKT'), 'ParseException'), 20000, 'every error is thrown')
  t.equal(geos.Module.stackSave(), stack, 'the stack is restored')
  t.equal(geos.Module.HEAPU8.length, heap, 'the memory does not grow')
  checkModule(t)
  t.end()
})

test('errors in callbacks do not exhaust the module', (t) => {
  const point = read('POINT (1 1)')
  const tree = geos.GEOSSTRtree_create(4)
  geos.GEOSSTRtree_insert(tree, point, point)
  const stack = geos.Module.stackSave()
  for (const [callback, message] of [
    [() => { throw new Error('from callback') }, 'from callback'],
    [() => { read('NOT WKT') }, 'ParseException']
  ]) {
    const pointer = geos.Module.addFunction(callback, 'vii')
    t.equal(countErrors(() => geos.GEOSSTRtree_query(tree, point, pointer, 0), message), 20000, message)
    t.equal(geos.Module.stackSave(), stack, 'the stack is restored')
    geos.Module.removeFunction(pointer)
  }
  geos.GEOSSTRtree_destroy(tree)
  geos.GEOSGeom_destroy(point)
  checkModule(t)
  t.end()
})
