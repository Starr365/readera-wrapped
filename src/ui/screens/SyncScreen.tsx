import { formatDate } from '@/lib/format'
import type { ThemeMode } from '@/lib/theme'
import { exportData, fetchOnlineCovers, importFile, restoreData, scanFiles, setThemeMode } from '@/state/actions'
import { useShallow } from 'zustand/react/shallow'
import { useStore } from '@/state/store'
import { Button } from '../components/Button'
import { Chips } from '../components/Chips'
import { FilePicker } from '../components/FilePicker'
import { Header } from '../components/Header'

const THEMES: readonly ThemeMode[] = ['system', 'light', 'dark']

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="mb-2 font-display text-xl font-bold">{title}</h2>
      <div className="space-y-3 text-sm text-ink-muted">{children}</div>
    </section>
  )
}

export function SyncScreen() {
  const { snapshots, theme, busy } = useStore(useShallow((s) => ({ snapshots: s.lib.snapshots, theme: s.theme, busy: s.busy })))
  const history = [...snapshots].sort((a, b) => b.importedAt - a.importedAt)
  return (
    <>
      <Header title="Sync" subtitle="Import a fresh ReadEra backup whenever you like. New data is merged in and nothing you logged is removed." />

      <Section title="Import a backup">
        <p>In ReadEra, open Settings, Backup &amp; Restore, then Create a backup. Use Share and choose this app, or save it and pick it here.</p>
        <FilePicker full accept=".bak,.zip,application/zip,application/octet-stream" onFiles={(f) => importFile(f[0])}>Choose a ReadEra backup</FilePicker>
        {history.map((s) => (
          <p key={s.backupDate} className="border-t border-line pt-3">Imported {formatDate(s.importedAt)}. Backup made {formatDate(s.backupDate)}, {s.booksTracked} books tracked.</p>
        ))}
      </Section>

      <Section title="Covers">
        <p>Pick your book files once and covers are read straight from them. Anything not matched falls back to Open Library and Google Books. Your browser can’t read your storage silently, so this needs you to choose the files.</p>
        <FilePicker full multiple variant="quiet" disabled={busy === 'scan'} accept=".epub,.pdf,application/epub+zip,application/pdf" onFiles={scanFiles}>
          {busy === 'scan' ? 'Reading covers…' : 'Choose book files'}
        </FilePicker>
        <Button full variant="quiet" disabled={busy === 'covers'} onClick={() => fetchOnlineCovers()}>{busy === 'covers' ? 'Searching online…' : 'Find missing covers online'}</Button>
      </Section>

      <Section title="Appearance">
        <Chips options={THEMES} value={theme} onChange={setThemeMode} label={(t) => t[0].toUpperCase() + t.slice(1)} />
      </Section>

      <Section title="Tracker backup">
        <p>Your reads, rereads and edits live in this browser. Keep a copy so they survive a cleared browser. Accounts that follow you across devices arrive in version 2.</p>
        <div className="flex gap-3">
          <Button variant="quiet" className="flex-1" onClick={exportData}>Export</Button>
          <FilePicker variant="quiet" accept=".json,application/json" onFiles={(f) => restoreData(f[0])}>Restore</FilePicker>
        </div>
      </Section>

      <Section title="Coming in version 2">
        <p>Accounts and sync across devices, reading time while ReadEra is open, and music in Wrapped.</p>
      </Section>
    </>
  )
}
