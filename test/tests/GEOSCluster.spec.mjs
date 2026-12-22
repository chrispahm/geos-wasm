import test from 'tape'
import { destroyGeoms, geos, wktToGeom } from '../testUtils.mjs'

const inputWkt = 'GEOMETRYCOLLECTION (POINT (0 1), LINESTRING (0 0, 0 0.1), LINESTRING (0 0, 1 1), POINT (0.9 1), POINT (0 7))'

test('GEOSCluster algorithms and cluster info accessors', (t) => {
  const input = wktToGeom(inputWkt)
  const cases = [
    ['GEOSClusterEnvelopeIntersects', [], 2],
    ['GEOSClusterEnvelopeDistance', [6], 1],
    ['GEOSClusterGeometryIntersects', [], 4],
    ['GEOSClusterGeometryDistance', [0.2], 3]
  ]

  for (const [functionName, args, expectedClusters] of cases) {
    const clusters = geos[functionName](input, ...args)
    t.ok(clusters, `${functionName} returns cluster information`)
    t.equal(geos.GEOSClusterInfo_getNumClusters(clusters), expectedClusters, `${functionName} finds the expected clusters`)

    if (functionName === 'GEOSClusterEnvelopeIntersects') {
      t.equal(geos.GEOSClusterInfo_getClusterSize(clusters, 0), 4, 'first cluster contains four inputs')
      t.equal(geos.GEOSClusterInfo_getClusterSize(clusters, 1), 1, 'second cluster contains one input')

      const inputsPtr = geos.GEOSClusterInfo_getInputsForClusterN(clusters, 0)
      const inputs = Array.from(new Uint32Array(geos.Module.HEAPU32.buffer, inputsPtr, 4))
      t.deepEqual(inputs, [0, 1, 2, 3], 'cluster input indices can be read')

      const clusterIdsPtr = geos.GEOSClusterInfo_getClustersForInputs(clusters)
      const clusterIds = Array.from(new Uint32Array(geos.Module.HEAPU32.buffer, clusterIdsPtr, 5))
      t.deepEqual(clusterIds, [0, 0, 0, 0, 1], 'input-to-cluster mapping can be read')
      geos.GEOSFree(clusterIdsPtr)
    }

    geos.GEOSClusterInfo_destroy(clusters)
  }

  destroyGeoms(input)
  t.end()
})

test('GEOSClusterDBSCAN handles dense and unclustered inputs', (t) => {
  const input = wktToGeom('GEOMETRYCOLLECTION (POINT (0 0), POINT (-1 0), POINT (-1 -0.1), POINT (-1 0.1), POINT (1 0), POINT (2 0), POINT (3 0), POINT (3 -0.1), POINT (3 0.1))')

  for (const [eps, minPoints, expected] of [[0.01, 0, 9], [0.1, 1, 5], [1.01, 5, 2], [1.01, 2, 1]]) {
    const clusters = geos.GEOSClusterDBSCAN(input, eps, minPoints)
    t.ok(clusters, 'DBSCAN returns cluster information')
    t.equal(geos.GEOSClusterInfo_getNumClusters(clusters), expected, `eps=${eps}, minPoints=${minPoints}`)
    geos.GEOSClusterInfo_destroy(clusters)
  }

  const clusters = geos.GEOSClusterDBSCAN(input, 1.01, 20)
  t.equal(geos.GEOSClusterInfo_getNumClusters(clusters), 0, 'no cluster is found when minPoints exceeds the input size')
  const clusterIdsPtr = geos.GEOSClusterInfo_getClustersForInputs(clusters)
  const clusterIds = new Uint32Array(geos.Module.HEAPU32.buffer, clusterIdsPtr, 9)
  t.ok(Array.from(clusterIds).every((id) => id === 0xFFFFFFFF), 'unclustered inputs use GEOS_CLUSTER_NONE')
  geos.GEOSFree(clusterIdsPtr)
  geos.GEOSClusterInfo_destroy(clusters)

  destroyGeoms(input)
  t.end()
})
