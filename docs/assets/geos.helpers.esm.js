function e(o,t){if(!o)throw new Error("No GeoJSON object provided")
if(!t)throw new Error("No GEOS module object provided")
function r(e){if(!e||0===e.length)return null
const o=e.length,r=e.some((e=>e.length>2))?3:2,n=new Float64Array(o*r).fill(NaN)
e.forEach(((e,o)=>n.set(e.slice(0,r),o*r)))
const l=t.Module._malloc(o*r*8)
t.Module.HEAPF64.set(n,l/8)
const c=t.GEOSCoordSeq_copyFromBuffer(l,o,r>2,!1)
return t.Module._free(l),c}switch(o.type){case"Feature":return e(o.geometry,t)
case"FeatureCollection":if(0===o.features.length)return t.GEOSGeom_createEmptyCollection(t.GEOS_GEOMETRYCOLLECTION)
{const r=[]
o.features.forEach((o=>{r.push(e(o.geometry,t))}))
const n=t.Module._malloc(4*r.length),l=new Uint32Array(r)
t.Module.HEAPU32.set(l,n/4)
const c=t.GEOSGeom_createCollection(7,n,r.length)
return t.Module._free(n),c}case"GeometryCollection":if(0===o.geometries.length)return t.GEOSGeom_createEmptyCollection(t.GEOS_GEOMETRYCOLLECTION)
{const r=[]
o.geometries.forEach((o=>{r.push(e(o,t))}))
const n=t.Module._malloc(4*r.length),l=new Uint32Array(r)
t.Module.HEAPU32.set(l,n/4)
const c=t.GEOSGeom_createCollection(t.GEOS_GEOMETRYCOLLECTION,n,r.length)
return t.Module._free(n),c}case"Point":if(0===o.coordinates.length)return t.GEOSGeom_createEmptyPoint()
if(2===o.coordinates.length)return t.GEOSGeom_createPointFromXY(o.coordinates[0],o.coordinates[1])
{const e=r([o.coordinates])
return t.GEOSGeom_createPoint(e)}case"LineString":if(0===o.coordinates.length)return t.GEOSGeom_createEmptyLineString()
{const e=r(o.coordinates)
return t.GEOSGeom_createLineString(e)}case"Polygon":if(0===o.coordinates.length)return t.GEOSGeom_createEmptyPolygon()
{const e=r(o.coordinates[0]),n=t.GEOSGeom_createLinearRing(e),l=[]
if(o.coordinates.length>1)for(let e=1;e<o.coordinates.length;e++){const n=r(o.coordinates[e])
l.push(t.GEOSGeom_createLinearRing(n))}let c=null
if(l.length>0){const e=new Uint32Array(l)
c=t.Module._malloc(4*l.length),t.Module.HEAPU32.set(e,c/4)}const i=t.GEOSGeom_createPolygon(n,c,l.length)
return l.length>0&&t.Module._free(c),i}case"MultiPoint":if(0===o.coordinates.length)return t.GEOSGeom_createEmptyCollection(t.GEOS_MULTIPOINT)
{const e=[]
for(let n=0;n<o.coordinates.length;n++)if(2===o.coordinates[n].length)e.push(t.GEOSGeom_createPointFromXY(o.coordinates[n][0],o.coordinates[n][1]))
else{const l=r([o.coordinates[n]])
e.push(t.GEOSGeom_createPoint(l))}const n=t.Module._malloc(4*e.length),l=new Uint32Array(e)
t.Module.HEAPU32.set(l,n/4)
const c=t.GEOSGeom_createCollection(4,n,e.length)
return t.Module._free(n),c}case"MultiLineString":if(0===o.coordinates.length)return t.GEOSGeom_createEmptyCollection(t.GEOS_MULTILINESTRING)
{const e=[]
for(let n=0;n<o.coordinates.length;n++){const l=r(o.coordinates[n])
e.push(t.GEOSGeom_createLineString(l))}const n=t.Module._malloc(4*e.length),l=new Uint32Array(e)
t.Module.HEAPU32.set(l,n/4)
const c=t.GEOSGeom_createCollection(5,n,e.length)
return t.Module._free(n),c}case"MultiPolygon":if(0===o.coordinates.length)return t.GEOSGeom_createEmptyCollection(t.GEOS_MULTIPOLYGON)
{const e=[]
for(let n=0;n<o.coordinates.length;n++){const l=r(o.coordinates[n][0]),c=t.GEOSGeom_createLinearRing(l),i=[]
if(o.coordinates[n].length>1)for(let e=1;e<o.coordinates[n].length;e++){const l=r(o.coordinates[n][e])
i.push(t.GEOSGeom_createLinearRing(l))}let s=null
if(i.length>0){const e=new Uint32Array(i)
s=t.Module._malloc(4*i.length),t.Module.HEAPU32.set(e,s/4)}const G=t.GEOSGeom_createPolygon(c,s,i.length)
i.length>0&&t.Module._free(s),e.push(G)}const n=t.Module._malloc(4*e.length),l=new Uint32Array(e)
t.Module.HEAPU32.set(l,n/4)
const c=t.GEOSGeom_createCollection(t.GEOS_MULTIPOLYGON,n,e.length)
return t.Module._free(n),c}default:throw new Error("Unsupported GeoJSON type: "+o.type+". Are you sure this is valid GeoJSON?")}}function o(e,t){if(!e)throw new Error("No GEOS geometry pointer provided")
if(!t)throw new Error("No GEOS module object provided")
function r(e){if(!e)return null
const o=t.Module._malloc(8)
t.GEOSCoordSeq_getSize(e,o),t.GEOSCoordSeq_getDimensions(e,o+4)
const r=t.Module.getValue(o,"i32"),n=t.Module.getValue(o+4,"i32")>2
if(t.Module._free(o),0===r)return[]
const l=n?3:2,c=t.Module._malloc(r*l*8)
t.GEOSCoordSeq_copyToBuffer(e,c,n,!1)
const i=new Float64Array(t.Module.HEAPF64.buffer,c,r*l),s=[]
for(let e=0;e<r*l;e+=l)n&&!Number.isNaN(i[e+2])?s.push([i[e],i[e+1],i[e+2]]):s.push([i[e],i[e+1]])
return t.Module._free(c),s}if(!e)return null
switch(t.GEOSGeomTypeId(e)){case t.GEOS_POINT:return{type:"Point",coordinates:r(t.GEOSGeom_getCoordSeq(e))[0]??[]}
case t.GEOS_LINEARRING:case t.GEOS_LINESTRING:return{type:"LineString",coordinates:r(t.GEOSGeom_getCoordSeq(e))}
case t.GEOS_POLYGON:{const o=[],n=t.GEOSGetExteriorRing(e)
if(0!==n){const l=t.GEOSGeom_getCoordSeq(n),c=t.Module._malloc(4)
t.GEOSCoordSeq_getSize(l,c)
const i=t.Module.getValue(c,"i32")
if(t.Module._free(c),i>0){o.push(r(l))
const n=t.GEOSGetNumInteriorRings(e)
for(let l=0;l<n;l++){const n=t.GEOSGetInteriorRingN(e,l),c=t.GEOSGeom_getCoordSeq(n)
o.push(r(c))}}}return{type:"Polygon",coordinates:o}}case t.GEOS_MULTIPOINT:{const o=[],n=t.GEOSGetNumGeometries(e)
for(let l=0;l<n;l++){const n=t.GEOSGetGeometryN(e,l),c=t.GEOSGeom_getCoordSeq(n)
o.push(...r(c))}return{type:"MultiPoint",coordinates:o}}case t.GEOS_MULTILINESTRING:{const o=[],n=t.GEOSGetNumGeometries(e)
for(let l=0;l<n;l++){const n=t.GEOSGetGeometryN(e,l),c=t.GEOSGeom_getCoordSeq(n)
o.push(r(c))}return{type:"MultiLineString",coordinates:o}}case t.GEOS_MULTIPOLYGON:{const o=[],n=t.GEOSGetNumGeometries(e)
for(let l=0;l<n;l++){const n=t.GEOSGetGeometryN(e,l),c=[],i=t.GEOSGetExteriorRing(n),s=t.GEOSGeom_getCoordSeq(i)
c.push(r(s))
const G=t.GEOSGetNumInteriorRings(n)
for(let e=0;e<G;e++){const o=t.GEOSGetInteriorRingN(n,e),l=t.GEOSGeom_getCoordSeq(o)
c.push(r(l))}o.push(c)}return{type:"MultiPolygon",coordinates:o}}case t.GEOS_GEOMETRYCOLLECTION:{const r=[],n=t.GEOSGetNumGeometries(e)
for(let l=0;l<n;l++){const n=t.GEOSGetGeometryN(e,l)
r.push(o(n,t))}return{type:"GeometryCollection",geometries:r}}default:return null}}var t={geojsonToGeosGeom:e,geosGeomToGeojson:o}
export{t as default,e as geojsonToGeosGeom,o as geosGeomToGeojson}
