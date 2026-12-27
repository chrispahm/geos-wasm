# geos-wasm

This is a WebAssembly build of [GEOS](https://github.com/libgeos/geos) using [Emscripten](https://emscripten.org/). It can be used in the browser or in Node.js, bun, or deno.

GEOS is a C/C++ port of the [Java Topology Suite](
  https://github.com/locationtech/jts
), a library for performing operations on planar geometry.
GEOS provides many of the algorithms used by [PostGIS](http://www.postgis.net/), the [Shapely](http://www.postgis.net/) package for Python, the [sf](https://github.com/r-spatial/sf) package for R, and others.

[Demo](https://chrispahm.github.io/geos-wasm/examples/buffer) • [API Documentation](https://chrispahm.github.io/geos-wasm/)

## Installation

### Browser

```html
<script type="module">
  import initGeosJs from './build/package/geos.esm.js';
  const geos = await initGeosJs();
</script>
```

### Node.js

```js
import initGeosJs from './src/index.mjs';
const geos = await initGeosJs();
```

### Separate WebAssembly binary

The default entry point embeds the WebAssembly binary in the JavaScript file, so it works everywhere without configuration. `geos-wasm/slim` loads `geos.wasm` as a separate file instead. Browsers can compile it while it downloads and cache it independently: an update of the JavaScript layer (about 14 kB gzipped) does not invalidate the binary (about 600 kB gzipped).

```js
import initGeosJs from 'geos-wasm/slim'

// loads geos.wasm from the directory of the JavaScript module
const geos = await initGeosJs()
```

If your bundler does not copy `geos.wasm` automatically, pass its URL, e.g. with Vite:

```js
import initGeosJs from 'geos-wasm/slim'
import wasmUrl from 'geos-wasm/geos.wasm?url'

const geos = await initGeosJs({ wasmUrl })
```

Instead of `wasmUrl`, you can also pass the bytes (`wasmBinary`) or a compiled `WebAssembly.Module` (`wasmModule`), for example to share it with workers. Serve the file as `application/wasm`; otherwise the browser cannot compile it while streaming.

### Memory limits

By default, GEOS uses 32-bit memory, which can grow to 4 GB. With the experimental `memory64` option, it can grow to 16 GB:

```js
const geos = await initGeosJs({ memory64: true })
```

The 64-bit build is slower, mainly for many short calls, and needs more memory for the same geometries. Both entry points load its binary from the separate file `geos64.wasm` (also available as `geos-wasm/geos64.wasm`); the `wasmUrl`, `wasmBinary` and `wasmModule` options apply to it. It needs Chrome 133, Firefox 134, Safari 27.3, or Node.js 24. The option cannot be changed after the first call.

Pointers are JavaScript numbers in both builds. Pointers and `size_t` values in WebAssembly memory, however, have 4 bytes in the 32-bit and 8 bytes in the 64-bit build. Code that supports both uses `geos.pointerSize`, `geos.readPointer` and `geos.writePointers`:

```js
const geomsPtr = geos.Module._malloc(geoms.length * geos.pointerSize)
geos.writePointers(geomsPtr, geoms)
```

Use `p` for pointers in the signatures of callbacks, for example `geos.Module.addFunction(callback, 'vpp')`.

### Runtime requirements

The module uses native WebAssembly exception handling, which is available in Chrome 95, Firefox 100, Safari 15.2, and Node.js 17 or newer.

## Example

```js
import initGeosJs from '../../build/package/geos.esm.js'
// initGeosJs returns a promise that resolves to a GEOS object
const geos = await initGeosJs()

// use the GEOS object to call GEOS functions
// Example: get the area of a polygon
// create a WKT reader
const reader = geos.GEOSWKTReader_create()
const wkt = 'POLYGON ((0 0, 1 0, 1 1, 0 1, 0 0))'
// read the WKT string into a GEOS geometry -> returns a pointer
const size = wkt.length + 1
const wktPtr = geos.Module._malloc(size)
geos.Module.stringToUTF8(wkt, wktPtr, size)
const geomPtr = geos.GEOSWKTReader_read(reader, wktPtr)
// create a pointer where the area will be written to
const areaPtr = geos.Module._malloc(8)
// calculate the area of the geometry
geos.GEOSArea(geomPtr, areaPtr)
// read the area from the pointer into a JS number
const area = geos.Module.getValue(areaPtr, 'double')

console.log(area) // area = 1

// free the WKT reader, the geometry, and the pointers
geos.GEOSWKTReader_destroy(reader)
geos.GEOSGeom_destroy(geomPtr)
geos.GEOSFree(areaPtr)
geos.Module._free(wktPtr)
```

## API

Please refer to the
[API documentation](https://chrispahm.github.io/geos-wasm/).

## Development

### Prerequisites

- [Emscripten](https://emscripten.org/docs/getting_started/downloads.html) 4.0.20 or newer
- [Node.js](https://nodejs.org/en/download/)
- [Doxygen](https://www.doxygen.nl/download.html)

### Compiling

The compiling process and overall project structure is largely copied from [gdal3](https://github.com/bugra9/gdal3.js)! Thanks for the great work!

- Clone the repository.
- Run `npm install`.
- Run `npm run make` or `make`. Run `make type=debug` for a debug version.

### Testing

```sh
npm test
```

### Contribution

Contributions are welcome!
Please open an issue in order to discuss contributions before submitting a pull request.
