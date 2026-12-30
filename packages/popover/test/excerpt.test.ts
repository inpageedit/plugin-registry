import assert from 'node:assert/strict'
import test from 'node:test'
import { excerptFromSource, imageFromSource, truncate } from '../src/extensions/excerpt.js'

const options = {
  fileNamespaces: ['File', 'Image', '文件'],
  categoryNamespaces: ['Category', '分类'],
  variants: ['zh-tw', 'zh-hant'],
  thumbAliases: ['thumb', '缩略图'],
}
const excerpt = (source: string) => excerptFromSource(source, options)
const lead = (source: string) => imageFromSource(source, options)

test('skips infoboxes, notices, files and comments before the first sentence', () => {
  const source = `<!-- note -->
{{Notice}}
{{Infobox
|name = Alice
|birth = {{date|2000|1|1}}
|link = [[Bob|B]]
}}
[[File:Alice.png|thumb|Alice with [[Bob]] in {{lang|en|London}}]]
'''Alice''' is a [[character (fiction)|character]].<ref name="a">Book {{cite|x}}</ref><ref name="a" />
== History ==
[[Category:People]]`
  assert.equal(excerpt(source), 'Alice is a character.')
})

test('keeps the text of inline templates and drops brackets left empty', () => {
  assert.equal(
    excerpt("'''Tokyo'''（{{lang|ja|東京}}）is a city ({{IPA|key=x}})."),
    'Tokyo（東京）is a city .',
  )
  assert.equal(excerpt('{{lang|ja|東京}} is a city'), '東京 is a city')
})

test('drops tables, lists, headings and markup of links', () => {
  const source = `{| class="wikitable"
| cell
|}
* item
:''See also''
Text with [https://example.org a link] and <b>tags</b>&nbsp;here. __NOTOC__`
  assert.equal(excerpt(source), 'Text with a link and tags here.')
})

test('picks the language variant of the reader', () => {
  assert.equal(excerpt('-{zh-hans:软件; zh-hant:軟體}-與-{原文}-'), '軟體與原文')
  assert.equal(excerpt('-{zh-hans:软件; zh-cn:软件2}-'), '软件')
})

test('survives unbalanced markup', () => {
  assert.equal(excerpt('Text {{broken|[[link'), 'Text {{broken|[[link')
  assert.equal(excerpt(''), '')
})

test('truncates by characters, not by UTF-16 units', () => {
  assert.equal(truncate('😀😀😀', 2), '😀😀…')
  assert.equal(truncate(' a \n b ', 3), 'a b')
})

test('takes the bare file name of an infobox first', () => {
  assert.equal(
    lead('[[File:Other.png|thumb]]\n{{Infobox\n| image = Alice 1.jpg\n}}'),
    'Alice 1.jpg',
  )
  assert.equal(lead('{{Infobox|<!-- image = Old.png -->image=New.svg|x=1}}'), 'New.svg')
})

test('takes the first thumbnail or large file otherwise', () => {
  assert.equal(lead('[[File:Icon.png|20px]] [[文件:Big.jpg|缩略图|a [[link]]]]'), 'Big.jpg')
  assert.equal(lead('[[Image:Wide.png|x240px]]'), 'Wide.png')
  assert.equal(lead('[[File:Song.ogg|thumb]] [[File:Icon.png|20px]]'), undefined)
})
