import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const dir = resolve(process.argv[2] || 'dist', 'world')
const { inflateClocks, prepare, searchBook } = await import(pathToFileURL(resolve(dir, 'catalog.js')))
const read = name => JSON.parse(gunzipSync(readFileSync(resolve(dir, name + '.bin'))))
const full = read('cr')
const index = read('cr-net')
const clock = read('cr-clock')
const raw = prepare('CN', full)
const lightweight = prepare('CN', index)
for (const field of ['s', 'l', 'byTrain', 'byLine', 'priority', 'no', 'hits']) {
  assert.deepEqual(lightweight[field], raw[field], field)
}
for (const q of ['赣州西', 'G269', '京港高速', 'Shenzhenbei', 'D88']) {
  assert.deepEqual(searchBook(lightweight, q), searchBook(raw, q))
}
assert.throws(() => inflateClocks(index, { ...clock, id: 'previous' }), /revision/)
const changed = clock.steps[0].pop()
assert.throws(() => inflateClocks(index, clock), /stop count/)
clock.steps[0].push(changed)
const times = inflateClocks(index, clock)
let calls = 0
let overnight = 0
for (let i = 0; i < full.t.length; i++) {
  const [name, stops] = index.t[i]
  assert.deepEqual([name, stops, times[i]], full.t[i])
  calls += stops.length
  if (times[i].at(-1) >= 1440) overnight++
}
assert(overnight > 0)
console.log({ deferredTrains: times.length, calls, overnight })
