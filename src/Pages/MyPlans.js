// src/pages/MyPlans.jsx
import React, { useEffect, useState, useCallback } from "react";
import api from "../utils/api";
import {
  FiCheckCircle,
  FiClock,
  FiXCircle,
  FiTag,
  FiCalendar,
  FiMail,
  FiPhone,
  FiMapPin,
  FiCheck,
  FiPackage,
  FiCreditCard,
  FiHash,
  FiBriefcase,
  FiLogIn,
  FiAward,
  FiZap,
  FiRefreshCw,
} from "react-icons/fi";

const formatINR = (val) => {
  const n = Number(val) || 0;
  return `₹${n.toLocaleString("en-IN")}`;
};

const formatDate = (d) => {
  if (!d) return "—";
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return "—";
  return dt.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (d) => {
  if (!d) return "—";
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return "—";
  return dt.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// Live countdown helper: returns { expired, days, hours, minutes, seconds, totalMs }
const getCountdown = (endDate) => {
  if (!endDate) return { expired: true, days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: 0 };
  const end = new Date(endDate).getTime();
  const now = Date.now();
  let diff = end - now;
  const expired = diff <= 0;
  if (diff < 0) diff = 0;

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { expired, days, hours, minutes, seconds, totalMs: diff };
};

// % of plan period already used (0-100)
const getUsedPercent = (start, end) => {
  const s = new Date(start).getTime();
  const e = new Date(end).getTime();
  if (!s || !e || e <= s) return 100;
  const p = ((Date.now() - s) / (e - s)) * 100;
  return Math.max(0, Math.min(100, p));
};

export default function MyPlans() {
  const clientId =
    localStorage.getItem("clientId") ||
    new URLSearchParams(window.location.search).get("clientId") ||
    "";

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [countdown, setCountdown] = useState({
    expired: false,
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  const fetchMyPlan = useCallback(async () => {
    if (!clientId) {
      setError("Client ID missing — please log in again.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/clients/myplan/${encodeURIComponent(clientId)}`, {
        headers: { "x-client-id": clientId },
      });
      const body = res.data || {};
      if (!body.success) {
        setError(body.message || "Failed to load plan details");
        setData(null);
      } else {
        setData(body.data || null);
      }
    } catch (err) {
      console.error("MyPlans fetch error:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load plan details"
      );
    } finally {
      setLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    fetchMyPlan();
  }, [fetchMyPlan]);

  // Live timer — updates every second based on the active plan's endDate
  useEffect(() => {
    const endDate = data?.activePlan?.endDate;
    if (!endDate) {
      setCountdown({ expired: true, days: 0, hours: 0, minutes: 0, seconds: 0 });
      return;
    }

    const tick = () => {
      const c = getCountdown(endDate);
      setCountdown({
        expired: c.expired,
        days: c.days,
        hours: c.hours,
        minutes: c.minutes,
        seconds: c.seconds,
      });
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [data?.activePlan?.endDate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-indigo-50/40 to-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="relative h-14 w-14">
            <div className="absolute inset-0 rounded-full border-4 border-indigo-100" />
            <div className="absolute inset-0 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin" />
          </div>
          <p className="text-sm font-semibold text-slate-600">Loading your plan…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-rose-50/40 to-slate-50 p-4">
        <div className="bg-white rounded-3xl shadow-xl border border-rose-100 p-8 max-w-md w-full text-center">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mb-4">
            <FiXCircle className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-bold text-slate-800 mb-1">Unable to load plan</h2>
          <p className="text-sm text-slate-500 mb-5">{error}</p>
          <button
            onClick={fetchMyPlan}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-indigo-600 rounded-full hover:bg-indigo-700 shadow-md transition-all"
          >
            <FiRefreshCw className="w-4 h-4" /> Try again
          </button>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { client, activePlan, allPlans = [], totalOrders = 0, paidOrdersCount = 0 } = data;

  const isExpired = activePlan?.isExpired || countdown.expired;
  const usedPercent = activePlan ? getUsedPercent(activePlan.startDate, activePlan.endDate) : 0;
  const products = activePlan?.products || [];

  // group products by groupTitle
  const productGroups = products.reduce((acc, p) => {
    const key = p.groupTitle || "Included";
    (acc[key] = acc[key] || []).push(p);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-slate-50 px-0 py-4">
      <div className="w-full space-y-6">
        {/* ============ HERO ============ */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 text-white shadow-xl">
          {/* decorative blobs */}
          <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-28 -left-16 h-72 w-72 rounded-full bg-fuchsia-400/20 blur-3xl" />

          <div className="relative p-5 sm:p-7">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-2xl bg-white/15 backdrop-blur ring-2 ring-white/30 flex items-center justify-center text-2xl font-extrabold shadow-inner">
                  {(client?.name || "C").charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-extrabold leading-tight">
                    {client?.name || "—"}
                  </div>
                  <div className="text-xs sm:text-sm text-indigo-100 mt-0.5">
                    {client?.companyName ? `${client.companyName} · ` : ""}
                    Client ID <span className="font-bold text-white">{client?.clientId || "—"}</span>
                  </div>
                  <div className="flex items-center gap-x-4 gap-y-1 mt-2 text-xs text-indigo-100 flex-wrap">
                    {client?.email && (
                      <span className="inline-flex items-center gap-1.5">
                        <FiMail className="w-3.5 h-3.5" /> {client.email}
                      </span>
                    )}
                    {client?.mobile && (
                      <span className="inline-flex items-center gap-1.5">
                        <FiPhone className="w-3.5 h-3.5" /> {client.mobile}
                      </span>
                    )}
                    {client?.city && (
                      <span className="inline-flex items-center gap-1.5">
                        <FiMapPin className="w-3.5 h-3.5" /> {client.city}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`px-3 py-1 text-[11px] font-bold rounded-full backdrop-blur ring-1 ${
                    String(client?.status).toLowerCase() === "approved"
                      ? "bg-emerald-400/20 text-emerald-100 ring-emerald-300/40"
                      : "bg-amber-400/20 text-amber-100 ring-amber-300/40"
                  }`}
                >
                  {String(client?.status || "—").toUpperCase()}
                </span>
                <span
                  className={`px-3 py-1 text-[11px] font-bold rounded-full backdrop-blur ring-1 ${
                    client?.isOnboarded
                      ? "bg-sky-400/20 text-sky-100 ring-sky-300/40"
                      : "bg-white/10 text-white/80 ring-white/20"
                  }`}
                >
                  {client?.isOnboarded ? "ONBOARDED" : "NOT ONBOARDED"}
                </span>
              </div>
            </div>

            {/* Hero stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-6">
              <HeroStat label="Total Orders" value={totalOrders} icon={<FiTag className="w-4 h-4" />} />
              <HeroStat label="Paid Orders" value={paidOrdersCount} icon={<FiCheckCircle className="w-4 h-4" />} />
              <HeroStat
                label="Active Plan"
                value={activePlan ? activePlan.planName : "None"}
                icon={<FiAward className="w-4 h-4" />}
              />
              <HeroStat
                label="Days Left"
                value={activePlan ? (isExpired ? "Expired" : `${countdown.days} days`) : "—"}
                icon={<FiClock className="w-4 h-4" />}
                danger={!!activePlan && isExpired}
              />
            </div>
          </div>
        </div>

        {/* ============ ACTIVE PLAN ============ */}
        {activePlan ? (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Plan + timer */}
            <div className="xl:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-2 flex-wrap bg-gradient-to-r from-slate-50 to-white">
                <div className="flex items-center gap-2.5">
                  <span className="relative flex h-3 w-3">
                    {!isExpired && (
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
                    )}
                    <span
                      className={`relative inline-flex rounded-full h-3 w-3 ${
                        isExpired ? "bg-rose-500" : "bg-emerald-500"
                      }`}
                    />
                  </span>
                  <h2 className="text-base font-bold text-slate-800">Current Plan</h2>
                </div>
                <span
                  className={`px-3 py-1 text-[11px] font-bold rounded-full ${
                    isExpired ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"
                  }`}
                >
                  {isExpired ? "EXPIRED" : "ACTIVE"}
                </span>
              </div>

              <div className="p-6 space-y-6">
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 text-white flex items-center justify-center shadow-lg shadow-indigo-200">
                    <FiZap className="w-7 h-7" />
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-slate-800 leading-tight">
                      {activePlan.planName}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">Plan ID: {activePlan.planId}</div>
                  </div>
                </div>

                {/* Countdown */}
                <div
                  className={`rounded-2xl p-5 border ${
                    isExpired
                      ? "bg-rose-50 border-rose-100"
                      : "bg-gradient-to-br from-indigo-50 to-violet-50 border-indigo-100"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                    <div className="flex items-center gap-2">
                      <FiClock className={`w-4 h-4 ${isExpired ? "text-rose-600" : "text-indigo-600"}`} />
                      <span
                        className={`text-xs font-bold uppercase tracking-wide ${
                          isExpired ? "text-rose-700" : "text-indigo-700"
                        }`}
                      >
                        {isExpired ? "Plan Expired" : "Time Remaining"}
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-slate-500">
                      Ends on {formatDate(activePlan.endDate)}
                    </span>
                  </div>

                  {isExpired ? (
                    <div className="text-sm font-bold text-rose-600">
                      This plan has expired. Please renew to continue using all features.
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 gap-2 sm:gap-3 text-center">
                      <TimeBox value={countdown.days} label="Days" />
                      <TimeBox value={countdown.hours} label="Hours" />
                      <TimeBox value={countdown.minutes} label="Minutes" />
                      <TimeBox value={countdown.seconds} label="Seconds" />
                    </div>
                  )}

                  {/* Progress */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 mb-1.5">
                      <span>{formatDate(activePlan.startDate)}</span>
                      <span>{Math.round(usedPercent)}% used</span>
                      <span>{formatDate(activePlan.endDate)}</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-white/80 border border-slate-200 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          isExpired
                            ? "bg-rose-500"
                            : usedPercent > 85
                            ? "bg-gradient-to-r from-amber-400 to-rose-500"
                            : "bg-gradient-to-r from-indigo-500 to-violet-500"
                        }`}
                        style={{ width: `${usedPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Details */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <DetailTile icon={<FiHash />} label="Order No." value={activePlan.orderNumber} />
                  <DetailTile
                    icon={<FiCalendar />}
                    label="Period"
                    value={`${activePlan.periodMonths} month${activePlan.periodMonths > 1 ? "s" : ""}`}
                  />
                  <DetailTile icon={<FiCreditCard />} label="Payment" value={activePlan.paymentMethod || "—"} />
                  <DetailTile
                    icon={<FiCheckCircle />}
                    label="Payment Status"
                    value={activePlan.paymentStatus || "—"}
                    valueClass={
                      String(activePlan.paymentStatus).toLowerCase() === "paid"
                        ? "text-emerald-600"
                        : "text-amber-600"
                    }
                  />
                  <DetailTile icon={<FiCalendar />} label="Start Date" value={formatDate(activePlan.startDate)} />
                  <DetailTile icon={<FiCalendar />} label="End Date" value={formatDate(activePlan.endDate)} />
                </div>

                {activePlan.plan?.features?.length > 0 && (
                  <div>
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">
                      Features
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {activePlan.plan.features.map((f, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-indigo-50 text-indigo-700 rounded-full border border-indigo-100"
                        >
                          <FiCheck className="w-3 h-3" /> {f}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Pricing */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
              <div className="px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white flex items-center gap-2">
                <FiCreditCard className="w-4 h-4 text-indigo-600" />
                <h2 className="text-base font-bold text-slate-800">Pricing Summary</h2>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                {activePlan.pricing ? (
                  <>
                    <div className="space-y-3 text-sm">
                      {activePlan.pricing.oldBasePrice > activePlan.pricing.basePrice && (
                        <PriceRow
                          label="Original Price"
                          value={formatINR(activePlan.pricing.oldBasePrice)}
                          strike
                        />
                      )}
                      <PriceRow label="Base Price" value={formatINR(activePlan.pricing.basePrice)} />
                      {activePlan.pricing.planDiscount > 0 && (
                        <PriceRow
                          label="Plan Discount"
                          value={`- ${formatINR(activePlan.pricing.planDiscount)}`}
                          green
                        />
                      )}
                      {activePlan.pricing.couponDiscount > 0 && (
                        <PriceRow
                          label={`Coupon (${activePlan.pricing.couponCode || ""})`}
                          value={`- ${formatINR(activePlan.pricing.couponDiscount)}`}
                          green
                        />
                      )}
                      <PriceRow label="GST (18%)" value={formatINR(activePlan.pricing.gstAmount)} />
                    </div>

                    <div className="mt-5 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white p-5 shadow-lg shadow-indigo-200">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-100">
                        Total Paid
                      </div>
                      <div className="text-3xl font-extrabold mt-1">
                        {formatINR(activePlan.pricing.totalAmount)}
                      </div>
                      {activePlan.pricing.oldTotalAmount > activePlan.pricing.totalAmount && (
                        <div className="text-xs text-indigo-100 mt-1 line-through opacity-80">
                          {formatINR(activePlan.pricing.oldTotalAmount)}
                        </div>
                      )}
                    </div>

                    {activePlan.pricing.totalSaved > 0 && (
                      <div className="mt-4 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-bold">
                        🎉 You saved {formatINR(activePlan.pricing.totalSaved)} on this plan
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-slate-400 text-sm">Pricing info not available</div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-12 text-center">
            <div className="mx-auto h-16 w-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
              <FiXCircle className="w-8 h-8" />
            </div>
            <h2 className="text-lg font-bold text-slate-800">No Active Plan</h2>
            <p className="text-sm text-slate-500 mt-1">
              You don't have any active paid plan right now.
            </p>
          </div>
        )}

        {/* ============ WHAT'S INCLUDED ============ */}
        {activePlan && products.length > 0 && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white flex items-center gap-2">
              <FiPackage className="w-4 h-4 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-800">What's Included</h2>
              <span className="ml-1 px-2 py-0.5 text-[10px] font-bold rounded-full bg-indigo-100 text-indigo-700">
                {products.length} modules
              </span>
            </div>
            <div className="p-6 space-y-6">
              {Object.entries(productGroups).map(([group, items]) => (
                <div key={group}>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">
                    {group}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {items.map((p, idx) => (
                      <div
                        key={p._id || idx}
                        className="group rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-4 hover:border-indigo-300 hover:shadow-md transition-all"
                      >
                        <div className="flex items-center gap-3 mb-3">
                          <div className="h-9 w-9 rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white flex items-center justify-center transition-colors">
                            <FiBriefcase className="w-4 h-4" />
                          </div>
                          <div className="font-bold text-slate-800 text-sm leading-snug">{p.label}</div>
                        </div>
                        {p.subItems?.length > 0 && (
                          <ul className="space-y-1.5">
                            {p.subItems.map((s, i) => (
                              <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                                <span className="mt-0.5 h-4 w-4 flex-shrink-0 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                                  <FiCheck className="w-2.5 h-2.5" />
                                </span>
                                <span>{s}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============ TABS ============ */}
        <div className="inline-flex p-1 rounded-full bg-white border border-slate-200 shadow-sm">
          <button
            onClick={() => setActiveTab("overview")}
            className={`px-5 py-2 text-sm font-bold rounded-full transition-all ${
              activeTab === "overview"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab("all")}
            className={`px-5 py-2 text-sm font-bold rounded-full transition-all ${
              activeTab === "all"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            All Plans ({allPlans.length})
          </button>
        </div>

        {activeTab === "overview" && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white flex items-center gap-2">
              <FiLogIn className="w-4 h-4 text-indigo-600" />
              <h3 className="text-base font-bold text-slate-800">Account Overview</h3>
            </div>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <InfoCard label="Client ID" value={client?.clientId} />
              <InfoCard label="Name" value={client?.name} />
              <InfoCard label="Email" value={client?.email} />
              <InfoCard label="Mobile" value={client?.mobile} />
              <InfoCard label="Company" value={client?.companyName} />
              <InfoCard label="City" value={client?.city} />
              <InfoCard label="Client Status" value={client?.status} />
              <InfoCard label="Payment Status" value={client?.paymentStatus} />
              <InfoCard label="Joined" value={formatDateTime(client?.createdAt)} />
              <InfoCard label="Last Login" value={formatDateTime(client?.lastLogin)} />
            </div>
          </div>
        )}

        {activeTab === "all" && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            {allPlans.length === 0 ? (
              <div className="p-12 text-center text-slate-500 text-sm">No plans found.</div>
            ) : (
              <div className="divide-y divide-slate-100">
                {allPlans.map((p) => {
                  const expired = p.isExpired;
                  const paid = String(p.paymentStatus).toLowerCase() === "paid";
                  return (
                    <div
                      key={p.orderId}
                      className="p-5 flex flex-col sm:flex-row sm:items-center gap-4 hover:bg-slate-50/70 transition-colors"
                    >
                      <div
                        className={`h-12 w-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                          expired ? "bg-rose-50 text-rose-500" : "bg-emerald-50 text-emerald-600"
                        }`}
                      >
                        <FiAward className="w-6 h-6" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-slate-800">{p.planName}</span>
                          <span className="text-[10px] font-semibold text-slate-400">{p.planId}</span>
                          <span
                            className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                              expired ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"
                            }`}
                          >
                            {expired ? "Expired" : "Active"}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 mt-1">
                          {p.orderNumber} · {p.periodMonths} month{p.periodMonths > 1 ? "s" : ""} ·{" "}
                          {formatDate(p.startDate)} → {formatDate(p.endDate)}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="text-[10px] font-bold text-slate-400 uppercase">Total</div>
                          <div className="font-extrabold text-slate-800 text-lg">
                            {formatINR(p.pricing?.totalAmount)}
                          </div>
                        </div>
                        <span
                          className={`px-3 py-1 text-[11px] font-bold rounded-full ${
                            paid
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-amber-50 text-amber-700 border border-amber-200"
                          }`}
                        >
                          {String(p.paymentStatus || "—").toUpperCase()}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- small sub-components ---------- */

function HeroStat({ label, value, icon, danger }) {
  return (
    <div className="rounded-2xl bg-white/10 backdrop-blur ring-1 ring-white/20 p-4 flex items-center gap-3 hover:bg-white/15 transition-colors">
      <div
        className={`h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
          danger ? "bg-rose-400/30 text-rose-100" : "bg-white/20 text-white"
        }`}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-100 truncate">
          {label}
        </div>
        <div className={`text-base sm:text-lg font-extrabold truncate ${danger ? "text-rose-100" : "text-white"}`}>
          {value}
        </div>
      </div>
    </div>
  );
}

function DetailTile({ icon, label, value, valueClass = "text-slate-800" }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3.5">
      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">
        <span className="text-indigo-500 [&>svg]:w-3.5 [&>svg]:h-3.5">{icon}</span>
        {label}
      </div>
      <div className={`text-sm font-bold break-words capitalize ${valueClass}`}>{value || "—"}</div>
    </div>
  );
}

function InfoCard({ label, value }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 hover:border-indigo-200 hover:bg-indigo-50/30 transition-colors">
      <div className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{label}</div>
      <div className="font-semibold text-slate-800 break-words mt-1 text-sm">{value || "—"}</div>
    </div>
  );
}

function PriceRow({ label, value, green, strike }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-slate-500">{label}</span>
      <span
        className={`font-semibold ${
          green ? "text-emerald-600" : strike ? "text-slate-400 line-through" : "text-slate-800"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

function TimeBox({ value, label }) {
  return (
    <div className="bg-white rounded-2xl border border-indigo-100 py-3 px-1 shadow-sm">
      <div className="text-2xl sm:text-3xl font-extrabold text-indigo-700 tabular-nums leading-tight">
        {String(value).padStart(2, "0")}
      </div>
      <div className="text-[10px] font-bold uppercase text-indigo-400 tracking-wider mt-0.5">
        {label}
      </div>
    </div>
  );
}