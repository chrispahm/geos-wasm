<a name="exp_module_geos--geos.GEOSGridIntersectionFractions"></a>

## geos.GEOSGridIntersectionFractions ⇒ <code>number</code> ⏏
Determine the fraction of each cell in a rectangular grid that is covered by a polygon.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>number</code> - 1 if the operation was successful, 0 on exception  

| Param | Type | Description |
| --- | --- | --- |
| g | [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) | The input geometry |
| xmin | <code>number</code> | Left bound of grd |
| ymin | <code>number</code> | Lower bound of grid |
| xmax | <code>number</code> | Right bound of grid |
| ymax | <code>number</code> | Upper bound of grid |
| nx | <code>number</code> | number of columns in grid |
| ny | <code>number</code> | number of rows in grid |
| buf | [<code>NumberPointer</code>](/typedefs-enums/typedefs-enums.html#NumberPointer) | a buffer of size nx*ny to which the grid cell coverage fractions will be written in row-major order |


---
<a name="exp_module_geos--geos.GEOSGridIntersectionFractions_r"></a>

## geos.GEOSGridIntersectionFractions\_r ⇒ <code>number</code> ⏏
Determine the fraction of each cell in a rectangular grid that is covered by a polygon.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>number</code> - 1 if the operation was successful, 0 on exception  

| Param | Type | Description |
| --- | --- | --- |
| handle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | - |
| g | [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) | The input geometry |
| xmin | <code>number</code> | Left bound of grd |
| ymin | <code>number</code> | Lower bound of grid |
| xmax | <code>number</code> | Right bound of grid |
| ymax | <code>number</code> | Upper bound of grid |
| nx | <code>number</code> | number of columns in grid |
| ny | <code>number</code> | number of rows in grid |
| buf | [<code>NumberPointer</code>](/typedefs-enums/typedefs-enums.html#NumberPointer) | a buffer of size nx*ny to which the grid cell coverage fractions will be written in row-major order |


---
