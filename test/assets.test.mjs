import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import validator from 'gltf-validator'

test('the real Blood Wasm exports four sips and a refill, with no host imports', async () => {
  const { module, instance } = await WebAssembly.instantiate(
    await readFile('public/chai.wasm'),
  )
  assert.deepEqual(WebAssembly.Module.imports(module), [])
  const { chai_height, chai_sip } = instance.exports
  let level = 4
  for (const mm of [71, 59, 46, 32, 0, 71]) {
    assert.equal(chai_height(level), mm)
    level = chai_sip(level)
  }
})
test('the Bloodshot GLB fits the prop budget with all interactive parts', async () => {
  const glb = await readFile('public/cup.glb')
  assert.ok(glb.length <= 150 * 1024)
  const report = await validator.validateBytes(glb)
  assert.equal(
    report.issues.numErrors,
    0,
    JSON.stringify(report.issues.messages),
  )
  assert.equal(report.issues.numWarnings, 0)
  assert.equal(report.info.generator, 'bloodshot')
  assert.equal(report.info.materialCount, 4)
  const doc = JSON.parse(glb.toString('utf8', 20, 20 + glb.readUInt32LE(12)))
  assert.deepEqual(
    doc.nodes.map((n) => n.name),
    [
      'Saucer',
      'Bowl',
      'Handle',
      'Constellation',
      'Lip',
      'Foot',
      'Belt',
      'Gilt',
      'Chai',
    ],
  )
  assert.ok(doc.buffers.every((buffer) => !buffer.uri))
  console.log(report.info.totalTriangleCount, 'triangles,', glb.length, 'bytes')
})
