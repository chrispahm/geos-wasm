import jsdoc2md from 'jsdoc-to-markdown'
import fs from 'fs'

/* input and output paths */
const inputFile = './src/allCFunctions.mjs'
const functionsFile = './src/addGeosFunctions.mjs'
const nativeFunctionsFile = './src/native/geosWasmBatch.mjs'
const outputDir = './build/package'
const helpersDir = './build/package/helpers'
const emscriptenTypes = fs.readFileSync('./node_modules/@types/emscripten/index.d.ts', 'utf8')

/* create output directory if it doesn't exist */
if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir)

/* get template data */
const templateData = await jsdoc2md.getTemplateData({
  files: [inputFile, functionsFile, nativeFunctionsFile],
  configure: './jsdoc.conf'
})

function createFunctionString (identifier, returnType, functionName, params) {
  let functionString = '/**' + '\n'
  if (identifier.description) {
    functionString +=
      `  * ${identifier.description.replace(/\n/g, '\n* ')}` + '\n'
  }
  identifier.params?.forEach((param) => {
    functionString += `  * @param ${param.name} - ${param.description}` + '\n'
  })
  if (identifier.returns?.[0]?.description) {
    functionString +=
      `  * @returns ${returnType} - ${identifier.returns[0].description}` +
      '\n'
  }
  if (identifier.see) {
    functionString += `  * @see ${identifier.see[0]}` + '\n'
  }
  functionString += '  */' + '\n'
  functionString += `  ${functionName}(${params.join(', ')}): ${returnType};`
  return functionString
}
// Create a TypeScript interface property for each function as a string, in the format
// function(param1: string, param2: number): number;
const allFunctionsTypes = templateData
  .map((identifier) => {
    if (
      (identifier.kind === 'member' || identifier.kind === 'function') &&
      identifier.name.includes('GEOS')
    ) {
      const params =
        identifier.params?.map((param) => {
          return `${param.name}: ${param.type.names[0]}`
        }) || []

      const returnType = identifier.returns?.[0]?.type?.names[0] || 'void'
      // remove geos. from the function name
      const functionName = identifier.name.replace('geos.', '')
      const functionString = createFunctionString(
        identifier,
        returnType,
        functionName,
        params
      )
      return functionString
    }
    return ''
  })
  .filter(Boolean)

const allModuleFunctions = templateData
  .map((identifier) => {
    if (identifier.kind === 'member' && !identifier.name.includes('GEOS')) {
      const params =
        identifier.params?.map((param) => {
          return `${param.name}: ${param.type.names[0]}`
        }) || []

      const returnType = identifier.returns?.[0]?.type?.names[0] || 'void'
      // remove geos. from the function name
      const functionName = identifier.name.replace('geos.', '')
      const functionString = createFunctionString(
        identifier,
        returnType,
        functionName,
        params
      )
      return functionString
    }
    return ''
  })
  .filter(Boolean)

// All typedefs
const allTypedefs = templateData.map((identifier) => {
  if (identifier.kind === 'typedef') {
    return `export type ${identifier.name} = ${identifier.type.names[0]}`
  }
  return ''
}).filter(Boolean)

// All callbacks
const allCallbacks = templateData.map((identifier) => {
  if (identifier.kind === 'callback') {
    const params = identifier.params.map((param) => {
      return `${param.name}: ${param.type.names[0]}`
    })

    return `export type ${identifier.name} = (${params.join(', ')}) => void`
  }
  return ''
}).filter(Boolean)

// All enums
const allEnums = templateData.map((identifier) => {
  if (identifier.kind === 'enum') {
    const values = identifier.properties.map((prop, i) => {
      return `${prop.name} = ${prop.defaultvalue}${i === identifier.properties.length - 1 ? '' : ','}`
    })

    return `export enum ${identifier.name.replace('geos.', '')} {
  ${values.join('\n  ')}
}`
  }
  return ''
}).filter(Boolean)

const output = `
${emscriptenTypes}

export interface Module extends EmscriptenModule {
  addFunction(func: (...args: any[]) => any, signature?: string): number;
  removeFunction(funcPtr: number): void;
  ${allModuleFunctions.join('\n  ')}
}

${allTypedefs.join('\n')}

${allCallbacks.join('\n')}

${allEnums.join('\n')}

export interface geos {
  ${templateData.filter((identifier) => identifier.kind === 'enum').map(({ name }) => `${name.replace('geos.', '')}: typeof ${name.replace('geos.', '')}`).join('\n  ')}
  ${allFunctionsTypes.join('\n  ')}
  Module: Module;
  /** Size of a pointer (and of size_t) in bytes: 4, or 8 with the memory64 option. */
  pointerSize: 4 | 8;
  /** Read a pointer or size_t from WebAssembly memory. */
  readPointer(address: number): number;
  /** Write consecutive pointers (geos.pointerSize bytes each) to WebAssembly memory. */
  writePointers(address: number, values: ArrayLike<number>): void;
}

export interface Config {
  /** 
    * If autoInit is true, the GEOS library will be initialized when the geos object is created.
    * @default true
  */ 
  autoInit?: boolean;
  errorHandler?: (message: string) => void;
  noticeHandler?: (message: string) => void;
  /**
    * Use 64-bit memory, which can grow to 16 GB instead of 4 GB but is slower. The
    * binary is always loaded from geos64.wasm. Needs Chrome 133, Firefox 134,
    * Safari 27.3 or Node.js 24.
    * @default false
  */
  memory64?: boolean;
  /**
    * URL of geos.wasm (geos64.wasm with memory64). The default entry point only
    * uses it with memory64, because it embeds the 32-bit binary.
    * @default geos.wasm or geos64.wasm next to the JavaScript module
  */
  wasmUrl?: string | URL;
  /** Bytes of geos.wasm, used instead of fetching it. */
  wasmBinary?: ArrayBuffer | Uint8Array;
  /** Compiled geos.wasm, e.g. shared with a worker. */
  wasmModule?: WebAssembly.Module;
}

export default function initGeosJs(config?: Config): Promise<geos>;`

fs.writeFileSync(`${outputDir}/geos.esm.d.ts`, output)
fs.writeFileSync(`${outputDir}/geos.slim.esm.d.ts`, `export * from './geos.esm.js'
export { default } from './geos.esm.js'
`)

// and for the helper module
const helperTemplateData = await jsdoc2md.getTemplateData({
  files: './src/helpers/*.mjs',
  configure: './jsdoc.conf'
})

const helperFunctions = helperTemplateData
  .map((identifier) => {
    if (identifier.kind === 'function') {
      const params =
        identifier.params?.map((param) => {
          return `${param.name}: ${param.type.names[0]}`
        }) || []

      const returnType = identifier.returns?.[0]?.type?.names[0] || 'void'
      const functionName = 'export function ' + identifier.name
      const functionString = createFunctionString(
        identifier,
        returnType,
        functionName,
        params
      )
      return functionString
    }
    return ''
  })
  .filter(Boolean)

const helperOutput = `// <reference types="geojson">
${helperFunctions.join('\n ')}

export default {
  geojsonToGeosGeom,
  geosGeomToGeojson
}
`

fs.writeFileSync(`${helpersDir}/geos.helpers.esm.d.ts`, helperOutput)
