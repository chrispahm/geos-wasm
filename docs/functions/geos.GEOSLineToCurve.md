<a name="exp_module_geos--geos.GEOSLineToCurve"></a>

## geos.GEOSLineToCurve ⇒ [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) ⏏
Replace line segments in the geometry with circular arcs, where possible.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) - The converted geometry. Caller must free with GEOSGeom_destroy() NULL on exception  

| Param | Type | Description |
| --- | --- | --- |
| g | [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) | the geometry to convert |
| params | [<code>GEOSLineToCurveParams</code>](/typedefs-enums/typedefs-enums.html#GEOSLineToCurveParams) | parameters to use in the conversion. |


---
<a name="exp_module_geos--geos.GEOSLineToCurveParams_destroy"></a>

## geos.GEOSLineToCurveParams\_destroy ⇒ <code>null</code> ⏏
Destroy line-to-curve conversion parameters.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>null</code> - void  

| Param | Type | Description |
| --- | --- | --- |
| params | [<code>GEOSLineToCurveParams</code>](/typedefs-enums/typedefs-enums.html#GEOSLineToCurveParams) | The parameter object to destroy. |


---
<a name="exp_module_geos--geos.GEOSLineToCurveParams_setMaxAngleDifferenceDegrees"></a>

## geos.GEOSLineToCurveParams\_setMaxAngleDifferenceDegrees ⇒ <code>number</code> ⏏
Set the maximum angle difference used in line-to-curve conversion

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>number</code> - 1 on success, 0 on failure  

| Param | Type | Description |
| --- | --- | --- |
| params | [<code>GEOSLineToCurveParams</code>](/typedefs-enums/typedefs-enums.html#GEOSLineToCurveParams) | the parameters object |
| tolerance | <code>number</code> | the tolerance value |


---
<a name="exp_module_geos--geos.GEOSLineToCurveParams_setMaxAngleDifferenceDegrees_r"></a>

## geos.GEOSLineToCurveParams\_setMaxAngleDifferenceDegrees\_r ⇒ <code>number</code> ⏏
Set the maximum angle difference used in line-to-curve conversion

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>number</code> - 1 on success, 0 on failure  

| Param | Type | Description |
| --- | --- | --- |
| extHandle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | - |
| params | [<code>GEOSLineToCurveParams</code>](/typedefs-enums/typedefs-enums.html#GEOSLineToCurveParams) | the parameters object |
| tolerance | <code>number</code> | the tolerance value |


---
<a name="exp_module_geos--geos.GEOSLineToCurveParams_setMaxStepDegrees"></a>

## geos.GEOSLineToCurveParams\_setMaxStepDegrees ⇒ <code>number</code> ⏏
Set the maximum angle spacing used in line-to-curve conversion.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>number</code> - 1 on success, 0 on failure  

| Param | Type | Description |
| --- | --- | --- |
| params | [<code>GEOSLineToCurveParams</code>](/typedefs-enums/typedefs-enums.html#GEOSLineToCurveParams) | the parameters object |
| tolerance | <code>number</code> | the tolerance value |


---
<a name="exp_module_geos--geos.GEOSLineToCurveParams_setMaxStepDegrees_r"></a>

## geos.GEOSLineToCurveParams\_setMaxStepDegrees\_r ⇒ <code>number</code> ⏏
Set the maximum angle spacing used in line-to-curve conversion.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>number</code> - 1 on success, 0 on failure  

| Param | Type | Description |
| --- | --- | --- |
| extHandle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | - |
| params | [<code>GEOSLineToCurveParams</code>](/typedefs-enums/typedefs-enums.html#GEOSLineToCurveParams) | the parameters object |
| tolerance | <code>number</code> | the tolerance value |


---
<a name="exp_module_geos--geos.GEOSLineToCurveParams_setRadiusTolerance"></a>

## geos.GEOSLineToCurveParams\_setRadiusTolerance ⇒ <code>number</code> ⏏
Set the radius tolerance used in line-to-curve conversion.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>number</code> - 1 on success, 0 on failure  

| Param | Type | Description |
| --- | --- | --- |
| params | [<code>GEOSLineToCurveParams</code>](/typedefs-enums/typedefs-enums.html#GEOSLineToCurveParams) | the parameters object |
| tolerance | <code>number</code> | the tolerance value |


---
<a name="exp_module_geos--geos.GEOSLineToCurveParams_setRadiusTolerance_r"></a>

## geos.GEOSLineToCurveParams\_setRadiusTolerance\_r ⇒ <code>number</code> ⏏
Set the radius tolerance used in line-to-curve conversion.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>number</code> - 1 on success, 0 on failure  

| Param | Type | Description |
| --- | --- | --- |
| extHandle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | - |
| params | [<code>GEOSLineToCurveParams</code>](/typedefs-enums/typedefs-enums.html#GEOSLineToCurveParams) | the parameters object |
| tolerance | <code>number</code> | the tolerance value |


---
<a name="exp_module_geos--geos.GEOSLineToCurve_r"></a>

## geos.GEOSLineToCurve\_r ⇒ [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) ⏏
Replace line segments in the geometry with circular arcs, where possible.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) - The converted geometry. Caller must free with GEOSGeom_destroy() NULL on exception  

| Param | Type | Description |
| --- | --- | --- |
| handle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | - |
| g | [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) | the geometry to convert |
| params | [<code>GEOSLineToCurveParams</code>](/typedefs-enums/typedefs-enums.html#GEOSLineToCurveParams) | parameters to use in the conversion. |


---
