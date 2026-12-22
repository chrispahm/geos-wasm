<a name="exp_module_geos--geos.GEOSCoverageClean"></a>

## geos.GEOSCoverageClean ⇒ [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) ⏏
**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) - GEOSGeometry  

| Param | Type | Description |
| --- | --- | --- |
| input | [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) | - |


---
<a name="exp_module_geos--geos.GEOSCoverageCleanParams_create_r"></a>

## geos.GEOSCoverageCleanParams\_create\_r ⇒ [<code>GEOSCoverageCleanParams</code>](/typedefs-enums/typedefs-enums.html#GEOSCoverageCleanParams) ⏏
Create a default GEOSCoverageCleanParams object for controlling* the way invalid polygon interactions are repaired by GEOSCoverageCleanWithParams.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: [<code>GEOSCoverageCleanParams</code>](/typedefs-enums/typedefs-enums.html#GEOSCoverageCleanParams) - A newly allocated GEOSCoverageCleanParams. NULL on exception. Caller is responsible for freeing with GEOSCoverageCleanParams_destroy().  

| Param | Type | Description |
| --- | --- | --- |
| extHandle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | - |


---
<a name="exp_module_geos--geos.GEOSCoverageCleanParams_destroy"></a>

## geos.GEOSCoverageCleanParams\_destroy ⇒ <code>null</code> ⏏
Destroy a GEOSCoverageCleanParams and free all associated memory.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>null</code> - void  

| Param | Type | Description |
| --- | --- | --- |
| params | [<code>GEOSCoverageCleanParams</code>](/typedefs-enums/typedefs-enums.html#GEOSCoverageCleanParams) | The object to destroy. |


---
<a name="exp_module_geos--geos.GEOSCoverageCleanParams_destroy_r"></a>

## geos.GEOSCoverageCleanParams\_destroy\_r ⇒ <code>null</code> ⏏
Destroy a GEOSCoverageCleanParams and free all associated memory.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>null</code> - void  

| Param | Type | Description |
| --- | --- | --- |
| extHandle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | - |
| params | [<code>GEOSCoverageCleanParams</code>](/typedefs-enums/typedefs-enums.html#GEOSCoverageCleanParams) | The object to destroy. |


---
<a name="exp_module_geos--geos.GEOSCoverageCleanParams_setGapMaximumWidth"></a>

## geos.GEOSCoverageCleanParams\_setGapMaximumWidth ⇒ <code>number</code> ⏏
Set the maximum width of gaps to merge when cleaning a coverage.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>number</code> - 0 on exception, 1 on success.  

| Param | Type | Description |
| --- | --- | --- |
| params | [<code>GEOSCoverageCleanParams</code>](/typedefs-enums/typedefs-enums.html#GEOSCoverageCleanParams) | The GEOSCoverageCleanParams to operate on |
| gapMaximumWidth | <code>number</code> | Set to 0.0 for no gap merging. |


---
<a name="exp_module_geos--geos.GEOSCoverageCleanParams_setGapMaximumWidth_r"></a>

## geos.GEOSCoverageCleanParams\_setGapMaximumWidth\_r ⇒ <code>number</code> ⏏
Set the maximum width of gaps to merge when cleaning a coverage.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>number</code> - 0 on exception, 1 on success.  

| Param | Type | Description |
| --- | --- | --- |
| extHandle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | - |
| params | [<code>GEOSCoverageCleanParams</code>](/typedefs-enums/typedefs-enums.html#GEOSCoverageCleanParams) | The GEOSCoverageCleanParams to operate on |
| gapMaximumWidth | <code>number</code> | Set to 0.0 for no gap merging. |


---
<a name="exp_module_geos--geos.GEOSCoverageCleanParams_setOverlapMergeStrategy"></a>

## geos.GEOSCoverageCleanParams\_setOverlapMergeStrategy ⇒ <code>number</code> ⏏
Sets the overlap merge strategy to use, using one from GEOSOverlapMerge.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>number</code> - 0 on exception, 1 on success.  

| Param | Type | Description |
| --- | --- | --- |
| params | [<code>GEOSCoverageCleanParams</code>](/typedefs-enums/typedefs-enums.html#GEOSCoverageCleanParams) | The GEOSCoverageCleanParams to operate on |
| overlapMergeStrategy | <code>number</code> | One of GEOSOverlapMerge strategies |


---
<a name="exp_module_geos--geos.GEOSCoverageCleanParams_setOverlapMergeStrategy_r"></a>

## geos.GEOSCoverageCleanParams\_setOverlapMergeStrategy\_r ⇒ <code>number</code> ⏏
Sets the overlap merge strategy to use, using one from GEOSOverlapMerge.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>number</code> - 0 on exception, 1 on success.  

| Param | Type | Description |
| --- | --- | --- |
| extHandle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | - |
| params | [<code>GEOSCoverageCleanParams</code>](/typedefs-enums/typedefs-enums.html#GEOSCoverageCleanParams) | The GEOSCoverageCleanParams to operate on |
| overlapMergeStrategy | <code>number</code> | One of GEOSOverlapMerge strategies |


---
<a name="exp_module_geos--geos.GEOSCoverageCleanParams_setSnappingDistance"></a>

## geos.GEOSCoverageCleanParams\_setSnappingDistance ⇒ <code>number</code> ⏏
Set the snapping distance to use when cleaning a coverage.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>number</code> - 0 on exception, 1 on success.  

| Param | Type | Description |
| --- | --- | --- |
| params | [<code>GEOSCoverageCleanParams</code>](/typedefs-enums/typedefs-enums.html#GEOSCoverageCleanParams) | The GEOSCoverageCleanParams to operate on |
| snappingDistance | <code>number</code> | Set to 0.0 for no snapping. |


---
<a name="exp_module_geos--geos.GEOSCoverageCleanParams_setSnappingDistance_r"></a>

## geos.GEOSCoverageCleanParams\_setSnappingDistance\_r ⇒ <code>number</code> ⏏
Set the snapping distance to use when cleaning a coverage.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>number</code> - 0 on exception, 1 on success.  

| Param | Type | Description |
| --- | --- | --- |
| extHandle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | - |
| params | [<code>GEOSCoverageCleanParams</code>](/typedefs-enums/typedefs-enums.html#GEOSCoverageCleanParams) | The GEOSCoverageCleanParams to operate on |
| snappingDistance | <code>number</code> | Set to 0.0 for no snapping. |


---
<a name="exp_module_geos--geos.GEOSCoverageCleanWithParams"></a>

## geos.GEOSCoverageCleanWithParams ⇒ [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) ⏏
Clean a coverage.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) - A collection containing the cleaned geometries, or null on error. Where cleaning has resulted in polygon collapse, an EMPTY geometry will be returned as part of the collection.  

| Param | Type | Description |
| --- | --- | --- |
| input | [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) | The dirty polygonal coverage, stored in a geometry collection. All members must be POLYGON or MULTIPOLYGON. |
| params | [<code>GEOSCoverageCleanParams</code>](/typedefs-enums/typedefs-enums.html#GEOSCoverageCleanParams) | A GEOSCoverageCleanParams to control the options used in cleaning the coverage. |


---
<a name="exp_module_geos--geos.GEOSCoverageCleanWithParams_r"></a>

## geos.GEOSCoverageCleanWithParams\_r ⇒ [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) ⏏
Clean a coverage.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) - A collection containing the cleaned geometries, or null on error. Where cleaning has resulted in polygon collapse, an EMPTY geometry will be returned as part of the collection.  

| Param | Type | Description |
| --- | --- | --- |
| extHandle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | - |
| input | [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) | The dirty polygonal coverage, stored in a geometry collection. All members must be POLYGON or MULTIPOLYGON. |
| params | [<code>GEOSCoverageCleanParams</code>](/typedefs-enums/typedefs-enums.html#GEOSCoverageCleanParams) | A GEOSCoverageCleanParams to control the options used in cleaning the coverage. |


---
<a name="exp_module_geos--geos.GEOSCoverageClean_r"></a>

## geos.GEOSCoverageClean\_r ⇒ [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) ⏏
**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) - GEOSGeometry  

| Param | Type | Description |
| --- | --- | --- |
| extHandle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | - |
| input | [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) | - |


---
