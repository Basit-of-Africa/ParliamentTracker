/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Wifi, WifiOff, Download, X, Smartphone, ChevronUp } from "lucide-react";

import Header from "./components/Header";
import Home from "./components/Home";
import BillsList from "./components/BillsList";
import BillDetail from "./components/BillDetail";
import LegislatorDirectory from "./components/LegislatorDirectory";
import LegislatorDetail from "./components/LegislatorDetail";
import AICopilot from "./components/AICopilot";
import CitizenProposal from "./components/CitizenProposal";
import WatchlistEmptyPlaceholder from "./components/WatchlistEmptyPlaceholder";

import { Bill, Legislator, Chamber, LegislativeStage, UserReview } from "./types";
import { INITIAL_LEGISLATORS, INITIAL_BILLS } from "./initialData";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("home");
  
  // Scroll to Top state and event listeners
  const [showScrollTop, setShowScrollTop] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 200) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };
  const [bills, setBills] = useState<Bill[]>([]);
  const [legislators, setLegislators] = useState<Legislator[]>([]);
  const [selectedBillId, setSelectedBillId] = useState<string>("");
  // Search text handed from the homepage search box to the Bills list.
  const [billsSearchSeed, setBillsSearchSeed] = useState<string>("");
  const [bookmarkedBillIds, setBookmarkedBillIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("watchlist_bills");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Persist watchlist changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("watchlist_bills", JSON.stringify(bookmarkedBillIds));
    } catch (e) {
      console.error("Local storage persistent watchlist save error:", e);
    }
  }, [bookmarkedBillIds]);

  const handleToggleBookmark = (billId: string) => {
    setBookmarkedBillIds((prev) => {
      if (prev.includes(billId)) {
        return prev.filter((id) => id !== billId);
      } else {
        return [...prev, billId];
      }
    });
  };
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // PWA & Network diagnostics state
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [showNetworkToast, setShowNetworkToast] = useState<boolean>(false);
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState<any>(null);
  const [showInstallBanner, setShowInstallBanner] = useState<boolean>(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowNetworkToast(true);
      fetchData(); // auto re-sync with latest assembly records
      setTimeout(() => setShowNetworkToast(false), 4000);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowNetworkToast(true);
      setTimeout(() => setShowNetworkToast(false), 4000);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    const handleInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
      // Auto display install button banner when application registers as installable
      setShowInstallBanner(true);
    };

    window.addEventListener("beforeinstallprompt", handleInstallPrompt);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("beforeinstallprompt", handleInstallPrompt);
    };
  }, []);

  const handleInstallApp = async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    console.log(`PWA Installation Choice: ${outcome}`);
    setDeferredInstallPrompt(null);
    setShowInstallBanner(false);
  };

  // Dynamic route monitoring
  const [routePath, setRoutePath] = useState<string>(window.location.pathname);

  // Statistics ribbon values
  const [stats, setStats] = useState({
    totalBills: 0,
    totalPassed: 0,
    totalMPs: 0,
    totalVotes: 0,
    avgAttendance: 0
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      let legislatorsList: Legislator[] = [];
      let billsList: Bill[] = [];

      // 1. Fetch Legislators
      try {
        const legRes = await fetch("/api/scrape/members");
        if (!legRes.ok || !legRes.headers.get("Content-Type")?.includes("application/json")) {
          throw new Error("Invalid response format or offline platform.");
        }
        const legData = await legRes.json();
        if (legData && legData.success) {
          setLegislators(legData.legislators);
          legislatorsList = legData.legislators;
        } else {
          throw new Error("Could not load legislators.");
        }
      } catch (legErr) {
        console.warn("Could not load legislators from API, using offline client fallback data.", legErr);
        // Check local storage override
        const storedLegs = localStorage.getItem("nass_legislators_store");
        if (storedLegs) {
          try {
            const parsed = JSON.parse(storedLegs);
            if (Array.isArray(parsed) && parsed.length >= 469) {
              setLegislators(parsed);
              legislatorsList = parsed;
            } else {
              setLegislators(INITIAL_LEGISLATORS);
              legislatorsList = INITIAL_LEGISLATORS;
            }
          } catch (e) {
            setLegislators(INITIAL_LEGISLATORS);
            legislatorsList = INITIAL_LEGISLATORS;
          }
        } else {
          setLegislators(INITIAL_LEGISLATORS);
          legislatorsList = INITIAL_LEGISLATORS;
        }
      }

      // 2. Fetch Bills
      try {
        const billRes = await fetch("/api/bills");
        if (!billRes.ok || !billRes.headers.get("Content-Type")?.includes("application/json")) {
          throw new Error("Invalid response format or offline platform.");
        }
        const billData = await billRes.json();
        if (billData && billData.success) {
          setBills(billData.bills);
          billsList = billData.bills;
        } else {
          throw new Error("Could not load bills.");
        }
      } catch (billErr) {
        console.warn("Could not load bills from API, using offline client fallback data.", billErr);
        // Check local storage override
        const storedBills = localStorage.getItem("nass_bills_store");
        if (storedBills) {
          try {
            const parsed = JSON.parse(storedBills);
            setBills(parsed);
            billsList = parsed;
          } catch (e) {
            setBills(INITIAL_BILLS);
            billsList = INITIAL_BILLS;
          }
        } else {
          setBills(INITIAL_BILLS);
          billsList = INITIAL_BILLS;
        }
      }

      calculateStats(billsList, legislatorsList);
    } catch (err: any) {
      console.error("Critical Assembly Synchronization error:", err);
      // Ensure we still load offline arrays even on outer catastrophic failures
      setLegislators(INITIAL_LEGISLATORS);
      setBills(INITIAL_BILLS);
      calculateStats(INITIAL_BILLS, INITIAL_LEGISLATORS);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (billsList: Bill[], legislatorsList: Legislator[]) => {
    const totalBills = billsList.length;
    const totalPassed = billsList.filter(b => b.currentStage === LegislativeStage.ASSENT).length;
    const totalMPs = legislatorsList.length;
    const totalVotes = billsList.reduce((sum, b) => sum + (b.votesFor || 0) + (b.votesAgainst || 0), 0);
    const avgAttendance = legislatorsList.length > 0 
      ? Math.round(legislatorsList.reduce((sum, l) => sum + l.attendanceRate, 0) / legislatorsList.length)
      : 92;

    setStats({
      totalBills,
      totalPassed,
      totalMPs,
      totalVotes,
      avgAttendance
    });
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handle billId deep links from URL query parameters
  useEffect(() => {
    if (bills.length > 0) {
      const params = new URLSearchParams(window.location.search);
      const queryBillId = params.get("billId") || params.get("bill");
      if (queryBillId) {
        const found = bills.find(b => b.id === queryBillId || b.billNumber.toLowerCase() === queryBillId.toLowerCase());
        if (found) {
          setSelectedBillId(found.id);
          setActiveTab("bills");
        }
      }
    }
  }, [bills]);

  // Sync routePath on back/forward clicks
  useEffect(() => {
    const handlePopState = () => {
      setRoutePath(window.location.pathname);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigateTo = (path: string) => {
    window.history.pushState(null, "", path);
    setRoutePath(path);
  };

  // Convert Route UUID e.g. /members/385b1ff4-1a79-45fd-bd6b-65b4ccaaeb15/ to legislator details
  const matchMember = routePath.match(/\/members\/([a-zA-Z0-9-]+)\/?/);
  const routeMemberId = matchMember ? matchMember[1] : null;

  useEffect(() => {
    if (routeMemberId) {
      setActiveTab("mps");
      setSelectedBillId("");
    }
  }, [routeMemberId]);

  // Start each new view at the top of the page. Without this, switching tabs or
  // opening a bill/member keeps the previous scroll offset, so the new view
  // opens part-way down with its heading hidden under the sticky header.
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [activeTab]);

  useEffect(() => {
    if (selectedBillId || routeMemberId) {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }
  }, [selectedBillId, routeMemberId]);

  // Post citizen comment review to backend rest
  const handlePostReview = async (billId: string, userName: string, rating: number, comment: string): Promise<UserReview> => {
    try {
      const res = await fetch(`/api/bills/${billId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userName, rating, comment })
      });
      if (!res.ok || !res.headers.get("Content-Type")?.includes("application/json")) {
        throw new Error("Invalid format/status");
      }
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || "Failed to publish review comment.");
      }
      return data.review;
    } catch (err) {
      console.warn("Using offline fallback review posting:", err);
      const newReview: UserReview = {
        id: `rev-${Date.now()}`,
        billId,
        userName,
        rating,
        comment,
        timestamp: new Date().toISOString()
      };
      
      try {
        const key = `nass_reviews_${billId}`;
        const stored = localStorage.getItem(key);
        const reviewsList = stored ? JSON.parse(stored) : [];
        reviewsList.unshift(newReview);
        localStorage.setItem(key, JSON.stringify(reviewsList));
      } catch (e) {
        console.error(e);
      }
      
      return newReview;
    }
  };

  // Cast vote on bill
  const handleVoteBill = async (billId: string, type: "for" | "against"): Promise<{ votesFor: number, votesAgainst: number }> => {
    try {
      const res = await fetch(`/api/bills/${billId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vote: type })
      });
      if (!res.ok || !res.headers.get("Content-Type")?.includes("application/json")) {
        throw new Error("Invalid format/status");
      }
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || "Failed to cast vote.");
      }

      setBills((prev) =>
        prev.map((b) => {
          if (b.id === billId) {
            return {
              ...b,
              votesFor: data.votesFor,
              votesAgainst: data.votesAgainst
            };
          }
          return b;
        })
      );

      // Recompute global stats
      setStats(prev => ({
        ...prev,
        totalVotes: prev.totalVotes + 1
      }));

      return { votesFor: data.votesFor, votesAgainst: data.votesAgainst };
    } catch (err) {
      console.warn("Using offline fallback vote casting:", err);
      let updatedVotes = { votesFor: 0, votesAgainst: 0 };
      
      setBills((prev) => {
        const next = prev.map((b) => {
          if (b.id === billId) {
            const vFor = (b.votesFor || 0) + (type === "for" ? 1 : 0);
            const vAgainst = (b.votesAgainst || 0) + (type === "against" ? 1 : 0);
            updatedVotes = { votesFor: vFor, votesAgainst: vAgainst };
            return { ...b, votesFor: vFor, votesAgainst: vAgainst };
          }
          return b;
        });
        
        try {
          localStorage.setItem("nass_bills_store", JSON.stringify(next));
        } catch (e) {
          console.error(e);
        }
        
        return next;
      });

      // Recompute global stats
      setStats(prev => ({
        ...prev,
        totalVotes: prev.totalVotes + 1
      }));

      return updatedVotes;
    }
  };

  // Update Bill Stage (Stepper progression simulation)
  const handleUpdateStage = async (billId: string, stage: LegislativeStage, note: string): Promise<Bill> => {
    try {
      const res = await fetch(`/api/bills/${billId}/stage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage, note })
      });
      if (!res.ok || !res.headers.get("Content-Type")?.includes("application/json")) {
        throw new Error("Invalid format/status");
      }
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || "Failed to update bill stage.");
      }

      const updatedBill: Bill = data.bill;
      setBills((prev) =>
        prev.map((b) => (b.id === billId ? updatedBill : b))
      );

      // Recompute passed bills stats count
      setBills(currentBillsList => {
        calculateStats(currentBillsList, legislators);
        return currentBillsList;
      });

      return updatedBill;
    } catch (err) {
      console.warn("Using offline fallback stage update:", err);
      let updatedBill!: Bill;
      
      setBills((prev) => {
        const next = prev.map((b) => {
          if (b.id === billId) {
            const stagesList = Object.values(LegislativeStage);
            const stageIndex = stagesList.indexOf(stage);
            const stageProgress = Math.floor(((stageIndex + 1) / stagesList.length) * 100);
            const today = new Date().toISOString().split('T')[0];
            
            const updatedTimeline = b.timeline.map((item) => {
              const listStageIdx = stagesList.indexOf(item.stage);
              if (listStageIdx <= stageIndex) {
                return {
                  ...item,
                  completed: true,
                  date: item.date || today,
                  note: item.stage === stage ? (note || `Advanced to ${stage}`) : (item.note || "Stage completed.")
                };
              }
              return item;
            });

            updatedBill = {
              ...b,
              currentStage: stage,
              stageProgress,
              lastUpdated: today,
              timeline: updatedTimeline
            };
            return updatedBill;
          }
          return b;
        });

        try {
          localStorage.setItem("nass_bills_store", JSON.stringify(next));
          calculateStats(next, legislators);
        } catch (e) {
          console.error(e);
        }

        return next;
      });

      return updatedBill;
    }
  };

  const handleSelectBillAndRedirect = (billId: string) => {
    setSelectedBillId(billId);
    navigateTo("/");
    setActiveTab("bills"); // force bills view tab
  };

  const handleSelectLegislatorAndRedirect = (legId: string) => {
    setSelectedBillId(""); // close bill inspections
    const uuid = legId.replace("leg-", "");
    navigateTo(`/members/${uuid}/`);
    setActiveTab("mps"); // force legislators view tab
  };

  const refreshBillsFromServer = async (overrideBillsList?: Bill[]) => {
    if (overrideBillsList && Array.isArray(overrideBillsList)) {
      setBills(overrideBillsList);
      try {
        localStorage.setItem("nass_bills_store", JSON.stringify(overrideBillsList));
      } catch (e) {}
      calculateStats(overrideBillsList, legislators);
      return;
    }

    try {
      const billRes = await fetch("/api/bills");
      if (!billRes.ok || !billRes.headers.get("Content-Type")?.includes("application/json")) {
        throw new Error("Invalid format/status");
      }
      const billData = await billRes.json();
      if (billData.success) {
        setBills(billData.bills);
        calculateStats(billData.bills, legislators);
      }
    } catch (e) {
      console.warn("Could not refresh bills from server, reloading from local storage", e);
      const storedBills = localStorage.getItem("nass_bills_store");
      if (storedBills) {
        try {
          const parsed = JSON.parse(storedBills);
          setBills(parsed);
          calculateStats(parsed, legislators);
        } catch (err) {
          // No-op
        }
      }
    }
  };

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col font-sans selection:bg-accent-soft">
      
      {/* Platform Header */}
      <Header activeTab={activeTab} setActiveTab={(tab) => {
        setSelectedBillId(""); // clear bill inspect scope on separate tabs switching
        setBillsSearchSeed("");
        navigateTo("/");
        setActiveTab(tab);
      }} stats={stats} />

      {/* Main Container Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 space-y-4" id="starting-loader-screen">
            <div className="w-8 h-8 border-2 border-rule border-t-ink rounded-full animate-spin" />
            <span className="text-sm text-ink-3">Loading bills and members…</span>
          </div>
        )}

        {error && (
          <div className="bg-red-50 text-red-800 border border-red-200 rounded-2xl p-5 mb-8 flex flex-col items-start gap-3" id="error-sync-banner">
            <h4 className="font-bold flex items-center gap-1.5 font-display text-sm">
              🚨 Assembly Synchronization Failure
            </h4>
            <p className="text-xs leading-relaxed text-red-700">{error}</p>
            <button
              onClick={fetchData}
              className="px-4 py-2 bg-red-600 hover:bg-red-750 text-white rounded-lg text-xs font-semibold transition"
            >
              Retry Connection
            </button>
          </div>
        )}

        {!loading && !error && (
          <div id="application-content-workspace">
            <AnimatePresence mode="wait">
              {selectedBillId ? (
                <motion.div
                  key={`bill-details-${selectedBillId}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <BillDetail
                    billId={selectedBillId}
                    bills={bills}
                    legislators={legislators}
                    onBack={() => {
                      setSelectedBillId("");
                      navigateTo("/");
                    }}
                    onPostReview={handlePostReview}
                    onVoteBill={handleVoteBill}
                    onUpdateStage={handleUpdateStage}
                    onSelectLegislator={handleSelectLegislatorAndRedirect}
                    isBookmarked={bookmarkedBillIds.includes(selectedBillId)}
                    onToggleBookmark={handleToggleBookmark}
                  />
                </motion.div>
              ) : routeMemberId ? (
                <motion.div
                  key={`member-details-${routeMemberId}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <LegislatorDetail
                    id={routeMemberId}
                    legislators={legislators}
                    bills={bills}
                    onBack={() => navigateTo("/")}
                    onSelectBill={handleSelectBillAndRedirect}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  {activeTab === "home" && (
                    <Home
                      bills={bills}
                      legislators={legislators}
                      onNavigateTab={(tab) => {
                        setSelectedBillId("");
                        navigateTo("/");
                        setActiveTab(tab);
                      }}
                      onSelectBill={handleSelectBillAndRedirect}
                      onSelectLegislator={handleSelectLegislatorAndRedirect}
                      onSearchBills={(query) => {
                        setSelectedBillId("");
                        setBillsSearchSeed(query);
                        navigateTo("/");
                        setActiveTab("bills");
                      }}
                      onRefresh={fetchData}
                      stats={stats}
                    />
                  )}

                  {activeTab === "bills" && (
                    <BillsList
                      bills={bills}
                      onSelectBill={handleSelectBillAndRedirect}
                      onNavigateToPropose={() => setActiveTab("propose")}
                      bookmarkedIds={bookmarkedBillIds}
                      onToggleBookmark={handleToggleBookmark}
                      initialSearch={billsSearchSeed}
                    />
                  )}

                  {activeTab === "watchlist" && (
                    <div id="watchlist-workspace">
                      <div className="mb-6 p-6 bg-gradient-to-br from-blue-950 via-slate-900 to-blue-900 text-white rounded-3xl border border-blue-800/20 shadow-sm relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
                        <h2 className="text-xl md:text-2xl font-black font-display tracking-tight">
                          My Legislative Watchlist
                        </h2>
                        <p className="text-sm text-blue-200 mt-1 max-w-2xl font-medium">
                          Your curated selection of 10th National Assembly Senate and House bills and custom citizen proposals. Follow active readings, cast votes, and send direct emails to sponsors.
                        </p>
                      </div>
                      {bills.filter(b => bookmarkedBillIds.includes(b.id)).length === 0 ? (
                        <WatchlistEmptyPlaceholder
                          bills={bills}
                          onSelectBill={handleSelectBillAndRedirect}
                          onNavigateToBills={() => setActiveTab("bills")}
                          onNavigateToPropose={() => setActiveTab("propose")}
                          onToggleBookmark={handleToggleBookmark}
                        />
                      ) : (
                        <BillsList
                          bills={bills.filter(b => bookmarkedBillIds.includes(b.id))}
                          onSelectBill={handleSelectBillAndRedirect}
                          onNavigateToPropose={() => setActiveTab("propose")}
                          bookmarkedIds={bookmarkedBillIds}
                          onToggleBookmark={handleToggleBookmark}
                          emptyStateText="No bills match your search criteria in your watchlist."
                        />
                      )}
                    </div>
                  )}

                  {activeTab === "mps" && (
                    <LegislatorDirectory
                      legislators={legislators}
                      bills={bills}
                      onSelectBill={handleSelectBillAndRedirect}
                      onRefreshLegislators={(updated) => {
                        setLegislators(updated);
                        calculateStats(bills, updated);
                      }}
                      onSelectLegislator={(legId) => {
                        const uuid = legId.replace("leg-", "");
                        navigateTo(`/members/${uuid}/`);
                      }}
                    />
                  )}

                  {activeTab === "ai-copilot" && (
                    <AICopilot
                      bills={bills}
                      selectedBillId={selectedBillId}
                      onSetSelectedBillId={setSelectedBillId}
                    />
                  )}

                  {activeTab === "propose" && (
                    <CitizenProposal
                      legislators={legislators}
                      onNavigateToBill={handleSelectBillAndRedirect}
                      onRefreshBills={refreshBillsFromServer}
                    />
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </main>

      {/* Humble, clean, professional page footer */}
      <footer className="mt-16 border-t-2 border-ink" id="platform-clerk-footer">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 text-sm text-ink-3">
          <div>
            <p className="font-serif text-lg font-semibold text-ink">Parliament Tracker</p>
            <p className="mt-1 max-w-md">
              An independent guide to bills and members of Nigeria’s Tenth National Assembly.
            </p>
          </div>
          <p className="sm:text-right">
            Official records:{" "}
            <a href="https://nass.gov.ng/" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline underline-offset-[3px]">
              nass.gov.ng
            </a>
          </p>
        </div>
      </footer>

      {/* Dynamic Network Connectivity Status Toaster */}
      <AnimatePresence>
        {showNetworkToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl border shadow-xl ${
              isOnline
                ? "bg-slate-900/95 text-slate-100 border-blue-800"
                : "bg-amber-950/95 text-amber-100 border-amber-800"
            }`}
            id="network-pwa-toast"
          >
            {isOnline ? (
              <Wifi className="w-5 h-5 text-blue-400 animate-pulse" />
            ) : (
              <WifiOff className="w-5 h-5 text-amber-500 animate-pulse" />
            )}
            <div className="flex-1">
              <h5 className="text-xs font-extrabold tracking-wide uppercase">
                {isOnline ? "Back Online" : "Assembly Offline Mode"}
              </h5>
              <p className="text-[11px] text-slate-300 mt-0.5 font-medium leading-normal">
                {isOnline
                  ? "Registry re-synced with active legislative database nodes."
                  : "Disconnected. Serving verified offline assembly caches safely."}
              </p>
            </div>
            <button
              onClick={() => setShowNetworkToast(false)}
              className="p-1 text-slate-400 hover:text-white rounded transition"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modern, Dismissible Floating PWA Install Banner */}
      <AnimatePresence>
        {showInstallBanner && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed bottom-6 left-6 right-6 md:left-6 md:right-auto md:max-w-md z-50 bg-slate-900 text-white rounded-3xl border border-slate-850 p-5 shadow-2xl flex flex-col gap-4"
            id="pwa-install-overlay"
          >
            <div className="flex items-start gap-4">
              <div className="p-3 bg-blue-950/80 text-blue-400 rounded-2xl border border-blue-900/40 flex-shrink-0">
                <Smartphone className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black font-display text-slate-100">
                    Install ParliamentTracker
                  </h4>
                  <button
                    onClick={() => setShowInstallBanner(false)}
                    className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl transition cursor-pointer"
                    title="Dismiss"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed font-semibold">
                  Add NASS ParliamentTracker directly to your mobile home screen for instantaneous access, standalone briefing layouts, and offline performance audits!
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2 justify-end">
              <button
                onClick={() => setShowInstallBanner(false)}
                className="px-3.5 py-1.5 hover:bg-slate-800 text-slate-300 text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Maybe Later
              </button>
              <button
                onClick={handleInstallApp}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold rounded-xl transition shadow-lg shadow-blue-950/40 flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Install WebApp</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Scroll-to-Top Button */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 15 }}
            onClick={scrollToTop}
            className="fixed bottom-5 right-5 z-40 p-2.5 bg-ink hover:bg-accent-strong text-paper transition-colors cursor-pointer flex items-center justify-center group"
            id="btn-scroll-to-top"
            title="Back to top"
            aria-label="Back to top"
          >
            <ChevronUp className="w-5 h-5 transition-transform group-hover:-translate-y-0.5" />
          </motion.button>
        )}
      </AnimatePresence>

    </div>
  );
}
