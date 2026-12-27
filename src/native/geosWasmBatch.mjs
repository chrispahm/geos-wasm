// Manual GEOSWASM bindings. This file is intentionally not generated.

/*
 * Function names preserved by generateFunctions.mjs when it regenerates
 * GEOS_EMCC_FLAGS.mk. Do not add these names to the generated GEOS wrapper.
 */
export const geosWasmBatchFunctionNames = [
  'GEOSWASMTotalBounds_r',
  'GEOSWASMReadPointCoordinates_r',
  'GEOSWASMCreatePointsFromCoordinates_r',
  'GEOSWASMArea_r',
  'GEOSWASMContains_r',
  'GEOSWASMPreparedContains_r',
  'GEOSWASMBufferWithParams_r',
  'GEOSWASMClipByRect_r',
  'GEOSWASMSTRtreeInsert_r',
  'GEOSWASMSTRtreeQuery_r',
  'GEOSWASMSTRtreeNearest_r'
]

/*
 * Add low-level bindings for native batch operations.
 *
 * initCFunctions also creates convenience wrappers without the trailing `_r`;
 * those wrappers supply geos._ctx automatically. All pointer/count arguments
 * are JavaScript numbers. Pointer arrays have geos.pointerSize bytes per element. Returned status values
 * are 1 for success and 0 for failure, except that the Point reader returns -1
 * for an empty-Point transform-ineligible batch. See geos_wasm_batch.h for the C ABI.
 */
export default function addGEOSWASMBatchFunctions (geos, bind) {
  /**
   * Compute [xmin, ymin, xmax, ymax] over a pointer array. Null, empty, and
   * NaN-containing extents are ignored. bounds must point to four doubles.
   * All outputs are NaN when there is no usable extent and after a failure.
   * @param {GEOSContextHandle_t} handle - Reentrant GEOS context.
   * @param {NumberPointer} geometries - array of GEOSGeometry pointers.
   * @param {number} count - Number of array elements (uint32).
   * @param {NumberPointer} bounds - Caller-allocated double out[4].
   * @returns {number} 1 on success, 0 on failure.
   * @alias module:geos
   */
  geos.GEOSWASMTotalBounds_r = bind('GEOSWASMTotalBounds_r', 'number', ['pointer', 'pointer', 'number', 'pointer'])

  /**
   * Compute total [xmin, ymin, xmax, ymax] using geos._ctx.
   * @param {NumberPointer} geometries - array of GEOSGeometry pointers.
   * @param {number} count - Number of array elements (uint32).
   * @param {NumberPointer} bounds - Caller-allocated double out[4].
   * @returns {number} 1 on success, 0 on failure.
   * @alias module:geos
   */
  geos.GEOSWASMTotalBounds = null

  /**
   * Read non-empty Point geometries into caller-allocated, point-major
   * interleaved doubles. dimensions is 2 for XY or 3 for XYZ. Null and
   * non-Point inputs fail; an empty Point marks the batch as ineligible.
   * Output contents are unspecified after either non-success status.
   * @param {GEOSContextHandle_t} handle - Reentrant GEOS context.
   * @param {NumberPointer} geometries - array of GEOSGeometry pointers.
   * @param {number} count - Number of Point geometries (uint32).
   * @param {number} dimensions - Coordinate dimension, either 2 or 3.
   * @param {NumberPointer} coordinates - Caller-allocated count * dimensions doubles.
   * @returns {number} 1 on success, -1 for an empty-Point ineligible batch, 0 on failure.
   * @alias module:geos
   */
  geos.GEOSWASMReadPointCoordinates_r = bind('GEOSWASMReadPointCoordinates_r', 'number', ['pointer', 'pointer', 'number', 'number', 'pointer'])

  /**
   * Read a non-empty Point array into interleaved doubles using geos._ctx.
   * @param {NumberPointer} geometries - array of GEOSGeometry pointers.
   * @param {number} count - Number of Point geometries (uint32).
   * @param {number} dimensions - Coordinate dimension, either 2 or 3.
   * @param {NumberPointer} coordinates - Caller-allocated count * dimensions doubles.
   * @returns {number} 1 on success, -1 for an empty-Point ineligible batch, 0 on failure.
   * @alias module:geos
   */
  geos.GEOSWASMReadPointCoordinates = null

  /**
   * Create owned Points from point-major interleaved XY or XYZ doubles.
   * results is caller-allocated pointer storage and is zeroed before
   * validation. Failures destroy partial outputs and reset every slot to null.
   * @param {GEOSContextHandle_t} handle - Reentrant GEOS context.
   * @param {NumberPointer} coordinates - Caller-allocated count * dimensions doubles.
   * @param {number} count - Number of Points to create (uint32).
   * @param {number} dimensions - Coordinate dimension, either 2 or 3.
   * @param {NumberPointer} results - Caller-allocated GEOSGeometry pointer array.
   * @returns {number} 1 on success, 0 on failure.
   * @alias module:geos
   */
  geos.GEOSWASMCreatePointsFromCoordinates_r = bind('GEOSWASMCreatePointsFromCoordinates_r', 'number', ['pointer', 'pointer', 'number', 'number', 'pointer'])

  /**
   * Create owned Points from interleaved doubles using geos._ctx. Failures
   * destroy partial outputs and reset every result slot to null.
   * @param {NumberPointer} coordinates - Caller-allocated count * dimensions doubles.
   * @param {number} count - Number of Points to create (uint32).
   * @param {number} dimensions - Coordinate dimension, either 2 or 3.
   * @param {NumberPointer} results - Caller-allocated GEOSGeometry pointer array.
   * @returns {number} 1 on success, 0 on failure.
   * @alias module:geos
   */
  geos.GEOSWASMCreatePointsFromCoordinates = null

  /**
   * Compute one area per geometry. Null inputs produce NaN. areas must point
   * to count doubles and is reset to NaN values on failure.
   * @param {GEOSContextHandle_t} handle - Reentrant GEOS context.
   * @param {NumberPointer} geometries - array of GEOSGeometry pointers.
   * @param {number} count - Number of array elements (uint32).
   * @param {NumberPointer} areas - Caller-allocated double output array.
   * @returns {number} 1 on success, 0 on failure.
   * @alias module:geos
   */
  geos.GEOSWASMArea_r = bind('GEOSWASMArea_r', 'number', ['pointer', 'pointer', 'number', 'pointer'])

  /**
   * Compute one area per geometry using geos._ctx; null inputs produce NaN.
   * @param {NumberPointer} geometries - array of GEOSGeometry pointers.
   * @param {number} count - Number of array elements (uint32).
   * @param {NumberPointer} areas - Caller-allocated double output array.
   * @returns {number} 1 on success, 0 on failure.
   * @alias module:geos
   */
  geos.GEOSWASMArea = null

  /**
   * Evaluate left.contains(right[i]). A null left or right geometry produces
   * false. results is caller-allocated uint8 storage and contains only 0/1;
   * it is zeroed on failure.
   * @param {GEOSContextHandle_t} handle - Reentrant GEOS context.
   * @param {GEOSGeometry} left - Scalar left geometry, or null.
   * @param {NumberPointer} rightGeometries - GEOSGeometry pointer array.
   * @param {number} count - Number of right-hand elements (uint32).
   * @param {NumberPointer} results - Caller-allocated uint8 output array.
   * @returns {number} 1 on success, 0 on failure.
   * @alias module:geos
   */
  geos.GEOSWASMContains_r = bind('GEOSWASMContains_r', 'number', ['pointer', 'pointer', 'pointer', 'number', 'pointer'])

  /**
   * Evaluate left.contains(right[i]) using geos._ctx; null inputs are false.
   * @param {GEOSGeometry} left - Scalar left geometry, or null.
   * @param {NumberPointer} rightGeometries - GEOSGeometry pointer array.
   * @param {number} count - Number of right-hand elements (uint32).
   * @param {NumberPointer} results - Caller-allocated uint8 output array.
   * @returns {number} 1 on success, 0 on failure.
   * @alias module:geos
   */
  geos.GEOSWASMContains = null

  /**
   * Prepared variant of GEOSWASMContains_r with the same null/output rules.
   * @param {GEOSContextHandle_t} handle - Reentrant GEOS context.
   * @param {GEOSPreparedGeometry} preparedLeft - Prepared left geometry, or null.
   * @param {NumberPointer} rightGeometries - GEOSGeometry pointer array.
   * @param {number} count - Number of right-hand elements (uint32).
   * @param {NumberPointer} results - Caller-allocated uint8 output array.
   * @returns {number} 1 on success, 0 on failure.
   * @alias module:geos
   */
  geos.GEOSWASMPreparedContains_r = bind('GEOSWASMPreparedContains_r', 'number', ['pointer', 'pointer', 'pointer', 'number', 'pointer'])

  /**
   * Evaluate preparedLeft.contains(right[i]) using geos._ctx.
   * @param {GEOSPreparedGeometry} preparedLeft - Prepared left geometry, or null.
   * @param {NumberPointer} rightGeometries - GEOSGeometry pointer array.
   * @param {number} count - Number of right-hand elements (uint32).
   * @param {NumberPointer} results - Caller-allocated uint8 output array.
   * @returns {number} 1 on success, 0 on failure.
   * @alias module:geos
   */
  geos.GEOSWASMPreparedContains = null

  /**
   * Buffer all inputs with shared params and width. Every input must be
   * non-null; empty geometries are valid. results is caller-allocated
   * pointer storage. On success each slot owns a new GEOSGeometry that must be
   * destroyed with GEOSGeom_destroy. On failure partial outputs are destroyed
   * and all slots are reset to null. Input/output arrays must not overlap.
   * @param {GEOSContextHandle_t} handle - Reentrant GEOS context.
   * @param {NumberPointer} geometries - array of non-null GEOSGeometry pointers.
   * @param {number} count - Number of array elements (uint32).
   * @param {GEOSBufferParams} params - Shared native buffer parameters.
   * @param {number} width - Buffer width.
   * @param {NumberPointer} results - Caller-allocated GEOSGeometry pointer array.
   * @returns {number} 1 on success, 0 on failure.
   * @alias module:geos
   */
  geos.GEOSWASMBufferWithParams_r = bind('GEOSWASMBufferWithParams_r', 'number', ['pointer', 'pointer', 'number', 'pointer', 'number', 'pointer'])

  /**
   * Buffer all non-null inputs using geos._ctx. Caller owns output geometries;
   * failures destroy partial outputs and reset all slots to null.
   * @param {NumberPointer} geometries - array of non-null GEOSGeometry pointers.
   * @param {number} count - Number of array elements (uint32).
   * @param {GEOSBufferParams} params - Shared native buffer parameters.
   * @param {number} width - Buffer width.
   * @param {NumberPointer} results - Caller-allocated GEOSGeometry pointer array.
   * @returns {number} 1 on success, 0 on failure.
   * @alias module:geos
   */
  geos.GEOSWASMBufferWithParams = null

  /**
   * Clip every non-null input by a rectangle. Output ownership and cleanup
   * rules match GEOSWASMBufferWithParams_r. Empty inputs are valid.
   * @param {GEOSContextHandle_t} handle - Reentrant GEOS context.
   * @param {NumberPointer} geometries - array of non-null GEOSGeometry pointers.
   * @param {number} count - Number of array elements (uint32).
   * @param {number} xmin - Minimum rectangle X.
   * @param {number} ymin - Minimum rectangle Y.
   * @param {number} xmax - Maximum rectangle X.
   * @param {number} ymax - Maximum rectangle Y.
   * @param {NumberPointer} results - Caller-allocated GEOSGeometry pointer array.
   * @returns {number} 1 on success, 0 on failure.
   * @alias module:geos
   */
  geos.GEOSWASMClipByRect_r = bind('GEOSWASMClipByRect_r', 'number', ['pointer', 'pointer', 'number', 'number', 'number', 'number', 'number', 'pointer'])

  /**
   * Clip every non-null input using geos._ctx. Caller owns output geometries;
   * failures destroy partial outputs and reset all slots to null.
   * @param {NumberPointer} geometries - array of non-null GEOSGeometry pointers.
   * @param {number} count - Number of array elements (uint32).
   * @param {number} xmin - Minimum rectangle X.
   * @param {number} ymin - Minimum rectangle Y.
   * @param {number} xmax - Maximum rectangle X.
   * @param {number} ymax - Maximum rectangle Y.
   * @param {NumberPointer} results - Caller-allocated GEOSGeometry pointer array.
   * @returns {number} 1 on success, 0 on failure.
   * @alias module:geos
   */
  geos.GEOSWASMClipByRect = null

  /**
   * Insert non-null, non-empty geometries with token itemBase + index * 4.
   * itemBase must be non-zero and four-byte aligned. Null/empty slots are
   * skipped; duplicate pointers at different original indices remain distinct.
   * Token memory is not dereferenced, but callers should reserve count * 4
   * bytes. insertedCount points to one uint32 output.
   * @param {GEOSContextHandle_t} handle - Reentrant GEOS context.
   * @param {GEOSSTRtree} tree - Destination tree.
   * @param {NumberPointer} geometries - Original GEOSGeometry pointer array.
   * @param {number} count - Number of original elements (uint32).
   * @param {number} itemBase - Numeric uint32 token base.
   * @param {NumberPointer} insertedCount - Caller-allocated uint32 output.
   * @returns {number} 1 on success, 0 on failure.
   * @alias module:geos
   */
  geos.GEOSWASMSTRtreeInsert_r = bind('GEOSWASMSTRtreeInsert_r', 'number', ['pointer', 'pointer', 'pointer', 'number', 'pointer', 'pointer'])

  /**
   * Insert non-null, non-empty geometries with original-index tokens using
   * geos._ctx. Null/empty slots are skipped and duplicates remain distinct.
   * @param {GEOSSTRtree} tree - Destination tree.
   * @param {NumberPointer} geometries - Original GEOSGeometry pointer array.
   * @param {number} count - Number of original elements (uint32).
   * @param {number} itemBase - Non-zero, four-byte-aligned uint32 token base.
   * @param {NumberPointer} insertedCount - Caller-allocated uint32 output.
   * @returns {number} 1 on success, 0 on failure.
   * @alias module:geos
   */
  geos.GEOSWASMSTRtreeInsert = null

  /**
   * Run all envelope queries without JS callbacks. Null/empty queries are
   * skipped. Results are query-major and sorted by original tree index within
   * each query. resultPairs points to a uint32 output pointer; on success it
   * references a native [queryIndex, treeIndex, ...] array. resultPairCount is
   * a uint32 pair count. Free a non-null native result with Module._free or
   * GEOSFree. No matches and failures reset pointer/count to zero.
   * @param {GEOSContextHandle_t} handle - Reentrant GEOS context.
   * @param {GEOSSTRtree} tree - Tree containing compatible GEOSWASM tokens.
   * @param {NumberPointer} queryGeometries - query GEOSGeometry pointer array.
   * @param {number} queryCount - Number of queries (uint32).
   * @param {number} itemBase - The insertion token base.
   * @param {NumberPointer} resultPairs - Caller-allocated uint32* output pointer.
   * @param {NumberPointer} resultPairCount - Caller-allocated uint32 output.
   * @returns {number} 1 on success, 0 on failure.
   * @alias module:geos
   */
  geos.GEOSWASMSTRtreeQuery_r = bind('GEOSWASMSTRtreeQuery_r', 'number', ['pointer', 'pointer', 'pointer', 'number', 'pointer', 'pointer', 'pointer'])

  /**
   * Run all envelope queries using geos._ctx. The returned native pair buffer
   * is query-major/tree-index sorted and must be freed with _free/GEOSFree.
   * @param {GEOSSTRtree} tree - Tree containing compatible GEOSWASM tokens.
   * @param {NumberPointer} queryGeometries - query GEOSGeometry pointer array.
   * @param {number} queryCount - Number of queries (uint32).
   * @param {number} itemBase - The insertion token base.
   * @param {NumberPointer} resultPairs - Caller-allocated uint32* output pointer.
   * @param {NumberPointer} resultPairCount - Caller-allocated uint32 output.
   * @returns {number} 1 on success, 0 on failure.
   * @alias module:geos
   */
  geos.GEOSWASMSTRtreeQuery = null

  /**
   * Compute ordinary nearest original tree indices with a native
   * GEOSDistance_r callback. treeGeometries is the original insertion array.
   * Null/empty queries and no-result cases output 0xFFFFFFFF. Ties follow
   * GEOS. Exclusive/all-matches nearest is not implemented. On failure every
   * result is reset to 0xFFFFFFFF.
   * @param {GEOSContextHandle_t} handle - Reentrant GEOS context.
   * @param {GEOSSTRtree} tree - Tree containing compatible GEOSWASM tokens.
   * @param {NumberPointer} treeGeometries - Original GEOSGeometry pointer array.
   * @param {number} treeGeometryCount - Number of original tree elements (uint32).
   * @param {number} itemBase - The insertion token base.
   * @param {NumberPointer} queryGeometries - query GEOSGeometry pointer array.
   * @param {number} queryCount - Number of queries (uint32).
   * @param {NumberPointer} resultIndices - Caller-allocated uint32 output array.
   * @returns {number} 1 on success, 0 on failure.
   * @alias module:geos
   */
  geos.GEOSWASMSTRtreeNearest_r = bind('GEOSWASMSTRtreeNearest_r', 'number', ['pointer', 'pointer', 'pointer', 'number', 'pointer', 'pointer', 'number', 'pointer'])

  /**
   * Compute ordinary nearest original indices using geos._ctx and native
   * distance callbacks. Null/empty/no-result queries return 0xFFFFFFFF.
   * @param {GEOSSTRtree} tree - Tree containing compatible GEOSWASM tokens.
   * @param {NumberPointer} treeGeometries - Original GEOSGeometry pointer array.
   * @param {number} treeGeometryCount - Number of original tree elements (uint32).
   * @param {number} itemBase - The insertion token base.
   * @param {NumberPointer} queryGeometries - query GEOSGeometry pointer array.
   * @param {number} queryCount - Number of queries (uint32).
   * @param {NumberPointer} resultIndices - Caller-allocated uint32 output array.
   * @returns {number} 1 on success, 0 on failure.
   * @alias module:geos
   */
  geos.GEOSWASMSTRtreeNearest = null
}
