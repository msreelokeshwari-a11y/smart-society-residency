import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Users,
  Percent,
  Wrench,
  Vote,
  Bell,
  FileBarChart2,
  CheckCircle2,
  Plus,
  Download,
  X,
  Trash2,
  Eye
} from 'lucide-react';
import { apiRequest, formatDate, formatINR } from '../utils/api';
import SmartImage from '../components/SmartImage';
import { SOCIETY_IMAGES } from '../utils/images';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState('residents'); // residents | complaints | polls | notices | finance
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  // Resident Ledger Modal
  const [ledgerModal, setLedgerModal] = useState(null);

  // Complaint Assignment State
  const [assignDrafts, setAssignDrafts] = useState({});

  // Create Poll Form
  const [pollForm, setPollForm] = useState({
    title: '',
    description: '',
    category: 'Governance',
    targetAudience: 'All Residents',
    endsAt: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    options: ['Yes — Approve Proposal', 'No — Reject Proposal']
  });

  // Post Notice Form
  const [noticeForm, setNoticeForm] = useState({
    title: '',
    category: 'General Meetings',
    priority: 'Normal',
    description: '',
    attachmentName: ''
  });

  const loadAdminOverview = async () => {
    try {
      const res = await apiRequest('/admin/overview');
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminOverview();
  }, []);

  const handleApproveResident = async (residentId) => {
    setError('');
    setToast('');
    try {
      const res = await apiRequest(`/admin/residents/${residentId}/approve`, {
        method: 'PATCH'
      });
      setToast(`Approved registration for ${res.resident.name} (Flat ${res.resident.flatNumber}).`);
      await loadAdminOverview();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleViewLedger = async (residentId) => {
    try {
      const res = await apiRequest(`/admin/residents/${residentId}/ledger`);
      setLedgerModal(res);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAssignComplaint = async (complaintId) => {
    const staffId = assignDrafts[complaintId] || data?.staff?.[0]?.id;
    if (!staffId) return;
    setError('');
    setToast('');
    try {
      await apiRequest(`/complaints/${complaintId}/assign`, {
        method: 'PATCH',
        body: JSON.stringify({ staffId })
      });
      setToast(`Complaint ${complaintId} assigned to staff and moved to In Progress.`);
      await loadAdminOverview();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleResolveComplaint = async (complaintId) => {
    setError('');
    setToast('');
    try {
      await apiRequest(`/complaints/${complaintId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: 'Resolved',
          note: 'Verified and closed by Managing Committee Admin'
        })
      });
      setToast(`Complaint ${complaintId} marked as Resolved.`);
      await loadAdminOverview();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreatePoll = async (e) => {
    e.preventDefault();
    setError('');
    setToast('');
    try {
      const res = await apiRequest('/polls', {
        method: 'POST',
        body: JSON.stringify(pollForm)
      });
      setToast(`Poll "${res.poll.title}" is now live on the Resident Voting portal!`);
      setPollForm({
        title: '',
        description: '',
        category: 'Governance',
        targetAudience: 'All Residents',
        endsAt: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
        options: ['Yes — Approve Proposal', 'No — Reject Proposal']
      });
      await loadAdminOverview();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleClosePoll = async (pollId) => {
    try {
      await apiRequest(`/polls/${pollId}/close`, { method: 'PATCH' });
      setToast(`Poll ${pollId} closed and archived to Voting History Logs.`);
      await loadAdminOverview();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateNotice = async (e) => {
    e.preventDefault();
    setError('');
    setToast('');
    try {
      const res = await apiRequest('/notices', {
        method: 'POST',
        body: JSON.stringify(noticeForm)
      });
      setToast(`Notice "${res.notice.title}" published to Notice Board & Resident Dashboard!`);
      setNoticeForm({
        title: '',
        category: 'General Meetings',
        priority: 'Normal',
        description: '',
        attachmentName: ''
      });
      await loadAdminOverview();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteNotice = async (noticeId) => {
    try {
      await apiRequest(`/notices/${noticeId}`, { method: 'DELETE' });
      setToast('Notice removed from Notice Board.');
      await loadAdminOverview();
    } catch (err) {
      setError(err.message);
    }
  };

  const downloadMonthlyCsvReport = () => {
    if (!data) return;
    const rows = [
      ['Smart Society Residency - Monthly Financial Summary Report'],
      ['Month', 'Income (INR)', 'Expense (INR)', 'Surplus (INR)'],
      ...data.financeLedger.monthlyTrend.map((m) => [
        m.month,
        m.income,
        m.expense,
        m.income - m.expense
      ]),
      [],
      ['Flat Billing Ledger (All Records)'],
      ['Bill ID', 'Flat', 'Resident', 'Month', 'Amount (INR)', 'Status', 'Receipt No'],
      ...data.bills.map((b) => [
        b.id,
        b.flatNumber,
        b.residentName,
        b.month,
        b.totalAmount,
        b.status,
        b.receiptNumber || 'Pending'
      ])
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Smart_Society_Residency_Financial_Report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-500">
        Loading Admin Management Console...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="p-6 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900">
          {error || 'Unable to load Admin Console.'}
        </div>
      </div>
    );
  }

  const { metrics, residents, staff, complaints, polls, notices, financeLedger } = data;
  const maxTrend = Math.max(
    1,
    ...financeLedger.monthlyTrend.flatMap((m) => [m.income, m.expense])
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Admin Header Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-slate-900 text-white shadow-lg">
        <div className="absolute inset-0">
          <SmartImage
            src={SOCIETY_IMAGES.adminCommand}
            alt="Smart Society Residency Admin Command Center"
            fallbackType="hero"
            className="w-full h-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/90 to-slate-900/75" />
        </div>

        <div className="relative p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold">
              <ShieldCheck className="h-3.5 w-3.5" />
              Managing Committee Command Center
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Smart Society Residency — Admin Panel
            </h1>
            <p className="text-sm text-slate-300">
              Approve resident registrations, assign staff tickets, launch polls, publish official
              notices, and export financial reports.
            </p>
          </div>
          <button
            type="button"
            onClick={downloadMonthlyCsvReport}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold shadow-sm self-start md:self-auto"
          >
            <Download className="h-4 w-4" />
            <span>Export Financial Report</span>
          </button>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center shrink-0">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-slate-900">{metrics.totalResidents}</p>
            <p className="text-xs font-semibold text-slate-500">
              Total Residents ({metrics.pendingApprovals} pending)
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <Percent className="h-6 w-6" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-emerald-700">{metrics.collectionRate}%</p>
            <p className="text-xs font-semibold text-slate-500">Dec Collection Rate</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-amber-600 text-white flex items-center justify-center shrink-0">
            <Wrench className="h-6 w-6" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-slate-900">{metrics.activeComplaints}</p>
            <p className="text-xs font-semibold text-slate-500">Active Complaints</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-slate-800 text-emerald-400 flex items-center justify-center shrink-0">
            <Vote className="h-6 w-6" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-slate-900">{metrics.openPolls}</p>
            <p className="text-xs font-semibold text-slate-500">Open Polls</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
          {error}
        </div>
      )}
      {toast && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Admin Module Switcher */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2 flex flex-wrap gap-2 shadow-sm">
        {[
          { id: 'residents', label: 'Manage Residents', icon: Users },
          { id: 'complaints', label: 'Assign Complaints', icon: Wrench },
          { id: 'polls', label: 'Create New Poll', icon: Vote },
          { id: 'notices', label: 'Post Society Notice', icon: Bell },
          { id: 'finance', label: 'Financial Reports', icon: FileBarChart2 }
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ${
                activeTab === t.id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Manage Residents */}
      {activeTab === 'residents' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Resident Directory & Approvals</h2>
              <p className="text-xs text-slate-500">
                Approve pending registrations and inspect per-flat maintenance ledgers.
              </p>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-800">
              {metrics.pendingApprovals} Pending Approval(s)
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-3.5 px-5 font-bold">Resident</th>
                  <th className="py-3.5 px-4 font-bold">Flat / Block</th>
                  <th className="py-3.5 px-4 font-bold">Contact</th>
                  <th className="py-3.5 px-4 font-bold">Approval Status</th>
                  <th className="py-3.5 px-4 font-bold">Pending Dues</th>
                  <th className="py-3.5 px-5 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {residents.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <SmartImage
                          src={r.avatar}
                          alt={r.name}
                          fallbackType="avatar"
                          fallbackLabel={r.name}
                          className="h-9 w-9 rounded-full object-cover"
                        />
                        <div>
                          <p className="font-bold text-slate-900">{r.name}</p>
                          <p className="text-xs text-slate-500">{r.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-800">
                      {r.flatNumber}{' '}
                      <span className="text-xs font-normal text-slate-500">
                        ({r.ownershipType})
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{r.phone}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          r.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {r.status === 'approved' ? 'Approved' : 'Pending'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold">
                      <span className={r.pendingDues > 0 ? 'text-amber-700' : 'text-emerald-700'}>
                        {formatINR(r.pendingDues)}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right space-x-2">
                      {r.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => handleApproveResident(r.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Approve Registration</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleViewLedger(r.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs font-bold"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>View Ledger</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Assign Complaints */}
      {activeTab === 'complaints' && (
        <div className="space-y-4">
          {complaints.map((c) => (
            <div
              key={c.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              <div className="flex items-start gap-4">
                <SmartImage
                  src={c.imageUrl}
                  alt={c.title}
                  fallbackType={c.category}
                  className="h-20 w-24 rounded-xl object-cover shrink-0 border border-slate-200"
                />
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-slate-500">{c.id}</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-800 font-bold">
                      {c.category}
                    </span>
                    <span className="font-semibold text-slate-700">Flat {c.flatNumber}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold ${
                        c.status === 'Resolved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : c.status === 'In Progress'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-200 text-slate-800'
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{c.title}</h3>
                  <p className="text-xs text-slate-600 max-w-2xl">{c.description}</p>
                  <p className="text-xs font-semibold text-emerald-700">
                    Current Assignment: {c.assignedTo}
                  </p>
                </div>
              </div>

              {c.status !== 'Resolved' && (
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
                  <select
                    value={assignDrafts[c.id] || c.staffId || staff[0]?.id}
                    onChange={(e) =>
                      setAssignDrafts((prev) => ({ ...prev, [c.id]: e.target.value }))
                    }
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-medium"
                  >
                    {staff.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} — {s.role}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => handleAssignComplaint(c.id)}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
                  >
                    Assign Staff
                  </button>
                  <button
                    type="button"
                    onClick={() => handleResolveComplaint(c.id)}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                  >
                    Mark Resolved
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: Create New Poll */}
      {activeTab === 'polls' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Launch Community Poll</h2>
            <form onSubmit={handleCreatePoll} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Poll Title *
                </label>
                <input
                  type="text"
                  required
                  value={pollForm.title}
                  onChange={(e) => setPollForm({ ...pollForm, title: e.target.value })}
                  placeholder="e.g., Installation of Rainwater Harvesting Filters"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Proposal Details
                </label>
                <textarea
                  rows={3}
                  value={pollForm.description}
                  onChange={(e) => setPollForm({ ...pollForm, description: e.target.value })}
                  placeholder="Provide cost estimate, timeline, and committee recommendation..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    End Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={pollForm.endsAt}
                    onChange={(e) => setPollForm({ ...pollForm, endsAt: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Target Audience
                  </label>
                  <select
                    value={pollForm.targetAudience}
                    onChange={(e) => setPollForm({ ...pollForm, targetAudience: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option>All Residents</option>
                    <option>Flat Owners Only</option>
                    <option>Block A</option>
                    <option>Block B</option>
                    <option>Block C</option>
                    <option>Block D</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">Voting Options *</label>
                  {pollForm.options.length < 5 && (
                    <button
                      type="button"
                      onClick={() =>
                        setPollForm((p) => ({ ...p, options: [...p.options, ''] }))
                      }
                      className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Option
                    </button>
                  )}
                </div>
                {pollForm.options.map((opt, idx) => (
                  <input
                    key={idx}
                    type="text"
                    required
                    value={opt}
                    onChange={(e) => {
                      const next = [...pollForm.options];
                      next[idx] = e.target.value;
                      setPollForm({ ...pollForm, options: next });
                    }}
                    placeholder={`Option ${idx + 1}`}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                ))}
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm"
              >
                Publish Community Poll
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">All Polls ({polls.length})</h2>
            {polls.map((poll) => (
              <div
                key={poll.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold ${
                        poll.status === 'active'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {poll.status === 'active' ? 'Active' : 'Closed'}
                    </span>
                    <span className="text-slate-500">
                      {poll.targetAudience} • {poll.totalVotes} total votes
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-1">{poll.title}</h3>
                  <p className="text-xs text-slate-500">Ends {formatDate(poll.endsAt)}</p>
                </div>

                {poll.status === 'active' && (
                  <button
                    type="button"
                    onClick={() => handleClosePoll(poll.id)}
                    className="px-3.5 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-800 shrink-0"
                  >
                    Close Poll
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: Post Society Notice */}
      {activeTab === 'notices' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Post Official Society Notice</h2>
            <form onSubmit={handleCreateNotice} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Notice Title *
                </label>
                <input
                  type="text"
                  required
                  value={noticeForm.title}
                  onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                  placeholder="e.g., Visitor Parking Sticker Renewal Drive"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={noticeForm.category}
                    onChange={(e) => setNoticeForm({ ...noticeForm, category: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="Emergency">Emergency</option>
                    <option value="General Meetings">General Meetings</option>
                    <option value="Events">Events</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Priority
                  </label>
                  <select
                    value={noticeForm.priority}
                    onChange={(e) => setNoticeForm({ ...noticeForm, priority: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="Normal">Normal</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description *
                </label>
                <textarea
                  rows={4}
                  required
                  value={noticeForm.description}
                  onChange={(e) => setNoticeForm({ ...noticeForm, description: e.target.value })}
                  placeholder="Enter complete circular instructions for Smart Society Residency residents..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Attachment PDF Name (Optional)
                </label>
                <input
                  type="text"
                  value={noticeForm.attachmentName}
                  onChange={(e) =>
                    setNoticeForm({ ...noticeForm, attachmentName: e.target.value })
                  }
                  placeholder="e.g., Parking_Guidelines_2026.pdf"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm"
              >
                Publish Notice Immediately
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">
              Published Notices ({notices.length})
            </h2>
            {notices.map((n) => (
              <div
                key={n.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800 font-bold">
                      {n.category}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold ${
                        n.priority === 'High'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {n.priority}
                    </span>
                    <span className="text-slate-400">{formatDate(n.date)}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{n.title}</h3>
                  <p className="text-xs text-slate-600 line-clamp-2">{n.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteNotice(n.id)}
                  className="p-2 rounded-lg text-slate-400 hover:text-amber-700 hover:bg-amber-50 shrink-0"
                  title="Delete Notice"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: Financial Reports */}
      {activeTab === 'finance' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Smart Society Residency — Monthly Financial Summary
              </h2>
              <p className="text-xs text-slate-500">
                Dec 2026 Collected: {formatINR(metrics.totalCollectedDec)} • Pending:{' '}
                {formatINR(metrics.totalPendingDec)}
              </p>
            </div>
            <button
              type="button"
              onClick={downloadMonthlyCsvReport}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
            >
              <Download className="h-4 w-4" />
              <span>Download Monthly CSV Summary</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-4">
              <h3 className="text-sm font-bold text-slate-800">
                Revenue Collection vs. Expense Chart
              </h3>
              <div className="grid grid-cols-6 gap-3 items-end h-52 pt-4">
                {financeLedger.monthlyTrend.map((item) => {
                  const incH = Math.round((item.income / maxTrend) * 100);
                  const expH = Math.round((item.expense / maxTrend) * 100);
                  return (
                    <div key={item.month} className="flex flex-col items-center h-full justify-end gap-2">
                      <div className="flex items-end gap-1.5 h-36 w-full justify-center">
                        <div
                          title={`Collected: ${formatINR(item.income)}`}
                          className="w-4 bg-emerald-600 rounded-t-md"
                          style={{ height: `${incH}%` }}
                        />
                        <div
                          title={`Expense: ${formatINR(item.expense)}`}
                          className="w-4 bg-slate-800 rounded-t-md"
                          style={{ height: `${expH}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-bold text-slate-600">
                        {item.month.replace(' 2026', '')}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-900 text-white">
                  <tr>
                    <th className="py-3 px-4">Month</th>
                    <th className="py-3 px-4 text-right">Collected</th>
                    <th className="py-3 px-4 text-right">Expenses</th>
                    <th className="py-3 px-4 text-right">Surplus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {financeLedger.monthlyTrend.map((m) => (
                    <tr key={m.month}>
                      <td className="py-2.5 px-4 font-bold text-slate-900">{m.month}</td>
                      <td className="py-2.5 px-4 text-right text-emerald-700 font-bold">
                        {formatINR(m.income)}
                      </td>
                      <td className="py-2.5 px-4 text-right text-slate-700">
                        {formatINR(m.expense)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-bold text-slate-900">
                        {formatINR(m.income - m.expense)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Resident Ledger Modal */}
      {ledgerModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-emerald-400 font-bold">Flat Maintenance Ledger</p>
                <h3 className="text-base font-bold">
                  {ledgerModal.resident.name} • Flat {ledgerModal.resident.flatNumber}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLedgerModal(null)}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {ledgerModal.bills.length === 0 ? (
                <p className="text-sm text-slate-500">No billing records found for this flat.</p>
              ) : (
                <div className="space-y-2.5">
                  {ledgerModal.bills.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm"
                    >
                      <div>
                        <p className="font-bold text-slate-900">{b.month}</p>
                        <p className="text-xs text-slate-500">
                          {b.status === 'Paid'
                            ? `Paid via ${b.paymentMethod} (${b.receiptNumber})`
                            : `Due by ${formatDate(b.dueDate)}`}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-extrabold text-slate-900">{formatINR(b.totalAmount)}</p>
                        <span
                          className={`text-[11px] font-bold ${
                            b.status === 'Paid' ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {b.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
