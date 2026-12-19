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

  // Live timer — active plan ke endDate ke hisaab se har second update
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
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin" />
          <p className="text-sm font-medium text-slate-600">Loading your plan…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="bg-white rounded-2xl shadow-lg border border-red-100 p-6 max-w-md w-full text-center">
          <div className="mx-auto h-12 w-12 rounded-full bg-red-50 text-red-500 flex items-center justify-center mb-3">
            <FiXCircle className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-800 mb-1">Unable to load plan</h2>
          <p className="text-sm text-slate-500 mb-4">{error}</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { client, activePlan, allPlans = [], totalOrders = 0, paidOrdersCount = 0 } = data;

  const isExpired = activePlan?.isExpired || countdown.expired;

  return (
    <div className="min-h-screen bg-slate-50 p-2 sm:p-4 lg:p-6">
      <div className="w-full space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-800">My Plans</h1>
            
          </div>
        </div>

        {/* Client summary */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-full bg-indigo-600 text-white flex items-center justify-center text-lg font-bold">
                {(client?.name || "C").charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="font-bold text-slate-800 text-lg">{client?.name || "—"}</div>
                <div className="text-xs text-slate-500">
                  Client ID:{" "}
                  <span className="font-semibold text-slate-700">
                    {client?.clientId || "—"}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-1 text-xs text-slate-500 flex-wrap">
                  {client?.email && (
                    <span className="inline-flex items-center gap-1">
                      <FiMail className="w-3 h-3" /> {client.email}
                    </span>
                  )}
                  {client?.mobile && (
                    <span className="inline-flex items-center gap-1">
                      <FiPhone className="w-3 h-3" /> {client.mobile}
                    </span>
                  )}
                  {client?.city && (
                    <span className="inline-flex items-center gap-1">
                      <FiMapPin className="w-3 h-3" /> {client.city}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`px-2.5 py-1 text-[11px] font-bold rounded-full ${
                  String(client?.status).toLowerCase() === "approved"
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-amber-100 text-amber-700"
                }`}
              >
                {client?.status || "—"}
              </span>
              <span
                className={`px-2.5 py-1 text-[11px] font-bold rounded-full ${
                  client?.isOnboarded
                    ? "bg-blue-100 text-blue-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {client?.isOnboarded ? "Onboarded" : "Not Onboarded"}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
            <StatBox label="Total Orders" value={totalOrders} icon={<FiTag className="w-4 h-4" />} color="indigo" />
            <StatBox label="Paid Orders" value={paidOrdersCount} icon={<FiCheckCircle className="w-4 h-4" />} color="emerald" />
            <StatBox label="Active Plan" value={activePlan ? activePlan.planName : "None"} icon={<FiCalendar className="w-4 h-4" />} color="blue" />
            <StatBox
              label="Days Left"
              value={
                activePlan
                  ? isExpired
                    ? "Expired"
                    : `${countdown.days}d`
                  : "—"
              }
              icon={<FiClock className="w-4 h-4" />}
              color={isExpired ? "red" : "amber"}
            />
          </div>
        </div>

        {/* Active Plan Card */}
        {activePlan ? (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    isExpired ? "bg-red-500" : "bg-emerald-500"
                  }`}
                />
                <h2 className="text-base font-bold text-slate-800">Active Plan</h2>
              </div>
              <span
                className={`px-2.5 py-1 text-[11px] font-bold rounded-full ${
                  isExpired
                    ? "bg-red-100 text-red-700"
                    : "bg-emerald-100 text-emerald-700"
                }`}
              >
                {isExpired ? "Expired" : "Active"}
              </span>
            </div>

            <div className="p-5 grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Plan details */}
              <div className="lg:col-span-2 space-y-4">
                <div>
                  <div className="text-xs font-semibold text-slate-400 uppercase">Plan</div>
                  <div className="text-2xl font-extrabold text-slate-800">
                    {activePlan.planName}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Plan ID: {activePlan.planId}
                  </div>
                </div>

                {/* Live Countdown Timer */}
                <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <FiClock className="w-4 h-4 text-indigo-600" />
                    <span className="text-xs font-bold uppercase text-indigo-700">
                      {isExpired ? "Plan Expired" : "Time Remaining"}
                    </span>
                  </div>
                  {isExpired ? (
                    <div className="text-sm font-bold text-red-600">
                      This plan has expired.
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 gap-2 text-center">
                      <TimeBox value={countdown.days} label="Days" />
                      <TimeBox value={countdown.hours} label="Hours" />
                      <TimeBox value={countdown.minutes} label="Minutes" />
                      <TimeBox value={countdown.seconds} label="Seconds" />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <InfoRow label="Order No." value={activePlan.orderNumber} />
                  <InfoRow
                    label="Period"
                    value={`${activePlan.periodMonths} month${
                      activePlan.periodMonths > 1 ? "s" : ""
                    }`}
                  />
                  <InfoRow label="Payment" value={activePlan.paymentMethod || "—"} />
                  <InfoRow label="Payment Status" value={activePlan.paymentStatus || "—"} />
                  <InfoRow label="Start Date" value={formatDate(activePlan.startDate)} />
                  <InfoRow label="End Date" value={formatDate(activePlan.endDate)} />
                </div>

                {activePlan.plan?.features?.length > 0 && (
                  <div>
                    <div className="text-xs font-semibold text-slate-400 uppercase mb-1.5">
                      Features
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {activePlan.plan.features.map((f, i) => (
                        <span
                          key={i}
                          className="px-2 py-1 text-[11px] font-medium bg-indigo-50 text-indigo-700 rounded-md border border-indigo-100"
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Pricing summary */}
              <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-2 text-xs">
                <div className="text-xs font-bold text-slate-500 uppercase mb-2">
                  Pricing
                </div>
                {activePlan.pricing ? (
                  <>
                    <PriceRow
                      label="Base Price"
                      value={formatINR(activePlan.pricing.basePrice)}
                    />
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
                    <PriceRow
                      label="GST (18%)"
                      value={formatINR(activePlan.pricing.gstAmount)}
                    />
                    <div className="border-t border-slate-200 pt-2 mt-2 flex items-center justify-between">
                      <span className="font-bold text-slate-700">Total Paid</span>
                      <span className="font-extrabold text-indigo-700 text-base">
                        {formatINR(activePlan.pricing.totalAmount)}
                      </span>
                    </div>
                    {activePlan.pricing.totalSaved > 0 && (
                      <div className="text-[11px] font-semibold text-emerald-600 text-right">
                        You saved {formatINR(activePlan.pricing.totalSaved)}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-slate-400">Pricing info not available</div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-10 text-center">
            <FiXCircle className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <h2 className="text-lg font-bold text-slate-800">No Active Plan</h2>
            <p className="text-sm text-slate-500 mt-1">
              You don't have any active paid plan right now.
            </p>
          </div>
        )}

        {/* Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200">
          <button
            onClick={() => setActiveTab("overview")}
            className={`px-4 py-2.5 text-sm font-bold border-b-2 transition-all ${
              activeTab === "overview"
                ? "border-indigo-600 text-indigo-700"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab("all")}
            className={`px-4 py-2.5 text-sm font-bold border-b-2 transition-all ${
              activeTab === "all"
                ? "border-indigo-600 text-indigo-700"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            All Plans ({allPlans.length})
          </button>
        </div>

        {activeTab === "overview" && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <h3 className="text-sm font-bold text-slate-700 mb-3">
              Account Overview
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <InfoRow label="Client ID" value={client?.clientId} />
              <InfoRow label="Name" value={client?.name} />
              <InfoRow label="Email" value={client?.email} />
              <InfoRow label="Mobile" value={client?.mobile} />
              <InfoRow label="Company" value={client?.companyName} />
              <InfoRow label="City" value={client?.city} />
              <InfoRow label="Client Status" value={client?.status} />
              <InfoRow label="Payment Status" value={client?.paymentStatus} />
              <InfoRow label="Joined" value={formatDateTime(client?.createdAt)} />
              <InfoRow label="Last Login" value={formatDateTime(client?.lastLogin)} />
            </div>
          </div>
        )}

        {activeTab === "all" && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {allPlans.length === 0 ? (
              <div className="p-10 text-center text-slate-500 text-sm">
                No plans found.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {allPlans.map((p) => {
                  const expired = p.isExpired;
                  return (
                    <div
                      key={p.orderId}
                      className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-slate-800">
                            {p.planName}
                          </span>
                          <span className="text-[10px] font-semibold text-slate-400">
                            {p.planId}
                          </span>
                          <span
                            className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                              expired
                                ? "bg-red-100 text-red-700"
                                : "bg-emerald-100 text-emerald-700"
                            }`}
                          >
                            {expired ? "Expired" : "Active"}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 mt-1">
                          {p.orderNumber} · {p.periodMonths} month
                          {p.periodMonths > 1 ? "s" : ""} ·{" "}
                          {formatDate(p.startDate)} → {formatDate(p.endDate)}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="text-[10px] font-semibold text-slate-400 uppercase">
                            Total
                          </div>
                          <div className="font-extrabold text-slate-800">
                            {formatINR(p.pricing?.totalAmount)}
                          </div>
                        </div>
                        <span
                          className={`px-2.5 py-1 text-[11px] font-bold rounded-full ${
                            String(p.paymentStatus).toLowerCase() === "paid"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-amber-50 text-amber-700 border border-amber-200"
                          }`}
                        >
                          {p.paymentStatus}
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

function StatBox({ label, value, icon, color = "indigo" }) {
  const colorMap = {
    indigo: "bg-indigo-50 text-indigo-600",
    emerald: "bg-emerald-50 text-emerald-600",
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    red: "bg-red-50 text-red-600",
  };
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 flex items-center gap-3">
      <div
        className={`h-9 w-9 rounded-lg flex items-center justify-center ${
          colorMap[color] || colorMap.indigo
        }`}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-[10px] font-bold uppercase text-slate-400 truncate">
          {label}
        </div>
        <div className="text-sm font-extrabold text-slate-800 truncate">
          {value}
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div>
      <div className="text-[10px] font-bold uppercase text-slate-400">{label}</div>
      <div className="font-semibold text-slate-700 break-words">{value || "—"}</div>
    </div>
  );
}

function PriceRow({ label, value, green }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-slate-500">{label}</span>
      <span className={`font-semibold ${green ? "text-emerald-600" : "text-slate-700"}`}>
        {value}
      </span>
    </div>
  );
}

function TimeBox({ value, label }) {
  return (
    <div className="bg-white rounded-lg border border-indigo-100 py-2 px-1 shadow-sm">
      <div className="text-lg font-extrabold text-indigo-700 tabular-nums leading-tight">
        {String(value).padStart(2, "0")}
      </div>
      <div className="text-[9px] font-bold uppercase text-indigo-400 tracking-wide">
        {label}
      </div>
    </div>
  );
}