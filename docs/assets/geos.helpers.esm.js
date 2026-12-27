function e(o,t){if(!o)throw new Error("No GeoJSON object provided")
if(!t)throw new Error("No GEOS module object provided")
function r(e){if(!e||0===e.length)return null
const o=e.length,r=e.some(e=>e.length>2)?3:2,n=new Float64Array(o*r).fill(NaN)
e.forEach((e,o)=>n.set(e.slice(0,r),o*r))
const i=t.Module._malloc(o*r*8)
t.Module.HEAPF64.set(n,i/8)
const c=t.GEOSCoordSeq_copyFromBuffer(i,o,r>2,!1)
return t.Module._free(i),c}function n(e){const o=t.Module._malloc(e.length*t.pointerSize)
return t.writePointers(o,e),o}switch(o.type){case"Feature":return e(o.geometry,t)
case"FeatureCollection":if(0===o.features.length)return t.GEOSGeom_createEmptyCollection(t.GEOS_GEOMETRYCOLLECTION)
{const r=[]
o.features.forEach(o=>{r.push(e(o.geometry,t))})
const i=n(r),c=t.GEOSGeom_createCollection(7,i,r.length)
return t.Module._free(i),c}case"GeometryCollection":if(0===o.geometries.length)return t.GEOSGeom_createEmptyCollection(t.GEOS_GEOMETRYCOLLECTION)
{const r=[]
o.geometries.forEach(o=>{r.push(e(o,t))})
const i=n(r),c=t.GEOSGeom_createCollection(t.GEOS_GEOMETRYCOLLECTION,i,r.length)
return t.Module._free(i),c}case"Point":if(0===o.coordinates.length)return t.GEOSGeom_createEmptyPoint()
if(2===o.coordinates.length)return t.GEOSGeom_createPointFromXY(o.coordinates[0],o.coordinates[1])
{const e=r([o.coordinates])
return t.GEOSGeom_createPoint(e)}case"LineString":if(0===o.coordinates.length)return t.GEOSGeom_createEmptyLineString()
{const e=r(o.coordinates)
return t.GEOSGeom_createLineString(e)}case"Polygon":if(0===o.coordinates.length)return t.GEOSGeom_createEmptyPolygon()
{const e=r(o.coordinates[0]),i=t.GEOSGeom_createLinearRing(e),c=[]
if(o.coordinates.length>1)for(let e=1;e<o.coordinates.length;e++){const n=r(o.coordinates[e])
c.push(t.GEOSGeom_createLinearRing(n))}let G=null
c.length>0&&(G=n(c))
const l=t.GEOSGeom_createPolygon(i,G,c.length)
return c.length>0&&t.Module._free(G),l}case"MultiPoint":if(0===o.coordinates.length)return t.GEOSGeom_createEmptyCollection(t.GEOS_MULTIPOINT)
{const e=[]
for(let n=0;n<o.coordinates.length;n++)if(2===o.coordinates[n].length)e.push(t.GEOSGeom_createPointFromXY(o.coordinates[n][0],o.coordinates[n][1]))
else{const i=r([o.coordinates[n]])
e.push(t.GEOSGeom_createPoint(i))}const i=n(e),c=t.GEOSGeom_createCollection(4,i,e.length)
return t.Module._free(i),c}case"MultiLineString":if(0===o.coordinates.length)return t.GEOSGeom_createEmptyCollection(t.GEOS_MULTILINESTRING)
{const e=[]
for(let n=0;n<o.coordinates.length;n++){const i=r(o.coordinates[n])
e.push(t.GEOSGeom_createLineString(i))}const i=n(e),c=t.GEOSGeom_createCollection(5,i,e.length)
return t.Module._free(i),c}case"MultiPolygon":if(0===o.coordinates.length)return t.GEOSGeom_createEmptyCollection(t.GEOS_MULTIPOLYGON)
{const e=[]
for(let i=0;i<o.coordinates.length;i++){const c=r(o.coordinates[i][0]),G=t.GEOSGeom_createLinearRing(c),l=[]
if(o.coordinates[i].length>1)for(let e=1;e<o.coordinates[i].length;e++){const n=r(o.coordinates[i][e])
l.push(t.GEOSGeom_createLinearRing(n))}let s=null
l.length>0&&(s=n(l))
const u=t.GEOSGeom_createPolygon(G,s,l.length)
l.length>0&&t.Module._free(s),e.push(u)}const i=n(e),c=t.GEOSGeom_createCollection(t.GEOS_MULTIPOLYGON,i,e.length)
return t.Module._free(i),c}default:throw new Error("Unsupported GeoJSON type: "+o.type+". Are you sure this is valid GeoJSON?")}}function o(e,t){if(!e)throw new Error("No GEOS geometry pointer provided")
if(!t)throw new Error("No GEOS module object provided")
function r(e){if(!e)return null
const o=t.Module._malloc(8)
t.GEOSCoordSeq_getSize(e,o),t.GEOSCoordSeq_getDimensions(e,o+4)
const r=t.Module.getValue(o,"i32"),n=t.Module.getValue(o+4,"i32")>2
if(t.Module._free(o),0===r)return[]
const i=n?3:2,c=t.Module._malloc(r*i*8)
t.GEOSCoordSeq_copyToBuffer(e,c,n,!1)
const G=new Float64Array(t.Module.HEAPF64.buffer,c,r*i),l=[]
for(let e=0;e<r*i;e+=i)n&&!Number.isNaN(G[e+2])?l.push([G[e],G[e+1],G[e+2]]):l.push([G[e],G[e+1]])
return t.Module._free(c),l}if(!e)return null
switch(t.GEOSGeomTypeId(e)){case t.GEOS_POINT:return{type:"Point",coordinates:r(t.GEOSGeom_getCoordSeq(e))[0]??[]}
case t.GEOS_LINEARRING:case t.GEOS_LINESTRING:return{type:"LineString",coordinates:r(t.GEOSGeom_getCoordSeq(e))}
case t.GEOS_POLYGON:{const o=[],n=t.GEOSGetExteriorRing(e)
if(0!==n){const i=t.GEOSGeom_getCoordSeq(n),c=t.Module._malloc(4)
t.GEOSCoordSeq_getSize(i,c)
const G=t.Module.getValue(c,"i32")
if(t.Module._free(c),G>0){o.push(r(i))
const n=t.GEOSGetNumInteriorRings(e)
for(let i=0;i<n;i++){const n=t.GEOSGetInteriorRingN(e,i),c=t.GEOSGeom_getCoordSeq(n)
o.push(r(c))}}}return{type:"Polygon",coordinates:o}}case t.GEOS_MULTIPOINT:{const o=[],n=t.GEOSGetNumGeometries(e)
for(let i=0;i<n;i++){const n=t.GEOSGetGeometryN(e,i),c=t.GEOSGeom_getCoordSeq(n)
o.push(...r(c))}return{type:"MultiPoint",coordinates:o}}case t.GEOS_MULTILINESTRING:{const o=[],n=t.GEOSGetNumGeometries(e)
for(let i=0;i<n;i++){const n=t.GEOSGetGeometryN(e,i),c=t.GEOSGeom_getCoordSeq(n)
o.push(r(c))}return{type:"MultiLineString",coordinates:o}}case t.GEOS_MULTIPOLYGON:{const o=[],n=t.GEOSGetNumGeometries(e)
for(let i=0;i<n;i++){const n=t.GEOSGetGeometryN(e,i),c=[],G=t.GEOSGetExteriorRing(n),l=t.GEOSGeom_getCoordSeq(G)
c.push(r(l))
const s=t.GEOSGetNumInteriorRings(n)
for(let e=0;e<s;e++){const o=t.GEOSGetInteriorRingN(n,e),i=t.GEOSGeom_getCoordSeq(o)
c.push(r(i))}o.push(c)}return{type:"MultiPolygon",coordinates:o}}case t.GEOS_GEOMETRYCOLLECTION:{const r=[],n=t.GEOSGetNumGeometries(e)
for(let i=0;i<n;i++){const n=t.GEOSGetGeometryN(e,i)
r.push(o(n,t))}return{type:"GeometryCollection",geometries:r}}default:return null}}var t={geojsonToGeosGeom:e,geosGeomToGeojson:o}
export{t as default,e as geojsonToGeosGeom,o as geosGeomToGeojson}
