// Preload this file to run any test against the 64-bit build, with all addresses
// above 4 GB (needs Node.js 24):
// node --import ./test/memory64.mjs test/tests/GEOSArea.spec.mjs
// GEOS is only initialized once, so the tests receive this instance.
import initGeosJs from '../build/package/geos.esm.js'

const geos = await initGeosJs({ memory64: true })
// The memory is reserved, but never written, so it does not occupy RAM.
for (let i = 0; i < 5; i++) {
  if (!geos.Module._malloc(2 ** 30)) throw new Error('Failed to reserve memory')
}
