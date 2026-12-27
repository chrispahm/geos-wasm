import CModule from '../build/package/slim/geos.js'
import CModule64 from '../build/package/memory64/geos64.js'
import { createInit } from './createInit.mjs'

export default createInit(CModule, CModule64)
