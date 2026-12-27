import initGeosJs from '../build/package/geos.esm.js'

export const geos = await initGeosJs()

export function wktToGeom (wkt) {
  const reader = geos.GEOSWKTReader_create()
  const size = wkt.length + 1
  const wktPtr = geos.Module._malloc(size)
  geos.Module.stringToUTF8(wkt, wktPtr, size)
  const geomPtr = geos.GEOSWKTReader_read(reader, wktPtr)
  geos.Module._free(wktPtr)
  geos.GEOSWKTReader_destroy(reader)
  return geomPtr
}

export function geomToWkt (geomPtr, precision = 6) {
  const writer = geos.GEOSWKTWriter_create()
  geos.GEOSWKTWriter_setRoundingPrecision(writer, precision)
  const wktPtr = geos.GEOSWKTWriter_write(writer, geomPtr)
  const wkt = geos.Module.UTF8ToString(wktPtr)
  geos.GEOSFree(wktPtr)
  geos.GEOSWKTWriter_destroy(writer)
  return wkt
}

export function destroyGeoms (...geomPtrs) {
  for (const geomPtr of geomPtrs) {
    if (geomPtr) geos.GEOSGeom_destroy(geomPtr)
  }
}

export function readPointers (ptr, count) {
  return Array.from({ length: count }, (_, i) => geos.readPointer(ptr + i * geos.pointerSize))
}
