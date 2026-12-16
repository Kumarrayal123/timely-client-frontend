



import { useEffect, useRef, useState } from "react";
import { FaCalendarAlt, FaClock, FaCheckSquare, FaSquare, FaTrash, FaTimes, FaSearch, FaChevronDown, FaChevronUp } from "react-icons/fa";
import { FiCheckCircle, FiCheckSquare, FiFileText, FiMapPin, FiClock, FiCoffee, FiFilter, FiDownload, FiTrash2 } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config";
import "./EmployeeDashboard.css";
import "./EmployeeLeaves.css";

export default function MyAttendance() {
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [filteredRecords, setFilteredRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Default to current month in YYYY-MM format to display only current month by default
  const getCurrentMonthStr = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    return `${year}-${month}`;
  };

  // Search and Filter States
  const [searchTerm, setSearchTerm] = useState("");
  const [searchDate, setSearchDate] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthStr);
  const [statusFilter, setStatusFilter] = useState("all");
  const [onsiteFilter, setOnsiteFilter] = useState("all");
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const [employeeData, setEmployeeData] = useState(null);

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  
  // ─── 🔥 FIX: ITEMS PER PAGE - PAKKA SOLUTION ───
  const getSavedItemsPerPage = () => {
    try {
      const saved = localStorage.getItem('myAttendance_itemsPerPage');
      console.log('🔍 MyAttendance - Loading from localStorage:', saved);
      if (saved) {
        const parsed = parseInt(saved, 10);
        if (!isNaN(parsed) && [5, 10, 20, 50].includes(parsed)) {
          return parsed;
        }
      }
      return 10;
    } catch (e) {
      console.error('Error reading localStorage:', e);
      return 10;
    }
  };

  const [itemsPerPage, setItemsPerPage] = useState(getSavedItemsPerPage);

  // ─── FORCE RELOAD ON MOUNT ───
  useEffect(() => {
    const saved = getSavedItemsPerPage();
    console.log('🔄 MyAttendance - Mount - Setting itemsPerPage to:', saved);
    setItemsPerPage(saved);
  }, []);

  // Edit Request States
  const [showEditModal, setShowEditModal] = useState(false);
  const [requestDate, setRequestDate] = useState("");
  const [selectedRequestDates, setSelectedRequestDates] = useState([]);
  const [requestComment, setRequestComment] = useState("");
  const [submittingRequest, setSubmittingRequest] = useState(false);

  // Claim OT States
  const [showOTClaimModal, setShowOTClaimModal] = useState(false);
  const [selectedOTRecords, setSelectedOTRecords] = useState([]);
  const [otClaimReason, setOTClaimReason] = useState("");
  const [submittingOTClaim, setSubmittingOTClaim] = useState(false);
  const [claimedOTRecords, setClaimedOTRecords] = useState([]);
  const [selectedOTIds, setSelectedOTIds] = useState([]);

  // ✅ Helper function to format decimal hours to HH:MM
  const formatDecimalHours = (decimalHours) => {
    if (!decimalHours && decimalHours !== 0) return "0h 0m";
    const hours = Math.floor(decimalHours);
    const minutes = Math.round((decimalHours - hours) * 60);
    if (minutes === 60) {
      return `${hours + 1}h 0m`;
    }
    return `${hours}h ${minutes}m`;
  };

  // ✅ Get shift hours directly from attendance record
  const getCorrectShiftHours = (record) => {
    return record.assignedShiftHours || 9;
  };

  // ✅ Calculate OT Hours
  const calculateOTHoursFromRecord = (record) => {
    const totalHours = record.totalHours || record.hours || 0;
    if (totalHours === 0) return 0;
    
    const assignedShiftHours = getCorrectShiftHours(record);
    if (!assignedShiftHours || assignedShiftHours === 0) return 0;
    
    const ot = totalHours - assignedShiftHours;
    
    // 30 MINUTES THRESHOLD (0.5 hours)
    if (ot > 0.5) {
      return Math.round(ot * 100) / 100;
    }
    
    return 0;
  };

  // ✅ Check if OT is already claimed for a record
  const isOTClaimed = (recordId) => {
    return claimedOTRecords.some(r => r.attendanceId === recordId);
  };

  // ✅ Get claimed OT status for a record
  const getOTClaimStatus = (recordId) => {
    return claimedOTRecords.find(r => r.attendanceId === recordId);
  };

  // ✅ Check if OT is available for a record
  const hasOTAvailable = (record) => {
    const otHours = calculateOTHoursFromRecord(record);
    return otHours > 0 && !isOTClaimed(record._id);
  };

  // ✅ FIX: Don't filter out 0 hours records
  const isValidRecord = (record) => {
    const totalHours = record.totalHours || record.hours || 0;
    if (totalHours > 24) return false;
    return true;
  };

  // ✅ Format time with status
  const formatTimeWithStatus = (record) => {
    const checkInTime = record?.checkInTime;
    const checkOutTime = record?.checkOutTime;
    const totalHours = record?.totalHours || record?.hours || 0;
    const assignedShift = getCorrectShiftHours(record);

    const checkIn = checkInTime ? new Date(checkInTime).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }) : null;

    const checkOut = checkOutTime ? new Date(checkOutTime).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }) : null;

    const formattedHours = formatDecimalHours(totalHours);

    if (checkIn && !checkOut) {
      return (
        <div className="flex flex-col items-center justify-center">
          <div className="flex items-center justify-center gap-1">
            <span className="relative flex w-2 h-2">
              <span className="absolute inline-flex w-full h-full bg-blue-500 rounded-full opacity-75 animate-ping"></span>
              <span className="relative inline-flex w-2 h-2 bg-blue-600 rounded-full"></span>
            </span>
            <span className="font-semibold text-blue-700">{checkIn}</span>
            <span className="text-xs text-gray-500">/ --:--</span>
          </div>
          <span className="text-[10px] text-gray-400">{formattedHours}</span>
          <span className="text-[8px] text-gray-400">Shift: {assignedShift}h</span>
        </div>
      );
    } else if (checkIn && checkOut) {
      return (
        <div className="flex flex-col items-center justify-center">
          <div className="flex items-center justify-center gap-1">
            <span className="inline-flex w-2 h-2 bg-red-500 rounded-full"></span>
            <span className="font-semibold text-gray-700">{checkIn}</span>
            <span className="text-xs text-gray-500">/</span>
            <span className="font-semibold text-red-600">{checkOut}</span>
          </div>
          <span className="text-[10px] text-gray-400">{formattedHours}</span>
          <span className="text-[8px] text-gray-400">Shift: {assignedShift}h</span>
        </div>
      );
    } else {
      return <span className="text-gray-500">-</span>;
    }
  };

  const fetchAttendance = async (monthToFetch = selectedMonth) => {
    try {
      setLoading(true);
      const employeeData = JSON.parse(localStorage.getItem("employeeData"));
      setEmployeeData(employeeData);
      const employeeId = employeeData?.employeeId;

      if (!employeeId) {
        setError("❌ Employee ID not found. Please log in again.");
        setLoading(false);
        return;
      }

      let url = `${API_BASE_URL}/attendance/myattendance/${employeeId}`;
      if (monthToFetch) {
        const [year, month] = monthToFetch.split("-").map(Number);
        if (year && month) {
          url += `?month=${month}&year=${year}`;
        }
      }

      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to fetch attendance");

      const allRecords = data.records || [];
      const validRecords = allRecords.filter(isValidRecord);
      
      const sortedRecords = validRecords.sort((a, b) =>
        new Date(b.checkInTime) - new Date(a.checkInTime)
      );

      setRecords(sortedRecords);

      await fetchClaimedOT(employeeId);
    } catch (err) {
      console.error("Attendance fetch error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance(getCurrentMonthStr());
  }, []);

  const fetchClaimedOT = async (employeeId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/employees/employeeotclaimed/${employeeId}`);
      const data = await res.json();
      if (res.ok && data.success) {
        const transformedRecords = data.claims.map(claim => ({
          attendanceId: claim.attendanceId,
          status: claim.status,
          otHours: claim.otHours,
          otAmount: claim.otAmount,
          multiplier: claim.multiplier,
          date: claim.date,
          reason: claim.reason,
          approvedBy: claim.approvedBy,
          approvedAt: claim.approvedAt,
          employeeDetails: claim.employeeDetails,
          attendanceDetails: claim.attendanceDetails,
          formattedDate: claim.formattedDate,
          formattedOTHours: claim.formattedOTHours,
          formattedOTAmount: claim.formattedOTAmount,
          statusBadge: claim.statusBadge
        }));
        setClaimedOTRecords(transformedRecords);
      }
    } catch (err) {
      console.error("Error fetching claimed OT:", err);
    }
  };

  // Handle checkbox selection
  const handleOTCheckboxChange = (recordId) => {
    setSelectedOTIds(prev => {
      if (prev.includes(recordId)) {
        return prev.filter(id => id !== recordId);
      } else {
        return [...prev, recordId];
      }
    });
  };

  const handleUnselectFromPopup = (recordId) => {
    setSelectedOTRecords(prev => prev.filter(r => r._id !== recordId));
    setSelectedOTIds(prev => prev.filter(id => id !== recordId));
  };

  const handleSelectAllOT = () => {
    const availableOTIds = filteredRecords
      .filter(r => hasOTAvailable(r))
      .map(r => r._id);
    
    if (selectedOTIds.length === availableOTIds.length && availableOTIds.length > 0) {
      setSelectedOTIds([]);
    } else {
      setSelectedOTIds(availableOTIds);
    }
  };

  const handleBulkOTClaim = () => {
    if (selectedOTIds.length === 0) {
      alert("Please select at least one record with OT to claim.");
      return;
    }

    const selectedRecords = filteredRecords.filter(r => selectedOTIds.includes(r._id));
    const validRecords = selectedRecords.filter(r => hasOTAvailable(r));

    if (validRecords.length === 0) {
      alert("Selected records are either already claimed or have no OT.");
      return;
    }

    setSelectedOTRecords(validRecords);
    setOTClaimReason("");
    setShowOTClaimModal(true);
  };

  const handleSubmitBulkOTClaim = async (e) => {
    e.preventDefault();
    if (!otClaimReason.trim()) {
      alert("Please provide a reason for claiming OT.");
      return;
    }

    setSubmittingOTClaim(true);
    try {
      const claims = selectedOTRecords.map(record => ({
        employeeId: employeeData.employeeId,
        employeeName: employeeData.name || "Employee",
        attendanceId: record._id,
        date: record.checkInTime,
        otHours: calculateOTHoursFromRecord(record),
        reason: otClaimReason
      }));

      const payload = {
        claims: claims,
        totalOTHours: claims.reduce((sum, c) => sum + c.otHours, 0)
      };

      const res = await fetch(`${API_BASE_URL}/employees/claimot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to claim OT");

      alert(`✅ ${claims.length} OT claims submitted successfully!`);
      setShowOTClaimModal(false);
      setSelectedOTRecords([]);
      setSelectedOTIds([]);
      setOTClaimReason("");

      await fetchClaimedOT(employeeData.employeeId);
      await fetchAttendance(selectedMonth);
    } catch (err) {
      console.error("Submit OT claim error:", err);
      alert("❌ Error: " + err.message);
    } finally {
      setSubmittingOTClaim(false);
    }
  };

  // Apply filters and search
  useEffect(() => {
    let filtered = records;

    // Search by date or reason
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      filtered = filtered.filter(rec => {
        const recordDate = new Date(rec.checkInTime || rec.createdAt).toISOString().split("T")[0];
        const reason = (rec.reason || "").toLowerCase();
        return recordDate.includes(term) || reason.includes(term);
      });
    }

    if (searchDate) {
      filtered = filtered.filter(rec => {
        const recordDate = new Date(rec.checkInTime || rec.createdAt).toISOString().split("T")[0];
        return recordDate === searchDate;
      });
    }

    if (dateFrom && dateTo) {
      filtered = filtered.filter(rec => {
        const recordDate = new Date(rec.checkInTime || rec.createdAt);
        recordDate.setHours(0, 0, 0, 0);
        const fromDate = new Date(dateFrom);
        fromDate.setHours(0, 0, 0, 0);
        const toDate = new Date(dateTo);
        toDate.setHours(23, 59, 59, 999);
        return recordDate >= fromDate && recordDate <= toDate;
      });
    } else if (dateFrom) {
      filtered = filtered.filter(rec => {
        const recordDate = new Date(rec.checkInTime || rec.createdAt);
        recordDate.setHours(0, 0, 0, 0);
        const fromDate = new Date(dateFrom);
        fromDate.setHours(0, 0, 0, 0);
        return recordDate >= fromDate;
      });
    } else if (dateTo) {
      filtered = filtered.filter(rec => {
        const recordDate = new Date(rec.checkInTime || rec.createdAt);
        recordDate.setHours(0, 0, 0, 0);
        const toDate = new Date(dateTo);
        toDate.setHours(23, 59, 59, 999);
        return recordDate <= toDate;
      });
    }

    if (selectedMonth) {
      const [year, month] = selectedMonth.split("-").map(Number);
      filtered = filtered.filter((rec) => {
        const d = new Date(rec.checkInTime || rec.createdAt);
        return d.getFullYear() === year && d.getMonth() + 1 === month;
      });
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter(rec => rec.status === statusFilter);
    }

    if (onsiteFilter !== "all") {
      filtered = filtered.filter(rec =>
        onsiteFilter === "yes" ? rec.onsite : !rec.onsite
      );
    }

    setFilteredRecords(filtered);
    setCurrentPage(1);
  }, [searchTerm, searchDate, dateFrom, dateTo, selectedMonth, statusFilter, onsiteFilter, records]);

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentRecords = filteredRecords.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredRecords.length / itemsPerPage);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSearchDate("");
    setDateFrom("");
    setDateTo("");
    setSelectedMonth("");
    setStatusFilter("all");
    setOnsiteFilter("all");
    fetchAttendance("");
  };

  const handleSearchDateChange = (e) => {
    const val = e.target.value;
    setSearchDate(val);
    setDateFrom("");
    setDateTo("");
    setSelectedMonth("");
    fetchAttendance("");
  };

  const handleDateFromChange = (e) => {
    const val = e.target.value;
    setDateFrom(val);
    setSearchDate("");
    setSelectedMonth("");
    fetchAttendance("");
  };

  const handleDateToChange = (e) => {
    const val = e.target.value;
    setDateTo(val);
    setSearchDate("");
    setSelectedMonth("");
    fetchAttendance("");
  };

  const handleMonthChange = (e) => {
    const val = e.target.value;
    setSelectedMonth(val);
    setSearchDate("");
    setDateFrom("");
    setDateTo("");
    fetchAttendance(val);
  };

  // ─── 🔥 HANDLE ITEMS PER PAGE CHANGE WITH LOCALSTORAGE ───
  const handleItemsPerPageChange = (e) => {
    const newValue = Number(e.target.value);
    console.log('💾 MyAttendance - Saving itemsPerPage:', newValue);
    
    try {
      localStorage.setItem('myAttendance_itemsPerPage', String(newValue));
      console.log('✅ MyAttendance - Verified saved:', localStorage.getItem('myAttendance_itemsPerPage'));
    } catch (error) {
      console.error('❌ Save error:', error);
    }
    
    setItemsPerPage(newValue);
    setCurrentPage(1);
  };

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const handlePageClick = (page) => {
    setCurrentPage(page);
  };

  const getPageNumbers = () => {
    const pageNumbers = [];
    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        (i >= currentPage - 2 && i <= currentPage + 2)
      ) {
        pageNumbers.push(i);
      } else if (i === currentPage - 3 || i === currentPage + 3) {
        pageNumbers.push("...");
      }
    }
    return pageNumbers;
  };

  // Handle Edit Request Submission
  const handleAddRequestDate = () => {
    if (!requestDate) return alert("Please select a date first");
    if (selectedRequestDates.includes(requestDate)) return alert("Date already added");
    setSelectedRequestDates([...selectedRequestDates, requestDate]);
    setRequestDate("");
  };

  const handleRemoveRequestDate = (dateToRemove) => {
    setSelectedRequestDates(selectedRequestDates.filter(d => d !== dateToRemove));
  };

  const handleSubmitEditRequest = async (e) => {
    e.preventDefault();
    if (selectedRequestDates.length === 0) return alert("Please select at least one date");
    if (!requestComment.trim()) return alert("Please enter a comment");

    try {
      setSubmittingRequest(true);
      const payload = {
        employeeId: employeeData.employeeId,
        employeeName: employeeData.name || "Employee",
        selectedDates: selectedRequestDates,
        comment: requestComment
      };

      const res = await fetch(`${API_BASE_URL}/attendance-edit-requests/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to submit request");

      alert("✅ Attendance edit request submitted successfully!");
      setShowEditModal(false);
      setSelectedRequestDates([]);
      setRequestComment("");
    } catch (err) {
      console.error("Submit request error:", err);
      alert("❌ Error: " + err.message);
    } finally {
      setSubmittingRequest(false);
    }
  };

  // Download CSV function
  const downloadCSV = () => {
    if (filteredRecords.length === 0) {
      alert("No data available to download!");
      return;
    }

    const headers = [
      "Date",
      "Check-In Time",
      "Check-Out Time",
      "Assigned Shift",
      "Total Hours",
      "OT Hours",
      "Claimed OT",
      "OT Amount",
      "Multiplier",
      "Distance (m)",
      "Onsite",
      "Reason",
      "Status"
    ];

    const csvRows = [
      headers.join(","),
      ...filteredRecords.map((rec) => {
        const totalHours = rec.totalHours || rec.hours || 0;
        const assignedShift = getCorrectShiftHours(rec);
        const formattedHours = formatDecimalHours(totalHours);
        const otHours = calculateOTHoursFromRecord(rec);
        const formattedOT = formatDecimalHours(otHours);
        const claimed = isOTClaimed(rec._id);
        const claimStatus = getOTClaimStatus(rec._id);
        const otAmount = claimStatus?.otAmount || 0;
        const multiplier = claimStatus?.multiplier || 0;
        const status = claimed ? (claimStatus?.status || "Claimed") : "Pending";
        return [
          `"${formatDate(rec.checkInTime || rec.createdAt)}"`,
          `"${rec.checkInTime ? new Date(rec.checkInTime).toLocaleString() : "-"}"`,
          `"${rec.checkOutTime ? new Date(rec.checkOutTime).toLocaleString() : "-"}"`,
          `${assignedShift}h`,
          formattedHours,
          otHours > 0 ? formattedOT : "0h 0m",
          claimed ? "Yes" : "No",
          claimed ? `₹${otAmount.toFixed(2)}` : "-",
          claimed ? `${multiplier}x` : "-",
          rec.distance?.toFixed(2) || "0.00",
          rec.onsite ? "Yes" : "No",
          `"${rec.reason || "Not specified"}"`,
          status
        ].join(",");
      }),
    ];

    const csvData = csvRows.join("\n");
    const blob = new Blob([csvData], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `my_attendance_${new Date().toLocaleDateString().replace(/\//g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Calculate total OT available from filtered records
  const totalOTAvailable = filteredRecords.reduce((sum, r) => {
    if (!isOTClaimed(r._id)) {
      const ot = calculateOTHoursFromRecord(r);
      return sum + (ot > 0 ? ot : 0);
    }
    return sum;
  }, 0);

  const availableOTCount = filteredRecords.filter(r => hasOTAvailable(r)).length;

  if (loading) {
    return (
      <div className="emp-dash">
        <div className="emp-dash__loading">
          <div className="emp-dash__spinner" />
          <p className="emp-dash__loading-text">Loading your attendance records...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="emp-dash">
        <main className="grid place-items-center min-h-[60vh] p-4">
          <div className="emp-dash__card max-w-[520px] w-full">
            <div className="emp-dash__card-header">
              <div>
                <h3 className="emp-dash__card-title">Couldn't load attendance</h3>
                <p className="emp-dash__card-desc text-red-600 mt-1">{error}</p>
              </div>
              <button type="button" className="emp-dash__card-link" onClick={() => window.location.reload()}>
                Retry
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="emp-dash">
      <main className="p-4 sm:p-6 lg:p-8">

        {/* Header with Compact Filters - Desktop Only */}
        <div className="hidden sm:flex items-center justify-between gap-4 flex-wrap mb-4">
          <div className="flex items-baseline gap-3 flex-wrap">
            <h1 className="emp-dash__greeting text-lg sm:text-xl font-bold whitespace-nowrap">
              My <span>Attendance</span>
            </h1>
          </div>
          
          {/* Right side: Compact Filters (Desktop only) */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Quick Search - Compact */}
            <div className="relative">
              <FaSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-[10px]" />
              <input
                type="text"
                placeholder="Search date or reason..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-[140px] pl-7 pr-2 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
              />
            </div>

            {/* Single Date Filter - Compact */}
            <div className="relative">
              <FaCalendarAlt className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-[10px]" />
              <input
                type="date"
                value={searchDate}
                onChange={handleSearchDateChange}
                onClick={(e) => e.target.showPicker && e.target.showPicker()}
                className="w-[130px] pl-7 pr-2 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
              />
            </div>

            {/* Date From - Compact */}
            <div className="relative">
              <FaCalendarAlt className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-[10px]" />
              <input
                type="date"
                value={dateFrom}
                onChange={handleDateFromChange}
                onClick={(e) => e.target.showPicker && e.target.showPicker()}
                className="w-[130px] pl-7 pr-2 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
              />
            </div>

            {/* Date To - Compact */}
            <div className="relative">
              <FaCalendarAlt className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-[10px]" />
              <input
                type="date"
                value={dateTo}
                onChange={handleDateToChange}
                onClick={(e) => e.target.showPicker && e.target.showPicker()}
                className="w-[130px] pl-7 pr-2 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
              />
            </div>

            {/* Month Filter - Compact */}
            <div className="relative">
              <input
                type="month"
                value={selectedMonth}
                onChange={handleMonthChange}
                onClick={(e) => e.target.showPicker && e.target.showPicker()}
                className="w-[120px] h-8 px-2 py-1 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white font-semibold"
              />
            </div>

            {/* Status Filter - Compact */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-8 px-2 py-1 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
            >
              <option value="all">All Status</option>
              <option value="checked-in">Checked In</option>
              <option value="checked-out">Checked Out</option>
            </select>

            {/* Onsite Filter - Compact */}
            <select
              value={onsiteFilter}
              onChange={(e) => setOnsiteFilter(e.target.value)}
              className="h-8 px-2 py-1 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
            >
              <option value="all">All Locations</option>
              <option value="yes">Onsite Only</option>
              <option value="no">Remote Only</option>
            </select>

            {/* Clear Filters Button */}
            {(searchTerm || searchDate || dateFrom || dateTo || selectedMonth || statusFilter !== "all" || onsiteFilter !== "all") && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all shadow-sm whitespace-nowrap"
              >
                <FiTrash2 className="w-3 h-3" />
                Clear
              </button>
            )}

            {/* Export Button */}
            <button
              onClick={downloadCSV}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 transition-all shadow-md whitespace-nowrap"
            >
              <FiDownload className="w-3 h-3" />
              Export
            </button>
          </div>
        </div>

        {/* Mobile Header - Title + Filters Toggle */}
        <div className="sm:hidden flex items-center justify-between gap-2 flex-wrap mb-3">
          <h1 className="text-base font-bold whitespace-nowrap">
            My <span className="text-indigo-600">Attendance</span>
          </h1>
          
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-gray-500">
              <strong>{filteredRecords.length}</strong> records
            </span>
          </div>
        </div>

        {/* Mobile Filters Toggle - Only visible on mobile */}
        <div className="sm:hidden mb-3">
          <div className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-gray-200">
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="flex items-center gap-2 text-sm font-semibold text-gray-700"
            >
              <FiFilter className="text-blue-600 text-base" />
              <span>Filters &amp; Actions</span>
              {showMobileFilters ? (
                <FaChevronUp className="text-gray-400" />
              ) : (
                <FaChevronDown className="text-gray-400" />
              )}
            </button>
          </div>

          {showMobileFilters && (
            <div className="mt-2 p-4 bg-white rounded-xl border border-gray-200 space-y-3">
              {/* Search */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Search</label>
                <div className="relative">
                  <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                  <input
                    type="text"
                    placeholder="Search date or reason..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                  />
                </div>
              </div>

              {/* Single Date Filter */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Date</label>
                <div className="relative">
                  <FaCalendarAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                  <input
                    type="date"
                    value={searchDate}
                    onChange={handleSearchDateChange}
                    onClick={(e) => e.target.showPicker && e.target.showPicker()}
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                  />
                </div>
              </div>

              {/* Date From */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">From Date</label>
                <div className="relative">
                  <FaCalendarAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                  <input
                    type="date"
                    value={dateFrom}
                    onChange={handleDateFromChange}
                    onClick={(e) => e.target.showPicker && e.target.showPicker()}
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                  />
                </div>
              </div>

              {/* Date To */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">To Date</label>
                <div className="relative">
                  <FaCalendarAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                  <input
                    type="date"
                    value={dateTo}
                    onChange={handleDateToChange}
                    onClick={(e) => e.target.showPicker && e.target.showPicker()}
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                  />
                </div>
              </div>

              {/* Month Filter */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Month</label>
                <div className="relative">
                  <FaCalendarAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                  <input
                    type="month"
                    value={selectedMonth}
                    onChange={handleMonthChange}
                    onClick={(e) => e.target.showPicker && e.target.showPicker()}
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white font-semibold"
                  />
                </div>
              </div>

              {/* Status Filter */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                >
                  <option value="all">All Status</option>
                  <option value="checked-in">Checked In</option>
                  <option value="checked-out">Checked Out</option>
                </select>
              </div>

              {/* Onsite Filter */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Location</label>
                <select
                  value={onsiteFilter}
                  onChange={(e) => setOnsiteFilter(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                >
                  <option value="all">All Locations</option>
                  <option value="yes">Onsite Only</option>
                  <option value="no">Remote Only</option>
                </select>
              </div>

              {/* Mobile Action Buttons */}
              <div className="pt-3 border-t border-gray-200 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={clearFilters}
                    className="flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all shadow-sm"
                  >
                    <FiTrash2 className="w-4 h-4" />
                    Clear
                  </button>
                  <button
                    onClick={downloadCSV}
                    className="flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 transition-all shadow-md"
                  >
                    <FiDownload className="w-4 h-4" />
                    Export
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* OT Info Banner */}
        <div className="p-3 mb-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-700">
            ⏱️ <strong>OT Calculation:</strong> OT hours are calculated when total hours exceed <strong>Assigned Shift Hours</strong> by more than <strong>30 minutes (0.5 hours)</strong>.
            <br />
            <span className="text-xs text-blue-600">💡 Example: If shift is 9h, OT starts after 9h 30m of work.</span>
          </p>
        </div>

        {/* Stats Cards - Reflects Filtered Data */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 md:gap-4 mb-6">
          <div className="emp-dash__stat">
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label">Total Records</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--rate">
                <FiFileText />
              </div>
            </div>
            <div className="emp-dash__stat-value">{filteredRecords.length}</div>
            <div className="emp-dash__stat-meta">
              {selectedMonth ? "selected month" : (filteredRecords.length !== records.length ? "filtered view" : "all records")}
            </div>
          </div>

          <div className="emp-dash__stat">
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label">Onsite Days</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--present">
                <FiMapPin />
              </div>
            </div>
            <div className="emp-dash__stat-value">{filteredRecords.filter(r => r.onsite).length}</div>
            <div className="emp-dash__stat-meta">office check-ins</div>
          </div>

          <div className="emp-dash__stat">
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label">Checked In</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--late">
                <FiCheckCircle />
              </div>
            </div>
            <div className="emp-dash__stat-value">{filteredRecords.filter(r => r.status === "checked-in").length}</div>
            <div className="emp-dash__stat-meta">open sessions</div>
          </div>

          <div className="emp-dash__stat">
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label">Full Days</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--present">
                <FiCheckSquare />
              </div>
            </div>
            <div className="emp-dash__stat-value">{filteredRecords.filter(r => (r.totalHours || r.hours || 0) >= 8).length}</div>
            <div className="emp-dash__stat-meta">8h+ days</div>
          </div>

          <div className="emp-dash__stat">
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label">OT Hours</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--late">
                <FiClock />
              </div>
            </div>
            <div className="emp-dash__stat-value text-base sm:text-lg md:text-xl font-bold truncate">
              {formatDecimalHours(filteredRecords.reduce((sum, r) => sum + calculateOTHoursFromRecord(r), 0))}
            </div>
            <div className="emp-dash__stat-meta">in filtered view</div>
          </div>

          <div className="emp-dash__stat">
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label">Claimed OT</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--present">
                <FiCheckCircle />
              </div>
            </div>
            <div className="emp-dash__stat-value">
              {filteredRecords.filter(r => isOTClaimed(r._id)).length}
            </div>
            <div className="emp-dash__stat-meta">records claimed</div>
          </div>
        </div>

        {/* Available OT Banner */}
        {availableOTCount > 0 && (
          <div className="p-3 mb-3 bg-orange-50 border border-orange-200 rounded-lg flex flex-wrap items-center justify-between">
            <div>
              <span className="text-sm font-medium text-orange-700">
                🕐 {availableOTCount} record(s) have OT available ({formatDecimalHours(totalOTAvailable)} total OT hours)
              </span>
            </div>
            {selectedOTIds.length > 0 && (
              <span className="text-xs text-orange-600 font-medium">
                {selectedOTIds.length} selected
              </span>
            )}
            <div className="flex gap-2">
              <button
                onClick={handleSelectAllOT}
                className="px-3 py-1 text-xs font-medium text-orange-700 bg-white border border-orange-300 rounded-lg hover:bg-orange-100 transition"
              >
                {selectedOTIds.length === availableOTCount && availableOTCount > 0 ? 'Deselect All' : 'Select All'}
              </button>
              <button
                onClick={handleBulkOTClaim}
                disabled={selectedOTIds.length === 0}
                className={`px-3 py-1 text-xs font-medium text-white rounded-lg transition ${
                  selectedOTIds.length === 0 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-orange-500 hover:bg-orange-600'
                }`}
              >
                Claim Selected ({selectedOTIds.length})
              </button>
            </div>
          </div>
        )}



        {/* Attendance Records Section */}
        <div className="emp-dash__card">
          <div className="emp-dash__card-header">
            <div>
              <h3 className="emp-dash__card-title">Attendance Records</h3>
              <p className="emp-dash__card-desc">Your daily check-in/out history with OT tracking.</p>
            </div>
          </div>
          {filteredRecords.length === 0 ? (
            <div className="emp-dash__card-body py-12 text-center text-gray-500">
              <div className="mb-3 text-4xl text-gray-300">📭</div>
              <p className="mb-1 text-sm font-semibold text-gray-800">No attendance records found</p>
              <p className="text-xs text-gray-500 mb-5 max-w-xs mx-auto">There are no records matching the selected search query or filters.</p>
              {(searchTerm || searchDate || dateFrom || dateTo || selectedMonth || statusFilter !== "all" || onsiteFilter !== "all") && (
                <button
                  onClick={clearFilters}
                  className="px-4 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-55 transition-all shadow-sm"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="emp-dash__table">
                  <thead>
                    <tr>
                      <th style={{ textAlign: "center" }}>
                        <input
                          type="checkbox"
                          checked={records.filter(r => hasOTAvailable(r)).length > 0 && selectedOTIds.length === records.filter(r => hasOTAvailable(r)).length}
                          onChange={handleSelectAllOT}
                          className="w-4 h-4 rounded border-gray-300 text-orange-500 focus:ring-orange-500"
                          disabled={records.filter(r => hasOTAvailable(r)).length === 0}
                        />
                      </th>
                      <th style={{ textAlign: "center" }}>Date</th>
                      <th style={{ textAlign: "center" }}>Check-In/Out</th>
                      <th style={{ textAlign: "center" }}>Shift</th>
                      <th style={{ textAlign: "center" }}>Hours</th>
                      <th style={{ textAlign: "center" }}>OT Hours</th>
                      <th style={{ textAlign: "center" }}>Claimed OT</th>
                      <th style={{ textAlign: "center" }}>OT Amount</th>
                      <th style={{ textAlign: "center" }}>Distance</th>
                      <th style={{ textAlign: "center" }}>Onsite</th>
                      <th style={{ textAlign: "center" }}>Reason</th>
                      <th style={{ textAlign: "center" }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentRecords.map((rec, idx) => {
                      const totalHours = rec.totalHours || rec.hours || 0;
                      const assignedShift = getCorrectShiftHours(rec);
                      
                      let hoursBadgeClass = 'text-red-700 bg-red-50 border-red-100';
                      if (totalHours >= assignedShift) hoursBadgeClass = 'text-emerald-700 bg-emerald-50 border-emerald-100';
                      else if (totalHours >= assignedShift * 0.5) hoursBadgeClass = 'text-amber-700 bg-amber-50 border-amber-100';
                      
                      const otHours = calculateOTHoursFromRecord(rec);
                      const hasOT = otHours > 0;
                      const claimed = isOTClaimed(rec._id);
                      const claimStatus = getOTClaimStatus(rec._id);
                      const isAvailable = hasOT && !claimed;
                      
                      let statusDisplay = "Pending";
                      let statusColor = "text-gray-400";
                      let bgColor = "bg-gray-50";
                      let borderColor = "border-gray-200";
                      
                      if (claimed && claimStatus) {
                        if (claimStatus.status === 'approved') {
                          statusDisplay = "Approved";
                          statusColor = "text-green-600";
                          bgColor = "bg-green-50";
                          borderColor = "border-green-200";
                        } else if (claimStatus.status === 'rejected') {
                          statusDisplay = "Rejected";
                          statusColor = "text-red-600";
                          bgColor = "bg-red-50";
                          borderColor = "border-red-200";
                        } else {
                          statusDisplay = "Pending";
                          statusColor = "text-yellow-600";
                          bgColor = "bg-yellow-50";
                          borderColor = "border-yellow-200";
                        }
                      }
                      
                      let otAmountDisplay = "-";
                      let otAmountColor = "text-gray-400";
                      if (claimed && claimStatus && claimStatus.otAmount) {
                        otAmountDisplay = `₹${claimStatus.otAmount.toFixed(2)}`;
                        otAmountColor = "text-green-600 font-semibold";
                      }
                      
                      return (
                        <tr
                          key={rec._id || idx}
                          className="transition-colors hover:bg-slate-50/50"
                        >
                          <td className="px-3 py-3 text-center">
                            {isAvailable && (
                              <input
                                type="checkbox"
                                checked={selectedOTIds.includes(rec._id)}
                                onChange={() => handleOTCheckboxChange(rec._id)}
                                className="w-4 h-4 rounded border-gray-300 text-orange-500 focus:ring-orange-500"
                              />
                            )}
                          </td>
                          <td className="px-3 py-3 text-center text-slate-600 text-[11px] font-bold whitespace-nowrap">
                            {formatDate(rec.checkInTime || rec.createdAt)}
                          </td>
                          <td className="px-3 py-3 text-center whitespace-nowrap">
                            {formatTimeWithStatus(rec)}
                          </td>
                          <td className="px-3 py-3 text-center whitespace-nowrap">
                            <span className="px-2 py-0.5 text-[10px] font-bold text-purple-600 bg-purple-50 rounded border border-purple-100">
                              {assignedShift}h
                            </span>
                          </td>
                          <td className="px-3 py-3 text-center whitespace-nowrap">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${hoursBadgeClass}`}>
                              {formatDecimalHours(totalHours)}
                            </span>
                          </td>
                          <td className="px-3 py-3 text-center whitespace-nowrap">
                            {hasOT ? (
                              <span className="px-2 py-0.5 text-[10px] font-bold text-orange-600 bg-orange-50 rounded border border-orange-200">
                                +{formatDecimalHours(otHours)}
                              </span>
                            ) : (
                              <span className="text-xs text-slate-300">-</span>
                            )}
                          </td>
                          <td className="px-3 py-3 text-center whitespace-nowrap">
                            {claimed ? (
                              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusColor} ${bgColor} ${borderColor}`}>
                                {statusDisplay}
                              </span>
                            ) : (
                              <span className="text-xs text-slate-300">-</span>
                            )}
                          </td>
                          <td className="px-3 py-3 text-center whitespace-nowrap">
                            <span className={otAmountColor}>
                              {otAmountDisplay}
                            </span>
                          </td>
                          <td className="px-3 py-3 text-center whitespace-nowrap">
                            <span className="px-2 py-0.5 text-[10px] font-bold text-slate-600 bg-slate-50 rounded border border-slate-100">
                              {rec.distance?.toFixed(0) || "0"}m
                            </span>
                          </td>
                          <td className="px-3 py-3 text-center whitespace-nowrap">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                rec.onsite
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                                  : "bg-indigo-50 text-indigo-700 border-indigo-100"
                              }`}
                            >
                              {rec.onsite ? "🏢 WFO" : "🏠 WFH"}
                            </span>
                          </td>
                          <td className="px-3 py-3 text-center whitespace-nowrap">
                            <span className="text-slate-600 bg-slate-50 px-2 py-0.5 rounded max-w-[100px] truncate block text-[11px]">
                              {rec.reason || "-"}
                            </span>
                          </td>
                          <td className="text-right whitespace-nowrap">
                            <span
                              className={`emp-dash__table-status ${
                                rec.status === "checked-in"
                                  ? "emp-dash__table-status--present"
                                  : "emp-dash__table-status--other"
                              }`}
                            >
                              {rec.status === "checked-in" ? "Active" : "Logged Out"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* ─── 🔥 FIXED PAGINATION SECTION ─── */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 border-t border-gray-200/50 bg-gray-50/30">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span>Show</span>
                    <select
                      value={itemsPerPage}
                      onChange={handleItemsPerPageChange}
                      className="p-1 border border-gray-300 rounded-md bg-white text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      <option value={5}>5</option>
                      <option value={10}>10</option>
                      <option value={20}>20</option>
                      <option value={50}>50</option>
                    </select>
                    <span>entries</span>
                  </div>
                  <div className="text-xs text-gray-500">
                    Showing <strong>{indexOfFirstItem + 1}-{Math.min(indexOfLastItem, filteredRecords.length)}</strong> of{" "}
                    <strong>{filteredRecords.length}</strong>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrevPage}
                    disabled={currentPage === 1}
                    className={`px-2.5 py-1 text-xs font-semibold border rounded-lg transition-all ${
                      currentPage === 1
                        ? "text-gray-400 bg-gray-100 border-gray-200 cursor-not-allowed"
                        : "text-gray-700 bg-white hover:bg-gray-55 border-gray-300 shadow-sm"
                    }`}
                  >
                    Previous
                  </button>

                  {getPageNumbers().map((page, index) => (
                    <button
                      key={index}
                      onClick={() => typeof page === 'number' ? handlePageClick(page) : null}
                      disabled={page === "..."}
                      className={`px-2.5 py-1 text-xs font-semibold border rounded-lg transition-all ${
                        page === "..."
                          ? "text-gray-400 bg-gray-100 border-gray-200 cursor-not-allowed"
                          : currentPage === page
                          ? "text-white bg-blue-600 border-blue-600"
                          : "text-gray-700 bg-white hover:bg-gray-55 border-gray-300 shadow-sm"
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    onClick={handleNextPage}
                    disabled={currentPage === totalPages}
                    className={`px-2.5 py-1 text-xs font-semibold border rounded-lg transition-all ${
                      currentPage === totalPages
                        ? "text-gray-400 bg-gray-100 border-gray-200 cursor-not-allowed"
                        : "text-gray-700 bg-white hover:bg-gray-55 border-gray-300 shadow-sm"
                    }`}
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      {/* Attendance Edit Request Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div className="w-full max-w-md bg-white shadow-2xl rounded-2xl animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-800">Request Record Edit</h2>
                <button onClick={() => setShowEditModal(false)} className="p-1 text-gray-500 transition hover:text-gray-700">✕</button>
              </div>
              <p className="mt-1 text-xs text-gray-500">Raise a request to admin to edit your attendance records</p>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block mb-1 text-xs font-semibold text-gray-700 uppercase tracking-wider">Employee ID & Name</label>
                <div className="flex gap-2">
                  <input type="text" value={employeeData?.employeeId || ""} disabled className="w-1/3 px-3 py-2 text-xs bg-gray-100 border border-gray-200 rounded-lg cursor-not-allowed" />
                  <input type="text" value={employeeData?.name || ""} disabled className="w-2/3 px-3 py-2 text-xs bg-gray-100 border border-gray-200 rounded-lg cursor-not-allowed" />
                </div>
              </div>

              <div>
                <label className="block mb-1 text-xs font-semibold text-gray-700 uppercase tracking-wider">Select Dates</label>
                <div className="flex gap-2">
                  <input type="date" value={requestDate} onChange={(e) => setRequestDate(e.target.value)} className="flex-1 px-3 py-2 text-xs border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500" />
                  <button type="button" onClick={handleAddRequestDate} className="px-3 py-1 text-xs font-bold text-white transition bg-indigo-600 rounded-lg hover:bg-indigo-700">+ Add</button>
                </div>
                {selectedRequestDates.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {selectedRequestDates.map(date => (
                      <span key={date} className="flex items-center gap-1 px-2 py-1 text-[10px] font-semibold text-blue-700 bg-blue-100 border border-blue-200 rounded-full">
                        {date}
                        <button onClick={() => handleRemoveRequestDate(date)} className="text-blue-600 hover:text-blue-700">×</button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block mb-1 text-xs font-semibold text-gray-700 uppercase tracking-wider">Comment / Reason</label>
                <textarea value={requestComment} onChange={(e) => setRequestComment(e.target.value)} placeholder="Explain why you need to edit these records..." className="w-full h-24 px-3 py-2 text-xs border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500" />
              </div>

              <div className="flex gap-2 pt-2">
                <button onClick={() => setShowEditModal(false)} className="flex-1 px-4 py-2 text-xs font-bold text-gray-700 transition bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                <button onClick={handleSubmitEditRequest} disabled={submittingRequest} className={`flex-1 px-4 py-2 text-xs font-bold text-white transition rounded-lg shadow-lg ${submittingRequest ? "bg-gray-400 cursor-not-allowed" : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"}`}>
                  {submittingRequest ? "Submitting..." : "Submit Request"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk OT Claim Modal */}
      {showOTClaimModal && selectedOTRecords.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div className="w-full max-w-md bg-white shadow-2xl rounded-2xl animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-orange-700 flex items-center gap-2">
                  <FaClock className="text-orange-500" /> Claim OT ({selectedOTRecords.length} records)
                </h2>
                <button onClick={() => setShowOTClaimModal(false)} className="p-1 text-gray-500 transition hover:text-gray-700">✕</button>
              </div>
              <p className="mt-1 text-xs text-gray-500">Claim overtime for selected records</p>
              <p className="text-xs text-orange-600 mt-1">
                💡 Click <span className="font-bold">✕</span> on any record to remove it from claim
              </p>
            </div>

            <div className="p-6 space-y-4">
              <div className="max-h-40 overflow-y-auto space-y-1">
                {selectedOTRecords.map((record, idx) => {
                  const otHours = calculateOTHoursFromRecord(record);
                  return (
                    <div key={idx} className="flex items-center justify-between p-2 bg-orange-50 rounded-lg border border-orange-200 text-xs">
                      <div className="flex-1 flex justify-between items-center mr-2">
                        <span className="font-medium text-gray-700">{formatDate(record.checkInTime)}</span>
                        <span className="font-bold text-orange-600">+{formatDecimalHours(otHours)}</span>
                      </div>
                      <button
                        onClick={() => handleUnselectFromPopup(record._id)}
                        className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition flex-shrink-0"
                        title="Remove from selection"
                      >
                        <FaTimes size={14} />
                      </button>
                    </div>
                  );
                })}
                
                {/* Total OT Hours */}
                <div className="p-2 mt-1 bg-orange-100 rounded-lg border border-orange-300">
                  <div className="flex justify-between font-semibold">
                    <span>Total OT Hours</span>
                    <span className="text-orange-700">
                      {formatDecimalHours(selectedOTRecords.reduce((sum, r) => 
                        sum + calculateOTHoursFromRecord(r), 0
                      ))}
                    </span>
                  </div>
                </div>

                {/* Remove All button */}
                {selectedOTRecords.length > 1 && (
                  <button
                    onClick={() => {
                      if (window.confirm("Remove all records from selection?")) {
                        setSelectedOTRecords([]);
                        setSelectedOTIds([]);
                        setShowOTClaimModal(false);
                      }
                    }}
                    className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1 mt-1"
                  >
                    <FaTrash size={10} /> Remove All
                  </button>
                )}
              </div>

              <div>
                <label className="block mb-1 text-xs font-semibold text-gray-700 uppercase tracking-wider">Reason for OT Claim</label>
                <textarea
                  value={otClaimReason}
                  onChange={(e) => setOTClaimReason(e.target.value)}
                  placeholder="Why are you claiming overtime for these days?"
                  className="w-full h-24 px-3 py-2 text-xs border border-gray-300 rounded-lg focus:ring-1 focus:ring-orange-500"
                  required
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button onClick={() => setShowOTClaimModal(false)} className="flex-1 px-4 py-2 text-xs font-bold text-gray-700 transition bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                <button onClick={handleSubmitBulkOTClaim} disabled={submittingOTClaim} className={`flex-1 px-4 py-2 text-xs font-bold text-white transition rounded-lg shadow-lg ${submittingOTClaim ? "bg-gray-400 cursor-not-allowed" : "bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700"}`}>
                  {submittingOTClaim ? "Submitting..." : `Claim ${selectedOTRecords.length} OT`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}