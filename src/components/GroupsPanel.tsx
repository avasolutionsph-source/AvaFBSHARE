import { useMemo, useState } from 'react'
import type { Group } from '../types'
import { newId } from '../lib/storage'
import { normalizeFbGroupUrl } from '../lib/share'

type Props = {
  groups: Group[]
  selectedIds: Set<string>
  onToggle: (id: string) => void
  onSelectMany: (ids: string[]) => void
  onClearMany: (ids: string[]) => void
  onAdd: (g: Group) => void
  onUpdate: (g: Group) => void
  onDelete: (id: string) => void
  onResetShared: (id: string) => void
  onImportClick: () => void
  onFindClick: () => void
}

function formatAgo(ts: number): string {
  const diff = Date.now() - ts
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  if (d < 30) return `${d}d ago`
  return new Date(ts).toLocaleDateString()
}

export function GroupsPanel({
  groups,
  selectedIds,
  onToggle,
  onSelectMany,
  onClearMany,
  onAdd,
  onUpdate,
  onDelete,
  onResetShared,
  onImportClick,
  onFindClick,
}: Props) {
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [url, setUrl] = useState('')
  const [filter, setFilter] = useState('')
  const [hideDone, setHideDone] = useState(false)
  const [recentOnly, setRecentOnly] = useState(false)

  function resetForm() {
    setName('')
    setUrl('')
    setEditingId(null)
    setShowForm(false)
  }

  function startEdit(g: Group) {
    setEditingId(g.id)
    setName(g.name)
    setUrl(g.url)
    setShowForm(true)
  }

  function submit() {
    const trimmedName = name.trim()
    const finalUrl = normalizeFbGroupUrl(url)
    if (!trimmedName || !finalUrl) return

    if (editingId) {
      const existing = groups.find((g) => g.id === editingId)
      if (existing) {
        onUpdate({ ...existing, name: trimmedName, url: finalUrl })
      }
    } else {
      onAdd({
        id: newId(),
        name: trimmedName,
        url: finalUrl,
        createdAt: Date.now(),
      })
    }
    resetForm()
  }

  const filteredGroups = useMemo(() => {
    const q = filter.trim().toLowerCase()
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
    return groups.filter((g) => {
      if (q && !g.name.toLowerCase().includes(q)) return false
      if (hideDone && g.lastSharedAt) return false
      if (recentOnly && g.createdAt < sevenDaysAgo) return false
      return true
    })
  }, [groups, filter, hideDone, recentOnly])

  const recentCount = useMemo(() => {
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
    return groups.filter((g) => g.createdAt >= sevenDaysAgo).length
  }, [groups])

  const notDoneCount = useMemo(
    () => groups.filter((g) => !g.lastSharedAt).length,
    [groups],
  )

  const filteredIds = useMemo(() => filteredGroups.map((g) => g.id), [filteredGroups])
  const allFilteredSelected =
    filteredGroups.length > 0 && filteredGroups.every((g) => selectedIds.has(g.id))
  const filteredSelectedCount = filteredGroups.filter((g) => selectedIds.has(g.id)).length
  const doneCount = useMemo(() => groups.filter((g) => g.lastSharedAt).length, [groups])

  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">FB Groups</h2>
          <p className="text-xs text-slate-500">
            {groups.length} saved
            {doneCount > 0 && (
              <>
                {' '}
                · <span className="text-emerald-600">{doneCount} done</span>
              </>
            )}{' '}
            · {selectedIds.size} selected
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onFindClick}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-brand-400 hover:text-brand-700"
          >
            🔎 Find
          </button>
          <button
            onClick={onImportClick}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-brand-400 hover:text-brand-700"
          >
            ⤓ Import
          </button>
          <button
            onClick={() => {
              resetForm()
              setShowForm(true)
            }}
            className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-700"
          >
            + Add
          </button>
        </div>
      </div>

      {groups.length > 0 && (
        <div className="border-b border-slate-100 px-5 py-2">
          <div className="relative">
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="🔍 Filter by keyword (e.g. naga, buy sell, ML)"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 pr-7 text-xs focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
            {filter && (
              <button
                onClick={() => setFilter('')}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-900"
                title="Clear filter"
              >
                ✕
              </button>
            )}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <button
              onClick={() => setHideDone((v) => !v)}
              className={
                'rounded-full px-2.5 py-1 text-[11px] font-medium transition ' +
                (hideDone
                  ? 'bg-emerald-100 text-emerald-700 ring-1 ring-emerald-300'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200')
              }
              title="Itago ang mga na-share na — para hindi ma-share ulit"
            >
              {hideDone ? '✓ ' : ''}Hide done {notDoneCount > 0 && `(${notDoneCount})`}
            </button>
            <button
              onClick={() => setRecentOnly((v) => !v)}
              className={
                'rounded-full px-2.5 py-1 text-[11px] font-medium transition ' +
                (recentOnly
                  ? 'bg-brand-100 text-brand-700 ring-1 ring-brand-300'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200')
              }
              title="Show only groups added in last 7 days"
            >
              {recentOnly ? '✓ ' : ''}New (7d) {recentCount > 0 && `(${recentCount})`}
            </button>
            {(hideDone || recentOnly || filter) && (
              <button
                onClick={() => {
                  setHideDone(false)
                  setRecentOnly(false)
                  setFilter('')
                }}
                className="rounded-full px-2.5 py-1 text-[11px] font-medium text-slate-500 hover:bg-slate-200 hover:text-slate-900"
              >
                ✕ Clear filters
              </button>
            )}
          </div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <button
              onClick={() =>
                allFilteredSelected ? onClearMany(filteredIds) : onSelectMany(filteredIds)
              }
              disabled={filteredGroups.length === 0}
              className="font-medium text-brand-600 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {(() => {
                const hasFilter = filter || hideDone || recentOnly
                if (allFilteredSelected) {
                  return hasFilter
                    ? `Clear ${filteredGroups.length} filtered`
                    : 'Clear all'
                }
                return hasFilter
                  ? `Select ${filteredGroups.length} filtered`
                  : 'Select all'
              })()}
            </button>
            <span className="text-slate-500">
              {filter || hideDone || recentOnly ? (
                <>
                  {filteredGroups.length} of {groups.length} match
                  {filteredSelectedCount > 0 && (
                    <> · {filteredSelectedCount} selected</>
                  )}
                </>
              ) : (
                <>{selectedIds.size} selected</>
              )}
            </span>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-2 py-2">
        {groups.length === 0 && !showForm && (
          <div className="flex h-full flex-col items-center justify-center px-5 py-10 text-center">
            <div className="mb-3 text-3xl">📋</div>
            <p className="text-sm font-medium text-slate-700">Wala pang groups</p>
            <p className="mt-1 text-xs text-slate-500">
              Pindutin ang &quot;+ Add group&quot; para mag-add ng FB group URL.
            </p>
          </div>
        )}

        {groups.length > 0 && filteredGroups.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center px-5 py-10 text-center">
            <div className="mb-2 text-2xl">🔍</div>
            <p className="text-sm font-medium text-slate-700">
              Walang nahanap na groups
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {filter && <>Keyword: &quot;{filter}&quot;. </>}
              {hideDone && <>Hide done is on. </>}
              {recentOnly && <>Recent only is on. </>}
              Try mo i-adjust ang filters.
            </p>
          </div>
        )}

        <ul className="space-y-1">
          {filteredGroups.map((g) => {
            const checked = selectedIds.has(g.id)
            const isDone = !!g.lastSharedAt
            return (
              <li
                key={g.id}
                className={
                  'group flex items-center gap-3 rounded-lg px-3 py-2 transition ' +
                  (checked ? 'bg-brand-50' : 'hover:bg-slate-50')
                }
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggle(g.id)}
                  className="h-4 w-4 cursor-pointer rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={
                        'truncate text-sm font-medium ' +
                        (isDone ? 'text-slate-500 line-through' : 'text-slate-900')
                      }
                    >
                      {g.name}
                    </span>
                  </div>
                  <div className="truncate text-xs text-slate-500">{g.url}</div>
                </div>
                {isDone && (
                  <span
                    className="inline-flex flex-none items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700"
                    title={`Shared ${formatAgo(g.lastSharedAt!)}`}
                  >
                    ✓ Done · {formatAgo(g.lastSharedAt!)}
                  </span>
                )}
                <div className="flex items-center gap-1 opacity-0 transition group-hover:opacity-100">
                  {isDone && (
                    <button
                      onClick={() => onResetShared(g.id)}
                      className="rounded p-1 text-xs text-slate-500 hover:bg-amber-100 hover:text-amber-700"
                      title="Reset done status — para pwede ulit i-share"
                    >
                      ↺
                    </button>
                  )}
                  <button
                    onClick={() => startEdit(g)}
                    className="rounded p-1 text-xs text-slate-500 hover:bg-slate-200 hover:text-slate-900"
                    title="Edit"
                  >
                    ✎
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Delete "${g.name}"?`)) onDelete(g.id)
                    }}
                    className="rounded p-1 text-xs text-slate-500 hover:bg-red-100 hover:text-red-600"
                    title="Delete"
                  >
                    ✕
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      </div>

      {showForm && (
        <div className="border-t border-slate-200 bg-slate-50 px-5 py-4">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
            {editingId ? 'Edit group' : 'New group'}
          </h3>
          <div className="space-y-2">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Group name (e.g. Buy & Sell Cebu)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
              autoFocus
            />
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.facebook.com/groups/..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={resetForm}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={submit}
                disabled={!name.trim() || !url.trim()}
                className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {editingId ? 'Save' : 'Add'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
