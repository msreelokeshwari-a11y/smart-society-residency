import React, { useEffect, useState } from 'react';
import {
  Vote,
  Clock,
  CheckCircle2,
  ShieldCheck,
  History,
  AlertCircle,
  BarChart3
} from 'lucide-react';
import { apiRequest, formatDate } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import SmartImage from '../components/SmartImage';
import { SOCIETY_IMAGES } from '../utils/images';

const CHART_COLORS = ['#059669', '#1E293B', '#D97706', '#0284C7'];

function DonutChart({ options, totalVotes }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;

  if (totalVotes === 0) {
    return (
      <svg viewBox="0 0 120 120" className="w-32 h-32 mx-auto">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#E2E8F0" strokeWidth="18" />
        <text x="60" y="64" textAnchor="middle" className="fill-slate-500 text-[11px] font-bold">
          0 Votes
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 120 120" className="w-36 h-36 mx-auto">
      {options.map((opt, idx) => {
        const fraction = opt.votes / totalVotes;
        const dashLength = fraction * circumference;
        const dashOffset = -cumulative * circumference;
        cumulative += fraction;
        return (
          <circle
            key={opt.id}
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={CHART_COLORS[idx % CHART_COLORS.length]}
            strokeWidth="18"
            strokeDasharray={`${dashLength} ${circumference}`}
            strokeDashoffset={dashOffset}
            transform="rotate(-90 60 60)"
          />
        );
      })}
      <circle cx="60" cy="60" r="30" fill="#FFFFFF" />
      <text x="60" y="57" textAnchor="middle" className="fill-slate-900 text-sm font-extrabold">
        {totalVotes}
      </text>
      <text x="60" y="70" textAnchor="middle" className="fill-slate-500 text-[9px] font-semibold">
        FLATS VOTED
      </text>
    </svg>
  );
}

function CountdownBadge({ endsAt }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const diff = Math.max(0, new Date(endsAt).getTime() - now);
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);

  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 text-emerald-400 text-xs font-bold">
      <Clock className="h-3.5 w-3.5" />
      {diff > 0 ? `${days}d ${hours}h ${mins}m left` : 'Closing Soon'}
    </span>
  );
}

export default function VotingPage() {
  const { user } = useAuth();
  const [polls, setPolls] = useState([]);
  const [tab, setTab] = useState('active'); // 'active' | 'history'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [votingPollId, setVotingPollId] = useState(null);

  useEffect(() => {
    apiRequest('/polls')
      .then((res) => setPolls(res.polls || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleVote = async (pollId, optionId) => {
    setError('');
    setToast('');
    setVotingPollId(pollId);
    try {
      const res = await apiRequest(`/polls/${pollId}/vote`, {
        method: 'POST',
        body: JSON.stringify({ optionId })
      });
      setPolls((prev) => prev.map((p) => (p.id === pollId ? res.poll : p)));
      setToast(`Vote recorded for Flat ${user?.flatNumber}. Thank you for participating!`);
    } catch (err) {
      setError(err.message);
    } finally {
      setVotingPollId(null);
    }
  };

  const activePolls = polls.filter((p) => p.status === 'active');
  const closedPolls = polls.filter((p) => p.status !== 'active');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-slate-900 text-white shadow-lg">
        <div className="absolute inset-0">
          <SmartImage
            src={SOCIETY_IMAGES.votingAssembly}
            alt="Smart Society Residency Community Voting"
            fallbackType="voting"
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/85 to-emerald-950/75" />
        </div>
        <div className="relative p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
              <ShieldCheck className="h-3.5 w-3.5" />
              1 Vote Per Household Enforced (Flat {user?.flatNumber})
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Online Community Voting & Society Resolutions
            </h1>
            <p className="text-sm text-slate-300">
              Democratic decision-making at Smart Society Residency. Every flat gets one verified,
              auditable vote per resolution.
            </p>
          </div>
          <div className="flex bg-slate-800/90 p-1.5 rounded-xl border border-slate-700 self-start">
            <button
              type="button"
              onClick={() => setTab('active')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition ${
                tab === 'active' ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Vote className="h-4 w-4" />
              <span>Active Community Polls ({activePolls.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('history')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition ${
                tab === 'history' ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              <History className="h-4 w-4" />
              <span>Voting History Logs ({closedPolls.length})</span>
            </button>
          </div>
        </div>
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

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
          Loading community polls...
        </div>
      ) : tab === 'active' ? (
        <div className="space-y-6">
          {activePolls.map((poll) => {
            const hasVoted = Boolean(poll.userVotedOptionId);
            return (
              <div
                key={poll.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-bold">
                      {poll.category}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold">
                      Audience: {poll.targetAudience}
                    </span>
                    {hasVoted ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Flat {user?.flatNumber} Voted
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                        Participation Open
                      </span>
                    )}
                  </div>
                  <CountdownBadge endsAt={poll.endsAt} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-8 space-y-5">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                        {poll.title}
                      </h2>
                      <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                        {poll.description}
                      </p>
                      <p className="text-xs text-slate-400 mt-2">
                        Proposed by {poll.createdBy} • Closes on {formatDate(poll.endsAt)}
                      </p>
                    </div>

                    {/* Poll Options + Live Bar Results */}
                    <div className="space-y-3">
                      {poll.options.map((opt, idx) => {
                        const pct =
                          poll.totalVotes > 0 ? Math.round((opt.votes / poll.totalVotes) * 100) : 0;
                        const isSelected = poll.userVotedOptionId === opt.id;
                        return (
                          <div
                            key={opt.id}
                            className={`rounded-xl border p-4 transition ${
                              isSelected
                                ? 'border-emerald-500 bg-emerald-50/50'
                                : 'border-slate-200 bg-slate-50/50'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                              <div className="flex items-center gap-2">
                                <span
                                  className="h-3 w-3 rounded-full shrink-0"
                                  style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                                />
                                <span className="text-sm font-bold text-slate-900">
                                  {opt.label}
                                </span>
                                {isSelected && (
                                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                                    Your Vote
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-3">
                                <span className="text-sm font-extrabold text-slate-900">
                                  {pct}% ({opt.votes})
                                </span>
                                {!hasVoted && (
                                  <button
                                    type="button"
                                    disabled={votingPollId === poll.id}
                                    onClick={() => handleVote(poll.id, opt.id)}
                                    className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition disabled:opacity-60"
                                  >
                                    {votingPollId === poll.id ? 'Voting...' : 'Vote'}
                                  </button>
                                )}
                              </div>
                            </div>

                            <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all duration-500"
                                style={{
                                  width: `${pct}%`,
                                  backgroundColor: CHART_COLORS[idx % CHART_COLORS.length]
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Donut Chart Breakdown */}
                  <div className="lg:col-span-4 bg-slate-50 rounded-2xl border border-slate-200 p-5 text-center space-y-3">
                    <div className="flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                      <BarChart3 className="h-4 w-4 text-emerald-600" />
                      <span>Live Result Distribution</span>
                    </div>
                    <DonutChart options={poll.options} totalVotes={poll.totalVotes} />
                    <p className="text-xs text-slate-500">
                      {hasVoted
                        ? `Vote locked for Flat ${user?.flatNumber}. Double-voting is disabled.`
                        : `Cast Flat ${user?.flatNumber}'s official vote on the left.`}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {closedPolls.map((poll) => (
            <div
              key={poll.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
                  {poll.category} • {poll.id}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                  {poll.resolutionOutcome || 'Closed'}
                </span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">{poll.title}</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Closed on {formatDate(poll.endsAt)} • Total Households Voted: {poll.totalVotes}
                </p>
                <p className="text-sm text-slate-600 mt-2">{poll.description}</p>
              </div>
              <div className="space-y-2 pt-2 border-t border-slate-100">
                {poll.options.map((opt) => {
                  const pct =
                    poll.totalVotes > 0 ? Math.round((opt.votes / poll.totalVotes) * 100) : 0;
                  return (
                    <div key={opt.id} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-slate-700">
                        <span>{opt.label}</span>
                        <span>
                          {pct}% ({opt.votes} votes)
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-slate-800 rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
