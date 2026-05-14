import { useEffect, useMemo, useRef, useState } from 'react'
import type { Group } from '../types'
import { newId } from '../lib/storage'
import { fbGroupKey } from '../lib/share'
import { BOOKMARKLET_URL, CONSOLE_SCRIPT } from '../lib/bookmarklet'

type Props = {
  existing: Group[]
  onClose: () => void
  onImport: (newGroups: Group[]) => void
}

type Parsed =
  | { ok: true; groups: { name: string; url: string }[] }
  | { ok: false; error: string }

function parseInput(raw: string): Parsed {
  const text = raw.trim()
  if (!text) return { ok: false, error: 'Walang laman.' }
  try {
    const data = JSON.parse(text)
    if (!Array.isArray(data)) return { ok: false, error: 'Expected a JSON array.' }
    const groups: { name: string; url: string }[] = []
    for (const item of data) {
      if (!item || typeof item !== 'object') continue
      const name = String(item.name ?? '').trim()
      const url = String(item.url ?? '').trim()
      if (!name || !url) continue
      if (!/^https?:\/\//i.test(url)) continue
      groups.push({ name, url })
    }
    if (groups.length === 0)
      return { ok: false, error: 'No valid groups found in JSON.' }
    return { ok: true, groups }
  } catch (e) {
    return { ok: false, error: 'Invalid JSON: ' + (e as Error).message }
  }
}

export function ImportDialog({ existing, onClose, onImport }: Props) {
  const [raw, setRaw] = useState('')
  const [scriptCopied, setScriptCopied] = useState(false)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [bookmarkletCopied, setBookmarkletCopied] = useState(false)
  const linkRef = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    if (linkRef.current) linkRef.current.setAttribute('href', BOOKMARKLET_URL)
  }, [showAdvanced])

  const parsed = useMemo(() => (raw ? parseInput(raw) : null), [raw])

  const existingKeys = useMemo(
    () => new Set(existing.map((g) => fbGroupKey(g.url))),
    [existing],
  )

  const stats = useMemo(() => {
    if (!parsed || !parsed.ok) return { fresh: 0, duplicates: 0, withinBatch: 0 }
    const seenInBatch = new Set<string>()
    let duplicates = 0
    let withinBatch = 0
    let fresh = 0
    for (const g of parsed.groups) {
      const key = fbGroupKey(g.url)
      if (!key) continue
      if (existingKeys.has(key)) {
        duplicates++
      } else if (seenInBatch.has(key)) {
        withinBatch++
      } else {
        seenInBatch.add(key)
        fresh++
      }
    }
    return { fresh, duplicates, withinBatch }
  }, [parsed, existingKeys])

  function doImport() {
    if (!parsed || !parsed.ok) return
    const seenNow = new Set<string>()
    const toAdd: Group[] = []
    for (const g of parsed.groups) {
      const key = fbGroupKey(g.url)
      if (!key) continue
      if (existingKeys.has(key) || seenNow.has(key)) continue
      seenNow.add(key)
      toAdd.push({
        id: newId(),
        name: g.name,
        url: g.url,
        createdAt: Date.now(),
      })
    }
    onImport(toAdd)
    onClose()
  }

  async function copyScript() {
    try {
      await navigator.clipboard.writeText(CONSOLE_SCRIPT)
      setScriptCopied(true)
      setTimeout(() => setScriptCopied(false), 2500)
    } catch {
      /* ignore */
    }
  }

  async function copyBookmarklet() {
    try {
      await navigator.clipboard.writeText(BOOKMARKLET_URL)
      setBookmarkletCopied(true)
      setTimeout(() => setBookmarkletCopied(false), 2000)
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Bulk import FB groups</h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Kunin lahat ng groups mo sa isang click — no manual entry.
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

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <ol className="space-y-5 text-sm">
            <li className="flex gap-4">
              <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
                1
              </span>
              <div className="flex-1">
                <p className="font-medium text-slate-900">I-copy ang script</p>
                <p className="mt-1 text-xs text-slate-500">
                  Pindutin yung button sa baba — ko-kopyahin sa clipboard mo yung script
                  na hahanap ng lahat ng groups mo.
                </p>
                <button
                  onClick={copyScript}
                  className={
                    'mt-3 inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ' +
                    (scriptCopied
                      ? 'bg-emerald-600 text-white'
                      : 'bg-brand-600 text-white hover:bg-brand-700')
                  }
                >
                  {scriptCopied ? '✓ Copied to clipboard!' : '📋 Copy script'}
                </button>
              </div>
            </li>

            <li className="flex gap-4">
              <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
                2
              </span>
              <div className="flex-1">
                <p className="font-medium text-slate-900">
                  Punta sa{' '}
                  <a
                    href="https://www.facebook.com/groups/joins"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-600 underline hover:text-brand-700"
                  >
                    facebook.com/groups/joins
                  </a>{' '}
                  sa bagong tab
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Dapat naka-login ka muna sa FB account mo.
                </p>
              </div>
            </li>

            <li className="flex gap-4">
              <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
                3
              </span>
              <div className="flex-1">
                <p className="font-medium text-slate-900">
                  Pindutin{' '}
                  <kbd className="rounded border border-slate-300 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px]">F12</kbd>{' '}
                  para buksan ang DevTools
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Sa Edge/Chrome: <kbd className="rounded border border-slate-300 bg-slate-50 px-1 text-[10px]">F12</kbd> o{' '}
                  <kbd className="rounded border border-slate-300 bg-slate-50 px-1 text-[10px]">Ctrl</kbd>+
                  <kbd className="rounded border border-slate-300 bg-slate-50 px-1 text-[10px]">Shift</kbd>+
                  <kbd className="rounded border border-slate-300 bg-slate-50 px-1 text-[10px]">I</kbd>. Bubukas
                  yung developer panel sa baba o sa gilid ng browser.
                </p>
              </div>
            </li>

            <li className="flex gap-4">
              <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
                4
              </span>
              <div className="flex-1">
                <p className="font-medium text-slate-900">
                  Click ang <strong>Console</strong> tab → paste → Enter
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Sa Console tab, pindutin sa loob ng input area at i-paste yung script
                  (<kbd className="rounded border border-slate-300 bg-slate-50 px-1 text-[10px]">Ctrl</kbd>+
                  <kbd className="rounded border border-slate-300 bg-slate-50 px-1 text-[10px]">V</kbd>), tapos
                  pindutin{' '}
                  <kbd className="rounded border border-slate-300 bg-slate-50 px-1 text-[10px]">Enter</kbd>.
                </p>
                <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                  <strong>Kung may warning:</strong> "Don&apos;t paste code…" — type{' '}
                  <code className="rounded bg-white px-1 py-0.5 font-mono">allow pasting</code> sa
                  console, Enter, tapos paste ulit ang script.
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Mag-a-auto-scroll yung page para ma-load lahat ng groups, tapos
                  awtomatikong iko-copy ang resulta sa clipboard mo. Maghintay ka lang ng{' '}
                  ~30–60 seconds.
                </p>
              </div>
            </li>

            <li className="flex gap-4">
              <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
                5
              </span>
              <div className="flex-1">
                <p className="font-medium text-slate-900">Balik dito → paste sa kahon</p>
                <textarea
                  value={raw}
                  onChange={(e) => setRaw(e.target.value)}
                  placeholder='Magpa-paste dito yung JSON na automatic na-copy sa clipboard mo galing console...'
                  className="mt-2 h-40 w-full resize-none rounded-lg border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
                {parsed && (
                  <div className="mt-2 space-y-1 text-xs">
                    {parsed.ok ? (
                      <>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-medium text-emerald-700">
                            {stats.fresh} new
                          </span>
                          {stats.duplicates > 0 && (
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">
                              {stats.duplicates} already in list (skipped)
                            </span>
                          )}
                          {stats.withinBatch > 0 && (
                            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-700">
                              {stats.withinBatch} duplicate within import (skipped)
                            </span>
                          )}
                        </div>
                        {stats.fresh === 0 && stats.duplicates > 0 && (
                          <p className="text-slate-500">
                            ✓ Lahat ay nasa list mo na — walang bago na maa-add.
                          </p>
                        )}
                      </>
                    ) : (
                      <span className="text-red-600">⚠ {parsed.error}</span>
                    )}
                  </div>
                )}
              </div>
            </li>
          </ol>

          <div className="mt-6 border-t border-slate-100 pt-4">
            <button
              onClick={() => setShowAdvanced((v) => !v)}
              className="text-xs font-medium text-slate-500 hover:text-slate-900"
            >
              {showAdvanced ? '▾' : '▸'} Advanced: bookmarklet method
            </button>
            {showAdvanced && (
              <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
                <p>
                  Kung may bookmarks bar ka (pindutin{' '}
                  <kbd className="rounded border border-slate-300 bg-white px-1 text-[10px]">Ctrl</kbd>+
                  <kbd className="rounded border border-slate-300 bg-white px-1 text-[10px]">Shift</kbd>+
                  <kbd className="rounded border border-slate-300 bg-white px-1 text-[10px]">B</kbd>{' '}
                  para i-toggle), i-drag yung button na ito doon — tapos click sa
                  Facebook groups page.
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <a
                    ref={linkRef}
                    onClick={(e) => {
                      e.preventDefault()
                      alert(
                        'I-drag (hindi i-click) ang button na ito sa bookmarks bar mo.',
                      )
                    }}
                    className="inline-flex cursor-grab items-center gap-2 rounded-lg border-2 border-dashed border-brand-400 bg-white px-3 py-1.5 text-xs font-semibold text-brand-700 active:cursor-grabbing"
                    draggable
                  >
                    📌 Auto Share — Export Groups
                  </a>
                  <button
                    onClick={copyBookmarklet}
                    className="rounded-lg px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200"
                  >
                    {bookmarkletCopied ? '✓ Copied' : 'Copy URL'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-4">
          <p className="text-xs text-slate-500">
            🔒 Read-only sa DOM lang. Walang FB action na ina-automate.
          </p>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              onClick={doImport}
              disabled={!parsed || !parsed.ok || stats.fresh === 0}
              className="rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Import {stats.fresh > 0 ? stats.fresh : ''} group{stats.fresh === 1 ? '' : 's'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
