import test from 'node:test'
import assert from 'node:assert/strict'
import { getInvestigationBeamTargets } from './investigationBeam.js'

test('investigation rays sweep every suspect until a valid suspect is inspected', () => {
  for (const suspects of [['a', 'b'], ['a', 'b', 'c'], ['a', 'b', 'c', 'd']]) {
    assert.deepEqual(getInvestigationBeamTargets('guess', suspects, null, null), suspects)
    assert.deepEqual(getInvestigationBeamTargets('guess', suspects, null, 'b'), ['b'])
    assert.deepEqual(getInvestigationBeamTargets('guess', suspects, 'a', 'b'), ['a'])
    assert.deepEqual(getInvestigationBeamTargets('guess', suspects, 'invalid', null), suspects)
    assert.deepEqual(getInvestigationBeamTargets('result', suspects, 'a', 'b'), [])
  }
})
