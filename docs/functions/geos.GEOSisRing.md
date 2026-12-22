<a name="exp_module_geos--geos.GEOSisRing"></a>

## geos.GEOSisRing ⇒ <code>number</code> ⏏
Tests whether the input geometry is a ring. Rings are linestrings, without self-intersections, with start and end point having the same XY values. Z and M values are not considered.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>number</code> - 1 on true, 0 on false, 2 on exception  

| Param | Type | Description |
| --- | --- | --- |
| g | [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) | The geometry to test |


---
<a name="exp_module_geos--geos.GEOSisRing_r"></a>

## geos.GEOSisRing\_r ⇒ <code>number</code> ⏏
Tests whether the input geometry is a ring. Rings are linestrings, without self-intersections, with start and end point having the same XY values. Z and M values are not considered.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>number</code> - 1 on true, 0 on false, 2 on exception  

| Param | Type | Description |
| --- | --- | --- |
| handle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | - |
| g | [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) | The geometry to test |


---
