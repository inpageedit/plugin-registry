import assert from 'node:assert/strict'
import { test } from 'node:test'
import { patrolRevision } from '../src/revision.js'

test('uses the ID of the revision shown on the right, not the request selector', () => {
  assert.equal(patrolRevision({ fromrev: 100, torelative: 'next' }, 101), 101)
  assert.equal(patrolRevision({ fromrev: 100, torev: 105 }, 106), 106)
})

test('does not offer patrol for unsaved text or a missing or invalid revision', () => {
  assert.equal(patrolRevision({ fromtext: '', torev: 105 }, 105), undefined)
  assert.equal(patrolRevision({ totext: 'draft' }, 105), undefined)
  assert.equal(patrolRevision({ 'totext-main': 'draft' }, 105), undefined)
  for (const value of [undefined, 0, -1, 1.2, '123']) {
    assert.equal(patrolRevision({}, value), undefined)
  }
})
