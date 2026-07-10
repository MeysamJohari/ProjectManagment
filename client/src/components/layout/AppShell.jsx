import { useEffect } from 'react';

import { Sidebar } from './Sidebar.jsx';

import { TopBar } from './TopBar.jsx';

import { CurrentBanner } from './CurrentBanner.jsx';

import { CommandPalette } from '../CommandPalette/CommandPalette.jsx';

import { useAppStore } from '../../store/useAppStore.js';

import { useIsDesktop } from '../../hooks/useMediaQuery.js';



/**

 * App shell — RTL layout: Sidebar on the RIGHT, content column on the LEFT.

 */

export function AppShell({ selectedPath, children }) {

  const closeSidebar = useAppStore((s) => s.closeSidebar);

  const openPalette = useAppStore((s) => s.openPalette);

  const togglePalette = useAppStore((s) => s.togglePalette);

  const isDesktop = useIsDesktop();



  useEffect(() => {

    if (isDesktop) closeSidebar();

  }, [isDesktop, closeSidebar]);



  // Global Ctrl+K / Cmd+K — command palette.

  useEffect(() => {

    const onKey = (e) => {

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {

        e.preventDefault();

        togglePalette();

      }

    };

    window.addEventListener('keydown', onKey);

    return () => window.removeEventListener('keydown', onKey);

  }, [togglePalette]);



  return (

    <div className="flex h-screen w-screen overflow-hidden bg-neu-bg text-neu-text">

      <CommandPalette />

      <div className="flex h-full w-full flex-row-reverse gap-3 p-3">

        <Sidebar selectedPath={selectedPath} />

        <div className="flex min-w-0 flex-1 flex-col gap-3">

          <TopBar onOpenSearch={openPalette} />

          <div className="mx-auto w-full max-w-content flex-1 overflow-y-auto p-5 sm:p-6 scrollbar-none">

            <div className="mb-4">

              <CurrentBanner />

            </div>

            {children}

          </div>

        </div>

      </div>

    </div>

  );

}


