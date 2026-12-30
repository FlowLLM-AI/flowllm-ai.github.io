import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import test from 'node:test'

const read = path => readFileSync(path, 'utf8')
const pages = ['dist/index.html', 'dist/zh/index.html'].map(read)
const attributes = (html, name) => Array.from(html.matchAll(new RegExp(`\\s${name}="([^"]+)"`, 'g')), match => match[1])

for (const html of pages) {
  const lang = attributes(html, 'lang')[0]
  test(`${lang} · every anchor, label and SVG reference resolves once`, () => {
    const ids = new Set()
    for (const id of attributes(html, 'id')) {
      assert.ok(!ids.has(id), `Duplicate id: ${id}`)
      ids.add(id)
    }
    for (const target of attributes(html, 'href')) {
      if (target.startsWith('#')) assert.ok(ids.has(target.slice(1)), target)
    }
    for (const [, id] of html.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.has(id), id)
    for (const attr of ['aria-controls', 'aria-labelledby', 'for']) {
      for (const id of attributes(html, attr)) assert.ok(ids.has(id), id)
    }
  })

  test(`${lang} · local assets and all three guide directories are present`, () => {
    const links = attributes(html, 'href')
    const files = links.concat(attributes(html, 'src')).filter(path => path.startsWith('/assets/'))
    for (const asset of files) assert.ok(existsSync('dist' + asset), asset)
    const en = lang === 'en'
    for (const prefix of [`/AxonX/${en ? 'en' : 'zh'}/`, en ? '/flowllm/' : '/flowllm/zh/', `/finance-mcp/docs/${en ? 'en' : 'zh'}/`]) {
      assert.ok(links.some(href => href.startsWith(prefix) && href.endsWith('#docker')), prefix)
    }
    assert.ok(links.includes(en ? '/zh/' : '/'))
    const panels = attributes(html, 'id')
    for (const name of ['axonx', 'flowllm', 'finance-mcp']) {
      assert.ok(panels.includes(name) && links.includes('#' + name))
    }
  })
}

test('both translations show the same 25 sessions and comparable account curves', () => {
  const data = JSON.parse(read('src/a158.json'))
  assert.equal(data.sessions.length, 25)
  assert.deepEqual([...new Set(data.sessions)].sort(), data.sessions)
  for (const html of pages) {
    assert.ok(html.includes(JSON.stringify(data)))
    for (const top of [5, 10, 20]) {
      const points = html.match(new RegExp(`data-top="${top}" points="([^"]+)"`))[1].split(' ')
      assert.equal(points.length, data.sessions.length)
      assert.equal(data[top].length, data.sessions.length)
      for (const [i, pair] of points.entries()) {
        const [x, y] = pair.split(',').map(Number)
        assert.ok(x >= 46 && x <= 438 && y >= 10 && y <= 178)
        assert.ok(Math.abs((1.05 - (y - 10) / 2100) - data[top][i]) < 0.00001)
      }
    }
  }
})
