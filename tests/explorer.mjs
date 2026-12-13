import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const dir = resolve(process.argv[2] || 'dist', 'world')
const moduleFor = file => import(pathToFileURL(resolve(dir, file)))
const data = name => JSON.parse(gunzipSync(readFileSync(resolve(dir, name + '.bin'))))
const { areas, areaAnchors, cnOpenings } = await moduleFor('changed.js')
const { prepare, searchBook, routeName } = await moduleFor('catalog.js')
const { plans } = await moduleFor('content.js')
const d = prepare('CN', data('cr'))
const provinces = Object.values(areas).flat()

assert.equal(Object.keys(areas).length, 7)
assert.equal(new Set(provinces).size, provinces.length)
assert.equal(areaAnchors.length, Object.keys(areas).length)
for (const [i, names] of Object.values(areas).entries()) {
  for (const region of names) assert(d.reg.has(region))
  assert(d.s.some(s => s[0] === areaAnchors[i] && names.includes(s[4]) && Number.isFinite(s[5])))
}
const years = new Set()
for (const [year, id, title, note, source] of cnOpenings) {
  assert(!years.has(year))
  years.add(year)
  assert(d.l[id]?.[2].length > 1 && note && title)
  assert.equal(new URL(source).protocol, 'https:')
}
const expected = new Map([[1996, 29], [2019, 53], [2021, 54]])
for (const [year, id] of expected) assert.equal(cnOpenings.find(r => r[0] === year)?.[1], id)
assert(plans.some(p => p.key === 'changsha-ganzhou' && p.ends.includes('赣州西')))
assert.equal(d.s[4224][0], '赣州西')
assert.equal(d.s[4221][0], '赣州')
assert.deepEqual(d.byLine[4224].map(i => routeName(d.l[i])), ['昌赣高铁', '赣深高铁'])
for (const query of ['赣州', '贛州', 'Ganzhou']) {
  const results = searchBook(d, query)
  for (const i of [4221, 4224]) assert(results.some(r => r.k === 's' && r.i === i))
  for (const i of expected.values()) assert(results.some(r => r.k === 'l' && r.i === i))
}

if (existsSync(resolve(dir, 'cr-lines.bin'))) {
  const lines = data('cr-lines')
  const { legs, rides } = data('cr-rides')
  assert.equal(lines.length, d.l.length)
  assert.equal(rides.length, d.t.length)
  for (const [i, segments] of lines.entries()) {
    const seq = d.l[i][2]
    let last = 0
    for (const [a, b, polyline, evidence] of segments) {
      assert(a >= last && b > a && b < seq.length)
      assert(Number.isFinite(d.s[seq[a]][5]) && Number.isFinite(d.s[seq[b]][5]))
      assert(typeof polyline === 'string' && polyline.length && [0, 1, 2].includes(evidence))
      last = b
    }
  }
  for (const [i, route] of rides.entries()) {
    assert(Array.isArray(route))
    if (!route.length) continue
    assert.equal(route.length, d.t[i][1].length - 1)
    for (const i of route) assert(!i || legs[Math.abs(i) - 1])
  }
  for (const name of ['g269', 'g2723']) assert(rides[d.no.get(name)].length > 0 && rides[d.no.get(name)].every(Boolean))
}
console.log({ areas: areaAnchors.length, openings: years.size, stationRecords: d.priority.length })
