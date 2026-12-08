import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  Wrench,
  Vote,
  ReceiptIndianRupee,
  Bell,
  CheckCircle2,
  Users,
  Activity,
  AlertCircle,
  Phone,
  Mail,
  Quote
} from 'lucide-react';
import SmartImage from '../components/SmartImage';
import { SOCIETY_IMAGES } from '../utils/images';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);

  useEffect(() => {
    apiRequest('/public/overview')
      .then(setOverview)
      .catch(() => {});
  }, []);

  const stats = overview?.stats || {
    totalResidentsDisplay: '240+',
    resolvedIssuesRate: 98,
    activePolls: 2,
    lateDues: 0
  };

  const features = [
    {
      title: 'Complaint Management & Staff Tracking',
      desc: 'Raise plumbing, electrical, security, cleaning, or lift tickets with photo evidence and follow live technician timelines from submission to resolution.',
      image: SOCIETY_IMAGES.categories.Maintenance,
      fallbackType: 'Maintenance',
      icon: Wrench,
      badge: 'Live SLA Tracking',
      link: '/complaints'
    },
    {
      title: 'Transparent Online Community Voting',
      desc: 'Participate in verified society polls and AGM resolutions with strict one-vote-per-flat enforcement and real-time result charts.',
      image: SOCIETY_IMAGES.votingAssembly,
      fallbackType: 'voting',
      icon: Vote,
      badge: '1 Flat = 1 Vote',
      link: '/voting'
    },
    {
      title: 'Maintenance Billing & Instant Receipts',
      desc: 'Review itemized monthly maintenance bills, pay seamlessly online, download official Smart Society Residency stamped receipts, and inspect society expense ledgers.',
      image: SOCIETY_IMAGES.financeLedger,
      fallbackType: 'finance',
      icon: ReceiptIndianRupee,
      badge: '100% Auditable',
      link: '/billing'
    },
    {
      title: 'Digital Notice Board & PDF Circulars',
      desc: 'Never miss emergency tank-cleaning alerts, AGM invitations, or cultural carnival announcements with searchable notices and document previews.',
      image: SOCIETY_IMAGES.noticeBoardHero,
      fallbackType: 'General Meetings',
      icon: Bell,
      badge: 'Instant Alerts',
      link: '/notices'
    }
  ];

  return (
    <div>
      {/* Full-Bleed Hero Banner */}
      <section className="relative overflow-hidden bg-slate-900">
        <div className="absolute inset-0">
          <SmartImage
            src={SOCIETY_IMAGES.heroComplex}
            alt="Smart Society Residency Modern Residential Complex"
            fallbackType="hero"
            fallbackLabel="Smart Society Residency"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/80 to-slate-900/60" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs sm:text-sm font-semibold backdrop-blur-sm">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span>Transparent, Accountable, and Connected Community Living</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight drop-shadow-sm">
              Smart Society Residency —{' '}
              <span className="text-emerald-400">Smart Society Governance</span>, Simplified for
              Every Resident.
            </h1>

            <p className="text-base sm:text-xl text-slate-200 leading-relaxed max-w-2xl">
              Manage complaints, monthly maintenance bills, community polls, and official notices in
              one transparent digital platform.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to={user ? '/resident' : '/login'}
                state={{ preferredTab: 'resident' }}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm sm:text-base shadow-lg shadow-emerald-950/50 transition"
              >
                <span>Resident Portal</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                to={user?.role === 'admin' ? '/admin' : '/login'}
                state={{ preferredTab: 'admin' }}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/30 backdrop-blur-sm font-semibold text-sm sm:text-base transition"
              >
                <ShieldCheck className="h-4 w-4 text-amber-400" />
                <span>Admin Access</span>
              </Link>

              <a
                href="#features"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 font-medium text-sm sm:text-base transition"
              >
                <span>Explore Features</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Live Society Dashboard Stats Ticker */}
      <section className="relative z-10 -mt-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Smart Society Residency • Live Community Governance Ticker
              </span>
            </div>
            <span className="text-xs text-slate-500 font-medium">Updated in real time</span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="h-11 w-11 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-extrabold text-slate-900">
                  {stats.totalResidentsDisplay}
                </p>
                <p className="text-xs font-semibold text-slate-500">Total Residents</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
              <div className="h-11 w-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-extrabold text-emerald-700">
                  {stats.resolvedIssuesRate}%
                </p>
                <p className="text-xs font-semibold text-emerald-800/80">Resolved Issues</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="h-11 w-11 rounded-xl bg-slate-800 text-emerald-400 flex items-center justify-center shrink-0">
                <Activity className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-extrabold text-slate-900">{stats.activePolls}</p>
                <p className="text-xs font-semibold text-slate-500">Active Polls</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80">
              <div className="h-11 w-11 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0">
                <AlertCircle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-extrabold text-amber-700">{stats.lateDues}</p>
                <p className="text-xs font-semibold text-amber-800/80">Late Dues</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
              Core Governance Modules
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-1">
              Everything Smart Society Residency Needs
            </h2>
          </div>
          <p className="text-sm sm:text-base text-slate-600 max-w-xl">
            Built for clarity across all age groups — from senior citizens checking water-supply
            notices to committee treasurers auditing maintenance funds.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="group bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg transition-all overflow-hidden flex flex-col"
              >
                <div className="relative h-56 overflow-hidden bg-slate-900">
                  <SmartImage
                    src={feat.image}
                    alt={feat.title}
                    fallbackType={feat.fallbackType}
                    fallbackLabel={feat.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-900/20 to-transparent" />
                  <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 text-slate-900 text-xs font-bold shadow">
                    <Icon className="h-3.5 w-3.5 text-emerald-600" />
                    {feat.badge}
                  </span>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">{feat.title}</h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">{feat.desc}</p>
                  </div>
                  <div>
                    <Link
                      to={user ? feat.link : '/login'}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
                    >
                      <span>Open Module</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Community Life Showcase + Testimonials */}
      <section className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12">
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden shadow-lg border border-slate-200 h-72">
                <SmartImage
                  src={SOCIETY_IMAGES.communityLife}
                  alt="Smart Society Residency Community Living"
                  fallbackType="hero"
                  fallbackLabel="Connected Community Living"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-7 space-y-4">
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
                Resident Voices
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                Trusted Across Blocks A, B, C & D at Smart Society Residency
              </h2>
              <p className="text-slate-600 leading-relaxed">
                By moving maintenance ledgers, staff assignments, and community voting onto one
                verified platform, Smart Society Residency eliminates paper bottlenecks and fosters
                real accountability.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <span className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 text-xs font-semibold">
                  244 Residential Flats
                </span>
                <span className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-semibold">
                  Zero Paperwork Receipts
                </span>
                <span className="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-800 text-xs font-semibold">
                  4-Step Ticket Accountability
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(overview?.testimonials || []).map((t) => (
              <div
                key={t.name}
                className="bg-slate-50 rounded-2xl p-6 border border-slate-200 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <Quote className="h-6 w-6 text-emerald-600 opacity-75" />
                  <p className="text-sm text-slate-700 leading-relaxed">“{t.quote}”</p>
                </div>
                <div className="flex items-center gap-3 pt-2 border-t border-slate-200">
                  <SmartImage
                    src={t.avatar}
                    alt={t.name}
                    fallbackType="avatar"
                    fallbackLabel={t.name}
                    className="h-11 w-11 rounded-full object-cover border border-slate-300"
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-900">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.flat}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Managing Committee Introduction */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
            Elected Leadership
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            Smart Society Residency Managing Committee
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2">
            Reach out directly to our elected office bearers for governance queries, AGM proposals,
            or urgent escalations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(overview?.committeeMembers || []).map((member) => (
            <div
              key={member.email}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between space-y-4"
            >
              <div className="flex items-center gap-4">
                <SmartImage
                  src={member.avatar}
                  alt={member.name}
                  fallbackType="avatar"
                  fallbackLabel={member.name}
                  className="h-16 w-16 rounded-2xl object-cover border border-slate-200"
                />
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-slate-900 text-emerald-400 text-[11px] font-semibold mb-1">
                    {member.designation}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900">{member.name}</h3>
                  <p className="text-xs text-slate-500 font-medium">Flat {member.flat}</p>
                </div>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">{member.bio}</p>

              <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-emerald-600" />
                  <span>{member.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-emerald-600" />
                  <span>{member.phone}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
