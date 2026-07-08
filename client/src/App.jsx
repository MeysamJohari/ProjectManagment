import { useEffect } from 'react';
import { AppShell } from './components/layout/AppShell.jsx';
import { ToastHost } from './components/ui/Toast.jsx';
import { TodayView } from './components/Today/TodayView.jsx';
import { InsightsView } from './components/Insights/InsightsView.jsx';
import { BoardView } from './components/Board/BoardView.jsx';
import { ProjectsView } from './components/Projects/ProjectsView.jsx';
import { useAppStore } from './store/useAppStore.js';
import { useCurrent } from './hooks/useCurrent.js';

export default function App() {
  const view = useAppStore((s) => s.view);
  const selectedPath = useAppStore((s) => s.selectedPath);
  const { refresh: refreshCurrent } = useCurrent();

  // Keep the "currently working on" banner fresh on load.
  useEffect(() => {
    refreshCurrent();
  }, [refreshCurrent]);

  return (
    <>
      <ToastHost />
      <AppShell selectedPath={selectedPath}>
        {view === 'today' && <TodayView />}
        {view === 'insights' && <InsightsView />}
        {view === 'board' && <BoardView />}
        {view === 'projects' && <ProjectsView selectedPath={selectedPath} />}
      </AppShell>
    </>
  );
}
