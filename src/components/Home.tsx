/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from "react";
import { ArrowRight, ChevronRight, FileText, Users, CheckCircle, Clock, Search } from "lucide-react";
import { Bill, Chamber, Legislator, LegislativeStage } from "../types";
import LegislativeTrendsChart from "./LegislativeTrendsChart";
import billsTrackingImg from "../assets/images/nigerian_bills_tracking_1780678714513.png";
import civicPetitionsImg from "../assets/images/nigerian_civic_petitions_1780678729589.png";
import legislatorsScoresImg from "../assets/images/nigerian_legislators_scores_1780678744320.png";

interface HomeProps {
  bills: Bill[];
  legislators: Legislator[];
  onNavigateTab: (tab: string) => void;
  onSelectBill: (billId: string) => void;
  onSelectLegislator: (legId: string) => void;
  /** Opens the Bills list with the search box pre-filled. */
  onSearchBills: (query: string) => void;
  onRefresh: () => void;
  stats: {
    totalBills: number;
    totalPassed: number;
    totalMPs: number;
    totalVotes: number;
    avgAttendance: number;
  };
}

const STAGE_ORDER: LegislativeStage[] = [
  LegislativeStage.FIRST_READING,
  LegislativeStage.SECOND_READING,
  LegislativeStage.COMMITTEE_ASSIGNMENT,
  LegislativeStage.REPORT,
  LegislativeStage.THIRD_READING,
  LegislativeStage.HARMONIZATION,
  LegislativeStage.ASSENT,
];

const SEARCH_SUGGESTIONS = ["Electoral Act", "Appropriation", "Health", "Lagos"];

function formatDate(value?: string): string {
  const m = value && /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!m) return value || "";
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export default function Home({
  bills,
  legislators,
  onNavigateTab,
  onSelectBill,
  onSelectLegislator,
  onSearchBills,
  stats,
}: HomeProps) {
  const [searchQuery, setSearchQuery] = useState("");

  // A query that names exactly one member (and no bill) opens that member;
  // anything else opens the Bills list filtered by the query.
  const runSearch = (raw: string) => {
    const query = raw.trim();
    if (!query) return;
    const q = query.toLowerCase();
    const billMatch = bills.some((b) => b.title.toLowerCase().includes(q) || b.billNumber.toLowerCase() === q);
    const memberMatches = legislators.filter((l) => l.name.toLowerCase().includes(q));
    if (!billMatch && memberMatches.length === 1) return onSelectLegislator(memberMatches[0].id);
    if (!billMatch && memberMatches.length > 1) return onNavigateTab("mps");
    onSearchBills(query);
  };

  // Some records carry dates in the future; leave those out of "recently updated".
  const todayISO = new Date().toISOString().slice(0, 10);
  const recentBills = useMemo(
    () =>
      bills
        .filter((b) => (b.lastUpdated || b.dateProposed || "") <= todayISO)
        .sort((a, b) => (b.lastUpdated || b.dateProposed || "").localeCompare(a.lastUpdated || a.dateProposed || ""))
        .slice(0, 5),
    [bills, todayISO]
  );

  const stageCounts = useMemo(() => {
    const counts = new Map<LegislativeStage, number>();
    for (const bill of bills) counts.set(bill.currentStage, (counts.get(bill.currentStage) || 0) + 1);
    return STAGE_ORDER.map((stage) => ({ stage, count: counts.get(stage) || 0 }));
  }, [bills]);
  const maxStageCount = Math.max(1, ...stageCounts.map((r) => r.count));

  const senators = legislators.filter((l) => l.chamber === Chamber.SENATE).length;
  const representatives = legislators.filter((l) => l.chamber === Chamber.HOUSE_OF_REPS).length;
  const inProgress = bills.filter(
    (b) => b.currentStage !== LegislativeStage.ASSENT && b.currentStage !== LegislativeStage.VETOED
  ).length;

  const statTiles = [
    { icon: FileText, label: "Bills tracked", value: stats.totalBills.toLocaleString() },
    { icon: Clock, label: "Still in progress", value: inProgress.toLocaleString() },
    { icon: CheckCircle, label: "Signed into law", value: stats.totalPassed.toLocaleString() },
    { icon: Users, label: "Senators", value: senators.toLocaleString() },
    { icon: Users, label: "Representatives", value: representatives.toLocaleString() },
  ];

  const featureCards = [
    {
      tab: "bills",
      img: billsTrackingImg,
      title: "Track bills",
      body: "See where each bill is, from first reading to the President’s signature.",
    },
    {
      tab: "propose",
      img: civicPetitionsImg,
      title: "Suggest a new law",
      body: "Describe the change you want and pick a member to sponsor it.",
    },
    {
      tab: "mps",
      img: legislatorsScoresImg,
      title: "Find your representative",
      body: "Look up senators and House members by name or state and write to them.",
    },
  ];

  return (
    <div className="space-y-12" id="platform-homepage-landing">
      {/* Hero */}
      <section className="py-4 sm:py-8 lg:py-10" id="hero-welcome-banner">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-sm font-semibold text-blue-700">Tenth National Assembly, 2023–2027</p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-display text-slate-950 tracking-tight leading-[1.15]">
              Follow the bills moving through Nigeria’s National Assembly
            </h1>
            <p className="text-slate-600 text-base md:text-lg leading-relaxed max-w-xl">
              See where each bill stands, look up your senator or representative, and tell them what you think.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => onNavigateTab("bills")}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm md:text-base rounded-xl transition flex items-center gap-2 group cursor-pointer"
                id="hero-button"
              >
                <span>Browse bills</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition" />
              </button>
              <button
                onClick={() => onNavigateTab("mps")}
                className="px-6 py-3 bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm md:text-base rounded-xl border border-slate-300 transition cursor-pointer"
                id="hero-secondary-button"
              >
                Find your representative
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <img
              src={billsTrackingImg}
              alt="Bills being tracked in the National Assembly"
              loading="eager"
              decoding="async"
              className="w-full h-auto object-cover max-h-[360px] rounded-2xl border border-slate-200"
            />
          </div>
        </div>
      </section>

      {/* Key figures */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6" id="header-stats-ribbon">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
          {statTiles.map(({ icon: Icon, label, value }, i) => (
            <div
              key={label}
              className={`bg-slate-50 p-4 rounded-xl border border-slate-200/80 ${i === statTiles.length - 1 ? "col-span-2 md:col-span-1" : ""}`}
            >
              <div className="flex items-center gap-2 text-slate-500 text-xs mb-1.5 font-medium">
                <Icon className="w-4 h-4 text-slate-400" />
                <span>{label}</span>
              </div>
              <div className="text-xl md:text-2xl font-bold text-slate-900 font-display tabular-nums">{value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Search */}
      <section className="max-w-3xl mx-auto text-center space-y-4" id="explore-publications-and-impact-section">
        <h2 className="text-2xl sm:text-3xl font-bold font-display text-slate-900 tracking-tight">
          Search bills and members
        </h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSearch(searchQuery);
          }}
          className="max-w-2xl mx-auto"
          role="search"
          id="publications-search-form"
        >
          <div className="flex items-center bg-white border border-slate-300 rounded-full px-4 py-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition">
            <Search className="w-5 h-5 text-slate-400 shrink-0 ml-1 mr-3" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="A bill title, bill number or member’s name"
              aria-label="Search bills and members"
              className="w-full bg-transparent text-slate-800 placeholder-slate-400 text-sm md:text-base focus:outline-none"
            />
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-full text-sm font-bold transition shrink-0 cursor-pointer"
            >
              Search
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 mt-3 text-xs text-slate-500">
            <span>Try:</span>
            {SEARCH_SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => runSearch(s)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-full transition cursor-pointer"
              >
                {s}
              </button>
            ))}
          </div>
        </form>
      </section>

      {/* Recent bills and stage breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4" id="trending-bills-spot">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold font-display text-slate-900">Recently updated bills</h2>
            <button
              onClick={() => onNavigateTab("bills")}
              className="text-sm font-semibold text-blue-600 hover:underline flex items-center gap-0.5 cursor-pointer"
            >
              <span>All bills</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <ul className="divide-y divide-slate-100">
            {recentBills.map((bill) => (
              <li key={bill.id}>
                <button
                  type="button"
                  onClick={() => onSelectBill(bill.id)}
                  className="w-full text-left py-3.5 group cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                    <span className="font-mono">{bill.billNumber}</span>
                    <span>{formatDate(bill.lastUpdated || bill.dateProposed)}</span>
                  </div>
                  <h3 className="mt-1 text-sm font-semibold text-slate-800 leading-snug group-hover:text-blue-600 transition">
                    {bill.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">{bill.currentStage}</p>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4" id="stage-breakdown">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold font-display text-slate-900">Where bills are now</h2>
          </div>
          <dl className="space-y-3">
            {stageCounts.map(({ stage, count }) => (
              <div key={stage}>
                <div className="flex items-baseline justify-between text-sm">
                  <dt className="text-slate-600">{stage === LegislativeStage.ASSENT ? "Signed into law" : stage}</dt>
                  <dd className="font-semibold text-slate-900 tabular-nums">{count.toLocaleString()}</dd>
                </div>
                <div className="mt-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${stage === LegislativeStage.ASSENT ? "bg-blue-600" : "bg-slate-400"}`}
                    style={{ width: `${(count / maxStageCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </dl>
          <p className="text-xs text-slate-500 leading-relaxed pt-1">
            A bill is read in each chamber, examined by a committee, read a third time, reconciled between the
            Senate and the House, then sent to the President for assent.
          </p>
        </section>
      </div>

      {/* Monthly trend */}
      <LegislativeTrendsChart bills={bills} />

      {/* What you can do */}
      <section className="space-y-6" id="what-you-can-do-section">
        <h2 className="text-2xl md:text-3xl font-bold font-display text-slate-900 tracking-tight">
          What you can do here
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featureCards.map((card) => (
            <button
              key={card.tab}
              type="button"
              onClick={() => onNavigateTab(card.tab)}
              className="group text-left bg-white rounded-2xl border border-slate-200 p-4 hover:border-blue-300 transition cursor-pointer"
            >
              <div className="aspect-[16/9] w-full rounded-xl overflow-hidden bg-slate-50 border border-slate-100">
                <img src={card.img} alt="" className="w-full h-full object-cover" />
              </div>
              <h3 className="mt-4 px-1 text-lg font-bold font-display text-slate-900 group-hover:text-blue-600 transition">
                {card.title}
              </h3>
              <p className="mt-1 px-1 text-sm text-slate-500 leading-relaxed">{card.body}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
