import type { Row } from '../../../../../../shared/sidebar-list/row-types'

// Reorder whole sibling sections before host projection, leaving workspace pins and folder rows in place.
export function orderPinnedProjects(rows: Row[], pins: ReadonlySet<string>): Row[] {
  if (!pins.size) {
    return rows
  }
  let cursor = 0
  function siblings(depth: number): Row[] {
    const prefix: Row[] = []
    const pinned: Row[][] = []
    const others: Row[][] = []
    while (cursor < rows.length) {
      const row = rows[cursor]
      if (row.type !== 'header' || row.icon.kind !== 'project') {
        prefix.push(row)
        cursor++
        continue
      }
      const level = row.projectGroupDepth ?? 0
      if (level < depth) {
        break
      }
      cursor++
      const section = [row, ...siblings(level + 1)]
      const target = pins.has(row.key) ? pinned : others
      target.push(section)
    }
    return prefix.concat(pinned.flat(), others.flat())
  }
  return siblings(0)
}
