/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from "react";
import { Bill, Chamber, Legislator, LegislativeStage } from "../types";
import { STAGE_ORDER, StageTrack, formatDate, stageLabel } from "./StageTrack";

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

const SEARCH_SUGGESTIONS = ["Electoral Act", "Appropriation", "Health", "Lagos"];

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

  // A name or place that matches a member (and no bill title) opens that member;
  // anything else opens the Bills list filtered by the query.
  const runSearch = (raw: string) => {
    const query = raw.trim();
    if (!query) return;
    const q = query.toLowerCase();
    const billTitleMatch = bills.some((b) => b.title.toLowerCase().includes(q) || b.billNumber.toLowerCase() === q);
    const memberMatches = legislators.filter((l) => l.name.toLowerCase().includes(q));
    if (!billTitleMatch && memberMatches.length === 1) {
      onSelectLegislator(memberMatches[0].id);
      return;
    }
    if (!billTitleMatch && memberMatches.length > 1) {
      onNavigateTab("mps");
      return;
    }
    onSearchBills(query);
  };

  // Some records carry dates in the future; leave those out of "recently updated".
  const todayISO = new Date().toISOString().slice(0, 10);
  const recentBills = useMemo(
    () =>
      bills
        .filter((b) => (b.lastUpdated || b.dateProposed || "") <= todayISO)
        .sort((a, b) => (b.lastUpdated || b.dateProposed || "").localeCompare(a.lastUpdated || a.dateProposed || ""))
        .slice(0, 6),
    [bills, todayISO]
  );

  const stageCounts = useMemo(() => {
    const counts = new Map<LegislativeStage, number>();
    for (const bill of bills) counts.set(bill.currentStage, (counts.get(bill.currentStage) || 0) + 1);
    const rows = STAGE_ORDER.map((stage) => ({ stage, count: counts.get(stage) || 0 }));
    const vetoed = counts.get(LegislativeStage.VETOED) || 0;
    if (vetoed > 0) rows.push({ stage: LegislativeStage.VETOED, count: vetoed });
    return rows;
  }, [bills]);
  const maxStageCount = Math.max(1, ...stageCounts.map((r) => r.count));

  const senators = legislators.filter((l) => l.chamber === Chamber.SENATE).length;
  const representatives = legislators.filter((l) => l.chamber === Chamber.HOUSE_OF_REPS).length;
  const stillBeforeAssembly = bills.filter(
    (b) => b.currentStage !== LegislativeStage.ASSENT && b.currentStage !== LegislativeStage.VETOED
  ).length;

  const figures = [
    { value: stats.totalBills.toLocaleString(), label: "bills being tracked" },
    { value: stillBeforeAssembly.toLocaleString(), label: "still before the Assembly" },
    { value: stats.totalPassed.toLocaleString(), label: "signed into law" },
    { value: `${senators} + ${representatives}`, label: "senators and representatives" },
  ];

  const waysToTakePart = [
    {
      tab: "watchlist",
      title: "Follow a bill",
      body: "Add bills to your watchlist and see where each one has reached at a glance.",
      action: "Open your watchlist",
    },
    {
      tab: "mps",
      title: "Write to your representative",
      body: "Look up your senator or member of the House by name or state, and send them a message.",
      action: "Find your representative",
    },
    {
      tab: "propose",
      title: "Suggest a new law",
      body: "Describe the change you want and choose a member you’d like to sponsor it.",
      action: "Propose a bill",
    },
    {
      tab: "ai-copilot",
      title: "Ask a question",
      body: "Get a plain-language explanation of a bill or of how the Assembly works.",
      action: "Ask a question",
    },
  ];

  return (
    <div className="space-y-14 sm:space-y-16" id="platform-homepage-landing">
      {/* Introduction and search */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pt-2" id="hero-welcome-banner">
        <div className="lg:col-span-7 space-y-6">
          <h1 className="font-serif text-[2.4rem] sm:text-5xl leading-[1.08] font-medium tracking-[-0.015em] text-ink">
            See what the National Assembly is doing, one bill at a time.
          </h1>
          <p className="text-lg sm:text-xl leading-relaxed text-ink-2 max-w-[38rem]">
            Follow bills through the Senate and the House of Representatives, look up the people who
            represent you, and tell them what you think.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runSearch(searchQuery);
            }}
            className="space-y-2.5 max-w-[38rem]"
            role="search"
            id="publications-search-form"
          >
            <label htmlFor="home-search" className="block text-sm font-semibold text-ink">
              Search bills and members
            </label>
            <div className="flex">
              <input
                id="home-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="A bill title, bill number or member’s name"
                className="min-w-0 flex-1 bg-white border border-ink px-3.5 py-3 text-base text-ink placeholder:text-ink-3 focus:outline-none focus:ring-2 focus:ring-accent/30 rounded-none"
              />
              <button
                type="submit"
                className="shrink-0 bg-ink text-paper px-5 text-base font-semibold hover:bg-accent-strong transition-colors cursor-pointer"
              >
                Search
              </button>
            </div>
            <p className="text-sm text-ink-3">
              Try{" "}
              {SEARCH_SUGGESTIONS.map((s, i) => (
                <React.Fragment key={s}>
                  <button
                    type="button"
                    onClick={() => runSearch(s)}
                    className="text-ink-2 underline decoration-rule underline-offset-[3px] hover:text-accent hover:decoration-accent cursor-pointer"
                  >
                    {s}
                  </button>
                  {i < SEARCH_SUGGESTIONS.length - 1 ? ", " : ""}
                </React.Fragment>
              ))}
            </p>
          </form>
        </div>

        {/* At a glance */}
        <aside className="lg:col-span-5 lg:border-l lg:border-rule lg:pl-12" aria-labelledby="at-a-glance">
          <h2 id="at-a-glance" className="text-sm font-semibold text-ink border-b border-ink pb-2">
            At a glance
          </h2>
          <dl className="divide-y divide-rule" id="header-stats-ribbon">
            {figures.map((f) => (
              <div key={f.label} className="flex items-baseline justify-between gap-4 py-3.5">
                <dt className="text-base text-ink-2 order-2 text-right">{f.label}</dt>
                <dd className="font-serif text-3xl font-medium tabular-nums text-ink order-1">{f.value}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </section>

      {/* Recent activity and where bills are */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2" id="trending-bills-spot">
          <div className="flex items-baseline justify-between border-t-2 border-ink pt-3">
            <h2 className="font-serif text-2xl font-semibold text-ink">Recently updated</h2>
            <button
              type="button"
              onClick={() => onNavigateTab("bills")}
              className="text-sm font-semibold text-accent hover:underline underline-offset-[3px] cursor-pointer"
            >
              All bills →
            </button>
          </div>

          <ol className="divide-y divide-rule border-b border-rule mt-2">
            {recentBills.map((bill) => (
              <li key={bill.id}>
                <button
                  type="button"
                  onClick={() => onSelectBill(bill.id)}
                  className="group w-full text-left py-4 grid grid-cols-1 sm:grid-cols-[1fr_11rem] gap-x-8 gap-y-2 cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-ink-3">
                      <span className="font-mono text-ink-2">{bill.billNumber}</span>
                      <span className="mx-1.5">·</span>
                      {bill.chamberOfOrigin === Chamber.SENATE ? "Senate" : "House of Representatives"}
                    </p>
                    <h3 className="mt-1 text-[17px] font-semibold leading-snug text-ink group-hover:text-accent group-hover:underline underline-offset-[3px] decoration-1">
                      {bill.title}
                    </h3>
                  </div>
                  <div className="sm:pt-5">
                    <p className="text-sm text-ink-2">
                      {stageLabel(bill.currentStage)}
                      <span className="text-ink-3"> · {formatDate(bill.lastUpdated || bill.dateProposed)}</span>
                    </p>
                    <StageTrack stage={bill.currentStage} className="mt-1.5 max-w-[11rem]" />
                  </div>
                </button>
              </li>
            ))}
          </ol>
        </div>

        <aside id="stage-breakdown" aria-labelledby="where-bills-are">
          <div className="border-t-2 border-ink pt-3">
            <h2 id="where-bills-are" className="font-serif text-2xl font-semibold text-ink">
              Where bills are now
            </h2>
          </div>
          <dl className="mt-3 space-y-2.5">
            {stageCounts.map(({ stage, count }) => (
              <div key={stage}>
                <div className="flex items-baseline justify-between text-sm">
                  <dt className="text-ink-2">{stageLabel(stage)}</dt>
                  <dd className="tabular-nums font-semibold text-ink">{count.toLocaleString()}</dd>
                </div>
                <div className="mt-1 h-1.5 bg-paper-2">
                  <div
                    className={`h-full ${
                      stage === LegislativeStage.ASSENT
                        ? "bg-accent"
                        : stage === LegislativeStage.VETOED
                        ? "bg-alert"
                        : "bg-ink-3"
                    }`}
                    style={{ width: `${(count / maxStageCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-sm leading-relaxed text-ink-3">
            A bill is read in each chamber, examined by a committee, read a third time, reconciled between
            the Senate and the House, and then sent to the President for assent.
          </p>
        </aside>
      </section>

      {/* Ways to take part */}
      <section aria-labelledby="take-part" id="bento-navigation-spotlight">
        <div className="border-t-2 border-ink pt-3">
          <h2 id="take-part" className="font-serif text-2xl font-semibold text-ink">
            Take part
          </h2>
        </div>
        <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-10">
          {waysToTakePart.map((item) => (
            <li key={item.tab} className="border-b border-rule lg:border-b-0">
              <button
                type="button"
                onClick={() => onNavigateTab(item.tab)}
                className="group w-full h-full text-left py-5 cursor-pointer flex flex-col items-start justify-start"
              >
                <h3 className="font-serif text-xl font-semibold leading-snug text-ink group-hover:text-accent">
                  {item.title}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{item.body}</p>
                <span className="mt-3 inline-block text-sm font-semibold text-accent group-hover:underline underline-offset-[3px]">
                  {item.action} →
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
