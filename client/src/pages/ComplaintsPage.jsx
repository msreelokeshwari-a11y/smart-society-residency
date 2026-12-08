import React, { useEffect, useState } from 'react';
import {
  Wrench,
  PlusCircle,
  CheckCircle2,
  Clock,
  Star,
  Upload,
  UserCheck,
  AlertCircle,
  Image as ImageIcon
} from 'lucide-react';
import { apiRequest, formatDateTime } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import SmartImage from '../components/SmartImage';
import { SOCIETY_IMAGES } from '../utils/images';

const CATEGORIES = [
  { key: 'Plumbing', label: 'Plumbing (Leaks & Pipes)' },
  { key: 'Electrical', label: 'Electrical (Wiring & Meters)' },
  { key: 'Security', label: 'Security (Gate & Guard)' },
  { key: 'Cleaning', label: 'Cleaning & Sanitation' },
  { key: 'Maintenance', label: 'Maintenance (Lifts & Common Area)' }
];

const STAGES = ['Submitted', 'Assigned to Staff', 'In Progress', 'Resolved'];

export default function ComplaintsPage() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [staff, setStaff] = useState([]);
  const [statusTab, setStatusTab] = useState('All');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [form, setForm] = useState({
    category: 'Plumbing',
    title: '',
    description: '',
    flatNumber: user?.flatNumber || '',
    priority: 'Normal',
    imageDataUrl: ''
  });

  const [ratingDrafts, setRatingDrafts] = useState({});

  const loadComplaints = async () => {
    try {
      const data = await apiRequest('/complaints');
      setComplaints(data.complaints || []);
      setStaff(data.staff || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  useEffect(() => {
    if (user?.flatNumber) {
      setForm((prev) => ({ ...prev, flatNumber: prev.flatNumber || user.flatNumber }));
    }
  }, [user]);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError('Please choose an image smaller than 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, imageDataUrl: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const handleCreateComplaint = async (e) => {
    e.preventDefault();
    setError('');
    setToast('');
    setSubmitting(true);
    try {
      const res = await apiRequest('/complaints', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      setComplaints((prev) => [res.complaint, ...prev]);
      setForm({
        category: 'Plumbing',
        title: '',
        description: '',
        flatNumber: user?.flatNumber || '',
        priority: 'Normal',
        imageDataUrl: ''
      });
      setToast(`Complaint ${res.complaint.id} submitted to Smart Society Residency helpdesk.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitRating = async (complaintId) => {
    const draft = ratingDrafts[complaintId] || { rating: 5, feedback: '' };
    if (!draft.rating) return;
    try {
      const res = await apiRequest(`/complaints/${complaintId}/rating`, {
        method: 'POST',
        body: JSON.stringify(draft)
      });
      setComplaints((prev) => prev.map((c) => (c.id === complaintId ? res.complaint : c)));
      setToast(`Thank you! Quality rating saved for ${complaintId}.`);
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredComplaints =
    statusTab === 'All' ? complaints : complaints.filter((c) => c.status === statusTab);

  const counts = {
    All: complaints.length,
    Open: complaints.filter((c) => c.status === 'Open').length,
    'In Progress': complaints.filter((c) => c.status === 'In Progress').length,
    Resolved: complaints.filter((c) => c.status === 'Resolved').length
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
            Smart Society Residency • Service Desk
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            Complaint Management System
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Raise maintenance tickets with photographic evidence and track technician resolution in
            real time.
          </p>
        </div>
      </div>

      {/* Category Visual Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {CATEGORIES.map((cat) => {
          const active = form.category === cat.key;
          return (
            <button
              key={cat.key}
              type="button"
              onClick={() => setForm((prev) => ({ ...prev, category: cat.key }))}
              className={`group relative rounded-2xl overflow-hidden text-left border-2 transition shadow-sm ${
                active
                  ? 'border-emerald-600 ring-2 ring-emerald-500/30'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="h-24 w-full bg-slate-900 relative">
                <SmartImage
                  src={SOCIETY_IMAGES.categories[cat.key]}
                  alt={cat.label}
                  fallbackType={cat.key}
                  fallbackLabel={cat.key}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/40 to-transparent" />
                <div className="absolute bottom-2 left-3 right-2">
                  <p className="text-xs font-bold text-white leading-tight">{cat.key}</p>
                  <p className="text-[10px] text-slate-300 truncate">{cat.label}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {toast && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Raise New Complaint Form */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <div className="h-9 w-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
              <PlusCircle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Raise a New Complaint</h2>
              <p className="text-xs text-slate-500">Auto-routed to Smart Society staff</p>
            </div>
          </div>

          <form onSubmit={handleCreateComplaint} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Flat No *</label>
                <input
                  type="text"
                  required
                  value={form.flatNumber}
                  onChange={(e) => setForm({ ...form, flatNumber: e.target.value })}
                  placeholder="B-102"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Priority</label>
                <select
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  <option value="Normal">Normal</option>
                  <option value="High">High / Urgent</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Issue Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., Bathroom pipe joint dripping"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Detailed Description *
              </label>
              <textarea
                required
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe exact location, severity, and convenient inspection hours..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Supporting Photo Upload (Optional)
              </label>
              <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 border-dashed border-slate-300 hover:border-emerald-500 cursor-pointer bg-slate-50 text-xs font-semibold text-slate-600 transition">
                <Upload className="h-4 w-4 text-emerald-600" />
                <span>{form.imageDataUrl ? 'Change Uploaded Image' : 'Upload Issue Photo'}</span>
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>

              {form.imageDataUrl ? (
                <div className="mt-2.5 relative rounded-xl overflow-hidden border border-slate-200 h-32">
                  <img
                    src={form.imageDataUrl}
                    alt="Supporting upload preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, imageDataUrl: '' }))}
                    className="absolute top-2 right-2 px-2 py-0.5 rounded bg-slate-900/80 text-white text-[11px]"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                  <ImageIcon className="h-3 w-3" />
                  Default {form.category} visual attached if no photo uploaded.
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm shadow-sm transition disabled:opacity-60"
            >
              {submitting ? 'Submitting Ticket...' : 'Submit Complaint Ticket'}
            </button>
          </form>

          {/* Maintenance Staff Directory */}
          <div className="pt-4 border-t border-slate-100 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Verified Maintenance Staff
            </h3>
            <div className="space-y-2">
              {staff.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-200/70"
                >
                  <div className="flex items-center gap-2.5">
                    <SmartImage
                      src={s.avatar}
                      alt={s.name}
                      fallbackType="avatar"
                      fallbackLabel={s.name}
                      className="h-8 w-8 rounded-full object-cover"
                    />
                    <div>
                      <p className="text-xs font-bold text-slate-900">{s.name}</p>
                      <p className="text-[11px] text-slate-500">{s.role}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                    {s.badge}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Complaint Tracking Board */}
        <div className="lg:col-span-8 space-y-5">
          {/* Status Filter Tabs */}
          <div className="bg-white rounded-2xl border border-slate-200 p-2 flex flex-wrap gap-2 shadow-sm">
            {['All', 'Open', 'In Progress', 'Resolved'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusTab(tab)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center gap-2 ${
                  statusTab === tab
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] ${
                    statusTab === tab
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {counts[tab]}
                </span>
              </button>
            ))}
          </div>

          {loading ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500">
              Loading complaints...
            </div>
          ) : filteredComplaints.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500">
              No complaints in "{statusTab}" status.
            </div>
          ) : (
            <div className="space-y-5">
              {filteredComplaints.map((ticket) => {
                const completedSteps = new Set(ticket.timeline.map((t) => t.step));
                const draft = ratingDrafts[ticket.id] || { rating: 5, feedback: '' };
                return (
                  <div
                    key={ticket.id}
                    className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-12">
                      {/* Ticket Image */}
                      <div className="md:col-span-4 h-48 md:h-auto bg-slate-100 relative">
                        <SmartImage
                          src={ticket.imageUrl}
                          alt={ticket.title}
                          fallbackType={ticket.category}
                          fallbackLabel={ticket.category}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-slate-900/85 text-white text-[11px] font-bold">
                          {ticket.category}
                        </span>
                      </div>

                      {/* Ticket Content & Interactive Timeline */}
                      <div className="md:col-span-8 p-5 sm:p-6 space-y-4">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-semibold">
                              <span>{ticket.id}</span>
                              <span>•</span>
                              <span>Flat {ticket.flatNumber}</span>
                              <span>•</span>
                              <span>{ticket.residentName}</span>
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 mt-1">
                              {ticket.title}
                            </h3>
                          </div>

                          <div className="flex items-center gap-2">
                            {ticket.priority === 'High' && (
                              <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                                High Priority
                              </span>
                            )}
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-bold ${
                                ticket.status === 'Resolved'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : ticket.status === 'In Progress'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-slate-200 text-slate-800'
                              }`}
                            >
                              {ticket.status}
                            </span>
                          </div>
                        </div>

                        <p className="text-sm text-slate-600 leading-relaxed">
                          {ticket.description}
                        </p>

                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200/70">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                            <UserCheck className="h-4 w-4 text-emerald-600" />
                            Assigned: {ticket.assignedTo}
                          </span>
                          <span className="inline-flex items-center gap-1 text-slate-500">
                            <Clock className="h-3.5 w-3.5" />
                            Updated {formatDateTime(ticket.updatedAt)}
                          </span>
                        </div>

                        {/* Interactive 4-Step Timeline */}
                        <div className="pt-2">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                            Resolution Progress Timeline
                          </p>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {STAGES.map((stage) => {
                              const done =
                                completedSteps.has(stage) ||
                                (stage === 'Assigned to Staff' && ticket.staffId) ||
                                (ticket.status === 'Resolved' &&
                                  ['Submitted', 'Assigned to Staff', 'In Progress', 'Resolved'].includes(
                                    stage
                                  ));
                              return (
                                <div
                                  key={stage}
                                  className={`p-2 rounded-xl border text-center ${
                                    done
                                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                      : 'bg-slate-50 border-slate-200 text-slate-400'
                                  }`}
                                >
                                  <CheckCircle2
                                    className={`h-4 w-4 mx-auto mb-1 ${
                                      done ? 'text-emerald-600' : 'text-slate-300'
                                    }`}
                                  />
                                  <p className="text-[11px] font-bold leading-tight">{stage}</p>
                                </div>
                              );
                            })}
                          </div>

                          {/* Latest Activity Log */}
                          <div className="mt-3 space-y-1.5 border-l-2 border-emerald-500/40 pl-3">
                            {ticket.timeline.map((ev, idx) => (
                              <div key={idx} className="text-xs">
                                <span className="font-bold text-slate-800">{ev.step}:</span>{' '}
                                <span className="text-slate-600">{ev.note}</span>{' '}
                                <span className="text-[11px] text-slate-400">
                                  ({formatDateTime(ev.timestamp)})
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Feedback & Star Rating for Resolved Tickets */}
                        {ticket.status === 'Resolved' && (
                          <div className="pt-3 border-t border-slate-100">
                            {ticket.rating ? (
                              <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-50/80 border border-emerald-200 rounded-xl p-3">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-bold text-emerald-900">
                                    Resolution Quality Rated:
                                  </span>
                                  <div className="flex items-center gap-0.5">
                                    {[1, 2, 3, 4, 5].map((n) => (
                                      <Star
                                        key={n}
                                        className={`h-4 w-4 ${
                                          n <= ticket.rating
                                            ? 'fill-amber-400 text-amber-500'
                                            : 'text-slate-300'
                                        }`}
                                      />
                                    ))}
                                  </div>
                                </div>
                                {ticket.feedback && (
                                  <p className="text-xs text-emerald-800 italic">
                                    “{ticket.feedback}”
                                  </p>
                                )}
                              </div>
                            ) : (
                              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-xs font-bold text-slate-800">
                                    Rate resolution quality:
                                  </span>
                                  <div className="flex items-center gap-1">
                                    {[1, 2, 3, 4, 5].map((starVal) => (
                                      <button
                                        key={starVal}
                                        type="button"
                                        onClick={() =>
                                          setRatingDrafts((prev) => ({
                                            ...prev,
                                            [ticket.id]: { ...draft, rating: starVal }
                                          }))
                                        }
                                        className="p-0.5"
                                        aria-label={`Rate ${starVal} stars`}
                                      >
                                        <Star
                                          className={`h-5 w-5 transition ${
                                            starVal <= draft.rating
                                              ? 'fill-amber-400 text-amber-500'
                                              : 'text-slate-300 hover:text-amber-300'
                                          }`}
                                        />
                                      </button>
                                    ))}
                                  </div>
                                </div>
                                <div className="flex gap-2">
                                  <input
                                    type="text"
                                    value={draft.feedback}
                                    onChange={(e) =>
                                      setRatingDrafts((prev) => ({
                                        ...prev,
                                        [ticket.id]: { ...draft, feedback: e.target.value }
                                      }))
                                    }
                                    placeholder="Optional feedback on technician work..."
                                    className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleSubmitRating(ticket.id)}
                                    className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                                  >
                                    Submit Rating
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
