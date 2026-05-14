import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Group, ShareItem } from '../types'
import { copyToClipboard, openInNewTab } from '../lib/share'

type Props = {
  text: string
  groups: Group[]
  onMarkShared: (id: string) => void
  onClose: () => void
}

export function ShareQueue({ text, groups, onMarkShared, onClose }: Props) {
  const [items, setItems] = useState<ShareItem[]>(() =>
    groups.map((g) => ({ group: g, status: 'pending' as const })),
  )
  const [copied, setCopied] = useState(false)
  const [showAll, setShowAll] = useState(false)

  useEffect(() => {
    copyToClipboard(text).then((ok) => setCopied(ok))
  }, [text])

  const total = items.length
  const done = items.filter((i) => i.status === 'done' || i.status === 'skipped').length
  const allDone = done === total

  const current = useMemo(
    () => items.find((i) => i.status === 'opened') ?? items.find((i) => i.status === 'pending') ?? null,
    [items],
  )

  const upNext = useMemo(() => {
    if (!current) return [] as ShareItem[]
    return items
      .filter((i) => i.status === 'pending' && i.group.id !== current.group.id)
      .slice(0, 4)
  }, [items, current])

  const update = useCallback((id: string, status: ShareItem['status']) => {
    setItems((prev) => prev.map((it) => (it.group.id === id ? { ...it, status } : it)))
  }, [])

  const openCurrent = useCallback(() => {
    if (!current) return
    openInNewTab(current.group.url)
    update(current.group.id, 'opened')
  }, [current, update])

  const doneAndNext = useCallback(() => {
    if (!current) return
    const currentId = current.group.id
    onMarkShared(currentId)
    setItems((prev) => {
      const updated = prev.map((it) =>
        it.group.id === currentId ? { ...it, status: 'done' as const } : it,
      )
      const next = updated.find((i) => i.status === 'pending')
      if (next) {
        openInNewTab(next.group.url)
        return updated.map((it) =>
          it.group.id === next.group.id ? { ...it, status: 'opened' as const } : it,
        )
      }
      return updated
    })
  }, [current, onMarkShared])

  const skipCurrent = useCallback(() => {
    if (!current) return
    const currentId = current.group.id
    setItems((prev) => prev.map((it) => (it.group.id === currentId ? { ...it, status: 'skipped' } : it)))
  }, [current])

  // Keyboard: Space advances (open or done+next), S skips
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return
      if (e.code === 'Space') {
        e.preventDefault()
        if (!current) return
        if (current.status === 'pending') openCurrent()
        else if (current.status === 'opened') doneAndNext()
      } else if ((e.code === 'KeyS' || e.code === 'KeyN') && current?.status === 'pending') {
        e.preventDefault()
        skipCurrent()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [current, openCurrent, doneAndNext, skipCurrent])

  const progressPct = Math.round((done / total) * 100) || 0

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Share queue</h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {copied ? (
                <>✓ Post text copied. Paste sa bawat FB group composer.</>
              ) : (
                <>Copying text to clipboard…</>
              )}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="border-b border-slate-100 px-6 py-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-700">
              {done} of {total} done
            </span>
            <span className="text-slate-500">{progressPct}%</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full bg-brand-500 transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {allDone ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="text-5xl">🎉</div>
              <h3 className="mt-3 text-lg font-semibold text-slate-900">All done!</h3>
              <p className="mt-1 text-sm text-slate-500">
                Nai-share na sa lahat ng {total} groups na pinili mo.
              </p>
            </div>
          ) : current ? (
            <>
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Currently sharing
              </div>
              <div className="mt-2 rounded-2xl border-2 border-brand-200 bg-brand-50/50 p-5">
                <div className="text-lg font-semibold text-slate-900">{current.group.name}</div>
                <a
                  href={current.group.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 block truncate text-xs text-brand-600 underline hover:text-brand-700"
                >
                  {current.group.url}
                </a>

                {current.status === 'pending' ? (
                  <div className="mt-5 flex flex-col gap-3">
                    <div className="flex gap-2">
                      <button
                        onClick={openCurrent}
                        className="flex-1 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
                      >
                        Open group in new tab
                      </button>
                      <button
                        onClick={async () => {
                          await copyToClipboard(current.group.url)
                          update(current.group.id, 'opened')
                        }}
                        className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-700 hover:border-brand-400 hover:text-brand-700"
                        title="Copy URL — paste sa address bar ng existing FB window mo"
                      >
                        📋 Copy URL
                      </button>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600">
                      <strong>Quick path:</strong> Open → switch tab → click composer → press{' '}
                      <kbd className="rounded border border-slate-300 bg-white px-1 font-mono text-[10px]">Ctrl</kbd>+
                      <kbd className="rounded border border-slate-300 bg-white px-1 font-mono text-[10px]">V</kbd>{' '}
                      → Post → bumalik dito.
                      <br />
                      <strong>Split-screen path:</strong> Copy URL → paste sa address bar ng persistent FB window
                      → tapos click <strong>&quot;Re-copy text&quot;</strong> sa baba ng dialog para makuha ulit yung post text.
                    </p>
                    <button
                      onClick={skipCurrent}
                      className="self-start text-xs font-medium text-slate-500 hover:text-slate-900"
                    >
                      Skip this group
                    </button>
                  </div>
                ) : (
                  <div className="mt-5 flex flex-col gap-3">
                    <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                      ⏳ <strong>Tab opened.</strong> Paste yung text doon at i-click yung Post button.
                      Pagbalik mo dito, pindutin yung button sa baba (or press{' '}
                      <kbd className="rounded border border-amber-300 bg-white px-1 font-mono text-[10px]">Space</kbd>
                      ).
                    </div>
                    <button
                      onClick={doneAndNext}
                      className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
                    >
                      ✓ Done — open next group →
                    </button>
                    <div className="flex items-center gap-3 text-xs">
                      <button
                        onClick={() => openInNewTab(current.group.url)}
                        className="font-medium text-slate-500 hover:text-slate-900"
                      >
                        ↻ Reopen tab
                      </button>
                      <button
                        onClick={() => update(current.group.id, 'pending')}
                        className="font-medium text-slate-500 hover:text-slate-900"
                      >
                        Undo open
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {upNext.length > 0 && (
                <div className="mt-6">
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Up next
                  </div>
                  <ul className="mt-2 space-y-1">
                    {upNext.map((it) => (
                      <li
                        key={it.group.id}
                        className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-slate-600"
                      >
                        <span className="text-slate-300">○</span>
                        <span className="truncate">{it.group.name}</span>
                      </li>
                    ))}
                    {items.filter((i) => i.status === 'pending').length > upNext.length + 1 && (
                      <li className="px-3 py-1 text-xs text-slate-400">
                        + {items.filter((i) => i.status === 'pending').length - upNext.length - 1} more
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </>
          ) : null}

          {showAll && (
            <div className="mt-6 border-t border-slate-100 pt-4">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                All groups
              </div>
              <ul className="mt-2 space-y-1">
                {items.map((it) => (
                  <li
                    key={it.group.id}
                    className="flex items-center gap-3 rounded-lg px-3 py-1.5 text-xs"
                  >
                    <span className="w-5">
                      {it.status === 'done'
                        ? '✅'
                        : it.status === 'skipped'
                          ? '➖'
                          : it.status === 'opened'
                            ? '⏳'
                            : '○'}
                    </span>
                    <span className="flex-1 truncate text-slate-700">{it.group.name}</span>
                    {it.status === 'done' && (
                      <button
                        onClick={() => update(it.group.id, 'pending')}
                        className="text-slate-400 hover:text-slate-900"
                      >
                        Undo
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-3">
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <button
              onClick={() => copyToClipboard(text).then((ok) => setCopied(ok))}
              className="font-medium text-brand-600 hover:text-brand-700"
            >
              ↻ Re-copy text
            </button>
            <span>·</span>
            <button
              onClick={() => setShowAll((v) => !v)}
              className="font-medium hover:text-slate-900"
            >
              {showAll ? 'Hide list' : 'Show all'}
            </button>
            <span>·</span>
            <span>
              <kbd className="rounded border border-slate-300 bg-white px-1 font-mono text-[10px]">Space</kbd>
              {' '}= next
            </span>
          </div>
          <button
            onClick={onClose}
            className={
              'rounded-lg px-4 py-1.5 text-sm font-semibold ' +
              (allDone
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200')
            }
          >
            {allDone ? 'Done 🎉' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  )
}
