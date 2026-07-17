import { lazy, Suspense } from 'react';
import { AppShell } from './components/layout/AppShell.jsx';
import { ToastHost } from './components/ui/Toast.jsx';
import { useAppStore } from './store/useAppStore.js';
import { useCurrent } from './hooks/useCurrent.js';

const TodayView = lazy(() =>
  import('./components/Today/TodayView.jsx').then((m) => ({ default: m.TodayView }))
);
const InsightsView = lazy(() =>
  import('./components/Insights/InsightsView.jsx').then((m) => ({ default: m.InsightsView }))
);
const BoardView = lazy(() =>
  import('./components/Board/BoardView.jsx').then((m) => ({ default: m.BoardView }))
);
const ProjectsView = lazy(() =>
  import('./components/Projects/ProjectsView.jsx').then((m) => ({ default: m.ProjectsView }))
);

function ViewFallback() {
  return (
    <div className="p-6 text-body text-[var(--text-muted)]" role="status">
      در حال بارگذاری…
    </div>
  );
}

export default function App() {
  const view = useAppStore((s) => s.view);
  const selectedPath = useAppStore((s) => s.selectedPath);
  // Single shared /current fetch for banner + detail consumers
  useCurrent();

  return (
    <>
      <ToastHost />
      <AppShell selectedPath={selectedPath}>
        <Suspense fallback={<ViewFallback />}>
          {view === 'today' && <TodayView />}
          {view === 'insights' && <InsightsView />}
          {view === 'board' && <BoardView />}
          {view === 'projects' && <ProjectsView selectedPath={selectedPath} />}
        </Suspense>
      </AppShell>
    </>
  );
}
