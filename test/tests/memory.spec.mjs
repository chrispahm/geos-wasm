import test from 'tape'
import initGeosJs from '../../build/package/geos.esm.js'
import { geos, wktToGeom, geomToWkt, destroyGeoms } from '../testUtils.mjs'

const memory64 = geos.pointerSize === 8

test('pointers are written and read as unsigned numbers', (t) => {
  const pointers = memory64 ? [1, 2 ** 31, 2 ** 33 + 5] : [1, 2 ** 31, 2 ** 32 - 4]
  const ptr = geos.Module._malloc(pointers.length * geos.pointerSize)
  geos.writePointers(ptr, pointers)
  t.deepEqual(pointers.map((_, i) => geos.readPointer(ptr + i * geos.pointerSize)), pointers)
  geos.Module._free(ptr)
  t.end()
})

test('geometries work above 2 GB', (t) => {
  const reserved = []
  while (reserved.length < 3 && geos.Module.HEAPU8.length < 2 ** 31) {
    reserved.push(geos.Module._malloc(2 ** 30))
  }
  t.ok(reserved.every((ptr) => ptr > 0), 'more than 2 GB can be allocated')

  const geoms = Array.from({ length: 100 }, (_, i) => wktToGeom(`POINT (${i} 0)`))
  t.ok(Math.max(...geoms) > 2 ** 31, 'geometries have addresses above 2 GB')
  t.equal(geomToWkt(geoms[99], 0), 'POINT (99 0)')

  destroyGeoms(...geoms)
  reserved.forEach((ptr) => geos.Module._free(ptr))
  t.end()
})

test('the memory size cannot be changed after the initialization', async (t) => {
  t.equal(await initGeosJs(), geos)
  t.equal(await initGeosJs({ memory64 }), geos)
  try {
    await initGeosJs({ memory64: !memory64 })
    t.fail('initialization must be rejected')
  } catch (error) {
    t.ok(error.message.includes('already initialized'))
  }
  t.end()
})
