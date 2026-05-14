import { useState } from 'react'

type Props = {
  onClose: () => void
}

type Section = {
  id: string
  icon: string
  title: string
  body: React.ReactNode
}

export function TutorialDialog({ onClose }: Props) {
  const [open, setOpen] = useState<string>('overview')

  const sections: Section[] = [
    {
      id: 'overview',
      icon: '👋',
      title: 'Ano ang Auto Share?',
      body: (
        <div className="space-y-3 text-sm leading-relaxed">
          <p>
            <strong>Auto Share</strong> ay desktop helper para sa multi-group FB sharing. Pinapadali
            niya ang pag-post ng same content sa maraming FB groups nang <strong>hindi
            nababan ang account mo</strong>.
          </p>
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <p className="font-semibold">⚠ Bakit hindi fully automatic?</p>
            <p className="mt-1">
              Pag pinindot natin yung &quot;Post&quot; button ng FB programmatically, agad
              mabu-block o ma-ban ang account. Walang safe na paraan para mag-bypass yan. So{' '}
              <strong>80% lang ng work</strong> ang ginagawa ng app — yung 20% (Ctrl+V at click Post){' '}
              ikaw pa rin.
            </p>
          </div>
          <p>Ang gagawin ng app:</p>
          <ul className="ml-5 list-disc space-y-1 text-xs text-slate-600">
            <li>Mag-import ng FB groups mo (bulk)</li>
            <li>Mag-manage ng draft post text</li>
            <li>Mag-copy ng post sa clipboard mo automatically</li>
            <li>Mag-buksan ng bawat group sa tab</li>
            <li>Mag-track kung alin na ang na-share (Done badge)</li>
          </ul>
          <p>Ang gagawin mo per group: <strong>Ctrl+V → click Post → balik</strong>.</p>
        </div>
      ),
    },
    {
      id: 'setup',
      icon: '⚙️',
      title: 'Step 1: I-import ang FB groups mo',
      body: (
        <div className="space-y-3 text-sm leading-relaxed">
          <p>
            Bago magsimula, kailangan i-load ang lahat ng FB groups mo sa Auto Share.
          </p>
          <ol className="ml-5 list-decimal space-y-2 text-xs">
            <li>
              Sa FB Groups panel sa kaliwa, click ang <strong>⤓ Import</strong> button
            </li>
            <li>
              Sa dialog, click <strong>📋 Copy script</strong>
            </li>
            <li>
              Mag-open ng bagong tab → punta sa{' '}
              <a
                href="https://www.facebook.com/groups/joins"
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-600 underline"
              >
                facebook.com/groups/joins
              </a>
            </li>
            <li>
              Pindutin{' '}
              <kbd className="rounded border border-slate-300 bg-slate-50 px-1 font-mono text-[10px]">F12</kbd>{' '}
              → click <strong>Console</strong> tab
            </li>
            <li>
              Click sa input area → paste (<kbd className="rounded border border-slate-300 bg-slate-50 px-1 font-mono text-[10px]">Ctrl+V</kbd>) → press{' '}
              <kbd className="rounded border border-slate-300 bg-slate-50 px-1 font-mono text-[10px]">Enter</kbd>
            </li>
            <li>
              Maghintay ~30-60 seconds — auto-scroll niya at ko-copy ang resulta sa clipboard mo
            </li>
            <li>
              Balik sa Auto Share dialog → paste sa textarea → click{' '}
              <strong>&quot;Import X groups&quot;</strong>
            </li>
          </ol>
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900">
            <p className="font-semibold">💡 Kung may &quot;Don&apos;t paste code...&quot; warning sa Console:</p>
            <p className="mt-1">
              Type <code className="rounded bg-white px-1">allow pasting</code>, press Enter, tapos paste ulit ang script.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'compose',
      icon: '✍️',
      title: 'Step 2: I-compose ang post mo',
      body: (
        <div className="space-y-3 text-sm leading-relaxed">
          <p>Sa right side may &quot;Post composer&quot; — may dalawang mode:</p>

          <div className="rounded-lg border border-slate-200 p-3">
            <h4 className="font-semibold">📎 Share FB post (recommended para sa mga existing FB posts)</h4>
            <ol className="mt-2 ml-5 list-decimal space-y-1 text-xs">
              <li>Sa FB, hanapin yung post na i-share</li>
              <li>
                Click ang <strong>3-dot menu (⋯)</strong> → <strong>Copy link</strong>. Kung admin
                ka ng page, click yung timestamp (e.g. &quot;5h&quot;) → copy URL from address bar
              </li>
              <li>Sa Auto Share, click <strong>📋 Paste</strong> button</li>
              <li>(Optional) Add caption sa Step 2 field</li>
              <li>Tingnan ang Preview sa baba — yan ang i-paste sa bawat group</li>
            </ol>
            <p className="mt-2 text-xs text-slate-600">
              💡 Pag pinaste sa FB group, automatic mag-load ng <strong>preview card</strong>{' '}
              kasama yung image, title, at description ng original post.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 p-3">
            <h4 className="font-semibold">✍️ Custom text</h4>
            <p className="mt-1 text-xs">
              I-type yung bagong post mo from scratch. Pwede may links, hashtags, at emojis.
              Auto-save sa local storage.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'select',
      icon: '☑️',
      title: 'Step 3: Pumili ng target groups',
      body: (
        <div className="space-y-3 text-sm leading-relaxed">
          <p>Sa FB Groups panel sa kaliwa:</p>
          <ul className="ml-5 list-disc space-y-2 text-xs">
            <li>
              <strong>🔍 Filter by keyword</strong> — type ng keyword (e.g. &quot;naga&quot;,
              &quot;buy sell&quot;) para ipakita lang ang matching groups
            </li>
            <li>
              <strong>Hide done</strong> pill — itago lahat ng na-share na (may ✓ Done badge)
            </li>
            <li>
              <strong>New (7d)</strong> pill — ipakita lang yung mga in-import sa last 7 days
            </li>
            <li>
              Pwede mong i-<strong>combine ang filters</strong> (e.g. &quot;naga&quot; + Hide done = lahat ng
              Naga groups na hindi pa na-share)
            </li>
            <li>
              Click <strong>&quot;Select X filtered&quot;</strong> para piliin lahat ng visible
              groups, or i-click yung mga individual checkboxes
            </li>
          </ul>
        </div>
      ),
    },
    {
      id: 'share',
      icon: '🚀',
      title: 'Step 4: Mag-share na!',
      body: (
        <div className="space-y-3 text-sm leading-relaxed">
          <p>
            Click ang purple <strong>&quot;Share to X groups&quot;</strong> button sa baba-kanan ng composer.
          </p>
          <p>Magbubukas ang <strong>Share queue</strong> dialog. Per group:</p>
          <ol className="ml-5 list-decimal space-y-2 text-xs">
            <li>
              Click <strong>&quot;Open group in new tab&quot;</strong> (or press{' '}
              <kbd className="rounded border border-slate-300 bg-slate-50 px-1 font-mono text-[10px]">Space</kbd>)
            </li>
            <li>Switch sa FB tab na bumukas</li>
            <li>Click yung <strong>&quot;Write something...&quot;</strong> composer</li>
            <li>
              Pindutin{' '}
              <kbd className="rounded border border-slate-300 bg-slate-50 px-1 font-mono text-[10px]">Ctrl+V</kbd>{' '}
              — automatically naka-copy na yung post text mo
            </li>
            <li>Maghintay ng 1-2 secs para mag-load ang preview card (kung URL ang shared)</li>
            <li>Click yung blue <strong>Post</strong> button</li>
            <li>Balik sa Auto Share tab</li>
            <li>
              Click <strong>&quot;✓ Done — open next group →&quot;</strong> (or press{' '}
              <kbd className="rounded border border-slate-300 bg-slate-50 px-1 font-mono text-[10px]">Space</kbd>) — auto-mark as done AT auto-open ng next group
            </li>
            <li>Ulitin from step 2</li>
          </ol>
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
            <p className="font-semibold">⚡ Keyboard shortcuts:</p>
            <ul className="mt-1 ml-4 list-disc">
              <li><kbd className="rounded border border-emerald-300 bg-white px-1 font-mono text-[10px]">Space</kbd> = primary action (Open or Done & Next)</li>
              <li><kbd className="rounded border border-emerald-300 bg-white px-1 font-mono text-[10px]">S</kbd> or <kbd className="rounded border border-emerald-300 bg-white px-1 font-mono text-[10px]">N</kbd> = skip current group</li>
            </ul>
          </div>
        </div>
      ),
    },
    {
      id: 'find',
      icon: '🔎',
      title: 'Bonus: Mag-join ng more groups',
      body: (
        <div className="space-y-3 text-sm leading-relaxed">
          <p>Para palawakin ang reach mo:</p>
          <ol className="ml-5 list-decimal space-y-2 text-xs">
            <li>Click <strong>🔎 Find</strong> button sa FB Groups header</li>
            <li>Type ng keyword (e.g. &quot;naga&quot;, &quot;real estate&quot;, &quot;buy sell&quot;)</li>
            <li>Click <strong>🔍 Search on FB</strong> → bubukas ang FB search sa bagong tab</li>
            <li>
              Sa FB search results, click <strong>Join</strong> sa bawat group na gusto mo
            </li>
            <li>
              <strong>Mag-pause ng 5-10 secs per join</strong> — para hindi makita as bot
            </li>
            <li>
              Max <strong>10-15 joins per day</strong> para safe — slow pero zero ban risk
            </li>
            <li>
              Pagkatapos, balik sa Auto Share → click <strong>⤓ Import</strong> → re-run script →
              auto-detect ng bagong joins (no duplicates)
            </li>
          </ol>
        </div>
      ),
    },
    {
      id: 'tracking',
      icon: '✅',
      title: 'Tracking & re-sharing',
      body: (
        <div className="space-y-3 text-sm leading-relaxed">
          <p>Pagkatapos mag-share, may mga indicators:</p>
          <ul className="ml-5 list-disc space-y-2 text-xs">
            <li>
              <strong>✓ Done · 5m ago badge</strong> sa bawat na-share na group — persistent
              kahit i-refresh
            </li>
            <li>
              <strong>Strikethrough at gray text</strong> sa group name = na-share na
            </li>
            <li>
              <strong>Header counter</strong>: &quot;162 saved · 50 done · 30 selected&quot;
            </li>
            <li>
              <strong>↺ Reset button</strong> (hover sa row) — clear yung Done status kung gusto
              mong i-share ulit
            </li>
          </ul>
          <p className="mt-3">
            <strong>Para sa multi-day campaigns:</strong> Use the &quot;Hide done&quot; pill — itatago
            lahat ng na-share na, kaya makikita mo lang yung kailangan mo pa.
          </p>
        </div>
      ),
    },
    {
      id: 'safety',
      icon: '🛡️',
      title: 'Safety tips (don\'t skip!)',
      body: (
        <div className="space-y-3 text-sm leading-relaxed">
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900">
            <p className="font-semibold">🚨 Para hindi ma-ban ang FB account mo:</p>
          </div>
          <ul className="ml-5 list-disc space-y-2 text-xs">
            <li>
              <strong>Iba-ibahin ang post text</strong> across runs. Pag exact same text mo sa
              50+ groups in a row, FB detects spam pattern. Add variation: emoji,
              greetings, hashtags shuffled.
            </li>
            <li>
              <strong>Spacing between posts</strong>: target 30-60 seconds per group (hindi
              mabilis-bilis). Yung 162 groups mo ay ~1.5-2 hours total — hindi 30 mins.
            </li>
            <li>
              <strong>Limit per day</strong>: 50-100 group posts per day max. Pag 162 sa isang
              upuan, baka ma-flag ka. Gawin mo in batches.
            </li>
            <li>
              <strong>Diverse content</strong>: Hindi pure URL spam. Add unique caption per
              session.
            </li>
            <li>
              <strong>Build trust</strong>: Mag-comment, mag-react sa ibang posts sa group bago
              ka mag-post. FB monitors &quot;genuine activity&quot;.
            </li>
            <li>
              <strong>Avoid identical timestamps</strong>: Wag mong i-post lahat in rapid
              succession — kaya nga manual ang Ctrl+V at click, para may natural delay.
            </li>
            <li>
              <strong>Joining limits</strong>: 10-15 joins per day max. Mas slow, mas safe.
            </li>
          </ul>
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
            <p className="font-semibold">✓ Gawin mo at safe ka:</p>
            <p className="mt-1">
              Yung Auto Share gumagana as a productivity helper, hindi as a bot. Bawat
              action ay user-initiated (ikaw ang nagpa-paste, ikaw ang nagpi-pindot ng Post).
              FB walang detection vector dito.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'troubleshooting',
      icon: '🔧',
      title: 'Troubleshooting',
      body: (
        <div className="space-y-3 text-sm leading-relaxed">
          <div>
            <h4 className="font-semibold">Walang bumukas na bagong tab</h4>
            <p className="mt-1 text-xs text-slate-600">
              Naka-block ng browser yung popup. I-allow ang popups para sa{' '}
              <code className="rounded bg-slate-100 px-1">localhost:5173</code> — click yung
              popup blocker icon sa address bar → Always allow.
            </p>
          </div>
          <div>
            <h4 className="font-semibold">Hindi gumagana ang Ctrl+V sa FB composer</h4>
            <p className="mt-1 text-xs text-slate-600">
              Make sure naka-focus ka sa text area (may blinking cursor). Click muna sa loob ng
              composer, tapos saka Ctrl+V.
            </p>
          </div>
          <div>
            <h4 className="font-semibold">Walang preview card sa FB post</h4>
            <p className="mt-1 text-xs text-slate-600">
              Maghintay ng 2-3 secs after paste. Pag wala pa rin, baka private/restricted yung
              original post. Verify mo sa Auto Share preview kung tama yung URL.
            </p>
          </div>
          <div>
            <h4 className="font-semibold">Import nag-add ng duplicates</h4>
            <p className="mt-1 text-xs text-slate-600">
              Dapat hindi mangyari — may dedup ang Auto Share by group ID. Pag may duplicates,
              try mong i-delete sila manually at i-rerun ang import.
            </p>
          </div>
          <div>
            <h4 className="font-semibold">Nawala data ko</h4>
            <p className="mt-1 text-xs text-slate-600">
              Stored sa <strong>localStorage</strong> ng browser mo. Pag nag-clear ka ng browser
              data o nag-incognito ka, mawawala. Solusyon: i-bookmark mo yung tab at gamitin
              same browser palagi.
            </p>
          </div>
        </div>
      ),
    },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">📘 Tutorial</h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Lahat ng kailangan mong malaman para gamitin ang Auto Share.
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

        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="space-y-2">
            {sections.map((s) => {
              const isOpen = open === s.id
              return (
                <div
                  key={s.id}
                  className={
                    'rounded-xl border transition ' +
                    (isOpen ? 'border-brand-300 bg-brand-50/30' : 'border-slate-200 bg-white')
                  }
                >
                  <button
                    onClick={() => setOpen(isOpen ? '' : s.id)}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left"
                  >
                    <span className="text-xl">{s.icon}</span>
                    <span className="flex-1 text-sm font-semibold text-slate-900">
                      {s.title}
                    </span>
                    <span className="text-slate-400">{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-200 px-4 py-4 text-slate-700">
                      {s.body}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-4">
          <p className="text-xs text-slate-500">
            💬 Pwede mong i-reopen anytime via &quot;📘 Tutorial&quot; button sa header.
          </p>
          <button
            onClick={onClose}
            className="rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Got it!
          </button>
        </div>
      </div>
    </div>
  )
}
