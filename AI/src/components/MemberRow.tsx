import React from 'react';
import type { TeamMember } from '../types';
import { Mail, Phone, MapPin, Eye, Edit, Trash2 } from 'lucide-react';

interface MemberRowProps {
  member: TeamMember;
  onViewDetail: (member: TeamMember) => void;
  onEdit: (member: TeamMember) => void;
  onDelete: (id: string) => void;
}

export const MemberRow: React.FC<MemberRowProps> = ({
  member,
  onViewDetail,
  onEdit,
  onDelete
}) => {
  // Get status class for style mapping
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
    <tr className="table-member-row">
      {/* 1. Profile / Avatar & Name */}
      <td>
        <div className="table-user-info">
          <div 
            className="table-avatar" 
            style={{ 
              background: member.avatarColor || 'var(--accent-blue)',
              boxShadow: 'inset 0 0 4px rgba(0, 0, 0, 0.1)'
            }}
          >
            {member.avatarEmoji || member.name.charAt(0)}
          </div>
          <div className="table-name-wrapper">
            <span className="table-member-name">{member.name}</span>
            <span className="table-member-role">{member.role}</span>
          </div>
        </div>
      </td>

      {/* 2. Department */}
      <td>
        <span className={`dept-tag dept-${member.department}`}>
          {member.department}
        </span>
      </td>

      {/* 3. Status */}
      <td>
        <span className={`status-badge ${getStatusClass(member.status)}`}>
          {member.status}
        </span>
      </td>

      {/* 4. Location */}
      <td>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)' }}>
          <MapPin size={14} style={{ color: 'var(--text-tertiary)' }} />
          <span>{member.location}</span>
        </div>
      </td>

      {/* 5. Contact Details */}
      <td>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', fontSize: '0.8rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)' }}>
            <Mail size={12} style={{ color: 'var(--text-tertiary)' }} />
            <span>{member.email}</span>
          </div>
          {member.phone && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)' }}>
              <Phone size={12} style={{ color: 'var(--text-tertiary)' }} />
              <span>{member.phone}</span>
            </div>
          )}
        </div>
      </td>

      {/* 6. Action items */}
      <td>
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
          <button 
            className="action-btn"
            onClick={() => onViewDetail(member)}
            title="View Profile Details"
            style={{ padding: '0.5rem' }}
          >
            <Eye size={14} />
          </button>
          <button 
            className="action-btn"
            onClick={() => onEdit(member)}
            title="Edit Profile"
            style={{ padding: '0.5rem' }}
          >
            <Edit size={14} />
          </button>
          <button 
            className="action-btn card-btn-delete"
            onClick={() => onDelete(member.id)}
            title="Delete Profile"
            style={{ padding: '0.5rem' }}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </td>
    </tr>
  );
};
export default MemberRow;
