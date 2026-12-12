import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  appendCategories,
  canAddCategories,
  categoryName,
  categorySearch,
} from '../src/categories.js'

const aliases = ['category', '分類', '分类', 'kategorie']
const append = (source: string, names: string[], firstLetter = true) =>
  appendCategories(source, names, aliases, firstLetter)

test('preserves each file description and adds only missing categories', () => {
  assert.equal(
    append('A\n[[分類:Fan_art|Artist]]\n', ['fan art', 'Drawings']),
    'A\n[[分類:Fan_art|Artist]]\n[[Category:Drawings]]'
  )
  assert.equal(
    append('B\n', ['Fan art', 'Drawings', 'Drawings']),
    'B\n[[Category:Fan art]]\n[[Category:Drawings]]'
  )
  assert.equal(append('', ['Drawings']), '[[Category:Drawings]]')
})

test('does not count ordinary links, comments or nowiki as categorization', () => {
  const text = '[[:Category:X]]<!-- [[Category:X]] --><nowiki>[[Category:X]]</nowiki>'
  assert.equal(append(text, ['X']), text + '\n[[Category:X]]')
})

test('uses the destination namespace aliases and case rule', () => {
  assert.equal(categoryName(' Kategorie: Art_here ', aliases), 'Art here')
  assert.equal(append('[[Kategorie:Art]]', ['art'], false), '[[Kategorie:Art]]\n[[Category:art]]')
  assert.equal(append('[[Kategorie:Art]]', ['art']), '[[Kategorie:Art]]')
})

test('does not turn input into wikitext syntax', () => {
  for (const input of ['Test|sort', 'X]]\n{{X}}', 'X&#93;', '%5D', '#section']) {
    assert.equal(categoryName(input, aliases), '')
    assert.equal(append('Original', [input]), 'Original')
  }
})

test('search strips target category aliases while retaining the datalist prefix', () => {
  assert.deepEqual(categorySearch('分類:東方', aliases), { term: '東方', prefix: '分類:' })
  assert.deepEqual(categorySearch('分类: 东方', aliases), { term: '东方', prefix: '分类: ' })
  assert.deepEqual(categorySearch('Kategorie: Zeichnungen', aliases), {
    term: 'Zeichnungen',
    prefix: 'Kategorie: ',
  })
  assert.deepEqual(categorySearch('作品:東方', aliases), { term: '作品:東方', prefix: '' })
  assert.deepEqual(categorySearch('分類:', aliases), { term: '', prefix: '分類:' })
})

test('updates paused items but not items in overwrite or conflict flows', () => {
  for (const status of ['queued', 'paused', 'error']) {
    assert.equal(canAddCategories({ status, retryable: true }), true, status)
  }
  assert.equal(canAddCategories({ status: 'paused', retryable: true, overwrite: 'A.png' }), false)
  assert.equal(canAddCategories({ status: 'error', retryable: false }), false)
  for (const status of ['warning', 'uploading', 'success', 'pending']) {
    assert.equal(canAddCategories({ status, retryable: true }), false, status)
  }
})
