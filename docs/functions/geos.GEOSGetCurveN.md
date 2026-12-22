<a name="exp_module_geos--geos.GEOSGetCurveN"></a>

## geos.GEOSGetCurveN ⇒ [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) ⏏
Returns the specified sub-curve of a geometry. For a simple curve type (LineString/CircularString), returns a pointer to the input. Returns NULL for non-curve types (dimension != 1).

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) - A const GEOSGeometry, or NULL  

| Param | Type | Description |
| --- | --- | --- |
| g | [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) | Input geometry |
| n | <code>number</code> | Sub-curve index, zero-based |


---
<a name="exp_module_geos--geos.GEOSGetCurveN_r"></a>

## geos.GEOSGetCurveN\_r ⇒ [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) ⏏
Returns the specified sub-curve of a geometry. For a simple curve type (LineString/CircularString), returns a pointer to the input. Returns NULL for non-curve types (dimension != 1).

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) - A const GEOSGeometry, or NULL  

| Param | Type | Description |
| --- | --- | --- |
| handle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | - |
| g | [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) | Input geometry |
| n | <code>number</code> | Sub-curve index, zero-based |


---
