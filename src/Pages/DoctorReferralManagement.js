// ReferralManagement.js — full file, client-scoped
import React, { useState, useEffect, useMemo, useRef } from "react";
import api from "../utils/api";
import { useNavigate } from "react-router-dom";
import { FiEye, FiEdit2 } from "react-icons/fi";
import "./EmployeeDashboard.css";
import "./EmployeeLeaves.css";

// ✅ BASE URLs — switch to https://clientapi.timelyhealth.ai/api for local
const BASE_API = "https://clientapi.timelyhealth.ai/api";
const API_BASE_URL = `${BASE_API}/referralcontacts`;

const STATUS_OPTIONS = ["active", "inactive"];

const EMPTY_DOCTOR_FORM = {
  referralType: "doctor",
  doctorName: "",
  doctorOrganization: "",
  doctorPhone: "",
  doctorSpecialization: "",
  doctorAddress: "",
  services: [],
  onboardDate: "",
  referralNotes: "",
  status: "active",
};

const EMPTY_CUSTOMER_FORM = {
  referralType: "customer",
  customerName: "",
  customerOrganization: "",
  customerPhone: "",
  customerAddress: "",
  services: [],
  onboardDate: "",
  referralNotes: "",
  status: "active",
};

// ==================== HELPERS ====================
const extractId = (val) => {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object" && val._id) return String(val._id);
  return "";
};

// ==================== STATUS TOGGLE ====================
function StatusToggle({ isActive, onToggle, size = "md", disabled = false }) {
  const isOn = isActive === true || isActive === "active";
  const sizes = {
    sm: { track: "h-5 w-9", knob: "h-4 w-4", on: "translate-x-4", off: "translate-x-0.5" },
    md: { track: "h-6 w-11", knob: "h-5 w-5", on: "translate-x-5", off: "translate-x-0.5" },
    lg: { track: "h-7 w-14", knob: "h-6 w-6", on: "translate-x-7", off: "translate-x-0.5" },
  };
  const s = sizes[size] || sizes.md;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        if (!disabled) onToggle(!isOn);
      }}
      className={`relative inline-flex ${s.track} flex-shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed ${
        isOn ? "bg-blue-600 focus:ring-blue-500" : "bg-gray-300 focus:ring-gray-400"
      }`}
      title={isOn ? "Active — click to deactivate" : "Inactive — click to activate"}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none inline-block ${s.knob} transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
          isOn ? s.on : s.off
        }`}
      />
    </button>
  );
}

// ==================== MAIN COMPONENT ====================
export default function ReferralManagement() {
  const navigate = useNavigate();

  // ✅ clientId — same key your login writes
  const clientId = localStorage.getItem("clientId") || "";
  const authHeaders = () => ({ headers: { "x-client-id": clientId } });

  const [activeTab, setActiveTab] = useState(() => {
    const q =
      (window.location.search || "") +
      "&" +
      ((window.location.hash || "").split("?")[1] || "");
    return new URLSearchParams(q).get("tab") === "doctor" ? "doctor" : "customer";
  });
  const isDoctorTab = activeTab === "doctor";

  const [referrals, setReferrals] = useState([]);
  const [serverStats, setServerStats] = useState({ total: 0, active: 0, inactive: 0 });
  const [tabCounts, setTabCounts] = useState({ customer: 0, doctor: 0 });
  const [totalRecords, setTotalRecords] = useState(0);
  const [serverTotalPages, setServerTotalPages] = useState(1);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [error, setError] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const requestIdRef = useRef(0);
  const prevFilterKeyRef = useRef(null);

  const pageCacheRef = useRef({});
  const CACHE_TTL = 5 * 60 * 1000;
  const makeCacheKey = (fk, page) => `${fk}|${page}`;
  const getCachedPage = (fk, page) => {
    const entry = pageCacheRef.current[makeCacheKey(fk, page)];
    return entry && Date.now() - entry.ts < CACHE_TTL ? entry : null;
  };
  const setCachedPage = (fk, page, payload) => {
    pageCacheRef.current[makeCacheKey(fk, page)] = { ...payload, ts: Date.now() };
  };
  const invalidatePageCache = () => {
    pageCacheRef.current = {};
  };

  const [formData, setFormData] = useState({ ...EMPTY_CUSTOMER_FORM });
  const [editingId, setEditingId] = useState(null);
  const [editingType, setEditingType] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("active");
  const [monthFilter, setMonthFilter] = useState("");
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const statusDropdownRef = useRef(null);
  const [activeCardFilter, setActiveCardFilter] = useState("all");

  const [toast, setToast] = useState(null);
  const [selectedReferral, setSelectedReferral] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const [showInactiveModal, setShowInactiveModal] = useState(false);
  const [inactiveReferrals, setInactiveReferrals] = useState([]);
  const [inactiveLoading, setInactiveLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(() => {
    const saved = localStorage.getItem("referralManagement_itemsPerPage");
    return saved ? parseInt(saved, 10) : 10;
  });

  const [inHouseMode, setInHouseMode] = useState(false);
  const [inHouseDoctors, setInHouseDoctors] = useState([]);
  const [inHouseLoading, setInHouseLoading] = useState(false);
  const [inHouseId, setInHouseId] = useState("");

  useEffect(() => {
    setInHouseMode(false);
    setInHouseId("");
  }, [showForm]);

  const fetchInHouseDoctors = async () => {
    if (!clientId) return;
    setInHouseLoading(true);
    try {
      const res = await api.get("/doctors/getalldoctors", authHeaders());
      const list = res.data?.success ? res.data.data || [] : Array.isArray(res.data) ? res.data : [];
      setInHouseDoctors(list);
    } catch (err) {
      console.error("Error fetching in-house doctors:", err);
      setInHouseDoctors([]);
      showToast("Failed to load in-house doctors", "error");
    } finally {
      setInHouseLoading(false);
    }
  };

  const handleInHouseToggle = (yes) => {
    setInHouseMode(yes);
    setInHouseId("");
    if (yes && inHouseDoctors.length === 0) fetchInHouseDoctors();
  };

  const handleInHouseSelect = (id) => {
    setInHouseId(id);
    const d = inHouseDoctors.find((x) => String(x._id || x.id) === String(id));
    if (!d) return;
    setFormData((prev) => ({
      ...prev,
      doctorName: d.name || d.doctorName || prev.doctorName || "",
      doctorSpecialization: d.specialization || d.speciality || d.doctorSpecialization || prev.doctorSpecialization || "",
      doctorPhone: d.phone || d.mobile || d.contact || d.phoneNumber || prev.doctorPhone || "",
      doctorAddress: d.address || d.clinicAddress || prev.doctorAddress || "",
      doctorOrganization: d.organization || d.organisation || d.clinic || d.hospital || prev.doctorOrganization || "",
    }));
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (statusDropdownRef.current && !statusDropdownRef.current.contains(e.target)) {
        setShowStatusDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // =====================================================
  // BOOKINGS (scoped to client)
  // =====================================================
  const fetchBookingsData = async () => {
    if (!clientId) {
      setBookings([]);
      return [];
    }
    try {
      const res = await api.get("/appointment-slots/getallbookings", {
        ...authHeaders(),
        params: { clientId },
      });
      if (res.data && res.data.success) {
        const bookingsData = res.data.bookings || res.data.data || [];
        const transformed = bookingsData.map((b) => {
          const slotDetails = b.slotDetails || {};
          return {
            _id: b._id || b.id,
            clientId: b.clientId || "",
            referralContactId: b.referralContactId || "",
            referralDoctorId: b.referralDoctorId || "",
            referralCustomerId: b.referralCustomerId || "",
            referredByDoctor: b.referredByDoctor || "",
            referredBy: b.referredBy || "",
            patientName: b.patientName || "",
            patientPhone: b.patientPhone || "",
            date: slotDetails.date || b.appointmentDate || b.date || "",
            doctorName: slotDetails.doctorName || b.doctorName || "",
            consultationFee: b.consultationFee || 0,
            finalPayable: b.finalPayable || b.totalAmount || 0,
            paymentStatus: b.paymentStatus || "Pending",
            status: b.status || "confirmed",
            services: b.services || [],
            serviceItems: b.serviceItems || [],
            isOP: b.isOP === true,
            createdAt: b.createdAt || b.bookedAt || new Date().toISOString(),
          };
        });
        setBookings(transformed);
        return transformed;
      }
      setBookings([]);
      return [];
    } catch (err) {
      console.error("Error fetching bookings:", err);
      setBookings([]);
      return [];
    }
  };

  const normalizeReferral = (r) => {
    return {
      ...r,
      services: Array.isArray(r.services) ? r.services : [],
    };
  };

  const buildListParams = (pageNum, limitNum, extra = {}) => ({
    clientId,
    type: activeTab,
    page: pageNum,
    limit: limitNum,
    search: debouncedSearch.trim(),
    status: statusFilter === "inactive" ? "active" : statusFilter === "All" ? "active" : statusFilter,
    month: monthFilter,
    tzOffset: new Date().getTimezoneOffset(),
    ...extra,
  });

  const fetchReferrals = async (pageArg, opts = {}) => {
    const page = typeof pageArg === "number" ? pageArg : currentPage;
    const { forceRefresh = false } = opts;
    const reqId = ++requestIdRef.current;

    if (!clientId) {
      setReferrals([]);
      setLoading(false);
      setTableLoading(false);
      setError("Client ID missing — please log in again.");
      return;
    }

    if (!forceRefresh) {
      const cached = getCachedPage(filterKey, page);
      if (cached) {
        setReferrals(cached.rows.map(normalizeReferral));
        if (cached.stats) setServerStats(cached.stats);
        if (cached.counts) setTabCounts(cached.counts);
        setTotalRecords(cached.total);
        setServerTotalPages(cached.totalPages);
        setTableLoading(false);
        setError("");
        setLoading(false);
        prefetchPage(page + 1, cached.totalPages, filterKey);
        return;
      }
    }

    setTableLoading(true);
    setError("");
    try {
      const res = await api.get("/referralcontacts/getallreferralcontacts", {
        ...authHeaders(),
        params: buildListParams(page, itemsPerPage),
      });
      if (reqId !== requestIdRef.current) return;

      const body = res.data || {};
      const rows = Array.isArray(body.data) ? body.data : [];
      const pg = body.pagination || {};

      if (rows.length === 0 && (pg.total || 0) > 0 && page > 1) {
        setCurrentPage(pg.totalPages || 1);
        return;
      }

      const payload = {
        rows,
        stats: body.stats,
        counts: body.counts,
        total: pg.total ?? rows.length,
        totalPages: pg.totalPages || 1,
      };
      setCachedPage(filterKey, page, payload);

      setReferrals(rows.map(normalizeReferral));
      if (body.stats) setServerStats(body.stats);
      if (body.counts) setTabCounts(body.counts);
      setTotalRecords(payload.total);
      setServerTotalPages(payload.totalPages);

      prefetchPage(page + 1, payload.totalPages, filterKey);
    } catch (err) {
      if (reqId !== requestIdRef.current) return;
      console.error("=== ERROR FETCHING REFERRALS ===", err);
      const msg = err.response?.data?.message || "Failed to fetch referral records";
      setError(msg);
      showToast(msg, "error");
    } finally {
      if (reqId === requestIdRef.current) {
        setLoading(false);
        setTableLoading(false);
      }
    }
  };

  const prefetchPage = async (page, totalPages, fk) => {
    if (page < 1) return;
    if (totalPages && page > totalPages) return;
    if (getCachedPage(fk, page)) return;
    try {
      const res = await api.get("/referralcontacts/getallreferralcontacts", {
        ...authHeaders(),
        params: buildListParams(page, itemsPerPage),
      });
      const body = res.data || {};
      const rows = Array.isArray(body.data) ? body.data : [];
      const pg = body.pagination || {};
      setCachedPage(fk, page, {
        rows,
        stats: body.stats,
        counts: body.counts,
        total: pg.total ?? rows.length,
        totalPages: pg.totalPages || 1,
      });
    } catch {}
  };

  const fetchInactiveReferrals = async () => {
    if (!clientId) return;
    setInactiveLoading(true);
    try {
      const res = await api.get("/referralcontacts/getallreferralcontacts", {
        ...authHeaders(),
        params: { clientId, type: activeTab, status: "inactive", limit: 100, page: 1 },
      });
      const body = res.data || {};
      const rows = Array.isArray(body.data) ? body.data : [];
      setInactiveReferrals(rows.map(normalizeReferral));
    } catch (err) {
      console.error("Error fetching inactive referrals:", err);
      showToast("Failed to load inactive referrals", "error");
    } finally {
      setInactiveLoading(false);
    }
  };

  useEffect(() => {
    if (clientId) fetchBookingsData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clientId]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery), 350);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const filterKey = `${activeTab}|${debouncedSearch}|${statusFilter}|${monthFilter}|${itemsPerPage}`;
  useEffect(() => {
    if (prevFilterKeyRef.current !== null && prevFilterKeyRef.current !== filterKey && currentPage !== 1) {
      prevFilterKeyRef.current = filterKey;
      setCurrentPage(1);
      return;
    }
    prevFilterKeyRef.current = filterKey;
    fetchReferrals(currentPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterKey, currentPage]);

  const activeReferrals = referrals;
  const setActiveReferrals = setReferrals;
  const referrerLabel = isDoctorTab ? "Doctor" : "Customer";
  const referrerLabelPlural = isDoctorTab ? "Doctors" : "Customers";
  const headerAccent = isDoctorTab ? "text-purple-600" : "text-indigo-600";
  const avatarBg = isDoctorTab ? "bg-purple-500" : "bg-indigo-500";
  const addButtonBg = isDoctorTab ? "bg-purple-600 hover:bg-purple-700" : "bg-indigo-600 hover:bg-indigo-700";

  const addReferral = async (payload) =>
    api.post("/referralcontacts/addreferralcontact", payload, authHeaders());
  const updateReferral = async (id, payload) =>
    api.put(`/referralcontacts/updatereferralcontact/${id}`, payload, authHeaders());
  const deleteReferral = async (id) =>
    api.delete(`/referralcontacts/deletereferralcontact/${id}`, authHeaders());

  const UPPERCASE_FIELDS = ["customerName", "customerOrganization", "customerAddress"];

  const handleInputChange = (e) => {
    const { name } = e.target;
    const value = UPPERCASE_FIELDS.includes(name) ? String(e.target.value).toUpperCase() : e.target.value;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!clientId) {
      showToast("Client ID missing — please log in again.", "error");
      return;
    }
    if (isDoctorTab) {
      if (!formData.doctorName || !formData.doctorOrganization) {
        showToast("Please fill in Doctor Name and Organisation Name", "error");
        return;
      }
    } else {
      if (!formData.customerName || !formData.customerPhone) {
        showToast("Please fill in Customer Name and Phone", "error");
        return;
      }
    }

    setSubmitting(true);
    const wasEditing = !!editingId;
    try {
      const payload = { ...formData, referralType: isDoctorTab ? "doctor" : "customer" };
      if (!isDoctorTab) {
        UPPERCASE_FIELDS.forEach((k) => {
          if (typeof payload[k] === "string") payload[k] = payload[k].toUpperCase();
        });
      }
      const body = new FormData();
      Object.entries(payload).forEach(([k, v]) => {
        if (v === undefined || v === null) return;
        body.append(k, typeof v === "object" ? JSON.stringify(v) : v);
      });
      body.append("clientId", clientId);

      if (editingId) {
        const res = await updateReferral(editingId, body);
        if (res.data.success) {
          const updatedData = res.data.data || { _id: editingId, ...payload };
          setActiveReferrals((prev) => prev.map((r) => (r._id === editingId ? { ...r, ...updatedData } : r)));
          showToast(`${referrerLabel} referral updated successfully!`);
        }
      } else {
        const res = await addReferral(body);
        if (res.data.success) {
          invalidatePageCache();
          setCurrentPage(1);
          showToast(`${referrerLabel} referral added successfully!`);
        }
      }
      setFormData(isDoctorTab ? { ...EMPTY_DOCTOR_FORM } : { ...EMPTY_CUSTOMER_FORM });
      setEditingId(null);
      setEditingType(null);
      setShowForm(false);
      invalidatePageCache();
      await fetchReferrals(wasEditing ? currentPage : 1, { forceRefresh: true });
    } catch (err) {
      console.error(`Error saving ${referrerLabel.toLowerCase()} referral:`, err);
      showToast(err.response?.data?.message || `Failed to save referral`, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async (referral) => {
    const common = {
      onboardDate: (() => {
        const raw = referral.onboardDate || referral.referralDate || referral.createdAt;
        if (!raw) return "";
        const d = new Date(raw);
        if (isNaN(d.getTime())) return "";
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      })(),
      referralNotes: referral.referralNotes || "",
      status: referral.status || "active",
    };
    if (isDoctorTab) {
      setFormData({
        referralType: "doctor",
        doctorName: referral.doctorName || "",
        doctorOrganization: referral.doctorOrganization || "",
        doctorPhone: referral.doctorPhone || "",
        doctorSpecialization: referral.doctorSpecialization || "",
        doctorAddress: referral.doctorAddress || "",
        ...common,
      });
      setEditingType("doctor");
    } else {
      setFormData({
        referralType: "customer",
        customerName: referral.customerName || "",
        customerOrganization: referral.customerOrganization || "",
        customerPhone: referral.customerPhone || "",
        customerAddress: referral.customerAddress || "",
        ...common,
      });
      setEditingType("customer");
    }
    setEditingId(referral._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm(`Are you sure you want to delete this ${referrerLabel.toLowerCase()} referral record?`)) return;
    try {
      await deleteReferral(id);
      setActiveReferrals((prev) => prev.filter((r) => r._id !== id));
      showToast(`${referrerLabel} referral deleted successfully`, "info");
      invalidatePageCache();
      await fetchReferrals(currentPage, { forceRefresh: true });
    } catch (err) {
      console.error("Error deleting:", err);
      showToast(err.response?.data?.message || "Failed to delete referral", "error");
    }
  };

  const handleStatusChange = async (referral, newStatus) => {
    try {
      const res = await updateReferral(referral._id, { status: newStatus });
      if (res.data.success) {
        if (newStatus === "inactive") {
          setActiveReferrals((prev) => prev.filter((r) => r._id !== referral._id));
        } else {
          setActiveReferrals((prev) => prev.map((r) => (r._id === referral._id ? { ...r, status: newStatus } : r)));
        }
        if (selectedReferral && selectedReferral._id === referral._id) {
          setSelectedReferral((prev) => ({ ...prev, status: newStatus }));
        }
        showToast(`Referral status updated to '${newStatus}'`);
        invalidatePageCache();
        await fetchReferrals(currentPage, { forceRefresh: true });
      }
    } catch (err) {
      console.error("Error updating status:", err);
      showToast(err.response?.data?.message || "Failed to update status", "error");
    }
  };

  const cancelForm = () => {
    setFormData(isDoctorTab ? { ...EMPTY_DOCTOR_FORM } : { ...EMPTY_CUSTOMER_FORM });
    setEditingId(null);
    setEditingType(null);
    setShowForm(false);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setDebouncedSearch("");
    setStatusFilter("active");
    setMonthFilter("");
    setActiveCardFilter("all");
    setCurrentPage(1);
    if (window.innerWidth < 1024) setShowMobileFilters(false);
  };

  const hasActiveFilters = searchQuery || statusFilter !== "active" || monthFilter !== "";

  const handleCardClick = (type) => {
    setActiveCardFilter(type);
    setCurrentPage(1);
    if (type === "all") setStatusFilter("active");
    else setStatusFilter(type);
  };

  const stats = useMemo(() => {
    const totalOps = bookings.filter((b) => {
      if (b.isOP !== true) return false;
      return isDoctorTab
        ? !!(extractId(b.referralDoctorId) || b.referredByDoctor)
        : !!(extractId(b.referralCustomerId) || b.referredBy);
    }).length;
    return { ...serverStats, totalOps };
  }, [serverStats, bookings, isDoctorTab]);

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  };

  const downloadCSV = async () => {
    if (!clientId) {
      showToast("Client ID missing — please log in again.", "error");
      return;
    }
    let filteredReferrals = [];
    try {
      const res = await api.get("/referralcontacts/getallreferralcontacts", {
        ...authHeaders(),
        params: buildListParams(1, 100, { all: "true" }),
      });
      filteredReferrals = ((res.data && res.data.data) || []).map(normalizeReferral);
    } catch (err) {
      showToast("Failed to export records", "error");
      return;
    }
    if (filteredReferrals.length === 0) {
      alert(`No ${referrerLabel.toLowerCase()} referral records available to download!`);
      return;
    }
    const headers = isDoctorTab
      ? ["Sl No", "Name", "Organisation", "Phone", "Specialization", "Address", "Status", "Onboard Date"]
      : ["Sl No", "Name", "Phone", "Address", "Status", "Onboard Date"];
    const csvRows = [
      headers.join(","),
      ...filteredReferrals.map((r, idx) => {
        if (isDoctorTab) {
          return [
            idx + 1,
            `"${(r.doctorName || "").replace(/"/g, '""')}"`,
            `"${(r.doctorOrganization || "").replace(/"/g, '""')}"`,
            `"${r.doctorPhone || ""}"`,
            `"${(r.doctorSpecialization || "").replace(/"/g, '""')}"`,
            `"${(r.doctorAddress || "").replace(/"/g, '""')}"`,
            `"${r.status || "active"}"`,
            `"${formatDate(r.onboardDate || r.referralDate || r.createdAt)}"`,
          ].join(",");
        }
        return [
          idx + 1,
          `"${(r.customerName || "").replace(/"/g, '""')}"`,
          `"${r.customerPhone || ""}"`,
          `"${(r.customerAddress || "").replace(/"/g, '""')}"`,
          `"${r.status || "active"}"`,
          `"${formatDate(r.onboardDate || r.referralDate || r.createdAt)}"`,
        ].join(",");
      }),
    ];
    const csvData = csvRows.join("\n");
    const blob = new Blob([csvData], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const dateStr = new Date().toLocaleDateString().replace(/\//g, "-");
    a.download = `${referrerLabel.toLowerCase()}_referral_records_${dateStr}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredReferrals.length} records!`);
  };

  const totalPages = serverTotalPages;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentReferrals = referrals;

  const handleItemsPerPageChange = (e) => {
    const newValue = Number(e.target.value);
    setItemsPerPage(newValue);
    localStorage.setItem("referralManagement_itemsPerPage", String(newValue));
    setCurrentPage(1);
  };

  const getPageNumbers = () => {
    const pageNumbers = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) pageNumbers.push(i);
      else if (i === currentPage - 3 || i === currentPage + 3) pageNumbers.push("...");
    }
    return pageNumbers;
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setTableLoading(true);
    setSearchQuery("");
    setDebouncedSearch("");
    setStatusFilter("active");
    setMonthFilter("");
    setActiveCardFilter("all");
    setCurrentPage(1);
    setShowForm(false);
    setEditingId(null);
    setEditingType(null);
    setFormData(tab === "doctor" ? { ...EMPTY_DOCTOR_FORM } : { ...EMPTY_CUSTOMER_FORM });
  };

  const handleOpenInactiveModal = () => {
    setShowInactiveModal(true);
    fetchInactiveReferrals();
  };

  const handleActivateFromModal = async (referral) => {
    try {
      const res = await updateReferral(referral._id, { status: "active" });
      if (res.data.success) {
        setInactiveReferrals((prev) => prev.filter((r) => r._id !== referral._id));
        showToast(`${referrerLabel} referral activated successfully!`);
        invalidatePageCache();
        await fetchReferrals(currentPage, { forceRefresh: true });
        setShowInactiveModal(false);
      }
    } catch (err) {
      console.error("Error activating referral:", err);
      showToast(err.response?.data?.message || "Failed to activate referral", "error");
    }
  };

  if (loading) {
    return (
      <div
        className="emp-dash"
        style={{
          fontFamily: '"Segoe UI", "Segoe UI Web (West European)", "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", sans-serif',
          fontSize: "14px",
          fontWeight: 400,
        }}
      >
        <div className="emp-dash__loading">
          <div className="emp-dash__spinner" />
          <p className="emp-dash__loading-text">Loading referrals...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="emp-dash op-font"
      style={{
        fontFamily: '"Segoe UI", "Segoe UI Web (West European)", "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", sans-serif',
        fontSize: "14px",
        fontWeight: 400,
        WebkitFontSmoothing: "antialiased",
      }}
    >
      <style>{`
        .op-font, .op-font *:not(svg):not(svg *) {
          font-family: "Segoe UI WestEuropean", "Segoe UI", Quicksand, -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", sans-serif !important;
          -webkit-font-smoothing: antialiased !important;
          font-size: var(--op-fs, 14px) !important;
          font-weight: 400 !important;
          letter-spacing: normal !important;
        }
        .op-font { color: rgb(50, 49, 48); --op-fs: 14px; }
        .op-font .op-ref-table td { color: rgb(50, 49, 48); word-break: break-word; }
        .op-font .op-ref-table thead th, .op-font .op-ref-table thead th * {
          font-size: var(--op-fs, 14px) !important;
          font-weight: 600 !important;
          text-transform: none !important;
          color: rgb(50, 49, 48) !important;
        }
      `}</style>

      <main className="p-2 sm:p-4 lg:p-6">
        {toast && (
          <div
            className={`fixed top-5 right-5 z-[99999] flex items-center gap-3 px-5 py-1 rounded-xl shadow-xl text-white transition-all ${
              toast.type === "error" ? "bg-red-600" : toast.type === "info" ? "bg-cyan-600" : "bg-emerald-600"
            }`}
          >
            <span className="font-medium text-sm">{toast.message}</span>
          </div>
        )}

        {/* TABS */}
        <div className="flex items-center gap-2 mb-4 border-b-2 border-gray-200 overflow-x-auto">
          <button
            onClick={() => handleTabChange("customer")}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold whitespace-nowrap border-b-2 transition-all ${
              activeTab === "customer" ? "border-indigo-600 text-indigo-700" : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Customer
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
              activeTab === "customer" ? "bg-indigo-100 text-indigo-700" : "bg-gray-100 text-gray-500"
            }`}>{tabCounts.customer}</span>
          </button>
          <button
            onClick={() => handleTabChange("doctor")}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold whitespace-nowrap border-b-2 transition-all ${
              activeTab === "doctor" ? "border-purple-600 text-purple-700" : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Doctor
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
              activeTab === "doctor" ? "bg-purple-100 text-purple-700" : "bg-gray-100 text-gray-500"
            }`}>{tabCounts.doctor}</span>
          </button>
        </div>

        {/* HEADER DESKTOP */}
        <div className="hidden lg:flex items-center justify-between gap-3 flex-wrap mb-4">
          <div className="flex items-center gap-3 flex-1 min-w-0"></div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative">
              <input
                type="text"
                placeholder={isDoctorTab ? "Search Name, Org..." : "Search Name, Phone..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-[160px] focus:w-[260px] pl-3 pr-3 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white transition-all duration-300"
              />
            </div>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 whitespace-nowrap"
              >
                Clear
              </button>
            )}
            <button onClick={downloadCSV} className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700">
              Export CSV
            </button>
            <button onClick={() => navigate("/referral-bookings")} className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">
              {referrerLabel} Referred OP
            </button>
            <button onClick={handleOpenInactiveModal} className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700">
              Inactive ({stats.inactive})
            </button>
            <button
              onClick={() => {
                setFormData(isDoctorTab ? { ...EMPTY_DOCTOR_FORM } : { ...EMPTY_CUSTOMER_FORM });
                setEditingId(null);
                setEditingType(null);
                setShowForm(true);
              }}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white ${addButtonBg} rounded-lg shadow-sm`}
            >
              Add {referrerLabel}
            </button>
          </div>
        </div>

        {/* HEADER MOBILE */}
        <div className="lg:hidden flex flex-col gap-2 mb-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h1 className="text-base font-bold whitespace-nowrap">
              {referrerLabel} <span className={headerAccent}>Referrals</span>
            </h1>
            <div className="emp-dash__date-pill text-[10px] px-2 py-1">
              <span>{serverStats.total} {referrerLabelPlural}</span>
            </div>
          </div>
          <div className="relative flex-1">
            <input
              type="text"
              placeholder={`Search ${referrerLabel.toLowerCase()}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-3 pr-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white transition-all duration-300"
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button onClick={() => setShowMobileFilters(!showMobileFilters)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
              Filter {showMobileFilters ? "▲" : "▼"}
            </button>
            {hasActiveFilters && (
              <button onClick={clearFilters} className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                Clear
              </button>
            )}
            <button onClick={() => navigate("/referral-bookings")} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">
              Referred OP
            </button>
            <button onClick={handleOpenInactiveModal} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700">
              Inactive
            </button>
            <button
              onClick={() => {
                setFormData(isDoctorTab ? { ...EMPTY_DOCTOR_FORM } : { ...EMPTY_CUSTOMER_FORM });
                setEditingId(null);
                setEditingType(null);
                setShowForm(true);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white ${addButtonBg} rounded-lg`}
            >
              {referrerLabel}
            </button>
          </div>
          {showMobileFilters && (
            <div className="p-4 bg-white rounded-xl border border-gray-200 space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Month</label>
                <input type="month" value={monthFilter} onChange={(e) => setMonthFilter(e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg bg-white" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg bg-white">
                  <option value="active">Active</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* STATS */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 mb-6">
          <div
            className={`emp-dash__stat cursor-pointer hover:scale-105 transition-transform duration-200 ${activeCardFilter === "all" ? "ring-2 ring-blue-500/20 border-blue-400" : ""}`}
            onClick={() => handleCardClick("all")}
          >
            <div className="emp-dash__stat-top"><span className="emp-dash__stat-label">Total {referrerLabelPlural}</span></div>
            <div className="emp-dash__stat-value">{stats.total}</div>
            <div className="emp-dash__stat-meta">all records</div>
          </div>
          <div
            className={`emp-dash__stat cursor-pointer hover:scale-105 transition-transform duration-200 ${activeCardFilter === "active" ? "ring-2 ring-emerald-500/20 border-emerald-400" : ""}`}
            onClick={() => handleCardClick("active")}
          >
            <div className="emp-dash__stat-top"><span className="emp-dash__stat-label">Active</span></div>
            <div className="emp-dash__stat-value text-emerald-600">{stats.active}</div>
            <div className="emp-dash__stat-meta">active referrals</div>
          </div>
          <div
            className={`emp-dash__stat cursor-pointer hover:scale-105 transition-transform duration-200 ${activeCardFilter === "inactive" ? "ring-2 ring-red-500/20 border-red-400" : ""}`}
            onClick={() => handleCardClick("inactive")}
          >
            <div className="emp-dash__stat-top"><span className="emp-dash__stat-label">Inactive</span></div>
            <div className="emp-dash__stat-value text-red-500">{stats.inactive}</div>
            <div className="emp-dash__stat-meta">inactive referrals</div>
          </div>
        </div>

        {/* TABLE + CARD VIEW */}
        <div className="emp-dash__card relative -mx-2 sm:-mx-4 lg:-mx-6 !rounded-none">
          {tableLoading && (
            <div className="absolute top-2 right-3 z-20 flex items-center gap-1.5 rounded-full bg-white/90 border border-gray-200 px-2.5 py-1 shadow-sm">
              <div className="h-3 w-3 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
              <span className="text-[10px] font-semibold text-gray-500">Loading…</span>
            </div>
          )}

          {serverStats.total === 0 && !loading && !tableLoading ? (
            <div className="emp-dash__card-body py-12 text-center text-gray-500">
              <p className="mb-1 text-sm font-semibold text-gray-800">No {referrerLabel.toLowerCase()} referrals found</p>
              <button
                onClick={() => {
                  setFormData(isDoctorTab ? { ...EMPTY_DOCTOR_FORM } : { ...EMPTY_CUSTOMER_FORM });
                  setEditingId(null);
                  setEditingType(null);
                  setShowForm(true);
                }}
                className={`px-4 py-2 text-xs font-semibold text-white ${addButtonBg} rounded-lg inline-flex items-center gap-1.5`}
              >
                Add {referrerLabel}
              </button>
            </div>
          ) : totalRecords === 0 && !loading && !tableLoading ? (
            <div className="emp-dash__card-body py-12 text-center text-gray-500">
              <p className="mb-1 text-sm font-semibold text-gray-800">No matching records found</p>
              <button onClick={clearFilters} className="px-4 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              {/* DESKTOP TABLE */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="emp-dash__table op-ref-table [&_tbody_td]:border-b [&_tbody_td]:border-slate-200">
                  <thead>
                    <tr>
                      <th style={{ width: "40px", textAlign: "center", fontWeight: 700 }}>S.No</th>
                      <th style={{ fontWeight: 700 }}>{referrerLabel}</th>
                      <th style={{ fontWeight: 700 }}>Organisation</th>
                      <th style={{ fontWeight: 700 }}>Phone</th>
                      <th style={{ fontWeight: 700 }}>{isDoctorTab ? "Specialization" : "Address"}</th>
                      <th style={{ textAlign: "center", fontWeight: 700 }}>Status</th>
                      <th style={{ textAlign: "center", fontWeight: 700 }}>Onboard Date</th>
                      <th style={{ textAlign: "right", fontWeight: 700 }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentReferrals.map((referral, idx) => {
                      const name = isDoctorTab ? referral.doctorName || "N/A" : referral.customerName || "N/A";
                      return (
                        <tr key={referral._id} className="transition-colors hover:bg-slate-50/50">
                          <td className="px-3 py-1 font-semibold text-center text-slate-500 text-[11px]">
                            {indexOfFirstItem + idx + 1}
                          </td>
                          <td className="px-3 py-1">
                            <div className="font-semibold text-slate-800 text-xs truncate">{name}</div>
                          </td>
                          <td className="px-3 py-1 whitespace-nowrap">
                            <div className="text-xs font-medium text-slate-700">
                              <span className="truncate max-w-[150px]">
                                {isDoctorTab ? referral.doctorOrganization || "N/A" : referral.customerOrganization || "N/A"}
                              </span>
                            </div>
                          </td>
                          <td className="px-3 py-1 whitespace-nowrap">
                            <span className="text-xs font-medium text-slate-700">
                              {isDoctorTab ? referral.doctorPhone || "N/A" : referral.customerPhone || "N/A"}
                            </span>
                          </td>
                          {isDoctorTab ? (
                            <td className="px-3 py-1 whitespace-nowrap">
                              <span className="text-xs font-medium text-slate-700">
                                {referral.doctorSpecialization || "General"}
                              </span>
                            </td>
                          ) : (
                            <td className="px-3 py-1 whitespace-nowrap">
                              <span className="text-xs font-medium text-slate-700">
                                <span className="truncate max-w-[150px]">{referral.customerAddress || "N/A"}</span>
                              </span>
                            </td>
                          )}
                          <td className="px-3 py-1 text-center whitespace-nowrap">
                            <div className="flex justify-center">
                              <StatusToggle
                                isActive={referral.status === "active"}
                                onToggle={(next) => handleStatusChange(referral, next ? "active" : "inactive")}
                                size="md"
                              />
                            </div>
                          </td>
                          <td className="px-3 py-1 text-center whitespace-nowrap">
                            <div className="font-semibold text-slate-700 text-[11px]">
                              {formatDate(referral.onboardDate || referral.referralDate || referral.createdAt)}
                            </div>
                          </td>
                          <td className="px-3 py-1 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => { setSelectedReferral(referral); setShowDetailModal(true); }}
                                className="p-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg cursor-pointer"
                                title="View Details"
                              >
                                <FiEye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleEdit(referral)}
                                className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg cursor-pointer"
                                title="Edit"
                              >
                                <FiEdit2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* MOBILE CARD VIEW */}
              <div className="lg:hidden p-3 space-y-3 bg-gray-50/50">
                {currentReferrals.map((referral) => {
                  const name = isDoctorTab ? referral.doctorName || "N/A" : referral.customerName || "N/A";
                  return (
                    <div key={referral._id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                      <div className="flex items-center justify-between gap-2 p-3 border-b border-gray-100 bg-gradient-to-r from-blue-50/60 to-indigo-50/60">
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-slate-800 text-sm truncate">{name}</div>
                          <div className="text-[11px] text-gray-500">
                            {isDoctorTab ? referral.doctorPhone || "N/A" : referral.customerPhone || "N/A"}
                          </div>
                        </div>
                        <StatusToggle
                          isActive={referral.status === "active"}
                          onToggle={(next) => handleStatusChange(referral, next ? "active" : "inactive")}
                          size="sm"
                        />
                      </div>
                      <div className="p-3 space-y-2.5">
                        <div className="grid grid-cols-2 gap-2 text-[11px]">
                          <div>
                            <div className="text-[9px] font-bold uppercase text-gray-400">Organisation</div>
                            <div className="font-semibold text-slate-700 truncate">
                              {isDoctorTab ? referral.doctorOrganization || "N/A" : referral.customerOrganization || "N/A"}
                            </div>
                          </div>
                          {isDoctorTab ? (
                            <div>
                              <div className="text-[9px] font-bold uppercase text-gray-400">Specialization</div>
                              <div className="font-semibold text-slate-700 truncate">
                                {referral.doctorSpecialization || "General"}
                              </div>
                            </div>
                          ) : (
                            <div>
                              <div className="text-[9px] font-bold uppercase text-gray-400">Address</div>
                              <div className="font-semibold text-slate-700 truncate">
                                {referral.customerAddress || "N/A"}
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                          <button
                            onClick={() => { setSelectedReferral(referral); setShowDetailModal(true); }}
                            className="px-3 py-1.5 text-[11px] font-semibold text-indigo-600 bg-indigo-50 rounded-lg"
                          >
                            View
                          </button>
                          <button
                            onClick={() => handleEdit(referral)}
                            className="px-3 py-1.5 text-[11px] font-semibold text-blue-600 bg-blue-50 rounded-lg"
                          >
                            Edit
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* PAGINATION */}
              {totalRecords > 0 && (
                <div className="flex items-center justify-between gap-2 px-4 py-3 border-t border-gray-100 bg-white">
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <span>Show</span>
                    <select
                      value={itemsPerPage}
                      onChange={handleItemsPerPageChange}
                      className="px-2 py-1 border border-gray-300 rounded-lg bg-white text-xs"
                    >
                      {[5, 10, 20, 50, 100].map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                    <span>entries · Showing {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, totalRecords)} of {totalRecords}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="px-2.5 py-1 text-xs font-semibold bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40"
                    >
                      Prev
                    </button>
                    {getPageNumbers().map((p, i) =>
                      p === "..." ? (
                        <span key={`dots-${i}`} className="px-1 text-xs text-gray-400">…</span>
                      ) : (
                        <button
                          key={p}
                          onClick={() => setCurrentPage(p)}
                          className={`px-2.5 py-1 text-xs font-semibold rounded-lg border ${
                            p === currentPage
                              ? "bg-blue-600 text-white border-blue-600"
                              : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                          }`}
                        >
                          {p}
                        </button>
                      )
                    )}
                    <button
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      disabled={currentPage >= totalPages}
                      className="px-2.5 py-1 text-xs font-semibold bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* ADD / EDIT FORM MODAL */}
        {showForm && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100000] flex items-center justify-center p-3 overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[95vh] overflow-hidden flex flex-col">
              <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
                <h2 className="text-base font-bold text-gray-900">
                  {editingId ? `Edit ${referrerLabel}` : `Add New ${referrerLabel}`}
                </h2>
                <button onClick={cancelForm} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100">✕</button>
              </div>
              <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
                {isDoctorTab ? (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Doctor Name *</label>
                        <input name="doctorName" value={formData.doctorName} onChange={handleInputChange} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Organisation *</label>
                        <input name="doctorOrganization" value={formData.doctorOrganization} onChange={handleInputChange} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Phone</label>
                        <input name="doctorPhone" value={formData.doctorPhone} onChange={handleInputChange} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Specialization</label>
                        <input name="doctorSpecialization" value={formData.doctorSpecialization} onChange={handleInputChange} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Address</label>
                        <input name="doctorAddress" value={formData.doctorAddress} onChange={handleInputChange} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                      <input
                        type="checkbox"
                        checked={inHouseMode}
                        onChange={(e) => handleInHouseToggle(e.target.checked)}
                        className="rounded border-gray-300 text-blue-600"
                      />
                      <label className="text-xs font-semibold text-gray-700">In-house doctor (pick from list)</label>
                    </div>
                    {inHouseMode && (
                      <select
                        value={inHouseId}
                        onChange={(e) => handleInHouseSelect(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                      >
                        <option value="">— Select doctor —</option>
                        {inHouseLoading ? (
                          <option>Loading…</option>
                        ) : (
                          inHouseDoctors.map((d) => (
                            <option key={d._id || d.id} value={d._id || d.id}>
                              {d.name || d.doctorName} {d.specialization ? `— ${d.specialization}` : ""}
                            </option>
                          ))
                        )}
                      </select>
                    )}
                  </>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Customer Name *</label>
                      <input name="customerName" value={formData.customerName} onChange={handleInputChange} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Phone *</label>
                      <input name="customerPhone" value={formData.customerPhone} onChange={handleInputChange} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Organisation</label>
                      <input name="customerOrganization" value={formData.customerOrganization} onChange={handleInputChange} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Address</label>
                      <input name="customerAddress" value={formData.customerAddress} onChange={handleInputChange} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-gray-100">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Onboard Date</label>
                    <input type="date" name="onboardDate" value={formData.onboardDate} onChange={handleInputChange} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Status</label>
                    <select name="status" value={formData.status} onChange={handleInputChange} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg">
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Notes</label>
                    <textarea name="referralNotes" value={formData.referralNotes} onChange={handleInputChange} rows={2} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                  <button type="button" onClick={cancelForm} className="px-4 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                    Cancel
                  </button>
                  <button type="submit" disabled={submitting} className="px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-50">
                    {submitting ? "Saving…" : editingId ? "Update" : "Save"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* DETAIL MODAL */}
        {showDetailModal && selectedReferral && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100000] flex items-center justify-center p-3 overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[95vh] overflow-hidden flex flex-col">
              <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
                <h2 className="text-base font-bold text-gray-900">
                  {isDoctorTab ? selectedReferral.doctorName : selectedReferral.customerName}
                </h2>
                <button onClick={() => setShowDetailModal(false)} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100">✕</button>
              </div>
              <div className="flex-1 overflow-y-auto p-5 space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-[10px] font-bold uppercase text-gray-400">Type</div>
                    <div className="font-semibold">{selectedReferral.referralType}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-gray-400">Status</div>
                    <div className="font-semibold capitalize">{selectedReferral.status}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-gray-400">Phone</div>
                    <div className="font-semibold">
                      {isDoctorTab ? selectedReferral.doctorPhone : selectedReferral.customerPhone}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-gray-400">Organisation</div>
                    <div className="font-semibold">
                      {isDoctorTab ? selectedReferral.doctorOrganization : selectedReferral.customerOrganization}
                    </div>
                  </div>
                </div>

                {selectedReferral.referralNotes && (
                  <div className="pt-3 border-t border-gray-100">
                    <p className="text-xs font-bold text-gray-500 uppercase mb-1">Notes</p>
                    <p className="text-xs text-gray-700 whitespace-pre-wrap">{selectedReferral.referralNotes}</p>
                  </div>
                )}
              </div>
              <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-gray-100 bg-gray-50">
                <button onClick={() => setShowDetailModal(false)} className="px-4 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                  Close
                </button>
                <button
                  onClick={() => { setShowDetailModal(false); handleEdit(selectedReferral); }}
                  className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  Edit
                </button>
              </div>
            </div>
          </div>
        )}

        {/* INACTIVE MODAL */}
        {showInactiveModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100000] flex items-center justify-center p-3 overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[95vh] overflow-hidden flex flex-col">
              <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
                <h2 className="text-base font-bold text-gray-900">Inactive {referrerLabelPlural}</h2>
                <button onClick={() => setShowInactiveModal(false)} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100">✕</button>
              </div>
              <div className="flex-1 overflow-y-auto p-5">
                {inactiveLoading ? (
                  <div className="py-8 text-center text-gray-500">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2" />
                    Loading…
                  </div>
                ) : inactiveReferrals.length === 0 ? (
                  <p className="py-8 text-center text-gray-500 text-sm">No inactive {referrerLabelPlural.toLowerCase()}.</p>
                ) : (
                  <div className="space-y-2">
                    {inactiveReferrals.map((r) => {
                      const name = isDoctorTab ? r.doctorName : r.customerName;
                      return (
                        <div key={r._id} className="flex items-center justify-between gap-2 p-3 border border-gray-200 rounded-lg">
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-800 truncate">{name}</div>
                            <div className="text-xs text-gray-500">
                              {isDoctorTab ? r.doctorOrganization : r.customerOrganization}
                            </div>
                          </div>
                          <button
                            onClick={() => handleActivateFromModal(r)}
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
                          >
                            Activate
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}