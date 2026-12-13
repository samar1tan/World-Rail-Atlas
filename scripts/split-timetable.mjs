// Regenerate the two China Railway downloads after replacing the full source archive.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { gzipSync, gunzipSync } from 'node:zlib'

const root = resolve(process.argv[2] || 'dist', 'world')
const path = id => resolve(root, id + '.bin')
const archive = JSON.parse(gunzipSync(readFileSync(path('cr'))))
const { t: rows } = archive
const id = createHash('sha256').update(JSON.stringify(rows)).digest('hex').slice(0, 20)
const index = { ...archive, t: [], clockId: id, firstMinute: [], minutes: [] }
const clock = { id, steps: [] }

for (const record of rows) {
  const [name, stops, times] = record
  assert.equal(record.length, 3, name)
  assert(stops.length > 1)
  assert.equal(times.length, stops.length * 2, name)
  assert.equal(times[0], times[1], name)
  assert.equal(times.at(-1), times.at(-2), name)
  index.t.push([name, stops])
  index.firstMinute.push(times[0])
  index.minutes.push(times.at(-1) - times[0])
  // Minutes remain monotonic past midnight. The two terminal pairs are duplicated.
  const steps = times.slice(2, -1).map((minute, i) => minute - times[i + 1])
  assert(steps.every(step => Number.isInteger(step) && step >= 0), name)
  clock.steps.push(steps)
}
for (const [file, data] of [['cr-net', index], ['cr-clock', clock]]) {
  const bytes = gzipSync(JSON.stringify(data), { level: 9 })
  writeFileSync(path(file), bytes)
  console.log(file, rows.length, 'trains', bytes.length, 'bytes')
}
