import React from 'react';
import type { TeamMember, Activity, FilterState } from '../types';
import { Users, MapPin, Briefcase, Calendar, MessageSquare, AlertCircle, ArrowUpRight } from 'lucide-react';

interface DashboardProps {
  members: TeamMember[];
  activities: Activity[];
  onViewMembers: (filters?: Partial<FilterState>) => void;
  onViewMemberDetail: (member: TeamMember) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  members, 
  activities, 
  onViewMembers,
  onViewMemberDetail
}) => {
  // 1. KPI Calculations
  const totalHeadcount = members.length;
  const remoteCount = members.filter(m => m.status === 'Remote').length;
  const activeProjects = Array.from(
    new Set(members.flatMap(m => m.projects || []))
  ).length;

  const calculateAverageTenure = () => {
    if (members.length === 0) return '0.0';
    const currentDate = new Date('2026-07-03'); // Setting target relative to environment date
    const totalTenure = members.reduce((acc, m) => {
      const join = new Date(m.joinDate);
      const diffTime = Math.abs(currentDate.getTime() - join.getTime());
      const diffYears = diffTime / (1000 * 60 * 60 * 24 * 365.25);
      return acc + (isNaN(diffYears) ? 0 : diffYears);
    }, 0);
    return (totalTenure / members.length).toFixed(1);
  };

  const averageTenure = calculateAverageTenure();

  // 2. Department distribution calculations
  const deptCounts: { [key: string]: number } = {};
  members.forEach(m => {
    deptCounts[m.department] = (deptCounts[m.department] || 0) + 1;
  });

  const departmentColors: { [key: string]: string } = {
    Engineering: 'var(--accent-blue)',
    Product: 'var(--accent-purple)',
    Design: 'var(--accent-pink)',
    HR: 'var(--accent-green)',
    Finance: 'var(--accent-yellow)',
  };

  const departmentData = Object.keys(departmentColors).map(dept => ({
    name: dept,
    count: deptCounts[dept] || 0,
    percentage: totalHeadcount > 0 ? ((deptCounts[dept] || 0) / totalHeadcount) * 100 : 0,
    color: departmentColors[dept],
  })).sort((a, b) => b.count - a.count);

  // 3. Work status distribution calculations
  const statusCounts = {
    Active: 0,
    Remote: 0,
    Hybrid: 0,
    'On-site': 0,
    'Out of Office': 0,
  };

  members.forEach(m => {
    if (m.status in statusCounts) {
      statusCounts[m.status as keyof typeof statusCounts]++;
    }
  });

  const statusColors = {
    Active: '#10b981',        // Green
    Remote: '#3b82f6',        // Blue
    Hybrid: '#8b5cf6',        // Purple
    'On-site': '#f59e0b',      // Yellow
    'Out of Office': '#ef4444' // Red
  };

  const statusData = Object.keys(statusColors).map(status => {
    const key = status as keyof typeof statusCounts;
    return {
      name: status,
      count: statusCounts[key],
      percentage: totalHeadcount > 0 ? (statusCounts[key] / totalHeadcount) * 100 : 0,
      color: statusColors[key],
    };
  });

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Overview</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Welcome back! Here is a summary of your team's composition and active workflows.
        </p>
      </div>

      {/* KPI Section */}
      <div className="dashboard-grid">
        <div 
          className="glass-panel kpi-card glass-panel-hover" 
          style={{ cursor: 'pointer' }}
          onClick={() => onViewMembers({ department: '', status: '', location: '', search: '' })}
          title="View all team members"
        >
          <div className="kpi-icon-wrapper" style={{ background: 'linear-gradient(135deg, var(--accent-blue) 0%, var(--accent-purple) 100%)' }}>
            <Users size={24} />
          </div>
          <div className="kpi-details">
            <span className="kpi-label">Headcount</span>
            <span className="kpi-value">{totalHeadcount}</span>
          </div>
        </div>

        <div 
          className="glass-panel kpi-card glass-panel-hover" 
          style={{ cursor: 'pointer' }}
          onClick={() => onViewMembers({ status: 'Remote' })}
          title="Filter by Fully Remote"
        >
          <div className="kpi-icon-wrapper" style={{ background: 'linear-gradient(135deg, var(--accent-purple) 0%, var(--accent-pink) 100%)' }}>
            <MapPin size={24} />
          </div>
          <div className="kpi-details">
            <span className="kpi-label">Fully Remote</span>
            <span className="kpi-value">{remoteCount}</span>
          </div>
        </div>

        <div 
          className="glass-panel kpi-card glass-panel-hover" 
          style={{ cursor: 'pointer' }}
          onClick={() => onViewMembers({})} 
          title="View all members and projects"
        >
          <div className="kpi-icon-wrapper" style={{ background: 'linear-gradient(135deg, var(--accent-pink) 0%, var(--accent-yellow) 100%)' }}>
            <Briefcase size={24} />
          </div>
          <div className="kpi-details">
            <span className="kpi-label">Active Projects</span>
            <span className="kpi-value">{activeProjects}</span>
          </div>
        </div>

        <div 
          className="glass-panel kpi-card glass-panel-hover" 
          style={{ cursor: 'pointer' }}
          onClick={() => onViewMembers({ sortBy: 'date-asc' })}
          title="Sort members by longest tenure"
        >
          <div className="kpi-icon-wrapper" style={{ background: 'linear-gradient(135deg, var(--accent-green) 0%, #84fab0 100%)' }}>
            <Calendar size={24} />
          </div>
          <div className="kpi-details">
            <span className="kpi-label">Avg. Tenure</span>
            <span className="kpi-value">{averageTenure} yr</span>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="dashboard-charts">
        {/* Department Breakdown */}
        <div className="glass-panel chart-card">
          <div className="chart-header">
            <h3 className="chart-title">Department Distribution</h3>
            <button 
              onClick={() => onViewMembers()}
              style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--accent-blue)', fontSize: '0.85rem', fontWeight: 600 }}
            >
              View Members <ArrowUpRight size={16} />
            </button>
          </div>
          <div className="bar-chart-container">
            {departmentData.map(dept => (
              <div 
                className="bar-row" 
                key={dept.name}
                style={{ 
                  cursor: 'pointer', 
                  padding: '0.35rem 0.5rem', 
                  borderRadius: 'var(--radius-sm)', 
                  transition: 'background-color var(--transition-fast)' 
                }}
                onClick={() => onViewMembers({ department: dept.name as TeamMember['department'] })}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--input-bg)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                title={`Filter by ${dept.name}`}
              >
                <span className="bar-label">{dept.name}</span>
                <div className="bar-wrapper">
                  <div 
                    className="bar-fill" 
                    style={{ 
                      width: `${dept.percentage}%`, 
                      background: dept.color 
                    }}
                  />
                </div>
                <span className="bar-value">{dept.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Work Status Ring/Distribution */}
        <div className="glass-panel chart-card">
          <div className="chart-header">
            <h3 className="chart-title">Work Status</h3>
          </div>
          
          <div className="donut-chart-wrapper">
            {/* Visual Segments Bar */}
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div 
                style={{ 
                  height: '20px', 
                  borderRadius: 'var(--radius-full)', 
                  display: 'flex', 
                  overflow: 'hidden', 
                  background: 'var(--input-bg)',
                  boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.1)' 
                }}
              >
                {statusData.map(status => status.percentage > 0 ? (
                  <div 
                    key={status.name}
                    style={{ 
                      width: `${status.percentage}%`, 
                      backgroundColor: status.color,
                      height: '100%',
                      transition: 'width var(--transition-normal)',
                      cursor: 'pointer'
                    }}
                    onClick={() => onViewMembers({ status: status.name })}
                    title={`${status.name}: ${status.count} (${status.percentage.toFixed(0)}%) - Click to filter`}
                  />
                ) : null)}
              </div>

              <div className="chart-legend">
                {statusData.map(status => (
                  <div 
                    className="legend-item" 
                    key={status.name}
                    style={{ 
                      cursor: 'pointer', 
                      padding: '0.35rem 0.5rem', 
                      borderRadius: 'var(--radius-sm)', 
                      transition: 'background-color var(--transition-fast)' 
                    }}
                    onClick={() => onViewMembers({ status: status.name })}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--input-bg)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    title={`Filter by ${status.name}`}
                  >
                    <div className="legend-color" style={{ backgroundColor: status.color }} />
                    <span style={{ textTransform: 'capitalize' }}>
                      {status.name}: <strong>{status.count}</strong>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Activity Feed Section */}
      <div className="glass-panel activity-card">
        <h3 className="chart-title">Recent Activity</h3>
        {activities.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2rem', gap: '0.5rem', color: 'var(--text-tertiary)' }}>
            <AlertCircle size={28} />
            <span style={{ fontSize: '0.9rem' }}>No activity logged yet. Add or edit members to see updates.</span>
          </div>
        ) : (
          <div className="activity-list">
            {activities.map(activity => {
              let iconColor = 'var(--accent-blue)';
              let bgLight = 'rgba(59, 130, 246, 0.1)';
              if (activity.type === 'add') {
                iconColor = '#10b981';
                bgLight = 'rgba(16, 185, 129, 0.1)';
              } else if (activity.type === 'delete') {
                iconColor = '#ef4444';
                bgLight = 'rgba(239, 68, 68, 0.1)';
              } else if (activity.type === 'status') {
                iconColor = '#8b5cf6';
                bgLight = 'rgba(139, 92, 246, 0.1)';
              }

              const relatedMember = members.find(
                m => m.id === activity.memberId || m.name === activity.memberName
              );
              const isClickable = !!relatedMember && activity.type !== 'delete';

              return (
                <div 
                  className={`activity-item ${isClickable ? 'glass-panel-hover' : ''}`} 
                  key={activity.id}
                  style={isClickable ? { 
                    cursor: 'pointer',
                    transition: 'transform var(--transition-fast), background-color var(--transition-fast)'
                  } : undefined}
                  onClick={isClickable ? () => onViewMemberDetail(relatedMember) : undefined}
                  title={isClickable ? `View ${relatedMember.name}'s profile` : undefined}
                >
                  <div className="activity-icon-wrapper" style={{ backgroundColor: bgLight, color: iconColor }}>
                    <MessageSquare size={16} />
                  </div>
                  <div className="activity-content">
                    <span className="activity-text">{activity.message}</span>
                    <span className="activity-time">
                      {new Date(activity.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(activity.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
export default Dashboard;
