<a name="exp_module_geos--geos.GEOS_interruptRegisterCallback"></a>

## geos.GEOS\_interruptRegisterCallback ⇒ [<code>GEOSInterruptCallback</code>](/typedefs-enums/typedefs-enums.html#GEOSInterruptCallback) ⏏
Register a function to be called when a possible interruption point is reached on any thread. The function may be used to request interruption.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: [<code>GEOSInterruptCallback</code>](/typedefs-enums/typedefs-enums.html#GEOSInterruptCallback) - the previously registered callback, or NULL  

| Param | Type | Description |
| --- | --- | --- |
| cb | [<code>GEOSInterruptCallback</code>](/typedefs-enums/typedefs-enums.html#GEOSInterruptCallback) | Callback function to invoke |


---
