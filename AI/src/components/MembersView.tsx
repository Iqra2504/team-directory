import React, { useState, useMemo } from 'react';
import type { TeamMember, FilterState } from '../types';
import { MemberCard } from './MemberCard';
import { MemberRow } from './MemberRow';
import { Search, Grid, List, Plus, ShieldAlert } from 'lucide-react';

interface MembersViewProps {
  members: TeamMember[];
  onViewDetail: (member: TeamMember) => void;
  onEdit: (member: TeamMember) => void;
  onDelete: (id: string) => void;
  onAddClick: () => void;
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
}

export const MembersView: React.FC<MembersViewProps> = ({
  members,
  onViewDetail,
  onEdit,
  onDelete,
  onAddClick,
  filters,
  setFilters
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Dynamically extract unique locations from members
  const uniqueLocations = useMemo(() => {
    const locs = members.map(m => m.location.trim());
    return Array.from(new Set(locs)).filter(Boolean).sort();
  }, [members]);

  const handleFilterChange = (key: keyof FilterState, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Filter and sort the member list
  const filteredAndSortedMembers = useMemo(() => {
    let result = [...members];

    // 1. Search Filter (checks Name, Role, Skills, Projects, Email)
    if (filters.search.trim()) {
      const q = filters.search.toLowerCase().trim();
      result = result.filter(
        m =>
          m.name.toLowerCase().includes(q) ||
          m.role.toLowerCase().includes(q) ||
          m.skills.some(s => s.toLowerCase().includes(q)) ||
          m.projects?.some(p => p.toLowerCase().includes(q)) ||
          m.email.toLowerCase().includes(q)
      );
    }

    // 2. Department Filter
    if (filters.department) {
      result = result.filter(m => m.department === filters.department);
    }

    // 3. Status Filter
    if (filters.status) {
      result = result.filter(m => m.status === filters.status);
    }

    // 4. Location Filter
    if (filters.location) {
      result = result.filter(m => m.location === filters.location);
    }

    // 5. Sorting
    result.sort((a, b) => {
      switch (filters.sortBy) {
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'date-asc':
          return new Date(a.joinDate).getTime() - new Date(b.joinDate).getTime();
        case 'date-desc':
          return new Date(b.joinDate).getTime() - new Date(a.joinDate).getTime();
        default:
          return 0;
      }
    });

    return result;
  }, [members, filters]);

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header Panel */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>Team Directory</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Search, filter, and manage profiles for all members of the organization.
          </p>
        </div>
        <button className="add-member-btn" onClick={onAddClick}>
          <Plus size={18} />
          <span>Add Member</span>
        </button>
      </div>

      {/* Toolbar / Filters Panel */}
      <div className="glass-panel toolbar-panel">
        <div className="search-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search by name, role, email, skills..."
            value={filters.search}
            onChange={e => handleFilterChange('search', e.target.value)}
          />
        </div>

        <div className="filters-wrapper">
          {/* Department Filter */}
          <select
            className="filter-select"
            value={filters.department}
            onChange={e => handleFilterChange('department', e.target.value)}
          >
            <option value="">All Departments</option>
            <option value="Engineering">Engineering</option>
            <option value="Product">Product</option>
            <option value="Design">Design</option>
            <option value="HR">HR</option>
            <option value="Finance">Finance</option>
          </select>

          {/* Status Filter */}
          <select
            className="filter-select"
            value={filters.status}
            onChange={e => handleFilterChange('status', e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="On-site">On-site</option>
            <option value="Out of Office">Out of Office</option>
          </select>

          {/* Location Filter */}
          <select
            className="filter-select"
            value={filters.location}
            onChange={e => handleFilterChange('location', e.target.value)}
          >
            <option value="">All Locations</option>
            {uniqueLocations.map(loc => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>

          {/* Sort By Filter */}
          <select
            className="filter-select"
            value={filters.sortBy}
            onChange={e => handleFilterChange('sortBy', e.target.value)}
          >
            <option value="name-asc">Name (A-Z)</option>
            <option value="name-desc">Name (Z-A)</option>
            <option value="date-desc">Newest Joined</option>
            <option value="date-asc">Oldest Joined</option>
          </select>
        </div>

        {/* View toggles */}
        <div className="toggle-actions">
          <button
            className={`action-btn ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => setViewMode('grid')}
            title="Grid View"
          >
            <Grid size={16} />
          </button>
          <button
            className={`action-btn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => setViewMode('list')}
            title="List View"
          >
            <List size={16} />
          </button>
        </div>
      </div>

      {/* Directory Contents */}
      <div className="members-container">
        {filteredAndSortedMembers.length === 0 ? (
          <div className="glass-panel empty-state">
            <div className="empty-state-icon">
              <ShieldAlert size={32} />
            </div>
            <h3 className="empty-state-title">No members found</h3>
            <p className="empty-state-desc">
              We couldn't find any team members matching your current search queries or filter states. Try modifying your filters.
            </p>
            <button
              className="btn-cancel"
              onClick={() =>
                setFilters({
                  search: '',
                  department: '',
                  status: '',
                  location: '',
                  sortBy: 'name-asc'
                })
              }
              style={{ marginTop: '0.5rem' }}
            >
              Clear Filters
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="members-grid">
            {filteredAndSortedMembers.map(member => (
              <MemberCard
                key={member.id}
                member={member}
                onViewDetail={onViewDetail}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        ) : (
          <div className="glass-panel" style={{ overflowX: 'auto', padding: '1rem' }}>
            <table className="members-list-table">
              <thead>
                <tr className="table-header-row">
                  <th>Name & Role</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>Location</th>
                  <th>Contact Info</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAndSortedMembers.map(member => (
                  <MemberRow
                    key={member.id}
                    member={member}
                    onViewDetail={onViewDetail}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
export default MembersView;
