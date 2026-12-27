// Pointer handling shared by the 32-bit and the 64-bit build. JavaScript only ever
// sees pointers as unsigned numbers: wasm32 returns addresses above 2 GB as negative
// i32 values, and wasm64 uses BigInts. Both are converted at the WebAssembly boundary.
// Addresses stay far below 2^53, because memories are limited to 16 GB.

const HIGH_WORD = 2 ** 32

// null, undefined and false are accepted as null pointers, as they are for i32 values
const toBigInt = (value) => value ? BigInt(value) : 0n

/**
 * Bind an exported C function.
 * @param {object} Module - The Emscripten module.
 * @param {string} name - Name of the C function.
 * @param {string} returnType - 'pointer' (also for size_t), 'number' or 'null'.
 * @param {string[]} argTypes - 'pointer' (also for size_t) or 'number'.
 * @param {boolean} memory64 - Whether the module is the 64-bit build.
 * @returns {function} The bound function.
 * @private
 */
export function bindFunction (Module, name, returnType, argTypes, memory64) {
  const func = Module[`_${name}`]
  const returnsPointer = returnType === 'pointer'
  if (!memory64) {
    return returnsPointer ? (...args) => func(...args) >>> 0 : func
  }

  const pointers = argTypes.flatMap((type, i) => type === 'pointer' ? [i] : [])
  return (...args) => {
    for (const i of pointers) args[i] = toBigInt(args[i])
    const result = func(...args)
    return returnsPointer ? Number(result) : result
  }
}

/**
 * Let callbacks receive and return pointers ('p' in the signature) as numbers.
 * @private
 */
export function wrapAddFunction (addFunction, memory64) {
  return (func, signature) => {
    if (!signature?.includes('p')) return addFunction(func, signature)
    const fromC = memory64 ? Number : (value) => value >>> 0
    const returnsPointer = signature[0] === 'p'
    const pointers = [...signature.slice(1)].flatMap((type, i) => type === 'p' ? [i] : [])
    return addFunction((...args) => {
      for (const i of pointers) args[i] = fromC(args[i])
      const result = func(...args)
      return returnsPointer && memory64 ? toBigInt(result) : result
    }, signature)
  }
}

/**
 * Add the helpers for arrays of pointers in WebAssembly memory.
 * @private
 */
export function addPointerHelpers (Module, geos, memory64) {
  /**
   * Size of a pointer (and of size_t) in bytes: 4, or 8 with the memory64 option.
   * @type {number}
   * @alias module:geos
   */
  geos.pointerSize = memory64 ? 8 : 4

  /**
   * Read a pointer or size_t from WebAssembly memory.
   * @param {Pointer} address - Address of the value.
   * @returns {number} The value.
   * @alias module:geos
   */
  geos.readPointer = (address) => {
    const heap = Module.HEAPU32
    const index = address / 4
    return memory64 ? heap[index] + heap[index + 1] * HIGH_WORD : heap[index]
  }

  /**
   * Write consecutive pointers to WebAssembly memory. The memory must hold at
   * least values.length * geos.pointerSize bytes.
   * @param {Pointer} address - Address of the first value.
   * @param {ArrayLike<number>} values - The pointers.
   * @returns {void}
   * @alias module:geos
   */
  geos.writePointers = (address, values) => {
    const heap = Module.HEAPU32
    const index = address / 4
    if (!memory64) {
      heap.set(values, index)
      return
    }
    for (let i = 0; i < values.length; i++) {
      heap[index + 2 * i] = values[i]
      heap[index + 2 * i + 1] = values[i] / HIGH_WORD
    }
  }
}
