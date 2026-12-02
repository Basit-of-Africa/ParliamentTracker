/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Search, Filter, Plus, Milestone, Calendar, ArrowUpRight, HelpCircle, Bookmark, Mail, Bell, Check, Trash2, ChevronDown, ChevronUp, AlertCircle } from "lucide-react";
import { Bill, Chamber, BillCategory, LegislativeStage } from "../types";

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

  const getStageColorClass = (stage: LegislativeStage) => {
    switch (stage) {
      case LegislativeStage.ASSENT:
        return "bg-blue-100 text-blue-800 border-blue-200";
      case LegislativeStage.VETOED:
        return "bg-rose-100 text-rose-800 border-rose-200";
      case LegislativeStage.FIRST_READING:
      case LegislativeStage.SECOND_READING:
        return "bg-sky-100 text-sky-800 border-sky-200";
      default:
        return "bg-amber-100 text-amber-800 border-amber-200";
    }
  };

  const getChamberStyleClass = (chamber: Chamber) => {
    return chamber === Chamber.SENATE
      ? "text-rose-500 bg-rose-50 border-rose-100"
      : "text-blue-600 bg-blue-50 border-blue-100";
  };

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

  return (
    <div className="space-y-6" id="bills-dashboard">
      {/* Legislative Sync Banner */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-end justify-between" id="plac-sync-banner">
        <div className="space-y-1">
          <h1 className="text-2xl md:text-3xl font-bold font-display tracking-tight text-slate-900">Bills</h1>
          <p className="text-sm text-slate-500 max-w-xl leading-relaxed">
            Bills in the Senate and the House of Representatives, and the stage each one has reached.
          </p>
        </div>
        <a
          href="https://nass.gov.ng/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-semibold text-blue-600 hover:underline flex items-center gap-1 shrink-0"
          id="plac-main-source-btn"
        >
          <span>Official records at nass.gov.ng</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Search and Filters Hub */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              id="search-bills"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, bill number (e.g. SB 421), sponsor or keyword"
              className="w-full pl-11 pr-4 py-3 bg-slate-50 text-slate-900 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition"
            />
          </div>
          
          <button 
            onClick={onNavigateToPropose}
            className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition flex items-center justify-center gap-2 text-sm shadow-sm"
            id="btn-trigger-propose"
          >
            <Plus className="w-4 h-4" />
            <span>Propose a Bill</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100 text-sm">
          <div className="flex items-center gap-1.5 text-slate-400">
            <Filter className="w-4 h-4" />
            <span className="font-medium">Filter:</span>
          </div>

          {/* Chamber Filter */}
          <select
            id="filter-chamber"
            value={selectedChamber}
            onChange={(e) => setSelectedChamber(e.target.value as any)}
            className="px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-200 text-slate-700 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="All">All chambers</option>
            <option value={Chamber.SENATE}>Senate</option>
            <option value={Chamber.HOUSE_OF_REPS}>House of Representatives</option>
          </select>

          {/* Category Filter */}
          <select
            id="filter-category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as any)}
            className="px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-200 text-slate-700 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="All">All categories</option>
            {Object.values(BillCategory).map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            id="filter-stage"
            value={selectedStage}
            onChange={(e) => setSelectedStage(e.target.value as any)}
            className="px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-200 text-slate-700 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="All">All statuses</option>
            <option value="Active">Still in progress</option>
            <option value="Signed">Signed into law</option>
            <option value="Draft">Citizen proposals</option>
          </select>

          {/* Sort order */}
          <select
            id="sort-bills"
            aria-label="Sort order"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as any)}
            className="px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-200 text-slate-700 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="number">Bill number</option>
          </select>

          {sortedResultsCount(filteredBills.length)}
        </div>
      </div>

      {/* Watchlist Digest Subscription Station */}
      <div 
        className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4" 
        id="watchlist-digest-station"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className={`p-2 rounded-xl shrink-0 ${activeDigest ? "bg-blue-50 text-blue-600" : "bg-slate-50 text-slate-500"}`}>
              {activeDigest ? <Bell className="w-5 h-5" /> : <Mail className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 tracking-tight font-display flex flex-wrap items-center gap-2">
                <span>Weekly email summary</span>
              </h3>
              <p className="text-xs text-slate-550 font-semibold mt-0.5">
                {activeDigest 
                  ? `Set up for ${activeDigest.billIds.length} watched bills at ${activeDigest.email}. Email sending isn’t switched on yet.`
                  : "Get a weekly summary of the bills on your watchlist."
                }
              </p>
            </div>
          </div>
          
          <button
            onClick={handleTogglePanel}
            className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-205 text-slate-755 font-bold text-xs rounded-xl flex items-center justify-center gap-1 transition cursor-pointer self-stretch sm:self-auto shrink-0"
            id="toggle-digest-setup-btn"
          >
            <span>{isDigestPanelOpen ? "Close" : activeDigest ? "Change" : "Set up"}</span>
            {isDigestPanelOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Success Alert */}
        {showSuccessToast && (
          <div className="bg-blue-50/70 border border-blue-200/80 rounded-xl p-3.5 flex items-center gap-3 text-blue-950 animate-fade-in" id="subscription-success-alert">
            <Check className="w-4.5 h-4.5 text-blue-600 shrink-0" />
            <div className="text-xs font-semibold">
              <span className="font-bold text-blue-800">Saved on this device.</span> Email sending isn’t switched on yet, so no messages will arrive for now.
            </div>
          </div>
        )}

        {isDigestPanelOpen && (
          <div className="pt-4 border-t border-slate-100 space-y-4 animate-fade-in" id="digest-setup-panel">
            {watchlistedBills.length === 0 ? (
              <div className="bg-slate-50/50 rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs">
                <Bookmark className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <h4 className="font-bold text-slate-800">Your watchlist is empty</h4>
                <p className="text-slate-500 mt-1 max-w-sm mx-auto">
                  Add bills with the bookmark button on any bill below, then come back here.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubscribeSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                  
                  {/* Email Input Column */}
                  <div className="md:col-span-1 space-y-2">
                    <label className="text-xs font-semibold text-slate-600 block" htmlFor="sub-email">
                      Notification Email
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                      <input
                        type="email"
                        id="sub-email"
                        required
                        value={emailInput}
                        onChange={(e) => {
                          setEmailInput(e.target.value);
                          if (errorMsg) setErrorMsg("");
                        }}
                        placeholder="e.g. name@domain.com"
                        className="w-full pl-9 pr-4 py-2.5 bg-slate-50 text-slate-900 border border-slate-200 rounded-xl text-xs font-medium focus:ring-1 focus:ring-blue-500 focus:outline-none transition shrink-0"
                      />
                    </div>
                    {errorMsg && (
                      <p className="text-[11px] font-bold text-rose-600 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>{errorMsg}</span>
                      </p>
                    )}
                  </div>

                  {/* Bill Chooser Column */}
                  <div className="md:col-span-2 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-semibold text-slate-600 block">
                        Toggle Tracked Bills ({subSelectedIds.length} of {watchlistedBills.length})
                      </label>
                      <div className="flex items-center gap-2 text-[10px]">
                        <button
                          type="button"
                          onClick={handleSelectAll}
                          className="text-blue-600 hover:text-blue-700 font-bold cursor-pointer"
                        >
                          Select All
                        </button>
                        <span className="text-slate-300">|</span>
                        <button
                          type="button"
                          onClick={handleSelectNone}
                          className="text-slate-500 hover:text-slate-700 font-bold cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                    </div>

                    <div className="max-h-44 overflow-y-auto border border-slate-100 rounded-xl bg-slate-50/50 p-2 space-y-1.5" id="sub-bills-checkboxes">
                      {watchlistedBills.map((b) => {
                        const isChecked = subSelectedIds.includes(b.id);
                        return (
                          <div
                            key={b.id}
                            onClick={() => handleToggleBillSelect(b.id)}
                            className={`flex items-start gap-2.5 p-2.5 rounded-lg border text-left cursor-pointer transition duration-150 ${
                              isChecked 
                                ? "bg-white border-blue-200/80 shadow-sm"
                                : "bg-transparent border-transparent hover:bg-slate-100"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {}} // Swallowed since parent handles click
                              className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                            />
                            <div className="text-xs leading-tight">
                              <span className="font-mono font-bold text-slate-400 block text-[9px] uppercase">
                                {b.billNumber}
                              </span>
                              <span className="font-bold text-slate-800 line-clamp-1 mt-0.5">
                                {b.title}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Form Buttons */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-t border-slate-100 pt-3.5 gap-3">
                  <p className="text-[10px] text-slate-400 font-medium max-w-sm leading-relaxed">
                    Saved on this device only. Email sending isn’t switched on yet.
                  </p>
                  
                  <div className="flex items-center gap-2 self-stretch sm:self-auto">
                    {activeDigest && (
                      <button
                        type="button"
                        onClick={handleUnsubscribe}
                        className="flex-1 sm:flex-initial px-4 py-2 hover:bg-rose-50 border border-slate-205 text-rose-600 hover:text-rose-700 font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
                        id="btn-remove-digest"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Unsubscribe</span>
                      </button>
                    )}
                    
                    <button
                      type="submit"
                      className="flex-1 sm:flex-initial px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer shadow-sm shadow-blue-500/10"
                      id="btn-save-digest-settings"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{activeDigest ? "Save changes" : "Save"}</span>
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        )}
      </div>

      {/* Grid of Bills */}
      {filteredBills.length === 0 ? (
        <div className="bg-slate-50 rounded-2xl border border-dashed border-slate-200 p-12 text-center" id="empty-search-results">
          <HelpCircle className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-800 font-display">No bills found</h3>
          <p className="text-slate-500 text-sm mt-1 max-w-md mx-auto">
            {emptyStateText || "Try different words or clear some filters. You can also propose a new bill."}
          </p>
          <button
            onClick={onNavigateToPropose}
            className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-lg transition"
          >
            Propose a Bill
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5" id="bills-grid-container">
            {paginatedBills.map((bill) => {
              const isCitizen = bill.tags.includes("Citizen Proposal") || bill.id.startsWith("bill-17");
              const isBookmarked = bookmarkedIds.includes(bill.id);
              return (
                <div
                  key={bill.id}
                  id={`bill-card-${bill.id}`}
                  onClick={() => onSelectBill(bill.id)}
                  className="group relative cursor-pointer bg-white rounded-2xl border border-slate-200 p-5 hover:border-blue-300 transition duration-200 flex flex-col justify-between"
                >
                  <div>
                    {/* Top line badging */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-bold text-slate-500 px-2 py-0.5 bg-slate-50 border border-slate-200 rounded">
                          {bill.billNumber}
                        </span>
                        {isCitizen && (
                          <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-650 border border-amber-500/20">
                            Citizen proposal
                          </span>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <span className={`text-[11px] font-medium px-2 py-0.5 border rounded-full ${getStageColorClass(bill.currentStage)}`}>
                          {bill.currentStage}
                        </span>
                        {onToggleBookmark && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleBookmark(bill.id);
                            }}
                            className={`p-1.5 rounded-lg border transition-all duration-150 ${
                              isBookmarked
                                ? "bg-amber-500/10 border-amber-300 text-amber-650 hover:bg-amber-500/20"
                                : "bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                            }`}
                            title={isBookmarked ? "Remove from Watchlist" : "Add to Watchlist"}
                          >
                            <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? "fill-amber-500 text-amber-500" : ""}`} />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Title & summary */}
                    <h3 className="text-base font-bold font-display text-slate-900 group-hover:text-blue-600 transition line-clamp-2 leading-tight">
                      {bill.title}
                    </h3>
                    <p className="text-slate-500 text-xs mt-2 line-clamp-3 leading-relaxed">
                      {bill.summary}
                    </p>

                    {/* Sponsor attribution */}
                    <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                      <span className="text-slate-400">Sponsor:</span>
                      <span className="font-semibold text-slate-700">
                        {bill.sponsorName}
                      </span>
                      <span className={`px-1.5 py-0.5 text-[10px] rounded border ${getChamberStyleClass(bill.sponsorChamber)}`}>
                        {bill.sponsorChamber === Chamber.SENATE ? "Senate" : "House"}
                      </span>
                    </div>
                  </div>

                  {/* Progress bar visual for legislative stages */}
                  <div className="mt-5 pt-4 border-t border-slate-100 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1 text-slate-400">
                        <Milestone className="w-3.5 h-3.5 text-slate-400" />
                        <span>Progress</span>
                      </div>
                      <span className="font-mono font-bold text-blue-600">
                        {bill.stageProgress}%
                      </span>
                    </div>

                    {/* Track Bar */}
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden" id={`progress-bar-${bill.id}`}>
                      <motion.div
                        className={`h-full rounded-full ${
                          bill.currentStage === LegislativeStage.ASSENT
                            ? "bg-blue-500"
                            : bill.currentStage === LegislativeStage.VETOED
                            ? "bg-rose-500"
                            : "bg-blue-500"
                        }`}
                        initial={{ width: 0 }}
                        animate={{ width: `${bill.stageProgress}%` }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                      />
                    </div>

                    {/* Bottom Footer block */}
                    <div className="flex items-center justify-between pt-1.5">
                      <span className="text-[10px] text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Introduced {bill.dateProposed}
                      </span>
                      <span className="text-xs text-blue-600 font-semibold group-hover:underline flex items-center gap-0.5">
                        View bill
                        <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-150" id="bills-pagination-controls">
              <p className="text-xs text-slate-550 font-medium font-sans">
                Showing <span className="font-extrabold text-slate-805">{startIndex + 1}</span> to{" "}
                <span className="font-extrabold text-slate-805">{endIndex}</span> of{" "}
                <span className="font-extrabold text-slate-805">{totalItems}</span> bills
              </p>
              
              <div className="flex items-center gap-1.5 flex-wrap">
                {/* Prev Button */}
                <button
                  type="button"
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className={`px-3 py-1.5 border rounded-xl text-xs font-bold transition flex items-center gap-1 shrink-0 ${
                    currentPage === 1
                      ? "bg-slate-50 border-slate-200/60 text-slate-300 cursor-not-allowed"
                      : "bg-white border-slate-205 text-slate-700 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
                  }`}
                  id="btn-pagination-prev"
                >
                  &larr; Prev
                </button>

                {/* Page Numbers */}
                <div className="flex items-center gap-1.5">
                  {getPageNumbers().map((num, idx) => {
                    if (num === "...") {
                      return (
                        <span key={`ellipsis-${idx}`} className="text-slate-400 text-xs px-1 select-none font-bold">
                          ...
                        </span>
                      );
                    }
                    const isSelected = currentPage === num;
                    return (
                      <button
                        type="button"
                        key={`page-${num}`}
                        onClick={() => setCurrentPage(num as number)}
                        className={`w-8 h-8 text-xs font-bold rounded-xl transition inline-flex items-center justify-center cursor-pointer border ${
                          isSelected
                            ? "bg-blue-600 text-white shadow-sm shadow-blue-500/10 border-blue-600"
                            : "bg-white border-slate-200 text-slate-705 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                        id={`btn-pagination-page-${num}`}
                      >
                        {num}
                      </button>
                    );
                  })}
                </div>

                {/* Next Button */}
                <button
                  type="button"
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className={`px-3 py-1.5 border rounded-xl text-xs font-bold transition flex items-center gap-1 shrink-0 ${
                    currentPage === totalPages
                      ? "bg-slate-50 border-slate-200/60 text-slate-300 cursor-not-allowed"
                      : "bg-white border-slate-205 text-slate-700 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
                  }`}
                  id="btn-pagination-next"
                >
                  Next &rarr;
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );

  function sortedResultsCount(count: number) {
    if (count === 0) {
      return (
        <span className="ml-auto text-xs text-slate-400 font-medium tracking-tight">
          Showing <strong className="text-slate-700 font-bold">0</strong> bills
        </span>
      );
    }
    return (
      <span className="ml-auto text-xs text-slate-405 font-medium tracking-tight">
        Showing <strong className="text-slate-700 font-bold">{startIndex + 1}–{endIndex}</strong> of <strong className="text-slate-705 font-black">{count}</strong> bills
      </span>
    );
  }
}
