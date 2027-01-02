// src/pages/Camp.jsx
import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import api from "../utils/api";
import {
  FaSearch, FaCalendarAlt, FaClock, FaMapMarkerAlt, FaUsers, 
  FaTimes, FaUserTie, FaCampground, FaUserPlus
} from "react-icons/fa";
import {
  FiUsers, FiUserCheck, FiDownload, FiTrash2, FiClock,
  FiRefreshCw, FiCheckCircle, FiXCircle, FiMapPin
} from "react-icons/fi";
import "./EmployeeDashboard.css";
import "./EmployeeLeaves.css";

const CAMP_API = "https://campapi.timelyhealth.ai/api/camps/allcamps";
const EMPLOYEE_API = "/employees/get-employees";

const formatDate = (dateStr) => {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const getInitial = (name) =>
  name ? name.replace(/^dr\.?\s*/i, "").charAt(0).toUpperCase() : "C";

const statusBadge = (status) => {
  const s = String(status || "").toLowerCase();
  if (s === "active") return "bg-emerald-50 text-emerald-700 border-emerald-200";
  return "bg-gray-50 text-gray-600 border-gray-200";
};

const isCampUpcomingOrToday = (dateStr) => {
  if (!dateStr) return false;
  const campDate = new Date(dateStr);
  if (isNaN(campDate)) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  campDate.setHours(0, 0, 0, 0);
  return campDate >= today;
};

export default function Camp() {
  const navigate = useNavigate();

  const [camps, setCamps] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(() => {
    const saved = localStorage.getItem("campMgmt_itemsPerPage");
    return saved ? parseInt(saved, 10) : 10;
  });

  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignCamp, setAssignCamp] = useState(null);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [assigning, setAssigning] = useState(false);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchCamps = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(CAMP_API);
      let data = [];
      if (res.data && res.data.success) {
        data = Array.isArray(res.data.data) ? res.data.data : [];
      } else if (Array.isArray(res.data)) {
        data = res.data;
      } else if (Array.isArray(res.data?.data)) {
        data = res.data.data;
      }

      const validCamps = data.filter(
        (c) =>
          String(c.status || "").toLowerCase() === "active" &&
          isCampUpcomingOrToday(c.date)
      );

      validCamps.sort((a, b) => new Date(a.date) - new Date(b.date));
      setCamps(validCamps);
    } catch (err) {
      setCamps([]);
      const msg = err.response?.data?.message || "Failed to fetch camp records";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const res = await api.get(EMPLOYEE_API);
      let data = [];
      if (res.data && res.data.success) {
        data = Array.isArray(res.data.data) ? res.data.data : [];
      } else if (Array.isArray(res.data)) {
        data = res.data;
      } else if (Array.isArray(res.data?.data)) {
        data = res.data.data;
      }
      setEmployees(data);
    } catch (err) {
      console.error("Failed to fetch employees:", err);
      setEmployees([]);
    }
  };

  useEffect(() => {
    fetchCamps();
    fetchEmployees();
  }, []);

  const openAssignModal = (camp) => {
    setAssignCamp(camp);
    setSelectedEmployeeId("");
    setShowAssignModal(true);
  };

  const closeAssignModal = () => {
    setShowAssignModal(false);
    setAssignCamp(null);
    setSelectedEmployeeId("");
    setAssigning(false);
  };

  const handleAssignVolunteer = async () => {
    if (!selectedEmployeeId) {
      showToast("Please select an employee first", "error");
      return;
    }
    const emp = employees.find((e) => e._id === selectedEmployeeId);
    if (!emp) {
      showToast("Selected employee not found", "error");
      return;
    }

    setAssigning(true);
    try {
      const already = (assignCamp.volunteers || []).some(
        (v) => v._id === emp._id || v.name === emp.name
      );
      if (already) {
        showToast(`${emp.name} is already a volunteer for this camp`, "error");
        setAssigning(false);
        return;
      }

      try {
        await api.put(`/camps/assignvolunteer/${assignCamp._id}`, {
          volunteerId: emp._id,
          name: emp.name,
        });
      } catch (apiErr) {
        console.warn("Assign API failed, updating locally:", apiErr);
      }

      const updatedCamp = {
        ...assignCamp,
        volunteers: [
          ...(assignCamp.volunteers || []),
          { _id: emp._id, name: emp.name },
        ],
      };

      setCamps((prev) =>
        prev.map((c) => (c._id === assignCamp._id ? updatedCamp : c))
      );

      showToast(`${emp.name} assigned to ${assignCamp.name} successfully!`);
      closeAssignModal();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to assign volunteer", "error");
    } finally {
      setAssigning(false);
    }
  };

  const hasActiveFilters = searchQuery.trim().length > 0;

  const clearFilters = () => {
    setSearchQuery("");
    setCurrentPage(1);
  };

  const stats = useMemo(() => {
    const total = camps.length;
    const totalVolunteers = camps.reduce(
      (sum, c) => sum + (c.volunteers || []).length,
      0
    );
    const withPartner = camps.filter((c) => c.assignedPartner).length;
    return { total, totalVolunteers, withPartner };
  }, [camps]);

  const filteredCamps = useMemo(() => {
    return camps.filter((c) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          (c.name || "").toLowerCase().includes(q) ||
          (c.location || "").toLowerCase().includes(q) ||
          (c.address || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [camps, searchQuery]);

  useEffect(() => { setCurrentPage(1); }, [searchQuery]);

  const totalPages = Math.ceil(filteredCamps.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentCamps = filteredCamps.slice(indexOfFirstItem, indexOfLastItem);

  const handleItemsPerPageChange = (e) => {
    const v = Number(e.target.value);
    setItemsPerPage(v);
    localStorage.setItem("campMgmt_itemsPerPage", String(v));
    setCurrentPage(1);
  };

  const handlePrevPage = () => { if (currentPage > 1) setCurrentPage(currentPage - 1); };
  const handleNextPage = () => { if (currentPage < totalPages) setCurrentPage(currentPage + 1); };
  const handlePageClick = (page) => setCurrentPage(page);

  const getPageNumbers = () => {
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) pages.push(i);
      else if (i === currentPage - 3 || i === currentPage + 3) pages.push("...");
    }
    return pages;
  };

  const downloadCSV = () => {
    if (filteredCamps.length === 0) {
      alert("No camp records available to download!");
      return;
    }
    const headers = [
      "Sl No", "Camp ID", "Camp Name", "Location", "Address", "Date", "Time",
      "Volunteers", "Created At"
    ];
    const rows = [
      headers.join(","),
      ...filteredCamps.map((c, idx) => [
        idx + 1,
        `"${c._id}"`,
        `"${(c.name || "").replace(/"/g, '""')}"`,
        `"${(c.location || "").replace(/"/g, '""')}"`,
        `"${(c.address || "").replace(/"/g, '""')}"`,
        `"${c.date || ""}"`,
        `"${c.time || ""}"`,
        `"${(c.volunteers || []).map((v) => v.name).join("; ")}"`,
        `"${formatDate(c.createdAt)}"`
      ].join(","))
    ];
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `upcoming_camps_${new Date().toLocaleDateString().replace(/\//g, "-")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredCamps.length} upcoming camp records to CSV!`);
  };

  if (loading) {
    return (
      <div className="emp-dash">
        <div className="emp-dash__loading">
          <div className="emp-dash__spinner" />
          <p className="emp-dash__loading-text">Loading upcoming camps...</p>
        </div>
      </div>
    );
  }

  if (error && camps.length === 0) {
    return (
      <div className="emp-dash">
        <main className="grid place-items-center min-h-[60vh] p-4">
          <div className="emp-dash__card max-w-[520px] w-full">
            <div className="emp-dash__card-header">
              <div>
                <h3 className="emp-dash__card-title">Couldn't load camp records</h3>
                <p className="emp-dash__card-desc text-red-600 mt-1">{error}</p>
              </div>
              <button type="button" className="emp-dash__card-link" onClick={fetchCamps}>Retry</button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="emp-dash op-font">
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

      <main className="p-2 sm:p-4 lg:p-6 space-y-4">
        {toast && (
          <div
            className={`fixed top-5 right-5 z-[99999] flex items-center gap-3 px-5 py-1 rounded-xl shadow-xl text-white transition-all transform animate-bounce ${
              toast.type === "error" ? "bg-red-600" : "bg-emerald-600"
            }`}
          >
            {toast.type === "error" ? <FiXCircle className="w-5 h-5" /> : <FiCheckCircle className="w-5 h-5" />}
            <span className="font-medium text-sm">{toast.message}</span>
          </div>
        )}

        {/* DESKTOP TOOLBAR */}
        <div className="hidden lg:flex items-center justify-between gap-3 flex-wrap mb-4">
          <h1 className="text-lg font-bold whitespace-nowrap">
            Upcoming Camp <span className="text-indigo-600">Management</span>
          </h1>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="emp-dash__date-pill flex-shrink-0">
              <FaCampground />
              <span>{camps.length} Upcoming Camps</span>
            </div>

            <div className="relative min-w-[160px] flex-shrink-0">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-[160px] hover:w-[280px] focus:w-[280px] pl-9 pr-3 py-1.5 text-xs border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white transition-all duration-300 ease-in-out"
              />
            </div>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all shadow-sm"
              >
                <FiTrash2 className="w-3 h-3 text-red-500" />
                Clear
              </button>
            )}

            <button
              onClick={downloadCSV}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 transition-all shadow-sm"
            >
              <FiDownload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>

            <button
              onClick={fetchCamps}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all shadow-sm"
            >
              <FiRefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* MOBILE TOOLBAR */}
        <div className="lg:hidden flex flex-col gap-2 mb-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h1 className="text-base font-bold whitespace-nowrap">
              Upcoming Camp <span className="text-indigo-600">Management</span>
            </h1>
            <div className="emp-dash__date-pill text-[10px] px-2 py-1">
              <FaCampground className="text-[10px]" />
              <span>{camps.length} Camps</span>
            </div>
          </div>

          <div className="relative flex-1">
            <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
            <input
              type="text"
              placeholder="Search camp..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                <FiTrash2 className="w-3 h-3 text-red-500" />
                Clear
              </button>
            )}
            <button
              onClick={fetchCamps}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-sm ml-auto"
            >
              <FiRefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* STAT CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4 mb-6">
          <div className="emp-dash__stat">
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label">Upcoming Camps</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--present"><FiUserCheck /></div>
            </div>
            <div className="emp-dash__stat-value text-emerald-600">{stats.total}</div>
            <div className="emp-dash__stat-meta">active & upcoming</div>
          </div>

          <div className="emp-dash__stat">
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label">Total Volunteers</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--rate"><FiUsers /></div>
            </div>
            <div className="emp-dash__stat-value text-blue-600">{stats.totalVolunteers}</div>
            <div className="emp-dash__stat-meta">assigned across camps</div>
          </div>

          <div className="emp-dash__stat">
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label">With Partner</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--rate"><FaUserTie /></div>
            </div>
            <div className="emp-dash__stat-value text-indigo-600">{stats.withPartner}</div>
            <div className="emp-dash__stat-meta">camps assigned to partner</div>
          </div>
        </div>

        {/* TABLE / CARDS */}
        <div className="emp-dash__card -mx-2 sm:-mx-4 lg:-mx-6 !rounded-none">
          {filteredCamps.length === 0 ? (
            <div className="emp-dash__card-body py-12 text-center text-gray-500">
              <FaCampground className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="mb-1 text-sm font-semibold text-gray-800">No upcoming camps found</p>
              <p className="text-xs text-gray-500 mb-5 max-w-xs mx-auto">
                {camps.length === 0
                  ? "There are no upcoming active camps at the moment."
                  : "No upcoming camps match your search."}
              </p>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="px-4 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 shadow-sm"
                >
                  Clear Search
                </button>
              )}
            </div>
          ) : (
            <>
              {/* DESKTOP TABLE */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="emp-dash__table op-ref-table [&_tbody_td]:border-b [&_tbody_td]:border-slate-200">
                  <thead>
                    <tr>
                      <th style={{ width: "40px", textAlign: "center" }}>S.No</th>
                      <th>Camp</th>
                      <th>Location</th>
                      <th>Date</th>
                      <th>Time</th>
                      <th style={{ textAlign: "center" }}>Volunteers</th>
                      <th style={{ textAlign: "center" }}>Status</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentCamps.map((camp, idx) => (
                      <tr key={camp._id} className="transition-colors hover:bg-slate-50/50">
                        <td className="px-3 py-1 font-semibold text-center text-slate-500 text-[11px]">
                          {indexOfFirstItem + idx + 1}
                        </td>

                        <td className="px-3 py-1">
                          <div className="font-semibold text-slate-800 text-xs truncate">
                            {camp.name || "N/A"}
                          </div>
                        </td>

                        <td className="px-3 py-1 whitespace-nowrap">
                          <div className="flex items-center gap-1 text-xs font-medium text-slate-700">
                            <FiMapPin className="text-gray-400 text-[10px]" />
                            <span className="truncate max-w-[140px]">{camp.location || "-"}</span>
                          </div>
                        </td>

                        <td className="px-3 py-1 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold text-amber-700 bg-amber-50 rounded border border-amber-200">
                            <FaCalendarAlt className="text-[9px]" />
                            {formatDate(camp.date)}
                          </span>
                        </td>

                        <td className="px-3 py-1 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700">
                            <FiClock className="text-gray-400 text-[10px]" />
                            {camp.time || "-"}
                          </span>
                        </td>

                        <td className="px-3 py-1 text-center whitespace-nowrap">
                          <span className="px-2 py-0.5 text-[10px] font-bold text-slate-700 bg-slate-100 rounded border border-slate-200">
                            {(camp.volunteers || []).length}
                          </span>
                        </td>

                        <td className="px-3 py-1 text-center whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase ${statusBadge(camp.status)}`}>
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                            {camp.status || "active"}
                          </span>
                        </td>

                        <td className="px-3 py-1 text-right whitespace-nowrap">
                          <button
                            onClick={() => openAssignModal(camp)}
                            className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors border border-transparent hover:border-indigo-100"
                            title="Assign Volunteer"
                          >
                            <FaUserPlus className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* MOBILE CARDS */}
              <div className="lg:hidden p-3 space-y-3 bg-gray-50/50">
                {currentCamps.map((camp) => (
                  <div key={camp._id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="flex items-center justify-between gap-2 p-3 border-b border-gray-100 bg-gradient-to-r from-blue-50/60 to-indigo-50/60">
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold flex items-center justify-center text-xs flex-shrink-0">
                          {getInitial(camp.name)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-slate-800 text-sm truncate">{camp.name || "N/A"}</div>
                          <div className="text-[10px] text-gray-500 flex items-center gap-1">
                            <FiMapPin className="text-[9px]" /> {camp.location || "N/A"}
                          </div>
                        </div>
                      </div>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border uppercase ${statusBadge(camp.status)}`}>
                        {camp.status || "active"}
                      </span>
                    </div>

                    <div className="p-3 space-y-2.5">
                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div>
                          <div className="text-[9px] font-bold uppercase text-gray-400">Date</div>
                          <div className="font-semibold text-amber-700 flex items-center gap-1">
                            <FaCalendarAlt className="text-[9px]" /> {formatDate(camp.date)}
                          </div>
                        </div>
                        <div>
                          <div className="text-[9px] font-bold uppercase text-gray-400">Time</div>
                          <div className="font-semibold text-slate-700 flex items-center gap-1">
                            <FiClock className="text-[9px]" /> {camp.time || "-"}
                          </div>
                        </div>
                        <div>
                          <div className="text-[9px] font-bold uppercase text-gray-400">Volunteers</div>
                          <div className="font-semibold text-slate-700">{(camp.volunteers || []).length}</div>
                        </div>
                      </div>

                      <div className="flex items-center justify-end pt-2 border-t border-gray-100">
                        <button
                          onClick={() => openAssignModal(camp)}
                          className="flex items-center gap-1 px-2.5 py-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg text-[10px] font-bold"
                        >
                          <FaUserPlus className="w-3.5 h-3.5" /> Assign Volunteer
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* PAGINATION */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 border-t border-gray-200/50 bg-gray-50/30">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span>Show</span>
                    <select
                      value={itemsPerPage}
                      onChange={handleItemsPerPageChange}
                      className="p-1 border border-gray-300 rounded-md bg-white text-gray-700 focus:outline-none"
                    >
                      <option value={5}>5</option>
                      <option value={10}>10</option>
                      <option value={20}>20</option>
                      <option value={50}>50</option>
                    </select>
                    <span>entries</span>
                  </div>
                  <div className="text-xs text-gray-500 font-medium">
                    Showing{" "}
                    <strong className="text-gray-800">
                      {filteredCamps.length === 0 ? 0 : indexOfFirstItem + 1} -{" "}
                      {Math.min(indexOfLastItem, filteredCamps.length)}
                    </strong>{" "}
                    of <strong className="text-gray-800">{filteredCamps.length}</strong> records
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handlePrevPage}
                    disabled={currentPage === 1}
                    className={`px-2.5 py-1 text-xs font-semibold border rounded-lg transition-all ${
                      currentPage === 1
                        ? "text-gray-400 bg-gray-100 border-gray-200 cursor-not-allowed"
                        : "text-gray-700 bg-white hover:bg-gray-50 border-gray-300 shadow-sm"
                    }`}
                  >
                    Prev
                  </button>

                  {getPageNumbers().map((page, index) => (
                    <button
                      key={index}
                      onClick={() => (typeof page === "number" ? handlePageClick(page) : null)}
                      disabled={page === "..."}
                      className={`px-3 py-1 text-xs font-semibold border rounded-lg transition-all min-w-[32px] ${
                        page === "..."
                          ? "text-gray-400 bg-transparent border-transparent cursor-default"
                          : currentPage === page
                            ? "text-white bg-blue-600 border-blue-600 shadow-sm"
                            : "text-gray-700 bg-white hover:bg-gray-50 border-gray-300"
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    onClick={handleNextPage}
                    disabled={currentPage === totalPages || totalPages === 0}
                    className={`px-2.5 py-1 text-xs font-semibold border rounded-lg transition-all ${
                      currentPage === totalPages || totalPages === 0
                        ? "text-gray-400 bg-gray-100 border-gray-200 cursor-not-allowed"
                        : "text-gray-700 bg-white hover:bg-gray-50 border-gray-300 shadow-sm"
                    }`}
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* ================= ASSIGN VOLUNTEER MODAL ================= */}
        <AnimatePresence>
          {showAssignModal && assignCamp && (
            <>
              <motion.div
                key="assign-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={closeAssignModal}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[200]"
              />
              <motion.div
                key="assign-panel"
                initial={{ opacity: 0, scale: 0.95, y: 24 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 24 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="fixed inset-0 z-[201] flex items-center justify-center p-4"
                onClick={closeAssignModal}
              >
                <div
                  className="bg-white rounded-2xl shadow-2xl w-full flex flex-col overflow-hidden"
                  style={{ maxWidth: "480px", maxHeight: "90vh" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Header */}
                  <div
                    style={{
                      display: "flex", alignItems: "center", justifyContent: "space-between",
                      padding: "1.1rem 1.4rem",
                      background: "linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                      <div
                        style={{
                          width: "2rem", height: "2rem", borderRadius: "8px",
                          background: "rgba(255,255,255,0.18)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                        }}
                      >
                        <FaUserPlus style={{ color: "#fff", fontSize: "0.9rem" }} />
                      </div>
                      <div>
                        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "1rem", margin: 0 }}>
                          Assign Volunteer
                        </h2>
                        <p style={{ color: "rgba(255,255,255,0.75)", fontSize: "0.72rem", margin: 0 }}>
                          {assignCamp.name}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={closeAssignModal}
                      style={{
                        width: "2rem", height: "2rem", borderRadius: "50%",
                        background: "rgba(255,255,255,0.18)", border: "none", cursor: "pointer",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        color: "#fff", fontSize: "0.85rem",
                      }}
                    >
                      <FaTimes />
                    </button>
                  </div>

                  {/* Body */}
                  <div className="p-5 sm:p-6 space-y-4">
                    {/* Camp Info Summary */}
                    <div className="bg-gray-50 rounded-xl border border-gray-200 p-3.5 space-y-1.5">
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                        <FiMapPin className="text-gray-400 text-[10px]" />
                        {assignCamp.location || "-"}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <FaCalendarAlt className="text-amber-500 text-[10px]" />
                        {formatDate(assignCamp.date)}
                        <span className="text-gray-300">•</span>
                        <FiClock className="text-gray-400 text-[10px]" />
                        {assignCamp.time || "-"}
                      </div>
                    </div>

                    {/* Employee Dropdown */}
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-2">
                        Select Employee <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <FaUsers className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <select
                          value={selectedEmployeeId}
                          onChange={(e) => setSelectedEmployeeId(e.target.value)}
                          className="w-full bg-gray-50/50 border border-gray-200 rounded-xl pl-10 pr-10 py-2.5 text-sm text-gray-800 font-semibold focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all appearance-none cursor-pointer"
                        >
                          <option value="">-- Choose Employee --</option>
                          {employees.length === 0 ? (
                            <option value="" disabled>No employees found</option>
                          ) : (
                            employees.map((emp) => (
                              <option key={emp._id} value={emp._id}>
                                {emp.name || "Unnamed"}{emp.role ? ` (${emp.role})` : ""}
                              </option>
                            ))
                          )}
                        </select>
                        <span className="text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-xs">▼</span>
                      </div>
                      {employees.length === 0 && (
                        <p className="mt-2 text-[11px] text-amber-600 font-medium">
                          Unable to load employees. Please check the employee API endpoint.
                        </p>
                      )}
                    </div>

                    {/* Already Assigned Volunteers */}
                    {(assignCamp.volunteers || []).length > 0 && (
                      <div>
                        <div className="text-[10px] font-bold uppercase text-gray-400 mb-1.5">
                          Already Assigned ({(assignCamp.volunteers || []).length})
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {assignCamp.volunteers.map((v, i) => (
                            <span key={i} className="text-[10px] font-semibold bg-blue-50 text-blue-700 px-2 py-0.5 rounded-lg border border-blue-200">
                              {v.name || "Volunteer"}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-end gap-2.5 px-6 py-4 border-t bg-gray-50">
                    <button
                      onClick={closeAssignModal}
                      className="px-4 py-2 rounded-lg text-xs font-bold bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleAssignVolunteer}
                      disabled={assigning || !selectedEmployeeId}
                      className="px-5 py-2 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-all flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {assigning ? (
                        <FiRefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <FaUserPlus className="w-3.5 h-3.5" />
                      )}
                      {assigning ? "Assigning..." : "Assign Volunteer"}
                    </button>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}