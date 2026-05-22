// ═══════════════════════════════════════════════════════════════
// state.js — shared state and constants
// ═══════════════════════════════════════════════════════════════

let state = {
  logs: [],
  progress: [],
  resources: [],
  stats: null,
  curriculum: {},
  topicNotes: {},
  journey: null,
  weeklyReviews: [],
  weeklyPlans: [],
  lcPatterns: [],
  currentTrack: 'python',
  currentMonth: 1,
  currentFilter: 'all',
};

const TRACK_LABELS = { sd: 'System Design', leetcode: 'DSA', python: 'Python', ai: 'AI / ML', behavioral: 'Behavioral' };
const TRACK_COLORS = { python: 'var(--py)', ai: 'var(--ai)', sd: 'var(--sd)', leetcode: 'var(--gold)', behavioral: '#b8c5d1' };
const TRACK_ORDER  = ['python', 'ai', 'sd', 'leetcode', 'behavioral'];
const MONTHS       = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DSA_PATTERNS = [
  'Two Pointers', 'Sliding Window', 'Binary Search', 'BFS', 'DFS',
  'Dynamic Programming', 'Backtracking', 'Stack', 'Queue', 'Heap',
  'Hash Map', 'Tree Traversal', 'Linked List', 'Graph',
  'Greedy', 'Math / Bit', 'Sorting', 'Other',
];
const PAGES = ['dashboard', 'analytics', 'calendar', 'addlog', 'history', 'curriculum', 'dsa', 'resources', 'planner', 'weekly-review', 'settings'];
const API = '/api';
