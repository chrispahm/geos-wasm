<a name="exp_module_geos--geos.GEOSSubdivideByGrid"></a>

## geos.GEOSSubdivideByGrid ⇒ [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) ⏏
Compute the intersection of a geometry with each polygon in a rectangular grid.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) - A geometry collection whose components represent the intersection with each cell in the grid. Caller is responsible for freeing with GEOSGeom_destroy().  

| Param | Type | Description |
| --- | --- | --- |
| g | [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) | The input geometry to be clipped |
| xmin | <code>number</code> | Left bound of grd |
| ymin | <code>number</code> | Lower bound of grid |
| xmax | <code>number</code> | Right bound of grid |
| ymax | <code>number</code> | Upper bound of grid |
| nx | <code>number</code> | number of columns in grid |
| ny | <code>number</code> | number of rows in grid |
| includeExterior | <code>number</code> | whether to include portions of the input geometry that do not intersect the grid in the returned result. |


---
<a name="exp_module_geos--geos.GEOSSubdivideByGrid_r"></a>

## geos.GEOSSubdivideByGrid\_r ⇒ [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) ⏏
Compute the intersection of a geometry with each polygon in a rectangular grid.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) - A geometry collection whose components represent the intersection with each cell in the grid. Caller is responsible for freeing with GEOSGeom_destroy().  

| Param | Type | Description |
| --- | --- | --- |
| handle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | - |
| g | [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) | The input geometry to be clipped |
| xmin | <code>number</code> | Left bound of grd |
| ymin | <code>number</code> | Lower bound of grid |
| xmax | <code>number</code> | Right bound of grid |
| ymax | <code>number</code> | Upper bound of grid |
| nx | <code>number</code> | number of columns in grid |
| ny | <code>number</code> | number of rows in grid |
| includeExterior | <code>number</code> | whether to include portions of the input geometry that do not intersect the grid in the returned result. |


---
