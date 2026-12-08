import React, { useEffect, useState } from 'react';
import {
  Bell,
  Search,
  FileText,
  Calendar,
  User,
  AlertTriangle,
  X,
  Download
} from 'lucide-react';
import { apiRequest, formatDate } from '../utils/api';
import SmartImage from '../components/SmartImage';
import { SOCIETY_IMAGES } from '../utils/images';

const CATEGORIES = ['All', 'Emergency', 'General Meetings', 'Events', 'Maintenance'];

export default function NoticesPage() {
  const [notices, setNotices] = useState([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [previewNotice, setPreviewNotice] = useState(null);

  useEffect(() => {
    apiRequest('/notices')
      .then((res) => setNotices(res.notices || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = notices.filter((n) => {
    const matchCategory = category === 'All' || n.category === category;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      n.title.toLowerCase().includes(q) ||
      n.description.toLowerCase().includes(q) ||
      n.author.toLowerCase().includes(q);
    return matchCategory && matchSearch;
  });

  const downloadCircular = (notice) => {
    const text = `${notice.attachmentPreviewText || notice.description}\n\nPublished: ${formatDate(
      notice.date
    )}\nIssued by: ${notice.author}\nSmart Society Residency`;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = notice.attachmentName.replace(/\.pdf$/i, '.txt');
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-slate-900 text-white shadow-lg">
        <div className="absolute inset-0">
          <SmartImage
            src={SOCIETY_IMAGES.noticeBoardHero}
            alt="Smart Society Residency Notice Board"
            fallbackType="General Meetings"
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/85 to-slate-900/75" />
        </div>
        <div className="relative p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold">
              <Bell className="h-3.5 w-3.5" />
              Official Circulars & Community Alerts
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Smart Society Residency Notice Board
            </h1>
            <p className="text-sm text-slate-300">
              Stay updated on emergency maintenance shutdowns, General Body Meetings, cultural
              events, and official committee circulars.
            </p>
          </div>
        </div>
      </div>

      {/* Search & Category Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
                category === cat
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search circulars, meetings, alerts..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
          Loading notices...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
          No notices match your current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((notice) => {
            const isHigh = notice.priority === 'High';
            return (
              <article
                key={notice.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition overflow-hidden flex flex-col"
              >
                <div className="relative h-48 bg-slate-900">
                  <SmartImage
                    src={notice.imageUrl}
                    alt={notice.title}
                    fallbackType={notice.category}
                    fallbackLabel={notice.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/20 to-transparent" />
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-slate-900/85 text-white text-xs font-bold backdrop-blur-sm">
                      {notice.category}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                        isHigh
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-emerald-600 text-white'
                      }`}
                    >
                      {isHigh && <AlertTriangle className="h-3 w-3" />}
                      {notice.priority} Priority
                    </span>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 font-medium">
                        <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                        {formatDate(notice.date)}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium">
                        <User className="h-3.5 w-3.5 text-emerald-600" />
                        {notice.author}
                      </span>
                    </div>

                    <h2 className="text-xl font-bold text-slate-900 leading-snug">
                      {notice.title}
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">{notice.description}</p>
                  </div>

                  {notice.attachmentName && (
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewNotice(notice)}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition truncate max-w-[75%]"
                      >
                        <FileText className="h-4 w-4 text-amber-600 shrink-0" />
                        <span className="truncate">{notice.attachmentName}</span>
                        <span className="text-slate-500 font-normal shrink-0">
                          ({notice.attachmentSize || 'PDF'})
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPreviewNotice(notice)}
                        className="text-xs font-bold text-emerald-600 hover:text-emerald-700 shrink-0"
                      >
                        Preview PDF
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Attached PDF Circular Preview Modal */}
      {previewNotice && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-amber-400" />
                <div>
                  <p className="text-xs text-emerald-400 font-bold">Official PDF Preview</p>
                  <p className="text-sm font-bold truncate max-w-xs sm:max-w-sm">
                    {previewNotice.attachmentName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewNotice(null)}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-slate-50 border border-slate-300 rounded-2xl p-6 font-mono text-xs sm:text-sm text-slate-800 whitespace-pre-wrap leading-relaxed shadow-inner">
                {previewNotice.attachmentPreviewText || previewNotice.description}
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  Issued by {previewNotice.author}
                </span>
                <button
                  type="button"
                  onClick={() => downloadCircular(previewNotice)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Circular</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
