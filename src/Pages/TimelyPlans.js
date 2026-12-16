// TimelyPlans.js
import React, { useState, useEffect, useMemo, useRef } from "react";
import axios from "axios";
import {
  FaSearch, FaFilter, FaTimes, FaCheckCircle, FaClock, FaTimesCircle,
  FaDownload, FaCrown, FaSyncAlt, FaPlus, FaEdit, FaTrashAlt, FaEye,
  FaExclamationTriangle, FaBoxOpen, FaToggleOn, FaToggleOff,
  FaLayerGroup, FaRupeeSign, FaCalendarAlt, FaList,
  FaMinusCircle, FaPlusCircle, FaSave, FaCheck, FaChevronDown,
  FaChevronLeft, FaChevronRight
} from "react-icons/fa";
import { FiRefreshCw } from "react-icons/fi";
import { API_BASE_URL } from "../config";
import "./EmployeeDashboard.css";
import "./EmployeeLeaves.css";

const STATUS_OPTIONS = [
  { value: "All", label: "All Status" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

const VALIDITY_UNIT_OPTIONS = [
  { value: "days", label: "Days" },
  { value: "months", label: "Months" },
  { value: "years", label: "Years" },
];

const STATUS_EDIT_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

const ITEMS_PER_PAGE_OPTIONS = [5, 10, 20, 50];

const formatDate = (dateStr) => {
  if (!dateStr) return "N/A";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "N/A";
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  } catch { return "N/A"; }
};

const formatDateTime = (dateStr) => {
  if (!dateStr) return "N/A";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "N/A";
    return d.toLocaleString("en-IN", {
      day: "2-digit", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit", hour12: true
    });
  } catch { return "N/A"; }
};

const getStatusColors = (status) => {
  const s = (status || "").toLowerCase();
  if (s === "active") return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (s === "inactive") return "bg-gray-100 text-gray-600 border-gray-300";
  return "bg-gray-50 text-gray-600 border-gray-200";
};

const EMPTY_PLAN = {
  planName: "",
  description: "",
  products: [],
  price: "",
  discount: "",
  validity: "",
  validityUnit: "months",
  status: "active",
};

const TimelyPlans = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Dropdown Navigation State
  const [showNavDropdown, setShowNavDropdown] = useState(false);
  const navDropdownRef = useRef(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // View Modal
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewingPlan, setViewingPlan] = useState(null);

  // Add/Edit Modal
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [formData, setFormData] = useState({ ...EMPTY_PLAN });
  const [saving, setSaving] = useState(false);

  // Delete Modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingPlan, setDeletingPlan] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Toggle loading
  const [togglingId, setTogglingId] = useState(null);

  // Toast
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchPlans();
  }, []);

  // Click outside for dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (navDropdownRef.current && !navDropdownRef.current.contains(event.target)) {
        setShowNavDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchPlans = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`${API_BASE_URL}/timely-plans/getalltimelyplans`);
      if (res.data?.success) {
        setPlans(res.data.data || []);
      } else if (Array.isArray(res.data)) {
        setPlans(res.data);
      } else {
        setPlans([]);
      }
    } catch (err) {
      console.error("Error fetching plans:", err);
      setError(err.response?.data?.message || "Failed to load plans");
      setPlans([]);
    } finally {
      setLoading(false);
    }
  };

  // ─── FILTERS ───
  const filteredPlans = useMemo(() => {
    return plans.filter((p) => {
      if (statusFilter !== "All" && (p.status || "").toLowerCase() !== statusFilter.toLowerCase()) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const m =
          (p.planName || "").toLowerCase().includes(q) ||
          (p.description || "").toLowerCase().includes(q) ||
          (p.products || []).some((prod) => (prod.productName || "").toLowerCase().includes(q));
        if (!m) return false;
      }
      return true;
    });
  }, [plans, statusFilter, searchQuery]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, itemsPerPage]);

  // ─── PAGINATION LOGIC ───
  const totalPages = Math.ceil(filteredPlans.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentPlans = filteredPlans.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const getPageNumbers = () => {
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
        pages.push(i);
      } else if (i === currentPage - 2 || i === currentPage + 2) {
        pages.push("...");
      }
    }
    // Remove duplicate "..." if any
    return pages.filter((item, index) => pages.indexOf(item) === index);
  };

  // ─── STATS ───
  const stats = useMemo(() => {
    const total = plans.length;
    const active = plans.filter((p) => (p.status || "").toLowerCase() === "active").length;
    const inactive = total - active;
    const totalProducts = plans.reduce((s, p) => s + (Array.isArray(p.products) ? p.products.length : 0), 0);
    return { total, active, inactive, totalProducts };
  }, [plans]);

  const hasActiveFilters = searchQuery !== "" || statusFilter !== "All";

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
  };

  // ─── VIEW MODAL ───
  const openViewModal = (plan) => {
    setViewingPlan(plan);
    setShowViewModal(true);
  };

  // ─── ADD / EDIT MODAL ───
  const openAddModal = () => {
    setEditingPlan(null);
    setFormData({ ...EMPTY_PLAN });
    setShowFormModal(true);
  };

  const openEditModal = (plan) => {
    setEditingPlan(plan);
    setFormData({
      planName: plan.planName || "",
      description: plan.description || "",
      products: Array.isArray(plan.products)
        ? plan.products.map((p) => ({
            productName: p.productName || "",
            features: Array.isArray(p.features) ? [...p.features] : [],
          }))
        : [],
      price: plan.price ?? "",
      discount: plan.discount ?? "",
      validity: plan.validity ?? "",
      validityUnit: plan.validityUnit || "months",
      status: plan.status || "active",
    });
    setShowFormModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ─── Product row handlers ───
  const handleAddProduct = () => {
    setFormData((prev) => ({
      ...prev,
      products: [...prev.products, { productName: "", features: [""] }],
    }));
  };

  const handleRemoveProduct = (pIdx) => {
    setFormData((prev) => ({
      ...prev,
      products: prev.products.filter((_, i) => i !== pIdx),
    }));
  };

  const handleProductNameChange = (pIdx, value) => {
    setFormData((prev) => ({
      ...prev,
      products: prev.products.map((p, i) => (i === pIdx ? { ...p, productName: value } : p)),
    }));
  };

  const handleAddFeature = (pIdx) => {
    setFormData((prev) => ({
      ...prev,
      products: prev.products.map((p, i) =>
        i === pIdx ? { ...p, features: [...p.features, ""] } : p
      ),
    }));
  };

  const handleRemoveFeature = (pIdx, fIdx) => {
    setFormData((prev) => ({
      ...prev,
      products: prev.products.map((p, i) =>
        i === pIdx ? { ...p, features: p.features.filter((_, j) => j !== fIdx) } : p
      ),
    }));
  };

  const handleFeatureChange = (pIdx, fIdx, value) => {
    setFormData((prev) => ({
      ...prev,
      products: prev.products.map((p, i) =>
        i === pIdx
          ? { ...p, features: p.features.map((f, j) => (j === fIdx ? value : f)) }
          : p
      ),
    }));
  };

  const handleSavePlan = async (e) => {
    e.preventDefault();

    if (!formData.planName.trim()) { showToast("Plan name is required", "error"); return; }
    if (formData.price === "" || isNaN(Number(formData.price))) { showToast("Valid price is required", "error"); return; }
    if (formData.validity === "" || isNaN(Number(formData.validity))) { showToast("Valid validity is required", "error"); return; }

    const sanitizedProducts = formData.products
      .filter((p) => p.productName && p.productName.trim())
      .map((p) => ({
        productName: p.productName.trim(),
        features: (p.features || []).filter((f) => f && f.trim()).map((f) => f.trim()),
      }));

    const payload = {
      planName: formData.planName.trim(),
      description: (formData.description || "").trim(),
      products: sanitizedProducts,
      price: Number(formData.price),
      discount: Number(formData.discount) || 0,
      validity: Number(formData.validity),
      validityUnit: formData.validityUnit || "months",
      status: formData.status || "active",
    };

    setSaving(true);
    try {
      let res;
      if (editingPlan) {
        res = await axios.put(`${API_BASE_URL}/timely-plans/updatetimelyplan/${editingPlan._id}`, payload);
      } else {
        res = await axios.post(`${API_BASE_URL}/timely-plans/addtimelyplan`, payload);
      }

      if (res?.data?.success) {
        showToast(
          editingPlan
            ? `✅ Plan "${payload.planName}" updated successfully!`
            : `✅ Plan "${payload.planName}" created successfully!`,
          "success"
        );
        setShowFormModal(false);
        setEditingPlan(null);
        setFormData({ ...EMPTY_PLAN });
        await fetchPlans();
      } else {
        showToast(res.data?.message || "Failed to save plan", "error");
      }
    } catch (err) {
      console.error("Save plan error:", err);
      showToast(err.response?.data?.message || "Failed to save plan", "error");
    } finally {
      setSaving(false);
    }
  };

  // ─── DELETE ───
  const openDeleteModal = (plan) => {
    setDeletingPlan(plan);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingPlan) return;
    setDeleting(true);
    try {
      const res = await axios.delete(`${API_BASE_URL}/timely-plans/deletetimelyplan/${deletingPlan._id}`);
      if (res?.data?.success || res?.status === 200) {
        showToast(`✅ Plan "${deletingPlan.planName}" deleted successfully!`, "success");
        setShowDeleteModal(false);
        setDeletingPlan(null);
        await fetchPlans();
      } else {
        showToast(res.data?.message || "Failed to delete plan", "error");
      }
    } catch (err) {
      console.error("Delete plan error:", err);
      showToast(err.response?.data?.message || "Failed to delete plan", "error");
    } finally {
      setDeleting(false);
    }
  };

  // ─── TOGGLE STATUS ───
  const handleToggleStatus = async (plan) => {
    if (!plan) return;
    setTogglingId(plan._id);
    try {
      const res = await axios.put(`${API_BASE_URL}/timely-plans/toggle-status/${plan._id}`);
      if (res?.data?.success) {
        const newStatus = res.data?.data?.status || (plan.status === "active" ? "inactive" : "active");
        showToast(`✅ Plan marked as ${newStatus}!`, "success");
        await fetchPlans();
      } else {
        showToast(res.data?.message || "Failed to toggle status", "error");
      }
    } catch (err) {
      console.error("Toggle status error:", err);
      showToast(err.response?.data?.message || "Failed to toggle status", "error");
    } finally {
      setTogglingId(null);
    }
  };

  // ─── CSV ───
  const downloadCSV = () => {
    if (!filteredPlans.length) return;
    const headers = [
      "#", "Plan Name", "Description", "Price", "Discount", "Validity",
      "Validity Unit", "Products Count", "Products", "Status", "Created At"
    ];
    const rows = filteredPlans.map((p, i) => [
      i + 1,
      `"${(p.planName || "").replace(/"/g, '""')}"`,
      `"${(p.description || "").replace(/"/g, '""')}"`,
      p.price || 0,
      p.discount || 0,
      p.validity || 0,
      `"${p.validityUnit || ""}"`,
      (p.products || []).length,
      `"${(p.products || []).map((pr) => pr.productName).join("; ")}"`,
      `"${p.status || ""}"`,
      `"${formatDate(p.createdAt)}"`,
    ].join(","));

    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `TimelyPlans_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredPlans.length} plans to CSV!`, "success");
  };

  const fmt = (n) => `₹${Math.round(Number(n) || 0).toLocaleString("en-IN")}`;

  return (
    <div className="emp-dash min-h-screen bg-[#f8fafc]">
      <main className="p-3 sm:p-5 lg:p-7 max-w-7xl mx-auto">

        {/* Toast */}
        {toast && (
          <div className={`fixed top-5 right-5 z-[99999] flex items-center gap-3 px-5 py-3 rounded-xl shadow-xl text-white animate-fade-in text-sm font-semibold ${
            toast.type === "error" ? "bg-red-600" : toast.type === "info" ? "bg-cyan-600" : "bg-emerald-600"
          }`}>
            {toast.type === "error" ? <FaTimesCircle className="w-5 h-5" /> : <FaCheckCircle className="w-5 h-5" />}
            <span>{toast.message}</span>
          </div>
        )}

        {/* ═══ DESKTOP HEADER ═══ */}
        <div className="hidden lg:flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-extrabold text-gray-800 tracking-tight flex items-center gap-2">
              <FaCrown className="text-indigo-600" /> Timely <span className="text-indigo-600">Plans</span>
            </h1>

            {/* NAVIGATION DROPDOWN */}
            <div className="relative" ref={navDropdownRef}>
              <button
                onClick={() => setShowNavDropdown(!showNavDropdown)}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 text-sm font-semibold rounded-lg hover:bg-gray-50 transition-all shadow-sm"
              >
                <FaList className="text-gray-400" />
                Quick Nav
                <FaChevronDown className={`transition-transform duration-200 ${showNavDropdown ? 'rotate-180' : ''}`} />
              </button>

              {showNavDropdown && (
                <div className="absolute top-full left-0 mt-2 w-56 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden animate-fade-in">
                  <div className="p-2">
                    <button onClick={() => { setStatusFilter("All"); setShowNavDropdown(false); }} className="w-full text-left px-3 py-2 text-sm font-medium text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 rounded-lg transition-colors flex items-center gap-2">
                       <FaList className="text-gray-400" /> All Plans
                    </button>
                    <button onClick={() => { setStatusFilter("active"); setShowNavDropdown(false); }} className="w-full text-left px-3 py-2 text-sm font-medium text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 rounded-lg transition-colors flex items-center gap-2">
                       <FaCheckCircle className="text-emerald-500" /> Active Plans
                    </button>
                    <button onClick={() => { setStatusFilter("inactive"); setShowNavDropdown(false); }} className="w-full text-left px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-gray-800 rounded-lg transition-colors flex items-center gap-2">
                       <FaTimesCircle className="text-gray-400" /> Inactive Plans
                    </button>
                    <div className="h-px bg-gray-100 my-1"></div>
                    <button onClick={() => { openAddModal(); setShowNavDropdown(false); }} className="w-full text-left px-3 py-2 text-sm font-bold text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors flex items-center gap-2">
                       <FaPlusCircle /> Create New Plan
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={openAddModal}
              className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-md hover:shadow-lg transition-all">
              <FaPlus className="w-3.5 h-3.5" /> Add Plan
            </button>
          </div>
        </div>

        {/* ═══ FILTER BAR DESKTOP ═══ */}
        <div className="hidden lg:flex items-center gap-3 flex-wrap mb-6 bg-white p-3 rounded-xl border border-gray-200 shadow-sm">
          <div className="relative flex-1 min-w-[200px]">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
            <input
              type="text"
              placeholder="Search by plan name, description, or product..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 bg-gray-50 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>

          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 px-3 py-1.5 text-sm border border-gray-300 bg-white text-gray-700 font-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20">
            {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>

          <div className="h-6 w-px bg-gray-300 mx-1"></div>

          <button onClick={fetchPlans}
            className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 shadow-sm transition-all"
            title="Refresh Data">
            <FaSyncAlt className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>

          <button onClick={downloadCSV} disabled={!filteredPlans.length}
            className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 shadow-sm transition-all disabled:opacity-50">
            <FaDownload className="w-3.5 h-3.5" /> Export CSV
          </button>

          {hasActiveFilters && (
            <button onClick={clearFilters}
              className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 shadow-sm transition-all">
              <FaTimes className="w-3.5 h-3.5" /> Clear Filters
            </button>
          )}
        </div>

        {/* ═══ MOBILE HEADER ═══ */}
        <div className="lg:hidden flex items-center justify-between gap-2 flex-wrap mb-4">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-gray-800 flex items-center gap-1.5">
              <FaCrown className="text-indigo-600" /> Timely <span className="text-indigo-600">Plans</span>
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-gray-700 bg-white border border-gray-300 rounded-lg shadow-sm">
              <FaFilter className="w-3 h-3" /> Filters
            </button>
            <button onClick={openAddModal}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-indigo-600 rounded-lg shadow-sm">
              <FaPlus className="w-3 h-3" /> Add
            </button>
          </div>
        </div>

        {/* ═══ MOBILE FILTERS ═══ */}
        <div className="lg:hidden">
          {showMobileFilters && (
            <div className="mb-4 p-4 bg-white rounded-xl border border-gray-200 shadow-sm space-y-3 animate-fade-in">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Search</label>
                <div className="relative">
                  <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                  <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search plans..."
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-300 rounded-lg bg-gray-50 focus:bg-white transition-colors" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Status</label>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg bg-gray-50 font-medium">
                  {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <div className="pt-2 border-t border-gray-100 flex gap-2">
                <button onClick={downloadCSV} disabled={!filteredPlans.length}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-bold text-white bg-emerald-600 rounded-lg disabled:opacity-50">
                  <FaDownload className="w-3.5 h-3.5" /> Export
                </button>
                {hasActiveFilters && (
                  <button onClick={clearFilters}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-bold text-gray-700 bg-gray-100 rounded-lg">
                    <FaTimes className="w-3.5 h-3.5" /> Clear
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ═══ STATS CARDS ═══ */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
          <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-all group">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Plans</span>
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <FaCrown className="text-sm" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-gray-800">{stats.total}</div>
            <div className="text-[11px] text-gray-400 font-medium mt-1">All plans across system</div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-all group">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Active</span>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <FaCheckCircle className="text-sm" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-emerald-600">{stats.active}</div>
            <div className="text-[11px] text-gray-400 font-medium mt-1">Currently active plans</div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-all group">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Inactive</span>
              <div className="w-9 h-9 rounded-xl bg-gray-100 text-gray-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                <FaTimesCircle className="text-sm" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-gray-600">{stats.inactive}</div>
            <div className="text-[11px] text-gray-400 font-medium mt-1">Disabled or paused</div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-all group">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Products</span>
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <FaLayerGroup className="text-sm" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-blue-600">{stats.totalProducts}</div>
            <div className="text-[11px] text-gray-400 font-medium mt-1">Total across all plans</div>
          </div>
        </div>

        {/* ═══ MAIN CONTENT ═══ */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="py-20 text-center flex flex-col items-center justify-center">
              <FaSyncAlt className="w-8 h-8 text-indigo-600 animate-spin mb-3" />
              <p className="text-sm font-semibold text-gray-500">Loading plans data...</p>
            </div>
          ) : error ? (
            <div className="py-16 text-center">
              <FaTimesCircle className="w-12 h-12 text-red-300 mx-auto mb-3" />
              <p className="text-sm font-bold text-red-500">{error}</p>
              <button onClick={fetchPlans} className="mt-4 px-5 py-2 text-xs font-bold text-white bg-red-600 rounded-lg inline-flex items-center gap-2">
                <FaSyncAlt /> Retry
              </button>
            </div>
          ) : filteredPlans.length === 0 ? (
            <div className="py-20 text-center flex flex-col items-center justify-center">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                <FaBoxOpen className="w-8 h-8 text-gray-300" />
              </div>
              <h3 className="text-lg font-bold text-gray-700">No Plans Found</h3>
              <p className="text-sm text-gray-500 mt-1 mb-5 max-w-sm mx-auto">
                {plans.length === 0 
                  ? "Get started by creating your first subscription plan for clients." 
                  : "Try adjusting your search filters to find what you're looking for."}
              </p>
              {hasActiveFilters ? (
                <button onClick={clearFilters} className="px-5 py-2.5 text-sm font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
                  Clear Filters
                </button>
              ) : (
                <button onClick={openAddModal} className="px-5 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm inline-flex items-center gap-2">
                  <FaPlus /> Create First Plan
                </button>
              )}
            </div>
          ) : (
            <>
              {/* ═══ DESKTOP TABLE ═══ */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-[#f8fafc] border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider text-center w-12">#</th>
                      <th className="px-4 py-3 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">Plan Details</th>
                      <th className="px-4 py-3 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">Description</th>
                      <th className="px-4 py-3 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider text-center">Products</th>
                      <th className="px-4 py-3 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider text-center">Pricing</th>
                      <th className="px-4 py-3 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider text-center">Validity</th>
                      <th className="px-4 py-3 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider text-center">Status</th>
                      <th className="px-4 py-3 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider text-center">Created</th>
                      <th className="px-4 py-3 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {/* 🔥 MAPPING OVER PAGINATED DATA (currentPlans) 🔥 */}
                    {currentPlans.map((p, idx) => (
                      <tr key={p._id || idx} className="hover:bg-indigo-50/30 transition-colors group">
                        <td className="px-4 py-3 text-center text-gray-400 font-semibold text-xs">
                          {indexOfFirstItem + idx + 1}
                        </td>

                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                              <FaCrown className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="font-bold text-gray-800 text-sm truncate max-w-[200px]">
                                {p.planName || "N/A"}
                              </div>
                              <div className="text-[10px] text-gray-400 font-medium mt-0.5">
                                ID: {String(p._id || "").slice(-8)}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3">
                          <div className="text-xs text-gray-600 max-w-[250px] line-clamp-2 leading-relaxed">
                            {p.description || "—"}
                          </div>
                        </td>

                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          <span className="inline-flex items-center justify-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100">
                            <FaLayerGroup className="w-3 h-3" />
                            {(p.products || []).length}
                          </span>
                        </td>

                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          <div className="text-sm font-extrabold text-emerald-700">{fmt(p.price)}</div>
                          {Number(p.discount) > 0 && (
                            <div className="text-[10px] text-red-500 font-bold mt-0.5 bg-red-50 inline-block px-1.5 rounded">
                              -{fmt(p.discount)} off
                            </div>
                          )}
                        </td>

                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700 bg-gray-50 px-2.5 py-1 rounded-lg border border-gray-200">
                            <FaCalendarAlt className="w-3 h-3 text-gray-400" />
                            {p.validity} {p.validityUnit || ""}
                          </div>
                        </td>

                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1.5 text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wide border ${getStatusColors(p.status)}`}>
                            {p.status === 'active' ? <FaCheckCircle size={10}/> : <FaTimesCircle size={10}/>}
                            {p.status || "N/A"}
                          </span>
                        </td>

                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          <div className="text-xs font-semibold text-gray-600">
                            {formatDate(p.createdAt)}
                          </div>
                        </td>

                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5 opacity-100 lg:opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => openViewModal(p)} className="p-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-600 transition-colors" title="View Plan">
                              <FaEye size={14} />
                            </button>
                            <button onClick={() => handleToggleStatus(p)} disabled={togglingId === p._id} className={`p-1.5 rounded-lg transition-colors disabled:opacity-50 ${(p.status || "").toLowerCase() === "active" ? "bg-emerald-50 hover:bg-emerald-100 text-emerald-600" : "bg-gray-100 hover:bg-gray-200 text-gray-500"}`} title="Toggle Status">
                              {togglingId === p._id ? <FiRefreshCw size={14} className="animate-spin" /> : (p.status || "").toLowerCase() === "active" ? <FaToggleOn size={16} /> : <FaToggleOff size={16} />}
                            </button>
                            <button onClick={() => openEditModal(p)} className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 transition-colors" title="Edit Plan">
                              <FaEdit size={14} />
                            </button>
                            <button onClick={() => openDeleteModal(p)} className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors" title="Delete Plan">
                              <FaTrashAlt size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* ═══ MOBILE CARD VIEW ═══ */}
              <div className="lg:hidden divide-y divide-gray-100">
                {/* 🔥 MAPPING OVER PAGINATED DATA (currentPlans) 🔥 */}
                {currentPlans.map((p) => (
                  <div key={p._id} className="p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
                          <FaCrown className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-bold text-gray-900 text-sm truncate">{p.planName || "N/A"}</h4>
                          <span className="text-[10px] text-gray-400 font-medium block">ID: {String(p._id || "").slice(-8)}</span>
                        </div>
                      </div>
                      <span className={`inline-flex items-center gap-1 text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wide border flex-shrink-0 ${getStatusColors(p.status)}`}>
                        {p.status || "N/A"}
                      </span>
                    </div>

                    <div className="text-[11px] text-gray-600 mb-3 line-clamp-2 bg-gray-50 p-2 rounded-lg border border-gray-100">
                      {p.description || "No description provided."}
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] mb-4 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                      <div><span className="text-gray-400 font-medium block text-[9px] uppercase tracking-wider mb-0.5">Price</span><span className="font-bold text-emerald-700 text-sm">{fmt(p.price)}</span></div>
                      <div><span className="text-gray-400 font-medium block text-[9px] uppercase tracking-wider mb-0.5">Discount</span><span className="font-bold text-red-500">{fmt(p.discount)}</span></div>
                      <div><span className="text-gray-400 font-medium block text-[9px] uppercase tracking-wider mb-0.5">Validity</span><span className="font-bold text-gray-800">{p.validity} {p.validityUnit || ""}</span></div>
                      <div><span className="text-gray-400 font-medium block text-[9px] uppercase tracking-wider mb-0.5">Products</span><span className="font-bold text-indigo-700">{(p.products || []).length}</span></div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-gray-100">
                      <button onClick={() => handleToggleStatus(p)} disabled={togglingId === p._id}
                        className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1.5 rounded-lg border uppercase tracking-wider ${
                          (p.status || "").toLowerCase() === "active"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-gray-100 text-gray-600 border-gray-300"
                        } disabled:opacity-50`}>
                        {togglingId === p._id ? <FiRefreshCw className="w-3 h-3 animate-spin" /> : (p.status || "").toLowerCase() === "active" ? <FaToggleOn className="w-3.5 h-3.5" /> : <FaToggleOff className="w-3.5 h-3.5" />}
                        {p.status || "N/A"}
                      </button>
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => openViewModal(p)} className="p-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-600 transition-colors"><FaEye size={14} /></button>
                        <button onClick={() => openEditModal(p)} className="p-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 transition-colors"><FaEdit size={14} /></button>
                        <button onClick={() => openDeleteModal(p)} className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors"><FaTrashAlt size={14} /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* ═══ PAGINATION FOOTER ═══ */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-5 py-4 border-t border-gray-100 bg-gray-50/50">
                {/* Left: Showing X to Y of Z & Items Per Page */}
                <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 font-medium">
                  <div className="flex items-center gap-2">
                    <span>Show</span>
                    <select
                      value={itemsPerPage}
                      onChange={(e) => setItemsPerPage(Number(e.target.value))}
                      className="border border-gray-300 rounded-md px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      {ITEMS_PER_PAGE_OPTIONS.map(val => (
                        <option key={val} value={val}>{val}</option>
                      ))}
                    </select>
                    <span>entries</span>
                  </div>
                  <span>
                    Showing <span className="text-gray-900 font-bold">{filteredPlans.length > 0 ? indexOfFirstItem + 1 : 0}</span> to{" "}
                    <span className="text-gray-900 font-bold">{Math.min(indexOfLastItem, filteredPlans.length)}</span> of{" "}
                    <span className="text-gray-900 font-bold">{filteredPlans.length}</span> plans
                  </span>
                </div>

                {/* Right: Page Numbers */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="p-1.5 rounded-lg border border-gray-300 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <FaChevronLeft size={10} />
                  </button>

                  {getPageNumbers().map((page, index) => (
                    page === "..." ? (
                      <span key={`ellipsis-${index}`} className="px-2 text-gray-400 text-xs">...</span>
                    ) : (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`w-7 h-7 flex items-center justify-center rounded-lg text-xs font-bold transition-colors ${
                          currentPage === page
                            ? "bg-indigo-600 text-white border border-indigo-600 shadow-sm"
                            : "bg-white text-gray-600 border border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        {page}
                      </button>
                    )
                  ))}

                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages || totalPages === 0}
                    className="p-1.5 rounded-lg border border-gray-300 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <FaChevronRight size={10} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      {/* ═══ VIEW PLAN DETAILS MODAL ═══ */}
      {showViewModal && viewingPlan && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[110] flex items-center justify-center p-2 sm:p-4 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-3xl shadow-2xl border border-gray-200 max-h-[95vh] overflow-y-auto">
            {/* Header */}
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center shadow-md">
                  <FaCrown size={20} />
                </div>
                <div>
                  <h3 className="font-extrabold text-gray-900 text-lg">{viewingPlan.planName}</h3>
                  <p className="text-xs text-gray-500 font-medium">Plan ID: {String(viewingPlan._id || "").slice(-8)}</p>
                </div>
              </div>
              <button onClick={() => { setShowViewModal(false); setViewingPlan(null); }} className="text-gray-400 hover:text-gray-700 p-2 rounded-lg hover:bg-gray-100 transition-colors">
                <FaTimes size={18} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Status Row */}
              <div className="flex flex-wrap gap-2">
                <span className={`inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1.5 rounded-lg uppercase tracking-wide border ${getStatusColors(viewingPlan.status)}`}>
                  Status: {viewingPlan.status || "N/A"}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <FaRupeeSign className="w-3 h-3" /> {fmt(viewingPlan.price)}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg uppercase bg-indigo-50 text-indigo-700 border border-indigo-200">
                  <FaLayerGroup className="w-3 h-3" /> {(viewingPlan.products || []).length} Products
                </span>
              </div>

              {/* Basic Info */}
              <div>
                <h4 className="text-xs font-extrabold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <FaCrown className="text-indigo-600" /> Plan Information
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 rounded-xl p-4 border border-gray-200">
                  <PlanInfoRow icon={<FaCrown />} label="Plan Name" value={viewingPlan.planName} />
                  <PlanInfoRow icon={<FaCalendarAlt />} label="Created At" value={formatDateTime(viewingPlan.createdAt)} />
                  <PlanInfoRow icon={<FaCalendarAlt />} label="Updated At" value={formatDateTime(viewingPlan.updatedAt)} />
                  <PlanInfoRow icon={<FaIdCardIcon />} label="Plan ID" value={String(viewingPlan._id || "")} full />
                  <PlanInfoRow icon={<FaList />} label="Description" value={viewingPlan.description || "—"} full />
                </div>
              </div>

              {/* Pricing & Validity */}
              <div>
                <h4 className="text-xs font-extrabold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <FaRupeeSign className="text-emerald-600" /> Pricing & Validity
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-center shadow-sm">
                    <div className="text-[10px] font-bold text-emerald-700 uppercase tracking-wide mb-1">Price</div>
                    <div className="text-lg font-extrabold text-emerald-800">{fmt(viewingPlan.price)}</div>
                  </div>
                  <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-center shadow-sm">
                    <div className="text-[10px] font-bold text-red-700 uppercase tracking-wide mb-1">Discount</div>
                    <div className="text-lg font-extrabold text-red-700">{fmt(viewingPlan.discount)}</div>
                  </div>
                  <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3 text-center shadow-sm">
                    <div className="text-[10px] font-bold text-indigo-700 uppercase tracking-wide mb-1">Validity</div>
                    <div className="text-lg font-extrabold text-indigo-800">{viewingPlan.validity} {viewingPlan.validityUnit || ""}</div>
                  </div>
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-center shadow-sm">
                    <div className="text-[10px] font-bold text-blue-700 uppercase tracking-wide mb-1">Final Price</div>
                    <div className="text-lg font-extrabold text-blue-800">
                      {fmt(Math.max(0, (Number(viewingPlan.price) || 0) - (Number(viewingPlan.discount) || 0)))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Products & Features */}
              <div>
                <h4 className="text-xs font-extrabold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <FaLayerGroup className="text-indigo-600" /> Products & Features ({viewingPlan.products?.length || 0})
                </h4>

                {!viewingPlan.products || viewingPlan.products.length === 0 ? (
                  <div className="text-center py-8 text-sm text-gray-400 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                    No products in this plan
                  </div>
                ) : (
                  <div className="space-y-4">
                    {viewingPlan.products.map((prod, pIdx) => (
                      <div key={prod._id || pIdx} className="p-4 bg-white border border-indigo-100 rounded-xl shadow-sm">
                        <div className="flex items-center gap-3 mb-3 pb-3 border-b border-gray-100">
                          <span className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-extrabold flex-shrink-0">
                            {pIdx + 1}
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="font-bold text-gray-900 text-sm">{prod.productName || "Unnamed Product"}</div>
                            <div className="text-[11px] text-indigo-600 font-semibold mt-0.5">{(prod.features || []).length} features included</div>
                          </div>
                          <FaLayerGroup className="text-indigo-400 flex-shrink-0" />
                        </div>

                        {Array.isArray(prod.features) && prod.features.length > 0 && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pl-11">
                            {prod.features.map((feat, fIdx) => (
                              <div key={fIdx} className="flex items-start gap-2 text-xs text-gray-600">
                                <FaCheck className="text-emerald-500 mt-0.5 flex-shrink-0 w-3 h-3" />
                                <span className="leading-snug">{feat}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex justify-between gap-3 flex-wrap z-10 rounded-b-2xl">
              <button onClick={() => { setShowViewModal(false); openEditModal(viewingPlan); }} className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-sm flex items-center gap-2 transition-colors">
                <FaEdit size={14} /> Edit Plan
              </button>
              <button onClick={() => { setShowViewModal(false); setViewingPlan(null); }} className="px-5 py-2.5 rounded-xl text-sm font-bold bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 transition-colors">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ ADD / EDIT PLAN MODAL ═══ */}
      {showFormModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[110] flex items-center justify-center p-2 sm:p-4 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-3xl shadow-2xl border border-gray-200 max-h-[95vh] overflow-y-auto">
            {/* Header */}
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10">
              <div className="flex items-center gap-3">
                <div className={`w-11 h-11 rounded-xl text-white flex items-center justify-center shadow-md ${editingPlan ? "bg-gradient-to-br from-blue-500 to-indigo-600" : "bg-gradient-to-br from-emerald-500 to-teal-600"}`}>
                  {editingPlan ? <FaEdit size={18} /> : <FaPlus size={18} />}
                </div>
                <div>
                  <h3 className="font-extrabold text-gray-900 text-lg">{editingPlan ? "Edit Plan" : "Add New Plan"}</h3>
                  <p className="text-xs text-gray-500 font-medium">{editingPlan ? editingPlan.planName : "Fill in plan details to create a new subscription"}</p>
                </div>
              </div>
              <button onClick={() => { setShowFormModal(false); setEditingPlan(null); setFormData({ ...EMPTY_PLAN }); }} className="text-gray-400 hover:text-gray-700 p-2 rounded-lg hover:bg-gray-100 transition-colors">
                <FaTimes size={18} />
              </button>
            </div>

            <form onSubmit={handleSavePlan} className="p-6 space-y-6">
              {/* Basic Info */}
              <div>
                <h4 className="text-xs font-extrabold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <FaCrown className="text-indigo-600" /> Basic Information
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-gray-700 mb-1.5">Plan Name <span className="text-red-500">*</span></label>
                    <input type="text" name="planName" value={formData.planName} onChange={handleInputChange} placeholder="e.g. Premium Plan"
                      className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-gray-700 mb-1.5">Description</label>
                    <textarea name="description" value={formData.description} onChange={handleInputChange} placeholder="Provide a brief description of what this plan includes..." rows={3}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm resize-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all" />
                  </div>
                </div>
              </div>

              {/* Pricing & Validity */}
              <div>
                <h4 className="text-xs font-extrabold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <FaRupeeSign className="text-emerald-600" /> Pricing & Validity
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5">Price (₹) <span className="text-red-500">*</span></label>
                    <input type="number" name="price" value={formData.price} onChange={handleInputChange} placeholder="499" min="0"
                      className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5">Discount (₹)</label>
                    <input type="number" name="discount" value={formData.discount} onChange={handleInputChange} placeholder="0" min="0"
                      className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5">Validity <span className="text-red-500">*</span></label>
                    <input type="number" name="validity" value={formData.validity} onChange={handleInputChange} placeholder="1" min="1"
                      className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5">Unit</label>
                    <select name="validityUnit" value={formData.validityUnit} onChange={handleInputChange}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all bg-white">
                      {VALIDITY_UNIT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </div>
                  <div className="col-span-2 md:col-span-4">
                    <label className="block text-xs font-bold text-gray-700 mb-1.5">Status</label>
                    <select name="status" value={formData.status} onChange={handleInputChange}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all bg-white">
                      {STATUS_EDIT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* Products */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-extrabold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                    <FaLayerGroup className="text-indigo-600" /> Products & Features ({formData.products.length})
                  </h4>
                  <button type="button" onClick={handleAddProduct} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors">
                    <FaPlusCircle size={12} /> Add Product
                  </button>
                </div>

                {formData.products.length === 0 ? (
                  <div className="text-center py-8 text-sm text-gray-400 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                    No products added yet. Click "Add Product" to start.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {formData.products.map((prod, pIdx) => (
                      <div key={pIdx} className="p-4 bg-gray-50 border border-gray-200 rounded-xl space-y-3 relative group">
                        <div className="flex items-center gap-3">
                          <span className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold flex-shrink-0">
                            {pIdx + 1}
                          </span>
                          <input type="text" value={prod.productName} onChange={(e) => handleProductNameChange(pIdx, e.target.value)}
                            placeholder="Product name (e.g. Payroll System)"
                            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all" />
                          <button type="button" onClick={() => handleRemoveProduct(pIdx)}
                            className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 transition-colors" title="Remove Product">
                            <FaTrashAlt size={14} />
                          </button>
                        </div>

                        <div className="pl-10 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-extrabold text-indigo-700 uppercase tracking-wider">Features ({prod.features.length})</span>
                            <button type="button" onClick={() => handleAddFeature(pIdx)} className="flex items-center gap-1 text-[10px] font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-2 py-1 rounded transition-colors">
                              <FaPlusCircle size={10} /> Add Feature
                            </button>
                          </div>
                          {prod.features.map((feat, fIdx) => (
                            <div key={fIdx} className="flex items-center gap-2">
                              <input type="text" value={feat} onChange={(e) => handleFeatureChange(pIdx, fIdx, e.target.value)}
                                placeholder="Describe a feature..."
                                className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-xs bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 focus:outline-none transition-all" />
                              <button type="button" onClick={() => handleRemoveFeature(pIdx, fIdx)} className="p-1.5 rounded-md text-red-500 hover:bg-red-100 transition-colors" title="Remove Feature">
                                <FaMinusCircle size={12} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="flex justify-end gap-3 pt-5 border-t border-gray-200">
                <button type="button" onClick={() => { setShowFormModal(false); setEditingPlan(null); setFormData({ ...EMPTY_PLAN }); }}
                  className="px-5 py-2.5 rounded-xl text-sm font-bold bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={saving}
                  className={`px-6 py-2.5 rounded-xl text-sm font-bold text-white shadow-sm flex items-center gap-2 disabled:opacity-50 transition-colors ${editingPlan ? "bg-blue-600 hover:bg-blue-700" : "bg-emerald-600 hover:bg-emerald-700"}`}>
                  {saving ? <FiRefreshCw className="w-4 h-4 animate-spin" /> : <FaSave className="w-4 h-4" />}
                  {saving ? "Saving..." : editingPlan ? "Update Plan" : "Create Plan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═══ DELETE CONFIRMATION MODAL ═══ */}
      {showDeleteModal && deletingPlan && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-[120] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-gray-200 overflow-hidden">
            <div className="bg-white px-6 py-5 border-b border-gray-100 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center flex-shrink-0">
                <FaExclamationTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="font-extrabold text-gray-900 text-lg">Delete Plan?</h3>
                <p className="text-xs text-gray-500 font-medium mt-0.5">This action cannot be undone.</p>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center flex-shrink-0">
                    <FaCrown size={18} />
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-gray-900 text-sm truncate">{deletingPlan.planName || "N/A"}</div>
                    <div className="text-[10px] text-gray-400 font-medium">ID: {String(deletingPlan._id || "").slice(-8)}</div>
                  </div>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center pb-1 border-b border-gray-200 border-dashed">
                    <span className="text-gray-500 font-medium">Price</span>
                    <span className="font-bold text-emerald-700">{fmt(deletingPlan.price)}</span>
                  </div>
                  <div className="flex justify-between items-center pb-1 border-b border-gray-200 border-dashed">
                    <span className="text-gray-500 font-medium">Validity</span>
                    <span className="font-bold text-gray-800">{deletingPlan.validity} {deletingPlan.validityUnit || ""}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500 font-medium">Products</span>
                    <span className="font-bold text-indigo-700">{(deletingPlan.products || []).length}</span>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex gap-2 items-start">
                <FaExclamationTriangle className="text-red-500 mt-0.5 flex-shrink-0" size={12} />
                <p className="text-[11px] text-red-800 leading-relaxed font-medium">
                  Deleting this plan will <b>permanently remove</b> it from the system. Clients using this plan may be affected.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 px-6 py-4 bg-gray-50 border-t border-gray-200">
              <button onClick={() => { setShowDeleteModal(false); setDeletingPlan(null); }} disabled={deleting}
                className="px-5 py-2.5 rounded-xl text-sm font-bold bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 disabled:opacity-50 transition-colors">
                Cancel
              </button>
              <button onClick={handleConfirmDelete} disabled={deleting}
                className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-red-600 hover:bg-red-700 shadow-sm flex items-center gap-2 disabled:opacity-50 transition-colors">
                {deleting ? <FiRefreshCw className="w-4 h-4 animate-spin" /> : <FaTrashAlt className="w-4 h-4" />}
                {deleting ? "Deleting..." : "Yes, Delete Plan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ── Plan Info Row sub-component ──
const PlanInfoRow = ({ icon, label, value, full }) => (
  <div className={full ? "md:col-span-2" : ""}>
    <div className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 mb-1">
      <span className="text-gray-300">{icon}</span> {label}
    </div>
    <div className="text-sm text-gray-800 font-medium break-words leading-snug">
      {value || "—"}
    </div>
  </div>
);

// Simple ID icon
const FaIdCardIcon = () => (
  <svg width="1em" height="1em" viewBox="0 0 576 512" fill="currentColor">
    <path d="M64 32C28.7 32 0 60.7 0 96V416c0 35.3 28.7 64 64 64H512c35.3 0 64-28.7 64-64V96c0-35.3-28.7-64-64-64H64zm80 256h64c44.2 0 80 35.8 80 80c0 8.8-7.2 16-16 16H80c-8.8 0-16-7.2-16-16c0-44.2 35.8-80 80-80zm-32-96a64 64 0 1 1 128 0 64 64 0 1 1 -128 0zm256-32H496c8.8 0 16 7.2 16 16s-7.2 16-16 16H368c-8.8 0-16-7.2-16-16s7.2-16 16-16zm0 64H496c8.8 0 16 7.2 16 16s-7.2 16-16 16H368c-8.8 0-16-7.2-16-16s7.2-16 16-16zm0 64H496c8.8 0 16 7.2 16 16s-7.2 16-16 16H368c-8.8 0-16-7.2-16-16s7.2-16 16-16z" />
  </svg>
);

export default TimelyPlans;