// Preload this file to run any test of the 32-bit build with addresses above 2 GB,
// which do not fit into a signed 32-bit integer:
// node --import ./test/highMemory.mjs test/tests/GEOSArea.spec.mjs
import initGeosJs from '../build/package/geos.esm.js'

const geos = await initGeosJs()
// The memory is reserved, but never written, so it does not occupy RAM.
for (let i = 0; i < 2; i++) {
  if (!geos.Module._malloc(2 ** 30)) throw new Error('Failed to reserve memory')
}
