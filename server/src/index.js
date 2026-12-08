import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadDb, saveDb } from './db.js';
import { COMMITTEE_MEMBERS, STAFF_MEMBERS, hashPassword } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'smart_society_residency_secret_2026';

app.use(cors());
app.use(express.json({ limit: '5mb' }));

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return safe;
}

function signToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      flatNumber: user.flatNumber
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: 'Authentication required. Please log in.' });
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const db = loadDb();
    const user = db.users.find((u) => u.id === payload.id);
    if (!user) {
      return res.status(401).json({ error: 'Account not found.' });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Session expired or invalid token.' });
  }
}

function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Admin privileges required for this action.' });
  }
  next();
}

const CATEGORY_IMAGES = {
  Plumbing: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=800&q=80',
  Electrical: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80',
  Security: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=800&q=80',
  Cleaning: 'https://images.unsplash.com/photo-1581578731548-c6464f3c3d2c?auto=format&fit=crop&w=800&q=80',
  Maintenance: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80'
};

const NOTICE_CATEGORY_IMAGES = {
  Emergency: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
  'General Meetings': 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=800&q=80',
  Events: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80',
  Maintenance: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80'
};

// Health check
app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'Smart Society Residency API', timestamp: new Date().toISOString() });
});

// Public overview for Landing Page
app.get('/api/public/overview', (req, res) => {
  const db = loadDb();
  const activePollsCount = db.polls.filter((p) => p.status === 'active').length;
  const lateDuesCount = db.bills.filter((b) => b.lateFee > 0 && b.status !== 'Paid').length;
  const totalComplaints = db.complaints.length;
  const resolvedComplaints = db.complaints.filter((c) => c.status === 'Resolved').length;

  res.json({
    societyMeta: db.societyMeta,
    stats: {
      totalResidentsDisplay: `${Math.max(240, db.societyMeta.totalFlats)}+`,
      totalFlats: db.societyMeta.totalFlats,
      resolvedIssuesRate: db.societyMeta.resolvedPercentage,
      activePolls: activePollsCount,
      lateDues: lateDuesCount,
      liveTicketsCount: totalComplaints - resolvedComplaints
    },
    committeeMembers: COMMITTEE_MEMBERS,
    recentNotices: db.notices.slice(0, 3),
    testimonials: [
      {
        name: 'Priya Menon',
        flat: 'Flat A-101 • Resident since 2022',
        quote: 'Paying monthly maintenance and downloading stamped receipts takes under 30 seconds. The financial ledger transparency builds immense trust.',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80'
      },
      {
        name: 'Aarav Sharma',
        flat: 'Flat B-102 • Management Committee Volunteer',
        quote: 'Every plumbing or electrical ticket shows who is assigned and real-time progress. Senior citizens in our tower love how clear everything is.',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
      },
      {
        name: 'Kavita Iyer',
        flat: 'Flat C-301 • Owner',
        quote: 'One-flat-one-vote community polls ended endless WhatsApp debates. Now every major society resolution has documented consensus.',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80'
      }
    ]
  });
});

// Auth: Login
app.post('/api/auth/login', (req, res) => {
  const { email, password, portalRole } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  const db = loadDb();
  const user = db.users.find((u) => u.email.toLowerCase() === String(email).trim().toLowerCase());
  if (!user || user.passwordHash !== hashPassword(password)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  if (portalRole && portalRole === 'admin' && user.role !== 'admin') {
    return res.status(403).json({ error: 'This account does not have Admin access. Please use the Resident Login tab.' });
  }
  if (user.status === 'pending') {
    return res.status(403).json({
      error: 'Your registration for ' + user.flatNumber + ' is awaiting Society Admin approval. An Admin can approve it from the Admin Panel.'
    });
  }

  const token = signToken(user);
  res.json({ token, user: sanitizeUser(user) });
});

// Auth: Register new resident
app.post('/api/auth/register', (req, res) => {
  const { name, email, password, flatNumber, block, phone, ownershipType } = req.body || {};
  if (!name || !email || !password || !flatNumber || !block || !phone) {
    return res.status(400).json({ error: 'All required fields (Name, Email, Password, Flat No, Block, Contact) must be filled.' });
  }
  const db = loadDb();
  const normalizedEmail = String(email).trim().toLowerCase();
  const normalizedFlat = String(flatNumber).trim().toUpperCase();

  if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const newUser = {
    id: `user-res-${Date.now()}`,
    name: String(name).trim(),
    email: normalizedEmail,
    passwordHash: hashPassword(password),
    role: 'resident',
    designation: 'Resident',
    flatNumber: normalizedFlat,
    block: String(block).trim().toUpperCase(),
    phone: String(phone).trim(),
    status: 'pending',
    ownershipType: ownershipType || 'Owner',
    joinedAt: new Date().toISOString(),
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
  };

  db.users.push(newUser);

  // Create an initial current-month bill for the newly registered flat if none exists
  const hasBill = db.bills.some((b) => b.flatNumber === normalizedFlat && b.month === 'December 2026');
  if (!hasBill) {
    db.bills.unshift({
      id: `BILL-2026-12-${normalizedFlat.replace(/[^A-Z0-9]/g, '')}`,
      flatNumber: normalizedFlat,
      residentId: newUser.id,
      residentName: newUser.name,
      month: 'December 2026',
      billingPeriod: '01 Dec 2026 – 31 Dec 2026',
      dueDate: '2026-12-20',
      baseAmount: 3000,
      waterAndLift: 650,
      sinkingFund: 400,
      parkingFee: 200,
      lateFee: 0,
      totalAmount: 4250,
      status: 'Pending',
      paidAt: null,
      paymentMethod: null,
      transactionId: null,
      receiptNumber: null
    });
  }

  saveDb(db);
  res.status(201).json({
    message: `Registration submitted for Flat ${normalizedFlat}. Awaiting Admin approval in Smart Society Residency.`,
    user: sanitizeUser(newUser)
  });
});

// Auth: Me
app.get('/api/auth/me', authenticate, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

// Resident Dashboard summary
app.get('/api/dashboard/resident', authenticate, (req, res) => {
  const db = loadDb();
  const targetFlat = req.user.flatNumber;
  const userBills = db.bills.filter((b) => b.flatNumber === targetFlat);
  const pendingBills = userBills.filter((b) => b.status !== 'Paid');
  const totalDue = pendingBills.reduce((acc, b) => acc + b.totalAmount, 0);

  const flatComplaints = db.complaints.filter(
    (c) => c.flatNumber === targetFlat || c.residentId === req.user.id
  );
  const activePolls = db.polls
    .filter((p) => p.status === 'active')
    .map((p) => ({
      ...p,
      userVotedOptionId: p.votedFlats?.[targetFlat] || null,
      totalVotes: p.options.reduce((s, o) => s + o.votes, 0)
    }));

  const urgentNotices = db.notices.filter((n) => n.priority === 'High').slice(0, 3);

  res.json({
    user: sanitizeUser(req.user),
    totalDue,
    pendingBillsCount: pendingBills.length,
    nextDueDate: pendingBills[0]?.dueDate || null,
    recentBills: userBills.slice(0, 3),
    complaints: flatComplaints,
    activePolls,
    urgentNotices,
    latestNotices: db.notices.slice(0, 4)
  });
});

// Complaints: List
app.get('/api/complaints', authenticate, (req, res) => {
  const db = loadDb();
  const sorted = [...db.complaints].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ complaints: sorted, staff: STAFF_MEMBERS });
});

// Complaints: Create
app.post('/api/complaints', authenticate, (req, res) => {
  const { title, category, description, flatNumber, priority, imageDataUrl } = req.body || {};
  if (!category || !description) {
    return res.status(400).json({ error: 'Category and detailed description are required.' });
  }
  const db = loadDb();
  const flat = (flatNumber || req.user.flatNumber || '').trim().toUpperCase();
  const nowIso = new Date().toISOString();
  const cleanTitle = title?.trim() || `${category} Issue — Flat ${flat}`;
  const ticketId = `CMP-2026-${Math.floor(100 + Math.random() * 900)}`;

  const newComplaint = {
    id: ticketId,
    title: cleanTitle,
    category,
    description: description.trim(),
    flatNumber: flat,
    residentId: req.user.id,
    residentName: req.user.name,
    priority: priority || 'Normal',
    status: 'Open',
    assignedTo: 'Unassigned',
    staffId: null,
    createdAt: nowIso,
    updatedAt: nowIso,
    imageUrl: imageDataUrl || CATEGORY_IMAGES[category] || CATEGORY_IMAGES.Maintenance,
    rating: null,
    feedback: '',
    timeline: [
      {
        step: 'Submitted',
        note: `Ticket raised by Flat ${flat} via Smart Society Residency Portal`,
        timestamp: nowIso,
        actor: req.user.name
      }
    ]
  };

  db.complaints.unshift(newComplaint);
  saveDb(db);
  res.status(201).json({ complaint: newComplaint });
});

// Complaints: Admin Assign Staff
app.patch('/api/complaints/:id/assign', authenticate, requireAdmin, (req, res) => {
  const { staffId, note } = req.body || {};
  const db = loadDb();
  const complaint = db.complaints.find((c) => c.id === req.params.id);
  if (!complaint) {
    return res.status(404).json({ error: 'Complaint not found.' });
  }
  const staff = STAFF_MEMBERS.find((s) => s.id === staffId);
  if (!staff) {
    return res.status(400).json({ error: 'Please select a valid staff member.' });
  }

  const nowIso = new Date().toISOString();
  complaint.staffId = staff.id;
  complaint.assignedTo = `${staff.name} (${staff.role})`;
  complaint.status = 'In Progress';
  complaint.updatedAt = nowIso;

  complaint.timeline.push({
    step: 'Assigned to Staff',
    note: `Assigned to ${staff.name} — ${staff.role}`,
    timestamp: nowIso,
    actor: req.user.name
  });
  complaint.timeline.push({
    step: 'In Progress',
    note: note?.trim() || `${staff.name} dispatched to inspect Flat ${complaint.flatNumber}`,
    timestamp: nowIso,
    actor: staff.name
  });

  saveDb(db);
  res.json({ complaint });
});

// Complaints: Admin Update Status
app.patch('/api/complaints/:id/status', authenticate, requireAdmin, (req, res) => {
  const { status, note } = req.body || {};
  if (!['Open', 'In Progress', 'Resolved'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }
  const db = loadDb();
  const complaint = db.complaints.find((c) => c.id === req.params.id);
  if (!complaint) {
    return res.status(404).json({ error: 'Complaint not found.' });
  }
  const nowIso = new Date().toISOString();
  complaint.status = status;
  complaint.updatedAt = nowIso;
  complaint.timeline.push({
    step: status,
    note: note?.trim() || `Status updated to ${status} by Management Committee`,
    timestamp: nowIso,
    actor: req.user.name
  });

  saveDb(db);
  res.json({ complaint });
});

// Complaints: Resident Rating & Feedback
app.post('/api/complaints/:id/rating', authenticate, (req, res) => {
  const { rating, feedback } = req.body || {};
  const numericRating = Number(rating);
  if (!numericRating || numericRating < 1 || numericRating > 5) {
    return res.status(400).json({ error: 'Rating must be between 1 and 5 stars.' });
  }
  const db = loadDb();
  const complaint = db.complaints.find((c) => c.id === req.params.id);
  if (!complaint) {
    return res.status(404).json({ error: 'Complaint not found.' });
  }
  if (complaint.status !== 'Resolved') {
    return res.status(400).json({ error: 'Only resolved tickets can be rated.' });
  }
  complaint.rating = numericRating;
  complaint.feedback = feedback ? String(feedback).trim() : '';
  complaint.updatedAt = new Date().toISOString();

  saveDb(db);
  res.json({ complaint });
});

// Polls: List
app.get('/api/polls', authenticate, (req, res) => {
  const db = loadDb();
  const flat = req.user.flatNumber;
  const polls = db.polls.map((poll) => {
    const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes, 0);
    return {
      ...poll,
      totalVotes,
      userVotedOptionId: poll.votedFlats?.[flat] || null
    };
  });
  res.json({ polls });
});

// Polls: Cast Vote (1 vote per household/flat)
app.post('/api/polls/:id/vote', authenticate, (req, res) => {
  const { optionId } = req.body || {};
  const db = loadDb();
  const poll = db.polls.find((p) => p.id === req.params.id);
  if (!poll) {
    return res.status(404).json({ error: 'Poll not found.' });
  }
  if (poll.status !== 'active') {
    return res.status(400).json({ error: 'This poll has already closed.' });
  }
  const flat = req.user.flatNumber;
  if (poll.votedFlats && poll.votedFlats[flat]) {
    return res.status(409).json({
      error: `Household ${flat} has already voted in this poll. One vote per flat is strictly enforced.`
    });
  }
  const option = poll.options.find((o) => o.id === optionId);
  if (!option) {
    return res.status(400).json({ error: 'Invalid poll option selected.' });
  }
  option.votes += 1;
  poll.votedFlats = poll.votedFlats || {};
  poll.votedFlats[flat] = optionId;

  saveDb(db);
  const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes, 0);
  res.json({
    poll: {
      ...poll,
      totalVotes,
      userVotedOptionId: optionId
    }
  });
});

// Polls: Admin Create
app.post('/api/polls', authenticate, requireAdmin, (req, res) => {
  const { title, description, category, targetAudience, endsAt, options } = req.body || {};
  if (!title || !Array.isArray(options) || options.filter((o) => o && o.trim()).length < 2) {
    return res.status(400).json({ error: 'Poll title and at least 2 options are required.' });
  }
  const db = loadDb();
  const cleanOptions = options
    .map((o) => String(o).trim())
    .filter(Boolean)
    .map((label, idx) => ({
      id: `opt-${Date.now()}-${idx}`,
      label,
      votes: 0
    }));

  const newPoll = {
    id: `POLL-2026-${Math.floor(10 + Math.random() * 89)}`,
    title: String(title).trim(),
    description: description ? String(description).trim() : 'Community governance vote issued by Smart Society Residency Committee.',
    category: category || 'Governance',
    targetAudience: targetAudience || 'All Residents',
    status: 'active',
    createdAt: new Date().toISOString(),
    endsAt: endsAt ? new Date(endsAt).toISOString() : new Date(Date.now() + 7 * 86400000).toISOString(),
    createdBy: `${req.user.name} (${req.user.designation || 'Admin'})`,
    options: cleanOptions,
    votedFlats: {}
  };

  db.polls.unshift(newPoll);
  saveDb(db);
  res.status(201).json({
    poll: {
      ...newPoll,
      totalVotes: 0,
      userVotedOptionId: null
    }
  });
});

// Polls: Admin Close
app.patch('/api/polls/:id/close', authenticate, requireAdmin, (req, res) => {
  const db = loadDb();
  const poll = db.polls.find((p) => p.id === req.params.id);
  if (!poll) {
    return res.status(404).json({ error: 'Poll not found.' });
  }
  const total = poll.options.reduce((s, o) => s + o.votes, 0);
  const top = [...poll.options].sort((a, b) => b.votes - a.votes)[0];
  const pct = total > 0 ? Math.round((top.votes / total) * 100) : 0;

  poll.status = 'closed';
  poll.resolutionOutcome = total > 0 ? `${top.label} (${pct}% Consensus)` : 'Closed with 0 votes';
  saveDb(db);
  res.json({ poll });
});

// Bills & Finance Transparency
app.get('/api/bills', authenticate, (req, res) => {
  const db = loadDb();
  const bills =
    req.user.role === 'admin'
      ? db.bills
      : db.bills.filter((b) => b.flatNumber === req.user.flatNumber);

  res.json({
    bills,
    financeLedger: db.financeLedger,
    societyMeta: db.societyMeta
  });
});

// Bills: Pay Bill (Mock Razorpay/Stripe gateway)
app.post('/api/bills/:id/pay', authenticate, (req, res) => {
  const { paymentMethod } = req.body || {};
  const db = loadDb();
  const bill = db.bills.find((b) => b.id === req.params.id);
  if (!bill) {
    return res.status(404).json({ error: 'Maintenance bill not found.' });
  }
  if (req.user.role !== 'admin' && bill.flatNumber !== req.user.flatNumber) {
    return res.status(403).json({ error: 'You can only pay bills belonging to your flat.' });
  }
  if (bill.status === 'Paid') {
    return res.status(400).json({ error: 'This maintenance bill is already paid.' });
  }

  bill.status = 'Paid';
  bill.paidAt = new Date().toISOString();
  bill.paymentMethod = paymentMethod || 'UPI (Instant Pay)';
  bill.transactionId = `SSR-TXN-${Math.floor(1000000 + Math.random() * 9000000)}`;
  bill.receiptNumber = `SSR-RCPT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

  // Reflect collected amount in December 2026 ledger
  const decEntry = db.financeLedger.monthlyTrend.find((m) => m.month === 'Dec 2026');
  if (decEntry) {
    decEntry.income += bill.totalAmount;
  }

  saveDb(db);
  res.json({ bill });
});

// Notices: List
app.get('/api/notices', authenticate, (req, res) => {
  const db = loadDb();
  const sorted = [...db.notices].sort((a, b) => new Date(b.date) - new Date(a.date));
  res.json({ notices: sorted });
});

// Notices: Admin Create
app.post('/api/notices', authenticate, requireAdmin, (req, res) => {
  const { title, category, priority, description, attachmentName } = req.body || {};
  if (!title || !category || !description) {
    return res.status(400).json({ error: 'Title, category, and description are required.' });
  }
  const db = loadDb();
  const cleanAttachment =
    attachmentName?.trim() || `${title.trim().replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 32)}.pdf`;

  const newNotice = {
    id: `NTC-2026-${Math.floor(10 + Math.random() * 89)}`,
    title: String(title).trim(),
    category,
    priority: priority || 'Normal',
    date: new Date().toISOString(),
    author: `${req.user.name} (${req.user.designation || 'Managing Committee'})`,
    description: String(description).trim(),
    imageUrl: NOTICE_CATEGORY_IMAGES[category] || NOTICE_CATEGORY_IMAGES.Maintenance,
    attachmentName: cleanAttachment,
    attachmentSize: '385 KB',
    attachmentPreviewText: `OFFICIAL CIRCULAR — SMART SOCIETY RESIDENCY\n\nTitle: ${title.trim()}\nCategory: ${category} | Priority: ${priority || 'Normal'}\nIssued By: ${req.user.name}\n\n${description.trim()}\n\nBy Order of the Managing Committee,\nSmart Society Residency`
  };

  db.notices.unshift(newNotice);
  saveDb(db);
  res.status(201).json({ notice: newNotice });
});

// Notices: Admin Delete
app.delete('/api/notices/:id', authenticate, requireAdmin, (req, res) => {
  const db = loadDb();
  const idx = db.notices.findIndex((n) => n.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Notice not found.' });
  }
  db.notices.splice(idx, 1);
  saveDb(db);
  res.json({ deleted: true });
});

// Admin Overview & Management Data
app.get('/api/admin/overview', authenticate, requireAdmin, (req, res) => {
  const db = loadDb();
  const residents = db.users
    .filter((u) => u.role === 'resident')
    .map((u) => {
      const flatBills = db.bills.filter((b) => b.flatNumber === u.flatNumber);
      const pendingDues = flatBills
        .filter((b) => b.status !== 'Paid')
        .reduce((sum, b) => sum + b.totalAmount, 0);
      return {
        ...sanitizeUser(u),
        pendingDues,
        billsCount: flatBills.length
      };
    });

  const currentMonthBills = db.bills.filter((b) => b.month === 'December 2026');
  const paidBillsCount = currentMonthBills.filter((b) => b.status === 'Paid').length;
  const collectionRate =
    currentMonthBills.length > 0 ? Math.round((paidBillsCount / currentMonthBills.length) * 100) : 100;

  const activeComplaintsCount = db.complaints.filter((c) => c.status !== 'Resolved').length;
  const openPollsCount = db.polls.filter((p) => p.status === 'active').length;

  const totalCollectedDec = currentMonthBills
    .filter((b) => b.status === 'Paid')
    .reduce((sum, b) => sum + b.totalAmount, 0);
  const totalPendingDec = currentMonthBills
    .filter((b) => b.status !== 'Paid')
    .reduce((sum, b) => sum + b.totalAmount, 0);

  res.json({
    metrics: {
      totalResidents: Math.max(db.societyMeta.totalFlats, residents.length),
      registeredAccounts: residents.length,
      pendingApprovals: residents.filter((r) => r.status === 'pending').length,
      collectionRate,
      activeComplaints: activeComplaintsCount,
      openPolls: openPollsCount,
      totalCollectedDec,
      totalPendingDec
    },
    residents,
    staff: STAFF_MEMBERS,
    complaints: db.complaints,
    polls: db.polls.map((p) => ({
      ...p,
      totalVotes: p.options.reduce((s, o) => s + o.votes, 0)
    })),
    notices: db.notices,
    bills: db.bills,
    financeLedger: db.financeLedger
  });
});

// Admin: Approve Resident Registration
app.patch('/api/admin/residents/:id/approve', authenticate, requireAdmin, (req, res) => {
  const db = loadDb();
  const user = db.users.find((u) => u.id === req.params.id);
  if (!user) {
    return res.status(404).json({ error: 'Resident not found.' });
  }
  user.status = 'approved';
  saveDb(db);
  res.json({ resident: sanitizeUser(user) });
});

// Admin: View Resident Ledger
app.get('/api/admin/residents/:id/ledger', authenticate, requireAdmin, (req, res) => {
  const db = loadDb();
  const user = db.users.find((u) => u.id === req.params.id);
  if (!user) {
    return res.status(404).json({ error: 'Resident not found.' });
  }
  const flatBills = db.bills.filter((b) => b.flatNumber === user.flatNumber);
  res.json({
    resident: sanitizeUser(user),
    bills: flatBills
  });
});

// Serve built client in production if present
const clientDistPath = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  loadDb();
  console.log(`Smart Society Residency API running at http://localhost:${PORT}`);
});
