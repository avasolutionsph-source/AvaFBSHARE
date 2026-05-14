import { useEffect, useMemo, useState } from 'react'
import type { Group } from './types'
import { loadDraft, loadGroups, saveDraft, saveGroups } from './lib/storage'
import { GroupsPanel } from './components/GroupsPanel'
import { Composer } from './components/Composer'
import { ShareQueue } from './components/ShareQueue'
import { ImportDialog } from './components/ImportDialog'
import { FindGroupsDialog } from './components/FindGroupsDialog'
import { TutorialDialog } from './components/TutorialDialog'

export default function App() {
  const [groups, setGroups] = useState<Group[]>(() => loadGroups())
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [draft, setDraft] = useState<string>(() => loadDraft())
  const [shareOpen, setShareOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [findOpen, setFindOpen] = useState(false)
  const [tutorialOpen, setTutorialOpen] = useState<boolean>(() => {
    // Auto-show tutorial on first launch (no saved groups + no tutorial-seen flag)
    return (
      !localStorage.getItem('auto-share:tutorial-seen') &&
      loadGroups().length === 0
    )
  })

  function dismissTutorial() {
    localStorage.setItem('auto-share:tutorial-seen', '1')
    setTutorialOpen(false)
  }

  useEffect(() => {
    saveGroups(groups)
  }, [groups])

  useEffect(() => {
    saveDraft(draft)
  }, [draft])

  const selectedGroups = useMemo(
    () => groups.filter((g) => selectedIds.has(g.id)),
    [groups, selectedIds],
  )

  function toggle(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function selectMany(ids: string[]) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      for (const id of ids) next.add(id)
      return next
    })
  }

  function clearMany(ids: string[]) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      for (const id of ids) next.delete(id)
      return next
    })
  }

  function addGroup(g: Group) {
    setGroups((prev) => [...prev, g])
  }

  function bulkAdd(newGroups: Group[]) {
    if (newGroups.length === 0) return
    setGroups((prev) => [...prev, ...newGroups])
  }

  function updateGroup(g: Group) {
    setGroups((prev) => prev.map((x) => (x.id === g.id ? g : x)))
  }

  function deleteGroup(id: string) {
    setGroups((prev) => prev.filter((g) => g.id !== id))
    setSelectedIds((prev) => {
      const next = new Set(prev)
      next.delete(id)
      return next
    })
  }

  function markShared(id: string) {
    setGroups((prev) =>
      prev.map((g) => (g.id === id ? { ...g, lastSharedAt: Date.now() } : g)),
    )
  }

  function resetShared(id: string) {
    setGroups((prev) =>
      prev.map((g) => (g.id === id ? { ...g, lastSharedAt: null } : g)),
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
              </svg>
            </div>
            <div>
              <h1 className="text-base font-semibold text-slate-900">Auto Share</h1>
              <p className="text-xs text-slate-500">Multi-group FB sharing helper</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setTutorialOpen(true)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-brand-400 hover:text-brand-700"
            >
              📘 Tutorial
            </button>
            <a
              href="https://www.facebook.com/groups/feed/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-slate-500 hover:text-slate-900"
            >
              Browse my groups ↗
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-6">
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <strong>Paalala:</strong> Hindi nag-a-automate ng FB posting ang app na ito. Iko-copy lang
          niya yung text mo sa clipboard at bubuksan ang bawat group sa bagong tab. Ikaw pa rin ang
          mag-pa-paste at mag-po-post — para safe at hindi maba-ban ang account mo.
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
          <div className="lg:col-span-2 h-[calc(100vh-220px)] min-h-[500px]">
            <GroupsPanel
              groups={groups}
              selectedIds={selectedIds}
              onToggle={toggle}
              onSelectMany={selectMany}
              onClearMany={clearMany}
              onAdd={addGroup}
              onUpdate={updateGroup}
              onDelete={deleteGroup}
              onResetShared={resetShared}
              onImportClick={() => setImportOpen(true)}
              onFindClick={() => setFindOpen(true)}
            />
          </div>
          <div className="lg:col-span-3 h-[calc(100vh-220px)] min-h-[500px]">
            <Composer
              text={draft}
              onChange={setDraft}
              selectedCount={selectedIds.size}
              onShare={() => setShareOpen(true)}
            />
          </div>
        </div>
      </main>

      {shareOpen && selectedGroups.length > 0 && (
        <ShareQueue
          text={draft}
          groups={selectedGroups}
          onMarkShared={markShared}
          onClose={() => setShareOpen(false)}
        />
      )}

      {importOpen && (
        <ImportDialog
          existing={groups}
          onClose={() => setImportOpen(false)}
          onImport={bulkAdd}
        />
      )}

      {findOpen && <FindGroupsDialog onClose={() => setFindOpen(false)} />}

      {tutorialOpen && <TutorialDialog onClose={dismissTutorial} />}
    </div>
  )
}
