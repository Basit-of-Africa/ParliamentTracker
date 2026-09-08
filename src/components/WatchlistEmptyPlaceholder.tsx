/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { motion } from "motion/react";
import { 
  Bookmark, 
  BookmarkCheck, 
  Compass, 
  Sparkles, 
  ArrowRight, 
  Plus, 
  Landmark, 
  FileText, 
  Check, 
  Search,
  CheckCircle2,
  TrendingUp,
  FilePlus2
} from "lucide-react";
import { Bill, Chamber } from "../types";

interface WatchlistEmptyPlaceholderProps {
  bills: Bill[];
  onSelectBill: (billId: string) => void;
  onNavigateToBills: () => void;
  onNavigateToPropose: () => void;
  onToggleBookmark: (billId: string) => void;
}

export default function WatchlistEmptyPlaceholder({
  bills,
  onSelectBill,
  onNavigateToBills,
  onNavigateToPropose,
  onToggleBookmark
}: WatchlistEmptyPlaceholderProps) {
  // Select 3 high-impact bills as recommendations to jumpstart the user's watchlist
  const recommendedBills = React.useMemo(() => {
    // Prefer bills with rich descriptions and active stages
    const priorityKeywords = ["Electricity", "Artificial Intelligence", "Electoral", "Digital", "Constitution"];
    const found: Bill[] = [];

    for (const kw of priorityKeywords) {
      const match = bills.find(
        (b) => !found.some((fb) => fb.id === b.id) && b.title.toLowerCase().includes(kw.toLowerCase())
      );
      if (match) found.push(match);
      if (found.length >= 3) break;
    }

    // Fill remaining if needed
    if (found.length < 3) {
      for (const b of bills) {
        if (!found.some((fb) => fb.id === b.id)) {
          found.push(b);
          if (found.length >= 3) break;
        }
      }
    }

    return found;
  }, [bills]);

  return (
    <div 
      className="bg-white rounded-3xl border border-slate-200/90 p-6 md:p-12 shadow-xs space-y-10"
      id="watchlist-empty-state"
    >
      {/* Central Illustration and Guidance */}
      <div className="max-w-2xl mx-auto text-center space-y-6">
        
        {/* Stylized SVG & Icon Composite Illustration */}
        <div 
          className="relative mx-auto w-full max-w-[460px] h-64 select-none flex items-center justify-center"
          id="watchlist-placeholder-illustration"
        >
          {/* Animated Background Ambience */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <motion.div 
              className="w-72 h-72 rounded-full bg-blue-100/60 blur-2xl"
              animate={{ scale: [0.95, 1.08, 0.95], opacity: [0.5, 0.8, 0.5] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div 
              className="w-56 h-56 rounded-full bg-indigo-100/50 blur-xl -mt-6"
              animate={{ scale: [1.05, 0.92, 1.05], opacity: [0.4, 0.7, 0.4] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>

          {/* Core Vector SVG Artwork */}
          <svg 
            viewBox="0 0 460 260" 
            className="w-full h-full relative z-10 overflow-visible"
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              {/* Soft Gradients */}
              <linearGradient id="nassDomeGrad" x1="230" y1="20" x2="230" y2="120" gradientUnits="userSpaceOnUse">
                <stop stopColor="#e2e8f0" stopOpacity="0.8" />
                <stop stopColor="#f8fafc" stopOpacity="0.2" />
              </linearGradient>

              <linearGradient id="dossierGrad" x1="160" y1="60" x2="300" y2="230" gradientUnits="userSpaceOnUse">
                <stop stopColor="#ffffff" />
                <stop stopColor="#f8fafc" />
              </linearGradient>

              <linearGradient id="secondaryDossierGrad" x1="120" y1="80" x2="240" y2="220" gradientUnits="userSpaceOnUse">
                <stop stopColor="#f1f5f9" />
                <stop stopColor="#e2e8f0" />
              </linearGradient>

              <linearGradient id="ribbonGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#1d4ed8" />
              </linearGradient>

              <linearGradient id="goldRibbonGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#d97706" />
              </linearGradient>

              <filter id="dossierShadow" x="-10%" y="-10%" width="130%" height="130%">
                <feDropShadow dx="0" dy="8" stdDeviation="12" floodColor="#0f172a" floodOpacity="0.08" />
              </filter>

              <filter id="badgeShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#1e293b" floodOpacity="0.1" />
              </filter>
            </defs>

            {/* Background Decorative Ground & Dome Silhouette */}
            <g opacity="0.85">
              {/* National Assembly Pediment & Dome Lines */}
              <path 
                d="M170 110 L230 70 L290 110 Z" 
                fill="url(#nassDomeGrad)" 
                stroke="#cbd5e1" 
                strokeWidth="1.5" 
                strokeLinejoin="round" 
              />
              <path 
                d="M210 70 C210 52 220 40 230 40 C240 40 250 52 250 70 Z" 
                fill="#f1f5f9" 
                stroke="#cbd5e1" 
                strokeWidth="1.5" 
              />
              <line x1="230" y1="28" x2="230" y2="40" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="230" cy="27" r="2.5" fill="#3b82f6" />

              {/* Classical Pillars under Pediment */}
              <line x1="185" y1="110" x2="185" y2="135" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="215" y1="110" x2="215" y2="135" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="245" y1="110" x2="245" y2="135" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="275" y1="110" x2="275" y2="135" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
            </g>

            {/* Oval Base Platform Shadow */}
            <ellipse cx="230" cy="225" rx="145" ry="16" fill="#e2e8f0" opacity="0.6" />
            <ellipse cx="230" cy="223" rx="100" ry="10" fill="#cbd5e1" opacity="0.4" />

            {/* Back Folded Bill Dossier */}
            <g transform="rotate(-7 200 160)">
              <rect 
                x="120" 
                y="85" 
                width="140" 
                height="130" 
                rx="14" 
                fill="url(#secondaryDossierGrad)" 
                stroke="#cbd5e1" 
                strokeWidth="1.5" 
              />
              <line x1="138" y1="112" x2="200" y2="112" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
              <line x1="138" y1="126" x2="225" y2="126" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" opacity="0.3" />
              <line x1="138" y1="140" x2="210" y2="140" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" opacity="0.3" />
            </g>

            {/* Primary Front Bill Document */}
            <g filter="url(#dossierShadow)">
              <rect 
                x="160" 
                y="65" 
                width="155" 
                height="150" 
                rx="16" 
                fill="url(#dossierGrad)" 
                stroke="#e2e8f0" 
                strokeWidth="1.5" 
              />

              {/* Dossier Header Header Line & Parliamentary Crest Emblem */}
              <circle cx="184" cy="90" r="10" fill="#eff6ff" stroke="#bfdbfe" strokeWidth="1.2" />
              <path d="M181 90 L187 90 M184 87 L184 93" stroke="#2563eb" strokeWidth="1.2" strokeLinecap="round" />

              <rect x="202" y="84" width="70" height="6" rx="3" fill="#0f172a" opacity="0.8" />
              <rect x="202" y="94" width="45" height="4" rx="2" fill="#94a3b8" opacity="0.6" />

              {/* Subdued Document Clause Lines */}
              <line x1="178" y1="116" x2="295" y2="116" stroke="#e2e8f0" strokeWidth="1.5" />
              <line x1="178" y1="132" x2="270" y2="132" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" opacity="0.4" />
              <line x1="178" y1="146" x2="290" y2="146" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" opacity="0.3" />
              <line x1="178" y1="160" x2="245" y2="160" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" opacity="0.3" />
              <line x1="178" y1="174" x2="280" y2="174" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" opacity="0.25" />

              {/* Official Stamp Outline */}
              <rect x="178" y="190" width="52" height="14" rx="4" fill="#f0fdf4" stroke="#86efac" strokeWidth="1" />
              <text x="184" y="200" fill="#16a34a" fontSize="7" fontWeight="bold" fontFamily="monospace">
                NASS • GAZETTE
              </text>
            </g>

            {/* Prominent Golden & Blue Bookmark Ribbon draped on the Bill */}
            <g filter="url(#badgeShadow)">
              {/* Ribbon Header Fold */}
              <path 
                d="M268 55 L296 55 L296 112 L282 100 L268 112 Z" 
                fill="url(#ribbonGrad)" 
              />
              <path 
                d="M272 55 L292 55 L292 104 L282 95 L272 104 Z" 
                fill="url(#goldRibbonGrad)" 
                opacity="0.9"
              />
              <circle cx="282" cy="74" r="5" fill="#ffffff" opacity="0.9" />
              <path 
                d="M282 71 L283.2 73.5 L286 73.9 L284 75.8 L284.5 78.5 L282 77.2 L279.5 78.5 L280 75.8 L278 73.9 L280.8 73.5 Z" 
                fill="#d97706" 
              />
            </g>

            {/* Floating Live Badge Left: "First Reading" */}
            <g transform="translate(68, 140)" filter="url(#badgeShadow)">
              <rect width="96" height="30" rx="8" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />
              <circle cx="16" cy="15" r="4" fill="#22c55e" />
              <circle cx="16" cy="15" r="7" stroke="#86efac" strokeWidth="1" strokeDasharray="2 2" />
              <text x="28" y="18" fill="#334155" fontSize="9" fontWeight="bold" fontFamily="sans-serif">
                Active Readings
              </text>
            </g>

            {/* Floating Watchlist Counter Right */}
            <g transform="translate(305, 125)" filter="url(#badgeShadow)">
              <rect width="90" height="32" rx="8" fill="#1e293b" />
              <circle cx="18" cy="16" r="6" fill="#3b82f6" />
              <path d="M16 16 L17.5 17.5 L20.5 14.5" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              <text x="32" y="17" fill="#f8fafc" fontSize="8" fontWeight="bold" fontFamily="sans-serif">
                Track Bills
              </text>
              <text x="32" y="24" fill="#94a3b8" fontSize="7" fontWeight="normal" fontFamily="sans-serif">
                0 / 2,734 Saved
              </text>
            </g>

            {/* Sparkle Decorative Stars */}
            <g transform="translate(130, 48)">
              <path d="M0 6 C4 6 6 4 6 0 C6 4 8 6 12 6 C8 6 6 8 6 12 C6 8 4 6 0 6 Z" fill="#60a5fa" />
            </g>
            <g transform="translate(350, 72)">
              <path d="M0 5 C3.5 5 5 3.5 5 0 C5 3.5 6.5 5 10 5 C6.5 5 5 6.5 5 10 C5 6.5 3.5 5 0 5 Z" fill="#f59e0b" />
            </g>
          </svg>

          {/* Floating Interactive Bookmark Icon Token */}
          <motion.div 
            className="absolute top-4 right-12 bg-white p-2.5 rounded-2xl shadow-md border border-slate-200 text-blue-600 hidden sm:flex items-center gap-1.5"
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <Bookmark className="w-4 h-4 fill-blue-600 text-blue-600" />
            <span className="text-[11px] font-bold text-slate-800">Direct Monitor</span>
          </motion.div>
        </div>

        {/* Textual Guidance & Value Proposition */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-100 text-xs font-bold uppercase tracking-wider">
            <Bookmark className="w-3.5 h-3.5 text-blue-600" />
            <span>Personalized Legislative Radar</span>
          </div>

          <h3 className="text-2xl md:text-3xl font-black font-display text-slate-900 tracking-tight">
            Your Watchlist is Ready to Fill
          </h3>

          <p className="text-sm md:text-base text-slate-600 leading-relaxed font-sans max-w-lg mx-auto">
            You haven't bookmarked any bills yet. Follow key acts and motions through the 10th National Assembly to monitor first readings, public hearings, and presidential assent in real time.
          </p>
        </div>

        {/* Primary Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            onClick={onNavigateToBills}
            className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm rounded-xl shadow-sm shadow-blue-500/15 flex items-center gap-2 transition cursor-pointer"
            id="btn-explore-bills-from-watchlist"
          >
            <Compass className="w-4 h-4" />
            <span>Browse All 2,700+ Bills</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={onNavigateToPropose}
            className="px-5 py-3 bg-slate-100 hover:bg-slate-200/80 text-slate-700 font-bold text-sm rounded-xl border border-slate-200 transition cursor-pointer flex items-center gap-2"
            id="btn-propose-bill-from-watchlist"
          >
            <FilePlus2 className="w-4 h-4 text-slate-500" />
            <span>Draft Citizen Proposal</span>
          </button>
        </div>
      </div>

      {/* Suggested Starting Bills: Instant 1-Click Watchlist Populator */}
      {recommendedBills.length > 0 && (
        <div className="border-t border-slate-150/80 pt-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-slate-900 font-display flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Trending Bills to Get You Started</span>
              </h4>
              <p className="text-xs text-slate-500 font-sans">
                Add high-priority legislation to your watchlist with a single click.
              </p>
            </div>
            <span className="text-[11px] font-mono text-slate-400 font-medium">
              10th Assembly Curated
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="watchlist-quick-suggestions">
            {recommendedBills.map((bill) => (
              <div
                key={bill.id}
                className="bg-slate-50/80 hover:bg-slate-50 rounded-2xl border border-slate-200/80 p-4.5 flex flex-col justify-between space-y-3 transition group shadow-2xs"
                id={`suggested-bill-${bill.id}`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {bill.billNumber}
                    </span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      bill.chamberOfOrigin === Chamber.SENATE
                        ? "bg-rose-50 text-rose-700 border border-rose-100"
                        : "bg-blue-50 text-blue-700 border border-blue-100"
                    }`}>
                      {bill.chamberOfOrigin}
                    </span>
                  </div>

                  <h5 
                    onClick={() => onSelectBill(bill.id)}
                    className="text-xs font-bold text-slate-900 line-clamp-2 group-hover:text-blue-600 transition cursor-pointer"
                    title={bill.title}
                  >
                    {bill.title}
                  </h5>

                  <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                    {bill.summary}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between gap-2">
                  <span className="text-[10px] font-medium text-slate-400">
                    Stage: <strong className="text-slate-700">{bill.currentStage}</strong>
                  </span>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleBookmark(bill.id);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
                    title="Add to Watchlist"
                    id={`btn-quick-add-${bill.id}`}
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Watch</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
