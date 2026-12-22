<a name="exp_module_geos--geos.GEOSCoverageEdges"></a>

## geos.GEOSCoverageEdges ⇒ [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) ⏏
Returns a MultiLineString representing the unique edges of a polygonal coverage.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) - a MultiLineString of unique edges, or NULL on error.  

| Param | Type | Description |
| --- | --- | --- |
| input | [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) | a GeometryCollection or MultiPolygon representing the coverage. |
| edgetype | <code>number</code> | selection type: 0 = ALL, 1 = EXTERIOR (non-shared), 2 = INTERIOR (shared). |


---
<a name="exp_module_geos--geos.GEOSCoverageEdges_r"></a>

## geos.GEOSCoverageEdges\_r ⇒ [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) ⏏
Returns a MultiLineString representing the unique edges of a polygonal coverage.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) - a MultiLineString of unique edges, or NULL on error.  

| Param | Type | Description |
| --- | --- | --- |
| handle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | - |
| input | [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) | a GeometryCollection or MultiPolygon representing the coverage. |
| edgetype | <code>number</code> | selection type: 0 = ALL, 1 = EXTERIOR (non-shared), 2 = INTERIOR (shared). |


---
