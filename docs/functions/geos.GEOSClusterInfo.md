<a name="exp_module_geos--geos.GEOSClusterInfo_destroy"></a>

## geos.GEOSClusterInfo\_destroy ⇒ <code>null</code> ⏏
GEOSClusterInfo_destroy.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>null</code> - void  

| Param | Type | Description |
| --- | --- | --- |
| clusters | [<code>GEOSClusterInfo</code>](/typedefs-enums/typedefs-enums.html#GEOSClusterInfo) | cluster information object |


---
<a name="exp_module_geos--geos.GEOSClusterInfo_destroy_r"></a>

## geos.GEOSClusterInfo\_destroy\_r ⇒ <code>null</code> ⏏
GEOSClusterInfo_destroy.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>null</code> - void  

| Param | Type | Description |
| --- | --- | --- |
| handle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | A pointer to the GEOS context handle. |
| clusters | [<code>GEOSClusterInfo</code>](/typedefs-enums/typedefs-enums.html#GEOSClusterInfo) | cluster information object |


---
<a name="exp_module_geos--geos.GEOSClusterInfo_getClusterSize"></a>

## geos.GEOSClusterInfo\_getClusterSize ⇒ <code>number</code> ⏏
GEOSClusterInfo_getSize.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>number</code> - number of elements in the cluster  

| Param | Type | Description |
| --- | --- | --- |
| clusters | [<code>GEOSClusterInfo</code>](/typedefs-enums/typedefs-enums.html#GEOSClusterInfo) | cluster information object |
| i | <code>number</code> | cluster for which a size will be returned |


---
<a name="exp_module_geos--geos.GEOSClusterInfo_getClusterSize_r"></a>

## geos.GEOSClusterInfo\_getClusterSize\_r ⇒ <code>number</code> ⏏
GEOSClusterInfo_getSize.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>number</code> - number of elements in the cluster  

| Param | Type | Description |
| --- | --- | --- |
| handle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | A pointer to the GEOS context handle. |
| clusters | [<code>GEOSClusterInfo</code>](/typedefs-enums/typedefs-enums.html#GEOSClusterInfo) | cluster information object |
| i | <code>number</code> | cluster for which a size will be returned |


---
<a name="exp_module_geos--geos.GEOSClusterInfo_getClustersForInputs"></a>

## geos.GEOSClusterInfo\_getClustersForInputs ⇒ [<code>NumberPointer</code>](/typedefs-enums/typedefs-enums.html#NumberPointer) ⏏
GEOSClusterInfo_getClustersForInputs.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: [<code>NumberPointer</code>](/typedefs-enums/typedefs-enums.html#NumberPointer) - an array of cluster indices, to be freed by the caller.  

| Param | Type | Description |
| --- | --- | --- |
| clusters | [<code>GEOSClusterInfo</code>](/typedefs-enums/typedefs-enums.html#GEOSClusterInfo) | cluster information object |


---
<a name="exp_module_geos--geos.GEOSClusterInfo_getClustersForInputs_r"></a>

## geos.GEOSClusterInfo\_getClustersForInputs\_r ⇒ [<code>NumberPointer</code>](/typedefs-enums/typedefs-enums.html#NumberPointer) ⏏
GEOSClusterInfo_getClustersForInputs.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: [<code>NumberPointer</code>](/typedefs-enums/typedefs-enums.html#NumberPointer) - an array of cluster indices, to be freed by the caller.  

| Param | Type | Description |
| --- | --- | --- |
| handle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | A pointer to the GEOS context handle. |
| clusters | [<code>GEOSClusterInfo</code>](/typedefs-enums/typedefs-enums.html#GEOSClusterInfo) | cluster information object |


---
<a name="exp_module_geos--geos.GEOSClusterInfo_getInputsForClusterN"></a>

## geos.GEOSClusterInfo\_getInputsForClusterN ⇒ [<code>NumberPointer</code>](/typedefs-enums/typedefs-enums.html#NumberPointer) ⏏
GEOSClusterInfo_getInputsForClusterN.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: [<code>NumberPointer</code>](/typedefs-enums/typedefs-enums.html#NumberPointer) - a pointer to an array of cluster indices. Size of the array is indicated by GEOSClusterInfo_getNumElements. The array is owner by the cluster information object and should not be modified or freed by the caller.  

| Param | Type | Description |
| --- | --- | --- |
| clusters | [<code>GEOSClusterInfo</code>](/typedefs-enums/typedefs-enums.html#GEOSClusterInfo) | cluster information object |
| i | <code>number</code> | index of the cluster for which indices should be retrieved |


---
<a name="exp_module_geos--geos.GEOSClusterInfo_getInputsForClusterN_r"></a>

## geos.GEOSClusterInfo\_getInputsForClusterN\_r ⇒ [<code>NumberPointer</code>](/typedefs-enums/typedefs-enums.html#NumberPointer) ⏏
GEOSClusterInfo_getInputsForClusterN.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: [<code>NumberPointer</code>](/typedefs-enums/typedefs-enums.html#NumberPointer) - a pointer to an array of cluster indices. Size of the array is indicated by GEOSClusterInfo_getNumElements. The array is owner by the cluster information object and should not be modified or freed by the caller.  

| Param | Type | Description |
| --- | --- | --- |
| handle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | A pointer to the GEOS context handle. |
| clusters | [<code>GEOSClusterInfo</code>](/typedefs-enums/typedefs-enums.html#GEOSClusterInfo) | cluster information object |
| i | <code>number</code> | index of the cluster for which indices should be retrieved |


---
<a name="exp_module_geos--geos.GEOSClusterInfo_getNumClusters"></a>

## geos.GEOSClusterInfo\_getNumClusters ⇒ <code>number</code> ⏏
GEOSClusterInfo_getNumClusters.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>number</code> - number of clusters identified  

| Param | Type | Description |
| --- | --- | --- |
| clusters | [<code>GEOSClusterInfo</code>](/typedefs-enums/typedefs-enums.html#GEOSClusterInfo) | cluster information object |


---
<a name="exp_module_geos--geos.GEOSClusterInfo_getNumClusters_r"></a>

## geos.GEOSClusterInfo\_getNumClusters\_r ⇒ <code>number</code> ⏏
GEOSClusterInfo_getNumClusters.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: <code>number</code> - number of clusters identified  

| Param | Type | Description |
| --- | --- | --- |
| handle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | A pointer to the GEOS context handle. |
| clusters | [<code>GEOSClusterInfo</code>](/typedefs-enums/typedefs-enums.html#GEOSClusterInfo) | cluster information object |


---
