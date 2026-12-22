<a name="exp_module_geos--geos.GEOSCurveToLine"></a>

## geos.GEOSCurveToLine ⇒ [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) ⏏
Approximate all circular arcs in a geometry using line segments. If the input has no circular arcs, a copy will be returned.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) - The linearized geometry. Caller must free with GEOSGeom_destroy() NULL on exception  

| Param | Type | Description |
| --- | --- | --- |
| g | [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) | the geometry to convert |
| params | [<code>GEOSCurveToLineParams</code>](/typedefs-enums/typedefs-enums.html#GEOSCurveToLineParams) | parameters to use in the linearization. |


---
<a name="exp_module_geos--geos.GEOSCurveToLineParams_destroy"></a>

## geos.GEOSCurveToLineParams\_destroy ⇒ <code>null</code> ⏏
Destroy curve linearization parameters.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>null</code> - void  

| Param | Type | Description |
| --- | --- | --- |
| params | [<code>GEOSCurveToLineParams</code>](/typedefs-enums/typedefs-enums.html#GEOSCurveToLineParams) | The parameter object to destroy. |


---
<a name="exp_module_geos--geos.GEOSCurveToLineParams_setMaxDeviation"></a>

## geos.GEOSCurveToLineParams\_setMaxDeviation ⇒ <code>number</code> ⏏
Set the maximum deviation between an arc and its linear approximate.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>number</code> - 1 if the operation succeeded, 0 otherwise  

| Param | Type | Description |
| --- | --- | --- |
| params | [<code>GEOSCurveToLineParams</code>](/typedefs-enums/typedefs-enums.html#GEOSCurveToLineParams) | parameters to use in the conversion. |
| tolerance | <code>number</code> | the maximum deviation |


---
<a name="exp_module_geos--geos.GEOSCurveToLineParams_setMaxDeviation_r"></a>

## geos.GEOSCurveToLineParams\_setMaxDeviation\_r ⇒ <code>number</code> ⏏
Set the maximum deviation between an arc and its linear approximate.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>number</code> - 1 if the operation succeeded, 0 otherwise  

| Param | Type | Description |
| --- | --- | --- |
| extHandle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | - |
| params | [<code>GEOSCurveToLineParams</code>](/typedefs-enums/typedefs-enums.html#GEOSCurveToLineParams) | parameters to use in the conversion. |
| tolerance | <code>number</code> | the maximum deviation |


---
<a name="exp_module_geos--geos.GEOSCurveToLineParams_setMaxStepDegrees"></a>

## geos.GEOSCurveToLineParams\_setMaxStepDegrees ⇒ <code>number</code> ⏏
Set the maximum step (in degrees) between subsequent points.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>number</code> - 1 if the operation succeeded, 0 otherwise  

| Param | Type | Description |
| --- | --- | --- |
| params | [<code>GEOSCurveToLineParams</code>](/typedefs-enums/typedefs-enums.html#GEOSCurveToLineParams) | parameters to use in the conversion. |
| tolerance | <code>number</code> | the maximum step size |


---
<a name="exp_module_geos--geos.GEOSCurveToLineParams_setMaxStepDegrees_r"></a>

## geos.GEOSCurveToLineParams\_setMaxStepDegrees\_r ⇒ <code>number</code> ⏏
Set the maximum step (in degrees) between subsequent points.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>number</code> - 1 if the operation succeeded, 0 otherwise  

| Param | Type | Description |
| --- | --- | --- |
| extHandle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | - |
| params | [<code>GEOSCurveToLineParams</code>](/typedefs-enums/typedefs-enums.html#GEOSCurveToLineParams) | parameters to use in the conversion. |
| tolerance | <code>number</code> | the maximum step size |


---
<a name="exp_module_geos--geos.GEOSCurveToLine_r"></a>

## geos.GEOSCurveToLine\_r ⇒ [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) ⏏
Approximate all circular arcs in a geometry using line segments. If the input has no circular arcs, a copy will be returned.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) - The linearized geometry. Caller must free with GEOSGeom_destroy() NULL on exception  

| Param | Type | Description |
| --- | --- | --- |
| handle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | - |
| g | [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) | the geometry to convert |
| params | [<code>GEOSCurveToLineParams</code>](/typedefs-enums/typedefs-enums.html#GEOSCurveToLineParams) | parameters to use in the linearization. |


---
