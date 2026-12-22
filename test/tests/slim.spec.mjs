import test from 'tape'
import { readFile } from 'node:fs/promises'
import initEmbedded from '../../build/package/geos.esm.js'

const slimUrl = new URL('../../build/package/geos.slim.esm.js', import.meta.url)
const wasmUrl = new URL('../../build/package/geos.wasm', import.meta.url)
// every query string yields a module instance with its own state
const importSlim = async (id) => (await import(`${slimUrl.href}?${id}`)).default

function bufferArea (geos) {
  const point = geos.GEOSGeom_createPointFromXY(1, 2)
  const buffer = geos.GEOSBuffer(point, 10, 8)
  const areaPtr = geos.Module._malloc(8)
  geos.GEOSArea(buffer, areaPtr)
  const area = geos.Module.getValue(areaPtr, 'double')
  geos.Module._free(areaPtr)
  geos.GEOSGeom_destroy(buffer)
  geos.GEOSGeom_destroy(point)
  return area
}

test('slim: loads geos.wasm next to the module and matches the embedded build', async (t) => {
  const init = await importSlim('default')
  const [slim, embedded] = await Promise.all([init(), initEmbedded()])
  t.equal(slim.GEOSversion(), embedded.GEOSversion())
  t.equal(bufferArea(slim), bufferArea(embedded))
  t.equal(await init(), slim, 'initializes once')
  t.end()
})

test('slim: accepts wasmUrl, wasmBinary and wasmModule', async (t) => {
  const bytes = await readFile(wasmUrl)
  const wasmModule = await WebAssembly.compile(bytes)
  const configs = { wasmUrl, wasmBinary: bytes, wasmModule }
  for (const [name, value] of Object.entries(configs)) {
    const geos = await (await importSlim(name))({ [name]: value })
    t.ok(bufferArea(geos) > 312, name)
  }
  t.end()
})

test('slim: rejects when geos.wasm is missing and allows a retry', async (t) => {
  const init = await importSlim('retry')
  const consoleError = console.error
  console.error = () => {}
  try {
    await init({ wasmUrl: new URL('./missing.wasm', import.meta.url) })
    t.fail('should reject')
  } catch (error) {
    t.ok(error, 'rejects')
  } finally {
    console.error = consoleError
  }
  t.ok(bufferArea(await init({ wasmUrl })) > 312, 'second attempt succeeds')
  t.end()
})
