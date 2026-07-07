import React, { useState } from 'react';
import teamData from './data/team';
import Section from './components/Section/Section';
import Card from './components/Card/Card';
import TeamMember from './components/TeamMember/TeamMember';
import './App.css';

function App() {
  // 1. State for managing members list
  const [members, setMembers] = useState(teamData);

  // 2. State for search term
  const [searchTerm, setSearchTerm] = useState('');

  // 3. State for tracking followed members
  const [followedMembers, setFollowedMembers] = useState([]);

  // 4. State for toggling the Add Member form visibility
  const [showAddForm, setShowAddForm] = useState(false);

  // 5. Individual states for new member form inputs
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [age, setAge] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [skills, setSkills] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  // Follow handler
  const handleFollow = (memberName) => {
    console.log(`Following: ${memberName}`);
    if (followedMembers.includes(memberName)) {
      setFollowedMembers(followedMembers.filter((n) => n !== memberName));
    } else {
      setFollowedMembers([...followedMembers, memberName]);
    }
  };

  // Delete handler (uses ID)
  const handleDelete = (id) => {
    const targetMember = members.find(m => m.id === id);
    if (targetMember && window.confirm(`Are you sure you want to remove ${targetMember.name}?`)) {
      setMembers(members.filter((m) => m.id !== id));
    }
  };

  // Update/Edit member handler
  const handleUpdateMember = (id, updatedFields) => {
    setMembers(members.map(member => {
      if (member.id === id) {
        return { ...member, ...updatedFields };
      }
      return member;
    }));
  };

  // Add Member Form submission
  const handleAddMember = (e) => {
    e.preventDefault();
    if (!name || !role) {
      alert("Name and Role are required!");
      return;
    }

    const newMember = {
      id: Date.now(), // Generate unique ID
      name: name,
      role: role,
      age: parseInt(age) || 25,
      isAdmin: isAdmin,
      skills: skills.split(',').map(s => s.trim()).filter(s => s !== ''),
      address: {
        city: city || 'N/A',
        country: country || 'N/A'
      }
    };

    setMembers([...members, newMember]);

    // Clear inputs and hide form
    setName('');
    setRole('');
    setAge('');
    setCity('');
    setCountry('');
    setSkills('');
    setIsAdmin(false);
    setShowAddForm(false);
  };

  // Filter members based on search term
  const filteredMembers = members.filter((member) => {
    const term = searchTerm.toLowerCase();
    return (
      member.name.toLowerCase().includes(term) ||
      member.role.toLowerCase().includes(term) ||
      member.skills.some((skill) => skill.toLowerCase().includes(term))
    );
  });

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Team Profile Directory</h1>
        <p className="app-subtitle">Manage and search your team members</p>
      </header>

      {/* Control bar: Search Input and Toggle Add Member Form */}
      <div className="control-bar">
        <input
          type="text"
          placeholder="Search by name, role, or skill..."
          className="search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button 
          className="toggle-form-btn"
          onClick={() => setShowAddForm(!showAddForm)}
        >
          {showAddForm ? 'Cancel Add' : 'Add New Member'}
        </button>
      </div>

      {/* Add New Member Form */}
      {showAddForm && (
        <form className="add-member-form" onSubmit={handleAddMember}>
          <h3>Add New Team Member</h3>
          <div className="form-group">
            <input
              type="text"
              placeholder="Full Name (required)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <input
              type="text"
              placeholder="Role (e.g., React Developer, required)"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <input
              type="number"
              placeholder="Age"
              value={age}
              onChange={(e) => setAge(e.target.value)}
            />
            <input
              type="text"
              placeholder="Skills (comma-separated: HTML, CSS, React)"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
            />
          </div>
          <div className="form-group">
            <input
              type="text"
              placeholder="City"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
            <input
              type="text"
              placeholder="Country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
            />
          </div>
          <div className="form-checkbox">
            <label>
              <input
                type="checkbox"
                checked={isAdmin}
                onChange={(e) => setIsAdmin(e.target.checked)}
              />
              Is Administrative Member (Admin)
            </label>
          </div>
          <button type="submit" className="submit-btn">Submit Member</button>
        </form>
      )}

      {/* Directory Section */}
      <Section title="Directory Profiles">
        {filteredMembers.length > 0 ? (
          filteredMembers.map((member) => (
            <Card key={member.id} title={member.name}>
              <TeamMember
                id={member.id}
                name={member.name}
                role={member.role}
                age={member.age}
                isAdmin={member.isAdmin}
                skills={member.skills}
                address={member.address}
                onFollow={handleFollow}
                isFollowing={followedMembers.includes(member.name)}
                onDelete={handleDelete}
                onSave={handleUpdateMember}
              />
            </Card>
          ))
        ) : (
          <p className="no-results">No team members match your search criteria.</p>
        )}
      </Section>
    </div>
  );
}

export default App;
