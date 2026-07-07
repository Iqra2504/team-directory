import React from 'react';
import type { TeamMember } from '../types';
import { Mail, MapPin, Edit, Trash2, Eye } from 'lucide-react';

interface MemberCardProps {
  member: TeamMember;
  onViewDetail: (member: TeamMember) => void;
  onEdit: (member: TeamMember) => void;
  onDelete: (id: string) => void;
}

export const MemberCard: React.FC<MemberCardProps> = ({
  member,
  onViewDetail,
  onEdit,
  onDelete
}) => {
  // Get primary status class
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
    <div className="glass-panel member-card glass-panel-hover">
      {/* Visual Accent Top Bar */}
      <div 
        className="card-top-decorator" 
        style={{ background: member.avatarColor || 'var(--accent-blue)' }} 
      />

      {/* Avatar Section */}
      <div className="member-avatar-wrapper">
        <div 
          className="member-avatar" 
          style={{ background: member.avatarColor }}
        >
          {member.avatarEmoji || member.name.charAt(0)}
        </div>
        <div 
          className={`card-status-indicator ${getStatusClass(member.status)}`}
          title={`Status: ${member.status}`}
        />
      </div>

      {/* Title & Info */}
      <h3 className="member-name">{member.name}</h3>
      <span className="member-role">{member.role}</span>
      <span className={`dept-tag dept-${member.department}`}>
        {member.department}
      </span>

      {/* Quick metadata */}
      <div className="member-card-meta">
        <div className="meta-row">
          <Mail size={14} />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {member.email}
          </span>
        </div>
        <div className="meta-row">
          <MapPin size={14} />
          <span>{member.location}</span>
        </div>
      </div>

      {/* Skills tags list */}
      <div className="card-skills">
        {member.skills.slice(0, 3).map(skill => (
          <span className="skill-tag" key={skill}>{skill}</span>
        ))}
        {member.skills.length > 3 && (
          <span className="skill-tag" style={{ background: 'var(--border-color)', fontWeight: 600 }}>
            +{member.skills.length - 3}
          </span>
        )}
      </div>

      {/* Interactive Actions */}
      <div className="card-actions">
        <button 
          className="card-btn card-btn-primary"
          onClick={() => onViewDetail(member)}
          title="View full profile"
        >
          <Eye size={14} />
          <span>Profile</span>
        </button>
        <button 
          className="card-btn"
          onClick={() => onEdit(member)}
          title="Edit member"
        >
          <Edit size={14} />
        </button>
        <button 
          className="card-btn card-btn-delete"
          onClick={() => onDelete(member.id)}
          title="Delete member"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
};
export default MemberCard;
