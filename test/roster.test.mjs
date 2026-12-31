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
