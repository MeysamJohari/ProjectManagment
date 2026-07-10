import { useAppStore } from '../../store/useAppStore.js';

import { VIEWS } from '../../lib/constants.js';

import { ProjectTree } from '../Sidebar/ProjectTree.jsx';

import {

  SIDEBAR_DESKTOP_VW,

  SIDEBAR_MOBILE_VW,

  SIDEBAR_COLLAPSED_PX,

} from '../../lib/sidebarLayout.js';

import { useIsDesktop } from '../../hooks/useMediaQuery.js';

import { Icon } from '../ui/Icon.jsx';



function SidebarPanel({

  selectedPath,

  onSelect,

  showMobileHeader,

  onCloseMobile,

  collapsed = false,

  onToggleCollapse,

  showCollapseControl = false,

}) {

  const view = useAppStore((s) => s.view);

  const setView = useAppStore((s) => s.setView);

  const closeSidebar = useAppStore((s) => s.closeSidebar);

  const openPalette = useAppStore((s) => s.openPalette);



  const NavItem = ({ id, icon, label }) => {

    const active = view === id;

    return (

      <button

        type="button"

        onClick={() => {

          setView(id);

          closeSidebar();

        }}

        title={collapsed ? label : undefined}

        className={`neu-btn side-nav-item ${active ? 'is-active' : ''} ${collapsed ? 'side-nav-item--collapsed' : ''}`}

      >

        <Icon name={icon} size={collapsed ? 18 : 16} className="shrink-0" />

        {!collapsed && <span className="side-nav-label">{label}</span>}

      </button>

    );

  };



  return (

    <>

      {showMobileHeader && (

        <div className="flex shrink-0 items-center justify-between px-3 py-3">

          <p className="text-label text-[var(--text-muted)]">منو</p>

          <button

            type="button"

            onClick={onCloseMobile}

            className="neu-btn tree-icon-btn focus-ring"

            aria-label="بستن منو"

          >

            <Icon name="times" size={16} />

          </button>

        </div>

      )}



      {showCollapseControl && (

        <div className={`flex shrink-0 ${collapsed ? 'justify-center px-2 pt-3' : 'justify-between px-3 pt-3'}`}>
          <button
            type="button"
            onClick={onToggleCollapse}
            className="neu-btn tree-icon-btn focus-ring"
            aria-label={collapsed ? 'باز کردن منو' : 'جمع کردن منو'}
            title={collapsed ? 'باز کردن منو' : 'جمع کردن منو'}
          >
            <Icon name={collapsed ? 'chevronRight' : 'chevronLeft'} size={16} />
          </button>
          {!collapsed && (
            <p className="text-caption text-[var(--text-faint)]">فضای کار</p>
          )}
        </div>

      )}



      <div className={`shrink-0 ${collapsed ? 'px-2 pb-2 pt-2' : 'px-3 pt-2 pb-2'}`}>

        <nav className="side-nav-list">

          <NavItem id="today" icon="calendarCheck" label={VIEWS.today} />

          <NavItem id="board" icon="columns" label={VIEWS.board} />

          <NavItem id="insights" icon="chartLine" label={VIEWS.insights} />

          <NavItem id="projects" icon="listCheck" label={VIEWS.projects} />

        </nav>

        {!collapsed && (

          <button

            type="button"

            onClick={openPalette}

            className="neu-btn side-nav-item mt-2 w-full text-[var(--text-muted)]"

          >

            <Icon name="search" size={16} className="shrink-0" />

            <span className="side-nav-label flex-1 text-right">جستجو</span>

            <kbd className="num hidden rounded px-1.5 py-0.5 text-[10px] text-[var(--text-faint)] sm:inline neu-flat">

              Ctrl+K

            </kbd>

          </button>

        )}

        {collapsed && (

          <button

            type="button"

            onClick={openPalette}

            title="جستجو (Ctrl+K)"

            className="neu-btn side-nav-item side-nav-item--collapsed mt-2 w-full"

          >

            <Icon name="search" size={18} className="shrink-0" />

          </button>

        )}

      </div>



      {!collapsed && (

        <div className="flex min-h-0 flex-1 flex-col pt-2">

          <p className="shrink-0 px-5 pt-2 pb-1 text-caption text-[var(--text-faint)]">درخت پروژه</p>

          <div className="min-h-0 flex-1 overflow-y-auto pb-3">

            <ProjectTree selectedPath={selectedPath} onSelect={onSelect} />

          </div>

        </div>

      )}

    </>

  );

}



export function Sidebar({ selectedPath }) {

  const select = useAppStore((s) => s.select);

  const sidebarOpen = useAppStore((s) => s.sidebarOpen);

  const closeSidebar = useAppStore((s) => s.closeSidebar);

  const collapsed = useAppStore((s) => s.sidebarCollapsed);

  const toggleCollapsed = useAppStore((s) => s.toggleSidebarCollapsed);

  const isDesktop = useIsDesktop();



  const mobileOpen = !isDesktop && sidebarOpen;



  const desktopWidth = collapsed

    ? `${SIDEBAR_COLLAPSED_PX}px`

    : `${SIDEBAR_DESKTOP_VW}vw`;



  return (

    <div

      className="relative h-full shrink-0 max-md:w-0 transition-[width] duration-200 ease-out"

      style={isDesktop ? { width: desktopWidth } : undefined}

    >

      <aside

        className={`neu-convex relative hidden h-full w-full flex-col md:flex ${

          collapsed ? 'sidebar--collapsed' : ''

        }`}

        aria-label="منوی کناری"

        aria-expanded={!collapsed}

      >

        <SidebarPanel

          selectedPath={selectedPath}

          onSelect={select}

          collapsed={collapsed}

          showCollapseControl

          onToggleCollapse={toggleCollapsed}

        />

      </aside>



      {!isDesktop && mobileOpen && (

        <button

          type="button"

          className="neu-overlay fixed inset-0 z-40"

          aria-label="بستن منو"

          onClick={closeSidebar}

        />

      )}



      {!isDesktop && (

        <aside

          style={{ width: `${SIDEBAR_MOBILE_VW}vw` }}

          className={`sidebar-mobile-drawer fixed top-3 right-3 bottom-3 z-50 flex flex-col transition-transform duration-200 ease-out ${

            mobileOpen ? 'translate-x-0' : 'pointer-events-none translate-x-full'

          }`}

          aria-hidden={!mobileOpen}

          aria-label="منوی کناری موبایل"

        >

          <SidebarPanel

            selectedPath={selectedPath}

            onSelect={select}

            showMobileHeader

            onCloseMobile={closeSidebar}

          />

        </aside>

      )}

    </div>

  );

}


