import React, { useState } from 'react';
import SkillBadge from './SkillBadge';
import './TeamMember.css';

export default function TeamMember({ 
  id, 
  name, 
  role, 
  age, 
  isAdmin, 
  skills, 
  address, 
  onFollow, 
  isFollowing, 
  onDelete, 
  onSave 
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(name);
  const [editRole, setEditRole] = useState(role);
  const [editAge, setEditAge] = useState(age);
  const [editCity, setEditCity] = useState(address.city);
  const [editCountry, setEditCountry] = useState(address.country);
  const [editSkills, setEditSkills] = useState(skills.join(', '));
  const [editIsAdmin, setEditIsAdmin] = useState(isAdmin);

  const handleSave = (e) => {
    e.preventDefault();
    if (!editName || !editRole) {
      alert("Name and Role are required!");
      return;
    }
    
    onSave(id, {
      name: editName,
      role: editRole,
      age: parseInt(editAge) || 25,
      isAdmin: editIsAdmin,
      skills: editSkills.split(',').map(s => s.trim()).filter(s => s !== ''),
      address: {
        city: editCity || 'N/A',
        country: editCountry || 'N/A'
      }
    });
    
    setIsEditing(false);
  };

  const handleCancel = () => {
    // Revert form values to original prop values
    setEditName(name);
    setEditRole(role);
    setEditAge(age);
    setEditCity(address.city);
    setEditCountry(address.country);
    setEditSkills(skills.join(', '));
    setEditIsAdmin(isAdmin);
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <form onSubmit={handleSave} className="edit-member-inline">
        <div className="edit-field">
          <label>Name:</label>
          <input 
            type="text" 
            value={editName} 
            onChange={(e) => setEditName(e.target.value)} 
            required 
          />
        </div>
        <div className="edit-field">
          <label>Role:</label>
          <input 
            type="text" 
            value={editRole} 
            onChange={(e) => setEditRole(e.target.value)} 
            required 
          />
        </div>
        
        <div className="edit-field-row">
          <div className="edit-field flex-1">
            <label>Age:</label>
            <input 
              type="number" 
              value={editAge} 
              onChange={(e) => setEditAge(e.target.value)} 
            />
          </div>
          <div className="edit-field-checkbox">
            <label>
              <input 
                type="checkbox" 
                checked={editIsAdmin} 
                onChange={(e) => setEditIsAdmin(e.target.checked)} 
              />
              Admin
            </label>
          </div>
        </div>

        <div className="edit-field-row">
          <div className="edit-field flex-1">
            <label>City:</label>
            <input 
              type="text" 
              value={editCity} 
              onChange={(e) => setEditCity(e.target.value)} 
            />
          </div>
          <div className="edit-field flex-1">
            <label>Country:</label>
            <input 
              type="text" 
              value={editCountry} 
              onChange={(e) => setEditCountry(e.target.value)} 
            />
          </div>
        </div>

        <div className="edit-field">
          <label>Skills (comma separated):</label>
          <input 
            type="text" 
            value={editSkills} 
            onChange={(e) => setEditSkills(e.target.value)} 
          />
        </div>

        <div className="edit-actions">
          <button type="submit" className="save-btn">Save</button>
          <button type="button" className="cancel-btn" onClick={handleCancel}>Cancel</button>
        </div>
      </form>
    );
  }

  // Normal static display
  return (
    <div className="team-member-info">
      <div className="member-header">
        {isAdmin && <span className="admin-badge">Admin</span>}
      </div>
      <p className="member-role"><strong>Role:</strong> {role}</p>
      <p className="member-age"><strong>Age:</strong> {age} years old</p>
      <p className="member-location">
        <strong>Location:</strong> {address.city}, {address.country}
      </p>
      
      <div className="skills-section">
        <strong>Skills:</strong>
        <div className="skills-list">
          {skills.map((skill, index) => (
            <SkillBadge key={index} skill={skill} />
          ))}
        </div>
      </div>
      
      <div className="member-actions">
        <button 
          className={`follow-btn ${isFollowing ? 'following' : ''}`} 
          onClick={() => onFollow(name)}
        >
          {isFollowing ? 'Following ✓' : 'Follow'}
        </button>

        <button 
          className="edit-btn" 
          onClick={() => setIsEditing(true)}
        >
          Edit
        </button>
        
        <button className="remove-btn" onClick={() => onDelete(id)}>
          Remove
        </button>
      </div>
    </div>
  );
}
