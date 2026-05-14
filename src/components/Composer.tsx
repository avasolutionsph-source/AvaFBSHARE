import { useEffect, useMemo, useState } from 'react'

type Props = {
  text: string
  onChange: (v: string) => void
  selectedCount: number
  onShare: () => void
}

type Mode = 'fbpost' | 'custom'

const MODE_KEY = 'auto-share:mode'
const FBPOST_URL_KEY = 'auto-share:fbpost-url'
const FBPOST_CAPTION_KEY = 'auto-share:fbpost-caption'

function isFbPostUrl(s: string): boolean {
  const trimmed = s.trim()
  return /^https?:\/\/(www\.|m\.|web\.)?facebook\.com\//i.test(trimmed) ||
    /^https?:\/\/fb\.watch\//i.test(trimmed) ||
    /^https?:\/\/fb\.me\//i.test(trimmed)
}

function buildFbPostText(url: string, caption: string): string {
  const u = url.trim()
  const c = caption.trim()
  if (!u) return c
  if (!c) return u
  return c + '\n\n' + u
}

export function Composer({ text, onChange, selectedCount, onShare }: Props) {
  const [mode, setMode] = useState<Mode>(
    () => (localStorage.getItem(MODE_KEY) as Mode) || 'fbpost',
  )
  const [fbUrl, setFbUrl] = useState<string>(() => localStorage.getItem(FBPOST_URL_KEY) ?? '')
  const [fbCaption, setFbCaption] = useState<string>(
    () => localStorage.getItem(FBPOST_CAPTION_KEY) ?? '',
  )

  useEffect(() => {
    localStorage.setItem(MODE_KEY, mode)
  }, [mode])

  useEffect(() => {
    localStorage.setItem(FBPOST_URL_KEY, fbUrl)
  }, [fbUrl])

  useEffect(() => {
    localStorage.setItem(FBPOST_CAPTION_KEY, fbCaption)
  }, [fbCaption])

  // When FB post mode fields change, push merged text up
  useEffect(() => {
    if (mode === 'fbpost') {
      onChange(buildFbPostText(fbUrl, fbCaption))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, fbUrl, fbCaption])

  const urlLooksValid = useMemo(() => !fbUrl.trim() || isFbPostUrl(fbUrl), [fbUrl])
  const canShare = text.trim().length > 0 && selectedCount > 0

  async function pasteFromClipboard() {
    try {
      const txt = await navigator.clipboard.readText()
      if (txt) setFbUrl(txt.trim())
    } catch {
      alert('Hindi ma-access ang clipboard. Manual paste na lang (Ctrl+V).')
    }
  }

  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-5 py-4">
        <h2 className="text-sm font-semibold text-slate-900">Post composer</h2>
        <p className="text-xs text-slate-500">
          Pumili kung anong i-share — existing FB post o custom text.
        </p>
      </div>

      <div className="flex border-b border-slate-200 px-5">
        <button
          onClick={() => setMode('fbpost')}
          className={
            'relative -mb-px border-b-2 px-4 py-3 text-sm font-medium transition ' +
            (mode === 'fbpost'
              ? 'border-brand-600 text-brand-700'
              : 'border-transparent text-slate-500 hover:text-slate-900')
          }
        >
          📎 Share FB post
        </button>
        <button
          onClick={() => setMode('custom')}
          className={
            'relative -mb-px border-b-2 px-4 py-3 text-sm font-medium transition ' +
            (mode === 'custom'
              ? 'border-brand-600 text-brand-700'
              : 'border-transparent text-slate-500 hover:text-slate-900')
          }
        >
          ✍️ Custom text
        </button>
      </div>

      {mode === 'fbpost' ? (
        <div className="flex flex-1 flex-col gap-4 p-5">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Step 1: FB post link
            </label>
            <div className="mt-2 flex gap-2">
              <input
                type="text"
                value={fbUrl}
                onChange={(e) => setFbUrl(e.target.value)}
                placeholder="https://www.facebook.com/NagaParochialSchool/posts/..."
                className={
                  'flex-1 rounded-lg border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 ' +
                  (urlLooksValid
                    ? 'border-slate-300 focus:border-brand-500 focus:ring-brand-100'
                    : 'border-red-300 focus:border-red-500 focus:ring-red-100')
                }
              />
              <button
                onClick={pasteFromClipboard}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:border-brand-400 hover:text-brand-700"
              >
                📋 Paste
              </button>
            </div>
            {!urlLooksValid && (
              <p className="mt-1 text-xs text-red-600">
                Hindi mukhang FB post URL — dapat magsisimula sa facebook.com/
              </p>
            )}
            <details className="mt-2 text-xs text-slate-500">
              <summary className="cursor-pointer hover:text-slate-700">
                Paano kunin ang link ng FB post?
              </summary>
              <ol className="ml-4 mt-2 list-decimal space-y-1 text-xs">
                <li>Punta sa FB post na gusto mong i-share</li>
                <li>
                  Click yung <strong>3-dot menu (⋯)</strong> sa kanang taas ng post,
                  o right-click yung timestamp
                </li>
                <li>
                  Pindutin <strong>&quot;Copy link&quot;</strong>
                </li>
                <li>Bumalik dito at pindutin yung <strong>Paste</strong> button</li>
              </ol>
            </details>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Step 2: Caption (optional)
            </label>
            <textarea
              value={fbCaption}
              onChange={(e) => setFbCaption(e.target.value)}
              placeholder="e.g. FREE TUITION FEE for Senior High! Open enrollment na — visit www.nps.edu.ph 📚"
              className="mt-2 h-32 w-full resize-none rounded-lg border border-slate-300 bg-white p-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
          </div>

          <div className="flex-1 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Preview — ito ang i-paste sa bawat group
            </div>
            {text.trim() ? (
              <pre className="whitespace-pre-wrap break-words font-sans text-sm text-slate-800">
                {text}
              </pre>
            ) : (
              <p className="text-sm italic text-slate-400">
                Walang laman pa — i-paste yung FB post link sa taas.
              </p>
            )}
            {fbUrl && isFbPostUrl(fbUrl) && (
              <p className="mt-3 border-t border-slate-200 pt-3 text-xs text-slate-500">
                💡 Pag pinaste sa FB group, automatic na magkakaroon ng preview
                card kasama ang image, title, at description ng post.
              </p>
            )}
          </div>

          <div className="flex items-center justify-between">
            <div className="text-xs text-slate-500">
              {selectedCount} group{selectedCount === 1 ? '' : 's'} selected
            </div>
            <button
              onClick={onShare}
              disabled={!canShare}
              className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Share to {selectedCount || ''} group{selectedCount === 1 ? '' : 's'}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col p-5">
          <textarea
            value={text}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Anong gusto mong i-share?&#10;&#10;Tip: pwede ka maglagay ng links, hashtags, at emojis. Yung text na ito ay iko-copy sa clipboard mo pagpindot ng Share — ipa-paste mo na lang sa bawat FB group composer."
            className="flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-100"
          />

          <div className="mt-4 flex items-center justify-between">
            <div className="text-xs text-slate-500">
              {text.length} chars · {selectedCount} group{selectedCount === 1 ? '' : 's'} selected
            </div>
            <button
              onClick={onShare}
              disabled={!canShare}
              className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Share to {selectedCount || ''} group{selectedCount === 1 ? '' : 's'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
