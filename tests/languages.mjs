import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const dir = resolve(process.argv[2] || 'dist')
const load = file => import(pathToFileURL(resolve(dir, 'world', file)))
const { ui, credits } = await load('english.js')
const { china, japan, jpStations } = await load('english-names.js')
const { searchBook, prepare } = await load('catalog.js')
const source = JSON.parse(readFileSync(resolve(dir, 'data/atlas.json')))
const cn = prepare('CN', JSON.parse(gunzipSync(readFileSync(resolve(dir, 'world/cr.bin')))))

assert.equal(ui['世界铁道图鉴'], 'World Rail Atlas')
assert.equal(credits['数据来源与下载'], 'Sources & downloads')
assert.equal(china['东北'], 'Northeast')
assert.equal(japan['东北'], 'Tohoku')
assert.equal(jpStations.length, source.s.length)
for (const [id, expected] of [[3445, 'Shibuya'], [3162, 'Asakusa'], [5507, 'Kowata'], [5513, 'Kohata'], [5579, 'Ogura'], [7664, 'Kokura']]) {
  assert.equal(jpStations[id], expected)
}
assert.equal(source.s[5507][0], source.s[5513][0])
assert.equal(source.s[5579][0], source.s[7664][0])
for (const name of jpStations) {
  if (name) assert(!/[<>"&\r\n]/.test(name))
}
for (const q of ['赣州西', '贛州西', 'Ganzhouxi', 'Ganzhou West', 'GOG']) {
  const hit = searchBook(cn, q, 's')[0]
  assert.equal(hit.i, 4224, q)
}
console.log({ uiStrings: Object.keys(ui).length, japanStationLabels: jpStations.filter(Boolean).length, stationAliases: 5 })

const { cityGuides, japanCities } = await load('city-guides.js')
const { shelf } = await load('shelf.js')
const pack = file => JSON.parse(gunzipSync(readFileSync(resolve(dir, 'world', file + '.bin'))))
const towns = new Map(pack('towns').map(t => [t.key, t.c]))
let cities = 0
for (const [code, meta] of Object.entries(shelf)) {
  if (!meta.pack) continue
  const guide = pack(meta.pack)
  const links = new Map()
  guide.l.forEach((line, i) => {
    if (line[8] === 'metro') return
    for (const s of line[2]) {
      if (!links.has(s)) links.set(s, [])
      links.get(s).push(i)
    }
  })
  for (const [id, city] of (guide.cities || []).entries()) {
    const [, key, , , stops] = city
    assert.equal(towns.get(key), code, key)
    assert(stops.length && stops.every(s => guide.s[s]), key)
    const lines = new Set(stops.flatMap(s => links.get(s) || []))
    assert.deepEqual(cityGuides[key], [code, id, stops.length, lines.size], key)
    cities++
  }
}
assert.equal(Object.keys(cityGuides).length, cities)
assert.deepEqual(cityGuides.nanchang, ['CN', 20, 8, 13])
assert.deepEqual(japanCities, { tokyo: [2, 13], osaka: [4, 27], nagoya: [3, 23] })
for (const k of Object.keys(japanCities)) assert.equal(towns.get(k), 'JP')
console.log({ urbanRailLinks: cities + Object.keys(japanCities).length })
