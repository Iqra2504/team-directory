import React, { useState, useMemo, useRef } from 'react';
import type { TeamMember } from '../types';
import { ChevronDown, ChevronRight, HelpCircle, ZoomIn, ZoomOut, RotateCcw, Network, List } from 'lucide-react';

interface OrgChartProps {
  members: TeamMember[];
  onViewDetail: (member: TeamMember) => void;
}

// 1. Horizontal Diagram Node Component
interface TreeNodeProps {
  member: TeamMember;
  allMembers: TeamMember[];
  onViewDetail: (member: TeamMember) => void;
  expandedNodes: { [key: string]: boolean };
  toggleExpand: (id: string) => void;
}

const TreeNode: React.FC<TreeNodeProps> = ({
  member,
  allMembers,
  onViewDetail,
  expandedNodes,
  toggleExpand
}) => {
  const children = useMemo(() => {
    return allMembers.filter(m => m.managerId === member.id);
  }, [member.id, allMembers]);

  const hasChildren = children.length > 0;
  const isExpanded = expandedNodes[member.id] !== false; // Default to expanded

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return '#10b981';
      case 'Remote': return '#3b82f6';
      case 'Hybrid': return '#8b5cf6';
      case 'On-site': return '#f59e0b';
      case 'Out of Office': return '#ef4444';
      default: return 'var(--text-tertiary)';
    }
  };

  const getDeptColor = (dept: string) => {
    switch (dept) {
      case 'Engineering': return 'var(--accent-blue)';
      case 'Product': return 'var(--accent-purple)';
      case 'Design': return 'var(--accent-pink)';
      case 'HR': return 'var(--accent-green)';
      case 'Finance': return 'var(--accent-yellow)';
      default: return 'var(--text-secondary)';
    }
  };

  return (
    <div className={`org-node-wrapper ${!hasChildren || !isExpanded ? 'has-no-children' : ''}`}>
      {/* Node Box */}
      <div 
        className="glass-panel org-node glass-panel-hover" 
        onClick={() => onViewDetail(member)}
        style={{ borderLeftColor: getDeptColor(member.department) }}
      >
        <div 
          className="org-node-avatar" 
          style={{ 
            background: member.avatarColor || 'var(--accent-blue)',
            border: `2px solid ${getStatusColor(member.status)}`
          }}
        >
          {member.avatarEmoji || member.name.charAt(0)}
        </div>
        <div className="org-node-details">
          <span className="org-node-name" title={member.name}>{member.name}</span>
          <span className="org-node-role" title={member.role}>{member.role}</span>
          <span 
            className="org-node-dept" 
            style={{ color: getDeptColor(member.department) }}
          >
            {member.department}
          </span>
        </div>

        {/* Expand/Collapse Trigger */}
        {hasChildren && (
          <button 
            className="org-node-toggle"
            onClick={(e) => {
              e.stopPropagation();
              toggleExpand(member.id);
            }}
          >
            {isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          </button>
        )}
      </div>

      {/* Children Nodes */}
      {hasChildren && isExpanded && (
        <div className="org-children">
          {children.map(child => (
            <TreeNode
              key={child.id}
              member={child}
              allMembers={allMembers}
              onViewDetail={onViewDetail}
              expandedNodes={expandedNodes}
              toggleExpand={toggleExpand}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// 2. Compact Vertical Directory List Node Component (For mobile & wide-team flexibility)
interface DirectoryNodeProps {
  member: TeamMember;
  allMembers: TeamMember[];
  onViewDetail: (member: TeamMember) => void;
  expandedNodes: { [key: string]: boolean };
  toggleExpand: (id: string) => void;
  level: number;
}

const DirectoryNode: React.FC<DirectoryNodeProps> = ({
  member,
  allMembers,
  onViewDetail,
  expandedNodes,
  toggleExpand,
  level
}) => {
  const children = useMemo(() => {
    return allMembers.filter(m => m.managerId === member.id);
  }, [member.id, allMembers]);

  const hasChildren = children.length > 0;
  const isExpanded = expandedNodes[member.id] !== false;

  const getDeptColor = (dept: string) => {
    switch (dept) {
      case 'Engineering': return 'var(--accent-blue)';
      case 'Product': return 'var(--accent-purple)';
      case 'Design': return 'var(--accent-pink)';
      case 'HR': return 'var(--accent-green)';
      case 'Finance': return 'var(--accent-yellow)';
      default: return 'var(--text-secondary)';
    }
  };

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
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
      {/* Row Item Box */}
      <div 
        className="glass-panel"
        style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '1rem',
          padding: '0.75rem 1rem', 
          marginLeft: `${level * 24}px`,
          marginBottom: '0.5rem',
          borderLeft: `4px solid ${getDeptColor(member.department)}`,
          cursor: 'pointer',
          position: 'relative',
          flexWrap: 'wrap'
        }}
        onClick={() => onViewDetail(member)}
      >
        {/* Indentation line connectors */}
        {level > 0 && (
          <div 
            style={{
              position: 'absolute',
              left: '-16px',
              top: '50%',
              width: '16px',
              height: '2px',
              backgroundColor: 'var(--border-color)'
            }}
          />
        )}

        {/* Expand/Collapse Trigger */}
        <div style={{ width: '20px', display: 'flex', justifyContent: 'center' }}>
          {hasChildren && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleExpand(member.id);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-secondary)',
                padding: '0.2rem',
                borderRadius: '50%',
                background: 'var(--input-bg)'
              }}
            >
              {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>
          )}
        </div>

        {/* Avatar */}
        <div 
          style={{ 
            width: '36px', 
            height: '36px', 
            borderRadius: '50%', 
            background: member.avatarColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1rem',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          {member.avatarEmoji || member.name.charAt(0)}
        </div>

        {/* Name and Role */}
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: '120px' }}>
          <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{member.name}</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{member.role}</span>
        </div>

        {/* Meta badges */}
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <span className={`dept-tag dept-${member.department}`} style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem' }}>
            {member.department}
          </span>
          <span className={`status-badge ${getStatusClass(member.status)}`} style={{ fontSize: '0.65rem', padding: '0.15rem 0.4rem', border: 'none' }}>
            {member.status}
          </span>
        </div>
      </div>

      {/* Children Renderer */}
      {hasChildren && isExpanded && (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {children.map(child => (
            <DirectoryNode
              key={child.id}
              member={child}
              allMembers={allMembers}
              onViewDetail={onViewDetail}
              expandedNodes={expandedNodes}
              toggleExpand={toggleExpand}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// 3. Main Org Chart Component
export const OrgChart: React.FC<OrgChartProps> = ({ members, onViewDetail }) => {
  const [layout, setLayout] = useState<'diagram' | 'directory'>('diagram');
  const [zoom, setZoom] = useState(1);

  // Drag-to-scroll panning states
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [startY, setStartY] = useState(0);
  const [scrollLeftState, setScrollLeftState] = useState(0);
  const [scrollTopState, setScrollTopState] = useState(0);

  // Track node expansion states (default: expanded)
  const [expandedNodes, setExpandedNodes] = useState<{ [key: string]: boolean }>({});

  const toggleExpand = (id: string) => {
    setExpandedNodes(prev => ({
      ...prev,
      [id]: prev[id] === false
    }));
  };

  // Find root members
  const rootMembers = useMemo(() => {
    return members.filter(m => {
      if (!m.managerId) return true;
      return !members.some(other => other.id === m.managerId);
    });
  }, [members]);

  // Drag-to-scroll mouse handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (layout !== 'diagram' || !containerRef.current) return;
    if (e.button !== 0) return; // Only left click drags
    setIsDragging(true);
    setStartX(e.pageX - containerRef.current.offsetLeft);
    setStartY(e.pageY - containerRef.current.offsetTop);
    setScrollLeftState(containerRef.current.scrollLeft);
    setScrollTopState(containerRef.current.scrollTop);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !containerRef.current) return;
    e.preventDefault();
    const x = e.pageX - containerRef.current.offsetLeft;
    const y = e.pageY - containerRef.current.offsetTop;
    const walkX = (x - startX) * 1.25; // Drag speed multiplier
    const walkY = (y - startY) * 1.25;
    containerRef.current.scrollLeft = scrollLeftState - walkX;
    containerRef.current.scrollTop = scrollTopState - walkY;
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  // Zoom helpers
  const zoomIn = () => setZoom(prev => Math.min(prev + 0.1, 1.5));
  const zoomOut = () => setZoom(prev => Math.max(prev - 0.1, 0.5));
  const zoomReset = () => setZoom(1);

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%' }}>
      {/* Header and Toolbar Panel */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>Organization Chart</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Visualize company hierarchy reporting lines and click on any node to view full profiles.
          </p>
        </div>

        {/* Layout & Control Buttons */}
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          {/* Layout Toggle */}
          <div className="toggle-actions" style={{ background: 'var(--input-bg)', padding: '2px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <button
              onClick={() => setLayout('diagram')}
              className={`action-btn ${layout === 'diagram' ? 'active' : ''}`}
              title="Tree Diagram View"
              style={{ padding: '0.5rem 0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.85rem' }}
            >
              <Network size={16} />
              <span>Diagram</span>
            </button>
            <button
              onClick={() => setLayout('directory')}
              className={`action-btn ${layout === 'directory' ? 'active' : ''}`}
              title="Compact Directory List View"
              style={{ padding: '0.5rem 0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.85rem' }}
            >
              <List size={16} />
              <span>Directory</span>
            </button>
          </div>

          {/* Zoom controls (Only visible in Diagram Mode) */}
          {layout === 'diagram' && (
            <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center', background: 'var(--input-bg)', padding: '2px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <button onClick={zoomOut} className="action-btn" title="Zoom Out" style={{ padding: '0.5rem' }}>
                <ZoomOut size={16} />
              </button>
              <button onClick={zoomReset} className="action-btn" title="Reset Zoom" style={{ padding: '0.5rem', fontSize: '0.75rem', fontWeight: 600 }}>
                {Math.round(zoom * 100)}%
              </button>
              <button onClick={zoomIn} className="action-btn" title="Zoom In" style={{ padding: '0.5rem' }}>
                <ZoomIn size={16} />
              </button>
              <div style={{ width: '1px', height: '18px', backgroundColor: 'var(--border-color)', margin: '0 4px' }} />
              <button onClick={zoomReset} className="action-btn" title="Reset Viewport" style={{ padding: '0.5rem' }}>
                <RotateCcw size={16} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Canvas Wrapper */}
      <div 
        ref={containerRef}
        className="glass-panel org-chart-wrapper"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        style={{
          overflow: 'auto',
          position: 'relative',
          cursor: layout === 'diagram' ? (isDragging ? 'grabbing' : 'grab') : 'default',
          userSelect: isDragging ? 'none' : 'auto',
          padding: layout === 'diagram' ? '4rem 2rem' : '1.5rem',
          display: 'block', // Overrides flex centering to allow overflow scroll bounds
          maxHeight: '72vh'
        }}
      >
        {rootMembers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <HelpCircle size={32} />
            </div>
            <h3 className="empty-state-title">No hierarchy found</h3>
            <p className="empty-state-desc">
              We couldn't determine the team structure. Ensure team members have manager assignments set up.
            </p>
          </div>
        ) : layout === 'diagram' ? (
          /* 1. Horizontal Whiteboard Tree Diagram Layout */
          <div 
            className="org-tree" 
            style={{ 
              transform: `scale(${zoom})`,
              transformOrigin: 'top center',
              transition: isDragging ? 'none' : 'transform 0.1s ease-out',
              margin: '0 auto',
              width: 'max-content'
            }}
          >
            {rootMembers.map(root => (
              <TreeNode
                key={root.id}
                member={root}
                allMembers={members}
                onViewDetail={onViewDetail}
                expandedNodes={expandedNodes}
                toggleExpand={toggleExpand}
              />
            ))}
          </div>
        ) : (
          /* 2. Compact Vertical Directory List Layout (Perfect for small screens and wide layouts) */
          <div style={{ display: 'flex', flexDirection: 'column', width: '100%', maxWidth: '800px', margin: '0 auto' }}>
            {rootMembers.map(root => (
              <DirectoryNode
                key={root.id}
                member={root}
                allMembers={members}
                onViewDetail={onViewDetail}
                expandedNodes={expandedNodes}
                toggleExpand={toggleExpand}
                level={0}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
export default OrgChart;
