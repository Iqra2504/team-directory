import { useState, useEffect } from 'react';
import type { TeamMember, Activity, FilterState } from './types';
import { INITIAL_MEMBERS } from './mockData';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { MembersView } from './components/MembersView';
import { OrgChart } from './components/OrgChart';
import { MemberDetailModal } from './components/MemberDetailModal';
import { MemberFormModal } from './components/MemberFormModal';
import { Menu, Briefcase } from 'lucide-react';

export const App = () => {
  // 1. Initial State Syncing with LocalStorage
  const [members, setMembers] = useState<TeamMember[]>(() => {
    const saved = localStorage.getItem('team-members');
    return saved ? JSON.parse(saved) : INITIAL_MEMBERS;
  });

  const [activities, setActivities] = useState<Activity[]>(() => {
    const saved = localStorage.getItem('team-activities');
    if (saved) return JSON.parse(saved);

    // Default Seed Activities
    return [
      {
        id: 'act-3',
        timestamp: new Date('2026-07-02T16:45:00Z').toISOString(),
        type: 'status',
        message: 'Leo Kim updated status to Remote',
        memberName: 'Leo Kim'
      },
      {
        id: 'act-2',
        timestamp: new Date('2026-07-02T10:15:00Z').toISOString(),
        type: 'add',
        message: 'Alex Rivera was added to the Engineering team as Backend Engineer',
        memberName: 'Alex Rivera'
      },
      {
        id: 'act-1',
        timestamp: new Date('2026-07-01T09:00:00Z').toISOString(),
        type: 'add',
        message: 'Sarah Jenkins initialized the company team directory',
        memberName: 'Sarah Jenkins'
      }
    ];
  });

  const [currentView, setCurrentView] = useState<'dashboard' | 'members' | 'org-chart'>('dashboard');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('app-theme');
    if (saved === 'light' || saved === 'dark') return saved;
    // Fallback to system preference
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  // Modal / Detail States
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [memberToEdit, setMemberToEdit] = useState<TeamMember | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  
  // Mobile UI States
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // 1.5. Lifted Directory Filters State
  const [directoryFilters, setDirectoryFilters] = useState<FilterState>({
    search: '',
    department: '',
    status: '',
    location: '',
    sortBy: 'name-asc'
  });

  // Handle navigating to members view with custom filters pre-applied
  const handleViewMembers = (filters?: Partial<FilterState>) => {
    if (filters) {
      setDirectoryFilters(prev => ({
        ...prev,
        ...filters
      }));
    } else {
      // Clear filters
      setDirectoryFilters({
        search: '',
        department: '',
        status: '',
        location: '',
        sortBy: 'name-asc'
      });
    }
    setCurrentView('members');
  };

  // 2. Persist state shifts to LocalStorage
  useEffect(() => {
    localStorage.setItem('team-members', JSON.stringify(members));
  }, [members]);

  useEffect(() => {
    localStorage.setItem('team-activities', JSON.stringify(activities));
  }, [activities]);

  useEffect(() => {
    localStorage.setItem('app-theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Theme toggle helper
  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  // Add activity utility
  const logActivity = (type: Activity['type'], message: string, name: string, memberId?: string) => {
    const newActivity: Activity = {
      id: `act-${Date.now()}`,
      timestamp: new Date().toISOString(),
      type,
      message,
      memberName: name,
      memberId
    };
    setActivities(prev => [newActivity, ...prev].slice(0, 50)); // Limit to latest 50 logs
  };

  // 3. CRUD handlers
  const handleSaveMember = (memberData: Omit<TeamMember, 'id'> & { id?: string }) => {
    if (memberData.id) {
      // Edit operation
      setMembers(prev =>
        prev.map(m => (m.id === memberData.id ? (memberData as TeamMember) : m))
      );
      logActivity('edit', `${memberData.name}'s profile was updated`, memberData.name, memberData.id);
      
      // If editing member was open in detail view, update it
      if (selectedMember && selectedMember.id === memberData.id) {
        setSelectedMember(memberData as TeamMember);
      }
    } else {
      // Add operation
      const newMember: TeamMember = {
        ...memberData,
        id: `mem-${Date.now()}`
      };
      setMembers(prev => [...prev, newMember]);
      logActivity(
        'add',
        `${newMember.name} was added to the ${newMember.department} team as ${newMember.role}`,
        newMember.name,
        newMember.id
      );
    }
    setIsFormOpen(false);
    setMemberToEdit(null);
  };

  const handleDeleteMember = (id: string) => {
    const targetMember = members.find(m => m.id === id);
    if (!targetMember) return;

    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${targetMember.name}'s profile? This will permanently remove them from the company directory.`
    );
    if (!confirmDelete) return;

    // Hierarchy safeguard: If anyone reports to this member, assign them to this member's manager instead
    const managerIdOfDeleted = targetMember.managerId;
    setMembers(prev =>
      prev
        .filter(m => m.id !== id)
        .map(m => {
          if (m.managerId === id) {
            return { ...m, managerId: managerIdOfDeleted };
          }
          return m;
        })
    );

    logActivity('delete', `${targetMember.name} was removed from the company directory`, targetMember.name);
    
    // Close detail modal if the deleted user was open
    if (selectedMember && selectedMember.id === id) {
      setIsDetailOpen(false);
      setSelectedMember(null);
    }
  };

  const handleOpenEdit = (member: TeamMember) => {
    setMemberToEdit(member);
    setIsFormOpen(true);
  };

  const handleOpenAdd = () => {
    setMemberToEdit(null);
    setIsFormOpen(true);
  };

  const handleOpenDetail = (member: TeamMember) => {
    setSelectedMember(member);
    setIsDetailOpen(true);
  };

  const handleSelectMemberFromDetailChain = (member: TeamMember) => {
    setSelectedMember(member);
  };

  return (
    <div className="app-container">
      {/* Mobile Top Header */}
      <header className="mobile-header-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div className="sidebar-logo" style={{ width: '32px', height: '32px' }}>
            <Briefcase size={16} />
          </div>
          <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>TeamSpace</span>
        </div>
        <button 
          className="mobile-menu-toggle" 
          onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
          aria-label="Toggle menu"
        >
          <Menu size={20} />
        </button>
      </header>

      {/* Navigation Sidebar */}
      <Sidebar
        currentView={currentView}
        setCurrentView={setCurrentView}
        theme={theme}
        toggleTheme={toggleTheme}
        isOpen={isMobileSidebarOpen}
        setIsOpen={setIsMobileSidebarOpen}
      />

      {/* Main Tab Render Panel */}
      <main className="main-content">
        {currentView === 'dashboard' && (
          <Dashboard 
            members={members} 
            activities={activities} 
            onViewMembers={handleViewMembers} 
            onViewMemberDetail={handleOpenDetail}
          />
        )}
        
        {currentView === 'members' && (
          <MembersView
            members={members}
            onViewDetail={handleOpenDetail}
            onEdit={handleOpenEdit}
            onDelete={handleDeleteMember}
            onAddClick={handleOpenAdd}
            filters={directoryFilters}
            setFilters={setDirectoryFilters}
          />
        )}

        {currentView === 'org-chart' && (
          <OrgChart 
            members={members} 
            onViewDetail={handleOpenDetail} 
          />
        )}
      </main>

      {/* Profile Detail Slide-over / Modal */}
      <MemberDetailModal
        member={selectedMember}
        allMembers={members}
        isOpen={isDetailOpen}
        onClose={() => {
          setIsDetailOpen(false);
          setSelectedMember(null);
        }}
        onSelectMember={handleSelectMemberFromDetailChain}
      />

      {/* Add / Edit Profile Form Modal */}
      <MemberFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setMemberToEdit(null);
        }}
        onSave={handleSaveMember}
        memberToEdit={memberToEdit}
        allMembers={members}
      />
    </div>
  );
};
export default App;
