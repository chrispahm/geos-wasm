import resolve from '@rollup/plugin-node-resolve'
import commonjs from '@rollup/plugin-commonjs'
import terser from '@rollup/plugin-terser'
import { copyFileSync, readFileSync } from 'fs'
import nodePolyfills from 'rollup-plugin-polyfill-node'

const pkg = JSON.parse(readFileSync('./package.json'))

const modulePlugins = () => [
  resolve({
    browser: true,
    preferBuiltins: false
  }),
  commonjs({
    transformMixedEsModules: true
  }),
  nodePolyfills({
    include: null
  }),
  terser({
    format: {
      semicolons: false
    }
  })
]

export default [
  {
    input: 'src/index.mjs',
    external: ['module', 'node:module'],
    output: [
      {
        name: 'geos',
        file: pkg.module,
        inlineDynamicImports: true,
        format: 'es'
      },
      {
        name: 'geos',
        inlineDynamicImports: true,
        file: 'docs/assets/geos.esm.js',
        format: 'es'
      }
    ],
    plugins: modulePlugins()
  },
  {
    input: 'src/slim.mjs',
    external: ['module', 'node:module'],
    output: {
      file: 'build/package/geos.slim.esm.js',
      inlineDynamicImports: true,
      format: 'es'
    },
    plugins: [
      ...modulePlugins(),
      {
        name: 'copy-wasm',
        writeBundle () {
          copyFileSync('build/package/slim/geos.wasm', 'build/package/geos.wasm')
          copyFileSync('build/package/memory64/geos64.wasm', 'build/package/geos64.wasm')
        }
      }
    ]
  },
  {
    input: 'src/helpers/index.mjs',
    output: [
      {
        file: 'build/package/helpers/geos.helpers.esm.js',
        format: 'es'
      },
      {
        file: 'docs/assets/geos.helpers.esm.js',
        format: 'es'
      }
    ],
    plugins: [
      terser({
        format: {
          semicolons: false
        }
      })
    ]
  }
]
