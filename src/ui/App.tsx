import { useEffect } from 'react'
import { initApp } from '@/state/actions'
import { useShallow } from 'zustand/react/shallow'
import { useStore } from '@/state/store'
import { TabBar } from './components/TabBar'
import { Toast } from './components/Toast'
import { HomeScreen } from './screens/HomeScreen'
import { InsightsScreen } from './screens/InsightsScreen'
import { LibraryScreen } from './screens/LibraryScreen'
import { NotesScreen } from './screens/NotesScreen'
import { SheetHost } from './screens/SheetHost'
import { SyncScreen } from './screens/SyncScreen'
import { WrappedPlayer } from './wrapped/WrappedPlayer'

const SCREENS = { home: HomeScreen, library: LibraryScreen, notes: NotesScreen, insights: InsightsScreen, sync: SyncScreen }

export default function App() {
  const { loaded, tab, wrappedYear } = useStore(useShallow((s) => ({ loaded: s.loaded, tab: s.tab, wrappedYear: s.wrappedYear })))
  useEffect(() => { void initApp() }, [])
  const Screen = SCREENS[tab]
  return (
    <div className="mx-auto flex h-dvh max-w-[480px] flex-col bg-canvas text-ink">
      <main key={tab} className="flex-1 overflow-y-auto px-5 pb-10">{loaded ? <Screen /> : <p className="pt-24 text-center text-ink-muted">Loading…</p>}</main>
      <TabBar />
      <SheetHost />
      <Toast />
      {wrappedYear !== null && <WrappedPlayer year={wrappedYear} />}
    </div>
  )
}
