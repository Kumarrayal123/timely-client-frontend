// components/EmployeeLocations.js
import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import CountUp from 'react-countup';
import {
  FaMapMarkerAlt, FaUser, FaPhone, FaEnvelope, FaIdCard,
  FaBuilding, FaSearch, FaSync, FaExternalLinkAlt,
  FaUsers, FaMapPin, FaEye, FaCopy, FaCheckCircle,
  FaClock, FaGlobe, FaUserCheck, FaLocationArrow,
  FaCalendarCheck, FaHistory, FaSignInAlt, FaSignOutAlt,
  FaUserPlus, FaArrowRight, FaDirections, FaEye as FaEyeIcon,
  FaFilter, FaTimes, FaChevronUp, FaChevronDown,
  FaChevronLeft, FaChevronRight, FaAngleDoubleLeft, FaAngleDoubleRight,
  FaSortAmountDown, FaSortAmountUp, FaSlidersH, FaUndo,
  FaBuilding as FaBuildingIcon, FaBriefcase, FaUserTie, FaWifi,
  FaExclamationTriangle, FaDownload, FaRegClock
} from 'react-icons/fa';
import {
  FiCalendar, FiRefreshCw, FiInfo, FiAlertCircle, FiSearch,
  FiTrash2, FiX, FiMapPin, FiUsers, FiChevronLeft,
  FiChevronRight, FiFilter, FiMoreHorizontal
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import axios from 'axios';
import "./EmployeeList.css";
import "./EmployeeDashboard.css";

const API_BASE_URL = 'https://clientapi.timelyhealth.ai';
const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

export default function EmployeeLocations() {
  const [employees, setEmployees] = useState([]);
  const [clientId, setClientId] = useState("");   // ✅ ADD
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({ total: 0, withAddress: 0, withoutAddress: 0 });

  // ─── Filter State ───
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEmployee, setFilterEmployee] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [filterStatus, setFilterStatus] = useState(''); // online | away | no-location
  const [filterLocationType, setFilterLocationType] = useState(''); // any | login | checkin | checkout | none
  const [filterHasAddress, setFilterHasAddress] = useState(''); // any | yes | no
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // ─── Sorting ───
  const [sortBy, setSortBy] = useState('name'); // name | id | lastActivity | department
  const [sortOrder, setSortOrder] = useState('asc'); // asc | desc

  // ─── Pagination ───
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // ─── UI State ───
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');
  const [addressPopup, setAddressPopup] = useState({ show: false, address: '', label: '' });

  const saveStatusTimeoutRef = useRef(null);

  const showSaveStatus = (msg) => {
    setSaveStatus(msg);
    clearTimeout(saveStatusTimeoutRef.current);
    saveStatusTimeoutRef.current = setTimeout(() => setSaveStatus(''), 3500);
  };

 const fetchEmployeeLocations = async (cid = clientId) => {
  try {
    setLoading(true);
    setError('');
    if (!cid) return;   // ✅ clientId ready hone tak wait

    const response = await axios.get(`${API_BASE_URL}/api/employees/employee-locations`, {
      params: { clientId: cid }
    });
    if (response.data.success) {
      setEmployees(response.data.employees || []);
      setStats(response.data.stats || { total: 0, withAddress: 0, withoutAddress: 0 });
      toast.success(`Loaded ${response.data.employees?.length || 0} employee locations`);
    } else {
      setError(response.data.message || 'Failed to fetch employee locations');
      toast.error(response.data.message || 'Failed to fetch employee locations');
    }
  } catch (err) {
    console.error('❌ Error fetching employee locations:', err);
    setError(err.response?.data?.message || 'Error fetching employee locations. Please try again.');
    toast.error('Failed to load employee locations');
  } finally {
    setLoading(false);
  }
};

// ✅ Step 1: clientId resolve karo
useEffect(() => {
  let cid = localStorage.getItem("clientId") || localStorage.getItem("client_id") || "";

  if (!cid) {
    try {
      const userStr = localStorage.getItem("user");
      if (userStr) {
        const user = JSON.parse(userStr);
        cid = user.clientId || user.client_id || user.client?._id || user.client?.id || "";
      }
    } catch (e) { console.warn("user parse failed", e); }
  }

  if (!cid) {
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("authToken");
      if (token) {
        const payload = JSON.parse(atob(token.split('.')[1]));
        cid = payload.clientId || payload.client_id || "";
      }
    } catch (e) { console.warn("token parse failed", e); }
  }

  console.log("✅ EmployeeLocations clientId:", cid);
  if (cid) setClientId(cid);
}, []);

// ✅ Step 2: clientId ready hone pe fetch karo
useEffect(() => {
  if (clientId) fetchEmployeeLocations(clientId);
}, [clientId]);



  // ─── Derived filter options ───
  const departments = useMemo(
    () => [...new Set(employees.map((e) => e.department).filter(Boolean))].sort(),
    [employees]
  );
  const roles = useMemo(
    () => [...new Set(employees.map((e) => e.role).filter(Boolean))].sort(),
    [employees]
  );

  // ─── Filter + Sort Logic ───
  const filteredEmployees = useMemo(() => {
    let result = [...employees];

    // Search
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      result = result.filter(
        (emp) =>
          emp.name?.toLowerCase().includes(term) ||
          emp.employeeId?.toLowerCase().includes(term) ||
          emp.email?.toLowerCase().includes(term) ||
          emp.phone?.toLowerCase().includes(term)
      );
    }

    // Employee dropdown
    if (filterEmployee) {
      result = result.filter((emp) => emp._id === filterEmployee);
    }

    // Department
    if (filterDepartment) {
      result = result.filter((emp) => emp.department === filterDepartment);
    }

    // Role
    if (filterRole) {
      result = result.filter((emp) => emp.role === filterRole);
    }

    // Status
    if (filterStatus) {
      result = result.filter((emp) => {
        const hasLoc = !!(emp.latitude && emp.longitude);
        if (filterStatus === 'no-location') return !hasLoc;
        if (!hasLoc) return false;
        const latest =
          emp.lastCheckOutLocation?.timestamp ||
          emp.lastCheckInLocation?.timestamp ||
          emp.lastLoginLocation?.timestamp;
        const isRecent = latest && new Date() - new Date(latest) < 600000;
        return filterStatus === 'online' ? isRecent : !isRecent;
      });
    }

    // Location type
    if (filterLocationType) {
      result = result.filter((emp) => {
        const hasLogin = !!emp.lastLoginLocation?.timestamp;
        const hasCheckIn = !!emp.lastCheckInLocation?.timestamp;
        const hasCheckOut = !!emp.lastCheckOutLocation?.timestamp;
        switch (filterLocationType) {
          case 'login': return hasLogin;
          case 'checkin': return hasCheckIn;
          case 'checkout': return hasCheckOut;
          case 'none': return !hasLogin && !hasCheckIn && !hasCheckOut;
          default: return true;
        }
      });
    }

    // Has address
    if (filterHasAddress) {
      result = result.filter((emp) => {
        const hasAnyAddress =
          !!emp.address ||
          !!emp.lastLoginLocation?.address ||
          !!emp.lastCheckInLocation?.address ||
          !!emp.lastCheckOutLocation?.address;
        return filterHasAddress === 'yes' ? hasAnyAddress : !hasAnyAddress;
      });
    }

    // Single date filter
    if (filterDate) {
      const sel = new Date(filterDate);
      sel.setHours(0, 0, 0, 0);
      const next = new Date(sel);
      next.setDate(next.getDate() + 1);
      result = result.filter((emp) => {
        const dates = [
          emp.lastLoginLocation?.timestamp,
          emp.lastCheckInLocation?.timestamp,
          emp.lastCheckOutLocation?.timestamp,
        ].filter(Boolean).map((d) => new Date(d));
        return dates.some((d) => d >= sel && d < next);
      });
    }

    // Date range
    if (dateRange.start || dateRange.end) {
      const start = dateRange.start ? new Date(dateRange.start) : null;
      const end = dateRange.end ? new Date(dateRange.end) : null;
      if (start) start.setHours(0, 0, 0, 0);
      if (end) {
        end.setHours(0, 0, 0, 0);
        end.setDate(end.getDate() + 1);
      }
      result = result.filter((emp) => {
        const dates = [
          emp.lastLoginLocation?.timestamp,
          emp.lastCheckInLocation?.timestamp,
          emp.lastCheckOutLocation?.timestamp,
        ].filter(Boolean).map((d) => new Date(d));
        return dates.some((d) => {
          if (start && d < start) return false;
          if (end && d >= end) return false;
          return true;
        });
      });
    }

    // Sort
    const getLatestTimestamp = (emp) => {
      const ts = [
        emp.lastCheckOutLocation?.timestamp,
        emp.lastCheckInLocation?.timestamp,
        emp.lastLoginLocation?.timestamp,
      ].filter(Boolean).map((d) => new Date(d).getTime());
      return ts.length ? Math.max(...ts) : 0;
    };
    result.sort((a, b) => {
      let cmp = 0;
      switch (sortBy) {
        case 'id':
          cmp = (a.employeeId || '').localeCompare(b.employeeId || '');
          break;
        case 'department':
          cmp = (a.department || '').localeCompare(b.department || '');
          break;
        case 'lastActivity':
          cmp = getLatestTimestamp(a) - getLatestTimestamp(b);
          break;
        case 'name':
        default:
          cmp = (a.name || '').localeCompare(b.name || '');
      }
      return sortOrder === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [
    employees, searchTerm, filterEmployee, filterDepartment, filterRole,
    filterStatus, filterLocationType, filterHasAddress, filterDate,
    dateRange, sortBy, sortOrder,
  ]);

  // ─── Reset page when filters change ───
  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchTerm, filterEmployee, filterDepartment, filterRole, filterStatus,
    filterLocationType, filterHasAddress, filterDate, dateRange, pageSize,
  ]);

  // ─── Pagination ───
  const totalPages = Math.max(1, Math.ceil(filteredEmployees.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedEmployees = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredEmployees.slice(start, start + pageSize);
  }, [filteredEmployees, safePage, pageSize]);

  const goToPage = (page) => {
    const clamped = Math.max(1, Math.min(totalPages, page));
    setCurrentPage(clamped);
    // scroll table into view smoothly
    document.getElementById('location-table-top')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // ─── Generate page number buttons ───
  const pageNumbers = useMemo(() => {
    const pages = [];
    const maxButtons = 5;
    let start = Math.max(1, safePage - Math.floor(maxButtons / 2));
    let end = Math.min(totalPages, start + maxButtons - 1);
    if (end - start + 1 < maxButtons) start = Math.max(1, end - maxButtons + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }, [safePage, totalPages]);

  // ─── Helpers ───
  const openDetails = (employee) => {
    setSelectedEmployee(employee);
    setShowDetails(true);
    document.body.style.overflow = 'hidden';
  };
  const closeDetails = () => {
    setShowDetails(false);
    setSelectedEmployee(null);
    document.body.style.overflow = 'auto';
  };
  const openInGoogleMaps = (lat, lng) =>
    window.open(`https://www.google.com/maps?q=${lat},${lng}`, '_blank');
  const redirectToLocation = (lat, lng, name) => {
    setRedirecting(true);
    window.open(`https://www.google.com/maps/dir//${lat},${lng}/@${lat},${lng},15z`, '_blank');
    showSaveStatus(`📍 Redirecting to ${name}'s location...`);
    setTimeout(() => setRedirecting(false), 2000);
  };
  const goToLocation = (lat, lng, label) => {
    if (lat && lng) {
      window.open(`https://www.google.com/maps/dir//${lat},${lng}/@${lat},${lng},15z`, '_blank');
      toast.success(`📍 Navigating to ${label} location`);
    } else {
      toast.warning('Location not available');
    }
  };
  const showAddressPopup = (address, label) => {
    if (address) setAddressPopup({ show: true, address, label });
    else toast.info('Address not available');
  };
  const closeAddressPopup = () => setAddressPopup({ show: false, address: '', label: '' });
  const copyToClipboard = (text) =>
    navigator.clipboard
      .writeText(text)
      .then(() => {
        showSaveStatus('📋 Address copied to clipboard!');
        toast.success('Address copied!');
      })
      .catch(() => toast.warning('Failed to copy'));

  const clearFilters = () => {
    setSearchTerm('');
    setFilterEmployee('');
    setFilterDate('');
    setFilterDepartment('');
    setFilterRole('');
    setFilterStatus('');
    setFilterLocationType('');
    setFilterHasAddress('');
    setDateRange({ start: '', end: '' });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit', hour12: true,
    });
  };

  const formatTimeAgo = (dateString) => {
    if (!dateString) return '-';
    const diff = Math.floor((new Date() - new Date(dateString)) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)} days ago`;
    return formatDateTime(dateString);
  };

  const getStatusBadge = (employee) => {
    if (employee.latitude && employee.longitude) {
      const latest =
        employee.lastCheckOutLocation?.timestamp ||
        employee.lastCheckInLocation?.timestamp ||
        employee.lastLoginLocation?.timestamp;
      const isRecent = latest && new Date() - new Date(latest) < 600000;
      if (isRecent) {
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-green-50 text-green-700 border border-green-200">
            <span className="w-1.5 h-1.5 mr-1 bg-green-500 rounded-full animate-pulse"></span>
            Online
          </span>
        );
      }
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
          <span className="w-1.5 h-1.5 mr-1 bg-amber-500 rounded-full"></span>
          Away
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gray-50 text-gray-500 border border-gray-200">
        <span className="w-1.5 h-1.5 mr-1 bg-gray-400 rounded-full"></span>
        No Location
      </span>
    );
  };

  const getInitials = (name) => {
    if (!name) return '?';
    const parts = name.split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    return name.substring(0, 2).toUpperCase();
  };

  const getAvatarColor = (name) => {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
      '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
      '#F8C471', '#82E0AA', '#F1948A', '#85929E', '#73C6B6',
    ];
    let hash = 0;
    for (let i = 0; i < (name?.length || 0); i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
  };

  const getActiveFilterCount = () => {
    let count = 0;
    if (searchTerm) count++;
    if (filterEmployee) count++;
    if (filterDate) count++;
    if (filterDepartment) count++;
    if (filterRole) count++;
    if (filterStatus) count++;
    if (filterLocationType) count++;
    if (filterHasAddress) count++;
    if (dateRange.start || dateRange.end) count++;
    return count;
  };

  const activeFilterChips = useMemo(() => {
    const chips = [];
    if (searchTerm) chips.push({ key: 'search', label: `Search: ${searchTerm}`, onClear: () => setSearchTerm('') });
    if (filterEmployee) {
      const emp = employees.find((e) => e._id === filterEmployee);
      chips.push({ key: 'emp', label: `Employee: ${emp?.name || 'Unknown'}`, onClear: () => setFilterEmployee('') });
    }
    if (filterDepartment) chips.push({ key: 'dept', label: `Dept: ${filterDepartment}`, onClear: () => setFilterDepartment('') });
    if (filterRole) chips.push({ key: 'role', label: `Role: ${filterRole}`, onClear: () => setFilterRole('') });
    if (filterStatus) chips.push({ key: 'status', label: `Status: ${filterStatus}`, onClear: () => setFilterStatus('') });
    if (filterLocationType) chips.push({ key: 'loc', label: `Location: ${filterLocationType}`, onClear: () => setFilterLocationType('') });
    if (filterHasAddress) chips.push({ key: 'addr', label: `Address: ${filterHasAddress}`, onClear: () => setFilterHasAddress('') });
    if (filterDate) chips.push({ key: 'date', label: `Date: ${filterDate}`, onClear: () => setFilterDate('') });
    if (dateRange.start || dateRange.end)
      chips.push({
        key: 'range',
        label: `Range: ${dateRange.start || '…'} → ${dateRange.end || '…'}`,
        onClear: () => setDateRange({ start: '', end: '' }),
      });
    return chips;
  }, [searchTerm, filterEmployee, filterDepartment, filterRole, filterStatus, filterLocationType, filterHasAddress, filterDate, dateRange, employees]);

  // ─── CSV export ───
  const exportCSV = () => {
    try {
      const headers = ['Name', 'Employee ID', 'Department', 'Role', 'Email', 'Phone', 'Login', 'Check-In', 'Check-Out', 'Status'];
      const rows = filteredEmployees.map((emp) => [
        emp.name || '',
        emp.employeeId || '',
        emp.department || '',
        emp.role || '',
        emp.email || '',
        emp.phone || '',
        emp.lastLoginLocation?.timestamp ? formatDateTime(emp.lastLoginLocation.timestamp) : '',
        emp.lastCheckInLocation?.timestamp ? formatDateTime(emp.lastCheckInLocation.timestamp) : '',
        emp.lastCheckOutLocation?.timestamp ? formatDateTime(emp.lastCheckOutLocation.timestamp) : '',
        emp.latitude && emp.longitude ? 'Located' : 'No Location',
      ]);
      const csv = [headers, ...rows]
        .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
        .join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `employee-locations-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('CSV exported');
    } catch {
      toast.error('Failed to export CSV');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="w-10 h-10 mx-auto mb-3 border-3 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
          <p className="text-sm font-medium text-gray-600">Loading employee locations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="emp-dash">
      <main className="p-1 sm:p-2 lg:p-6">
        {saveStatus && (
          <div
            className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg font-semibold text-white animate-fade-in ${
              saveStatus.includes('✅') || saveStatus.includes('📍')
                ? 'bg-green-600 border-l-4 border-green-700'
                : 'bg-red-500 border-l-4 border-red-600'
            }`}
          >
            {saveStatus}
          </div>
        )}

        {/* ─── Address Popup ─── */}
        {addressPopup.show && (
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fadeIn"
            onClick={closeAddressPopup}
          >
            <div
              className="bg-white rounded-2xl max-w-md w-full mx-4 p-6 shadow-2xl animate-scaleUp border border-gray-100"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2">
                  <FaMapMarkerAlt className="text-blue-500 text-lg" />
                  <h3 className="text-lg font-bold text-gray-900">{addressPopup.label}</h3>
                </div>
                <button onClick={closeAddressPopup} className="p-1.5 hover:bg-gray-100 rounded-full transition-colors">
                  <FaTimes className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                <p className="text-sm text-gray-700 leading-relaxed">{addressPopup.address}</p>
              </div>
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => copyToClipboard(addressPopup.address)}
                  className="flex-1 px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition flex items-center justify-center gap-2"
                >
                  <FaCopy className="text-xs" /> Copy Address
                </button>
                <button
                  onClick={closeAddressPopup}
                  className="flex-1 px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ✅ Desktop Header with Inline Filters */}
        <div className="hidden lg:flex items-center justify-between gap-3 flex-wrap mb-4">
          <div className="flex items-center gap-3">
            <h1 className="emp-dash__greeting text-lg sm:text-xl font-bold whitespace-nowrap leading-none">
              Employee <span>Locations</span>
            </h1>
            <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              {filteredEmployees.length} / {employees.length}
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Search */}
            <div className="relative">
              <FiSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-[10px]" />
              <input
                type="text"
                placeholder="Search name, ID, email, phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-[220px] pl-7 pr-7 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 p-0.5 text-gray-400 hover:text-gray-600"
                >
                  <FiX className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Employee dropdown */}
            <select
              value={filterEmployee}
              onChange={(e) => setFilterEmployee(e.target.value)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-all bg-white ${
                filterEmployee ? 'border-blue-500 text-blue-700 ring-2 ring-blue-500/10 bg-blue-50' : 'border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <option value="">All Employees</option>
              {employees.map((emp) => (
                <option key={emp._id} value={emp._id}>
                  {emp.name} ({emp.employeeId})
                </option>
              ))}
            </select>

            {/* Date Filter */}
            <div className="flex items-center gap-1.5">
              <FiCalendar className="text-gray-400 text-xs" />
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className={`px-2.5 py-1.5 text-xs rounded-lg border transition-all bg-white ${
                  filterDate ? 'border-blue-500 text-blue-700 ring-2 ring-blue-500/10 bg-blue-50' : 'border-gray-300 text-gray-700'
                }`}
              />
            </div>

            {/* Advanced Filters toggle */}
            <button
              onClick={() => setShowAdvancedFilters((s) => !s)}
              className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-all shadow-sm whitespace-nowrap ${
                showAdvancedFilters || getActiveFilterCount() > 1
                  ? 'bg-blue-50 border-blue-300 text-blue-700'
                  : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <FaSlidersH className="w-3 h-3" />
              Advanced
              {getActiveFilterCount() > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-blue-600 text-white text-[9px] font-bold">
                  {getActiveFilterCount()}
                </span>
              )}
            </button>

            {/* Refresh */}
            <button
              onClick={() => fetchEmployeeLocations(clientId)}
              disabled={loading}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all shadow-sm whitespace-nowrap"
            >
              <FiRefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>

            {/* Export */}
            <button
              onClick={exportCSV}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-all shadow-sm whitespace-nowrap"
              title="Export filtered rows to CSV"
            >
              <FaDownload className="w-3 h-3" />
              Export
            </button>

            {/* Clear */}
            {getActiveFilterCount() > 0 && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-all shadow-sm whitespace-nowrap"
              >
                <FaUndo className="w-3 h-3" />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Desktop Advanced Filter Panel */}
        {showAdvancedFilters && (
          <div className="hidden lg:block mb-4 p-4 bg-white border border-gray-200 rounded-xl shadow-sm animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
              {/* Department */}
              <div>
                <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1">
                  <FaBuildingIcon className="inline mr-1" /> Department
                </label>
                <select
                  value={filterDepartment}
                  onChange={(e) => setFilterDepartment(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  <option value="">All Departments</option>
                  {departments.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              {/* Role */}
              <div>
                <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1">
                  <FaUserTie className="inline mr-1" /> Role
                </label>
                <select
                  value={filterRole}
                  onChange={(e) => setFilterRole(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  <option value="">All Roles</option>
                  {roles.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>

              {/* Status */}
              <div>
                <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1">
                  <FaWifi className="inline mr-1" /> Status
                </label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  <option value="">Any Status</option>
                  <option value="online">Online</option>
                  <option value="away">Away</option>
                  <option value="no-location">No Location</option>
                </select>
              </div>

              {/* Location type */}
              <div>
                <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1">
                  <FiMapPin className="inline mr-1" /> Location Data
                </label>
                <select
                  value={filterLocationType}
                  onChange={(e) => setFilterLocationType(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  <option value="">Any</option>
                  <option value="login">Has Login location</option>
                  <option value="checkin">Has Check-In</option>
                  <option value="checkout">Has Check-Out</option>
                  <option value="none">No location data</option>
                </select>
              </div>

              {/* Address presence */}
              <div>
                <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1">
                  <FaMapMarkerAlt className="inline mr-1" /> Has Address
                </label>
                <select
                  value={filterHasAddress}
                  onChange={(e) => setFilterHasAddress(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  <option value="">Any</option>
                  <option value="yes">With address</option>
                  <option value="no">Without address</option>
                </select>
              </div>

              {/* Date range start */}
              <div>
                <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1">
                  <FiCalendar className="inline mr-1" /> From Date
                </label>
                <input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => setDateRange((r) => ({ ...r, start: e.target.value }))}
                  className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              {/* Date range end */}
              <div>
                <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1">
                  <FiCalendar className="inline mr-1" /> To Date
                </label>
                <input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => setDateRange((r) => ({ ...r, end: e.target.value }))}
                  className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              {/* Sort */}
              <div>
                <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1">
                  <FaSortAmountDown className="inline mr-1" /> Sort By
                </label>
                <div className="flex gap-1">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="flex-1 px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  >
                    <option value="name">Name</option>
                    <option value="id">Employee ID</option>
                    <option value="department">Department</option>
                    <option value="lastActivity">Last Activity</option>
                  </select>
                  <button
                    onClick={() => setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'))}
                    className="px-2 py-1.5 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 text-gray-700"
                    title={sortOrder === 'asc' ? 'Ascending' : 'Descending'}
                  >
                    {sortOrder === 'asc' ? <FaSortAmountUp className="w-3 h-3" /> : <FaSortAmountDown className="w-3 h-3" />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ✅ Mobile Header */}
        <div className="lg:hidden flex items-center justify-between gap-2 flex-wrap mb-3">
          <h1 className="text-base font-bold whitespace-nowrap">
            Employee <span className="text-blue-600">Locations</span>
          </h1>
          <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-blue-50 text-blue-700 border border-blue-200">
            {filteredEmployees.length} / {employees.length}
          </span>
        </div>

        {/* Mobile Filters Toggle */}
        <div className="lg:hidden mb-3">
          <div className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-gray-200 shadow-sm">
            <button
              onClick={() => setShowMobileFilters((s) => !s)}
              className="flex items-center gap-2 text-sm font-semibold text-gray-700"
            >
              <FaFilter className="text-blue-600 text-base" />
              <span>Filters</span>
              {getActiveFilterCount() > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-bold">
                  {getActiveFilterCount()}
                </span>
              )}
              {showMobileFilters ? <FaChevronUp className="text-gray-400" /> : <FaChevronDown className="text-gray-400" />}
            </button>
            <span className="text-xs text-gray-500">
              <strong>{filteredEmployees.length}</strong> employees
            </span>
          </div>

          {showMobileFilters && (
            <div className="mt-2 p-4 bg-white rounded-xl border border-gray-200 space-y-3 shadow-sm animate-fade-in">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Search</label>
                <div className="relative">
                  <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                  <input
                    type="text"
                    placeholder="Search name, ID, email, phone..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Employee</label>
                <select
                  value={filterEmployee}
                  onChange={(e) => setFilterEmployee(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                >
                  <option value="">All Employees</option>
                  {employees.map((emp) => (
                    <option key={emp._id} value={emp._id}>
                      {emp.name} ({emp.employeeId})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Department</label>
                  <select
                    value={filterDepartment}
                    onChange={(e) => setFilterDepartment(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg bg-white"
                  >
                    <option value="">Any</option>
                    {departments.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Role</label>
                  <select
                    value={filterRole}
                    onChange={(e) => setFilterRole(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg bg-white"
                  >
                    <option value="">Any</option>
                    {roles.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg bg-white"
                  >
                    <option value="">Any</option>
                    <option value="online">Online</option>
                    <option value="away">Away</option>
                    <option value="no-location">No Location</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Has Address</label>
                  <select
                    value={filterHasAddress}
                    onChange={(e) => setFilterHasAddress(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg bg-white"
                  >
                    <option value="">Any</option>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Location Data</label>
                <select
                  value={filterLocationType}
                  onChange={(e) => setFilterLocationType(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg bg-white"
                >
                  <option value="">Any</option>
                  <option value="login">Has Login</option>
                  <option value="checkin">Has Check-In</option>
                  <option value="checkout">Has Check-Out</option>
                  <option value="none">No location data</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Date</label>
                <input
                  type="date"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg bg-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">From</label>
                  <input
                    type="date"
                    value={dateRange.start}
                    onChange={(e) => setDateRange((r) => ({ ...r, start: e.target.value }))}
                    className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">To</label>
                  <input
                    type="date"
                    value={dateRange.end}
                    onChange={(e) => setDateRange((r) => ({ ...r, end: e.target.value }))}
                    className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg bg-white"
                  />
                </div>
              </div>
              <div className="pt-3 border-t border-gray-200 grid grid-cols-2 gap-2">
                <button
                  onClick={() => fetchEmployeeLocations(clientId)}
                  disabled={loading}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  <FiRefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
                </button>
                {getActiveFilterCount() > 0 ? (
                  <button
                    onClick={clearFilters}
                    className="flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100"
                  >
                    <FiTrash2 className="w-4 h-4" /> Clear
                  </button>
                ) : (
                  <button
                    onClick={exportCSV}
                    className="flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100"
                  >
                    <FaDownload className="w-3.5 h-3.5" /> Export
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ✅ KPI Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
          <div className="emp-dash__stat transition-all hover:shadow-md">
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label text-[10px] sm:text-xs">Total Employees</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--rate"><FaUsers className="text-sm sm:text-base" /></div>
            </div>
            <div className="emp-dash__stat-value text-xl sm:text-2xl">
              <CountUp end={stats.total || employees.length} duration={1} />
            </div>
            <div className="emp-dash__stat-meta text-[10px] sm:text-xs">registered employees</div>
          </div>

          <div className="emp-dash__stat transition-all hover:shadow-md">
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label text-[10px] sm:text-xs">With Location</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--present"><FaMapPin className="text-sm sm:text-base" /></div>
            </div>
            <div className="emp-dash__stat-value text-xl sm:text-2xl text-green-600">
              <CountUp end={employees.filter((emp) => emp.latitude && emp.longitude).length} duration={1} />
            </div>
            <div className="emp-dash__stat-meta text-[10px] sm:text-xs">live tracking</div>
          </div>

          <div className="emp-dash__stat transition-all hover:shadow-md">
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label text-[10px] sm:text-xs">With Address</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--rate"><FaCheckCircle className="text-sm sm:text-base" /></div>
            </div>
            <div className="emp-dash__stat-value text-xl sm:text-2xl">
              <CountUp end={stats.withAddress || 0} duration={1} />
            </div>
            <div className="emp-dash__stat-meta text-[10px] sm:text-xs">address resolved</div>
          </div>

          <div className="emp-dash__stat col-span-2 lg:col-span-1 transition-all hover:shadow-md">
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label text-[10px] sm:text-xs">Showing</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--absent"><FaFilter className="text-sm sm:text-base" /></div>
            </div>
            <div className="emp-dash__stat-value text-xl sm:text-2xl">
              <CountUp end={filteredEmployees.length} duration={1} />
            </div>
            <div className="emp-dash__stat-meta text-[10px] sm:text-xs">
              {getActiveFilterCount() > 0 ? `${getActiveFilterCount()} filter${getActiveFilterCount() > 1 ? 's' : ''} active` : 'no filters'}
            </div>
          </div>
        </div>

        {/* Active Filter Chips */}
        {activeFilterChips.length > 0 && (
          <div className="mb-3 px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-blue-700 mr-1">🔍 Filters:</span>
              {activeFilterChips.map((chip) => (
                <span
                  key={chip.key}
                  className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] bg-white text-blue-700 border border-blue-200 rounded-full shadow-sm"
                >
                  {chip.label}
                  <button
                    onClick={chip.onClear}
                    className="ml-0.5 text-blue-400 hover:text-red-500 transition"
                    title={`Clear ${chip.key}`}
                  >
                    <FaTimes className="text-[9px]" />
                  </button>
                </span>
              ))}
            </div>
            <button
              onClick={clearFilters}
              className="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1"
            >
              <FiX className="w-3 h-3" /> Clear All
            </button>
          </div>
        )}

        {/* Error Banner */}
        {error && (
          <div className="mb-4 flex items-start gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-xl">
            <FaExclamationTriangle className="text-red-500 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-red-700">Failed to load data</p>
              <p className="text-xs text-red-600 mt-0.5">{error}</p>
            </div>
            <button
              onClick={() => fetchEmployeeLocations(clientId)}
              className="px-3 py-1 text-xs font-semibold text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-100"
            >
              Retry
            </button>
          </div>
        )}

        {/* Main Table Card */}
        <div id="location-table-top" className="emp-dash__card overflow-hidden">
          <div className="flex items-center justify-between gap-2 flex-wrap p-4 border-b border-gray-100">
            <div>
              <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                <FiInfo className="text-blue-600" /> Employee Location List
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                {filterDate
                  ? `Showing data for ${formatDateTime(filterDate)}`
                  : dateRange.start || dateRange.end
                    ? `Date range: ${dateRange.start || '…'} → ${dateRange.end || '…'}`
                    : 'All employees location history'}
                {filterEmployee && ` • ${employees.find((e) => e._id === filterEmployee)?.name}`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {/* Sort controls (compact) */}
              <div className="hidden sm:flex items-center gap-1">
                <span className="text-xs text-gray-500">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-2 py-1 text-xs border border-gray-300 rounded-lg bg-white"
                >
                  <option value="name">Name</option>
                  <option value="id">ID</option>
                  <option value="department">Dept</option>
                  <option value="lastActivity">Activity</option>
                </select>
                <button
                  onClick={() => setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'))}
                  className="px-1.5 py-1 border border-gray-300 rounded-lg bg-white hover:bg-gray-50"
                  title={sortOrder === 'asc' ? 'Ascending' : 'Descending'}
                >
                  {sortOrder === 'asc' ? <FaSortAmountUp className="w-3 h-3 text-gray-600" /> : <FaSortAmountDown className="w-3 h-3 text-gray-600" />}
                </button>
              </div>
              <span className="text-xs text-gray-500">
                Page <strong>{safePage}</strong> of <strong>{totalPages}</strong>
              </span>
            </div>
          </div>

          {filteredEmployees.length === 0 ? (
            <div className="py-16 text-center">
              <FiSearch className="mx-auto w-10 h-10 text-gray-300 mb-3" />
              <p className="text-sm text-gray-500 font-medium">No employees found matching your filters.</p>
              <button
                onClick={clearFilters}
                className="mt-3 px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="emp-dash__table min-w-full">
                  <thead>
                    <tr>
                      <th className="text-left">#</th>
                      <th className="text-left">Employee</th>
                      <th className="text-left">Dept/Role</th>
                      <th className="text-left">Login</th>
                      <th className="text-left">Check-In</th>
                      <th className="text-left">Check-Out</th>
                      <th className="text-left">Status</th>
                      <th className="text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedEmployees.map((employee, index) => {
                      const loginTime = employee.lastLoginLocation?.timestamp;
                      const checkinTime = employee.lastCheckInLocation?.timestamp;
                      const checkoutTime = employee.lastCheckOutLocation?.timestamp;
                      const loginAddress = employee.lastLoginLocation?.address;
                      const checkinAddress = employee.lastCheckInLocation?.address;
                      const checkoutAddress = employee.lastCheckOutLocation?.address;
                      const globalIndex = (safePage - 1) * pageSize + index + 1;

                      const isHighlighted = filterDate
                        ? (loginTime && new Date(loginTime).toDateString() === new Date(filterDate).toDateString()) ||
                          (checkinTime && new Date(checkinTime).toDateString() === new Date(filterDate).toDateString()) ||
                          (checkoutTime && new Date(checkoutTime).toDateString() === new Date(filterDate).toDateString())
                        : false;

                      return (
                        <tr
                          key={employee._id || globalIndex}
                          className={`hover:bg-gray-50 transition-all ${isHighlighted ? 'bg-blue-50/50' : ''}`}
                        >
                          <td className="px-3 py-3 text-gray-500 font-medium">{globalIndex}</td>
                          <td className="px-3 py-3">
                            <div className="flex items-center gap-2">
                              <div
                                className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs flex-shrink-0 shadow-sm"
                                style={{ background: getAvatarColor(employee.name) }}
                              >
                                {getInitials(employee.name)}
                              </div>
                              <div>
                                <div className="font-semibold text-gray-900 text-sm">{employee.name || 'Unknown'}</div>
                                <div className="text-xs text-gray-400">ID: {employee.employeeId || 'N/A'}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3">
                            <div className="text-sm text-gray-700">{employee.department || 'N/A'}</div>
                            <div className="text-xs text-gray-400">{employee.role || 'N/A'}</div>
                          </td>

                          {/* LOGIN */}
                          <td className="px-3 py-3">
                            {loginTime ? (
                              <div className="space-y-1">
                                <div className="text-xs text-gray-700 font-medium">{formatDateTime(loginTime)}</div>
                                <div className="text-xs text-gray-400">{formatTimeAgo(loginTime)}</div>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    onClick={() =>
                                      goToLocation(
                                        employee.lastLoginLocation?.latitude,
                                        employee.lastLoginLocation?.longitude,
                                        'Login'
                                      )
                                    }
                                    className="px-2 py-0.5 text-xs font-medium text-blue-600 bg-blue-50 rounded hover:bg-blue-100 transition flex items-center gap-1"
                                  >
                                    <FaDirections className="text-[9px]" /> Go
                                  </button>
                                  {loginAddress && (
                                    <button
                                      onClick={() => showAddressPopup(loginAddress, 'Login Location')}
                                      className="p-0.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition"
                                      title="View Address"
                                    >
                                      <FaEyeIcon className="text-xs" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <span className="text-gray-400 text-xs">Never</span>
                            )}
                          </td>

                          {/* CHECK-IN */}
                          <td className="px-3 py-3">
                            {checkinTime ? (
                              <div className="space-y-1">
                                <div className="text-xs text-gray-700 font-medium">{formatDateTime(checkinTime)}</div>
                                <div className="text-xs text-gray-400">{formatTimeAgo(checkinTime)}</div>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    onClick={() =>
                                      goToLocation(
                                        employee.lastCheckInLocation?.latitude,
                                        employee.lastCheckInLocation?.longitude,
                                        'Check-In'
                                      )
                                    }
                                    className="px-2 py-0.5 text-xs font-medium text-green-600 bg-green-50 rounded hover:bg-green-100 transition flex items-center gap-1"
                                  >
                                    <FaDirections className="text-[9px]" /> Go
                                  </button>
                                  {checkinAddress && (
                                    <button
                                      onClick={() => showAddressPopup(checkinAddress, 'Check-In Location')}
                                      className="p-0.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded transition"
                                      title="View Address"
                                    >
                                      <FaEyeIcon className="text-xs" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <span className="text-gray-400 text-xs">Never</span>
                            )}
                          </td>

                          {/* CHECK-OUT */}
                          <td className="px-3 py-3">
                            {checkoutTime ? (
                              <div className="space-y-1">
                                <div className="text-xs text-gray-700 font-medium">{formatDateTime(checkoutTime)}</div>
                                <div className="text-xs text-gray-400">{formatTimeAgo(checkoutTime)}</div>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    onClick={() =>
                                      goToLocation(
                                        employee.lastCheckOutLocation?.latitude,
                                        employee.lastCheckOutLocation?.longitude,
                                        'Check-Out'
                                      )
                                    }
                                    className="px-2 py-0.5 text-xs font-medium text-red-600 bg-red-50 rounded hover:bg-red-100 transition flex items-center gap-1"
                                  >
                                    <FaDirections className="text-[9px]" /> Go
                                  </button>
                                  {checkoutAddress && (
                                    <button
                                      onClick={() => showAddressPopup(checkoutAddress, 'Check-Out Location')}
                                      className="p-0.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition"
                                      title="View Address"
                                    >
                                      <FaEyeIcon className="text-xs" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <span className="text-gray-400 text-xs">Never</span>
                            )}
                          </td>

                          <td className="px-3 py-3">{getStatusBadge(employee)}</td>
                          <td className="px-3 py-3 text-center">
                            <div className="flex items-center justify-center gap-1.5 flex-wrap">
                              <button
                                onClick={() => openDetails(employee)}
                                className="inline-flex items-center justify-center p-1.5 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-md transition-all shadow-sm"
                                title="View Details"
                              >
                                <FaEye className="w-3.5 h-3.5" />
                              </button>
                              {employee.latitude && employee.longitude && (
                                <button
                                  onClick={() => redirectToLocation(employee.latitude, employee.longitude, employee.name)}
                                  disabled={redirecting}
                                  className="inline-flex items-center justify-center p-1.5 text-green-600 bg-green-50 hover:bg-green-100 rounded-md transition-all shadow-sm"
                                  title="Open in Map"
                                >
                                  <FaLocationArrow className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* ─── Pagination Controls ─── */}
              <div className="flex items-center justify-between gap-2 flex-wrap px-4 py-3 border-t border-gray-100 bg-gray-50/60">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-600">Rows per page:</span>
                  <select
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    className="px-2 py-1 text-xs border border-gray-300 rounded-lg bg-white"
                  >
                    {PAGE_SIZE_OPTIONS.map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                  <span className="text-xs text-gray-500 hidden sm:inline">
                    Showing <strong>{(safePage - 1) * pageSize + 1}</strong>–
                    <strong>{Math.min(safePage * pageSize, filteredEmployees.length)}</strong> of{' '}
                    <strong>{filteredEmployees.length}</strong>
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => goToPage(1)}
                    disabled={safePage === 1}
                    className="p-1.5 text-xs rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                    title="First page"
                  >
                    <FaAngleDoubleLeft className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => goToPage(safePage - 1)}
                    disabled={safePage === 1}
                    className="p-1.5 text-xs rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                    title="Previous page"
                  >
                    <FaChevronLeft className="w-3 h-3" />
                  </button>

                  {pageNumbers[0] > 1 && (
                    <span className="px-1 text-xs text-gray-400">…</span>
                  )}
                  {pageNumbers.map((p) => (
                    <button
                      key={p}
                      onClick={() => goToPage(p)}
                      className={`min-w-[28px] px-2 py-1 text-xs font-semibold rounded-md border transition ${
                        p === safePage
                          ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                  {pageNumbers[pageNumbers.length - 1] < totalPages && (
                    <span className="px-1 text-xs text-gray-400">…</span>
                  )}

                  <button
                    onClick={() => goToPage(safePage + 1)}
                    disabled={safePage === totalPages}
                    className="p-1.5 text-xs rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                    title="Next page"
                  >
                    <FaChevronRight className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => goToPage(totalPages)}
                    disabled={safePage === totalPages}
                    className="p-1.5 text-xs rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                    title="Last page"
                  >
                    <FaAngleDoubleRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* ─── Employee Details Modal ─── */}
        {showDetails && selectedEmployee && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-gray-200 max-h-[90vh] overflow-y-auto">
              <div className="p-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl z-10">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <FaUser className="text-blue-600" /> Employee Location Details
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Complete location history for {selectedEmployee.name}
                </p>
                <button
                  onClick={closeDetails}
                  className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
                >
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="p-6 space-y-4">
                {/* Employee Info */}
                <div className="flex items-center gap-4">
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-2xl flex-shrink-0 shadow-md"
                    style={{ background: getAvatarColor(selectedEmployee.name) }}
                  >
                    {getInitials(selectedEmployee.name)}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{selectedEmployee.name}</h3>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <span className="inline-block px-2 py-0.5 bg-blue-50 text-blue-600 text-xs font-semibold rounded-full">
                        {selectedEmployee.role || 'Employee'}
                      </span>
                      <span className="inline-block px-2 py-0.5 bg-gray-50 text-gray-600 text-xs font-semibold rounded-full">
                        {selectedEmployee.department || 'N/A'}
                      </span>
                      <span className="text-xs text-gray-400">ID: {selectedEmployee.employeeId || 'N/A'}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                    <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Email</p>
                    <p className="text-sm font-medium text-gray-900 flex items-center gap-2 break-all">
                      <FaEnvelope className="text-blue-500" /> {selectedEmployee.email || 'No email'}
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                    <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Phone</p>
                    <p className="text-sm font-medium text-gray-900 flex items-center gap-2">
                      <FaPhone className="text-green-500" /> {selectedEmployee.phone || 'No phone'}
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                    <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Status</p>
                    <div>{getStatusBadge(selectedEmployee)}</div>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                    <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Current Location</p>
                    {selectedEmployee.latitude && selectedEmployee.longitude ? (
                      <div className="flex items-center gap-1">
                        <code className="font-mono text-xs">
                          {selectedEmployee.latitude?.toFixed(5)}, {selectedEmployee.longitude?.toFixed(5)}
                        </code>
                        <button
                          onClick={() => openInGoogleMaps(selectedEmployee.latitude, selectedEmployee.longitude)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <FaExternalLinkAlt className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <span className="text-gray-400 text-sm">Not available</span>
                    )}
                  </div>
                </div>

                {/* Location History Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {/* Login */}
                  <div className={`rounded-xl p-4 border ${selectedEmployee.lastLoginLocation?.timestamp ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-200'}`}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <FaSignInAlt className="text-blue-600" />
                        <h4 className="text-sm font-bold text-gray-900">Login</h4>
                      </div>
                      {selectedEmployee.lastLoginLocation?.latitude && selectedEmployee.lastLoginLocation?.longitude && (
                        <button
                          onClick={() =>
                            goToLocation(
                              selectedEmployee.lastLoginLocation.latitude,
                              selectedEmployee.lastLoginLocation.longitude,
                              'Login'
                            )
                          }
                          className="px-3 py-1 text-xs font-semibold text-blue-700 bg-white rounded-lg hover:bg-blue-100 transition flex items-center gap-1.5 shadow-sm border border-blue-200"
                        >
                          <FaDirections className="text-[10px]" /> Go
                        </button>
                      )}
                    </div>
                    {selectedEmployee.lastLoginLocation?.timestamp ? (
                      <>
                        <div className="text-xs text-gray-500">{formatDateTime(selectedEmployee.lastLoginLocation.timestamp)}</div>
                        <div className="text-xs text-gray-400">{formatTimeAgo(selectedEmployee.lastLoginLocation.timestamp)}</div>
                        {selectedEmployee.lastLoginLocation.latitude && selectedEmployee.lastLoginLocation.longitude && (
                          <div className="text-xs font-mono text-gray-600 mt-1">
                            {selectedEmployee.lastLoginLocation.latitude?.toFixed(5)}, {selectedEmployee.lastLoginLocation.longitude?.toFixed(5)}
                          </div>
                        )}
                        {selectedEmployee.lastLoginLocation.address && (
                          <div className="text-xs text-gray-600 mt-1 p-2 bg-white rounded border border-blue-100 leading-relaxed">
                            📍 {selectedEmployee.lastLoginLocation.address}
                          </div>
                        )}
                      </>
                    ) : (
                      <span className="text-gray-400 text-sm">No login location</span>
                    )}
                  </div>

                  {/* Check-In */}
                  <div className={`rounded-xl p-4 border ${selectedEmployee.lastCheckInLocation?.timestamp ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <FaUserCheck className="text-green-600" />
                        <h4 className="text-sm font-bold text-gray-900">Check-In</h4>
                      </div>
                      {selectedEmployee.lastCheckInLocation?.latitude && selectedEmployee.lastCheckInLocation?.longitude && (
                        <button
                          onClick={() =>
                            goToLocation(
                              selectedEmployee.lastCheckInLocation.latitude,
                              selectedEmployee.lastCheckInLocation.longitude,
                              'Check-In'
                            )
                          }
                          className="px-3 py-1 text-xs font-semibold text-green-700 bg-white rounded-lg hover:bg-green-100 transition flex items-center gap-1.5 shadow-sm border border-green-200"
                        >
                          <FaDirections className="text-[10px]" /> Go
                        </button>
                      )}
                    </div>
                    {selectedEmployee.lastCheckInLocation?.timestamp ? (
                      <>
                        <div className="text-xs text-gray-500">{formatDateTime(selectedEmployee.lastCheckInLocation.timestamp)}</div>
                        <div className="text-xs text-gray-400">{formatTimeAgo(selectedEmployee.lastCheckInLocation.timestamp)}</div>
                        {selectedEmployee.lastCheckInLocation.latitude && selectedEmployee.lastCheckInLocation.longitude && (
                          <div className="text-xs font-mono text-gray-600 mt-1">
                            {selectedEmployee.lastCheckInLocation.latitude?.toFixed(5)}, {selectedEmployee.lastCheckInLocation.longitude?.toFixed(5)}
                          </div>
                        )}
                        {selectedEmployee.lastCheckInLocation.address && (
                          <div className="text-xs text-gray-600 mt-1 p-2 bg-white rounded border border-green-100 leading-relaxed">
                            📍 {selectedEmployee.lastCheckInLocation.address}
                          </div>
                        )}
                      </>
                    ) : (
                      <span className="text-gray-400 text-sm">No check-in location</span>
                    )}
                  </div>

                  {/* Check-Out */}
                  <div className={`rounded-xl p-4 border ${selectedEmployee.lastCheckOutLocation?.timestamp ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-gray-200'}`}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <FaSignOutAlt className="text-red-600" />
                        <h4 className="text-sm font-bold text-gray-900">Check-Out</h4>
                      </div>
                      {selectedEmployee.lastCheckOutLocation?.latitude && selectedEmployee.lastCheckOutLocation?.longitude && (
                        <button
                          onClick={() =>
                            goToLocation(
                              selectedEmployee.lastCheckOutLocation.latitude,
                              selectedEmployee.lastCheckOutLocation.longitude,
                              'Check-Out'
                            )
                          }
                          className="px-3 py-1 text-xs font-semibold text-red-700 bg-white rounded-lg hover:bg-red-100 transition flex items-center gap-1.5 shadow-sm border border-red-200"
                        >
                          <FaDirections className="text-[10px]" /> Go
                        </button>
                      )}
                    </div>
                    {selectedEmployee.lastCheckOutLocation?.timestamp ? (
                      <>
                        <div className="text-xs text-gray-500">{formatDateTime(selectedEmployee.lastCheckOutLocation.timestamp)}</div>
                        <div className="text-xs text-gray-400">{formatTimeAgo(selectedEmployee.lastCheckOutLocation.timestamp)}</div>
                        {selectedEmployee.lastCheckOutLocation.latitude && selectedEmployee.lastCheckOutLocation.longitude && (
                          <div className="text-xs font-mono text-gray-600 mt-1">
                            {selectedEmployee.lastCheckOutLocation.latitude?.toFixed(5)}, {selectedEmployee.lastCheckOutLocation.longitude?.toFixed(5)}
                          </div>
                        )}
                        {selectedEmployee.lastCheckOutLocation.address && (
                          <div className="text-xs text-gray-600 mt-1 p-2 bg-white rounded border border-red-100 leading-relaxed">
                            📍 {selectedEmployee.lastCheckOutLocation.address}
                          </div>
                        )}
                      </>
                    ) : (
                      <span className="text-gray-400 text-sm">No check-out location</span>
                    )}
                  </div>
                </div>

                {/* Current Address */}
                {selectedEmployee.address && (
                  <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                    <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">📍 Current Address</p>
                    <p className="text-sm text-gray-900 mt-1">{selectedEmployee.address}</p>
                    {selectedEmployee.latitude && selectedEmployee.longitude && (
                      <button
                        onClick={() => redirectToLocation(selectedEmployee.latitude, selectedEmployee.longitude, selectedEmployee.name)}
                        className="mt-2 px-4 py-1.5 text-xs font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 transition flex items-center gap-1.5 shadow-sm"
                      >
                        <FaDirections className="text-[10px]" /> Go to Current Location
                      </button>
                    )}
                  </div>
                )}

                <button
                  onClick={closeDetails}
                  className="w-full py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-all duration-200"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        <style>{`
          @keyframes fade-in {
            from { opacity: 0; transform: translateY(-10px); }
            to   { opacity: 1; transform: translateY(0); }
          }
          @keyframes scaleUp {
            from { opacity: 0; transform: scale(0.9) translateY(20px); }
            to { opacity: 1; transform: scale(1) translateY(0); }
          }
          .animate-fade-in { animation: fade-in 0.3s ease-out; }
          .animate-scaleUp { animation: scaleUp 0.4s cubic-bezier(0.34, 1.56, 0.64, 1); }
        `}</style>
      </main>
    </div>
  );
}