import React from 'react';
import { LayoutDashboard, Users, Network, Sun, Moon, Briefcase } from 'lucide-react';

interface SidebarProps {
  currentView: 'dashboard' | 'members' | 'org-chart';
  setCurrentView: (view: 'dashboard' | 'members' | 'org-chart') => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  setCurrentView,
  theme,
  toggleTheme,
  isOpen,
  setIsOpen
}) => {
  const handleNavClick = (view: 'dashboard' | 'members' | 'org-chart') => {
    setCurrentView(view);
    setIsOpen(false); // Close sidebar on mobile after clicking
  };

  return (
    <aside className={`sidebar ${isOpen ? 'mobile-open' : ''}`}>
      <div>
        <div className="sidebar-brand">
          <div className="sidebar-logo">
            <Briefcase size={20} />
          </div>
          <span>TeamSpace</span>
        </div>

        <nav className="sidebar-nav">
          <button
            onClick={() => handleNavClick('dashboard')}
            className={`nav-item ${currentView === 'dashboard' ? 'active' : ''}`}
          >
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => handleNavClick('members')}
            className={`nav-item ${currentView === 'members' ? 'active' : ''}`}
          >
            <Users size={18} />
            <span>Members</span>
          </button>

          <button
            onClick={() => handleNavClick('org-chart')}
            className={`nav-item ${currentView === 'org-chart' ? 'active' : ''}`}
          >
            <Network size={18} />
            <span>Org Chart</span>
          </button>
        </nav>
      </div>

      <div className="sidebar-footer">
        <button className="theme-toggle-btn" onClick={toggleTheme}>
          {theme === 'light' ? (
            <>
              <Moon size={18} />
              <span>Dark Mode</span>
            </>
          ) : (
            <>
              <Sun size={18} />
              <span>Light Mode</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
};
export default Sidebar;
