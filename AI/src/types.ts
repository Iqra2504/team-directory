export interface TeamMember {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  department: 'Engineering' | 'Design' | 'Product' | 'Marketing' | 'HR' | 'Finance';
  location: string;
  status: 'Active' | 'Remote' | 'Hybrid' | 'On-site' | 'Out of Office';
  joinDate: string;
  skills: string[];
  bio: string;
  managerId?: string; // ID of their manager (for org chart)
  avatarColor: string; // HSL/RGB or hex code for custom premium avatar backgrounds
  avatarEmoji: string; // Fun emojis as high-quality placeholder avatars
  slackUsername?: string;
  projects?: string[];
}

export interface Activity {
  id: string;
  timestamp: string; // ISO string
  type: 'add' | 'edit' | 'delete' | 'status';
  message: string;
  memberName: string;
  memberId?: string;
}

export interface FilterState {
  search: string;
  department: string;
  status: string;
  location: string;
  sortBy: 'name-asc' | 'name-desc' | 'date-asc' | 'date-desc';
}
