/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  stats: {
    totalBills: number;
    totalPassed: number;
    totalMPs: number;
    totalVotes: number;
    avgAttendance: number;
  };
}

const TABS = [
  { id: "home", label: "Home" },
  { id: "bills", label: "Bills" },
  { id: "mps", label: "Members" },
  { id: "watchlist", label: "My watchlist" },
  { id: "ai-copilot", label: "Ask a question" },
  { id: "propose", label: "Propose a bill" },
];

export default function Header({ activeTab, setActiveTab }: HeaderProps) {
  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <>
      {/* Masthead: scrolls away, like the top of a newspaper page. */}
      <header className="bg-paper" id="app-header">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 py-2 text-xs text-ink-3 border-b border-rule">
            <span>{today}</span>
            <span className="hidden sm:inline">Tenth National Assembly, 2023–2027</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1 sm:gap-6 pt-5 pb-4 sm:pt-7 sm:pb-5">
            <button
              type="button"
              onClick={() => setActiveTab("home")}
              className="text-left cursor-pointer"
              aria-label="Parliament Tracker, home"
            >
              <span className="block font-serif text-[2rem] sm:text-[2.6rem] leading-none font-semibold tracking-[-0.01em] text-ink">
                Parliament Tracker
              </span>
            </button>
            <p className="text-sm text-ink-2 sm:text-right sm:max-w-xs leading-snug">
              Bills and members of Nigeria’s National Assembly
            </p>
          </div>
        </div>
      </header>

      {/* Section navigation: stays at the top while you scroll. */}
      <nav
        className="sticky top-0 z-40 bg-paper/95 backdrop-blur-sm border-t-2 border-ink border-b border-b-rule"
        id="main-navigation"
        aria-label="Sections"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* On narrow screens the list scrolls sideways; the fade at the right edge
              shows there is more, and the end padding lets the last item clear it. */}
          <ul className="flex gap-6 sm:gap-8 overflow-x-auto scrollbar-none pr-10 sm:pr-0 [mask-image:linear-gradient(to_right,black_82%,transparent)] sm:[mask-image:none]">
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <li key={tab.id} className="shrink-0">
                  <button
                    type="button"
                    id={`nav-tab-${tab.id}`}
                    onClick={() => setActiveTab(tab.id)}
                    aria-current={active ? "page" : undefined}
                    className={`py-3 text-[15px] font-semibold border-b-[3px] -mb-px whitespace-nowrap cursor-pointer transition-colors ${
                      active
                        ? "border-accent text-ink"
                        : "border-transparent text-ink-2 hover:text-ink hover:border-rule"
                    }`}
                  >
                    {tab.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </>
  );
}
