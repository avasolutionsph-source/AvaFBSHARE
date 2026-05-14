import { useEffect, useState } from 'react'
import { openInNewTab } from '../lib/share'

type Props = {
  onClose: () => void
}

const RECENT_KEY = 'auto-share:find-recent'
const MAX_RECENT = 8

function loadRecent(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((x) => typeof x === 'string').slice(0, MAX_RECENT)
  } catch {
    return []
  }
}

function saveRecent(list: string[]) {
  localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, MAX_RECENT)))
}

const SUGGESTED = [
  'Naga City',
  'Buy and Sell',
  'Negosyo',
  'Online Selling',
  'Real Estate',
  'Mobile Legends',
  'Coffee Shop',
  'Bicol',
]

function fbSearchUrl(keyword: string): string {
  return 'https://www.facebook.com/search/groups/?q=' + encodeURIComponent(keyword.trim())
}

export function FindGroupsDialog({ onClose }: Props) {
  const [keyword, setKeyword] = useState('')
  const [recent, setRecent] = useState<string[]>(() => loadRecent())

  useEffect(() => {
    saveRecent(recent)
  }, [recent])

  function search(kw: string) {
    const trimmed = kw.trim()
    if (!trimmed) return
    openInNewTab(fbSearchUrl(trimmed))
    setRecent((prev) => {
      const filtered = prev.filter((x) => x.toLowerCase() !== trimmed.toLowerCase())
      return [trimmed, ...filtered].slice(0, MAX_RECENT)
    })
  }

  function searchAll() {
    if (recent.length === 0) return
    if (!confirm(`Magbubukas ng ${recent.length} tabs — sigurado ka?`)) return
    recent.forEach((kw, i) => {
      setTimeout(() => openInNewTab(fbSearchUrl(kw)), i * 250)
    })
  }

  function removeRecent(kw: string) {
    setRecent((prev) => prev.filter((x) => x !== kw))
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Find new FB groups</h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Hanapin ang relevant groups by keyword, tapos manually mong i-join.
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
          <div>
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Keyword
            </label>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                search(keyword)
                setKeyword('')
              }}
              className="mt-2 flex gap-2"
            >
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="e.g. naga, buy sell, negosyo, real estate"
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                autoFocus
              />
              <button
                type="submit"
                disabled={!keyword.trim()}
                className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                🔍 Search on FB
              </button>
            </form>
          </div>

          <div className="mt-5">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Suggested keywords
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {SUGGESTED.map((kw) => (
                <button
                  key={kw}
                  onClick={() => search(kw)}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-brand-400 hover:bg-brand-50 hover:text-brand-700"
                >
                  {kw}
                </button>
              ))}
            </div>
          </div>

          {recent.length > 0 && (
            <div className="mt-6">
              <div className="flex items-center justify-between">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Recent searches
                </div>
                <button
                  onClick={searchAll}
                  className="text-xs font-medium text-brand-600 hover:text-brand-700"
                >
                  Open all {recent.length} tabs →
                </button>
              </div>
              <ul className="mt-2 space-y-1">
                {recent.map((kw) => (
                  <li
                    key={kw}
                    className="group flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-slate-50"
                  >
                    <span className="flex-1 truncate text-sm text-slate-700">{kw}</span>
                    <button
                      onClick={() => search(kw)}
                      className="rounded-lg px-2 py-1 text-xs font-medium text-brand-600 hover:bg-brand-50"
                    >
                      Re-search
                    </button>
                    <button
                      onClick={() => removeRecent(kw)}
                      className="rounded p-1 text-xs text-slate-400 opacity-0 transition hover:bg-slate-200 hover:text-slate-900 group-hover:opacity-100"
                      title="Remove"
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
            <p className="font-semibold">⚠ Manual ang join — ito ang ban-safe na paraan</p>
            <ol className="mt-2 ml-4 list-decimal space-y-1">
              <li>Pindutin ang Search button → bubukas ang FB search sa bagong tab</li>
              <li>Browse mo yung mga groups na lumabas</li>
              <li>
                Para sa bawat group na gusto mong sumali: click <strong>&quot;Join&quot;</strong>{' '}
                button sa right side ng card
              </li>
              <li>
                <strong>Mag-pause ng 5-10 seconds kada join</strong> — kapag mabilis-bilis ka,
                hu-hold ang FB na bot ka
              </li>
              <li>
                Para tracking, target ka ng <strong>~10-15 joins per day max</strong> — para hindi
                magduda ang FB. Mga ilang araw mong i-build ang collection mo.
              </li>
            </ol>
          </div>

          <div className="mt-3 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-xs text-brand-900">
            <p className="font-semibold">💡 After joining new groups</p>
            <p className="mt-1">
              Pagkatapos mong sumali sa mga bagong groups, balik sa Auto Share at click ang{' '}
              <strong>⤓ Import</strong> button. Patakbuhin ulit ang import script sa{' '}
              <a
                href="https://www.facebook.com/groups/joins"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-brand-700"
              >
                facebook.com/groups/joins
              </a>{' '}
              — automatic na madadagdag ang mga bagong groups sa listahan mo (dineduplicate, no
              repeats).
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-4">
          <p className="text-xs text-slate-500">
            🔒 Walang auto-join. Hindi nakikipag-usap sa FB ang app na ito.
          </p>
          <button
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
