<a name="exp_module_geos--geos.GEOSContext_setCurveToLineParams_r"></a>

## geos.GEOSContext\_setCurveToLineParams\_r ⇒ <code>null</code> ⏏
Set parameters to use for converting input curves to lines.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>null</code> - void  

| Param | Type | Description |
| --- | --- | --- |
| extHandle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | the GEOS context |
| params | [<code>GEOSCurveToLineParams</code>](/typedefs-enums/typedefs-enums.html#GEOSCurveToLineParams) | the curve conversion parameters |


---
<a name="exp_module_geos--geos.GEOSContext_setErrorHandler_r"></a>

## geos.GEOSContext\_setErrorHandler\_r ⇒ [<code>GEOSMessageHandler</code>](/typedefs-enums/typedefs-enums.html#GEOSMessageHandler) ⏏
Set the notice handler callback function for run-time error messages.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: [<code>GEOSMessageHandler</code>](/typedefs-enums/typedefs-enums.html#GEOSMessageHandler) - the previously configured message handler or NULL if no message handler was configured  

| Param | Type | Description |
| --- | --- | --- |
| extHandle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | the GEOS context from GEOS_init_r |
| ef | [<code>GEOSMessageHandler</code>](/typedefs-enums/typedefs-enums.html#GEOSMessageHandler) | the handler callback |


---
<a name="exp_module_geos--geos.GEOSContext_setErrorMessageHandler_r"></a>

## geos.GEOSContext\_setErrorMessageHandler\_r ⇒ [<code>GEOSMessageHandler\_r</code>](/typedefs-enums/typedefs-enums.html#GEOSMessageHandler_r) ⏏
Sets an error message handler on the given GEOS context.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: [<code>GEOSMessageHandler\_r</code>](/typedefs-enums/typedefs-enums.html#GEOSMessageHandler_r) - the previously configured message handler or NULL if no message handler was configured  

| Param | Type | Description |
| --- | --- | --- |
| extHandle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | the GEOS context |
| ef | [<code>GEOSMessageHandler\_r</code>](/typedefs-enums/typedefs-enums.html#GEOSMessageHandler_r) | the message handler |
| userData | [<code>Pointer</code>](/typedefs-enums/typedefs-enums.html#Pointer) | optional user data pointer that will be passed to the message handler |


---
<a name="exp_module_geos--geos.GEOSContext_setInterruptCallback_r"></a>

## geos.GEOSContext\_setInterruptCallback\_r ⇒ [<code>GEOSContextInterruptCallback</code>](/typedefs-enums/typedefs-enums.html#GEOSContextInterruptCallback) ⏏
Register a function to be called when a possible interruption point is reached in code executed in the specified context. The function can interrupt the thread if desired by returning True.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: [<code>GEOSContextInterruptCallback</code>](/typedefs-enums/typedefs-enums.html#GEOSContextInterruptCallback) - the previously registered callback, or NULL  

| Param | Type | Description |
| --- | --- | --- |
| extHandle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | the context returned by GEOS_init_r. |
| cb | [<code>GEOSContextInterruptCallback</code>](/typedefs-enums/typedefs-enums.html#GEOSContextInterruptCallback) | Callback function to invoke |
| userData | [<code>Pointer</code>](/typedefs-enums/typedefs-enums.html#Pointer) | optional data to be pe provided as argument to callback |


---
<a name="exp_module_geos--geos.GEOSContext_setLineToCurveParams_r"></a>

## geos.GEOSContext\_setLineToCurveParams\_r ⇒ <code>null</code> ⏏
Set parameters to use for converting output lines to curves.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>null</code> - void  

| Param | Type | Description |
| --- | --- | --- |
| extHandle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | the GEOS context |
| params | [<code>GEOSLineToCurveParams</code>](/typedefs-enums/typedefs-enums.html#GEOSLineToCurveParams) | the curve conversion parameters |


---
<a name="exp_module_geos--geos.GEOSContext_setNoticeHandler_r"></a>

## geos.GEOSContext\_setNoticeHandler\_r ⇒ [<code>GEOSMessageHandler</code>](/typedefs-enums/typedefs-enums.html#GEOSMessageHandler) ⏏
Set the notice handler callback function for run-time notice messages.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: [<code>GEOSMessageHandler</code>](/typedefs-enums/typedefs-enums.html#GEOSMessageHandler) - the previously configured message handler or NULL if no message handler was configured  

| Param | Type | Description |
| --- | --- | --- |
| extHandle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | the context returned by GEOS_init_r. |
| nf | [<code>GEOSMessageHandler</code>](/typedefs-enums/typedefs-enums.html#GEOSMessageHandler) | the handler callback |


---
<a name="exp_module_geos--geos.GEOSContext_setNoticeMessageHandler_r"></a>

## geos.GEOSContext\_setNoticeMessageHandler\_r ⇒ [<code>GEOSMessageHandler\_r</code>](/typedefs-enums/typedefs-enums.html#GEOSMessageHandler_r) ⏏
Sets a notice message handler on the given GEOS context.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: [<code>GEOSMessageHandler\_r</code>](/typedefs-enums/typedefs-enums.html#GEOSMessageHandler_r) - the previously configured message handler or NULL if no message handler was configured  

| Param | Type | Description |
| --- | --- | --- |
| extHandle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | the GEOS context from GEOS_init_r |
| nf | [<code>GEOSMessageHandler\_r</code>](/typedefs-enums/typedefs-enums.html#GEOSMessageHandler_r) | the message handler |
| userData | [<code>Pointer</code>](/typedefs-enums/typedefs-enums.html#Pointer) | optional user data pointer that will be passed to the message handler |


---
<a name="exp_module_geos--geos.GEOSContext_setProgressCallback_r"></a>

## geos.GEOSContext\_setProgressCallback\_r ⇒ [<code>GEOSProgressCallback</code>](/typedefs-enums/typedefs-enums.html#GEOSProgressCallback) ⏏
Register a function to be called with progress updates

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: [<code>GEOSProgressCallback</code>](/typedefs-enums/typedefs-enums.html#GEOSProgressCallback) - the previously registered callback, or NULL  

| Param | Type | Description |
| --- | --- | --- |
| extHandle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | the context returned by GEOS_init_r. |
| cb | [<code>GEOSProgressCallback</code>](/typedefs-enums/typedefs-enums.html#GEOSProgressCallback) | Callback function to invoke |
| userData | [<code>Pointer</code>](/typedefs-enums/typedefs-enums.html#Pointer) | optional data to be pe provided as argument to callback |


---
