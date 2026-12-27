import { initCFunctions, geos } from './allCFunctions.mjs'

/**
 * Creates the init function for an Emscripten module factory.
 * @param {function} CModule - Factory of the 32-bit module.
 * @param {function} CModule64 - Factory of the 64-bit module, which always loads
 * its binary from geos64.wasm.
 * @private
 */
export function createInit (CModule, CModule64) {
  let geosJsPromise
  let memory64

  return function initGeosJs (config = {}) {
    if (geosJsPromise) {
      if (config.memory64 !== undefined && Boolean(config.memory64) !== memory64) {
        return Promise.reject(new Error(
          `GEOS is already initialized with ${memory64 ? 64 : 32}-bit memory.`
        ))
      }
      return geosJsPromise
    }
    memory64 = Boolean(config.memory64)

    const Module = geos.Module
    const { wasmUrl, wasmBinary, wasmModule } = config
    // clear the sources of an earlier, failed call
    delete Module.locateFile
    delete Module.wasmBinary
    delete Module.instantiateWasm

    if (wasmUrl) Module.locateFile = () => String(wasmUrl)
    if (wasmBinary) Module.wasmBinary = wasmBinary

    const started = new Promise((resolve, reject) => {
      if (wasmModule) {
        Module.instantiateWasm = (imports, receiveInstance) => {
          WebAssembly.instantiate(wasmModule, imports)
            .then((instance) => receiveInstance(instance, wasmModule))
            .catch(reject)
          return {}
        }
      }

      Module.print = function p (text) {
        console.debug(`geos stdout: ${text}`)
      }

      Module.printErr = function p (text) {
        console.error(`geos stderr: ${text}`)
      }

      Module.onRuntimeInitialized = function onRuntimeInitialized () {
        try {
          initCFunctions(config)
        } catch (error) {
          console.log('error initializing geos.js', error)
        }
      }

      Module.destroy = function destroy () {
        /* Clean up the global context */
        geos.finishGEOS()
      }

      const createModule = memory64 ? CModule64 : CModule
      createModule(Module).then(() => resolve(geos), reject)
    })

    geosJsPromise = started
    // allow another attempt, e.g. after a failed download of geos.wasm
    started.catch(() => { geosJsPromise = undefined })
    return geosJsPromise
  }
}
