<a name="exp_module_geos--geos.GEOSMinimumSpanningTree"></a>

## geos.GEOSMinimumSpanningTree ⇒ [<code>NumberPointer</code>](/typedefs-enums/typedefs-enums.html#NumberPointer) ⏏
Computes the Minimum Spanning Tree of the given Curves.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: [<code>NumberPointer</code>](/typedefs-enums/typedefs-enums.html#NumberPointer) - An array of size_t of size ngeoms. 0 if the edge is not in the MST. Values > 0 indicate the component ID of the subtree the edge belongs to. The caller is responsible for freeing the returned array using GEOSFree(). Returns NULL if ngeoms is 0 or on error.  

| Param | Type | Description |
| --- | --- | --- |
| geoms | [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) | Input array of Curves. Non-Curve geometries are ignored. |
| ngeoms | <code>number</code> | Number of geometries in the input array. |


---
<a name="exp_module_geos--geos.GEOSMinimumSpanningTree_r"></a>

## geos.GEOSMinimumSpanningTree\_r ⇒ [<code>NumberPointer</code>](/typedefs-enums/typedefs-enums.html#NumberPointer) ⏏
Computes the Minimum Spanning Tree of the given Curves.

**Kind**: global property of [<code>geos</code>](/typedefs-enums/typedefs-enums.html#module_geos)  
**Returns**: [<code>NumberPointer</code>](/typedefs-enums/typedefs-enums.html#NumberPointer) - An array of size_t of size ngeoms. 0 if the edge is not in the MST. Values > 0 indicate the component ID of the subtree the edge belongs to. The caller is responsible for freeing the returned array using GEOSFree(). Returns NULL if ngeoms is 0 or on error.  

| Param | Type | Description |
| --- | --- | --- |
| handle | [<code>GEOSContextHandle\_t</code>](/typedefs-enums/typedefs-enums.html#GEOSContextHandle_t) | - |
| geoms | [<code>GEOSGeometry</code>](/typedefs-enums/typedefs-enums.html#GEOSGeometry) | Input array of Curves. Non-Curve geometries are ignored. |
| ngeoms | <code>number</code> | Number of geometries in the input array. |


---
