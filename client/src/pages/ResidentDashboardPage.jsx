import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Wrench,
  ReceiptIndianRupee,
  Vote,
  Bell,
  ArrowRight,
  CheckCircle2,
  Clock,
  ShieldCheck
} from 'lucide-react';
import { apiRequest, formatDate, formatINR } from '../utils/api';
import SmartImage from '../components/SmartImage';
import { SOCIETY_IMAGES } from '../utils/images';

export default function ResidentDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/dashboard/resident')
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-600">
        Loading your Resident Dashboard...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="p-6 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900">
          {error || 'Unable to load dashboard.'}
        </div>
      </div>
    );
  }

  const { user, totalDue, pendingBillsCount, nextDueDate, complaints, activePolls, urgentNotices } =
    data;

  const quickActions = [
    {
      title: 'Raise Complaint',
      desc: 'Report plumbing, electrical, security, or lift issues.',
      to: '/complaints',
      icon: Wrench,
      color: 'bg-slate-900 text-white'
    },
    {
      title: 'Pay Maintenance',
      desc: totalDue > 0 ? `${formatINR(totalDue)} pending due` : 'All monthly dues cleared',
      to: '/billing',
      icon: ReceiptIndianRupee,
      color: 'bg-emerald-600 text-white'
    },
    {
      title: 'Vote in Active Poll',
      desc: `${activePolls.length} live community poll(s)`,
      to: '/voting',
      icon: Vote,
      color: 'bg-slate-800 text-emerald-400'
    },
    {
      title: 'View Notices',
      desc: `${urgentNotices.length} high-priority society notice(s)`,
      to: '/notices',
      icon: Bell,
      color: 'bg-amber-600 text-white'
    }
  ];

  const primaryComplaint = complaints[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
      {/* Welcome Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-slate-900 text-white shadow-lg">
        <div className="absolute inset-0">
          <SmartImage
            src={SOCIETY_IMAGES.heroComplex}
            alt="Smart Society Residency"
            fallbackType="hero"
            className="w-full h-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/90 to-slate-900/75" />
        </div>

        <div className="relative p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <SmartImage
              src={user.avatar}
              alt={user.name}
              fallbackType="avatar"
              fallbackLabel={user.name}
              className="h-16 w-16 rounded-2xl object-cover border-2 border-emerald-400/70 shadow"
            />
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold mb-1.5">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified {user.ownershipType || 'Resident'} • Block {user.block}
              </span>
              <h1 className="text-xl sm:text-3xl font-extrabold text-white">
                Welcome back, Resident (Flat {user.flatNumber}) | Smart Society Residency
              </h1>
              <p className="text-sm text-slate-300 mt-1">
                Signed in as <span className="font-semibold text-white">{user.name}</span> •{' '}
                {user.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {user.role === 'admin' && (
              <Link
                to="/admin"
                className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition"
              >
                Switch to Admin Panel
              </Link>
            )}
            <Link
              to="/billing"
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition"
            >
              {totalDue > 0 ? `Pay ${formatINR(totalDue)}` : 'View Receipts'}
            </Link>
          </div>
        </div>
      </div>

      {/* Urgent Alert Bar */}
      {(urgentNotices.length > 0 || totalDue > 0) && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-amber-950">
                {urgentNotices[0]?.title || 'Pending Maintenance Bill Reminder'}
              </p>
              <p className="text-xs text-amber-800">
                {totalDue > 0
                  ? `You have ${pendingBillsCount} pending bill (${formatINR(totalDue)}) due by ${formatDate(nextDueDate)}.`
                  : urgentNotices[0]?.description}
              </p>
            </div>
          </div>
          <Link
            to={totalDue > 0 ? '/billing' : '/notices'}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shrink-0"
          >
            <span>{totalDue > 0 ? 'Pay Now' : 'Read Notice'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Quick Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.title}
              to={action.to}
              className="group bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md hover:border-emerald-300 transition flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between">
                <div className={`h-11 w-11 rounded-xl flex items-center justify-center ${action.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">{action.title}</h3>
                <p className="text-xs text-slate-500 mt-1">{action.desc}</p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Overview Widgets Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Maintenance Due Widget */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Maintenance Due</h2>
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                  totalDue > 0
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {totalDue > 0 ? 'Payment Pending' : 'All Paid'}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-xs font-semibold text-slate-500 uppercase">Total Payable</p>
              <p className="text-3xl font-extrabold text-slate-900 mt-1">{formatINR(totalDue)}</p>
              <p className="text-xs text-slate-500 mt-1">
                {totalDue > 0
                  ? `Flat ${user.flatNumber} • Due by ${formatDate(nextDueDate)}`
                  : `Flat ${user.flatNumber} • Zero pending arrears`}
              </p>
            </div>
          </div>

          <Link
            to="/billing"
            className="mt-5 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition"
          >
            <span>{totalDue > 0 ? 'Proceed to Payment' : 'Download Paid Receipts'}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Active Complaint Timeline Widget */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Active Complaint Status</h2>
              <Link to="/complaints" className="text-xs font-semibold text-emerald-600 hover:underline">
                View All
              </Link>
            </div>

            {primaryComplaint ? (
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-500">{primaryComplaint.id}</span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                      {primaryComplaint.status}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-900 mt-1">{primaryComplaint.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Assigned: {primaryComplaint.assignedTo}
                  </p>
                </div>

                <div className="space-y-2.5 pl-2">
                  {primaryComplaint.timeline.slice(-3).map((step, i) => (
                    <div key={i} className="flex items-start gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-bold text-slate-800">{step.step}</p>
                        <p className="text-[11px] text-slate-500">{step.note}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">No complaints raised for Flat {user.flatNumber}.</p>
            )}
          </div>

          <Link
            to="/complaints"
            className="mt-5 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition"
          >
            <span>Track or Raise Ticket</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Open Polls Widget */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Open Community Polls</h2>
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                {activePolls.length} Active
              </span>
            </div>

            <div className="space-y-3">
              {activePolls.slice(0, 2).map((poll) => (
                <div key={poll.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-sm font-bold text-slate-900 line-clamp-2">{poll.title}</p>
                  <div className="flex items-center justify-between mt-2 text-xs">
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <Clock className="h-3.5 w-3.5" />
                      Ends {formatDate(poll.endsAt)}
                    </span>
                    {poll.userVotedOptionId ? (
                      <span className="text-emerald-700 font-bold">Voted</span>
                    ) : (
                      <span className="text-amber-700 font-bold">Vote Pending</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Link
            to="/voting"
            className="mt-5 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-900 text-sm font-semibold transition"
          >
            <span>Cast Your Flat Vote</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
