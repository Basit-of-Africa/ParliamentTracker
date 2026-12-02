/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Search, Bookmark, AlertCircle } from "lucide-react";
import { Bill, Chamber, BillCategory, LegislativeStage } from "../types";
import { StageTrack, formatDate, stageLabel } from "./StageTrack";

interface BillsListProps {
  bills: Bill[];
  onSelectBill: (billId: string) => void;
  onNavigateToPropose: () => void;
  bookmarkedIds?: string[];
  onToggleBookmark?: (billId: string) => void;
  emptyStateText?: string;
  /** Pre-fills the search box, e.g. when arriving from the homepage search. */
  initialSearch?: string;
}

export default function BillsList({
  bills,
  onSelectBill,
  onNavigateToPropose,
  bookmarkedIds = [],
  onToggleBookmark,
  emptyStateText,
  initialSearch = "",
}: BillsListProps) {
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest" | "number">("newest");
  
  // Pagination States & Settings
  const ITEMS_PER_PAGE = 12;
  const [currentPage, setCurrentPage] = useState(1);
  
  // Weekly Watchlist Updates Subscription States
  const [isDigestPanelOpen, setIsDigestPanelOpen] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [subSelectedIds, setSubSelectedIds] = useState<string[]>([]);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [activeDigest, setActiveDigest] = useState<{ email: string; billIds: string[] } | null>(() => {
    try {
      const val = localStorage.getItem("nass_watchlist_digest");
      return val ? JSON.parse(val) : null;
    } catch (e) {
      return null;
    }
  });

  const handleTogglePanel = () => {
    if (!isDigestPanelOpen) {
      if (activeDigest) {
        setEmailInput(activeDigest.email);
        const valid = activeDigest.billIds.filter(id => bookmarkedIds.includes(id));
        setSubSelectedIds(valid);
      } else {
        setSubSelectedIds(bookmarkedIds);
      }
    }
    setIsDigestPanelOpen(!isDigestPanelOpen);
  };

  const handleToggleBillSelect = (id: string) => {
    setSubSelectedIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    setSubSelectedIds(bookmarkedIds);
  };

  const handleSelectNone = () => {
    setSubSelectedIds([]);
  };

  const handleSubscribeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput || !emailInput.includes("@")) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    const newDigest = {
      email: emailInput,
      billIds: subSelectedIds
    };

    localStorage.setItem("nass_watchlist_digest", JSON.stringify(newDigest));
    setActiveDigest(newDigest);
    setShowSuccessToast(true);
    setErrorMsg("");
    setTimeout(() => setShowSuccessToast(false), 4000);
  };

  const handleUnsubscribe = () => {
    localStorage.removeItem("nass_watchlist_digest");
    setActiveDigest(null);
    setEmailInput("");
    setSubSelectedIds([]);
  };

  const watchlistedBills = bills.filter(b => bookmarkedIds.includes(b.id));
  const [selectedChamber, setSelectedChamber] = useState<"All" | Chamber>("All");
  const [selectedCategory, setSelectedCategory] = useState<"All" | BillCategory>("All");
  const [selectedStage, setSelectedStage] = useState<"All" | "Active" | "Signed" | "Draft">("All");

  // Filter bills
  const filteredBills = bills.filter((bill) => {
    const matchesSearch =
      bill.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bill.billNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bill.sponsorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bill.summary.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesChamber = selectedChamber === "All" || bill.chamberOfOrigin === selectedChamber;

    const matchesCategory = selectedCategory === "All" || bill.category === selectedCategory;

    let matchesStage = true;
    if (selectedStage === "Active") {
      matchesStage = bill.currentStage !== LegislativeStage.ASSENT && bill.currentStage !== LegislativeStage.VETOED;
    } else if (selectedStage === "Signed") {
      matchesStage = bill.currentStage === LegislativeStage.ASSENT;
    } else if (selectedStage === "Draft") {
      // Proposer bills
      matchesStage = bill.tags.includes("Citizen Proposal") || bill.id.startsWith("bill-17");
    }

    return matchesSearch && matchesChamber && matchesCategory && matchesStage;
  });

  const billNumberValue = (n: string) => parseInt(n.replace(/\D+/g, ""), 10) || 0;
  filteredBills.sort((a, b) => {
    if (sortOrder === "number") {
      return a.billNumber.localeCompare(b.billNumber, undefined, { numeric: true });
    }
    const byDate = (b.dateProposed || "").localeCompare(a.dateProposed || "");
    const order = byDate !== 0 ? byDate : billNumberValue(b.billNumber) - billNumberValue(a.billNumber);
    return sortOrder === "newest" ? order : -order;
  });

  // Reset page when search, filters or sort change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedChamber, selectedCategory, selectedStage, sortOrder]);

  const totalItems = filteredBills.length;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, totalItems);
  const paginatedBills = filteredBills.slice(startIndex, endIndex);

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, "...", totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages);
      }
    }
    return pages;
  };

  const selectClass =
    "w-full sm:w-auto min-w-0 bg-white border border-rule px-2.5 py-2 text-sm text-ink focus:outline-none focus:border-ink cursor-pointer rounded-none";

  return (
    <div className="space-y-8" id="bills-dashboard">
      {/* Page heading */}
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="font-serif text-4xl font-medium tracking-[-0.01em] text-ink">Bills</h1>
          <p className="mt-2 text-base text-ink-2 max-w-2xl">
            Bills in the Senate and the House of Representatives, with the stage each one has reached.
          </p>
        </div>
        <a
          href="https://nass.gov.ng/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-semibold text-accent hover:underline underline-offset-[3px] shrink-0"
          id="plac-main-source-btn"
        >
          Official records at nass.gov.ng ↗
        </a>
      </header>

      {/* Search, filters and sort */}
      <div className="space-y-3">
        <label htmlFor="search-bills" className="sr-only">
          Search bills
        </label>
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3 w-4.5 h-4.5" aria-hidden="true" />
          <input
            type="search"
            id="search-bills"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Title, bill number (e.g. SB 421), sponsor or keyword"
            className="w-full pl-10 pr-4 py-3 bg-white text-ink text-base border border-ink placeholder:text-ink-3 focus:outline-none focus:ring-2 focus:ring-accent/30 rounded-none"
          />
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
          <select id="filter-chamber" aria-label="Chamber" value={selectedChamber} onChange={(e) => setSelectedChamber(e.target.value as any)} className={selectClass}>
            <option value="All">Both chambers</option>
            <option value={Chamber.SENATE}>Senate</option>
            <option value={Chamber.HOUSE_OF_REPS}>House of Representatives</option>
          </select>

          <select id="filter-category" aria-label="Subject" value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value as any)} className={selectClass}>
            <option value="All">All subjects</option>
            {Object.values(BillCategory).map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select id="filter-stage" aria-label="Status" value={selectedStage} onChange={(e) => setSelectedStage(e.target.value as any)} className={selectClass}>
            <option value="All">Any status</option>
            <option value="Active">Still before the Assembly</option>
            <option value="Signed">Signed into law</option>
            <option value="Draft">Citizen proposals</option>
          </select>

          <select id="sort-bills" aria-label="Sort order" value={sortOrder} onChange={(e) => setSortOrder(e.target.value as any)} className={selectClass}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="number">Bill number</option>
          </select>

          <span className="col-span-2 text-sm text-ink-3 sm:ml-auto">
            {totalItems === 0 ? (
              "No bills found"
            ) : (
              <>
                Showing <span className="tabular-nums text-ink">{startIndex + 1}–{endIndex}</span> of{" "}
                <span className="tabular-nums text-ink">{totalItems.toLocaleString()}</span>
              </>
            )}
          </span>
        </div>

        {/* Watchlist digest (secondary) */}
        <div className="text-sm text-ink-2" id="watchlist-digest-station">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {activeDigest ? (
              <span>
                Weekly summary of {activeDigest.billIds.length} watched {activeDigest.billIds.length === 1 ? "bill" : "bills"} for{" "}
                <span className="text-ink">{activeDigest.email}</span>
              </span>
            ) : (
              <span>Want a weekly summary of the bills you watch?</span>
            )}
            <button
              type="button"
              onClick={handleTogglePanel}
              className="font-semibold text-accent hover:underline underline-offset-[3px] cursor-pointer"
              id="toggle-digest-setup-btn"
              aria-expanded={isDigestPanelOpen}
            >
              {isDigestPanelOpen ? "Close" : activeDigest ? "Change" : "Set up email summary"}
            </button>
            <button
              type="button"
              onClick={onNavigateToPropose}
              className="font-semibold text-accent hover:underline underline-offset-[3px] cursor-pointer sm:ml-auto"
              id="btn-trigger-propose"
            >
              Propose a bill →
            </button>
          </div>

          {showSuccessToast && (
            <p className="mt-2 text-ink" id="subscription-success-alert" role="status">
              Saved on this device. Email sending isn’t switched on yet, so no messages will arrive for now.
            </p>
          )}

          {isDigestPanelOpen && (
            <div className="mt-3 border border-rule bg-white p-4 sm:p-5" id="digest-setup-panel">
              {watchlistedBills.length === 0 ? (
                <p className="text-ink-2">
                  Your watchlist is empty. Use <Bookmark className="inline w-3.5 h-3.5 -mt-0.5" aria-hidden="true" /> Watch
                  on any bill below to add it, then come back here.
                </p>
              ) : (
                <form onSubmit={handleSubscribeSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-1.5">
                    <label className="block font-semibold text-ink" htmlFor="sub-email">
                      Email address
                    </label>
                    <input
                      type="email"
                      id="sub-email"
                      required
                      value={emailInput}
                      onChange={(e) => {
                        setEmailInput(e.target.value);
                        if (errorMsg) setErrorMsg("");
                      }}
                      placeholder="name@example.com"
                      className="w-full bg-white border border-rule px-3 py-2 text-ink focus:outline-none focus:border-ink rounded-none"
                    />
                    {errorMsg && (
                      <p className="text-alert flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        {errorMsg}
                      </p>
                    )}
                    <p className="text-xs text-ink-3 pt-1">
                      Saved on this device only. Email sending isn’t switched on yet.
                    </p>
                  </div>

                  <fieldset className="md:col-span-2 space-y-1.5">
                    <legend className="flex w-full items-center justify-between font-semibold text-ink">
                      <span>
                        Bills to include ({subSelectedIds.length} of {watchlistedBills.length})
                      </span>
                      <span className="font-normal text-xs space-x-3">
                        <button type="button" onClick={handleSelectAll} className="text-accent hover:underline cursor-pointer">
                          All
                        </button>
                        <button type="button" onClick={handleSelectNone} className="text-ink-2 hover:underline cursor-pointer">
                          None
                        </button>
                      </span>
                    </legend>
                    <div className="max-h-44 overflow-y-auto border-y border-rule divide-y divide-rule" id="sub-bills-checkboxes">
                      {watchlistedBills.map((b) => (
                        <label key={b.id} className="flex items-start gap-2.5 py-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={subSelectedIds.includes(b.id)}
                            onChange={() => handleToggleBillSelect(b.id)}
                            className="mt-1 accent-accent"
                          />
                          <span className="leading-snug">
                            <span className="font-mono text-xs text-ink-3 mr-2">{b.billNumber}</span>
                            <span className="text-ink">{b.title}</span>
                          </span>
                        </label>
                      ))}
                    </div>
                    <div className="flex items-center justify-end gap-4 pt-2">
                      {activeDigest && (
                        <button type="button" onClick={handleUnsubscribe} className="text-alert hover:underline cursor-pointer" id="btn-remove-digest">
                          Turn off
                        </button>
                      )}
                      <button
                        type="submit"
                        className="bg-ink text-paper px-4 py-2 font-semibold hover:bg-accent-strong transition-colors cursor-pointer"
                        id="btn-save-digest-settings"
                      >
                        {activeDigest ? "Save changes" : "Save"}
                      </button>
                    </div>
                  </fieldset>
                </form>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      {filteredBills.length === 0 ? (
        <div className="border-t-2 border-ink pt-8 pb-4" id="empty-search-results">
          <h2 className="font-serif text-2xl font-semibold text-ink">No bills match</h2>
          <p className="mt-2 text-ink-2 max-w-lg">
            {emptyStateText || "Try different words, or clear some of the filters above."}
          </p>
        </div>
      ) : (
        <div>
          <ol className="border-t-2 border-ink divide-y divide-rule border-b border-b-rule" id="bills-grid-container">
            {paginatedBills.map((bill) => {
              const isCitizen = bill.tags.includes("Citizen Proposal") || bill.id.startsWith("bill-17");
              const isBookmarked = bookmarkedIds.includes(bill.id);
              const signed = bill.currentStage === LegislativeStage.ASSENT;
              const vetoed = bill.currentStage === LegislativeStage.VETOED;
              return (
                <li
                  key={bill.id}
                  id={`bill-card-${bill.id}`}
                  className="group relative grid grid-cols-[1fr_auto] md:grid-cols-[6.5rem_1fr_11rem_auto] gap-x-6 gap-y-2 py-5"
                >
                  {/* Number and chamber */}
                  <div className="col-span-2 md:col-span-1 text-sm flex md:block items-baseline gap-2">
                    <span className="font-mono text-ink">{bill.billNumber}</span>
                    <span className="block text-xs text-ink-3 md:mt-1">
                      {bill.chamberOfOrigin === Chamber.SENATE ? "Senate" : "House"}
                    </span>
                  </div>

                  {/* Title, summary, sponsor */}
                  <div className="min-w-0 col-span-2 md:col-span-1">
                    <h3 className="text-[17px] font-semibold leading-snug text-ink">
                      <button
                        type="button"
                        onClick={() => onSelectBill(bill.id)}
                        className="text-left hover:text-accent hover:underline underline-offset-[3px] decoration-1 cursor-pointer after:absolute after:inset-0 after:content-['']"
                      >
                        {bill.title}
                      </button>
                    </h3>
                    {bill.summary && (
                      <p className="mt-1 text-[15px] leading-relaxed text-ink-2 line-clamp-2">{bill.summary}</p>
                    )}
                    <p className="mt-1.5 text-sm text-ink-3">
                      {isCitizen && <span className="font-semibold text-ink-2">Citizen proposal · </span>}
                      Sponsor: <span className="text-ink-2">{bill.sponsorName}</span>
                      <span className="mx-1.5">·</span>
                      Introduced {formatDate(bill.dateProposed)}
                    </p>
                  </div>

                  {/* Stage */}
                  <div className="md:pt-0.5">
                    <p className={`text-sm font-semibold ${signed ? "text-accent" : vetoed ? "text-alert" : "text-ink"}`}>
                      {stageLabel(bill.currentStage)}
                    </p>
                    <StageTrack stage={bill.currentStage} className="mt-1.5 w-40 md:w-full" />
                  </div>

                  {/* Watch toggle */}
                  {onToggleBookmark && (
                    <div className="relative z-10 self-start justify-self-end">
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(bill.id)}
                        aria-pressed={isBookmarked}
                        aria-label={`${isBookmarked ? "Stop watching" : "Watch"} ${bill.billNumber}`}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-sm font-semibold border transition-colors cursor-pointer ${
                          isBookmarked
                            ? "border-accent bg-accent-soft text-accent-strong"
                            : "border-rule text-ink-2 hover:border-ink hover:text-ink bg-white"
                        }`}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? "fill-current" : ""}`} aria-hidden="true" />
                        {isBookmarked ? "Watching" : "Watch"}
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>

          {/* Pagination */}
          {totalPages > 1 && (
            <nav className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-5" id="bills-pagination-controls" aria-label="Pages">
              <p className="text-sm text-ink-3">
                Page <span className="text-ink tabular-nums">{currentPage}</span> of{" "}
                <span className="text-ink tabular-nums">{totalPages}</span>
              </p>

              <div className="flex items-center gap-1 text-sm">
                <button
                  type="button"
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-2.5 py-1.5 font-semibold text-accent hover:underline disabled:text-ink-3 disabled:no-underline disabled:cursor-default cursor-pointer"
                  id="btn-pagination-prev"
                >
                  ← Previous
                </button>
                {getPageNumbers().map((num, idx) =>
                  num === "..." ? (
                    <span key={`ellipsis-${idx}`} className="px-1 text-ink-3 select-none">
                      …
                    </span>
                  ) : (
                    <button
                      type="button"
                      key={`page-${num}`}
                      onClick={() => setCurrentPage(num as number)}
                      aria-current={currentPage === num ? "page" : undefined}
                      className={`min-w-8 px-1.5 py-1.5 tabular-nums cursor-pointer ${
                        currentPage === num
                          ? "font-semibold text-ink border-b-2 border-accent"
                          : "text-ink-2 hover:text-ink hover:underline"
                      }`}
                      id={`btn-pagination-page-${num}`}
                    >
                      {num}
                    </button>
                  )
                )}
                <button
                  type="button"
                  onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-2.5 py-1.5 font-semibold text-accent hover:underline disabled:text-ink-3 disabled:no-underline disabled:cursor-default cursor-pointer"
                  id="btn-pagination-next"
                >
                  Next →
                </button>
              </div>
            </nav>
          )}
        </div>
      )}
    </div>
  );
}
