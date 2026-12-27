# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [4.2.0](https://github.com/chrispahm/geos-wasm/compare/v4.1.1...v4.2.0) - 2026-12-27

### Added

- Experimental `memory64` option of `initGeosJs()`, which uses 64-bit memory that can grow to 16 GB. Its binary is the separate file `geos64.wasm`
- `geos.pointerSize`, `geos.readPointer()` and `geos.writePointers()` for pointers in WebAssembly memory
- `p` in the signatures of `Module.addFunction()` passes pointers to callbacks as unsigned numbers

### Changed

- The memory can grow to 4 GB instead of 2 GB. Pointers above 2 GB are returned as unsigned numbers. Code that calculates indices with `ptr >> 2` must use `ptr / 4` or `ptr >>> 2`

## [4.1.1](https://github.com/chrispahm/geos-wasm/compare/v4.1.0...v4.1.1) - 2026-12-26

### Changed

- Prepared polygon predicates (`GEOSPreparedContains`, `GEOSPreparedCovers`, `GEOSPreparedContainsProperly`, `GEOSPreparedIntersects`) and prepared distances are up to 5 times faster if the prepared polygon has many parts or holes. The build applies a small patch to GEOS from `patches/`; results do not change

### Fixed

- The module crashed after about 2,000 GEOS errors, for example when reading many invalid WKT strings, because every error left stack space behind. The same happened when a callback passed to GEOS threw an error. Errors are now thrown after the GEOS function has returned

## [4.1.0](https://github.com/chrispahm/geos-wasm/compare/v4.0.0...v4.1.0) - 2026-12-22

### Added

- `geos-wasm/slim` entry point that loads the WebAssembly binary from a separate, cacheable `geos.wasm`. The binary can also be supplied through the `wasmUrl`, `wasmBinary` or `wasmModule` options. The default entry point still embeds it.

### Fixed

- `initGeosJs()` rejects when the WebAssembly module cannot be loaded, instead of never settling, and can be called again afterwards.
- `geosGeomToGeojson()` wrote past its buffer for lines and polygons with Z values, which could corrupt memory or crash, and returned wrong coordinates for ZM geometries
- `geosGeomToGeojson()` returned `null` for LinearRings instead of a LineString, dropped a Z value of `0` in MultiPoints, and included invalid coordinates for empty Points in MultiPoints. M values are never written
- `geojsonToGeosGeom()` read arbitrary memory when only some coordinates of a geometry had a Z value. Missing Z values are now `NaN`

## [4.0.0](https://github.com/chrispahm/geos-wasm/compare/v3.2.0...v4.0.0) - 2026-12-22

### Breaking changes

- The module now requires a runtime with native WebAssembly exception handling: Chrome 95, Firefox 100, Safari 15.2, or Node.js 17 or newer

### Added

- Native `GEOSWASM*` batch functions that process whole arrays of geometries in one call: total bounds, reading and creating Points, area, contains (plain and prepared), buffer, clip by rectangle, and STRtree insert, query, and nearest. `GEOSWASMContains` and `GEOSWASMPreparedContains` locate Points in polygons through a point-in-area index

### Changed

- Build with native WebAssembly exceptions (`-fwasm-exceptions`) instead of Emscripten's JavaScript-based exceptions, which speeds up most operations and reduces the bundle size
- Link with `-O2` to avoid a [Safari 26.0 bug](https://bugs.webkit.org/show_bug.cgi?id=299629) in modules with native exceptions

## [3.2.0](https://github.com/chrispahm/geos-wasm/compare/v3.1.1...v3.2.0) - 2026-12-22

### Added

- Complete bindings for the GEOS 3.14 and 3.15 C API, including coverage cleaning and edges, clustering, grid subdivision and intersection fractions, curve conversion, XYZ/M coordinates, Hausdorff witness points, minimum spanning trees, and geometry splitting (#46)
- Standalone lifecycle bindings for curve conversion parameter objects
- Functional tests for all newly added GEOS APIs
- Emscripten heap views required by current Emscripten releases

### Changed

- Switched to [GEOS 3.15.1](https://github.com/libgeos/geos/releases/tag/3.15.1)
- Link the WASM module with `em++` so the C++ runtime is included by current Emscripten releases
- Require Emscripten 4.0.20 or newer for the C++ runtime required by GEOS 3.15
- Updated geometry output expectations and tolerance handling for GEOS 3.15

### Fixed

- Restored complete reentrant signatures when Doxygen omits unnamed parameters
- Added TypeScript mappings for float and `size_t` pointers
- Rebuild native artifacts automatically after Emscripten changes and isolate the Doxygen CMake build
- Preserve Node's `createRequire` when bundling current Emscripten output

## [3.1.1](https://github.com/chrispahm/geos-wasm/compare/v3.1.1...v3.0.2) - 2024-12-08

### Fixed

- fixed incorrect starting values for some enums (#42, Matthieu Viry)
- included building doxygen documentation in CI (#41) -> fixes #43
- fixed function signature for `GEOSGeom_getUserData`
- fixed some function parameter descriptions and types

## [3.1.0](https://github.com/chrispahm/geos-wasm/compare/v3.1.0...v3.0.2) - 2024-12-05

### Added

- Support for z-values in GeoJSON helper functions

## [3.0.2](https://github.com/chrispahm/geos-wasm/compare/v3.0.1...v3.0.2) - 2024-11-26

### Fixed

- fixed Emscripten Module types

## [3.0.1](https://github.com/chrispahm/geos-wasm/compare/v3.0.0...v3.0.1) - 2024-11-25

### Fixed

- fixed GEOSversion() function signature

## [3.0.0](https://github.com/chrispahm/geos-wasm/compare/v2.0.0...v3.0.0) - 2024-11-25

### Breaking Changes

- Removed all `string` types from function signatures. All functions now return `number` or `void` and take `number` as arguments. -> Strings must be passed using `geos.Module.UTF8ToString` and read using `geos.Module.stringToUTF8` functions.

### Added

- Function finishGEOS_r
- Function GEOSCoverageIsValid_r
- Function GEOSCoverageSimplifyVW_r
- Function GEOSDisjointSubsetUnion_r
- Function GEOSEqualsIdentical_r
- Function GEOSGeom_createCircularString_r
- Function GEOSGeom_createCompoundCurve_r
- Function GEOSGeom_createCurvePolygon_r
- Function GEOSGeom_createEmptyCircularString_r
- Function GEOSGeom_createEmptyCompoundCurve_r
- Function GEOSGeom_createEmptyCurvePolygon_r
- Function GEOSGeom_createRectangle_r
- Function GEOSGeom_getExtent_r
- Function GEOSGeom_transformXY_r
- Function GEOSGeomGetM_r
- Function GEOSHasM_r
- Function GEOSHilbertCode_r
- Function GEOSLineMergeDirected_r
- Function GEOSLineSubstring_r
- Function GEOSOrientPolygons_r
- Function GEOSPolygonHullSimplify_r
- Function GEOSPolygonHullSimplifyMode_r
- Function GEOSPreparedContainsXY_r
- Function GEOSPreparedIntersectsXY_r
- Function GEOSPreparedRelate_r
- Function GEOSPreparedRelatePattern_r
- Function GEOSRemoveRepeatedPoints_r
- Function GEOSSTRtree_build_r
- Function GEOSWKBReader_setFixStructure_r
- Function GEOSWKTReader_setFixStructure_r

### Fixed

- Performance bottleneck for GEOS relate operations (discussed in <https://github.com/libgeos/geos/issues/1024>, benchmarked in <https://github.com/chrispahm/contains-benchmark>) -> Fixed by <https://github.com/locationtech/jts/pull/1052> in GEOS >= v3.13.0
- #23: Missing C functions since 3.11 and 3.12 (and 3.13)
- #24: Some GEOSPolygonize variant methods' argument/return 'string' types are wrong -> fixed
- #25: GEOSPolygonize variant methods' argument/return 'string' types are wrong -> fixed

### Changed

- Switched to [GEOS 3.13.0](https://libgeos.org/posts/2024-09-06-geos-3-13-released/)
- Updated to emscripten 3.1.72
  