import test from 'tape'
import { geos, wktToGeom, destroyGeoms } from '../testUtils.mjs'

const Module = geos.Module
const NO_INDEX = 0xFFFFFFFF

function pointerArray (values) {
  const ptr = Module._malloc(values.length * 4)
  Module.HEAPU32.set(values.map((value) => value >>> 0), ptr >>> 2)
  return ptr
}

function uint32Array (count, initialValue = 0) {
  const ptr = Module._malloc(count * 4)
  Module.HEAPU32.fill(initialValue >>> 0, ptr >>> 2, (ptr >>> 2) + count)
  return ptr
}

function readUint32 (ptr, count) {
  return Array.from(Module.HEAPU32.subarray(ptr >>> 2, (ptr >>> 2) + count))
}

function getUint32 (ptr) {
  return Module.HEAPU32[ptr >>> 2]
}

function setUint32 (ptr, value) {
  Module.HEAPU32[ptr >>> 2] = value >>> 0
}

function freeNativeQueryResult (resultPairs) {
  const nativePairs = getUint32(resultPairs)
  if (nativePairs) Module._free(nativePairs)
  setUint32(resultPairs, 0)
}

test('GEOSWASMSTRtreeInsert and Query preserve original indices and ordering', (t) => {
  const origin = wktToGeom('POINT (0 0)')
  const empty = wktToGeom('POINT EMPTY')
  const ten = wktToGeom('POINT (10 10)')
  const queryOrigin = wktToGeom('POLYGON ((-1 -1, 1 -1, 1 1, -1 1, -1 -1))')
  const queryTen = wktToGeom('POLYGON ((9 9, 11 9, 11 11, 9 11, 9 9))')
  const queryAll = wktToGeom('POLYGON ((-2 -2, 12 -2, 12 12, -2 12, -2 -2))')
  const queryNone = wktToGeom('POLYGON ((100 100, 101 100, 101 101, 100 101, 100 100))')

  // The duplicate origin pointer at indices 0 and 4 must receive two tokens.
  const geometries = pointerArray([origin, 0, empty, ten, origin])
  const queries = pointerArray([queryOrigin, 0, empty, queryTen, queryAll, queryNone])
  const skippedQueries = pointerArray([0, empty, queryNone])
  const itemBase = Module._malloc(5 * 4)
  const insertedCount = uint32Array(1, 123)
  const resultPairs = uint32Array(1, 123)
  const resultPairCount = uint32Array(1, 123)
  const tree = geos.GEOSSTRtree_create(4)

  try {
    t.equal(geos.GEOSWASMSTRtreeInsert(tree, geometries, 5, itemBase, insertedCount), 1, 'bulk insertion succeeds')
    t.equal(getUint32(insertedCount), 3, 'null and empty are skipped and both duplicates are inserted')
    t.equal(geos.GEOSSTRtree_build(tree), 1, 'tree builds successfully')

    t.equal(
      geos.GEOSWASMSTRtreeQuery(tree, queries, 6, itemBase, resultPairs, resultPairCount),
      1,
      'batch bbox query succeeds'
    )
    t.equal(getUint32(resultPairCount), 6, 'six query/item pairs are returned')
    const nativePairs = getUint32(resultPairs)
    t.ok(nativePairs !== 0, 'native result buffer is allocated')
    t.deepEqual(readUint32(nativePairs, 12), [
      0, 0, 0, 4,
      3, 3,
      4, 0, 4, 3, 4, 4
    ], 'pairs are query-major, tree-index sorted, null/empty queries skipped, duplicates retained')
    freeNativeQueryResult(resultPairs)

    setUint32(resultPairCount, 123)
    t.equal(
      geos.GEOSWASMSTRtreeQuery(tree, skippedQueries, 3, itemBase, resultPairs, resultPairCount),
      1,
      'query batch without matches succeeds'
    )
    t.equal(getUint32(resultPairs), 0, 'no matches return a null native buffer')
    t.equal(getUint32(resultPairCount), 0, 'no matches return zero pairs')

    setUint32(resultPairs, 123)
    setUint32(resultPairCount, 123)
    t.equal(
      geos.GEOSWASMSTRtreeQuery(tree, queries, 1, itemBase + 4, resultPairs, resultPairCount),
      0,
      'an incompatible token base is reported as an error'
    )
    t.equal(getUint32(resultPairs), 0, 'query failure frees/resets the native result pointer')
    t.equal(getUint32(resultPairCount), 0, 'query failure resets the pair count')

    setUint32(insertedCount, 123)
    t.equal(geos.GEOSWASMSTRtreeInsert(tree, geometries, 5, itemBase + 2, insertedCount), 0, 'unaligned token base fails before insertion')
    t.equal(getUint32(insertedCount), 0, 'insert validation failure resets inserted count')
  } finally {
    freeNativeQueryResult(resultPairs)
    geos.GEOSSTRtree_destroy(tree)
    Module._free(resultPairCount)
    Module._free(resultPairs)
    Module._free(insertedCount)
    Module._free(itemBase)
    Module._free(skippedQueries)
    Module._free(queries)
    Module._free(geometries)
    destroyGeoms(origin, empty, ten, queryOrigin, queryTen, queryAll, queryNone)
  }
  t.end()
})

test('GEOSWASMSTRtreeNearest uses native distances and defines no-result indices', (t) => {
  const origin = wktToGeom('POINT (0 0)')
  const empty = wktToGeom('POINT EMPTY')
  const ten = wktToGeom('POINT (10 10)')
  const nearTen = wktToGeom('POINT (9 9)')
  const nearOrigin = wktToGeom('POINT (0.25 0)')

  const geometries = pointerArray([origin, 0, empty, ten, origin])
  const queries = pointerArray([nearTen, nearOrigin, 0, empty])
  const itemBase = Module._malloc(5 * 4)
  const insertedCount = uint32Array(1)
  const nearest = uint32Array(4, 123)
  const tree = geos.GEOSSTRtree_create(4)
  const emptyTree = geos.GEOSSTRtree_create(4)

  try {
    t.equal(geos.GEOSWASMSTRtreeInsert(tree, geometries, 5, itemBase, insertedCount), 1, 'nearest fixture inserts successfully')
    t.equal(
      geos.GEOSWASMSTRtreeNearest(tree, geometries, 5, itemBase, queries, 4, nearest),
      1,
      'native nearest batch succeeds'
    )
    const indices = readUint32(nearest, 4)
    t.equal(indices[0], 3, 'nearest maps the token back to original index 3')
    t.ok(indices[1] === 0 || indices[1] === 4, 'a nearest duplicate returns one of its original indices')
    t.equal(indices[2], NO_INDEX, 'null query returns the no-result sentinel')
    t.equal(indices[3], NO_INDEX, 'empty query returns the no-result sentinel')

    Module.HEAPU32.fill(123, nearest >>> 2, (nearest >>> 2) + 4)
    t.equal(
      geos.GEOSWASMSTRtreeNearest(emptyTree, geometries, 5, itemBase, queries, 4, nearest),
      1,
      'nearest against an empty tree succeeds'
    )
    t.deepEqual(readUint32(nearest, 4), [NO_INDEX, NO_INDEX, NO_INDEX, NO_INDEX], 'empty-tree queries all return the no-result sentinel')

    Module.HEAPU32.fill(123, nearest >>> 2, (nearest >>> 2) + 4)
    t.equal(
      geos.GEOSWASMSTRtreeNearest(tree, geometries, 5, itemBase + 2, queries, 4, nearest),
      0,
      'nearest rejects an unaligned token base'
    )
    t.deepEqual(readUint32(nearest, 4), [NO_INDEX, NO_INDEX, NO_INDEX, NO_INDEX], 'nearest failure resets every index to the sentinel')

    setUint32(insertedCount, 123)
    t.equal(geos.GEOSWASMSTRtreeInsert(emptyTree, geometries, 5, itemBase + 2, insertedCount), 0, 'invalid nearest fixture insertion is rejected safely')
    t.equal(getUint32(insertedCount), 0, 'failed insertion reports zero new items')
  } finally {
    geos.GEOSSTRtree_destroy(emptyTree)
    geos.GEOSSTRtree_destroy(tree)
    Module._free(nearest)
    Module._free(insertedCount)
    Module._free(itemBase)
    Module._free(queries)
    Module._free(geometries)
    destroyGeoms(origin, empty, ten, nearTen, nearOrigin)
  }
  t.end()
})
