import React, { useState, useEffect } from 'react';
import type { TeamMember } from '../types';
import { X, Sparkles } from 'lucide-react';

interface MemberFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (memberData: Omit<TeamMember, 'id'> & { id?: string }) => void;
  memberToEdit: TeamMember | null;
  allMembers: TeamMember[];
}

const AVATAR_COLORS = [
  'linear-gradient(135deg, #f6d365 0%, #fda085 100%)', // Gold/Peach
  'linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)', // Mint/Sky
  'linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)', // Blue ice
  'linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)', // Lavender/Blue
  'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)', // Coral pink
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', // Hot pink/Yellow
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', // Ocean blue
  'linear-gradient(135deg, #30cfd0 0%, #330867 100%)', // Teal/Indigo
];

const AVATAR_EMOJIS = ['🧑‍💻', '👩‍💻', '👨‍💼', '👩‍💼', '🎨', '🧔', '👩', '🧑', '👾', '🦊', '🦁', '🚀'];

export const MemberFormModal: React.FC<MemberFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  memberToEdit,
  allMembers
}) => {
  const [formData, setFormData] = useState({
    name: '',
    role: '',
    email: '',
    phone: '',
    department: 'Engineering' as TeamMember['department'],
    location: '',
    status: 'Active' as TeamMember['status'],
    joinDate: new Date('2026-07-03').toISOString().split('T')[0], // Default to current time date
    skills: '',
    bio: '',
    managerId: '',
    avatarColor: AVATAR_COLORS[0],
    avatarEmoji: AVATAR_EMOJIS[0],
    slackUsername: '',
    projects: ''
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Sync with member to edit
  useEffect(() => {
    if (memberToEdit) {
      setFormData({
        name: memberToEdit.name,
        role: memberToEdit.role,
        email: memberToEdit.email,
        phone: memberToEdit.phone || '',
        department: memberToEdit.department,
        location: memberToEdit.location,
        status: memberToEdit.status,
        joinDate: memberToEdit.joinDate,
        skills: memberToEdit.skills ? memberToEdit.skills.join(', ') : '',
        bio: memberToEdit.bio || '',
        managerId: memberToEdit.managerId || '',
        avatarColor: memberToEdit.avatarColor || AVATAR_COLORS[0],
        avatarEmoji: memberToEdit.avatarEmoji || AVATAR_EMOJIS[0],
        slackUsername: memberToEdit.slackUsername || '',
        projects: memberToEdit.projects ? memberToEdit.projects.join(', ') : ''
      });
    } else {
      // Set default for adding
      setFormData({
        name: '',
        role: '',
        email: '',
        phone: '',
        department: 'Engineering',
        location: '',
        status: 'Active',
        joinDate: new Date('2026-07-03').toISOString().split('T')[0],
        skills: '',
        bio: '',
        managerId: '',
        avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
        avatarEmoji: AVATAR_EMOJIS[Math.floor(Math.random() * AVATAR_EMOJIS.length)],
        slackUsername: '',
        projects: ''
      });
    }
    setErrors({});
  }, [memberToEdit, isOpen]);

  if (!isOpen) return null;

  // Filter manager options to prevent cycles (cannot report to self or reports)
  const managerOptions = allMembers.filter(m => {
    if (!memberToEdit) return true;
    return m.id !== memberToEdit.id; // Exclude self
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error
    if (errors[name]) {
      setErrors(prev => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  const selectColor = (color: string) => {
    setFormData(prev => ({ ...prev, avatarColor: color }));
  };

  const selectEmoji = (emoji: string) => {
    setFormData(prev => ({ ...prev, avatarEmoji: emoji }));
  };

  const validate = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.name.trim()) newErrors.name = 'Full name is required';
    else if (formData.name.trim().length < 2) newErrors.name = 'Name must be at least 2 characters';

    if (!formData.role.trim()) newErrors.role = 'Job title/role is required';
    
    if (!formData.email.trim()) newErrors.email = 'Email address is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.location.trim()) newErrors.location = 'Work location is required';
    if (!formData.joinDate) newErrors.joinDate = 'Join date is required';

    if (formData.phone.trim() && !/^\+?[0-9\s-()]{7,20}$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number (min 7 digits)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    // Parse skills and projects comma-separated inputs
    const skillsArray = formData.skills
      ? formData.skills.split(',').map(s => s.trim()).filter(Boolean)
      : [];
    
    const projectsArray = formData.projects
      ? formData.projects.split(',').map(p => p.trim()).filter(Boolean)
      : [];

    const finalData = {
      ...(memberToEdit ? { id: memberToEdit.id } : {}),
      name: formData.name.trim(),
      role: formData.role.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      department: formData.department,
      location: formData.location.trim(),
      status: formData.status,
      joinDate: formData.joinDate,
      skills: skillsArray,
      bio: formData.bio.trim(),
      managerId: formData.managerId || undefined,
      avatarColor: formData.avatarColor,
      avatarEmoji: formData.avatarEmoji,
      slackUsername: formData.slackUsername.trim() || undefined,
      projects: projectsArray
    };

    onSave(finalData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-content-panel animate-scale-in" 
        onClick={e => e.stopPropagation()}
        style={{ maxWidth: '620px' }}
      >
        {/* Header */}
        <div className="form-header">
          <h2 className="form-title">
            {memberToEdit ? 'Edit Team Member Profile' : 'Add New Team Member'}
          </h2>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="form-body">
            {/* Row 1: Name & Role */}
            <div className="form-row-2col">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input
                  type="text"
                  name="name"
                  className="form-input"
                  placeholder="e.g. Sarah Chen"
                  value={formData.name}
                  onChange={handleInputChange}
                />
                {errors.name && <span className="form-error-msg">{errors.name}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Job Title *</label>
                <input
                  type="text"
                  name="role"
                  className="form-input"
                  placeholder="e.g. Frontend Developer"
                  value={formData.role}
                  onChange={handleInputChange}
                />
                {errors.role && <span className="form-error-msg">{errors.role}</span>}
              </div>
            </div>

            {/* Row 2: Email & Phone */}
            <div className="form-row-2col">
              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  className="form-input"
                  placeholder="e.g. sarah.chen@company.com"
                  value={formData.email}
                  onChange={handleInputChange}
                />
                {errors.email && <span className="form-error-msg">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="text"
                  name="phone"
                  className="form-input"
                  placeholder="e.g. +1 (555) 019-2834"
                  value={formData.phone}
                  onChange={handleInputChange}
                />
                {errors.phone && <span className="form-error-msg">{errors.phone}</span>}
              </div>
            </div>

            {/* Row 3: Department & Manager */}
            <div className="form-row-2col">
              <div className="form-group">
                <label className="form-label">Department *</label>
                <select
                  name="department"
                  className="form-select"
                  value={formData.department}
                  onChange={handleInputChange}
                >
                  <option value="Engineering">Engineering</option>
                  <option value="Product">Product</option>
                  <option value="Design">Design</option>
                  <option value="HR">HR</option>
                  <option value="Finance">Finance</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Direct Manager</label>
                <select
                  name="managerId"
                  className="form-select"
                  value={formData.managerId}
                  onChange={handleInputChange}
                >
                  <option value="">No Manager (Independent / CEO)</option>
                  {managerOptions.map(m => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.role})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Row 4: Status & Location */}
            <div className="form-row-2col">
              <div className="form-group">
                <label className="form-label">Work Status *</label>
                <select
                  name="status"
                  className="form-select"
                  value={formData.status}
                  onChange={handleInputChange}
                >
                  <option value="Active">Active</option>
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="On-site">On-site</option>
                  <option value="Out of Office">Out of Office</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Location *</label>
                <input
                  type="text"
                  name="location"
                  className="form-input"
                  placeholder="e.g. San Francisco, CA"
                  value={formData.location}
                  onChange={handleInputChange}
                />
                {errors.location && <span className="form-error-msg">{errors.location}</span>}
              </div>
            </div>

            {/* Row 5: Join Date & Slack */}
            <div className="form-row-2col">
              <div className="form-group">
                <label className="form-label">Join Date *</label>
                <input
                  type="date"
                  name="joinDate"
                  className="form-input"
                  value={formData.joinDate}
                  onChange={handleInputChange}
                />
                {errors.joinDate && <span className="form-error-msg">{errors.joinDate}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Slack Username</label>
                <input
                  type="text"
                  name="slackUsername"
                  className="form-input"
                  placeholder="e.g. sarahc"
                  value={formData.slackUsername}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            {/* Avatar Color Selector */}
            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Sparkles size={14} style={{ color: 'var(--accent-yellow)' }} />
                <span>Avatar Backdrop Gradient</span>
              </label>
              <div className="avatar-selector">
                {AVATAR_COLORS.map((color, idx) => (
                  <div
                    key={idx}
                    className={`avatar-select-item ${formData.avatarColor === color ? 'selected' : ''}`}
                    style={{ background: color }}
                    onClick={() => selectColor(color)}
                  />
                ))}
              </div>
            </div>

            {/* Avatar Emoji Selector */}
            <div className="form-group">
              <label className="form-label">Avatar Emoji</label>
              <div className="avatar-selector" style={{ background: 'var(--input-bg)', padding: '0.75rem', borderRadius: 'var(--radius-md)' }}>
                {AVATAR_EMOJIS.map((emoji, idx) => (
                  <div
                    key={idx}
                    className={`avatar-select-item ${formData.avatarEmoji === emoji ? 'selected' : ''}`}
                    onClick={() => selectEmoji(emoji)}
                    style={{ background: 'transparent' }}
                  >
                    {emoji}
                  </div>
                ))}
              </div>
            </div>

            {/* Skills Input */}
            <div className="form-group">
              <label className="form-label">Skills & Keywords (comma-separated)</label>
              <input
                type="text"
                name="skills"
                className="form-input"
                placeholder="React, TypeScript, CSS Grid, SEO"
                value={formData.skills}
                onChange={handleInputChange}
              />
            </div>

            {/* Projects Input */}
            <div className="form-group">
              <label className="form-label">Current Projects (comma-separated)</label>
              <input
                type="text"
                name="projects"
                className="form-input"
                placeholder="Core Platform, Design System v2"
                value={formData.projects}
                onChange={handleInputChange}
              />
            </div>

            {/* Bio Input */}
            <div className="form-group">
              <label className="form-label">Biography</label>
              <textarea
                name="bio"
                className="form-textarea"
                placeholder="Write a brief professional summary..."
                value={formData.bio}
                onChange={handleInputChange}
              />
            </div>
          </div>

          {/* Form Footer */}
          <div className="form-footer">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-submit">
              {memberToEdit ? 'Save Changes' : 'Create Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
export default MemberFormModal;
