import { localStore } from '@/api/localStore';
import ThemeControls from '@/components/ThemeControls';
import { NavLink, Outlet } from 'react-router-dom';
import { Activity, Camera, History, Home as HomeIcon, Info } from 'lucide-react';
import { HomeDataProvider } from '@/lib/HomeDataContext';

const links = [
  { to: '/', label: 'Map', icon: HomeIcon, end: true },
  { to: '/timeline', label: 'Timeline', icon: History },
  { to: '/diagnostics', label: 'Diagnostics', icon: Activity },
  { to: '/setup', label: 'Photo setup', icon: Camera },
  { to: '/about', label: 'Demo notes', icon: Info },
];

export default function AppShell() {
  return (
    <HomeDataProvider>
      <div className="min-h-screen">
        <a className="skip-link" href="#main-content">Skip to content</a>
        <header className="shell-header sticky top-0 z-30 border-b backdrop-blur-2xl">
          <div className="mx-auto flex w-full max-w-6xl items-center gap-4 px-4 py-3 sm:px-6">
            <NavLink to="/" className="flex items-center gap-2.5 rounded-xl focus-ring">
              <span className="grid h-9 w-9 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-[0_6px_16px_-6px_rgba(10,132,255,0.9)] ring-1 ring-white/50">
                <HomeIcon size={16} strokeWidth={1.8} />
              </span>
              <span className="leading-none">
                <span className="block font-display text-xl text-foreground">Hearth</span>
                <span className="mt-0.5 block text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                  comfort map
                </span>
              </span>
            </NavLink>

            <nav aria-label="Sections" className="ml-auto -mx-1 overflow-x-auto">
              <ul className="flex items-center gap-1 px-1">
                {links.map((link) => (
                  <li key={link.to}>
                    <NavLink
                      to={link.to}
                      end={link.end}
                      className={({ isActive }) =>
                        `flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-[13px] transition-colors focus-ring ${
                          isActive
                            ? 'shell-nav-active'
                            : 'shell-nav-link'
                        }`
                      }
                    >
                      <link.icon size={14} strokeWidth={1.8} aria-hidden="true" />
                      <span>{link.label}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <ThemeControls />
        </header>

        <main id="main-content">
          <Outlet />
        </main>

        <footer className="mx-auto w-full max-w-6xl px-4 pb-10 pt-4 sm:px-6">
          <p className="border-t border-white/60 pt-4 text-xs leading-relaxed text-muted-foreground">
            A design prototype with a fictional home and simulated readings. Nothing here is
            connected to real devices, and no reading is used to infer insulation, leaks or airflow.
          </p>
          <button type="button" className="focus-ring mt-3 rounded-lg border border-border px-3 py-2 text-xs" onClick={() => {
            if (!window.confirm('Reset the fictional demo? All local room edits, observations and photos will be removed. Fresh simulated readings will replace them.')) return;
            try { localStore.resetDemo(); window.location.reload(); } catch (error) { window.alert(error.message); }
          }}>Reset fictional demo</button>
        </footer>
      </div>
    </HomeDataProvider>
  );
}