import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
    Search,
    RefreshCw,
    Loader2,
    Phone,
    Mail,
    Building2,
    MapPin,
    Tag,
    Eye,
    X,
    Sparkles,
    Copy,
    Check,
    AlertCircle,
    Download,
    IndianRupee,
    CheckCircle2,
    PhoneCall,
    Layers,
    Calendar,
    CreditCard,
    RotateCcw,
} from "lucide-react";
import Header from "./Header";
import Footer from "./Footer";
import { API_BASE_URL } from "../config";

const formatCurrency = (val) =>
    `₹${Number(val || 0).toLocaleString("en-IN")}`;

const formatDate = (dateVal, withTime = false) => {
    if (!dateVal) return "—";
    const d = new Date(dateVal);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    });
};

const getInitials = (name = "") => {
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "TH";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const PAYMENT_STYLES = {
    paid: {
        badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
        dot: "bg-emerald-500",
    },
    failed: {
        badge: "bg-rose-50 text-rose-700 border-rose-200",
        dot: "bg-rose-500",
    },
    pending: {
        badge: "bg-amber-50 text-amber-700 border-amber-200",
        dot: "bg-amber-500",
    },
};

const ORDER_STATUS_STYLES = {
    active: {
        badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
        dot: "bg-emerald-500",
    },
    cancelled: {
        badge: "bg-rose-50 text-rose-700 border-rose-200",
        dot: "bg-rose-500",
    },
    expired: {
        badge: "bg-slate-100 text-slate-600 border-slate-200",
        dot: "bg-slate-400",
    },
    pending: {
        badge: "bg-indigo-50 text-[#241f4d] border-indigo-200",
        dot: "bg-[#3f55ff]",
    },
};

const StatusPill = ({ value = "pending", stylesMap }) => {
    const key = String(value || "pending").toLowerCase();
    const style = stylesMap[key] || stylesMap.pending;
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${style.badge}`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
            {key}
        </span>
    );
};

function SuiteBookings() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const [searchQuery, setSearchQuery] = useState("");
    const [paymentFilter, setPaymentFilter] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [planFilter, setPlanFilter] = useState("ALL");
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [copiedText, setCopiedText] = useState("");

    const fetchOrders = useCallback(async (isRefresh = false) => {
        if (isRefresh) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }
        setError("");

        try {
            const res = await fetch(`${API_BASE_URL}/pricing/orders`);
            const data = await res.json().catch(() => null);
            if (!res.ok || !data?.success) {
                throw new Error(data?.message || `Failed to load orders (${res.status})`);
            }
            setOrders(Array.isArray(data.orders) ? data.orders : []);
        } catch (err) {
            setError(err.message || "Unable to fetch pricing orders.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchOrders(false);
    }, [fetchOrders]);

    const handleCopy = (e, text) => {
        if (e) e.stopPropagation();
        if (!text) return;
        navigator.clipboard?.writeText(text);
        setCopiedText(text);
        setTimeout(() => setCopiedText(""), 1500);
    };

    const uniquePlans = useMemo(() => {
        const names = new Set();
        orders.forEach((o) => {
            if (o.planName) names.add(o.planName);
        });
        return Array.from(names);
    }, [orders]);

    const filteredOrders = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return orders.filter((o) => {
            if (
                paymentFilter !== "ALL" &&
                String(o.paymentStatus || "").toLowerCase() !== paymentFilter
            ) {
                return false;
            }
            if (
                statusFilter !== "ALL" &&
                String(o.status || "").toLowerCase() !== statusFilter
            ) {
                return false;
            }
            if (planFilter !== "ALL" && o.planName !== planFilter) {
                return false;
            }
            if (!q) return true;
            return (
                String(o.orderNumber || "").toLowerCase().includes(q) ||
                String(o.customerName || "").toLowerCase().includes(q) ||
                String(o.mobile || "").toLowerCase().includes(q) ||
                String(o.email || "").toLowerCase().includes(q) ||
                String(o.clinicName || "").toLowerCase().includes(q) ||
                String(o.city || "").toLowerCase().includes(q) ||
                String(o.planName || "").toLowerCase().includes(q) ||
                String(o.planId || "").toLowerCase().includes(q) ||
                String(o.razorpayPaymentId || "").toLowerCase().includes(q)
            );
        });
    }, [orders, searchQuery, paymentFilter, statusFilter, planFilter]);

    const stats = useMemo(() => {
        let paidRevenue = 0;
        let paidCount = 0;
        let pendingCount = 0;
        let activeCount = 0;
        let callbackCount = 0;

        orders.forEach((o) => {
            if (o.paymentStatus === "paid") {
                paidCount += 1;
                paidRevenue += Number(o.pricing?.totalAmount || 0);
            } else if (o.paymentStatus === "pending") {
                pendingCount += 1;
            }
            if (o.status === "active") activeCount += 1;
            if (o.paymentMethod === "callback") callbackCount += 1;
        });

        return {
            total: orders.length,
            paidCount,
            pendingCount,
            activeCount,
            callbackCount,
            paidRevenue,
        };
    }, [orders]);

    const hasActiveFilters =
        Boolean(searchQuery.trim()) ||
        paymentFilter !== "ALL" ||
        statusFilter !== "ALL" ||
        planFilter !== "ALL";

    const resetFilters = () => {
        setSearchQuery("");
        setPaymentFilter("ALL");
        setStatusFilter("ALL");
        setPlanFilter("ALL");
    };

    const handleExportCSV = () => {
        if (filteredOrders.length === 0) return;
        const headers = [
            "Order Number",
            "Customer Name",
            "Mobile",
            "Email",
            "Clinic Name",
            "City",
            "Plan Name",
            "Plan ID",
            "Period (Months)",
            "Coupon",
            "Total Amount",
            "Payment Method",
            "Payment Status",
            "Order Status",
            "Start Date",
            "Expiry Date",
            "Created At",
        ];
        const escapeCell = (val) => {
            const str = String(val ?? "").replace(/"/g, '""');
            return `"${str}"`;
        };
        const rows = filteredOrders.map((o) =>
            [
                o.orderNumber,
                o.customerName,
                o.mobile,
                o.email || "",
                o.clinicName || "",
                o.city || "",
                o.planName,
                o.planId || "",
                o.periodMonths,
                o.pricing?.couponCode || "",
                o.pricing?.totalAmount || 0,
                o.paymentMethod || "",
                o.paymentStatus || "",
                o.status || "",
                formatDate(o.startDate),
                formatDate(o.endDate),
                formatDate(o.createdAt, true),
            ]
                .map(escapeCell)
                .join(",")
        );

        const csv = [headers.map(escapeCell).join(","), ...rows].join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `suite-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    return (
        <>
            <Header />
            <div className="min-h-screen bg-[#f6f7fb] px-4 pb-20 pt-28 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-7xl space-y-6">
                    {/* Top Hero Header */}
                    <div className="relative overflow-hidden rounded-3xl bg-[#241f4d] p-6 sm:p-8 text-white shadow-xl shadow-[#241f4d]/15">
                        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border border-white/10" />
                        <div className="pointer-events-none absolute -right-6 -top-6 h-36 w-36 rounded-full border border-white/10" />

                        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
                            <div>
                                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-white/90 ring-1 ring-white/15">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                    Timely Suite Subscriptions
                                </span>
                                <h1 className="mt-3 text-2xl sm:text-3xl font-black tracking-tight">
                                    Suite Bookings & Pricing Orders
                                </h1>
                                <p className="mt-1.5 max-w-2xl text-sm text-white/70">
                                    Monitor clinic plan subscriptions, verify Razorpay transactions, track expiry dates, and follow up on callback requests.
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-3 shrink-0">
                                <button
                                    type="button"
                                    onClick={handleExportCSV}
                                    disabled={filteredOrders.length === 0}
                                    className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/20 hover:bg-white/20 disabled:opacity-40 transition"
                                >
                                    <Download className="h-4 w-4" />
                                    Export CSV
                                </button>
                                <button
                                    type="button"
                                    onClick={() => fetchOrders(true)}
                                    disabled={refreshing || loading}
                                    className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#241f4d] shadow-sm hover:bg-gray-100 disabled:opacity-60 transition"
                                >
                                    <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
                                    Refresh
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* KPI Summary Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="rounded-2xl bg-white p-5 shadow-sm border border-gray-100 flex items-start justify-between">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                                    Total Orders
                                </p>
                                <p className="mt-2 text-3xl font-black text-[#241f4d] tabular-nums">
                                    {stats.total}
                                </p>
                                <p className="mt-1 text-xs text-gray-500">
                                    {stats.paidCount} paid · {stats.pendingCount} pending
                                </p>
                            </div>
                            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f3f0fa] text-[#241f4d]">
                                <Layers className="h-5 w-5" />
                            </div>
                        </div>

                        <div className="rounded-2xl bg-white p-5 shadow-sm border border-gray-100 flex items-start justify-between">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                                    Active Plans
                                </p>
                                <p className="mt-2 text-3xl font-black text-emerald-600 tabular-nums">
                                    {stats.activeCount}
                                </p>
                                <p className="mt-1 text-xs text-gray-500">
                                    Verified & live subscriptions
                                </p>
                            </div>
                            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                                <CheckCircle2 className="h-5 w-5" />
                            </div>
                        </div>

                        <div className="rounded-2xl bg-white p-5 shadow-sm border border-gray-100 flex items-start justify-between">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                                    Callback Requests
                                </p>
                                <p className="mt-2 text-3xl font-black text-amber-600 tabular-nums">
                                    {stats.callbackCount}
                                </p>
                                <p className="mt-1 text-xs text-gray-500">
                                    Invoice / sales follow-ups
                                </p>
                            </div>
                            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                                <PhoneCall className="h-5 w-5" />
                            </div>
                        </div>

                        <div className="rounded-2xl bg-white p-5 shadow-sm border border-gray-100 flex items-start justify-between">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                                    Paid Revenue
                                </p>
                                <p className="mt-2 text-3xl font-black text-[#241f4d] tabular-nums">
                                    {formatCurrency(stats.paidRevenue)}
                                </p>
                                <p className="mt-1 text-xs text-gray-500">
                                    Inclusive of 18% GST
                                </p>
                            </div>
                            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-[#3f55ff]">
                                <IndianRupee className="h-5 w-5" />
                            </div>
                        </div>
                    </div>

                    {/* Search & Filters Card */}
                    <div className="rounded-2xl bg-white p-4 sm:p-5 shadow-sm border border-gray-100">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
                            <div className="relative lg:col-span-5">
                                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search order #, planId, name, mobile, clinic..."
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 pl-10 pr-9 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:bg-white focus:border-[#3f55ff] focus:outline-none focus:ring-2 focus:ring-[#3f55ff]/15 transition"
                                />
                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchQuery("")}
                                        aria-label="Clear search"
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                                    >
                                        <X className="h-4 w-4" />
                                    </button>
                                )}
                            </div>

                            <div className="lg:col-span-2">
                                <select
                                    value={planFilter}
                                    onChange={(e) => setPlanFilter(e.target.value)}
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3 py-2.5 text-sm font-medium text-gray-700 focus:bg-white focus:border-[#3f55ff] focus:outline-none transition"
                                >
                                    <option value="ALL">All Plans</option>
                                    {uniquePlans.map((name) => (
                                        <option key={name} value={name}>
                                            {name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="lg:col-span-2">
                                <select
                                    value={paymentFilter}
                                    onChange={(e) => setPaymentFilter(e.target.value)}
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3 py-2.5 text-sm font-medium text-gray-700 focus:bg-white focus:border-[#3f55ff] focus:outline-none transition"
                                >
                                    <option value="ALL">All Payments</option>
                                    <option value="paid">Paid</option>
                                    <option value="pending">Pending</option>
                                    <option value="failed">Failed</option>
                                </select>
                            </div>

                            <div className="lg:col-span-3 flex items-center gap-2">
                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3 py-2.5 text-sm font-medium text-gray-700 focus:bg-white focus:border-[#3f55ff] focus:outline-none transition"
                                >
                                    <option value="ALL">All Statuses</option>
                                    <option value="active">Active</option>
                                    <option value="pending">Pending</option>
                                    <option value="cancelled">Cancelled</option>
                                    <option value="expired">Expired</option>
                                </select>

                                {hasActiveFilters && (
                                    <button
                                        type="button"
                                        onClick={resetFilters}
                                        title="Reset filters"
                                        className="shrink-0 inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white p-2.5 text-gray-500 hover:bg-gray-50 hover:text-[#241f4d] transition"
                                    >
                                        <RotateCcw className="h-4 w-4" />
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between text-xs text-gray-500 border-t border-gray-100 pt-3">
                            <span>
                                Showing <strong className="text-gray-900">{filteredOrders.length}</strong> of{" "}
                                <strong className="text-gray-900">{orders.length}</strong> orders
                            </span>
                            <span className="hidden sm:inline text-gray-400">
                                Click any row to inspect full order & pricing breakdown
                            </span>
                        </div>
                    </div>

                    {/* Error Banner */}
                    {error && (
                        <div className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                            <div className="flex items-center gap-2">
                                <AlertCircle className="h-4 w-4 shrink-0" />
                                <span>{error}</span>
                            </div>
                            <button
                                type="button"
                                onClick={() => fetchOrders(false)}
                                className="rounded-lg bg-white px-3 py-1 text-xs font-bold text-rose-700 border border-rose-200 hover:bg-rose-100"
                            >
                                Retry
                            </button>
                        </div>
                    )}

                    {/* Orders Table */}
                    <div className="rounded-2xl bg-white shadow-sm border border-gray-100 overflow-hidden">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-24 text-gray-500">
                                <Loader2 className="h-8 w-8 animate-spin text-[#241f4d] mb-3" />
                                <p className="text-sm font-semibold text-gray-700">Loading pricing orders...</p>
                                <p className="text-xs text-gray-400 mt-1">Fetching latest records from server</p>
                            </div>
                        ) : filteredOrders.length === 0 ? (
                            <div className="py-20 text-center px-4">
                                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                                    <Search className="h-5 w-5" />
                                </div>
                                <p className="text-base font-bold text-gray-900">No pricing orders found</p>
                                <p className="text-sm text-gray-500 mt-1 max-w-md mx-auto">
                                    {orders.length === 0
                                        ? "Orders placed from /pricing will appear here automatically."
                                        : "No records match your current search or filters."}
                                </p>
                                {hasActiveFilters && (
                                    <button
                                        type="button"
                                        onClick={resetFilters}
                                        className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#241f4d] px-4 py-2 text-xs font-bold text-white hover:bg-[#2f2a63] transition"
                                    >
                                        <RotateCcw className="h-3.5 w-3.5" />
                                        Reset Filters
                                    </button>
                                )}
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead className="bg-[#f8f7fc]">
                                        <tr className="border-b border-gray-200 text-[11px] font-bold uppercase tracking-wider text-[#241f4d]">
                                            <th className="py-3.5 px-5 text-left text-[#241f4d]">Order</th>
                                            <th className="py-3.5 px-4 text-left text-[#241f4d]">Customer &amp; Clinic</th>
                                            <th className="py-3.5 px-4 text-left text-[#241f4d]">Plan &amp; ID</th>
                                            <th className="py-3.5 px-4 text-left text-[#241f4d]">Amount</th>
                                            <th className="py-3.5 px-4 text-left text-[#241f4d]">Payment</th>
                                            <th className="py-3.5 px-4 text-left text-[#241f4d]">Status</th>
                                            <th className="py-3.5 px-4 text-left text-[#241f4d]">Expiry Date</th>
                                            <th className="py-3.5 px-5 text-right text-[#241f4d]">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 text-sm">
                                        {filteredOrders.map((order) => (
                                            <tr
                                                key={order._id || order.orderNumber}
                                                onClick={() => setSelectedOrder(order)}
                                                className="cursor-pointer hover:bg-[#f8f7fc] transition-colors"
                                            >
                                                {/* Order # & Created Date */}
                                                <td className="py-4 px-5 align-top">
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="font-mono text-xs font-bold text-[#241f4d] bg-[#f3f0fa] px-2 py-0.5 rounded-md">
                                                            {order.orderNumber}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={(e) => handleCopy(e, order.orderNumber)}
                                                            title="Copy order number"
                                                            className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-[#241f4d]"
                                                        >
                                                            {copiedText === order.orderNumber ? (
                                                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                                                            ) : (
                                                                <Copy className="h-3.5 w-3.5" />
                                                            )}
                                                        </button>
                                                    </div>
                                                    <div className="mt-1.5 flex items-center gap-2 text-[11px] text-gray-500">
                                                        <span className="uppercase font-semibold text-gray-600">
                                                            {order.paymentMethod || "razorpay"}
                                                        </span>
                                                        <span>·</span>
                                                        <span>{formatDate(order.createdAt)}</span>
                                                    </div>
                                                </td>

                                                {/* Customer & Clinic */}
                                                <td className="py-4 px-4 align-top">
                                                    <div className="flex items-start gap-2.5">
                                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#241f4d]/10 text-[11px] font-extrabold text-[#241f4d]">
                                                            {getInitials(order.customerName)}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="font-bold text-gray-900 truncate">
                                                                {order.customerName}
                                                            </p>
                                                            <p className="text-xs text-gray-600 flex items-center gap-1 mt-0.5">
                                                                <Phone className="h-3 w-3 text-gray-400 shrink-0" />
                                                                {order.mobile}
                                                            </p>
                                                            {order.clinicName && (
                                                                <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5 truncate">
                                                                    <Building2 className="h-3 w-3 text-gray-400 shrink-0" />
                                                                    <span className="truncate">
                                                                        {order.clinicName}
                                                                        {order.city ? ` · ${order.city}` : ""}
                                                                    </span>
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Plan & Plan ID */}
                                                <td className="py-4 px-4 align-top">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-bold text-gray-900">{order.planName}</span>
                                                        <span className="rounded-md bg-gray-100 px-1.5 py-0.5 text-[10px] font-bold text-gray-700">
                                                            {order.periodMonths} mo
                                                        </span>
                                                    </div>
                                                    {order.planId && (
                                                        <p className="mt-1 font-mono text-[11px] text-[#3f55ff]">
                                                            {order.planId}
                                                        </p>
                                                    )}
                                                    {order.pricing?.timelyCredits > 0 && (
                                                        <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-[#241f4d]">
                                                            <Sparkles className="h-2.5 w-2.5" />
                                                            {order.pricing.timelyCredits.toLocaleString("en-IN")} credits
                                                        </span>
                                                    )}
                                                </td>

                                                {/* Amount */}
                                                <td className="py-4 px-4 align-top">
                                                    <p className="font-extrabold text-gray-900 tabular-nums">
                                                        {formatCurrency(order.pricing?.totalAmount)}
                                                    </p>
                                                    <p className="text-[11px] text-gray-500 tabular-nums">
                                                        GST {formatCurrency(order.pricing?.gstAmount)}
                                                    </p>
                                                    {order.pricing?.couponCode && (
                                                        <span className="mt-1 inline-flex items-center gap-1 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                                                            <Tag className="h-2.5 w-2.5" />
                                                            {order.pricing.couponCode}
                                                        </span>
                                                    )}
                                                </td>

                                                {/* Payment */}
                                                <td className="py-4 px-4 align-top">
                                                    <StatusPill
                                                        value={order.paymentStatus}
                                                        stylesMap={PAYMENT_STYLES}
                                                    />
                                                    {order.razorpayPaymentId && (
                                                        <p className="mt-1 font-mono text-[10px] text-gray-400">
                                                            {order.razorpayPaymentId}
                                                        </p>
                                                    )}
                                                </td>

                                                {/* Order Status */}
                                                <td className="py-4 px-4 align-top">
                                                    <StatusPill
                                                        value={order.status}
                                                        stylesMap={ORDER_STATUS_STYLES}
                                                    />
                                                </td>

                                                {/* Expiry Date */}
                                                <td className="py-4 px-4 align-top whitespace-nowrap">
                                                    {order.endDate ? (
                                                        <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-800">
                                                            <Calendar className="h-3.5 w-3.5 text-[#3f55ff]" />
                                                            <span>{formatDate(order.endDate)}</span>
                                                        </div>
                                                    ) : (
                                                        <span className="text-xs text-gray-400">—</span>
                                                    )}
                                                </td>

                                                {/* Action */}
                                                <td className="py-4 px-5 align-top text-right">
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setSelectedOrder(order);
                                                        }}
                                                        className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-bold text-[#241f4d] shadow-2xs hover:bg-[#241f4d] hover:text-white hover:border-[#241f4d] transition"
                                                    >
                                                        <Eye className="h-3.5 w-3.5" />
                                                        View
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Order Details Modal */}
            {selectedOrder && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
                    onClick={() => setSelectedOrder(null)}
                >
                    <div
                        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white shadow-2xl border border-gray-100"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Dark Header Banner */}
                        <div className="bg-[#241f4d] px-6 py-5 text-white flex items-start justify-between gap-4">
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-mono text-xs font-bold bg-white/15 px-2.5 py-0.5 rounded-md">
                                        {selectedOrder.orderNumber}
                                    </span>
                                    {selectedOrder.planId && (
                                        <span className="font-mono text-[11px] bg-[#3f55ff]/30 text-white px-2 py-0.5 rounded-md border border-white/15">
                                            {selectedOrder.planId}
                                        </span>
                                    )}
                                </div>
                                <h2 className="text-xl font-black mt-2">
                                    {selectedOrder.planName} · {selectedOrder.periodMonths} month
                                    {selectedOrder.periodMonths > 1 ? "s" : ""}
                                </h2>
                                <p className="text-xs text-white/70 mt-0.5">
                                    Ordered on {formatDate(selectedOrder.createdAt, true)}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedOrder(null)}
                                className="rounded-full p-2 text-white/70 hover:bg-white/10 hover:text-white transition"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="p-6 space-y-5">
                            {/* Two Info Cards */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                <div className="rounded-2xl bg-[#f8f9fc] p-4 space-y-2 border border-gray-100">
                                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                                        Customer & Clinic
                                    </p>
                                    <p className="font-bold text-gray-900 text-base">
                                        {selectedOrder.customerName}
                                    </p>
                                    <p className="text-xs text-gray-600 flex items-center gap-2">
                                        <Phone className="h-3.5 w-3.5 text-gray-400" />
                                        {selectedOrder.mobile}
                                    </p>
                                    {selectedOrder.email && (
                                        <p className="text-xs text-gray-600 flex items-center gap-2">
                                            <Mail className="h-3.5 w-3.5 text-gray-400" />
                                            {selectedOrder.email}
                                        </p>
                                    )}
                                    {selectedOrder.clinicName && (
                                        <p className="text-xs text-gray-600 flex items-center gap-2">
                                            <Building2 className="h-3.5 w-3.5 text-gray-400" />
                                            {selectedOrder.clinicName}
                                        </p>
                                    )}
                                    {selectedOrder.city && (
                                        <p className="text-xs text-gray-600 flex items-center gap-2">
                                            <MapPin className="h-3.5 w-3.5 text-gray-400" />
                                            {selectedOrder.city}
                                        </p>
                                    )}
                                </div>

                                <div className="rounded-2xl bg-[#f8f9fc] p-4 space-y-2.5 border border-gray-100">
                                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                                        Subscription & Payment
                                    </p>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-gray-500">Order Status</span>
                                        <StatusPill
                                            value={selectedOrder.status}
                                            stylesMap={ORDER_STATUS_STYLES}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-gray-500">Payment Status</span>
                                        <StatusPill
                                            value={selectedOrder.paymentStatus}
                                            stylesMap={PAYMENT_STYLES}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-gray-500">Plan ID</span>
                                        <span className="font-mono font-semibold text-[#3f55ff]">
                                            {selectedOrder.planId || "—"}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-gray-500">Method</span>
                                        <span className="inline-flex items-center gap-1 font-semibold uppercase text-gray-800">
                                            <CreditCard className="h-3 w-3 text-gray-400" />
                                            {selectedOrder.paymentMethod}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-gray-500">Start Date</span>
                                        <span className="font-medium text-gray-800">
                                            {formatDate(selectedOrder.startDate)}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-gray-500">Expire Date</span>
                                        <span className="font-bold text-gray-900">
                                            {formatDate(selectedOrder.endDate)}
                                        </span>
                                    </div>
                                    {selectedOrder.razorpayOrderId && (
                                        <div className="pt-1 border-t border-gray-200/70 text-[11px] text-gray-500">
                                            RZP Order:{" "}
                                            <span className="font-mono text-gray-700">
                                                {selectedOrder.razorpayOrderId}
                                            </span>
                                        </div>
                                    )}
                                    {selectedOrder.razorpayPaymentId && (
                                        <div className="text-[11px] text-gray-500">
                                            RZP Payment:{" "}
                                            <span className="font-mono text-gray-700">
                                                {selectedOrder.razorpayPaymentId}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Pricing Breakdown */}
                            <div className="rounded-2xl border border-gray-100 p-4 space-y-2.5 text-sm">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                                    Pricing Breakdown
                                </p>
                                <div className="flex justify-between text-gray-500">
                                    <span>Original Price ({selectedOrder.periodMonths} mo)</span>
                                    <span className="line-through tabular-nums">
                                        {formatCurrency(selectedOrder.pricing?.oldBasePrice)}
                                    </span>
                                </div>
                                <div className="flex justify-between text-emerald-600 font-medium">
                                    <span>Plan Discount</span>
                                    <span className="tabular-nums">
                                        - {formatCurrency(selectedOrder.pricing?.planDiscount)}
                                    </span>
                                </div>
                                <div className="flex justify-between text-gray-700 font-medium">
                                    <span>Plan Price</span>
                                    <span className="tabular-nums">
                                        {formatCurrency(selectedOrder.pricing?.basePrice)}
                                    </span>
                                </div>
                                {selectedOrder.pricing?.couponCode && (
                                    <div className="flex justify-between text-emerald-600 font-semibold">
                                        <span>Coupon ({selectedOrder.pricing.couponCode})</span>
                                        <span className="tabular-nums">
                                            - {formatCurrency(selectedOrder.pricing?.couponDiscount)}
                                        </span>
                                    </div>
                                )}
                                <div className="flex justify-between text-gray-500">
                                    <span>GST (18%)</span>
                                    <span className="tabular-nums">
                                        {formatCurrency(selectedOrder.pricing?.gstAmount)}
                                    </span>
                                </div>

                                <div className="border-t border-dashed border-gray-200 pt-3 flex justify-between items-center">
                                    <span className="font-bold text-gray-900">Total Amount</span>
                                    <span className="text-xl font-black text-[#241f4d] tabular-nums">
                                        {formatCurrency(selectedOrder.pricing?.totalAmount)}
                                    </span>
                                </div>

                                <div className="rounded-xl bg-emerald-50 px-3 py-2 flex items-center justify-between text-xs text-emerald-800 font-semibold">
                                    <span>Total Savings</span>
                                    <span className="tabular-nums">
                                        {formatCurrency(selectedOrder.pricing?.totalSaved)}
                                    </span>
                                </div>

                                {selectedOrder.pricing?.timelyCredits > 0 && (
                                    <div className="rounded-xl bg-indigo-50 px-3 py-2 flex items-center justify-between text-xs text-[#241f4d] font-semibold">
                                        <span>Bonus Timely Credits</span>
                                        <span>
                                            {selectedOrder.pricing.timelyCredits.toLocaleString("en-IN")} credits
                                        </span>
                                    </div>
                                )}
                            </div>

                            {selectedOrder.notes && (
                                <div className="rounded-xl bg-amber-50/80 border border-amber-100 p-3 text-xs text-amber-900">
                                    <span className="font-bold">Notes: </span>
                                    {selectedOrder.notes}
                                </div>
                            )}

                            {/* Modal Footer */}
                            <div className="flex items-center justify-end gap-3 pt-1">
                                <button
                                    type="button"
                                    onClick={(e) => handleCopy(e, selectedOrder.orderNumber)}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50 transition"
                                >
                                    {copiedText === selectedOrder.orderNumber ? (
                                        <>
                                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                                            Copied
                                        </>
                                    ) : (
                                        <>
                                            <Copy className="h-3.5 w-3.5" />
                                            Copy Order #
                                        </>
                                    )}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setSelectedOrder(null)}
                                    className="rounded-xl bg-[#241f4d] px-5 py-2 text-xs font-bold text-white hover:bg-[#2f2a63] transition"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <Footer />
        </>
    );
}

export default SuiteBookings;
