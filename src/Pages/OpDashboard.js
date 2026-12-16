// OpDashboard.js — Ultra Premium Redesign (Full Width, Stylish & Dashing)
import React, { useState, useEffect, useRef, useMemo } from "react";
import api from "../utils/api";
import { useNavigate } from "react-router-dom";
import {
  Users, IndianRupee, CheckCircle2, Clock, CreditCard,
  Calendar, ArrowRight, BarChart2, Activity,
  UserPlus, CalendarDays, Stethoscope, BookOpen,
  Gift, FlaskConical, Pill, Star, Wallet,
  Search, Trash2, Filter, AlertCircle, Smartphone, ChevronDown, ChevronUp, Plus,
  ChevronLeft, ChevronRight, ArrowUpRight, TrendingUp, Zap, Crown
} from "lucide-react";
import {
  ResponsiveContainer, ComposedChart, Area, Bar, Line, XAxis, YAxis,
  Tooltip, CartesianGrid, PieChart, Pie, Cell, Legend, BarChart
} from "recharts";
import "./EmployeeDashboard.css";
import "./Dashboard.css";

const CACHE_KEYS = { DOCTORS: "op_dash_doctors_cache_v2" };
const CACHE_TTL = 10 * 60 * 1000;

const readCache = (key) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.data) && Date.now() - parsed.ts < CACHE_TTL) return parsed.data;
  } catch {}
  return null;
};
const writeCache = (key, data) => {
  try { localStorage.setItem(key, JSON.stringify({ data, ts: Date.now() })); } catch {}
};

const COLORS = {
  primary: "#2563eb",
  success: "#059669",
  warning: "#d97706",
  danger: "#dc2626",
  purple: "#7c3aed",
  indigo: "#4f46e5",
  pink: "#db2777",
  cyan: "#0891b2"
};

const GRAPH_COLORS = {
  clinic: "#3b82f6",
  lab: "#8b5cf6",
  pharmacy: "#10b981"
};

const TIME_FILTER_OPTIONS = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "thisWeek", label: "This Week" },
  { value: "thisMonth", label: "This Month" },
  { value: "lastMonth", label: "Last Month" },
  { value: "thisYear", label: "This Year" },
  { value: "All", label: "All" },
];

const inr = (n) => `₹${Math.round(Number(n) || 0).toLocaleString("en-IN")}`;

const getFYLabel = (year) => {
  const startYear = year - 1;
  const endYear = String(year).slice(-2);
  return `FY ${startYear}-${endYear}`;
};

/* ═══════════════════════ DOCTOR DASHBOARD ═══════════════════════ */
const normalizeDoctorName = (n) =>
  String(n || "").toLowerCase().replace(/\bdr\b\.?/g, " ").replace(/[^a-z\s]/g, " ").split(/\s+/).filter(Boolean)
    .map((w) => w.replace(/h/g, "").replace(/y/g, "i").replace(/(.)\1+/g, "$1")).sort().join(" ");

const bookingDoctorName = (b) =>
  b?.slotDetails?.doctorName || b?.doctorName || (b?.slotId && typeof b.slotId === "object" ? b.slotId.doctorName : "") || "";

const toYMD = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const addDays = (ymd, n) => {
  const d = new Date(`${ymd}T00:00:00`);
  d.setDate(d.getDate() + n);
  return toYMD(d);
};

const bookingYMD = (b) => {
  const raw = b?.slotDetails?.date || (b?.slotId && typeof b.slotId === "object" ? b.slotId.date : "") || "";
  const m = /^(\d{4}-\d{2}-\d{2})/.exec(String(raw));
  return m ? m[1] : "";
};

const timeToMins = (b) => {
  const t24 = b?.slotDetails?.startTime24 || (b?.slotId && typeof b.slotId === "object" ? b.slotId.startTime24 : "");
  if (t24 && /^\d{1,2}:\d{2}/.test(t24)) {
    const [h, m] = t24.split(":").map((x) => parseInt(x, 10));
    return h * 60 + m;
  }
  const t = b?.slotDetails?.startTime || "";
  const mm = /^(\d{1,2}):(\d{2})\s*(AM|PM)?/i.exec(t);
  if (!mm) return 9999;
  let h = parseInt(mm[1], 10);
  const min = parseInt(mm[2], 10);
  const ap = (mm[3] || "").toUpperCase();
  if (ap === "PM" && h < 12) h += 12;
  if (ap === "AM" && h === 12) h = 0;
  return h * 60 + min;
};

const getPaymentStatus = (b) => {
  const st = String(b?.paymentStatus || "").toLowerCase();
  if (st === "paid") return "paid";
  if (st === "partial" || st === "due") return "due";
  return "pending";
};

const PAYMENT_UI = {
  paid: { label: "Paid", cls: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-500" },
  pending: { label: "Pending", cls: "bg-amber-50 text-amber-700 border-amber-200", dot: "bg-amber-500" },
  due: { label: "Due", cls: "bg-rose-50 text-rose-700 border-rose-200", dot: "bg-rose-500" },
  cancelled: { label: "Cancelled", cls: "bg-slate-100 text-slate-500 border-slate-200", dot: "bg-slate-400" },
};

const typeLabel = (b) => {
  if (b?.bookingType === "N-Walkin") return "New walk-in";
  if (b?.bookingType === "R-Walkin") return "Return walk-in";
  if (b?.isOP === true) return "Walk-in";
  return "Online";
};

const DoctorDashboardView = ({ doctorName, navigate }) => {
  const todayStr = toYMD(new Date());
  const [allBookings, setAllBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [search, setSearch] = useState("");
  const [stateFilter, setStateFilter] = useState("all");
  const [lastSync, setLastSync] = useState(null);
  const reqRef = useRef(0);

  const fetchBookings = async (silent = false) => {
    const id = ++reqRef.current;
    if (!silent) setLoading(true);
    try {
      const res = await api.get("/appointment-slots/getallbookings?unpaged=true");
      if (id !== reqRef.current) return;
      const list = res.data?.bookings || res.data?.data || (Array.isArray(res.data) ? res.data : []);
      const mine = normalizeDoctorName(doctorName);
      setAllBookings(list.filter((b) => mine !== "" && normalizeDoctorName(bookingDoctorName(b)) === mine));
      setLastSync(new Date());
    } catch (e) {
      if (id === reqRef.current && !silent) setAllBookings([]);
    } finally {
      if (id === reqRef.current && !silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings(false);
    const t = setInterval(() => fetchBookings(true), 60000);
    return () => clearInterval(t);
  }, []);

  const dayBookings = useMemo(
    () => allBookings.filter((b) => bookingYMD(b) === selectedDate).sort((a, b) => timeToMins(a) - timeToMins(b)),
    [allBookings, selectedDate]
  );

  const counts = useMemo(() => {
    const c = { total: 0, paid: 0, pending: 0, due: 0, cancelled: 0, walkin: 0, online: 0 };
    dayBookings.forEach((b) => {
      const s = getPaymentStatus(b);
      if (b.status === "cancelled" || b.status === "canceled") c.cancelled++;
      else {
        c.total++;
        if (s === "paid") c.paid++;
        else if (s === "due") c.due++;
        else c.pending++;
        if (b.isOP === true || b.bookingType === "N-Walkin" || b.bookingType === "R-Walkin") c.walkin++;
        else c.online++;
      }
    });
    return c;
  }, [dayBookings]);

  const finalVisible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return dayBookings
      .filter((b) => stateFilter === "all" || getPaymentStatus(b) === stateFilter)
      .filter((b) => {
        if (!q) return true;
        return (
          (b.patientName || "").toLowerCase().includes(q) ||
          (b.patientPhone || "").includes(q) ||
          (b.customPID || "").toLowerCase().includes(q)
        );
      });
  }, [dayBookings, search, stateFilter]);

  const upNext = useMemo(() => {
    const pending = dayBookings.filter((b) => b.status !== "cancelled" && b.status !== "completed");
    return pending[0] || null;
  }, [dayBookings]);

  const weekData = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const ymd = addDays(todayStr, i);
      const d = new Date(`${ymd}T00:00:00`);
      const n = allBookings.filter((b) => bookingYMD(b) === ymd && b.status !== "cancelled").length;
      return {
        ymd,
        label: i === 0 ? "Today" : d.toLocaleDateString("en-US", { weekday: "short" }),
        bookings: n,
      };
    });
  }, [allBookings]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const shownName = doctorName ? (/^dr\b/i.test(doctorName.trim()) ? doctorName.trim() : `Dr. ${doctorName.trim()}`) : "Doctor";
  const selDate = new Date(`${selectedDate}T00:00:00`);
  const dateTitle = selectedDate === todayStr ? "Today" : selDate.toLocaleDateString("en-US", { weekday: "long" });
  const goTo = (path) => navigate(`/employee/${path}`);

  return (
    <div className="min-h-screen bg-slate-50">
      {loading && (
        <div className="fixed top-0 left-0 right-0 h-1 z-[99999] bg-gradient-to-r from-blue-500 via-fuchsia-500 to-emerald-500 animate-pulse" />
      )}

      <main className="p-4 sm:p-6 lg:p-8 w-full max-w-[1600px] mx-auto space-y-6">
        {/* Premium Hero Header */}
        <div className="relative overflow-hidden rounded-3xl mb-6 bg-gradient-to-br from-indigo-600 via-blue-600 to-violet-700 shadow-xl shadow-indigo-500/20 ring-1 ring-white/15">
          <div className="absolute top-0 right-0 w-72 h-72 bg-white/10 rounded-full blur-3xl -translate-y-1/3 translate-x-1/4" />
          <div className="absolute bottom-0 left-0 w-56 h-56 bg-fuchsia-400/20 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4" />
          <div className="absolute inset-0 bg-[linear-gradient(120deg,transparent_30%,rgba(255,255,255,0.08)_50%,transparent_70%)]" />

          <div className="relative p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-5">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 mb-2">
                  <Crown className="w-3 h-3 text-amber-300" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-white/90">Premium</span>
                </div>
                <p className="text-sm font-medium text-blue-100">{greeting}</p>
                <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-1">{shownName}</h1>
                <p className="text-sm text-blue-100/80 mt-1.5">
                  {dateTitle} · {selDate.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center bg-white/15 backdrop-blur-md rounded-xl p-1 border border-white/20">
                  <button onClick={() => setSelectedDate(addDays(selectedDate, -1))} className="p-2 rounded-lg hover:bg-white/20 text-white transition-colors">
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setSelectedDate(todayStr)}
                    className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                      selectedDate === todayStr ? "bg-white text-indigo-700 shadow-sm" : "text-white hover:bg-white/10"
                    }`}
                  >
                    Today
                  </button>
                  <button onClick={() => setSelectedDate(addDays(selectedDate, 1))} className="p-2 rounded-lg hover:bg-white/20 text-white transition-colors">
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                  className="h-10 rounded-xl bg-white/15 backdrop-blur-md px-3 text-xs font-medium text-white border border-white/20 focus:outline-none focus:ring-2 focus:ring-white/40 [color-scheme:dark]"
                />
              </div>
            </div>

            {/* Glass Stats */}
            <div className="mt-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { key: "all", label: "Patients", n: counts.total },
                { key: "paid", label: "Paid", n: counts.paid },
                { key: "pending", label: "Pending", n: counts.pending },
                { key: "due", label: "Due", n: counts.due },
              ].map((t) => {
                const active = stateFilter === t.key;
                return (
                  <button
                    key={t.key}
                    onClick={() => setStateFilter(active ? "all" : t.key)}
                    className={`relative rounded-2xl p-4 text-left transition-all duration-200 border backdrop-blur-md ${
                      active
                        ? "bg-white text-indigo-700 border-white shadow-lg scale-[1.02]"
                        : "bg-white/10 border-white/20 text-white hover:bg-white/20"
                    }`}
                  >
                    <div className={`text-3xl font-bold tabular-nums ${active ? "text-indigo-700" : "text-white"}`}>{t.n}</div>
                    <div className={`mt-1 text-xs font-semibold uppercase tracking-wider ${active ? "text-indigo-500" : "text-white/70"}`}>
                      {t.label}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          <button
            onClick={() => goTo("op-management")}
            className="group relative overflow-hidden flex items-center justify-between rounded-2xl bg-white border border-slate-200 px-5 py-4 hover:shadow-xl hover:shadow-emerald-200/40 hover:-translate-y-0.5 transition-all"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-md shadow-emerald-200 group-hover:scale-110 transition-transform">
                <Stethoscope className="w-5 h-5 text-white" />
              </div>
              <span className="text-sm font-semibold text-slate-800">Walk-in Appointments</span>
            </div>
            <ArrowUpRight className="relative w-5 h-5 text-slate-400 group-hover:text-emerald-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
          </button>

          <button
            onClick={() => goTo("appointment-slots")}
            className="group relative overflow-hidden flex items-center justify-between rounded-2xl bg-white border border-slate-200 px-5 py-4 hover:shadow-xl hover:shadow-violet-200/40 hover:-translate-y-0.5 transition-all"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-violet-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-400 to-violet-600 flex items-center justify-center shadow-md shadow-violet-200 group-hover:scale-110 transition-transform">
                <CalendarDays className="w-5 h-5 text-white" />
              </div>
              <span className="text-sm font-semibold text-slate-800">My Slots</span>
            </div>
            <ArrowUpRight className="relative w-5 h-5 text-slate-400 group-hover:text-violet-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            {upNext && (
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 p-5 flex flex-wrap items-center gap-4 shadow-lg shadow-indigo-200">
                <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
                <div className="relative w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-xl font-bold text-white shadow-lg border border-white/30">
                  {(upNext.patientName || "P").charAt(0).toUpperCase()}
                </div>
                <div className="relative min-w-0 flex-1">
                  <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1">
                    <Zap className="w-3 h-3" /> Up Next
                  </div>
                  <div className="text-lg font-bold text-white truncate mt-0.5">
                    {upNext.patientTitle || ""} {upNext.patientName || "Patient"}
                  </div>
                  <div className="text-sm text-blue-100 mt-0.5">
                    {[upNext.patientAge && `${upNext.patientAge} yrs`, upNext.patientGender, upNext.purpose].filter(Boolean).join(" · ")}
                  </div>
                </div>
                <div className="relative text-right">
                  <div className="text-2xl font-bold text-white tabular-nums">{upNext.slotDetails?.startTime || "-"}</div>
                  <div className="text-xs text-blue-100">to {upNext.slotDetails?.endTime || "-"}</div>
                </div>
              </div>
            )}

            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
                <h2 className="text-sm font-semibold text-slate-800">
                  {selectedDate === todayStr ? "Today's Bookings" : `Bookings · ${selDate.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`}
                  <span className="ml-2 text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 px-2.5 py-0.5 rounded-full shadow-sm">{finalVisible.length}</span>
                </h2>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search name, phone, PID..."
                    className="w-56 pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-xl text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                  />
                </div>
              </div>

              {finalVisible.length === 0 ? (
                <div className="py-20 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-50 flex items-center justify-center mx-auto mb-3">
                    <CalendarDays className="w-7 h-7 text-slate-300" />
                  </div>
                  <p className="text-base font-semibold text-slate-700">No bookings found</p>
                  <p className="text-sm text-slate-400 mt-1">Try another date or clear filters</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {finalVisible.map((b) => {
                    const st = getPaymentStatus(b);
                    const ui = PAYMENT_UI[st] || PAYMENT_UI.pending;
                    return (
                      <div
                        key={b._id}
                        className={`flex items-center gap-4 px-5 py-4 hover:bg-gradient-to-r hover:from-slate-50 hover:to-transparent transition-all ${
                          b.status === "cancelled" ? "opacity-50" : ""
                        }`}
                      >
                        <div className="w-16 shrink-0 text-center">
                          <div className="text-sm font-bold text-slate-900 tabular-nums">{b.slotDetails?.startTime || "-"}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">{b.slotDetails?.endTime ? `→ ${b.slotDetails.endTime}` : ""}</div>
                        </div>
                        <div className={`w-1 h-10 rounded-full ${ui.dot} shadow-sm`} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-semibold text-slate-900 truncate">
                              {b.patientTitle || ""} {b.patientName || "Patient"}
                            </span>
                            <span className="text-xs text-slate-400">
                              {[b.patientAge && `${b.patientAge}y`, b.patientGender].filter(Boolean).join(" · ")}
                            </span>
                          </div>
                          <div className="mt-1 flex items-center gap-3 text-xs text-slate-500">
                            {b.patientPhone && (
                              <span className="flex items-center gap-1">
                                <Smartphone className="w-3 h-3" /> {b.patientPhone}
                              </span>
                            )}
                            {b.customPID && <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">{b.customPID}</span>}
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1.5">
                          <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${ui.cls}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${ui.dot}`} />
                            {ui.label}
                          </span>
                          <span className="text-[10px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                            {typeLabel(b)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5">
              <h3 className="text-sm font-semibold text-slate-800 mb-1">Next 7 Days</h3>
              <p className="text-xs text-slate-400 mb-4">Click a bar to jump</p>
              <div style={{ width: "100%", height: 220 }}>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={weekData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6366f1" />
                        <stop offset="100%" stopColor="#3b82f6" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                    <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                    <Tooltip
                      contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, fontSize: 12, boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
                      formatter={(v) => [v, "Bookings"]}
                    />
                    <Bar dataKey="bookings" radius={[6, 6, 0, 0]} barSize={24} onClick={(d) => d?.ymd && setSelectedDate(d.ymd)} cursor="pointer">
                      {weekData.map((d) => (
                        <Cell key={d.ymd} fill={d.ymd === selectedDate ? "url(#barGrad)" : "#dbeafe"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5">
              <h3 className="text-sm font-semibold text-slate-800 mb-4">Day Snapshot</h3>
              <div className="space-y-4">
                {[
                  { label: "Walk-in", n: counts.walkin, gradient: "from-amber-400 to-orange-500" },
                  { label: "Online", n: counts.online, gradient: "from-cyan-400 to-blue-500" },
                  { label: "Cancelled", n: counts.cancelled, gradient: "from-rose-400 to-pink-500" },
                ].map((r) => (
                  <div key={r.label}>
                    <div className="flex items-center justify-between text-sm mb-1.5">
                      <span className="text-slate-600 font-medium">{r.label}</span>
                      <span className="font-bold text-slate-900 tabular-nums">{r.n}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full bg-gradient-to-r ${r.gradient} rounded-full transition-all duration-500`}
                        style={{ width: `${Math.min(100, (r.n / Math.max(1, counts.total + counts.cancelled)) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              {lastSync && (
                <p className="mt-5 text-[10px] text-slate-400 text-center flex items-center justify-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Updated {lastSync.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })}
                </p>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

/* ═══════════════════════ ADMIN DASHBOARD ═══════════════════════ */
const AdminOpDashboard = () => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [timeFilter, setTimeFilter] = useState("All");
  const [showMobileWelcome, setShowMobileWelcome] = useState(false);
  const [showRevenueBreakdown, setShowRevenueBreakdown] = useState(true);
  const [selectedTrendYear, setSelectedTrendYear] = useState(2026);
  const [trendChartType, setTrendChartType] = useState("composed");
  const searchDebounceRef = useRef(null);
  const initialMountRef = useRef(true);
  const dashReqRef = useRef(0);

  useEffect(() => {
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = setTimeout(() => setDebouncedSearch(searchQuery), 400);
    return () => { if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current); };
  }, [searchQuery]);

  useEffect(() => { if (window.innerWidth < 1024) setShowMobileWelcome(true); }, []);

  useEffect(() => {
    const cached = readCache(CACHE_KEYS.DOCTORS);
    if (cached?.length) setDoctors(cached);
    fetchDoctorsData();
  }, []);

  useEffect(() => {
    if (initialMountRef.current) {
      initialMountRef.current = false;
      fetchDashboardData();
      return;
    }
    fetchDashboardData();
  }, [timeFilter, debouncedSearch, selectedTrendYear]);

  const fetchDashboardData = async () => {
    const reqId = ++dashReqRef.current;
    const isLatest = () => reqId === dashReqRef.current;
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (timeFilter && timeFilter !== "All") params.append("timeFilter", timeFilter);
      if (debouncedSearch.trim()) params.append("search", debouncedSearch.trim());
      if (selectedTrendYear) params.append("trendYear", selectedTrendYear);

      const res = await api.get(`/appointment-slots/op-dashboard-stats?${params.toString()}`);
      if (!isLatest()) return;
      if (!res.data?.success) { setDashboardData(null); return; }
      const finalData = { ...res.data };
      if (!finalData.stats) finalData.stats = {};
      setDashboardData(finalData);
    } catch {
      if (isLatest()) setDashboardData(null);
    } finally {
      if (isLatest()) setLoading(false);
    }
  };

  const fetchDoctorsData = async () => {
    try {
      const res = await api.get("/doctors/getalldoctors");
      const data = res.data?.success ? (res.data.data || []) : [];
      setDoctors(data);
      writeCache(CACHE_KEYS.DOCTORS, data);
    } catch {}
  };

  const stats = dashboardData?.stats || { totalPatients: 0, active: 0, paid: 0, partial: 0, pending: 0, due: 0 };
  const categoryRevenue = dashboardData?.categoryBreakdown || {
    clinic: { total: 0, cash: 0, online: 0, due: 0, footFall: 0 },
    lab: { total: 0, cash: 0, online: 0, due: 0, footFall: 0 },
    pharmacy: { total: 0, cash: 0, online: 0, due: 0, footFall: 0 },
  };
  const grandTotal = (categoryRevenue.clinic?.total || 0) + (categoryRevenue.lab?.total || 0) + (categoryRevenue.pharmacy?.total || 0);
  const grandFootFall = (categoryRevenue.clinic?.footFall || 0) + (categoryRevenue.lab?.footFall || 0) + (categoryRevenue.pharmacy?.footFall || 0);
  const genderData = dashboardData?.genderData || [
    { name: "Male", value: 0, color: "#3b82f6" },
    { name: "Female", value: 0, color: "#ec4899" },
    { name: "Other", value: 0, color: "#a855f7" },
  ];
  const paymentStatusData = dashboardData?.paymentStatusData || [
    { name: "Paid", value: 0, color: COLORS.success },
    { name: "Partial", value: 0, color: COLORS.warning },
    { name: "Pending", value: 0, color: COLORS.danger },
  ];
  const paymentMethodData = dashboardData?.paymentMethodData || [
    { name: "Cash", value: 0, color: COLORS.success },
    { name: "Online", value: 0, color: COLORS.indigo },
    { name: "Insurance", value: 0, color: COLORS.purple },
    { name: "Card", value: 0, color: COLORS.cyan },
  ];

  const monthlyTrendData = useMemo(() => {
    const rawData = dashboardData?.trend?.daysData || [];
    const fyMonths = ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"].map((label) => ({ label }));
    const monthMap = {};
    fyMonths.forEach((m) => { monthMap[m.label] = { month: m.label, clinicRevenue: 0, labRevenue: 0, pharmacyRevenue: 0 }; });
    rawData.forEach((item) => {
      if (item.month && monthMap[item.month]) {
        monthMap[item.month] = {
          month: item.month,
          clinicRevenue: item.clinicRevenue || 0,
          labRevenue: item.labRevenue || 0,
          pharmacyRevenue: item.pharmacyRevenue || 0,
        };
      }
    });
    const finalData = fyMonths.map((m) => monthMap[m.label]);
    let totalYearRevenue = 0, maxTotal = 0, peakM = "-";
    finalData.forEach((d) => {
      const t = d.clinicRevenue + d.labRevenue + d.pharmacyRevenue;
      totalYearRevenue += t;
      if (t > maxTotal) { maxTotal = t; peakM = d.month; }
    });
    return { monthsData: finalData, totalYearRevenue, peakMonth: peakM };
  }, [dashboardData]);

  const handleQuickAction = (path, state = {}) => {
    const role = localStorage.getItem("userRole");
    if (role === "employee") {
      const clean = path.startsWith("/") ? path.substring(1) : path;
      navigate(`/employee/${clean}`, { state });
    } else navigate(path, { state });
  };

  const renderTrendGraph = () => {
    const data = monthlyTrendData.monthsData;
    const formatYAxis = (v) => {
      if (v === 0) return "0";
      if (v >= 100000) return `₹${(v / 100000).toFixed(1)}L`;
      if (v >= 1000) return `₹${(v / 1000).toFixed(0)}k`;
      return `₹${v}`;
    };
    return (
      <ComposedChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
        <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 11 }} />
        <YAxis axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 11 }} tickFormatter={formatYAxis} />
        <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, fontSize: 12, boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }} formatter={(v) => inr(v)} />
        <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: 12 }} />
        {trendChartType === "composed" && (
          <>
            <Bar dataKey="clinicRevenue" name="Clinic" fill={GRAPH_COLORS.clinic} radius={[4, 4, 0, 0]} barSize={14} />
            <Bar dataKey="labRevenue" name="Lab" fill={GRAPH_COLORS.lab} radius={[4, 4, 0, 0]} barSize={14} />
            <Bar dataKey="pharmacyRevenue" name="Pharmacy" fill={GRAPH_COLORS.pharmacy} radius={[4, 4, 0, 0]} barSize={14} />
          </>
        )}
        {trendChartType === "line" && (
          <>
            <Line type="monotone" dataKey="clinicRevenue" name="Clinic" stroke={GRAPH_COLORS.clinic} strokeWidth={2.5} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="labRevenue" name="Lab" stroke={GRAPH_COLORS.lab} strokeWidth={2.5} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="pharmacyRevenue" name="Pharmacy" stroke={GRAPH_COLORS.pharmacy} strokeWidth={2.5} dot={{ r: 3 }} />
          </>
        )}
        {trendChartType === "area" && (
          <>
            <Area type="monotone" dataKey="clinicRevenue" name="Clinic" stroke={GRAPH_COLORS.clinic} fill={GRAPH_COLORS.clinic} fillOpacity={0.3} />
            <Area type="monotone" dataKey="labRevenue" name="Lab" stroke={GRAPH_COLORS.lab} fill={GRAPH_COLORS.lab} fillOpacity={0.3} />
            <Area type="monotone" dataKey="pharmacyRevenue" name="Pharmacy" stroke={GRAPH_COLORS.pharmacy} fill={GRAPH_COLORS.pharmacy} fillOpacity={0.3} />
          </>
        )}
      </ComposedChart>
    );
  };

  return (
    <div className="emp-dash">
      {loading && (
        <div className="fixed top-0 left-0 right-0 h-1 z-[99999] bg-[#175cd3] animate-pulse" />
      )}

      <main className="p-2 sm:p-4 lg:p-6 space-y-6">
        {/* Mobile Welcome */}
        {showMobileWelcome && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[99999] flex items-center justify-center p-4 lg:hidden">
            <div className="bg-white rounded-3xl max-w-sm w-full border border-slate-200 overflow-hidden shadow-2xl">
              <div className="bg-gradient-to-br from-indigo-600 via-blue-600 to-violet-600 px-5 py-6 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
                <h3 className="relative font-bold text-lg">Dashboard</h3>
                <p className="relative text-sm text-blue-100 mt-1">What would you like to do?</p>
              </div>
              <div className="p-4 space-y-3">
                <button onClick={() => { setShowMobileWelcome(false); setTimeout(() => handleQuickAction("/op-management", { openAddPatient: true }), 200); }} className="w-full flex items-center gap-3 px-4 py-3.5 bg-emerald-50 border border-emerald-100 rounded-xl text-left hover:bg-emerald-100 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-sm">
                    <Plus className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800 text-sm">New OP Register</div>
                    <div className="text-xs text-slate-500">Register patient & book slot</div>
                  </div>
                </button>
                <button onClick={() => setShowMobileWelcome(false)} className="w-full flex items-center gap-3 px-4 py-3.5 bg-blue-50 border border-blue-100 rounded-xl text-left hover:bg-blue-100 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center shadow-sm">
                    <Activity className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800 text-sm">View Dashboard</div>
                    <div className="text-xs text-slate-500">Analytics & revenue</div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="emp-dash__header">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3 flex-wrap">
            <h1 className="emp-dash__greeting text-lg sm:text-xl font-bold whitespace-nowrap">
              OP <span>Dashboard</span>
            </h1>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative hidden sm:flex items-center bg-white border border-gray-300 rounded-lg px-3 py-1.5">
                <Search className="w-3.5 h-3.5 text-gray-400 mr-1.5" />
                <input
                  type="text"
                  placeholder="Search patients..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-44 bg-transparent text-xs font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-gray-300 overflow-x-auto">
                {TIME_FILTER_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setTimeFilter(opt.value)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap transition-all ${
                      timeFilter === opt.value
                        ? "bg-[#175cd3] text-white"
                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <button
                onClick={() => handleQuickAction("/op-management", { openAddPatient: true })}
                className="flex items-center gap-1.5 bg-[#175cd3] hover:bg-[#1849a9] text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Add Customer</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {[
            { path: "/doctor-management", label: "Doctors", icon: Stethoscope, iconCls: "emp-dash__stat-icon--rate" },
            { path: "/appointment-slots", label: "Slots", icon: CalendarDays, iconCls: "emp-dash__stat-icon--late" },
            { path: "/op-management", label: "OP Desk", icon: UserPlus, iconCls: "emp-dash__stat-icon--present" },
            { path: "/bookings", label: "Bookings", icon: BookOpen, iconCls: "emp-dash__stat-icon--absent" },
          ].map((item) => (
            <button
              key={item.path}
              onClick={() => handleQuickAction(item.path)}
              className="emp-dash__stat cursor-pointer hover:shadow-md transition-all text-left flex items-center justify-between"
            >
              <div>
                <div className="emp-dash__stat-label">Quick Action</div>
                <div className="text-sm font-bold text-gray-900 mt-0.5">{item.label}</div>
              </div>
              <div className={`emp-dash__stat-icon ${item.iconCls}`}>
                <item.icon className="w-4 h-4" />
              </div>
            </button>
          ))}
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
          {[
            { label: "Customers", value: stats.totalPatients, meta: "total patients", icon: Users, iconCls: "emp-dash__stat-icon--rate" },
            { label: "Paid", value: stats.paid, meta: "completed payments", icon: CheckCircle2, iconCls: "emp-dash__stat-icon--present" },
            { label: "Partial", value: stats.partial, meta: "partial payments", icon: Clock, iconCls: "emp-dash__stat-icon--late" },
            { label: "Pending", value: stats.pending, meta: "awaiting payment", icon: Clock, iconCls: "emp-dash__stat-icon--late" },
            { label: "Due", value: stats.due, meta: "outstanding due", icon: AlertCircle, iconCls: "emp-dash__stat-icon--absent" },
            { label: "Collected", value: inr(grandTotal), meta: "total revenue", icon: IndianRupee, iconCls: "emp-dash__stat-icon--present" },
          ].map((s, i) => (
            <div key={i} className="emp-dash__stat hover:shadow-md transition-all">
              <div className="emp-dash__stat-top">
                <span className="emp-dash__stat-label">{s.label}</span>
                <div className={`emp-dash__stat-icon ${s.iconCls}`}>
                  <s.icon className="w-4 h-4" />
                </div>
              </div>
              <div className="emp-dash__stat-value tabular-nums">{s.value}</div>
              <div className="emp-dash__stat-meta">{s.meta}</div>
            </div>
          ))}
        </div>

        {/* Revenue Breakdown */}
        <div className="emp-dash__card">
          <div className="emp-dash__card-header">
            <div className="flex items-center gap-2">
              <Wallet className="w-4 h-4 text-[#175cd3]" />
              <h3 className="emp-dash__card-title">Revenue Breakdown</h3>
              <span className="text-xs text-gray-400 font-normal">({stats.totalPatients} customers)</span>
            </div>
            <button
              onClick={() => setShowRevenueBreakdown(!showRevenueBreakdown)}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-gray-600 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors"
            >
              {showRevenueBreakdown ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              {showRevenueBreakdown ? "Hide" : "Show"}
            </button>
          </div>

          {showRevenueBreakdown && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
              {[
                { title: "Clinic", icon: Stethoscope, data: categoryRevenue.clinic },
                { title: "Lab", icon: FlaskConical, data: categoryRevenue.lab },
                { title: "Pharmacy", icon: Pill, data: categoryRevenue.pharmacy },
                { title: "Total", icon: IndianRupee, data: { total: grandTotal, footFall: grandFootFall }, isTotal: true },
              ].map((card) => (
                <div key={card.title} className="rounded-lg p-3.5 border border-gray-200 bg-gray-50/50 hover:bg-white hover:shadow-sm transition-all">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <card.icon className="w-4 h-4 text-[#175cd3]" />
                      <span className="text-xs font-semibold text-gray-700 uppercase tracking-wide">{card.title}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] text-gray-500 font-medium">Footfall {card.data?.footFall || 0}</div>
                      <div className="text-lg font-bold text-gray-900 tabular-nums">{inr(card.data?.total || 0)}</div>
                    </div>
                  </div>
                  {!card.isTotal && (
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-medium mt-2.5">
                      <span className="text-emerald-600">Cash {inr(card.data?.cash || 0)}</span>
                      <span className="text-blue-600">Online {inr(card.data?.online || 0)}</span>
                      <span className="text-rose-600">Due {inr(card.data?.due || 0)}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 emp-dash__card flex flex-col">
            <div className="emp-dash__card-header flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#175cd3]" />
                <h3 className="emp-dash__card-title">Revenue Trend</h3>
                <span className="text-xs font-medium text-[#175cd3] bg-blue-50 px-2 py-0.5 rounded border border-blue-100">{getFYLabel(selectedTrendYear)}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex bg-gray-100 p-0.5 rounded-lg">
                  {["composed", "area", "line"].map((t) => (
                    <button
                      key={t}
                      onClick={() => setTrendChartType(t)}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded-md capitalize transition-all ${
                        trendChartType === t ? "bg-[#175cd3] text-white" : "text-gray-600 hover:text-gray-900"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <select
                  value={selectedTrendYear}
                  onChange={(e) => setSelectedTrendYear(parseInt(e.target.value))}
                  className="text-xs bg-white border border-gray-300 rounded-lg px-2.5 py-1 text-gray-700 font-medium focus:outline-none"
                >
                  {[2024, 2025, 2026, 2027].map((y) => (
                    <option key={y} value={y}>{getFYLabel(y)}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex-1 pt-2" style={{ width: "100%", minHeight: 280 }}>
              <ResponsiveContainer width="100%" height={280}>
                {renderTrendGraph()}
              </ResponsiveContainer>
            </div>
          </div>

          <div className="emp-dash__card flex flex-col">
            <div className="emp-dash__card-header">
              <h3 className="emp-dash__card-title flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                Summary
              </h3>
            </div>
            <div className="space-y-1 flex-1 pt-1">
              {[
                { label: "Customers", value: stats.totalPatients, color: "bg-blue-500" },
                { label: "Collected", value: inr(grandTotal), color: "bg-emerald-500" },
                { label: "Total Due", value: inr((categoryRevenue.clinic?.due || 0) + (categoryRevenue.lab?.due || 0) + (categoryRevenue.pharmacy?.due || 0)), color: "bg-rose-500" },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                  <div className="flex items-center gap-2">
                    <div className={`w-1.5 h-5 rounded-full ${row.color}`} />
                    <span className="text-sm text-gray-600 font-medium">{row.label}</span>
                  </div>
                  <span className="text-sm font-bold text-gray-900 tabular-nums">{row.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Charts */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="emp-dash__card flex flex-col">
            <div className="emp-dash__card-header">
              <h3 className="emp-dash__card-title flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Payment Status
              </h3>
              <span className="text-[11px] text-gray-400">By status</span>
            </div>
            <div className="flex-1 pt-2" style={{ width: "100%", minHeight: 170 }}>
              <ResponsiveContainer width="100%" height={170}>
                <BarChart data={paymentStatusData} layout="vertical" margin={{ left: 5, right: 15 }}>
                  <XAxis type="number" tick={{ fontSize: 10, fill: "#94a3b8" }} allowDecimals={false} />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: "#64748b" }} width={55} />
                  <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                    {paymentStatusData.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="emp-dash__card flex flex-col">
            <div className="emp-dash__card-header">
              <h3 className="emp-dash__card-title flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-[#175cd3]" /> Payment Mode
              </h3>
              <span className="text-[11px] text-gray-400">Cash · Online · Card</span>
            </div>
            <div className="flex-1 pt-2" style={{ width: "100%", minHeight: 170 }}>
              <ResponsiveContainer width="100%" height={170}>
                <BarChart data={paymentMethodData} layout="vertical" margin={{ left: 5, right: 15 }}>
                  <XAxis type="number" tick={{ fontSize: 10, fill: "#94a3b8" }} allowDecimals={false} />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: "#64748b" }} width={65} />
                  <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                    {paymentMethodData.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="emp-dash__card flex flex-col">
            <div className="emp-dash__card-header">
              <h3 className="emp-dash__card-title flex items-center gap-2">
                <Users className="w-4 h-4 text-pink-600" /> Gender
              </h3>
              <span className="text-[11px] text-gray-400">Distribution</span>
            </div>
            <div className="flex-1 pt-2" style={{ width: "100%", minHeight: 170 }}>
              <ResponsiveContainer width="100%" height={170}>
                <PieChart>
                  <Pie data={genderData} cx="50%" cy="50%" outerRadius={55} innerRadius={30} dataKey="value" label={({ percent }) => `${(percent * 100).toFixed(0)}%`} labelLine={false}>
                    {genderData.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Full Year Trend */}
        <div className="emp-dash__card">
          <div className="emp-dash__card-header">
            <div>
              <h3 className="emp-dash__card-title flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-[#175cd3]" />
                Financial Year Trend
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">Apr – Mar · Clinic · Lab · Pharmacy</p>
            </div>
          </div>
          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer width="100%" height={300}>
              {renderTrendGraph()}
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4 pt-4 border-t border-gray-100">
            <div className="text-center bg-gray-50 rounded-lg py-2.5 border border-gray-200">
              <div className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold">Year</div>
              <div className="text-sm font-bold text-gray-900 mt-0.5">{getFYLabel(selectedTrendYear)}</div>
            </div>
            <div className="text-center bg-blue-50/50 rounded-lg py-2.5 border border-blue-100">
              <div className="text-[10px] text-blue-600 uppercase tracking-wider font-semibold">Total Revenue</div>
              <div className="text-sm font-bold text-blue-700 mt-0.5 tabular-nums">{inr(monthlyTrendData.totalYearRevenue || 0)}</div>
            </div>
            <div className="text-center bg-emerald-50/50 rounded-lg py-2.5 border border-emerald-100">
              <div className="text-[10px] text-emerald-600 uppercase tracking-wider font-semibold">Peak Month</div>
              <div className="text-sm font-bold text-emerald-700 mt-0.5">{monthlyTrendData.peakMonth || "—"}</div>
            </div>
            <div className="text-center bg-gray-50 rounded-lg py-2.5 border border-gray-200">
              <div className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold">Categories</div>
              <div className="text-sm font-bold text-gray-900 mt-0.5">Clinic · Lab · Pharmacy</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

/* ═══════════════ ENTRY ═══════════════ */
const OpDashboard = () => {
  const navigate = useNavigate();
  const userRole = localStorage.getItem("userRole");
  let loginData = {};
  try {
    loginData = JSON.parse(localStorage.getItem("employeeData") || localStorage.getItem("userData") || "{}") || {};
  } catch {
    loginData = {};
  }
  const isDoctorUser = userRole === "employee" && String(loginData.role || "").toLowerCase().includes("doctor");
  const doctorName = loginData.name || localStorage.getItem("employeeName") || "";

  if (isDoctorUser) return <DoctorDashboardView doctorName={doctorName} navigate={navigate} />;
  return <AdminOpDashboard />;
};

export default OpDashboard;









