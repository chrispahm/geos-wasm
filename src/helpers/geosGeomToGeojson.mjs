/**
 * Convert GEOS geometry pointer to GeoJSON object.
 * @name geosGeomToGeojson
 * @kind function
 * @param {number} geomPtr - The GEOS geometry pointer.
 * @param {geos} geos - The GEOS module object.
 * @returns {GeoJSON} A GeoJSON object.
 * @example
 * import initGeosJs from 'geos-wasm'
 * import { geojsonToGeosGeom } from 'geos-wasm/helpers'
 * const geos = await initGeosJs()
 * const reader = geos.GEOSWKTReader_create()
 * const wkt = 'POLYGON ((0 0, 1 0, 1 1, 0 1, 0 0))'
 * const size = wkt.length + 1
 * const wktPtr = geos.Module._malloc(size)
 * geos.Module.stringToUTF8(wkt, wktPtr, size)
 * const geomPtr = geos.GEOSWKTReader_read(reader, wktPtr)
 * geos.Module._free(wktPtr)
 * const json = geosGeomToGeojson(geomPtr, geos)
 * console.log(JSON.stringify(json))
 * // => {"type":"Polygon","coordinates":[[[0,0],[1,0],[1,1],[0,1],[0,0]]]}
 * @alias module:geos-helpers
 */
export default function geosGeomToGeojson (geomPtr, geos) {
  if (!geomPtr) {
    throw new Error('No GEOS geometry pointer provided')
  }
  if (!geos) {
    throw new Error('No GEOS module object provided')
  }

  function geosCoordSeqToGeojsonCoords (seqPtr) {
    if (!seqPtr) {
      return null
    }
    // One allocation for both 32-bit outputs: the size and the dimensions
    const outPtr = geos.Module._malloc(8)
    geos.GEOSCoordSeq_getSize(seqPtr, outPtr)
    geos.GEOSCoordSeq_getDimensions(seqPtr, outPtr + 4)
    const size = geos.Module.getValue(outPtr, 'i32')
    const hasThird = geos.Module.getValue(outPtr + 4, 'i32') > 2
    geos.Module._free(outPtr)
    if (size === 0) {
      return []
    }
    // GEOS writes X, Y and, if requested, Z. M values are never copied, so the
    // stride can be smaller than the dimensions of the sequence.
    const stride = hasThird ? 3 : 2
    const coordsPtr = geos.Module._malloc(size * stride * 8)
    geos.GEOSCoordSeq_copyToBuffer(seqPtr, coordsPtr, hasThird, false)
    const view = new Float64Array(
      geos.Module.HEAPF64.buffer,
      coordsPtr,
      size * stride
    )
    const coords = []
    for (let i = 0; i < size * stride; i += stride) {
      // Z is NaN where a coordinate has none, for example in XYM geometries
      if (hasThird && !Number.isNaN(view[i + 2])) {
        coords.push([view[i], view[i + 1], view[i + 2]])
      } else {
        coords.push([view[i], view[i + 1]])
      }
    }
    geos.Module._free(coordsPtr)
    return coords
  }

  if (!geomPtr) {
    return null
  }
  const geomType = geos.GEOSGeomTypeId(geomPtr)
  switch (geomType) {
    case geos.GEOS_POINT: {
      const seq = geos.GEOSGeom_getCoordSeq(geomPtr)
      return {
        type: 'Point',
        coordinates: geosCoordSeqToGeojsonCoords(seq)[0] ?? []
      }
    }
    // GeoJSON has no LinearRing
    case geos.GEOS_LINEARRING:
    case geos.GEOS_LINESTRING: {
      const seq = geos.GEOSGeom_getCoordSeq(geomPtr)
      const coords = geosCoordSeqToGeojsonCoords(seq)
      const lineJson = {
        type: 'LineString',
        coordinates: coords
      }
      return lineJson
    }
    case geos.GEOS_POLYGON: {
      const coords = []
      const shell = geos.GEOSGetExteriorRing(geomPtr)
      if (shell !== 0) {
        const shellSeq = geos.GEOSGeom_getCoordSeq(shell)
        const sizePtr = geos.Module._malloc(4)
        geos.GEOSCoordSeq_getSize(shellSeq, sizePtr)
        const size = geos.Module.getValue(sizePtr, 'i32')
        geos.Module._free(sizePtr)
        if (size > 0) {
          coords.push(geosCoordSeqToGeojsonCoords(shellSeq))
          const numRings = geos.GEOSGetNumInteriorRings(geomPtr)
          for (let i = 0; i < numRings; i++) {
            const hole = geos.GEOSGetInteriorRingN(geomPtr, i)
            const holeSeq = geos.GEOSGeom_getCoordSeq(hole)
            coords.push(geosCoordSeqToGeojsonCoords(holeSeq))
          }
        }
      }
      const polyJson = {
        type: 'Polygon',
        coordinates: coords
      }
      return polyJson
    }
    case geos.GEOS_MULTIPOINT: {
      const coords = []
      const numPoints = geos.GEOSGetNumGeometries(geomPtr)
      for (let i = 0; i < numPoints; i++) {
        const point = geos.GEOSGetGeometryN(geomPtr, i)
        const seq = geos.GEOSGeom_getCoordSeq(point)
        // Empty points have no coordinates and are left out
        coords.push(...geosCoordSeqToGeojsonCoords(seq))
      }
      const multiPointJson = {
        type: 'MultiPoint',
        coordinates: coords
      }
      return multiPointJson
    }
    case geos.GEOS_MULTILINESTRING: {
      const coords = []
      const numLines = geos.GEOSGetNumGeometries(geomPtr)
      for (let i = 0; i < numLines; i++) {
        const line = geos.GEOSGetGeometryN(geomPtr, i)
        const seq = geos.GEOSGeom_getCoordSeq(line)
        coords.push(geosCoordSeqToGeojsonCoords(seq))
      }
      const multiLineJson = {
        type: 'MultiLineString',
        coordinates: coords
      }
      return multiLineJson
    }
    case geos.GEOS_MULTIPOLYGON: {
      const coords = []
      const numPolys = geos.GEOSGetNumGeometries(geomPtr)
      for (let i = 0; i < numPolys; i++) {
        const poly = geos.GEOSGetGeometryN(geomPtr, i)
        const polyCoords = []
        const shell = geos.GEOSGetExteriorRing(poly)
        const shellSeq = geos.GEOSGeom_getCoordSeq(shell)
        polyCoords.push(geosCoordSeqToGeojsonCoords(shellSeq))
        const numRings = geos.GEOSGetNumInteriorRings(poly)
        for (let j = 0; j < numRings; j++) {
          const hole = geos.GEOSGetInteriorRingN(poly, j)
          const holeSeq = geos.GEOSGeom_getCoordSeq(hole)
          polyCoords.push(geosCoordSeqToGeojsonCoords(holeSeq))
        }
        coords.push(polyCoords)
      }
      const multiPolyJson = {
        type: 'MultiPolygon',
        coordinates: coords
      }
      return multiPolyJson
    }
    case geos.GEOS_GEOMETRYCOLLECTION: {
      const geoms = []
      const numGeoms = geos.GEOSGetNumGeometries(geomPtr)
      for (let i = 0; i < numGeoms; i++) {
        const geom = geos.GEOSGetGeometryN(geomPtr, i)
        geoms.push(geosGeomToGeojson(geom, geos))
      }
      const geomCollJson = {
        type: 'GeometryCollection',
        geometries: geoms
      }
      return geomCollJson
    }
    default:
      return null
  }
}
