import { AppShell } from './components/layout/AppShell.jsx';
import { ToastHost } from './components/ui/Toast.jsx';
import { TodayView } from './components/Today/TodayView.jsx';
import { DetailPanel } from './components/Detail/DetailPanel.jsx';
import { useAppStore } from './store/useAppStore.js';
import { useCurrentInit } from './hooks/useCurrent.js';

export default function App() {
  const view = useAppStore((s) => s.view);
  const selectedPath = useAppStore((s) => s.selectedPath);

  useCurrentInit();

  return (
    <>
      <ToastHost />
      <AppShell selectedPath={selectedPath}>
        {view === 'today' ? (
          <TodayView />
        ) : (
          <ProjectsView selectedPath={selectedPath} />
        )}
      </AppShell>
    </>
  );
}

function ProjectsView({ selectedPath }) {
  return (
    <div>
      <h1 className="mb-4 text-display text-pm-text-primary">پروژه‌ها</h1>
      <DetailPanel path={selectedPath} />
    </div>
  );
}
