/**
 * CivicConnect — Local Storage Backend (Prototype Mode)
 * 
 * This replaces all backend API calls with localStorage-based operations.
 * No backend server needed — everything runs in the browser.
 */

// Prototype mode — no bcrypt needed, passwords stored as plain text

// ── Types ───────────────────────────────────────────────────────────────────
interface User {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  password_hash: string;
  ward_number: number | null;
  preferred_lang: string;
  is_verified: boolean;
  role: string;
  created_at: string;
}

interface Report {
  id: number;
  user_id: number;
  category: string;
  title: string;
  description: string;
  lat: number;
  lng: number;
  address_text: string;
  ward_number: number | null;
  status: string;
  upvotes: number;
  photo_url: string | null;
  after_photo_url: string | null;
  reporter_name: string;
  is_verified: boolean;
  report_count: number;
  created_at: string;
  updated_at: string;
}

interface Comment {
  id: number;
  report_id: number;
  user_id: number;
  body: string;
  author_name: string;
  created_at: string;
}

interface ForumPost {
  id: number;
  user_id: number;
  title: string | null;
  body: string;
  ward_number: number | null;
  parent_id: number | null;
  upvotes: number;
  is_pinned: boolean;
  is_deleted: boolean;
  author_name: string;
  reply_count: number;
  created_at: string;
}

interface Alert {
  id: number;
  alert_type: string;
  title_en: string;
  title_kn: string;
  body_en: string;
  body_kn: string;
  severity: string;
  is_active: boolean;
  ward_numbers: number[] | null;
  expires_at: string | null;
  created_at: string;
}

interface BudgetItem {
  id: number;
  department: string;
  allocated_amount: number;
  spent_amount: number;
  fiscal_year: number;
}

// ── Storage Helpers ─────────────────────────────────────────────────────────
function getStore<T>(key: string, fallback: T[]): T[] {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(`cc_store_${key}`);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}

function setStore<T>(key: string, data: T[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(`cc_store_${key}`, JSON.stringify(data));
}

function getNextId(): number {
  if (typeof window === 'undefined') return 1;
  const id = parseInt(localStorage.getItem('cc_next_id') || '100') + 1;
  localStorage.setItem('cc_next_id', id.toString());
  return id;
}

// ── Seed Data ───────────────────────────────────────────────────────────────
const SEED_USERS: User[] = [
  { id: 1, full_name: 'Admin User', email: 'admin@civicconnect.gov', phone: '+919000000001', password_hash: 'admin123', ward_number: null, preferred_lang: 'en', is_verified: true, role: 'admin', created_at: new Date().toISOString() },
  { id: 2, full_name: 'Demo Citizen', email: 'citizen@example.com', phone: '+919000000002', password_hash: 'citizen123', ward_number: 73, preferred_lang: 'en', is_verified: true, role: 'citizen', created_at: new Date().toISOString() },
  { id: 3, full_name: 'Ward 73 Officer', email: 'gov73@bbmp.gov.in', phone: '+919000000003', password_hash: 'gov123', ward_number: 73, preferred_lang: 'en', is_verified: true, role: 'government', created_at: new Date().toISOString() },
];

const SEED_REPORTS: Report[] = [
  { id: 10, user_id: 2, category: 'pothole', title: 'Pothole on MG Road', description: 'Massive pothole causing traffic slowdowns and danger to two-wheelers. Located right at the bus stop making it extremely hazardous during monsoon.', lat: 12.9716, lng: 77.5946, address_text: 'MG Road, near Metro Station', ward_number: 73, status: 'resolved', upvotes: 12, photo_url: 'https://images.unsplash.com/photo-1594818898109-44704f1098e3?auto=format&fit=crop&w=800&q=80', after_photo_url: 'https://images.unsplash.com/photo-1581092160607-ee67df30d0fd?auto=format&fit=crop&w=800&q=80', reporter_name: 'Demo Citizen', is_verified: true, report_count: 5, created_at: new Date(Date.now() - 86400000).toISOString(), updated_at: new Date().toISOString() },
  { id: 11, user_id: 2, category: 'streetlight', title: 'Broken Streetlight on 12th Main', description: 'Streetlight has been out for 3 days. The entire stretch is pitch dark at night, making it unsafe for pedestrians and cyclists.', lat: 12.9784, lng: 77.6408, address_text: '12th Main, Indiranagar', ward_number: 73, status: 'pending', upvotes: 4, photo_url: 'https://images.unsplash.com/photo-1617953141700-ace986f13467?auto=format&fit=crop&w=800&q=80', after_photo_url: null, reporter_name: 'Demo Citizen', is_verified: true, report_count: 5, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 12, user_id: 2, category: 'garbage', title: 'Garbage pileup near Cubbon Park', description: 'Large garbage pile has accumulated near the Cubbon Park entrance. Foul smell affecting nearby shops and pedestrians. Needs urgent cleanup.', lat: 12.9763, lng: 77.5929, address_text: 'Cubbon Park, North Gate', ward_number: 42, status: 'in_progress', upvotes: 8, photo_url: 'https://images.unsplash.com/photo-1604187351574-c75ca79f5807?auto=format&fit=crop&w=800&q=80', after_photo_url: null, reporter_name: 'Priya Sharma', is_verified: true, report_count: 3, created_at: new Date(Date.now() - 172800000).toISOString(), updated_at: new Date().toISOString() },
  { id: 13, user_id: 2, category: 'water', title: 'Water pipeline leak on CMH Road', description: 'A major water pipeline is leaking continuously for the past 2 days. Thousands of litres of water wasted daily. Road is waterlogged and slippery.', lat: 12.9750, lng: 77.6150, address_text: 'CMH Road, near Old Airport Road junction', ward_number: 73, status: 'pending', upvotes: 15, photo_url: 'https://images.unsplash.com/photo-1583245177184-4ab53e73e26c?auto=format&fit=crop&w=800&q=80', after_photo_url: null, reporter_name: 'Ramesh K.', is_verified: true, report_count: 7, created_at: new Date(Date.now() - 43200000).toISOString(), updated_at: new Date().toISOString() },
  { id: 14, user_id: 2, category: 'sewage', title: 'Overflowing drain at Domlur', description: 'The storm water drain at Domlur flyover junction is blocked and overflowing. Sewage water is flooding the main road during every rain.', lat: 12.9610, lng: 77.6387, address_text: 'Domlur Flyover Junction', ward_number: 73, status: 'in_progress', upvotes: 22, photo_url: 'https://images.unsplash.com/photo-1621451537084-482c73073a0f?auto=format&fit=crop&w=800&q=80', after_photo_url: null, reporter_name: 'Ananya R.', is_verified: true, report_count: 4, created_at: new Date(Date.now() - 259200000).toISOString(), updated_at: new Date().toISOString() },
  { id: 15, user_id: 2, category: 'pothole', title: 'Road cave-in near HSR Layout', description: 'A section of road has caved in near the HSR Layout signal. Multiple vehicles have been damaged. Barricades are missing.', lat: 12.9122, lng: 77.6472, address_text: 'Sector 7, HSR Layout', ward_number: 150, status: 'pending', upvotes: 31, photo_url: 'https://images.unsplash.com/photo-1611348586804-61bf6c080437?auto=format&fit=crop&w=800&q=80', after_photo_url: null, reporter_name: 'Vikram Patel', is_verified: true, report_count: 9, created_at: new Date(Date.now() - 345600000).toISOString(), updated_at: new Date().toISOString() },
  { id: 16, user_id: 2, category: 'garbage', title: 'Construction debris dumped illegally', description: 'Construction waste and debris have been illegally dumped on the footpath near Koramangala Water Tank. Blocking pedestrian access entirely.', lat: 12.9352, lng: 77.6270, address_text: '8th Block, Koramangala', ward_number: 68, status: 'pending', upvotes: 6, photo_url: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80', after_photo_url: null, reporter_name: 'Meera N.', is_verified: true, report_count: 2, created_at: new Date(Date.now() - 518400000).toISOString(), updated_at: new Date().toISOString() },
  { id: 17, user_id: 2, category: 'streetlight', title: 'Flickering lights on Outer Ring Road', description: 'Multiple streetlights are flickering on the ORR stretch between Marathahalli and Bellandur. Creates hazardous driving conditions at night.', lat: 12.9560, lng: 77.7010, address_text: 'Outer Ring Road, Marathahalli', ward_number: 150, status: 'resolved', upvotes: 18, photo_url: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=800&q=80', after_photo_url: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?auto=format&fit=crop&w=800&q=80', reporter_name: 'Suresh M.', is_verified: true, report_count: 3, created_at: new Date(Date.now() - 604800000).toISOString(), updated_at: new Date().toISOString() },
];

const SEED_FORUM: ForumPost[] = [
  { id: 20, user_id: 2, title: 'Water supply issues in Ward 73', body: 'Has anyone else experienced low water pressure this week? It\'s been happening every morning from 6-9 AM.', ward_number: 73, parent_id: null, upvotes: 8, is_pinned: false, is_deleted: false, author_name: 'Demo Citizen', reply_count: 3, created_at: new Date(Date.now() - 172800000).toISOString() },
  { id: 21, user_id: 2, title: 'New park development proposal', body: 'BBMP has proposed a new park near the Indiranagar metro. What does the community think?', ward_number: 73, parent_id: null, upvotes: 15, is_pinned: false, is_deleted: false, author_name: 'Demo Citizen', reply_count: 7, created_at: new Date(Date.now() - 345600000).toISOString() },
  { id: 22, user_id: 2, title: 'Garbage Collection in Ward 42', body: 'The collection trucks haven\'t come to 3rd Cross for two days now.', ward_number: 42, parent_id: null, upvotes: 12, is_pinned: false, is_deleted: false, author_name: 'Resident 42', reply_count: 2, created_at: new Date(Date.now() - 86400000).toISOString() },
  { id: 23, user_id: 2, title: 'Ward 42 Neighborhood Watch', body: 'We are organizing a night patrol volunteer group. Please reply here if interested.', ward_number: 42, parent_id: null, upvotes: 25, is_pinned: true, is_deleted: false, author_name: 'Resident 42', reply_count: 15, created_at: new Date(Date.now() - 500000000).toISOString() },
  { id: 24, user_id: 2, title: 'Traffic signal at Ward 150 junction', body: 'The new signal is causing more traffic jams than before. Can we petition to adjust the timings?', ward_number: 150, parent_id: null, upvotes: 42, is_pinned: false, is_deleted: false, author_name: 'Citizen 150', reply_count: 11, created_at: new Date(Date.now() - 432000000).toISOString() },
];

const SEED_ALERTS: Alert[] = [
  { id: 30, alert_type: 'road_closure', title_en: 'Road Closure: MG Road', title_kn: 'ರಸ್ತೆ ಮುಚ್ಚಿದೆ: ಎಂ.ಜಿ. ರಸ್ತೆ', body_en: 'MG Road between Trinity Circle and Halasuru Gate is closed for metro rail work from April 18–25, 2026. Use Residency Road as alternate route.', body_kn: 'ಏಪ್ರಿಲ್ 18–25, 2026 ರ ತನಕ ಮೆಟ್ರೋ ಕೆಲಸಕ್ಕಾಗಿ ಟ್ರಿನಿಟಿ ಸರ್ಕಲ್ ಮತ್ತು ಹಲಸೂರು ಗೇಟ್ ನಡುವಿನ ಎಂ.ಜಿ. ರಸ್ತೆ ಮುಚ್ಚಲಾಗಿದೆ.', severity: 'warning', is_active: true, ward_numbers: [42, 43, 44], expires_at: '2026-04-25T00:00:00Z', created_at: new Date().toISOString() },
  { id: 31, alert_type: 'weather', title_en: 'Heavy Rain Advisory', title_kn: 'ಭಾರಿ ಮಳೆ ಎಚ್ಚರಿಕೆ', body_en: 'IMD has issued a Yellow Alert for heavy rainfall in Bengaluru. Citizens are advised to avoid low-lying areas and subways.', body_kn: 'ಬೆಂಗಳೂರಿನಲ್ಲಿ ಭಾರಿ ಮಳೆಗಾಗಿ IMD ಹಳದಿ ಎಚ್ಚರಿಕೆ ನೀಡಿದೆ. ನಾಗರಿಕರು ತಗ್ಗು ಪ್ರದೇಶಗಳನ್ನು ತಪ್ಪಿಸಬೇಕು.', severity: 'warning', is_active: true, ward_numbers: null, expires_at: '2026-04-19T00:00:00Z', created_at: new Date().toISOString() },
  { id: 32, alert_type: 'event', title_en: 'Rajyotsava Parade — Road Restrictions', title_kn: 'ರಾಜ್ಯೋತ್ಸವ ಮೆರವಣಿಗೆ — ರಸ್ತೆ ನಿರ್ಬಂಧ', body_en: 'Several roads around Vidhana Soudha will have restricted access on November 1 from 8 AM to 2 PM.', body_kn: 'ಕರ್ನಾಟಕ ರಾಜ್ಯೋತ್ಸವ ಮೆರವಣಿಗೆಗಾಗಿ ನವೆಂಬರ್ 1 ರಂದು ವಿಧಾನ ಸೌಧ ಸುತ್ತ ರಸ್ತೆ ನಿರ್ಬಂಧ.', severity: 'info', is_active: true, ward_numbers: [1, 2, 3], expires_at: '2026-11-01T00:00:00Z', created_at: new Date().toISOString() },
];

const SEED_BUDGET: BudgetItem[] = [
  { id: 1, department: 'Roads & Infrastructure', allocated_amount: 1350000000, spent_amount: 824000000, fiscal_year: 2024 },
  { id: 2, department: 'Water Supply', allocated_amount: 500000000, spent_amount: 434000000, fiscal_year: 2024 },
  { id: 3, department: 'Solid Waste', allocated_amount: 360000000, spent_amount: 286000000, fiscal_year: 2024 },
  { id: 4, department: 'Street Lighting', allocated_amount: 150000000, spent_amount: 120000000, fiscal_year: 2024 },
  { id: 5, department: 'Parks & Recreation', allocated_amount: 170000000, spent_amount: 130000000, fiscal_year: 2024 },
  { id: 6, department: 'Health & Sanitation', allocated_amount: 215000000, spent_amount: 180000000, fiscal_year: 2024 },
];

// ── Initialize Store ────────────────────────────────────────────────────────
const STORE_VERSION = '9'; // Increment to force re-seed

function initStore() {
  if (typeof window === 'undefined') return;
  const currentVersion = localStorage.getItem('cc_store_version');
  if (currentVersion !== STORE_VERSION) {
    // Clear old data and re-seed
    setStore('users', SEED_USERS);
    setStore('reports', SEED_REPORTS);
    setStore('forum_posts', SEED_FORUM);
    setStore('alerts', SEED_ALERTS);
    setStore('budget', SEED_BUDGET);
    setStore('comments', []);
    localStorage.setItem('cc_next_id', '100');
    localStorage.setItem('cc_store_version', STORE_VERSION);
    localStorage.removeItem('cc_store_initialized');
    console.log('📦 CivicConnect prototype store initialized (v' + STORE_VERSION + ')');
  }
}

// Auto-initialize on import
if (typeof window !== 'undefined') initStore();

// ── Simulated JWT ───────────────────────────────────────────────────────────
function makeToken(user: User): string {
  // Simple base64 token for prototype
  const payload = { id: user.id, role: user.role, is_verified: user.is_verified, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 };
  return btoa(JSON.stringify(payload));
}

function parseToken(): { id: number; role: string; is_verified: boolean } | null {
  try {
    const token = localStorage.getItem('cc_token');
    if (!token) return null;
    return JSON.parse(atob(token));
  } catch { return null; }
}

// ── Auth API ────────────────────────────────────────────────────────────────
export async function login(data: { identifier: string; password: string; roleType?: string }) {
  initStore();
  const users = getStore<User>('users', SEED_USERS);
  const { identifier, password, roleType = 'citizen' } = data;

  let user: User | undefined;
  const cleanIdentifier = identifier.trim().toLowerCase();
  
  if (roleType === 'citizen') {
    user = users.find(u => u.email.toLowerCase() === cleanIdentifier && u.role === 'citizen');
  } else if (roleType === 'government') {
    const ward = parseInt(identifier.trim()) || 0;
    user = users.find(u => u.ward_number === ward && u.role === 'government');
  } else if (roleType === 'admin') {
    const isAdminAlias = cleanIdentifier === 'admin';
    user = users.find(u => (u.email.toLowerCase() === cleanIdentifier || (isAdminAlias && u.email === 'admin@civicconnect.gov')) && u.role === 'admin');
  }

  if (!user) {
    throw { response: { data: { error: 'Invalid credentials. User not found.' }, status: 401 } };
  }

  // Simple plain-text password comparison for prototype
  const isValid = (password === user.password_hash);

  if (!isValid) {
    throw { response: { data: { error: 'Invalid credentials. Wrong password.' }, status: 401 } };
  }

  const token = makeToken(user);
  const { password_hash: _, ...userPublic } = user;
  return { data: { user: userPublic, token } };
}

export async function register(data: { full_name: string; email: string; phone: string; password: string }) {
  initStore();
  const users = getStore<User>('users', SEED_USERS);
  const { full_name, email, phone, password } = data;

  if (!full_name || !email || !phone || !password) {
    throw { response: { data: { error: 'All fields are required.' }, status: 400 } };
  }

  if (users.find(u => u.email === email)) {
    throw { response: { data: { error: 'Email already registered.' }, status: 409 } };
  }

  const id = getNextId();
  const user: User = {
    id, full_name, email, phone, password_hash: password,
    ward_number: null, preferred_lang: 'en',
    is_verified: false, role: 'citizen', created_at: new Date().toISOString(),
  };
  users.push(user);
  setStore('users', users);

  const token = makeToken(user);
  const { password_hash: _, ...userPublic } = user;
  return { data: { user: userPublic, token } };
}

export async function getUsers() {
  initStore();
  const tokenData = parseToken();
  if (!tokenData || tokenData.role !== 'admin') {
    throw { response: { data: { error: 'Unauthorized.' }, status: 403 } };
  }
  const users = getStore<User>('users', SEED_USERS);
  // Do not send passwords to the frontend
  const safeUsers = users.map(u => {
    const { password_hash, ...safe } = u;
    return safe;
  });
  return { data: { users: safeUsers } };
}

export async function deleteUser(id: number) {
  initStore();
  const tokenData = parseToken();
  if (!tokenData || tokenData.role !== 'admin') {
    throw { response: { data: { error: 'Unauthorized.' }, status: 403 } };
  }
  let users = getStore<User>('users', SEED_USERS);
  users = users.filter(u => u.id !== id);
  setStore('users', users);
  return { data: { success: true } };
}

// ── Reports API ─────────────────────────────────────────────────────────────
export async function getReports(params?: Record<string, string>) {
  initStore();
  let reports = getStore<Report>('reports', SEED_REPORTS);
  const tokenData = parseToken();

  // Filter based on user role
  if (tokenData?.role === 'government') {
    reports = reports.filter(r => r.is_verified === true);
  } else if (tokenData?.role === 'citizen') {
    reports = reports.filter(r => r.is_verified === true || r.user_id === tokenData.id);
  }
  // admin sees all reports

  if (params?.status) reports = reports.filter(r => r.status === params.status);
  if (params?.category) reports = reports.filter(r => r.category === params.category);
  reports.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  return { data: { reports, total: reports.length, page: 1, limit: 20 } };
}

export async function getReportById(id: string) {
  initStore();
  const reports = getStore<Report>('reports', SEED_REPORTS);
  const report = reports.find(r => r.id === parseInt(id));
  if (!report) throw { response: { data: { error: 'Report not found.' }, status: 404 } };
  return { data: { report } };
}

export async function createReport(data: { category: string; title: string; description?: string; lat: number; lng: number; address_text?: string; ward_number?: number; photo_url?: string }) {
  initStore();
  const tokenData = parseToken();
  if (!tokenData) throw { response: { data: { error: 'Please login first.' }, status: 401 } };

  const reports = getStore<Report>('reports', SEED_REPORTS);
  
  // Proximity clustering logic: Check for unverified reports of same category within ~100m
  const PROXIMITY_THRESHOLD = 0.001; // Roughly 100 meters
  const existingReport = reports.find(r => 
    !r.is_verified && 
    r.status !== 'rejected' &&
    r.category === data.category && 
    Math.abs(r.lat - data.lat) < PROXIMITY_THRESHOLD && 
    Math.abs(r.lng - data.lng) < PROXIMITY_THRESHOLD
  );

  if (existingReport) {
    existingReport.report_count = (existingReport.report_count || 1) + 1;
    setStore('reports', reports);
    return { data: { report: existingReport, is_duplicate: true } };
  }

  const users = getStore<User>('users', SEED_USERS);
  const user = users.find(u => u.id === tokenData.id);
  const id = getNextId();
  const report: Report = {
    id, user_id: tokenData.id, category: data.category, title: data.title,
    description: data.description || '', lat: data.lat, lng: data.lng,
    address_text: data.address_text || '', ward_number: data.ward_number || null,
    status: 'pending', upvotes: 0, photo_url: data.photo_url || null, after_photo_url: null,
    reporter_name: user?.full_name || 'Citizen', is_verified: false, report_count: 1,
    created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
  };
  reports.push(report);
  setStore('reports', reports);
  return { data: { report } };
}

export async function getNearbyReports(lat: number, lng: number, radius = 2000) {
  return getReports();
}

export async function updateReportStatus(id: number, status: string, after_photo_url?: string) {
  initStore();
  const tokenData = parseToken();
  if (!tokenData || tokenData.role !== 'government') {
    throw { response: { data: { error: 'Only government can update status.' }, status: 403 } };
  }
  const reports = getStore<Report>('reports', SEED_REPORTS);
  const report = reports.find(r => r.id === id);
  if (report) { 
    report.status = status; 
    if (after_photo_url !== undefined) report.after_photo_url = after_photo_url;
    setStore('reports', reports); 
  } else {
    throw { response: { data: { error: 'Report not found.' }, status: 404 } };
  }
  return { data: { report } };
}

export async function verifyReport(id: number, is_valid: boolean) {
  initStore();
  const tokenData = parseToken();
  if (!tokenData || tokenData.role !== 'admin') {
    throw { response: { data: { error: 'Only admins can verify reports.' }, status: 403 } };
  }
  const reports = getStore<Report>('reports', SEED_REPORTS);
  const report = reports.find(r => r.id === id);
  if (report) {
    if (is_valid) {
      report.is_verified = true;
    } else {
      report.is_verified = false;
      report.status = 'rejected';
    }
    setStore('reports', reports);
  } else {
    throw { response: { data: { error: 'Report not found.' }, status: 404 } };
  }
  return { data: { report } };
}

// ── Comments & Likes ────────────────────────────────────────────────────────
export async function getComments(id: string) {
  initStore();
  const comments = getStore<Comment>('comments', []);
  return { data: { comments: comments.filter(c => c.report_id === parseInt(id)) } };
}

export async function addComment(id: string, body: string) {
  initStore();
  const tokenData = parseToken();
  if (!tokenData) throw { response: { data: { error: 'Please login first.' }, status: 401 } };
  const comments = getStore<Comment>('comments', []);
  const users = getStore<User>('users', SEED_USERS);
  const user = users.find(u => u.id === tokenData.id);
  const comment: Comment = {
    id: getNextId(), report_id: parseInt(id), user_id: tokenData.id,
    body, author_name: user?.full_name || 'Citizen', created_at: new Date().toISOString(),
  };
  comments.push(comment);
  setStore('comments', comments);
  return { data: { comment } };
}

export async function likeIssue(id: string) {
  initStore();
  const tokenData = parseToken();
  if (!tokenData) throw { response: { data: { error: 'Please login first.' }, status: 401 } };
  const reports = getStore<Report>('reports', SEED_REPORTS);
  const report = reports.find(r => r.id === parseInt(id));
  if (!report) throw { response: { data: { error: 'Report not found.' }, status: 404 } };
  report.upvotes = (report.upvotes || 0) + 1;
  setStore('reports', reports);
  return { data: { id: report.id, upvotes: report.upvotes } };
}

// ── Budget ──────────────────────────────────────────────────────────────────
export async function getBudget(year = 2024) {
  initStore();
  const items = getStore<BudgetItem>('budget', SEED_BUDGET).filter(b => b.fiscal_year === year);
  return { data: { budget_items: items, fiscal_year: year } };
}

export async function getBudgetSummary(year = 2024) {
  initStore();
  const items = getStore<BudgetItem>('budget', SEED_BUDGET).filter(b => b.fiscal_year === year);
  const departments = items.map(b => ({
    department: b.department,
    total_allocated: b.allocated_amount,
    total_spent: b.spent_amount,
    utilization_pct: Math.round((b.spent_amount / b.allocated_amount) * 1000) / 10,
  }));
  const totals = {
    total_allocated: items.reduce((s, b) => s + b.allocated_amount, 0),
    total_spent: items.reduce((s, b) => s + b.spent_amount, 0),
  };
  return { data: { departments, totals, fiscal_year: year } };
}

export async function getBudgetYears() {
  return { data: { years: [2024] } };
}

export async function updateBudgetItem(id: number, data: { allocated_amount?: number; spent_amount?: number }) {
  initStore();
  const tokenData = parseToken();
  if (!tokenData) throw { response: { data: { error: 'Please login first.' }, status: 401 } };
  if (tokenData.role !== 'government') throw { response: { data: { error: 'Only government users can edit budget data.' }, status: 403 } };
  const items = getStore<BudgetItem>('budget', SEED_BUDGET);
  const item = items.find(b => b.id === id);
  if (!item) throw { response: { data: { error: 'Budget item not found.' }, status: 404 } };
  if (data.allocated_amount !== undefined) item.allocated_amount = data.allocated_amount;
  if (data.spent_amount !== undefined) item.spent_amount = data.spent_amount;
  setStore('budget', items);
  return { data: { item } };
}

// ── Forum ───────────────────────────────────────────────────────────────────
export async function getForumPosts(ward?: number) {
  initStore();
  let posts = getStore<ForumPost>('forum_posts', SEED_FORUM).filter(p => !p.parent_id && !p.is_deleted);
  if (ward) posts = posts.filter(p => p.ward_number === ward);
  posts.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  return { data: { posts } };
}

export async function createForumPost(data: { title?: string; body: string; ward_number?: number; parent_id?: number }) {
  initStore();
  const tokenData = parseToken();
  if (!tokenData) throw { response: { data: { error: 'Please login first.' }, status: 401 } };
  const posts = getStore<ForumPost>('forum_posts', SEED_FORUM);
  const users = getStore<User>('users', SEED_USERS);
  const user = users.find(u => u.id === tokenData.id);
  const post: ForumPost = {
    id: getNextId(), user_id: tokenData.id, title: data.title || null, body: data.body,
    ward_number: data.ward_number || null, parent_id: data.parent_id || null,
    upvotes: 0, is_pinned: false, is_deleted: false,
    author_name: user?.full_name || 'Citizen', reply_count: 0, created_at: new Date().toISOString(),
  };
  posts.push(post);
  // Increment parent's reply_count
  if (data.parent_id) {
    const parent = posts.find(p => p.id === data.parent_id);
    if (parent) parent.reply_count = (parent.reply_count || 0) + 1;
  }
  setStore('forum_posts', posts);
  return { data: { post } };
}

export async function getForumReplies(id: string) {
  const posts = getStore<ForumPost>('forum_posts', SEED_FORUM);
  return { data: { replies: posts.filter(p => p.parent_id === parseInt(id) && !p.is_deleted) } };
}

export async function upvoteForumPost(id: string) {
  initStore();
  const tokenData = parseToken();
  if (!tokenData) throw { response: { data: { error: 'Please login first.' }, status: 401 } };
  const posts = getStore<ForumPost>('forum_posts', SEED_FORUM);
  const post = posts.find(p => p.id === parseInt(id));
  if (post) { post.upvotes = (post.upvotes || 0) + 1; setStore('forum_posts', posts); }
  return { data: { id: parseInt(id), upvotes: post?.upvotes || 0 } };
}

// ── Alerts ──────────────────────────────────────────────────────────────────
export async function getAlerts(ward?: number) {
  initStore();
  let alerts = getStore<Alert>('alerts', SEED_ALERTS).filter(a => a.is_active);
  if (ward) alerts = alerts.filter(a => !a.ward_numbers || a.ward_numbers.includes(ward));
  return { data: { alerts } };
}

// ── OTP (stub) ──────────────────────────────────────────────────────────────
export async function requestOTP(phone: string, ward: number) {
  return { data: { message: 'OTP sent (prototype mode: use 123456)' } };
}

export async function verifyOTP(phone: string, otp: string) {
  if (otp === '123456') {
    return { data: { message: 'Verified!', token: '' } };
  }
  throw { response: { data: { error: 'Invalid OTP' }, status: 400 } };
}

// ── Elections & Volunteers ──────────────────────────────────────────────────
interface Election {
  id: number;
  title: string;
  date: string;
  type: string;
  status: string;
}

interface VolunteerProgram {
  id: number;
  name: string;
  ward: string;
  date: string;
  spots: number;
  icon: string;
}

export interface VolunteerParticipant {
  id: number;
  program_id: number;
  user_id: number;
  user_name: string;
  joined_at: string;
}

const SEED_ELECTIONS: Election[] = [
  { id: 50, title: 'BBMP Council Elections 2025', date: 'December 15, 2025', type: 'Local Body', status: 'Upcoming' },
  { id: 51, title: 'Karnataka Legislative Assembly By-Election', date: 'March 2026', type: 'State', status: 'Tentative' },
];

const SEED_VOLUNTEERS: VolunteerProgram[] = [
  { id: 60, name: 'Road Cleanup Drive', ward: 'Ward 73 – Indiranagar', date: 'Every Sunday, 7–9 AM', spots: 12, icon: '🧹' },
  { id: 61, name: 'Tree Planting Initiative', ward: 'Ward 68 – Koramangala', date: 'April 20, 2026', spots: 30, icon: '🌱' },
  { id: 62, name: 'Senior Citizen Assistance', ward: 'Ward 151 – HSR Layout', date: 'Weekdays, 10 AM–1 PM', spots: 8, icon: '🤝' },
];

// Seed elections & volunteers on first load
function initHubData() {
  if (typeof window === 'undefined') return;
  if (!localStorage.getItem('cc_store_elections')) {
    setStore('elections', SEED_ELECTIONS);
  }
  if (!localStorage.getItem('cc_store_volunteers')) {
    setStore('volunteers', SEED_VOLUNTEERS);
  }
  if (!localStorage.getItem('cc_store_volunteer_participants')) {
    setStore('volunteer_participants', []);
  }
}
if (typeof window !== 'undefined') initHubData();

export async function getElections() {
  initStore(); initHubData();
  return { data: { elections: getStore<Election>('elections', SEED_ELECTIONS) } };
}

export async function createElection(data: Omit<Election, 'id'>) {
  const tokenData = parseToken();
  if (!tokenData || tokenData.role !== 'government') throw { response: { data: { error: 'Only government can manage elections.' }, status: 403 } };
  const items = getStore<Election>('elections', SEED_ELECTIONS);
  const item: Election = { id: getNextId(), ...data };
  items.push(item);
  setStore('elections', items);
  return { data: { election: item } };
}

export async function updateElection(id: number, data: Partial<Omit<Election, 'id'>>) {
  const tokenData = parseToken();
  if (!tokenData || tokenData.role !== 'government') throw { response: { data: { error: 'Only government can manage elections.' }, status: 403 } };
  const items = getStore<Election>('elections', SEED_ELECTIONS);
  const item = items.find(e => e.id === id);
  if (!item) throw { response: { data: { error: 'Election not found.' }, status: 404 } };
  if (data.title !== undefined) item.title = data.title;
  if (data.date !== undefined) item.date = data.date;
  if (data.type !== undefined) item.type = data.type;
  if (data.status !== undefined) item.status = data.status;
  setStore('elections', items);
  return { data: { election: item } };
}

export async function deleteElection(id: number) {
  const tokenData = parseToken();
  if (!tokenData || tokenData.role !== 'government') throw { response: { data: { error: 'Only government can manage elections.' }, status: 403 } };
  let items = getStore<Election>('elections', SEED_ELECTIONS);
  items = items.filter(e => e.id !== id);
  setStore('elections', items);
  return { data: { success: true } };
}

export async function getVolunteerPrograms() {
  initStore(); initHubData();
  return { data: { programs: getStore<VolunteerProgram>('volunteers', SEED_VOLUNTEERS) } };
}

export async function createVolunteerProgram(data: Omit<VolunteerProgram, 'id'>) {
  const tokenData = parseToken();
  if (!tokenData || tokenData.role !== 'government') throw { response: { data: { error: 'Only government can manage programs.' }, status: 403 } };
  const items = getStore<VolunteerProgram>('volunteers', SEED_VOLUNTEERS);
  const item: VolunteerProgram = { id: getNextId(), ...data };
  items.push(item);
  setStore('volunteers', items);
  return { data: { program: item } };
}

export async function updateVolunteerProgram(id: number, data: Partial<Omit<VolunteerProgram, 'id'>>) {
  const tokenData = parseToken();
  if (!tokenData || tokenData.role !== 'government') throw { response: { data: { error: 'Only government can manage programs.' }, status: 403 } };
  const items = getStore<VolunteerProgram>('volunteers', SEED_VOLUNTEERS);
  const item = items.find(v => v.id === id);
  if (!item) throw { response: { data: { error: 'Program not found.' }, status: 404 } };
  if (data.name !== undefined) item.name = data.name;
  if (data.ward !== undefined) item.ward = data.ward;
  if (data.date !== undefined) item.date = data.date;
  if (data.spots !== undefined) item.spots = data.spots;
  if (data.icon !== undefined) item.icon = data.icon;
  setStore('volunteers', items);
  return { data: { program: item } };
}

export async function deleteVolunteerProgram(id: number) {
  const tokenData = parseToken();
  if (!tokenData || tokenData.role !== 'government') throw { response: { data: { error: 'Only government can manage programs.' }, status: 403 } };
  let items = getStore<VolunteerProgram>('volunteers', SEED_VOLUNTEERS);
  items = items.filter(v => v.id !== id);
  setStore('volunteers', items);
  return { data: { success: true } };
}

export async function joinVolunteerProgram(programId: number) {
  initStore(); initHubData();
  const tokenData = parseToken();
  if (!tokenData || tokenData.role !== 'citizen') {
    throw { response: { data: { error: 'Only citizens can join volunteer programs.' }, status: 403 } };
  }

  const participants = getStore<VolunteerParticipant>('volunteer_participants', []);
  const existing = participants.find(p => p.program_id === programId && p.user_id === tokenData.id);
  if (existing) {
    throw { response: { data: { error: 'You have already joined this program.' }, status: 400 } };
  }

  const users = getStore<User>('users', SEED_USERS);
  const user = users.find(u => u.id === tokenData.id);

  const programs = getStore<VolunteerProgram>('volunteers', SEED_VOLUNTEERS);
  const program = programs.find(p => p.id === programId);

  if (!program) throw { response: { data: { error: 'Program not found.' }, status: 404 } };
  if (program.spots <= 0) throw { response: { data: { error: 'No spots available.' }, status: 400 } };

  // Decrease spots
  program.spots -= 1;
  setStore('volunteers', programs);

  const participant: VolunteerParticipant = {
    id: getNextId(),
    program_id: programId,
    user_id: tokenData.id,
    user_name: user?.full_name || 'Citizen',
    joined_at: new Date().toISOString()
  };

  participants.push(participant);
  setStore('volunteer_participants', participants);

  return { data: { participant, program } };
}

export async function getVolunteerParticipants(programId?: number) {
  initStore(); initHubData();
  const tokenData = parseToken();
  if (!tokenData || (tokenData.role !== 'government' && tokenData.role !== 'admin')) {
    throw { response: { data: { error: 'Unauthorized to view participants.' }, status: 403 } };
  }
  let participants = getStore<VolunteerParticipant>('volunteer_participants', []);
  if (programId !== undefined) {
    participants = participants.filter(p => p.program_id === programId);
  }
  return { data: { participants } };
}

// Default export for backward compatibility
const api = { get: () => {}, post: () => {}, patch: () => {}, delete: () => {} };
export default api;

