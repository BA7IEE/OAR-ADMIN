import test from 'node:test'
import assert from 'node:assert/strict'
import { summarizeHistory } from '../contracts/history.ts'
import { timeline } from '../src/timeline.ts'

test('roster display distinguishes membership changes and rejects mixed histories', () => {
  const id = 'fixture_A1'
  const rows = ['restore','archive','secondary','position','transfer','confirm','import'].map((action,i) => ({
    memberId: id, displayName: 'SAME', raw: 'OMIT', revision: 7-i, action,
    createdAt: new Date(Date.UTC(2024, 0, 1, 16, 0, 7-i)).toISOString()
  }))
  const show = input => timeline(summarizeHistory(id, 7, input))
  assert.deepEqual(show(rows).map(r => r.title), [
    '恢复档案','离队归档','调整兼属组织','调整任职','调整主归属','确认队籍','导入档案'
  ])
  for (const [i,row] of show(rows).entries()) {
    assert.deepEqual(Object.keys(row).sort(), ['revision','time','title'])
    assert.equal(row.revision, 7-i)
    assert.match(row.time, /00:00:0[1-7]$/)
  }
  assert.throws(() => show([...rows.slice(0,-1), {...rows.at(-1),memberId:'fixture_B1'}]), /INVALID_HISTORY/)
})

test('each event keeps its revision and exact Beijing timestamp across midnight', () => {
  const id = 'fixture_A1'
  const rows = [
    ['restore', '2024-01-01T16:49:07.000Z'],
    ['archive', '2024-01-01T16:01:06.000Z'],
    ['secondary', '2024-01-01T16:00:00.000Z'],
    ['position', '2024-01-01T15:59:59.000Z'],
    ['transfer', '2024-01-01T15:23:03.000Z'],
    ['confirm', '2024-01-01T08:12:02.000Z'],
    ['import', '2024-01-01T00:05:01.000Z']
  ].map(([action, createdAt], i) => ({memberId: id, action, createdAt, revision: 7-i}))
  assert.deepEqual(timeline(summarizeHistory(id, 7, rows)), [
    {revision: 7, title: '恢复档案', time: '2024/01/02 00:49:07'},
    {revision: 6, title: '离队归档', time: '2024/01/02 00:01:06'},
    {revision: 5, title: '调整兼属组织', time: '2024/01/02 00:00:00'},
    {revision: 4, title: '调整任职', time: '2024/01/01 23:59:59'},
    {revision: 3, title: '调整主归属', time: '2024/01/01 23:23:03'},
    {revision: 2, title: '确认队籍', time: '2024/01/01 16:12:02'},
    {revision: 1, title: '导入档案', time: '2024/01/01 08:05:01'}
  ])
  for (const i of rows.keys()) {
    const mixed = structuredClone(rows)
    mixed[i].memberId = 'fixture_B1'
    assert.throws(() => summarizeHistory(id, 7, mixed), /INVALID_HISTORY/)
  }
})
