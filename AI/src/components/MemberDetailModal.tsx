import React, { useMemo } from 'react';
import type { TeamMember } from '../types';
import { X, Mail, Phone, Calendar, MapPin, AtSign, Briefcase } from 'lucide-react';

interface MemberDetailModalProps {
  member: TeamMember | null;
  allMembers: TeamMember[];
  isOpen: boolean;
  onClose: () => void;
  onSelectMember: (member: TeamMember) => void;
}

export const MemberDetailModal: React.FC<MemberDetailModalProps> = ({
  member,
  allMembers,
  isOpen,
  onClose,
  onSelectMember
}) => {
  if (!isOpen || !member) return null;

  // Compile reporting hierarchy chain (e.g. CEO -> VP -> Manager -> Selected Member)
  const reportingChain = useMemo(() => {
    const chain: TeamMember[] = [];
    let current: TeamMember | undefined = member;
    
    // Safety break to prevent infinite loops (max depth 10)
    let depth = 0;
    while (current && depth < 10) {
      chain.unshift(current); // Insert at beginning to reverse order at the end
      if (current.managerId) {
        const mgrId: string = current.managerId;
        current = allMembers.find(m => m.id === mgrId);
      } else {
        current = undefined;
      }
      depth++;
    }
    return chain;
  }, [member, allMembers]);

  // Find direct reports
  const directReports = useMemo(() => {
    return allMembers.filter(m => m.managerId === member.id);
  }, [member, allMembers]);

  // Find manager profile
  const managerProfile = useMemo(() => {
    if (!member.managerId) return null;
    return allMembers.find(m => m.id === member.managerId) || null;
  }, [member, allMembers]);

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'Active': return 'status-active';
      case 'Remote': return 'status-remote';
      case 'Hybrid': return 'status-hybrid';
      case 'On-site': return 'status-on-site';
      case 'Out of Office': return 'status-out-of-office';
      default: return '';
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-content-panel" 
        onClick={e => e.stopPropagation()} 
        style={{ maxWidth: '700px' }}
      >
        {/* Close Button */}
        <button className="modal-close-btn" onClick={onClose}>
          <X size={18} />
        </button>

        {/* Header Color Banner */}
        <div 
          className="detail-banner"
          style={{ background: member.avatarColor || 'var(--accent-blue)' }}
        />

        {/* Profile Card Summary */}
        <div className="detail-profile-header">
          <div className="detail-avatar-wrapper">
            <div 
              className="detail-avatar" 
              style={{ background: member.avatarColor }}
            >
              {member.avatarEmoji || member.name.charAt(0)}
            </div>
          </div>
          <h2 className="detail-name">{member.name}</h2>
          <span className="detail-role">{member.role}</span>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginTop: '0.25rem' }}>
            <span className={`dept-tag dept-${member.department}`}>
              {member.department}
            </span>
            <span className={`status-badge ${getStatusClass(member.status)}`}>
              {member.status}
            </span>
          </div>
        </div>

        {/* Body Info */}
        <div className="detail-body">
          {/* Bio Section */}
          <div className="detail-section">
            <span className="detail-section-title">About</span>
            <p className="detail-bio-text">
              {member.bio || `${member.name} is a valued member of the ${member.department} department as a ${member.role}.`}
            </p>
          </div>

          {/* Contact Details Grid */}
          <div className="detail-section">
            <span className="detail-section-title">Details & Contact</span>
            <div className="detail-info-grid">
              <div className="info-item">
                <Mail className="info-item-icon" size={16} />
                <div className="info-item-content">
                  <span className="info-item-label">Email</span>
                  <a href={`mailto:${member.email}`} className="info-item-value" style={{ textDecoration: 'none' }}>
                    {member.email}
                  </a>
                </div>
              </div>

              <div className="info-item">
                <Phone className="info-item-icon" size={16} />
                <div className="info-item-content">
                  <span className="info-item-label">Phone</span>
                  <span className="info-item-value">{member.phone || 'N/A'}</span>
                </div>
              </div>

              <div className="info-item">
                <AtSign className="info-item-icon" size={16} />
                <div className="info-item-content">
                  <span className="info-item-label">Slack Username</span>
                  <span className="info-item-value">@{member.slackUsername || member.name.toLowerCase().replace(/\s+/g, '')}</span>
                </div>
              </div>

              <div className="info-item">
                <Calendar className="info-item-icon" size={16} />
                <div className="info-item-content">
                  <span className="info-item-label">Date Joined</span>
                  <span className="info-item-value">
                    {new Date(member.joinDate).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>
              </div>

              <div className="info-item">
                <MapPin className="info-item-icon" size={16} />
                <div className="info-item-content">
                  <span className="info-item-label">Location</span>
                  <span className="info-item-value">{member.location}</span>
                </div>
              </div>

              <div className="info-item">
                <Briefcase className="info-item-icon" size={16} />
                <div className="info-item-content">
                  <span className="info-item-label">Reporting Line</span>
                  <span className="info-item-value">
                    {managerProfile ? `Reports to ${managerProfile.name}` : 'Direct Report to Board / CEO'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Current Projects */}
          {member.projects && member.projects.length > 0 && (
            <div className="detail-section">
              <span className="detail-section-title">Current Projects</span>
              <div className="detail-skills-wrapper">
                {member.projects.map(proj => (
                  <span 
                    className="detail-skill-tag" 
                    key={proj}
                    style={{ 
                      background: 'rgba(59, 130, 246, 0.08)',
                      borderColor: 'rgba(59, 130, 246, 0.2)',
                      color: 'var(--accent-blue)'
                    }}
                  >
                    {proj}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Skills Section */}
          <div className="detail-section">
            <span className="detail-section-title">Skills & Expertise</span>
            <div className="detail-skills-wrapper">
              {member.skills && member.skills.length > 0 ? (
                member.skills.map(skill => (
                  <span className="detail-skill-tag" key={skill}>
                    {skill}
                  </span>
                ))
              ) : (
                <span style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)' }}>No skills added.</span>
              )}
            </div>
          </div>

          {/* Org Tree Path Breadcrumbs */}
          <div className="detail-section">
            <span className="detail-section-title">Organizational Reporting Hierarchy</span>
            <div className="reporting-path" style={{ marginTop: '0.25rem' }}>
              {reportingChain.map((node, index) => (
                <React.Fragment key={node.id}>
                  {index > 0 && <span className="reporting-arrow">→</span>}
                  <button
                    onClick={() => onSelectMember(node)}
                    className={`reporting-node ${node.id === member.id ? 'active' : ''}`}
                    title={`View ${node.name}'s profile`}
                  >
                    <span style={{ fontSize: '0.8rem' }}>{node.name}</span>
                    <span style={{ fontSize: '0.65rem', display: 'block', color: node.id === member.id ? 'inherit' : 'var(--text-tertiary)' }}>
                      {node.role}
                    </span>
                  </button>
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Direct Reports Section (if any) */}
          {directReports.length > 0 && (
            <div className="detail-section">
              <span className="detail-section-title">Direct Reports ({directReports.length})</span>
              <div className="reporting-path" style={{ marginTop: '0.25rem' }}>
                {directReports.map((report) => (
                  <button
                    key={report.id}
                    onClick={() => onSelectMember(report)}
                    className="reporting-node"
                    title={`View ${report.name}'s profile`}
                  >
                    <span style={{ fontSize: '0.8rem' }}>{report.name}</span>
                    <span style={{ fontSize: '0.65rem', display: 'block', color: 'var(--text-tertiary)' }}>
                      {report.role}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default MemberDetailModal;
