import { saveAs } from "file-saver";
import JSZip from "jszip";
import { useEffect, useRef, useState } from "react";
import { FaBuilding, FaUserTag, FaTimes, FaCalendarAlt, FaSearch, FaChevronDown, FaChevronUp, FaStar, FaTrophy, FaMedal, FaAward } from "react-icons/fa";
import { FiFilter, FiMapPin, FiUserCheck, FiUsers, FiCoffee, FiTrendingUp, 
  FiDownload, 
  FiTrash2, 
  FiPlus,
  FiRotateCcw,
  FiChevronUp as FiChevronUpIcon,
  FiChevronDown as FiChevronDownIcon } from "react-icons/fi";
import * as XLSX from "xlsx";
import { API_BASE_URL } from "../config";
import "../index.css";
import "./AttendanceSummary.css";
import "./EmployeeDashboard.css";
import "./EmployeeLeaves.css";

const BASE_URL = API_BASE_URL;

const WEEKEND_DAYS = [0];

const formatDateLocal = (date) => {
  if (!date) return '';
  const d = new Date(date);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const formatMonthLocal = (date) => {
  if (!date) return '';
  const d = new Date(date);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${yyyy}-${mm}`;
};

const holidayAppliesToDepartment = (holiday, employeeDepartment) => {
  if (!holiday) return false;
  let depts = [];
  if (Array.isArray(holiday.departments) && holiday.departments.length > 0) {
    depts = holiday.departments;
  } else if (holiday.department && typeof holiday.department === 'string') {
    const depStr = holiday.department.trim();
    if (depStr.toLowerCase() !== "all" && depStr.toLowerCase() !== "all departments") {
      depts = depStr.split(",").map(d => d.trim()).filter(Boolean);
    }
  }
  if (depts.length === 0) return true;
  if (depts.some(d => d.toLowerCase() === "all" || d.toLowerCase() === "all departments")) {
    return true;
  }
  if (!employeeDepartment) return true;
  const empDept = employeeDepartment.toLowerCase().trim();
  return depts.some(d => d.toLowerCase().trim() === empDept);
};

export default function AttendanceSummary() {
  const [clientId, setClientId] = useState("");   // ✅ ADD
  const [editedRows, setEditedRows] = useState({});
  const [shiftsData, setShiftsData] = useState([]);
  const [masterShifts, setMasterShifts] = useState([]);
  const [weekOffPolicies, setWeekOffPolicies] = useState([]);
  const [holidays, setHolidays] = useState([]);

  const fetchHolidaysFallback = async () => {
    try {
      const res = await fetch(`${BASE_URL}/holidays/all`);
      const data = await res.json();
      setHolidays(Array.isArray(data) ? data : []);
    } catch (err) {
      setHolidays([]);
    }
  };

  // ✅ Step 1: clientId resolve karo (mount pe)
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

  console.log("✅ AttendanceSummary clientId:", cid);
  if (cid) setClientId(cid);
}, []);
  const [searchTerm, setSearchTerm] = useState("");
  
  const [filterDepartment, setFilterDepartment] = useState("");
  const [filterDesignation, setFilterDesignation] = useState("");
  const [showDepartmentFilter, setShowDepartmentFilter] = useState(false);
  const [showDesignationFilter, setShowDesignationFilter] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  
  const [uniqueDepartments, setUniqueDepartments] = useState([]);
  const [uniqueDesignations, setUniqueDesignations] = useState([]);
  
  const departmentFilterRef = useRef(null);
  const designationFilterRef = useRef(null);

  const [records, setRecords] = useState([]);
  const [filteredRecords, setFilteredRecords] = useState([]);
  const [employeeSummary, setEmployeeSummary] = useState([]);
  const [filteredSummary, setFilteredSummary] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [employeeDetails, setEmployeeDetails] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saveStatus, setSaveStatus] = useState("");
  const [regularizationRequests, setRegularizationRequests] = useState([]);

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const previousSummaryRef = useRef([]);
  const autoSaveIntervalRef = useRef(null);
  const saveStatusTimeoutRef = useRef(null);
  const isSavingRef = useRef(false);
  const lastSaveTimestampRef = useRef(0);

  const [showAttendancePopup, setShowAttendancePopup] = useState(false);
  const [selectedEmployeeAttendance, setSelectedEmployeeAttendance] = useState([]);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [employeeLeaves, setEmployeeLeaves] = useState({});
  const [employeesMasterData, setEmployeesMasterData] = useState({});

  const [selectedEmployeesForBulkUpdate, setSelectedEmployeesForBulkUpdate] = useState([]);
  const [showBulkUpdateModal, setShowBulkUpdateModal] = useState(false);
  const [bulkUpdateEmployees, setBulkUpdateEmployees] = useState([]);

  const [showZeroAttendanceModal, setShowZeroAttendanceModal] = useState(false);
  const [zeroAttendanceEmployeesList, setZeroAttendanceEmployeesList] = useState([]);
  const [selectedZeroAttendanceEmployees, setSelectedZeroAttendanceEmployees] = useState([]);

  const [topPerformers, setTopPerformers] = useState([]);
  const [allPerformers, setAllPerformers] = useState([]);
  const [showTopPerformersModal, setShowTopPerformersModal] = useState(false);
  const [showAllPerformersModal, setShowAllPerformersModal] = useState(false);
  const [selectedPerformer, setSelectedPerformer] = useState(null);
  const [performerDetails, setPerformerDetails] = useState(null);
  const [showPerformerDetailModal, setShowPerformerDetailModal] = useState(false);

  // 🚀 Attendance Details Modal Selection & Bulk Edit State
  const [selectedModalDates, setSelectedModalDates] = useState([]);
  const [modalBulkCheckIn, setModalBulkCheckIn] = useState("");
  const [modalBulkCheckOut, setModalBulkCheckOut] = useState("");
  const [modalBulkHours, setModalBulkHours] = useState("");
  const [isBulkSavingModal, setIsBulkSavingModal] = useState(false);

  // 📦 Bulk Update Backups & Restore State
  const [showBackupModal, setShowBackupModal] = useState(false);
  const [backupList, setBackupList] = useState([]);
  const [loadingBackups, setLoadingBackups] = useState(false);
  const [restoringBatchId, setRestoringBatchId] = useState(null);
  const [backupFilterEmployee, setBackupFilterEmployee] = useState(false);
  const [backupFilterMonth, setBackupFilterMonth] = useState(true);

  // ✅ Confirmation Popup State (for Save / Update actions)
  const [confirmPopup, setConfirmPopup] = useState(null);

  // ⚙️ Shift-Wise Day Type Rules (Thresholds for Full Day, Half Day, Leave)
  const DEFAULT_SHIFT_DAY_TYPE_RULES = {
    4:    { fullDayMin: 216, halfDayMin: 120 }, // 3h 36m, 2h 00m
    5:    { fullDayMin: 270, halfDayMin: 150 }, // 4h 30m, 2h 30m
    6:    { fullDayMin: 324, halfDayMin: 180 }, // 5h 24m, 3h 00m
    7:    { fullDayMin: 378, halfDayMin: 210 }, // 6h 18m, 3h 30m
    8:    { fullDayMin: 432, halfDayMin: 240 }, // 7h 12m, 4h 00m
    9:    { fullDayMin: 510, halfDayMin: 270 }, // 8h 30m, 4h 30m
    10:   { fullDayMin: 570, halfDayMin: 300 }, // 9h 30m, 5h 00m
    11:   { fullDayMin: 594, halfDayMin: 330 }, // 9h 54m, 5h 30m
    11.5: { fullDayMin: 621, halfDayMin: 345 }, // 10h 21m, 5h 45m
    12:   { fullDayMin: 648, halfDayMin: 360 }  // 10h 48m, 6h 00m
  };

  const [dayTypeRules, setDayTypeRules] = useState(() => {
    try {
      const saved = localStorage.getItem("attendance_day_type_rules");
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return DEFAULT_SHIFT_DAY_TYPE_RULES;
  });
  const [showDayTypeSettingsModal, setShowDayTypeSettingsModal] = useState(false);
  const [editingShiftRuleDuration, setEditingShiftRuleDuration] = useState(9);

  const getDayTypeRuleForShift = (shiftDuration) => {
    const dur = (parseFloat(shiftDuration) > 0 && !isNaN(shiftDuration)) ? parseFloat(shiftDuration) : 9;
    const rules = dayTypeRules || DEFAULT_SHIFT_DAY_TYPE_RULES;
    const key = Object.keys(rules).find(k => Math.abs(parseFloat(k) - dur) < 0.1);
    if (key && rules[key]) return rules[key];
    return {
      fullDayMin: dur >= 9 ? Math.round((dur - 0.5) * 60) : Math.round(dur * 60 * 0.90),
      halfDayMin: Math.round(dur * 60 * 0.50)
    };
  };

  // ✅ Parse time helper (handles "05:00 PM", "6:30 AM", "10am", "1pm", "17:00", etc.)
  const parseHM = (t) => {
    if (!t) return null;
    const m = String(t).trim().match(/(\d{1,2})(?:[:.](\d{2}))?\s*(AM|PM|am|pm)?/i);
    if (!m || (!m[2] && !m[3])) return null;
    let h = parseInt(m[1], 10);
    const mn = m[2] ? parseInt(m[2], 10) : 0;
    const ampm = m[3] ? m[3].toUpperCase() : null;
    if (ampm === 'PM' && h < 12) h += 12;
    if (ampm === 'AM' && h === 12) h = 0;
    const formatted24 = `${String(h).padStart(2, '0')}:${String(mn).padStart(2, '0')}`;
    return { h, m: mn, formatted24 };
  };

  // ✅ Auto calculate hours between check-in and check-out (supports overnight)
  const calculateHoursBetween = (startStr, endStr) => {
    if (!startStr || !endStr) return 0;
    const st = parseHM(startStr);
    const en = parseHM(endStr);
    if (!st || !en) return 0;
    let sm = st.h * 60 + st.m;
    let em = en.h * 60 + en.m;
    if (em < sm) em += 24 * 60; // Handle overnight shift
    const diff = (em - sm) / 60;
    return parseFloat(diff.toFixed(2));
  };

  // ✅ Parse hours from "8:40", "8h 40m", "9:00" or decimal 8.67
  const parseHoursToDecimal = (val) => {
    if (val === undefined || val === null || val === "") return 0;
    if (typeof val === "number") return val;
    const s = String(val).trim();
    if (s.includes(":")) {
      const parts = s.split(":");
      const h = parseInt(parts[0], 10) || 0;
      const m = parseInt(parts[1], 10) || 0;
      return parseFloat((h + m / 60).toFixed(2));
    }
    const hmMatch = s.match(/(\d+)\s*h(?:rs?)?\s*(\d+)?\s*m?/i);
    if (hmMatch) {
      const h = parseInt(hmMatch[1], 10) || 0;
      const m = parseInt(hmMatch[2] || "0", 10) || 0;
      return parseFloat((h + m / 60).toFixed(2));
    }
    return parseFloat(s) || 0;
  };

  // ✅ Format decimal hours to normal format "9:00", "8:40", "3:17"
  const formatHoursToDisplay = (val) => {
    if (val === undefined || val === null || val === "" || val === 0) return "0:00";
    if (typeof val === "string" && val.includes(":")) return val;
    const num = parseFloat(val);
    if (isNaN(num) || num <= 0) return "0:00";
    const h = Math.floor(num);
    let m = Math.round((num - h) * 60);
    let finalH = h;
    if (m >= 60) {
      finalH += 1;
      m = 0;
    }
    return finalH + ":" + String(m).padStart(2, '0');
  };

  // ✅ Helper to build ISO string with Indian timezone (+05:30) and next-day checkout for overnight
  const buildDateTime = (dateKey, timeStr, checkInTimeStr = null) => {
    if (!dateKey || !timeStr) return null;
    let targetDate = dateKey;
    if (checkInTimeStr) {
      const cin = parseHM(checkInTimeStr);
      const cout = parseHM(timeStr);
      if (cin && cout) {
        const cinMin = cin.h * 60 + cin.m;
        const coutMin = cout.h * 60 + cout.m;
        if (coutMin < cinMin) {
          const parts = dateKey.split('-').map(Number);
          const nextDate = new Date(parts[0], parts[1] - 1, parts[2] + 1);
          targetDate = nextDate.getFullYear() + '-' + String(nextDate.getMonth() + 1).padStart(2, '0') + '-' + String(nextDate.getDate()).padStart(2, '0');
        }
      }
    }
    return targetDate + 'T' + timeStr + ':00+05:30';
  };

  // ✅ Format ISO time to "HH:mm" in Asia/Kolkata timezone
  const formatTimeForInput = (isoString) => {
    if (!isoString) return "";
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleTimeString('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  };

  // ✅ HARDCODED SHIFT TIMES — master source
  const HARDCODED_SHIFT_TIMES = {
    "A":  { start: "07:00", end: "17:00" },
    "B":  { start: "10:00", end: "19:00" },
    "C":  { start: "11:00", end: "20:00" },
    "D":  { start: "09:00", end: "21:00" },
    "E":  { start: "07:00", end: "21:30" },
    "F":  { start: "06:30", end: "22:00" },
    "G":  { start: "16:00", end: "23:00" },
    "H":  { start: "17:00", end: "22:00" },
    "I":  { start: "18:00", end: "22:00" },
    "J":  { start: "10:00", end: "22:00" },
    "K":  { start: "10:00", end: "21:30" },
    "L":  { start: "01:00", end: "12:00" },
    "M":  { start: "08:00", end: "14:00" },
    "N":  { start: "18:00", end: "23:00" },
    "O":  { start: "17:00", end: "23:00" },
    "P":  { start: "06:30", end: "17:00" },
    "S":  { start: "06:30", end: "13:00" },
    "BR": { start: "07:00", end: "21:30" },
  };

  const getEmployeeShiftTimings = (employeeId, targetDate = null) => {
    const emp = employees.find(e => e.employeeId === employeeId);

    let start = null;
    let end = null;
    let shiftType = emp?.shiftType || null;

    // Priority 1: Shift assignment lookup (supports standard / weekly / monthly per date)
    const shift = getEmployeeShift(employeeId, null, targetDate);
    if (shift?.start && shift?.end) {
      start = shift.start;
      end = shift.end;
    }
    if (shift?.shiftType) {
      shiftType = shift.shiftType;
    }

    // Priority 2: Backend resolved shiftStart/shiftEnd on employee (only when not weekly override)
    if ((!start || !end) && emp?.shiftStart && emp?.shiftEnd) {
      start = emp.shiftStart;
      end = emp.shiftEnd;
    }

    // Priority 3: Backend shiftType → HARDCODED
    if ((!start || !end) && shiftType && HARDCODED_SHIFT_TIMES[shiftType]) {
      start = HARDCODED_SHIFT_TIMES[shiftType].start;
      end = HARDCODED_SHIFT_TIMES[shiftType].end;
    }

    if (!start) start = "09:00";
    if (!end) end = "18:00";

    const st = parseHM(start) || { h: 9, m: 0, formatted24: "09:00" };
    const en = parseHM(end) || { h: 18, m: 0, formatted24: "18:00" };

    let sm2 = st.h * 60 + st.m;
    let em2 = en.h * 60 + en.m;
    if (em2 <= sm2) em2 += 24 * 60;
    const shiftHours = parseFloat(((em2 - sm2) / 60).toFixed(2));

    return {
      start: st.formatted24,
      end: en.formatted24,
      rawStart: start,
      rawEnd: end,
      shiftHours: (shiftHours > 0 && shiftHours <= 24) ? shiftHours : 9,
      startHour: st.h,
      startMinute: st.m,
      endHour: en.h,
      endMinute: en.m,
      shiftType: shiftType,
      shiftName: shift?.shiftName || (shiftType ? `Shift ${shiftType}` : 'General'),
      assignmentMode: shift?.assignmentMode || emp?.assignmentMode || 'standard',
      weekwiseShifts: shift?.weekwiseShifts || emp?.weekwiseShifts || [],
      weekNum: shift?.weekNum || null,
    };
  };

  const getEmployeeShiftHours = (employeeId, targetDate = null) => {
    if (!employeeId) return 9;
    const timings = getEmployeeShiftTimings(employeeId, targetDate);
    return (timings?.shiftHours && !isNaN(timings.shiftHours) && timings.shiftHours > 0) ? timings.shiftHours : 9;
  };
  const calculateAttendanceStatus = (employeeId, checkInTime, checkOutTime, totalHours, targetDate = null) => {
    if (!checkInTime) { 
      return { 
        status: 'absent', 
        message: '❌ Absent', 
        color: 'text-red-600 bg-red-50 border-red-100',
        icon: '❌',
        shortMessage: 'Absent'
      };
    }
    
    const resolvedDate = targetDate || formatDateLocal(checkInTime);
    const shiftTimings = getEmployeeShiftTimings(employeeId, resolvedDate);
    const checkInDate = new Date(checkInTime);
    const shiftStart = new Date(checkInTime);
    shiftStart.setHours(shiftTimings.startHour, shiftTimings.startMinute, 0, 0);
    
    const diffMinutes = (checkInDate - shiftStart) / (1000 * 60);
    
    const shiftHours = shiftTimings.shiftHours || 9;
    const actualHours = totalHours || 0;
    const actualMinutes = Math.round(actualHours * 60);
    const rule = getDayTypeRuleForShift(shiftHours);

    if (checkInTime && !checkOutTime) {
      return { 
        status: 'single_punch', 
        message: '📤 Single Punch', 
        shortMessage: 'Single Punch',
        color: 'text-purple-700 bg-purple-50 border-purple-200',
        icon: '📤'
      };
    }

    if (actualMinutes >= rule.fullDayMin) {
      return { 
        status: 'full_day', 
        message: '✅ Full Day', 
        shortMessage: 'Full Day',
        color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
        icon: '✅'
      };
    } else if (actualMinutes >= rule.halfDayMin) {
      return { 
        status: 'half_day', 
        message: '🌓 Half Day', 
        shortMessage: 'Half Day',
        color: 'text-amber-700 bg-amber-50 border-amber-200',
        icon: '🌓'
      };
    } else if (checkOutTime && actualHours > 0) {
      return { 
        status: 'leave',
        message: '❌ Leave (< Half Day)',
        shortMessage: 'Leave',
        color: 'text-rose-700 bg-rose-50 border-rose-200',
        icon: '❌'
      };
    } else if (diffMinutes >= 60) {
      return { 
        status: 'half_day', 
        message: '🌓 Half Day (' + Math.round(diffMinutes) + ' mins late)', 
        shortMessage: 'Half Day',
        color: 'text-amber-700 bg-amber-50 border-amber-200',
        icon: '🌓'
      };
    } else if (diffMinutes > 15) {
      return { 
        status: 'late', 
        message: '⏰ Late (' + Math.round(diffMinutes) + ' mins)', 
        shortMessage: 'Late',
        color: 'text-orange-600 bg-orange-50 border-orange-200',
        icon: '⏰'
      };
    } else {
      return { 
        status: 'present', 
        message: '📌 Present', 
        shortMessage: 'Present',
        color: 'text-blue-700 bg-blue-50 border-blue-200',
        icon: '📌'
      };
    }
  };

  const getEmployeeAttendanceStatus = (employeeId, month) => {
    if (!employeeId || !month) { 
      return { 
        status: 'unknown', 
        message: 'No Data', 
        shortMessage: 'No Data',
        color: 'text-gray-500 bg-gray-50 border-gray-200',
        icon: '⚪'
      };
    }
    
    const empRecords = records.filter(r => {
      if (r.employeeId !== employeeId) return false;
      if (!r.checkInTime) return false;
      const recMonth = formatMonthLocal(r.checkInTime);
      return recMonth === month;
    });
    
    if (empRecords.length === 0) {
      return { 
        status: 'absent', 
        message: '❌ No Attendance', 
        shortMessage: 'No Attendance',
        color: 'text-red-600 bg-red-50 border-red-100',
        icon: '❌'
      };
    }
    
    const latestRecord = empRecords.reduce((a, b) => 
      new Date(a.checkInTime) > new Date(b.checkInTime) ? a : b
    );
    
    return calculateAttendanceStatus(
      employeeId, 
      latestRecord.checkInTime, 
      latestRecord.checkOutTime, 
      latestRecord.totalHours || latestRecord.hours || 0,
      formatDateLocal(latestRecord.checkInTime)
    );
  };

  const getEmployeeShiftHoursForOT = (employeeId, targetDate = null) => {
    return getEmployeeShiftHours(employeeId, targetDate) || 9;
  };

  const calculateOTForRecord = (employeeId, totalHours, targetDate = null) => {
    const shiftHours = getEmployeeShiftHoursForOT(employeeId, targetDate);
    if (!totalHours || totalHours === 0) return 0;
    const ot = totalHours - shiftHours;
    return ot > 0 ? parseFloat(ot.toFixed(2)) : 0;
  };

  const calculateEmployeeOT = (employeeId) => {
    if (!employeeId) return 0;
    let totalOT = 0;
    if (!records || records.length === 0) return 0;
    
    records.forEach((rec) => {
      if (rec.employeeId !== employeeId) return;
      if (!rec.checkInTime) return;
      
      if (selectedMonth && rec.checkInTime) {
        const recMonth = formatMonthLocal(rec.checkInTime);
        if (recMonth !== selectedMonth) return;
      }
      
      const recordDate = formatDateLocal(rec.checkInTime);
      if (fromDate && toDate && rec.checkInTime) {
        if (recordDate < fromDate || recordDate > toDate) return;
      }
      
      const hours = rec.totalHours || rec.hours || 0;
      const ot = calculateOTForRecord(employeeId, hours, recordDate);
      totalOT += ot;
    });
    
    return parseFloat(totalOT.toFixed(2));
  };

  const formatDecimalHours = (decimalHours) => {
    if (decimalHours === undefined || decimalHours === null || isNaN(decimalHours)) return "0h 0m";
    const num = Math.max(0, parseFloat(decimalHours) || 0);
    const hours = Math.floor(num);
    const minutes = Math.round((num - hours) * 60);
    if (minutes === 60) {
      return `${hours + 1}h 0m`;
    }
    return `${hours}h ${minutes}m`;
  };

  const formatOTHours = (decimalHours) => {
    if (decimalHours === null || decimalHours === undefined || isNaN(decimalHours)) {
      return "0.0";
    }
    if (decimalHours === 0) return "0.0";
    return decimalHours.toFixed(1);
  };

  const getAllDatesOfMonth = (month) => {
    if (!month) return [];
    const [year, m] = month.split("-");
    const start = new Date(year, m - 1, 1);
    const end = new Date(year, m, 0);
    const dates = [];
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      dates.push(new Date(d));
    }
    return dates;
  };

  // 🔹 Helper: Week-Day name mapping for week-off calculations
  const WEEK_DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const WEEK_DAY_MAP = {
    Sunday: 0,
    Monday: 1,
    Tuesday: 2,
    Wednesday: 3,
    Thursday: 4,
    Friday: 5,
    Saturday: 6
  };

  const getEmployeeWeekOffPolicies = (employeeId, policies = weekOffPolicies, targetMonth = null) => {
    if (!employeeId || !Array.isArray(policies)) return [];
    const empIdStr = String(employeeId);
    const sorted = [...policies].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    const specific = sorted.filter(p =>
      !p.selectAllEmployees &&
      Array.isArray(p.selectedEmployees) &&
      p.selectedEmployees.some(e => String(e.employeeId) === empIdStr || String(e._id) === empIdStr)
    );
    const globalPolicies = sorted.filter(p => p.selectAllEmployees);

    if (targetMonth) {
      const matchMonth = (p) => !Array.isArray(p.selectedMonths) || p.selectedMonths.length === 0 || p.selectedMonths.includes(targetMonth);
      const specForMonth = specific.filter(matchMonth);
      if (specForMonth.length > 0) return [specForMonth[0]];
      const globForMonth = globalPolicies.filter(matchMonth);
      if (globForMonth.length > 0) return [globForMonth[0]];
    }

    if (specific.length > 0) return [specific[0]];
    return globalPolicies.slice(0, 1);
  };

  const getEmployeeWeekOffDates = (employeeId, month) => {
    if (!month) return [];
    const targetMonth = month;
    const [year, monthNum] = targetMonth.split('-').map(Number);
    const daysInMonth = new Date(year, monthNum, 0).getDate();
    const policies = getEmployeeWeekOffPolicies(employeeId, weekOffPolicies, targetMonth);
    const offDatesSet = new Set();

    policies.forEach(policy => {
      const hasSpecificMonths = Array.isArray(policy.selectedMonths) && policy.selectedMonths.length > 0;
      if (hasSpecificMonths && !policy.selectedMonths.includes(targetMonth)) {
        if (Array.isArray(policy.specificDates)) {
          policy.specificDates.forEach(d => {
            if (typeof d === 'string' && d.startsWith(targetMonth)) offDatesSet.add(d);
          });
        }
        return;
      }

      const mode = policy.selectionMode || 'weekly';

      // 1. Weekly repeating pattern (Strict 1:1 match with WeekOff.js)
      if ((mode === 'weekly' || !mode) && Array.isArray(policy.weekOffDays) && policy.weekOffDays.length > 0) {
        policy.weekOffDays.forEach(dayName => {
          const fullDay = dayName.length === 3 ? WEEK_DAY_NAMES.find(d => d.startsWith(dayName)) : dayName;
          const targetDay = WEEK_DAY_MAP[fullDay];
          if (targetDay === undefined) return;
          for (let day = 1; day <= daysInMonth; day++) {
            const dateObj = new Date(year, monthNum - 1, day);
            if (dateObj.getDay() === targetDay) {
              offDatesSet.add(`${year}-${String(monthNum).padStart(2, '0')}-${String(day).padStart(2, '0')}`);
            }
          }
        });
      }

      // 2. Week-wise pattern (Strict 1:1 match with WeekOff.js)
      if (mode === 'weekwise' && Array.isArray(policy.weekwiseSelection) && policy.weekwiseSelection.length > 0) {
        policy.weekwiseSelection.forEach(({ week, day }) => {
          const fullDay = day && day.length === 3 ? WEEK_DAY_NAMES.find(d => d.startsWith(day)) : day;
          const targetDay = WEEK_DAY_MAP[fullDay];
          if (targetDay === undefined) return;
          const firstDayOfMonth = new Date(year, monthNum - 1, 1);
          const firstDayOffset = (targetDay - firstDayOfMonth.getDay() + 7) % 7;
          const targetDate = 1 + firstDayOffset + (week - 1) * 7;
          if (targetDate > 0 && targetDate <= daysInMonth) {
            offDatesSet.add(`${year}-${String(monthNum).padStart(2, '0')}-${String(targetDate).padStart(2, '0')}`);
          }
        });
      }

      // 3. Monthly pattern (Strict 1:1 match with WeekOff.js)
      if (mode === 'monthly' && Array.isArray(policy.monthlyPattern) && policy.monthlyPattern.length > 0) {
        policy.monthlyPattern.forEach(({ occurrence, day }) => {
          const fullDay = day && day.length === 3 ? WEEK_DAY_NAMES.find(d => d.startsWith(day)) : day;
          const targetDay = WEEK_DAY_MAP[fullDay];
          if (targetDay === undefined) return;
          const matching = [];
          for (let d = 1; d <= daysInMonth; d++) {
            if (new Date(year, monthNum - 1, d).getDay() === targetDay) matching.push(d);
          }
          const occMap = { "1st": 1, "2nd": 2, "3rd": 3, "4th": 4, last: -1 };
          const occ = occMap[occurrence];
          let dayToPush = null;
          if (occ === -1 && matching.length > 0) dayToPush = matching[matching.length - 1];
          else if (occ && matching[occ - 1]) dayToPush = matching[occ - 1];
          if (dayToPush) {
            offDatesSet.add(`${year}-${String(monthNum).padStart(2, '0')}-${String(dayToPush).padStart(2, '0')}`);
          }
        });
      }

      // 4. Specific Dates (Strict 1:1 match with WeekOff.js)
      if (Array.isArray(policy.specificDates) && policy.specificDates.length > 0) {
        policy.specificDates.forEach(d => {
          if (typeof d === 'string' && d.startsWith(targetMonth)) offDatesSet.add(d);
        });
      }
    });

    // Fallback: If no WeekOff policy matched, use employee.weekOffDay (default Sunday)
    if (offDatesSet.size === 0) {
      const empInfo = employees.find(e => String(e.employeeId) === String(employeeId)) || employeeSummary.find(e => String(e.employeeId) === String(employeeId));
      const fallbackDay = empInfo?.weekOffDay || 'Sunday';
      const targetDay = WEEK_DAY_MAP[fallbackDay];
      if (targetDay !== undefined) {
        for (let day = 1; day <= daysInMonth; day++) {
          const dateObj = new Date(year, monthNum - 1, day);
          if (dateObj.getDay() === targetDay) {
            offDatesSet.add(`${year}-${String(monthNum).padStart(2, '0')}-${String(day).padStart(2, '0')}`);
          }
        }
      }
    }

    return Array.from(offDatesSet).sort();
  };

  const isEmployeeWeekOff = (employeeId, dateKey) => {
    if (!employeeId || !dateKey) return false;
    const month = dateKey.slice(0, 7);
    const offDates = getEmployeeWeekOffDates(employeeId, month);
    return offDates.includes(dateKey);
  };

  const getWeekoffDatesForEmployee = (employeeId, month) => {
    if (month === undefined && typeof employeeId === 'string' && employeeId.includes('-')) {
      return getEmployeeWeekOffDates(selectedEmployee, employeeId);
    }
    return getEmployeeWeekOffDates(employeeId, month);
  };

  const getWorkingDaysForEmployee = (employeeId, month) => {
    const targetMonth = month || (typeof employeeId === 'string' && employeeId.includes('-') ? employeeId : selectedMonth);
    const targetEmpId = month ? employeeId : selectedEmployee;
    if (!targetMonth) return [];

    const monthDates = getAllDatesOfMonth(targetMonth);
    const weekoffDates = getWeekoffDatesForEmployee(targetEmpId, targetMonth);
    const today = new Date();
    const todayStr = formatDateLocal(today);
    const currentMonth = formatMonthLocal(new Date());
    
    return monthDates.filter(date => {
      const dateKey = date.toLocaleDateString('en-CA');
      if (weekoffDates.includes(dateKey)) return false;
      if (targetMonth === currentMonth && dateKey > todayStr) return false;
      return true;
    });
  };

  const getMissingAttendanceDates = (employeeId, month) => {
    if (!month) return [];
    
    const monthDates = getAllDatesOfMonth(month);
    const employeeRecords = employeeDetails.filter(r => r.employeeId === employeeId);
    const weekoffDates = getWeekoffDatesForEmployee(employeeId, month);
    
    const attendedDates = new Set(
      employeeRecords
        .filter(r => r.checkInTime)
        .map(r => new Date(r.checkInTime).toLocaleDateString('en-CA'))
    );
    
    const workingDays = monthDates.filter(date => {
      const dateKey = date.toLocaleDateString('en-CA');
      if (weekoffDates.includes(dateKey)) return false;
      if (attendedDates.has(dateKey)) return false;
      return true;
    });
    
    return workingDays;
  };

  const getAllActiveEmployeesAttendanceStatus = (month) => {
    if (!month) return [];
    
    const monthDates = getAllDatesOfMonth(month);
    const today = new Date();
    const todayStr = formatDateLocal(today);
    const currentMonth = formatMonthLocal(new Date());
    
    const activeEmployees = employees.filter(emp => 
      emp.status === 'active' || emp.status === undefined
    );
    
    return activeEmployees.map(emp => {
      const empRecords = records.filter(r => 
        r.employeeId === emp.employeeId &&
        r.checkInTime &&
        formatMonthLocal(r.checkInTime) === month
      );
      
      const attendedDates = new Set(
        empRecords.map(r => new Date(r.checkInTime).toLocaleDateString('en-CA'))
      );
      
      const weekoffDates = getWeekoffDatesForEmployee(month);
      
      let workingDays = monthDates.filter(date => {
        const dateKey = date.toLocaleDateString('en-CA');
        const dayOfWeek = date.getDay();
        if (dayOfWeek === 0) return false;
        if (weekoffDates.includes(dateKey)) return false;
        return true;
      });
      
      if (month === currentMonth) {
        workingDays = workingDays.filter(date => 
          date.toLocaleDateString('en-CA') <= todayStr
        );
      }
      
      const attendedCount = workingDays.filter(date => 
        attendedDates.has(date.toLocaleDateString('en-CA'))
      ).length;
      
      const missingDaysList = workingDays.filter(date => {
        const dateKey = date.toLocaleDateString('en-CA');
        if (attendedDates.has(dateKey)) return false;
        return true;
      });
      
      return {
        employeeId: emp.employeeId,
        name: emp.name,
        department: emp.department || '-',
        designation: emp.role || emp.designation || '-',
        totalWorkingDays: workingDays.length,
        attendedDays: attendedCount,
        missingDays: missingDaysList.length,
        missingDaysList: missingDaysList,
        weekoffDates: weekoffDates,
        hasNoAttendance: attendedCount === 0,
        hasMissingDays: missingDaysList.length > 0,
        attendancePercentage: workingDays.length > 0 
          ? ((attendedCount / workingDays.length) * 100).toFixed(1) 
          : 0
      };
    });
  };

  const calculateOTHours = (totalHours, assignedShiftHours) => {
    if (!totalHours || totalHours === 0) return 0;
    if (!assignedShiftHours || assignedShiftHours === 0) return 0;
    const ot = totalHours - assignedShiftHours;
    return ot > 0 ? ot : 0;
  };

  const calculateWorkHours = (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return null;
    const checkInTime = new Date(checkIn);
    const checkOutTime = new Date(checkOut);
    const diffHours = (checkOutTime - checkInTime) / (1000 * 60 * 60);
    return diffHours.toFixed(1);
  };

  const formatTimeWithAMPM = (dateString) => {
    if (!dateString) return '--:--';
    const date = new Date(dateString);
    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
  };

  const formatDateDisplay = (date) => {
    if (!date) return '';
    return date.toLocaleDateString('en-IN', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric' 
    });
  };

  const handleHoursChange = (dateKey, value) => {
    const decimalHours = parseHoursToDecimal(value);
    const timings = getEmployeeShiftTimings(selectedEmployee, dateKey);
    const rule = getDayTypeRuleForShift(timings?.shiftHours || 9);
    const isFullDay = (decimalHours * 60) >= rule.fullDayMin;

    setEditedRows(prev => {
      const existing = prev[dateKey] || {};
      return {
        ...prev,
        [dateKey]: {
          ...existing,
          hoursInput: value,
          hours: decimalHours,
          ...(isFullDay ? {
            checkInTime: timings.start,
            checkOutTime: timings.end,
            comment: existing.comment || "Updated to Full Day by Admin"
          } : {}),
          edited: true,
          timestamp: Date.now()
        }
      };
    });
  };

  const handleCommentChange = (index, value) => {
    setEditedRows(prev => ({
      ...prev,
      [index]: {
        ...prev[index],
        comment: value,
        timestamp: Date.now()
      }
    }));
  };

  const handleReasonChange = (index, value) => {
    setEditedRows(prev => ({
      ...prev,
      [index]: {
        ...prev[index],
        reason: value,
        timestamp: Date.now()
      }
    }));
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (departmentFilterRef.current && !departmentFilterRef.current.contains(event.target)) {
        setShowDepartmentFilter(false);
      }
      if (designationFilterRef.current && !designationFilterRef.current.contains(event.target)) {
        setShowDesignationFilter(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const extractUniqueValues = (employees) => {
    const depts = new Set();
    const designations = new Set();
    employees.forEach(emp => {
      if (emp.department) depts.add(emp.department);
      if (emp.role || emp.designation) designations.add(emp.role || emp.designation);
    });
    setUniqueDepartments(Array.from(depts).sort());
    setUniqueDesignations(Array.from(designations).sort());
  };

  const parseTimeStr = (timeStr) => {
    if (!timeStr) return null;
    const match = timeStr.trim().match(/(\d{1,2})(?:[:.](\d{2}))?\s*(AM|PM|am|pm)?/i);
    if (!match || (!match[2] && !match[3])) return null;
    let hours = parseInt(match[1], 10);
    const minutes = match[2] || "00";
    const ampm = match[3] ? match[3].toUpperCase() : null;
    if (ampm === "PM" && hours < 12) hours += 12;
    if (ampm === "AM" && hours === 12) hours = 0;
    return `${hours.toString().padStart(2, '0')}:${minutes}`;
  };

  const parseShiftTimeRange = (timeRange) => {
    if (!timeRange) return { start: null, end: null };
    let parts = timeRange.split(/[-]| to /i).map(t => t.trim());
    if (parts.length >= 2) {
      return {
        start: parseTimeStr(parts[0]),
        end: parseTimeStr(parts[1])
      };
    }
    return { start: null, end: null };
  };

  const getEmployeeShift = (employeeId, customShiftsData = null, targetDate = null) => {
    const dataToUse = customShiftsData || shiftsData;
    const cleanEmpId = String(employeeId || "").trim().toUpperCase();
    let shiftAssignment = dataToUse.find(s =>
      String(s.employeeAssignment?.employeeId || "").trim().toUpperCase() === cleanEmpId && s.isActive !== false
    );
    if (!shiftAssignment) {
      shiftAssignment = dataToUse.find(s =>
        String(s.employeeAssignment?.employeeId || "").trim().toUpperCase() === cleanEmpId ||
        String(s.employeeId || "").trim().toUpperCase() === cleanEmpId
      );
    }
    if (!shiftAssignment) {
      return null;
    }

    const ea = shiftAssignment.employeeAssignment || {};
    const monthlySchedules = Array.isArray(ea.monthlySchedules) ? ea.monthlySchedules : [];
    const rangeSchedules = Array.isArray(ea.rangeSchedules) ? ea.rangeSchedules : [];

    const todayKey = formatDateLocal(new Date());
    const resolvedDateKey = (typeof targetDate === "string" && /^\d{4}-\d{2}-\d{2}/.test(targetDate.trim()))
      ? targetDate.trim().slice(0, 10)
      : (targetDate instanceof Date && !isNaN(targetDate.getTime())
          ? formatDateLocal(targetDate)
          : (selectedMonth && /^\d{4}-\d{2}$/.test(selectedMonth)
              ? (todayKey.startsWith(selectedMonth) ? todayKey : `${selectedMonth}-01`)
              : todayKey));
    const resolvedMonthKey = resolvedDateKey.slice(0, 7);
    const dayNum = parseInt(resolvedDateKey.slice(8, 10), 10) || 1;
    const weekNum = Math.min(5, Math.ceil(dayNum / 7));

    const matchedRange = targetDate
      ? (rangeSchedules.find((r) => r?.fromDate && r?.toDate && r.fromDate <= resolvedDateKey && r.toDate >= resolvedDateKey) || null)
      : (rangeSchedules.find((r) => r?.fromDate && r?.toDate && r.fromDate.slice(0, 7) <= resolvedMonthKey && r.toDate.slice(0, 7) >= resolvedMonthKey) || null);
    const matchedMonth = !matchedRange
      ? (monthlySchedules.find((m) => m?.month === resolvedMonthKey) || null)
      : null;

    const hasScopedSchedules = monthlySchedules.length > 0 || rangeSchedules.length > 0;
    const legacyMode = ea.assignmentMode || 'standard';
    const legacyMonths = Array.isArray(ea.selectedMonths) ? ea.selectedMonths : [];
    const legacyMatchesMonth =
      !hasScopedSchedules &&
      (!['monthly', 'weekly'].includes(legacyMode) || legacyMonths.length === 0 || legacyMonths.includes(resolvedMonthKey));

    if (!matchedRange && !matchedMonth && !legacyMatchesMonth) {
      return null;
    }

    const assignmentMode = matchedRange
      ? 'standard'
      : (matchedMonth?.assignmentMode || legacyMode);
    const weekwiseShifts = matchedMonth
      ? (Array.isArray(matchedMonth.weekwiseShifts) ? matchedMonth.weekwiseShifts : [])
      : (matchedRange ? [] : (Array.isArray(ea.weekwiseShifts) ? ea.weekwiseShifts : []));

    const resolveMasterTiming = (typeStr, fallbackRange = null, fallbackName = null) => {
      const upperType = String(typeStr || "").trim().toUpperCase();
      const masterShift = masterShifts.find(shift => String(shift.shiftType || "").trim().toUpperCase() === upperType);
      const isBrake = Boolean(masterShift?.isBrakeShift || masterShift?.shiftCategory === "Brake");

      // Prefer explicit employee/schedule timeRange when available (unless brake shift spans multiple slots)
      if (fallbackRange && !isBrake) {
        const parts = String(fallbackRange).split(/[-]| to /i).map(p => p.trim()).filter(Boolean);
        if (parts.length >= 2) {
          const parsedStart = parseTimeStr(parts[0]);
          const parsedEnd = parseTimeStr(parts[parts.length - 1]);
          if (parsedStart && parsedEnd) {
            return {
              start: parsedStart,
              end: parsedEnd,
              grace: 5,
              isBrakeShift: false,
              shiftType: upperType,
              shiftName: masterShift?.shiftName || fallbackName || `Shift ${upperType}`,
            };
          }
        }
      }

      if (masterShift) {
        if (masterShift.isBrakeShift && masterShift.timeSlots && masterShift.timeSlots.length >= 2) {
          const slot1 = parseShiftTimeRange(masterShift.timeSlots[0]?.timeRange);
          const slot2 = parseShiftTimeRange(masterShift.timeSlots[1]?.timeRange);
          return {
            start: slot1.start || "07:00",
            end: slot2.end || "21:30",
            grace: 5,
            isBrakeShift: true,
            shiftType: upperType,
            shiftName: masterShift.shiftName || fallbackName || `Shift ${upperType}`,
          };
        }
        if (masterShift.timeSlots && masterShift.timeSlots.length > 0 && masterShift.timeSlots[0].timeRange) {
          const parsed = parseShiftTimeRange(masterShift.timeSlots[0].timeRange);
          return {
            start: parsed.start || "09:00",
            end: parsed.end || "18:00",
            grace: 5,
            isBrakeShift: false,
            shiftType: upperType,
            shiftName: masterShift.shiftName || fallbackName || `Shift ${upperType}`,
          };
        }
      }

      if (fallbackRange) {
        const parts = String(fallbackRange).split(/[-]| to /i).map(p => p.trim()).filter(Boolean);
        if (parts.length >= 2) {
          return {
            start: parseTimeStr(parts[0]) || "09:00",
            end: parseTimeStr(parts[parts.length - 1]) || "18:00",
            grace: 5,
            isBrakeShift: isBrake,
            shiftType: upperType,
            shiftName: fallbackName || `Shift ${upperType}`,
          };
        }
      }
      if (upperType && HARDCODED_SHIFT_TIMES[upperType]) {
        return {
          ...HARDCODED_SHIFT_TIMES[upperType],
          shiftType: upperType,
          shiftName: fallbackName || `Shift ${upperType}`,
        };
      }
      return {
        start: null,
        end: null,
        shiftType: upperType,
        shiftName: fallbackName || `Shift ${upperType}`,
      };
    };

    const weekShift = assignmentMode === 'weekly'
      ? weekwiseShifts.find(w => Number(w.week) === weekNum && w.shiftType)
      : null;

    if (weekShift) {
      const weekRange = weekShift.timeRange || (weekShift.startTime && weekShift.endTime ? `${weekShift.startTime} - ${weekShift.endTime}` : null);
      return {
        ...resolveMasterTiming(weekShift.shiftType, weekRange, weekShift.shiftName),
        assignmentMode,
        weekwiseShifts,
        weekNum,
      };
    }

    const baseType = matchedRange?.shiftType || matchedMonth?.shiftType || shiftAssignment.shiftType || ea.shiftType;
    const baseRange = matchedRange?.selectedTimeRange || matchedMonth?.selectedTimeRange || ea.selectedTimeRange || (ea.startTime && ea.endTime ? `${ea.startTime} - ${ea.endTime}` : null) || (shiftAssignment.startTime && shiftAssignment.endTime ? `${shiftAssignment.startTime} - ${shiftAssignment.endTime}` : null);
    const baseName = matchedRange?.shiftName || matchedMonth?.shiftName || shiftAssignment.shiftName;
    return {
      ...resolveMasterTiming(baseType, baseRange, baseName),
      assignmentMode,
      weekwiseShifts,
      weekNum,
    };
  };

  const getDefaultShiftTime = (shiftType) => {
    const shiftTimes = HARDCODED_SHIFT_TIMES;
    return shiftTimes[shiftType] || { start: "09:00", end: "18:00" };
  };

  const calculateDayType = (employeeId, hours, targetDate = null) => {
    const numericHours = parseFloat(hours) || 0;
    if (numericHours <= 0) return "full_leave";
    const shiftHours = getEmployeeShiftHours(employeeId, targetDate);
    const rule = getDayTypeRuleForShift(shiftHours);
    const totalMin = Math.round(numericHours * 60);

    if (totalMin >= rule.fullDayMin) return "full";
    if (totalMin >= rule.halfDayMin) return "half";
    return "full_leave";
  };

  const calculateEmployeeWorkingDays = (employeeId) => {
    let presentDays = 0;
    let halfDays = 0;

    const dailyRecords = {};
    records.forEach((rec) => {
      if (rec.employeeId !== employeeId) return;
      if (!rec.checkInTime) return;
      
      if (selectedMonth) {
        const recMonth = formatMonthLocal(rec.checkInTime);
        if (recMonth !== selectedMonth) return;
      }
      if (fromDate && toDate) {
        const recordDate = formatDateLocal(rec.checkInTime);
        if (recordDate < fromDate || recordDate > toDate) return;
      }
      
      const dateKey = formatDateLocal(rec.checkInTime);
      if (!dailyRecords[dateKey]) dailyRecords[dateKey] = [];
      dailyRecords[dateKey].push(rec);
    });

    Object.entries(dailyRecords).forEach(([dateKey, recsForDay]) => {
      const lastRec = recsForDay[recsForDay.length - 1];
      const hours = lastRec.totalHours || lastRec.hours || 0;
      const dayType = calculateDayType(employeeId, hours, dateKey);
      if (dayType === "full") presentDays++;
      else if (dayType === "half") halfDays++;
    });

    return presentDays + (halfDays * 0.5);
  };

  const calculateEmployeeLiveCounts = (employeeId) => {
    let presentDays = 0;
    let halfDays = 0;

    const dailyRecords = {};
    records.forEach((rec) => {
      if (rec.employeeId !== employeeId) return;
      if (!rec.checkInTime) return;
      
      if (selectedMonth) {
        const recMonth = formatMonthLocal(rec.checkInTime);
        if (recMonth !== selectedMonth) return;
      }
      if (fromDate && toDate) {
        const recordDate = formatDateLocal(rec.checkInTime);
        if (recordDate < fromDate || recordDate > toDate) return;
      }
      
      const dateKey = formatDateLocal(rec.checkInTime);
      if (!dailyRecords[dateKey]) dailyRecords[dateKey] = [];
      dailyRecords[dateKey].push(rec);
    });

    Object.entries(dailyRecords).forEach(([dateKey, recsForDay]) => {
      const lastRec = recsForDay[recsForDay.length - 1];
      const hours = lastRec.totalHours || lastRec.hours || 0;
      const dayType = calculateDayType(employeeId, hours, dateKey);
      if (dayType === "full") presentDays++;
      else if (dayType === "half") halfDays++;
    });

    return { presentDays, halfDays };
  };

  const calculateEmployeeLateDays = (employeeId, customRecords = null, customShiftsData = null) => {
    let lateDays = 0;
    const recordsToUse = customRecords || records;
    recordsToUse.forEach((rec) => {
      if (rec.employeeId !== employeeId) return;
      if (selectedMonth && rec.checkInTime) {
        const recMonth = formatMonthLocal(rec.checkInTime);
        if (recMonth !== selectedMonth) return;
      }
      if (fromDate && toDate && rec.checkInTime) {
        const recordDate = formatDateLocal(rec.checkInTime);
        if (recordDate < fromDate || recordDate > toDate) return;
      }
      if (rec.checkInTime) {
        const recordDate = formatDateLocal(rec.checkInTime);
        const timings = getEmployeeShiftTimings(employeeId, recordDate);
        if (!timings) return;
        const checkInDateTime = new Date(rec.checkInTime);
        const shiftStartTime = new Date(checkInDateTime);
        shiftStartTime.setHours(timings.startHour, timings.startMinute, 0, 0);
        const diffMin = (checkInDateTime - shiftStartTime) / 60000;
        if (diffMin > 15) lateDays++;
      }
    });
    return lateDays;
  };

  const calculateEmployeeOnsiteDays = (employeeId) => {
    let onsiteDays = 0;
    records.forEach((rec) => {
      if (rec.employeeId !== employeeId) return;
      if (selectedMonth && rec.checkInTime) {
        const recMonth = formatMonthLocal(rec.checkInTime);
        if (recMonth !== selectedMonth) return;
      }
      if (fromDate && toDate && rec.checkInTime) {
        const recordDate = formatDateLocal(rec.checkInTime);
        if (recordDate < fromDate || recordDate > toDate) return;
      }
      if (rec.reason === "Onsite") onsiteDays++;
    });
    return onsiteDays;
  };

  const calculateEmployeeRemoteDays = (employeeId) => {
    let remoteDays = 0;
    records.forEach((rec) => {
      if (rec.employeeId !== employeeId) return;
      if (selectedMonth && rec.checkInTime) {
        const recMonth = formatMonthLocal(rec.checkInTime);
        if (recMonth !== selectedMonth) return;
      }
      if (fromDate && toDate && rec.checkInTime) {
        const recordDate = formatDateLocal(rec.checkInTime);
        if (recordDate < fromDate || recordDate > toDate) return;
      }
      if (rec.reason === "Work From Home") remoteDays++;
    });
    return remoteDays;
  };

  const getEmployeeDepartment = (employeeId) => {
    const employee = employees.find(emp => emp.employeeId === employeeId);
    return employee?.department || '-';
  };

  const getEmployeeDesignation = (employeeId) => {
    const employee = employees.find(emp => emp.employeeId === employeeId);
    return employee?.role || employee?.designation || '-';
  };

  const fetchTopPerformers = async (month = null, customRecords = null, customShiftsData = null) => {
    try {
      let url = `${BASE_URL}/dashboard/top-performers`;
      if (month) {
        const [year, monthNum] = month.split('-').map(Number);
        url = `${BASE_URL}/dashboard/top-performers?month=${monthNum}&year=${year}`;
      }
      const response = await fetch(url);
      const result = await response.json();
      if (result.success) {
        const enrichedPerformers = (result.performers || []).map(perf => {
          const empCode = perf.employeeCode || perf.employeeId;
          const lateDays = calculateEmployeeLateDays(empCode, customRecords, customShiftsData);
          const presentDays = perf.presentDays || perf.attendedDays || 0;
          const workingDays = perf.expectedWorkingDays || perf.totalWorkingDays || 0;
          const otHours = perf.actualWorkingHours || perf.overtimeHours || 0;
          const performance = perf.performancePercentage || perf.rate || 0;
          
          return {
            ...perf,
            employeeId: empCode,
            lateDays: lateDays,
            lateComingDays: lateDays,
            presentDays: presentDays,
            attendedDays: presentDays,
            expectedWorkingDays: workingDays,
            totalWorkingDays: workingDays,
            actualWorkingHours: otHours,
            overtimeHours: otHours,
            performancePercentage: performance,
            rate: performance,
            name: perf.name || perf.employeeName || employees.find(e => e.employeeId === empCode)?.name || 'Unknown',
            department: perf.department || getEmployeeDepartment(empCode),
          };
        });
        setTopPerformers(enrichedPerformers);
      } else {
        console.error("Failed to fetch top performers:", result.message);
        setTopPerformers([]);
      }
    } catch (error) {
      console.error("Error fetching top performers:", error);
      setTopPerformers([]);
    }
  };

  const fetchAllPerformers = async (month = null, customRecords = null, customShiftsData = null) => {
    try {
      let url = `${BASE_URL}/dashboard/all-performers`;
      if (month) {
        const [year, monthNum] = month.split('-').map(Number);
        url = `${BASE_URL}/dashboard/all-performers?month=${monthNum}&year=${year}`;
      }
      const response = await fetch(url);
      const result = await response.json();
      if (result.success) {
        const enrichedPerformers = (result.performers || []).map(perf => {
          const empCode = perf.employeeCode || perf.employeeId;
          const lateDays = calculateEmployeeLateDays(empCode, customRecords, customShiftsData);
          const presentDays = perf.presentDays || perf.attendedDays || 0;
          const workingDays = perf.expectedWorkingDays || perf.totalWorkingDays || 0;
          const otHours = perf.actualWorkingHours || perf.overtimeHours || 0;
          const performance = perf.performancePercentage || perf.rate || 0;
          
          return {
            ...perf,
            employeeId: empCode,
            lateDays: lateDays,
            lateComingDays: lateDays,
            presentDays: presentDays,
            attendedDays: presentDays,
            expectedWorkingDays: workingDays,
            totalWorkingDays: workingDays,
            actualWorkingHours: otHours,
            overtimeHours: otHours,
            performancePercentage: performance,
            rate: performance,
            name: perf.name || perf.employeeName || employees.find(e => e.employeeId === empCode)?.name || 'Unknown',
            department: perf.department || getEmployeeDepartment(empCode),
          };
        });
        setAllPerformers(enrichedPerformers);
      } else {
        console.error("Failed to fetch all performers:", result.message);
        setAllPerformers([]);
      }
    } catch (error) {
      console.error("Error fetching all performers:", error);
      setAllPerformers([]);
    }
  };

 const downloadSingleEmployeeExcel = async (employeeId) => {
  try {
    const employee = employees.find(emp => String(emp.employeeId) === String(employeeId));
    if (!employee) {
      alert("Employee not found in master data");
      return;
    }

    const empSummary = 
      filteredSummary.find(emp => String(emp.employeeId) === String(employeeId)) ||
      employeeSummary.find(emp => String(emp.employeeId) === String(employeeId)) ||
      employees.find(emp => String(emp.employeeId) === String(employeeId));

    if (!empSummary) {
      alert("No summary data found for this employee");
      return;
    }

    let empAttendance = [...records].filter(rec => String(rec.employeeId) === String(employeeId));

    if (selectedMonth) {
      empAttendance = empAttendance.filter(r => {
        if (!r.checkInTime) return false;
        const recordMonth = formatMonthLocal(r.checkInTime);
        return recordMonth === selectedMonth;
      });
    }
    
    if (fromDate && toDate) {
      const from = new Date(fromDate);
      const to = new Date(toDate);
      to.setHours(23, 59, 59, 999);
      empAttendance = empAttendance.filter(r => {
        if (!r.checkInTime) return false;
        const recordDate = new Date(r.checkInTime);
        return recordDate >= from && recordDate <= to;
      });
    }

    // 🔥 FALLBACK: Agar records state khali hai, toh direct API se fetch karo
    if (empAttendance.length === 0) {
      try {
        const params = new URLSearchParams({ employeeId });
        if (selectedMonth) params.append("month", selectedMonth);
        if (fromDate && toDate) {
          params.append("fromDate", fromDate);
          params.append("toDate", toDate);
        }
        const res = await fetch(`${BASE_URL}/attendancesummary/employee-details?${params}`);
        const result = await res.json();
        if (result.success) {
          empAttendance = result.details || result.records || [];
        }
      } catch (e) {
        console.error("Single employee fallback fetch failed:", e);
      }
    }

    if (empAttendance.length === 0) {
      alert("No attendance records found for this employee with current filters");
      return;
    }

    const sortedAttendance = empAttendance.sort((a, b) => {
      return new Date(a.checkInTime) - new Date(b.checkInTime);
    });

    const zip = new JSZip();
    const timings = getEmployeeShiftTimings(employeeId);
    const shiftInfo = `${timings.start} - ${timings.end}`;
    const shiftHours = timings.shiftHours;

    // --- 1. Summary Excel ---
    const summaryWorkbook = XLSX.utils.book_new();
    const totalOT = empSummary.overTimeHours || 0;
    const summaryData = [{
      "Employee ID": empSummary.employeeId,
      "Name": empSummary.name,
      "Department": empSummary.department || getEmployeeDepartment(employeeId),
      "Designation": empSummary.designation || getEmployeeDesignation(employeeId),
      "Shift Time": shiftInfo,
      "Shift Hours": formatDecimalHours(shiftHours),
      "Month": empSummary.month,
      "Present Days": empSummary.presentDays || 0,
      "Late Days": empSummary.lateDays || 0,
      "Onsite Days": empSummary.onsiteDays || 0,
      "Half Day": empSummary.halfDays || 0,
      "Full Day Leave": empSummary.fullDayNotWorking || 0,
      "Over Time": formatOTHours(totalOT),
      "Working Days": (empSummary.workingDays || 0).toFixed(1),
      "Total Hours": formatDecimalHours(empSummary.totalHours || 0)
    }];

    const summarySheet = XLSX.utils.json_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(summaryWorkbook, summarySheet, "Summary");
    const summaryExcelBuffer = XLSX.write(summaryWorkbook, {
      bookType: "xlsx",
      type: "array",
    });
    
    let summaryFileName = `${employeeId}_${employee.name || "Employee"}_Summary`;
    if (fromDate && toDate) summaryFileName += `_${fromDate}_to_${toDate}`;
    else if (selectedMonth) summaryFileName += `_${selectedMonth}`;
    summaryFileName += ".xlsx";
    zip.file(summaryFileName, summaryExcelBuffer, { binary: true });

    // --- 2. Detailed Excel ---
    const detailWorkbook = XLSX.utils.book_new();
    const detailData = sortedAttendance.map(rec => {
      const checkIn = new Date(rec.checkInTime);
      const checkOut = rec.checkOutTime ? new Date(rec.checkOutTime) : null;
      const hours = rec.totalHours || (checkOut ? ((checkOut - checkIn) / (1000 * 60 * 60)).toFixed(2) : "0");
      const adminComment = rec.comment !== undefined && rec.comment !== null ? rec.comment : "";
      const recDateKey = formatDateLocal(rec.checkInTime);
      const otHours = calculateOTForRecord(employeeId, hours, recDateKey);
      const status = calculateAttendanceStatus(employeeId, rec.checkInTime, rec.checkOutTime, hours, recDateKey);
      
      return {
        "Date": checkIn.toLocaleDateString("en-IN"),
        "Day": checkIn.toLocaleDateString("en-IN", { weekday: 'short' }),
        "Department": getEmployeeDepartment(employeeId),
        "Designation": getEmployeeDesignation(employeeId),
        "Check-In": formatTimeWithAMPM(rec.checkInTime),
        "Check-Out": rec.checkOutTime ? formatTimeWithAMPM(rec.checkOutTime) : "-",
        "Hours": formatDecimalHours(parseFloat(hours)),
        "Over Time": formatOTHours(otHours),
        "Day Type": calculateDayType(employeeId, hours, recDateKey),
        "Attendance Status": status.shortMessage,
        "Reason": rec.reason || "",
        "Admin Comment": adminComment
      };
    });

    const detailSheet = XLSX.utils.json_to_sheet(detailData);
    XLSX.utils.book_append_sheet(detailWorkbook, detailSheet, "Attendance");
    const detailExcelBuffer = XLSX.write(detailWorkbook, {
      bookType: "xlsx",
      type: "array",
    });
    
    let detailFileName = `${employeeId}_${employee.name || "Employee"}_Detailed_Attendance`;
    if (fromDate && toDate) detailFileName += `_${fromDate}_to_${toDate}`;
    else if (selectedMonth) detailFileName += `_${selectedMonth}`;
    detailFileName += ".xlsx";
    zip.file(detailFileName, detailExcelBuffer, { binary: true });

    const zipContent = await zip.generateAsync({ type: "blob" });
    let zipFileName = `${employeeId}_${employee.name || "Employee"}_Attendance_Report`;
    if (fromDate && toDate) zipFileName += `_${fromDate}_to_${toDate}`;
    else if (selectedMonth) zipFileName += `_${selectedMonth}`;
    zipFileName += ".zip";
    
    saveAs(zipContent, zipFileName);
    showSaveStatus(`✅ Downloaded ${employee.name}'s attendance report (ZIP)`);
  } catch (error) {
    console.error("Error downloading single employee report:", error);
    showSaveStatus("❌ Failed to download report", "error");
  }
};

const downloadCombinedExcel = async () => {
  if (filteredSummary.length === 0) {
    alert("No summary data available to export");
    return;
  }
  
  try {
    showSaveStatus("📦 Fetching data & preparing ZIP file...");
    
    // 1. Check karo ki kya records me data hai. Agar nahi, toh pehle saara data API se fetch karo.
    let allDetailsData = [...records];
    
    if (allDetailsData.length === 0) {
      try {
        // Ek hi baar me saara data fetch kar lo (Fastest)
        const params = new URLSearchParams();
        if (selectedMonth) params.append("month", selectedMonth);
        if (fromDate && toDate) {
          params.append("fromDate", fromDate);
          params.append("toDate", toDate);
        }
        params.append("limit", "5000");
        
        const res = await fetch(`${BASE_URL}/attendancesummary/details?${params}`);
        const result = await res.json();
        if (result.success) {
          allDetailsData = result.details || result.records || [];
        }
      } catch (e) {
        console.error("Bulk details fetch failed:", e);
      }
    }

    // 2. Agar bulk fetch me data nahi aaya, toh har employee ka data ek-ek karke fetch karo (Backup plan)
    if (allDetailsData.length === 0) {
      showSaveStatus("⏳ Fetching individual records... Please wait.");
      allDetailsData = [];
      for (const emp of filteredSummary) {
        try {
          const params = new URLSearchParams({ employeeId: emp.employeeId });
          if (selectedMonth) params.append("month", selectedMonth);
          if (fromDate && toDate) {
            params.append("fromDate", fromDate);
            params.append("toDate", toDate);
          }
          const res = await fetch(`${BASE_URL}/attendancesummary/employee-details?${params}`);
          const result = await res.json();
          if (result.success && (result.details || result.records)) {
            allDetailsData.push(...(result.details || result.records || []));
          }
        } catch (e) {}
      }
    }

    // 3. Ab ZIP create karo (Ab koi await nahi hoga loop me)
    showSaveStatus("📦 Generating Excel files...");
    const zip = new JSZip();

    // --- A. Main Summary Excel (Jo aapke screenshot jaisa hai) ---
    const summaryWorkbook = XLSX.utils.book_new();
    const summaryData = filteredSummary.map(emp => {
      const timings = getEmployeeShiftTimings(emp.employeeId);
      const shiftInfo = `${timings.start} - ${timings.end}`;
      const shiftHours = timings.shiftHours;
      const totalOT = emp.overTimeHours || 0;
      return {
        "Employee ID": emp.employeeId,
        "Name": emp.name,
        "Department": emp.department || getEmployeeDepartment(emp.employeeId),
        "Designation": emp.designation || getEmployeeDesignation(emp.employeeId),
        "Shift Time": shiftInfo,
        "Shift Hours": formatDecimalHours(shiftHours),
        "Month": emp.month,
        "Present Days": emp.presentDays || 0,
        "Late Days": emp.lateDays || 0,
        "Onsite Days": emp.onsiteDays || 0,
        "Half Day": emp.halfDays || 0,
        "Full Day": emp.fullDayNotWorking || 0,
        "Over Time": formatOTHours(totalOT),
        "Working Days": (emp.workingDays || 0).toFixed(1),
        "Attendance Status": emp.presentDays > 0 ? "Present" : "No Attendance"
      };
    });

    const summarySheet = XLSX.utils.json_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(summaryWorkbook, summarySheet, "Summary");
    const summaryExcelBuffer = XLSX.write(summaryWorkbook, { bookType: "xlsx", type: "array" });
    
    let summaryFileName = "All_Employees_Summary";
    if (fromDate && toDate) summaryFileName += `_${fromDate}_to_${toDate}`;
    else if (selectedMonth) summaryFileName += `_${selectedMonth}`;
    summaryFileName += ".xlsx";
    zip.file(summaryFileName, summaryExcelBuffer, { binary: true });

    // --- B. Individual Reports Folder ---
    const employeesFolder = zip.folder("Individual_Reports");
    
    for (const emp of filteredSummary) {
      const empId = emp.employeeId;
      
      try {
        // ab yeh filter turant chalega kyunki data pehle hi fetch ho chuka hai
        let empRecords = allDetailsData.filter(rec => String(rec.employeeId) === String(empId));
        const sortedEmpRecords = empRecords.sort((a, b) => new Date(a.checkInTime) - new Date(b.checkInTime));

        const empWorkbook = XLSX.utils.book_new();
        let detailData = [];

        if (sortedEmpRecords.length > 0) {
          detailData = sortedEmpRecords.map(rec => {
            const checkIn = new Date(rec.checkInTime);
            const checkOut = rec.checkOutTime ? new Date(rec.checkOutTime) : null;
            const hours = rec.totalHours || (checkOut ? ((checkOut - checkIn) / (1000 * 60 * 60)).toFixed(2) : "0");
            const adminComment = rec.comment !== undefined && rec.comment !== null ? rec.comment : "";
            const recDateKey = formatDateLocal(rec.checkInTime);
            const otHours = calculateOTForRecord(empId, hours, recDateKey);
            const status = calculateAttendanceStatus(empId, rec.checkInTime, rec.checkOutTime, hours, recDateKey);
            
            return {
              "Date": checkIn.toLocaleDateString("en-IN"),
              "Day": checkIn.toLocaleDateString("en-IN", { weekday: 'short' }),
              "Department": getEmployeeDepartment(empId),
              "Designation": getEmployeeDesignation(empId),
              "Check-In": formatTimeWithAMPM(rec.checkInTime),
              "Check-Out": rec.checkOutTime ? formatTimeWithAMPM(rec.checkOutTime) : "-",
              "Hours": formatDecimalHours(parseFloat(hours)),
              "Over Time": formatOTHours(otHours),
              "Day Type": calculateDayType(empId, hours, recDateKey),
              "Attendance Status": status.shortMessage,
              "Reason": rec.reason || "",
              "Admin Comment": adminComment
            };
          });
        } else {
          detailData = [{ "Message": `No attendance records found for ${empId} in this month/filter.` }];
        }

        const empSheet = XLSX.utils.json_to_sheet(detailData);
        XLSX.utils.book_append_sheet(empWorkbook, empSheet, "Attendance");
        const empExcelBuffer = XLSX.write(empWorkbook, { bookType: "xlsx", type: "array" });
        
        let empFileName = `${empId}_${emp.name || "Employee"}_Attendance`;
        if (fromDate && toDate) empFileName += `_${fromDate}_to_${toDate}`;
        else if (selectedMonth) empFileName += `_${selectedMonth}`;
        empFileName += ".xlsx";
        
        // Folder me file add karo
        employeesFolder.file(empFileName, empExcelBuffer, { binary: true });
        
      } catch (error) {
        console.error(`Error creating individual file for ${empId}:`, error);
      }
    }

    // 4. Final ZIP download
    const zipContent = await zip.generateAsync({ type: "blob" });
    let zipFileName = "Complete_Attendance_Report";
    if (fromDate && toDate) zipFileName += `_${fromDate}_to_${toDate}`;
    else if (selectedMonth) zipFileName += `_${selectedMonth}`;
    zipFileName += ".zip";
    
    saveAs(zipContent, zipFileName);
    showSaveStatus(`✅ Downloaded ZIP with Summary & ${filteredSummary.length} Individual Reports`);
  } catch (error) {
    console.error("Error downloading combined report:", error);
    showSaveStatus("❌ Failed to download combined report", "error");
  }
};

  const closeModal = async () => {
    setSelectedEmployee(null);
    setEmployeeDetails([]);
    setEditedRows({});
    setSelectedModalDates([]);
    await fetchAllData();
  };

  const fixSummaryDataInFrontend = (summary, month) => {
    if (!summary.length || !month) return summary;
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonthNum = today.getMonth() + 1;
    const currentDay = today.getDate();
    const [selectedYear, selectedMonthNum] = month.split('-').map(Number);
    const isFutureMonth = selectedYear > currentYear ||
      (selectedYear === currentYear && selectedMonthNum > currentMonthNum);
    if (isFutureMonth) {
      return summary.map(emp => ({
        ...emp,
        presentDays: 0,
        lateDays: 0,
        onsiteDays: 0,
        halfDayWorking: 0,
        fullDayNotWorking: 0,
        overTimeHours: 0,
        totalWorkingDays: 0
      }));
    }
    const isCurrentMonth = selectedYear === currentYear && selectedMonthNum === currentMonthNum;
    if (isCurrentMonth) {
      return summary.map(emp => {
        const needsCorrection =
          emp.presentDays > currentDay ||
          emp.lateDays > currentDay ||
          emp.onsiteDays > currentDay ||
          emp.totalWorkingDays > currentDay;
        if (!needsCorrection) return emp;
        const correctedPresent = Math.min(emp.presentDays, currentDay);
        const correctedLate = Math.min(emp.lateDays, currentDay);
        const correctedOnsite = Math.min(emp.onsiteDays, currentDay);
        const correctedRemote = Math.min(emp.reasonCount?.workFromHome || 0, currentDay);
        const correctedHalf = Math.min(emp.halfDayWorking, currentDay);
        const correctedFullLeave = Math.min(emp.fullDayNotWorking, currentDay);
        const correctedTotal = correctedPresent + (correctedHalf * 0.5);
        return {
          ...emp,
          presentDays: correctedPresent,
          lateDays: correctedLate,
          onsiteDays: correctedOnsite,
          reasonCount: {
            ...emp.reasonCount,
            workFromHome: correctedRemote
          },
          halfDayWorking: correctedHalf,
          fullDayNotWorking: correctedFullLeave,
          totalWorkingDays: correctedTotal
        };
      });
    }
    return summary;
  };

  // ⚡ FAST: Parallel fetch using workspace-data (cached ~1-2ms) + page-data
  const fetchAllData = async () => {
      if (!clientId) return;   // ✅ clientId ready hone tak wait
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();
      if (selectedMonth) params.append("month", selectedMonth);
      if (fromDate && toDate) {
        params.append("fromDate", fromDate);
        params.append("toDate", toDate);
      }
      params.append("limit", "500");

// ✅ clientId query me add karo
params.append("clientId", clientId);

const [wsRes, pageRes] = await Promise.all([
  fetch(`${BASE_URL}/shifts/workspace-data?noCache=true&clientId=${clientId}`).catch(() => null),
  fetch(`${BASE_URL}/attendancesummary/page-data?${params}`),
]);

      let workspaceLoaded = false;
      if (wsRes && wsRes.ok) {
        try {
          const wsResult = await wsRes.json();
          if (wsResult?.success && wsResult.data) {
            const ws = wsResult.data;
            setMasterShifts(ws.masterShifts?.data || []);
            setShiftsData(ws.employeeAssignments?.data || []);
            setWeekOffPolicies(ws.weekOffRecords?.data || []);
            workspaceLoaded = true;
          }
        } catch (wsErr) {
          console.warn("Workspace parse fallback triggered:", wsErr);
        }
      }

      if (!workspaceLoaded) {
        try {
const [shiftsRes, assignmentsRes, weekOffRes] = await Promise.all([
  fetch(`${BASE_URL}/shifts/master?clientId=${clientId}`).catch(() => null),
  fetch(`${BASE_URL}/shifts/assignments?clientId=${clientId}`).catch(() => null),
  fetch(`${BASE_URL}/shifts/week-off?clientId=${clientId}`).catch(() => null),
]);
          if (shiftsRes?.ok) {
            const r = await shiftsRes.json();
            if (r.success) setMasterShifts(r.data || []);
          }
          if (assignmentsRes?.ok) {
            const r = await assignmentsRes.json();
            if (r.success) setShiftsData(r.data || []);
          }
          if (weekOffRes?.ok) {
            const r = await weekOffRes.json();
            if (r.success) setWeekOffPolicies(r.data || []);
          }
        } catch (shiftError) {
          console.error("Error fetching fallback shift data:", shiftError);
        }
      }

      if (!pageRes.ok) throw new Error("Failed to fetch summary data");
      const data = await pageRes.json();

      if (!data.success) throw new Error(data.message || "Failed");

      setEmployees(data.employees || []);
      setEmployeeSummary(data.employees || []);
      setFilteredSummary(data.employees || []);
      setTopPerformers(data.topPerformers || []);
      setAllPerformers(data.allPerformers || []);
      
      const zeroList = (data.zeroAttendance || []).map(emp => ({
        employeeId: emp.employeeId,
        name: emp.name,
        department: emp.department || '-',
        designation: emp.designation || '-',
        totalWorkingDays: 0,
        attendedDays: emp.presentDays || 0,
        missingDays: 0,
        hasNoAttendance: true,
      }));
      setZeroAttendanceEmployeesList(zeroList);
      
      setRegularizationRequests(data.regularizationRequests || []);
      setUniqueDepartments(data.meta?.departments || []);
      setUniqueDesignations(data.meta?.designations || []);
      if (Array.isArray(data.holidaysList)) {
        setHolidays(data.holidaysList);
      } else if (holidays.length === 0) {
        fetchHolidaysFallback();
      }
      
      if (data.records) {
        setRecords(data.records || []);
        setFilteredRecords(data.records || []);
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const calculateSummaryFromBackend = async () => {
    try {
      const response = await fetch(`${BASE_URL}/attendancesummary/calculate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fromDate: fromDate || null,
          toDate: toDate || null,
          month: selectedMonth || null,
        }),
      });
      const result = await response.json();
      if (result.success) {
        const correctedSummary = fixSummaryDataInFrontend(result.summary, selectedMonth);
        setEmployeeSummary(correctedSummary);
        previousSummaryRef.current = JSON.parse(JSON.stringify(correctedSummary));
      } else {
        throw new Error(result.message || "Failed to calculate summary");
      }
    } catch (error) {
      console.error("Error calculating summary:", error);
      setError("Failed to calculate attendance summary");
    }
  };

  const handleFixWrongData = async () => {
    if (!selectedMonth) {
      alert("Please select a month first");
      return;
    }
    try {
      setLoading(true);
      showSaveStatus("🔧 Fixing wrong data...");
      const response = await fetch(`${BASE_URL}/attendancesummary/fix-summary-data`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          month: selectedMonth
        }),
      });
      const result = await response.json();
      if (result.success) {
        showSaveStatus(`✅ Fixed ${result.fixedCount} records for ${selectedMonth}`);
        await fetchAllData();
      } else {
        showSaveStatus("❌ Failed to fix data: " + result.message, "error");
      }
    } catch (error) {
      console.error("Error fixing data:", error);
      showSaveStatus("🚨 Error fixing data", "error");
    } finally {
      setLoading(false);
    }
  };

  const updateAttendanceRecord = async (attendanceId, hours, region, comment, reason) => {
    try {
      const response = await fetch(`${BASE_URL}/attendancesummary/update`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          attendanceId,
          hours: hours !== undefined ? parseFloat(hours) : undefined,
          region,
          comment,
          reason
        }),
      });
      const result = await response.json();
      return result;
    } catch (error) {
      console.error("Error updating attendance:", error);
      return { success: false, message: "Network error" };
    }
  };

  const handleSaveAttendance = async (rec, hours, region, comment, reason, index, dateKey, checkInTime, checkOutTime) => {
    try {
      let hoursValue = hours !== undefined ? parseHoursToDecimal(hours) : rec?.totalHours;
      if ((isNaN(hoursValue) || hoursValue <= 0) && checkInTime && checkOutTime) {
        hoursValue = calculateHoursBetween(checkInTime, checkOutTime);
      }
      const commentValue = comment || rec?.comment || "Admin Update";
      const reasonValue = reason || rec?.reason || "Onsite";
      const payload = {
        attendanceId: rec?._id,
        employeeId: selectedEmployee,
        date: dateKey,
        hours: hoursValue,
        region: region,
        comment: commentValue,
        reason: reasonValue,
        checkInTime: checkInTime,
        checkOutTime: checkOutTime
      };
      const response = await fetch(`${BASE_URL}/attendancesummary/update`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (result.success) {
        showSaveStatus("✅ Record updated successfully!");
        if (selectedEmployee) {
          await handleViewDetails(selectedEmployee);
        }
        await fetchAllData();
      } else {
        showSaveStatus("❌ Failed: " + (result.message || "Unknown error"), "error");
      }
    } catch (error) {
      console.error(error);
      showSaveStatus("🚨 Error updating record", "error");
    }
  };

  const handleAddMissingPunchesWithWeekoff = async () => {
    try {
      const missingDates = getMissingAttendanceDates(selectedEmployee, selectedMonth);
      const weekoffDates = getWeekoffDatesForEmployee(selectedEmployee, selectedMonth);
      
      if (missingDates.length === 0) {
        showSaveStatus("✅ No missing attendance found for this employee (week-offs are protected).", "success");
        return;
      }
      
      let confirmMessage = `📋 Attendance Summary for ${selectedEmployee}:\n\n`;
      confirmMessage += `📅 Month: ${selectedMonth}\n`;
      confirmMessage += `📌 Weekoffs (protected and skipped): ${weekoffDates.length > 0 ? weekoffDates.join(', ') : 'None'}\n`;
      confirmMessage += `📝 Working Days to add: ${missingDates.length}\n`;
      confirmMessage += `📝 Dates: ${missingDates.map(d => d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })).join(', ')}\n\n`;
      confirmMessage += `Do you want to add attendance for these ${missingDates.length} days? (A database backup will be created automatically so you can revert anytime)`;
      
      if (!window.confirm(confirmMessage)) {
        return;
      }
      
      setLoading(true);
      showSaveStatus(`⏳ Adding attendance for ${missingDates.length} missing days (week-offs protected)...`);
      
      const timings = getEmployeeShiftTimings(selectedEmployee);
      if (!timings) {
        showSaveStatus("❌ Employee shift not found!", "error");
        setLoading(false);
        return;
      }
      
      const updates = [];
      for (const date of missingDates) {
        const dateKey = date.toLocaleDateString('en-CA');
        // Extra guarantee: never update week-off day
        if (isEmployeeWeekOff(selectedEmployee, dateKey)) continue;

        const existingRecord = employeeDetails.find(r => 
          r.checkInTime && 
          new Date(r.checkInTime).toLocaleDateString('en-CA') === dateKey
        );
        if (existingRecord) continue;

        const dayTimings = getEmployeeShiftTimings(selectedEmployee, dateKey) || timings;
        const checkInTime = buildDateTime(dateKey, dayTimings.start);
        const checkOutTime = buildDateTime(dateKey, dayTimings.end, dayTimings.start);
        const hours = dayTimings.shiftHours;

        updates.push({
          attendanceId: null,
          date: dateKey,
          hours: hours,
          region: null,
          comment: "Auto-added missing punch by Admin (Week-offs protected)",
          reason: "Onsite",
          checkInTime: checkInTime,
          checkOutTime: checkOutTime
        });
      }

      if (updates.length === 0) {
        showSaveStatus("❌ No missing working days found to add (all were week-offs or already present).", "info");
        setLoading(false);
        return;
      }

      const response = await fetch(`${BASE_URL}/attendancesummary/bulk-update-attendance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: selectedEmployee,
          month: selectedMonth,
          actionType: "add_missing_punches",
          updates
        })
      });

      const result = await response.json();
      if (response.ok && result.success) {
        showSaveStatus(`✅ ${result.count || updates.length} missing attendance records added! (Week-offs protected, Backup saved in DB)`);
        await handleViewDetails(selectedEmployee);
        await fetchAllData();
      } else {
        showSaveStatus(`❌ Failed to add records: ${result.message || "Unknown error"}`, "error");
      }
    } catch (error) {
      console.error("Error adding missing punches:", error);
      showSaveStatus("🚨 Error adding missing punches: " + error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleShowZeroAttendanceEmployees = () => {
    const zeroAttendanceEmployees = filteredSummary.filter(
      emp => (emp.presentDays || 0) === 0 && (emp.halfDays || 0) === 0
    );
    
    if (zeroAttendanceEmployees.length === 0) {
      showSaveStatus("✅ All employees have at least one attendance record this month!", "success");
      return;
    }
    
    const formattedList = zeroAttendanceEmployees.map(emp => ({
      employeeId: emp.employeeId,
      name: emp.name,
      department: emp.department || '-',
      designation: emp.designation || '-',
      totalWorkingDays: 0,
      attendedDays: emp.presentDays || 0,
      missingDays: 0,
      hasNoAttendance: true,
    }));
    
    setZeroAttendanceEmployeesList(formattedList);
    setSelectedZeroAttendanceEmployees(formattedList.map(e => e.employeeId));
    setShowZeroAttendanceModal(true);
  };

  const handleBulkAddAttendanceForZeroAttendanceEmployees = (employeesList) => {
    if (!employeesList || employeesList.length === 0) {
      showSaveStatus("No employees with zero attendance found.", "error");
      return;
    }

    setConfirmPopup({
      title: "Confirm Bulk Attendance Update",
      message: `Are you sure you need to update attendance for ${employeesList.length} selected employee(s)?`,
      details: `Month: ${selectedMonth} • Missing working days will be filled with each employee's assigned shift (week-offs strictly protected) and a DB backup will be created for each employee.`,
      confirmLabel: "OK, Update",
      onConfirm: async () => {
        try {
          setLoading(true);
          showSaveStatus(`⏳ Adding attendance for ${employeesList.length} employees (week-offs protected)...`);
          
          let totalAdded = 0;
          let totalSkippedWeekoffs = 0;
          const errors = [];
          const today = new Date();
          const todayStr = formatDateLocal(today);
          const currentMonth = formatMonthLocal(new Date());
          
          for (const emp of employeesList) {
            try {
              const timings = getEmployeeShiftTimings(emp.employeeId);
              if (!timings) {
                errors.push(`❌ ${emp.employeeId} - No shift assigned`);
                continue;
              }
              
              const params = new URLSearchParams({
                employeeId: emp.employeeId,
                month: selectedMonth
              });
              
              const response = await fetch(`${BASE_URL}/attendancesummary/employee-details?${params}`);
              const result = await response.json();
              
              if (!result.success) {
                errors.push(`❌ ${emp.employeeId} - Failed to fetch details`);
                continue;
              }
              
              const empDetails = result.details || [];
              const monthDates = getAllDatesOfMonth(selectedMonth);
              const attendedDates = new Set(
                empDetails
                  .filter(r => r.checkInTime)
                  .map(r => new Date(r.checkInTime).toLocaleDateString('en-CA'))
              );
              
              const empWeekoffs = getEmployeeWeekOffDates(emp.employeeId, selectedMonth);

              let workingDaysForEmp = monthDates.filter(date => {
                const dateKey = date.toLocaleDateString('en-CA');
                if (empWeekoffs.includes(dateKey)) return false;
                if (attendedDates.has(dateKey)) return false;
                return true;
              });
              
              if (selectedMonth === currentMonth) {
                workingDaysForEmp = workingDaysForEmp.filter(date => 
                  date.toLocaleDateString('en-CA') <= todayStr
                );
              }
              
              if (workingDaysForEmp.length === 0) {
                continue;
              }
              
              const updates = [];
              for (const date of workingDaysForEmp) {
                const dateKey = date.toLocaleDateString('en-CA');
                if (isEmployeeWeekOff(emp.employeeId, dateKey)) continue;

                const dayTimings = getEmployeeShiftTimings(emp.employeeId, dateKey) || timings;
                const checkInTime = buildDateTime(dateKey, dayTimings.start);
                const checkOutTime = buildDateTime(dateKey, dayTimings.end, dayTimings.start);
                const hours = dayTimings.shiftHours;
                
                updates.push({
                  attendanceId: null,
                  employeeId: emp.employeeId,
                  date: dateKey,
                  hours: hours,
                  region: null,
                  comment: `Auto-added missing punch by Admin (Week-offs protected)`,
                  reason: "Onsite",
                  checkInTime: checkInTime,
                  checkOutTime: checkOutTime
                });
              }

              if (updates.length > 0) {
                const updateRes = await fetch(`${BASE_URL}/attendancesummary/bulk-update-attendance`, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    employeeId: emp.employeeId,
                    month: selectedMonth,
                    actionType: "bulk_add_missing_attendance",
                    updates
                  })
                });
                const updateResult = await updateRes.json();
                if (updateRes.ok && updateResult.success) {
                  totalAdded += (updateResult.count || updates.length);
                  totalSkippedWeekoffs += (updateResult.skippedWeekoffs || 0);
                } else {
                  errors.push(`❌ ${emp.employeeId}: ${updateResult.message || "Bulk update failed"}`);
                }
              }
            } catch (err) {
              errors.push(`❌ ${emp.employeeId}: ${err.message}`);
            }
          }
          
          if (totalAdded > 0) {
            showSaveStatus(`✅ Added ${totalAdded} records for ${employeesList.length} employees! (${totalSkippedWeekoffs} week-offs protected, Backups created)`);
            await fetchAllData();
            if (selectedEmployee) {
              await handleViewDetails(selectedEmployee);
            }
          } else {
            showSaveStatus(`❌ No records added. ${errors.length > 0 ? errors.slice(0, 3).join(' | ') : 'All dates were week-offs or had attendance.'}`, "error");
          }
          
          if (errors.length > 0) {
            console.error("Errors:", errors);
            setTimeout(() => {
              alert(`Errors encountered:\n\n${errors.slice(0, 10).join('\n')}${errors.length > 10 ? `\n... and ${errors.length - 10} more` : ''}`);
            }, 500);
          }
          
        } catch (error) {
          console.error("Error in bulk add:", error);
          showSaveStatus("🚨 Error in bulk operation: " + error.message, "error");
        } finally {
          setLoading(false);
          setShowZeroAttendanceModal(false);
          setShowBulkUpdateModal(false);
        }
      }
    });
  };

  const handleBulkAction = async (actionType, inputId, defaultHours) => {
    try {
      const val = parseFloat(document.getElementById(inputId)?.value) || defaultHours;
      
      let count = 0;
      const newEdited = { ...editedRows };
      const recordsToUpdate = [];
      
      const monthDates = getAllDatesOfMonth(selectedMonth);
      
      monthDates.forEach(date => {
        const dateKey = date.toLocaleDateString('en-CA');

        // 🛡️ Skip week-offs configured via WeekOff policy
        if (isEmployeeWeekOff(selectedEmployee, dateKey)) return;

        const rec = employeeDetails.find(r => 
          r.checkInTime && 
          new Date(r.checkInTime).toLocaleDateString('en-CA') === dateKey
        );
        
        if (!rec) return;
        
        const originalHours = rec.totalHours || rec.hours || 0;
        let shouldUpdate = false;
        let updateData = {};
        
        switch(actionType) {
          case 'halfDay':
            if (calculateDayType(selectedEmployee, originalHours, dateKey) === "half") {
              shouldUpdate = true;
              updateData = { hours: val };
            }
            break;
          case 'fullLeave':
            if (calculateDayType(selectedEmployee, originalHours, dateKey) === "full_leave") {
              shouldUpdate = true;
              updateData = { hours: val };
            }
            break;
          case 'singlePunch':
            if (rec.checkInTime && !rec.checkOutTime) {
              shouldUpdate = true;
              updateData = { 
                hours: val, 
                checkOutTime: "23:59" 
              };
            }
            break;
        }
        
        if (shouldUpdate) {
          const updatedEntry = {
            ...newEdited[dateKey],
            ...updateData,
            edited: true,
            timestamp: Date.now()
          };
          newEdited[dateKey] = updatedEntry;
          count++;
          recordsToUpdate.push({
            dateKey,
            rec,
            updateData: updatedEntry
          });
        }
      });
      
      if (count === 0) {
        showSaveStatus(`❌ No matching records found to update (week-offs are protected).`, "error");
        return;
      }
      
      setEditedRows(newEdited);
      showSaveStatus(`✅ Found ${count} records! Saving with backup...`);
      
      await new Promise(resolve => setTimeout(resolve, 200));
      
      await handleBulkSaveAttendanceWithRecords(recordsToUpdate, `bulk_${actionType}`);
      
    } catch (error) {
      console.error("Bulk action error:", error);
      showSaveStatus("🚨 Error in bulk action: " + error.message, "error");
    }
  };

  const handleBulkSaveAttendanceWithRecords = async (recordsToUpdate, actionType = "bulk_update") => {
    try {
      if (recordsToUpdate.length === 0) {
        showSaveStatus("No records to update.", "error");
        return;
      }
      
      setLoading(true);
      const updates = [];
      let skippedWeekoffs = 0;
      
      for (const item of recordsToUpdate) {
        const { dateKey, rec, updateData } = item;

        // 🛡️ Ensure weekoffs are skipped & protected
        if (isEmployeeWeekOff(selectedEmployee, dateKey)) {
          skippedWeekoffs++;
          continue;
        }
        
        const currentReason = updateData.reason !== undefined ? updateData.reason : (rec?.reason || "");
        const currentComment = updateData.comment !== undefined ? updateData.comment : (rec?.comment || "");
        const currentHours = updateData.hours !== undefined ? updateData.hours : (rec ? (rec.totalHours || rec.hours) : 0);
        
        const baseCheckIn = rec?.checkInTime ? formatTimeForInput(rec.checkInTime) : "";
        const baseCheckOut = rec?.checkOutTime ? formatTimeForInput(rec.checkOutTime) : "";
        const currentCheckIn = updateData.checkInTime !== undefined ? updateData.checkInTime : baseCheckIn;
        const currentCheckOut = updateData.checkOutTime !== undefined ? updateData.checkOutTime : baseCheckOut;
        
        const finalCheckIn = currentCheckIn ? buildDateTime(dateKey, currentCheckIn) : 
                            (rec?.checkInTime ? rec.checkInTime : undefined);
        const finalCheckOut = currentCheckOut ? buildDateTime(dateKey, currentCheckOut, currentCheckIn) : 
                             (rec?.checkOutTime ? rec.checkOutTime : undefined);
        
        if (!finalCheckIn && !rec) continue;
        
        updates.push({
          attendanceId: rec?._id || null,
          date: dateKey,
          checkInTime: finalCheckIn,
          checkOutTime: finalCheckOut,
          hours: parseHoursToDecimal(currentHours),
          reason: currentReason || "Onsite",
          comment: currentComment || "Admin Bulk Update"
        });
      }

      if (updates.length === 0) {
        showSaveStatus("❌ No valid records to update (week-offs are protected).", "error");
        setLoading(false);
        return;
      }

      const res = await fetch(`${BASE_URL}/attendancesummary/bulk-update-attendance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: selectedEmployee,
          month: selectedMonth,
          actionType,
          updates
        })
      });

      const result = await res.json();
      if (res.ok && result.success) {
        showSaveStatus(`✅ ${result.count || updates.length} records updated successfully!${skippedWeekoffs > 0 ? ` (${skippedWeekoffs} week-offs protected)` : ''}`);
        if (selectedEmployee) {
          await handleViewDetails(selectedEmployee);
        }
        await fetchAllData();
      } else {
        throw new Error(result.message || "Failed to bulk update");
      }
      
    } catch (error) {
      console.error("Bulk save error:", error);
      showSaveStatus("🚨 Error saving bulk records: " + error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleBulkSaveAttendance = async () => {
    try {
      const currentEditedRows = { ...editedRows };
      const editedKeys = Object.keys(currentEditedRows).filter(key => 
        currentEditedRows[key] && currentEditedRows[key].edited
      );
      
      if (editedKeys.length === 0) {
        showSaveStatus("No records to update in bulk.", "error");
        return;
      }
      
      const recordsToUpdate = [];
      for (const dateKey of editedKeys) {
        if (isEmployeeWeekOff(selectedEmployee, dateKey)) continue;

        const rec = employeeDetails.find(r =>
          r.checkInTime &&
          new Date(r.checkInTime).toLocaleDateString('en-CA') === dateKey
        );
        if (rec) {
          recordsToUpdate.push({
            dateKey,
            rec,
            updateData: currentEditedRows[dateKey]
          });
        }
      }
      
      if (recordsToUpdate.length === 0) {
        showSaveStatus("No valid records to update (week-offs are protected).", "error");
        return;
      }
      
      await handleBulkSaveAttendanceWithRecords(recordsToUpdate, "manual_bulk_save");
      
    } catch (error) {
      console.error("Bulk save error:", error);
      showSaveStatus("🚨 Error saving bulk records: " + error.message, "error");
    }
  };

  const autoSaveSummary = async (type = "auto", changeTimestamp = null) => {
    if (changeTimestamp && changeTimestamp < lastSaveTimestampRef.current) {
      return;
    }
    if (isSavingRef.current || employeeSummary.length === 0) {
      return;
    }
    isSavingRef.current = true;
    lastSaveTimestampRef.current = changeTimestamp || Date.now();
    try {
      const response = await fetch(`${BASE_URL}/attendancesummary/save`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          summaries: employeeSummary,
          fromDate: fromDate || null,
          toDate: toDate || null,
          month: selectedMonth || "",
        }),
      });
      const result = await response.json();
      if (result.success) {
        previousSummaryRef.current = JSON.parse(JSON.stringify(employeeSummary));
        if (type === "scheduled") {
          showSaveStatus("✅ Data auto-saved successfully!");
        } else if (type === "auto") {
          showSaveStatus("✅ Changes saved automatically!");
        } else {
          showSaveStatus("✅ Data saved successfully!");
        }
      } else {
        console.error("❌ Save Failed:", result.message);
        showSaveStatus("❌ Failed to save data!", "error");
      }
    } catch (err) {
      console.error("🚨 Save Error:", err);
      showSaveStatus("🚨 Error saving data!", "error");
    } finally {
      isSavingRef.current = false;
    }
  };

  // 🚀 DIRECT 1-CLICK BULK SAVE FOR ATTENDANCE DETAILS MODAL
  const saveDirectBulkRecords = async (updatesList, successMessage, actionType = "bulk_update") => {
    if (!updatesList || updatesList.length === 0) return;
    try {
      setIsBulkSavingModal(true);
      showSaveStatus(`⏳ Saving ${updatesList.length} records in bulk (taking backup)...`);
      const res = await fetch(`${BASE_URL}/attendancesummary/bulk-update-attendance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: selectedEmployee,
          month: selectedMonth,
          actionType,
          updates: updatesList
        })
      });
      const json = await res.json();
      if (res.ok && json.success) {
        showSaveStatus(successMessage || `✅ Successfully updated ${json.count || updatesList.length} records!`);
        setSelectedModalDates([]);
        setEditedRows({});
        await handleViewDetails(selectedEmployee);
        await fetchAllData();
      } else {
        throw new Error(json.message || "Failed to bulk update");
      }
    } catch (err) {
      console.error("Bulk save error:", err);
      showSaveStatus("🚨 Error saving records: " + err.message, "error");
    } finally {
      setIsBulkSavingModal(false);
    }
  };

  const handleApplyShiftToSelected = (shiftTimings) => {
    if (!selectedModalDates.length) {
      alert("Please select at least one date using the checkboxes first.");
      return;
    }
    const validDates = selectedModalDates.filter(d => !isEmployeeWeekOff(selectedEmployee, d));
    const skippedWeekOffCount = selectedModalDates.length - validDates.length;
    if (validDates.length === 0) {
      alert("All selected dates are week-offs and cannot be updated.");
      return;
    }

    const updates = validDates.map(dateKey => {
      const rec = employeeDetails.find(r =>
        r.checkInTime &&
        new Date(r.checkInTime).toLocaleDateString('en-CA') === dateKey
      );
      const dayTimings = getEmployeeShiftTimings(selectedEmployee, dateKey);
      const start = dayTimings?.start || shiftTimings?.start || "09:00";
      const end = dayTimings?.end || shiftTimings?.end || "18:00";
      const hrs = dayTimings?.shiftHours || shiftTimings?.shiftHours || 9;
      return {
        attendanceId: rec?._id || null,
        date: dateKey,
        checkInTime: buildDateTime(dateKey, start),
        checkOutTime: buildDateTime(dateKey, end, start),
        hours: hrs,
        reason: rec?.reason || "Onsite",
        comment: "Shift timing applied by Admin"
      };
    });

    const isWeeklyMode = shiftTimings?.assignmentMode === 'weekly';
    const fallbackStart = shiftTimings?.start || "09:00";
    const fallbackEnd = shiftTimings?.end || "18:00";
    const fallbackHrs = shiftTimings?.shiftHours || 9;
    const timingLabel = isWeeklyMode ? "Week-Wise Shift" : `Shift Timings (${fallbackStart} - ${fallbackEnd} | ${fallbackHrs} hrs)`;
    const msg = skippedWeekOffCount > 0
      ? `⚡ Applied ${timingLabel} to ${updates.length} days! (${skippedWeekOffCount} week-offs skipped & protected)`
      : `⚡ Applied & saved ${timingLabel} to ${updates.length} selected days!`;

    const allWorkingCount = getAllDatesOfMonth(selectedMonth)
      .map(d => d.toLocaleDateString('en-CA'))
      .filter(k => !isEmployeeWeekOff(selectedEmployee, k)).length;
    const isAllSelected = allWorkingCount > 0 && validDates.length >= allWorkingCount;
    const empName = employees.find(e => e.employeeId === selectedEmployee)?.name || selectedEmployee;

    setConfirmPopup({
      title: "Confirm Apply Shift Time",
      message: isAllSelected
        ? `Are you sure you need to update all ${updates.length} working day(s) with ${timingLabel}?`
        : `Are you sure you need to update ${updates.length} selected day(s) with ${timingLabel}?`,
      details: `Employee: ${empName} (${selectedEmployee}) • Shift timings will be applied automatically and a backup will be stored.`,
      confirmLabel: "OK, Update",
      onConfirm: () => saveDirectBulkRecords(updates, msg, "apply_shift_timings")
    });
  };

  const handleApplyCustomToSelected = () => {
    if (!selectedModalDates.length) {
      alert("Please select at least one date using the checkboxes first.");
      return;
    }
    const validDates = selectedModalDates.filter(d => !isEmployeeWeekOff(selectedEmployee, d));
    const skippedWeekOffCount = selectedModalDates.length - validDates.length;
    if (validDates.length === 0) {
      alert("All selected dates are week-offs and cannot be updated.");
      return;
    }

    const start = modalBulkCheckIn;
    const end = modalBulkCheckOut;
    let hrs = parseHoursToDecimal(modalBulkHours);
    if ((isNaN(hrs) || hrs <= 0) && start && end) {
      hrs = calculateHoursBetween(start, end);
    }
    if (isNaN(hrs) || hrs <= 0) {
      const timings = getEmployeeShiftTimings(selectedEmployee);
      hrs = timings.shiftHours || 9;
    }

    const updates = validDates.map(dateKey => {
      const rec = employeeDetails.find(r =>
        r.checkInTime &&
        new Date(r.checkInTime).toLocaleDateString('en-CA') === dateKey
      );
      const edited = editedRows[dateKey] || {};
      const dayTimings = getEmployeeShiftTimings(selectedEmployee, dateKey);
      const effectiveCheckIn = start || edited.checkInTime || dayTimings?.start || (rec?.checkInTime ? formatTimeForInput(rec.checkInTime) : "09:00");
      const effectiveCheckOut = end || edited.checkOutTime || dayTimings?.end || (rec?.checkOutTime ? formatTimeForInput(rec.checkOutTime) : "18:00");
      let rowHours = (!isNaN(hrs) && hrs > 0) ? hrs : calculateHoursBetween(effectiveCheckIn, effectiveCheckOut);

      return {
        attendanceId: rec?._id || null,
        date: dateKey,
        checkInTime: buildDateTime(dateKey, effectiveCheckIn),
        checkOutTime: buildDateTime(dateKey, effectiveCheckOut, effectiveCheckIn),
        hours: rowHours,
        reason: edited.reason || rec?.reason || "Onsite",
        comment: edited.comment || "Custom timing applied by Admin"
      };
    });

    const msg = skippedWeekOffCount > 0
      ? `✅ Applied timings to ${updates.length} days! (${skippedWeekOffCount} week-offs skipped & protected)`
      : `✅ Applied & saved timings to ${updates.length} selected days!`;

    const allWorkingCount = getAllDatesOfMonth(selectedMonth)
      .map(d => d.toLocaleDateString('en-CA'))
      .filter(k => !isEmployeeWeekOff(selectedEmployee, k)).length;
    const isAllSelected = allWorkingCount > 0 && validDates.length >= allWorkingCount;
    const empName = employees.find(e => e.employeeId === selectedEmployee)?.name || selectedEmployee;

    setConfirmPopup({
      title: "Confirm Custom Timing Update",
      message: isAllSelected
        ? `Are you sure you need to update all ${updates.length} working day(s) (${start || "Shift"} - ${end || "Shift"})?`
        : `Are you sure you need to update ${updates.length} selected day(s) (${start || "Shift"} - ${end || "Shift"})?`,
      details: `Employee: ${empName} (${selectedEmployee}) • Backup will be stored automatically.`,
      confirmLabel: "OK, Update",
      onConfirm: () => saveDirectBulkRecords(updates, msg, "apply_custom_timings")
    });
  };

  const handleSaveSelectedModalRecords = () => {
    if (!selectedModalDates.length) {
      alert("Please select at least one date using the checkboxes.");
      return;
    }

    const timings = getEmployeeShiftTimings(selectedEmployee);
    const updates = [];
    let skippedWeekoffs = 0;
    let halfCount = 0;
    let singleCount = 0;
    let missingCount = 0;
    let otherCount = 0;

    for (const dateKey of selectedModalDates) {
      if (isEmployeeWeekOff(selectedEmployee, dateKey)) {
        skippedWeekoffs++;
        continue;
      }

      const rec = employeeDetails.find(r =>
        r.checkInTime &&
        new Date(r.checkInTime).toLocaleDateString('en-CA') === dateKey
      );
      const edited = editedRows[dateKey] || {};
      const dayTimings = getEmployeeShiftTimings(selectedEmployee, dateKey) || timings;

      if (!rec) {
        missingCount++;
      } else if (!rec.checkOutTime) {
        singleCount++;
      } else if (calculateDayType(selectedEmployee, rec.totalHours || rec.hours || 0, dateKey) === "half") {
        halfCount++;
      } else {
        otherCount++;
      }

      // If manually edited in row, use it. Otherwise always use the employee's shift timing for this date
      const checkIn = edited.checkInTime !== undefined
        ? edited.checkInTime
        : dayTimings.start;

      const checkOut = edited.checkOutTime !== undefined
        ? edited.checkOutTime
        : dayTimings.end;

      const calculatedRowHrs = (checkIn && checkOut) ? calculateHoursBetween(checkIn, checkOut) : 0;
      const hours = edited.hours !== undefined
        ? edited.hours
        : (calculatedRowHrs > 0 ? calculatedRowHrs : dayTimings.shiftHours);

      const reason = edited.reason !== undefined
        ? edited.reason
        : (rec?.reason || "Onsite");

      const comment = edited.comment !== undefined
        ? edited.comment
        : (rec ? "Bulk updated by Admin" : "Shift timing applied by Admin");

      const finalCheckIn = checkIn ? buildDateTime(dateKey, checkIn) : null;
      const finalCheckOut = checkOut ? buildDateTime(dateKey, checkOut, checkIn) : null;

      if (!finalCheckIn) continue;

      updates.push({
        attendanceId: rec?._id || null,
        date: dateKey,
        checkInTime: finalCheckIn,
        checkOutTime: finalCheckOut,
        hours: parseHoursToDecimal(hours),
        reason,
        comment
      });
    }

    if (updates.length === 0) {
      showSaveStatus("❌ No valid attendance records to update (week-offs are protected).", "error");
      return;
    }

    const allWorkingCount = getAllDatesOfMonth(selectedMonth)
      .map(d => d.toLocaleDateString('en-CA'))
      .filter(k => !isEmployeeWeekOff(selectedEmployee, k)).length;
    const isAllSelected = allWorkingCount > 0 && updates.length >= allWorkingCount;

    let confirmMessage = `Are you sure you need to update ${updates.length} selected record(s)?`;
    if (isAllSelected) {
      confirmMessage = `Are you sure you need to update all ${updates.length} working day(s)?`;
    } else if (halfCount === updates.length) {
      confirmMessage = `Are you sure you need to update Half Day to Full Day for ${updates.length} selected day(s)?`;
    } else if (singleCount === updates.length) {
      confirmMessage = `Are you sure you need to update Single Punch to Double Punch for ${updates.length} selected day(s)?`;
    }

    const breakdownParts = [];
    if (halfCount > 0) breakdownParts.push(`Half Day: ${halfCount}`);
    if (singleCount > 0) breakdownParts.push(`Single Punch: ${singleCount}`);
    if (missingCount > 0) breakdownParts.push(`Missing: ${missingCount}`);
    if (otherCount > 0) breakdownParts.push(`Regular: ${otherCount}`);

    const empName = employees.find(e => e.employeeId === selectedEmployee)?.name || selectedEmployee;
    const shiftSummary = timings.assignmentMode === 'weekly'
      ? "Week-Wise Shift"
      : `${timings.start} - ${timings.end}`;

    setConfirmPopup({
      title: "Confirm Save / Update Selected",
      message: confirmMessage,
      details: `Employee: ${empName} (${selectedEmployee}) • Shift: ${shiftSummary}${breakdownParts.length ? ` • [${breakdownParts.join(", ")}]` : ""} • Backup will be stored automatically.`,
      confirmLabel: "OK, Save & Update",
      onConfirm: async () => {
        try {
          setIsBulkSavingModal(true);
          showSaveStatus(`⏳ Updating attendance records in bulk...`);

          const res = await fetch(`${BASE_URL}/attendancesummary/bulk-update-attendance`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              employeeId: selectedEmployee,
              month: selectedMonth,
              actionType: "modal_1click_bulk_save",
              updates
            })
          });

          const json = await res.json();
          if (res.ok && json.success) {
            showSaveStatus(`✅ Successfully updated ${json.count || updates.length} records!${skippedWeekoffs > 0 ? ` (${skippedWeekoffs} week-offs protected)` : ''}`);
            await handleViewDetails(selectedEmployee);
            await fetchAllData();
            setSelectedModalDates([]);
          } else {
            throw new Error(json.message || "Failed to bulk update attendance");
          }
        } catch (err) {
          console.error("Bulk save error:", err);
          showSaveStatus("🚨 Error saving records: " + err.message, "error");
        } finally {
          setIsBulkSavingModal(false);
        }
      }
    });
  };

  // =========================================================================
  // 📦 ATTENDANCE BACKUPS & RESTORE HANDLERS
  // =========================================================================
  const fetchBackupList = async (employeeIdToFilter = null, monthToFilter = undefined) => {
    try {
      setLoadingBackups(true);
      const params = new URLSearchParams();
      if (employeeIdToFilter !== null && employeeIdToFilter !== undefined) {
        if (employeeIdToFilter) params.append("employeeId", employeeIdToFilter);
      } else if (backupFilterEmployee && selectedEmployee) {
        params.append("employeeId", selectedEmployee);
      }
      
      const effectiveMonth = monthToFilter !== undefined ? monthToFilter : (backupFilterMonth ? selectedMonth : null);
      if (effectiveMonth) {
        params.append("month", effectiveMonth);
      }
      params.append("limit", "100");

      const res = await fetch(`${BASE_URL}/attendancesummary/backups?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setBackupList(data.backups || []);
      } else {
        console.error("Failed to fetch backups:", data.message);
        setBackupList([]);
      }
    } catch (err) {
      console.error("Error fetching backups:", err);
      setBackupList([]);
    } finally {
      setLoadingBackups(false);
    }
  };

  const handleRestoreBackup = async (batchId) => {
    if (!batchId) return;
    const confirmed = window.confirm(
      "⚠️ RESTORE ATTENDANCE BACKUP\n\nAre you sure you want to revert attendance to this backup state?\n\n• Single punches will revert to missing check-out\n• Multi-punches will restore all day records\n• Auto-added absent records will be deleted\n• Summaries will be automatically recalculated\n\nContinue?"
    );
    if (!confirmed) return;

    try {
      setRestoringBatchId(batchId);
      showSaveStatus("⏳ Restoring attendance records from backup...");
      const res = await fetch(`${BASE_URL}/attendancesummary/restore-backup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ batchId, restoredBy: "Admin" })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showSaveStatus(`✅ ${data.message || "Backup restored successfully!"}`);
        if (selectedEmployee) {
          await handleViewDetails(selectedEmployee);
        }
        await fetchAllData();
        await fetchBackupList(backupFilterEmployee && selectedEmployee ? selectedEmployee : null);
      } else {
        throw new Error(data.message || "Failed to restore backup");
      }
    } catch (err) {
      console.error("Error restoring backup:", err);
      showSaveStatus("🚨 Error restoring backup: " + err.message, "error");
    } finally {
      setRestoringBatchId(null);
    }
  };

  const handleDeleteBackup = async (batchId) => {
    if (!window.confirm("Delete this backup record permanently? This cannot be undone.")) return;
    try {
      const res = await fetch(`${BASE_URL}/attendancesummary/backups/${batchId}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showSaveStatus("🗑️ Backup deleted");
        await fetchBackupList(backupFilterEmployee && selectedEmployee ? selectedEmployee : null);
      }
    } catch (err) {
      console.error("Error deleting backup:", err);
    }
  };

  const handleViewDetails = async (employeeId) => {
    try {
      setSelectedEmployee(employeeId);
      setSelectedModalDates([]);
      const initTimings = getEmployeeShiftTimings(employeeId);
      setModalBulkCheckIn(initTimings?.start || "09:00");
      setModalBulkCheckOut(initTimings?.end || "18:00");
      setModalBulkHours(formatHoursToDisplay(initTimings?.shiftHours || 9));
      setEditedRows({});
      
      const params = new URLSearchParams({
        employeeId,
        ...(fromDate && toDate && { fromDate, toDate }),
        ...(selectedMonth && { month: selectedMonth })
      });
      
      const response = await fetch(`${BASE_URL}/attendancesummary/employee-details?${params}`);
      const result = await response.json();
      
      if (result.success) {
        const sortedDetails = result.details.sort((a, b) =>
          new Date(a.checkInTime) - new Date(b.checkInTime)
        );
        setEmployeeDetails(sortedDetails);
        
        setEditedRows({});
      } else {
        throw new Error(result.message || "Failed to fetch employee details");
      }
    } catch (error) {
      console.error("Error fetching employee details:", error);
      showSaveStatus("❌ Error loading employee details", "error");
    }
  };

  const handleDateRangeFilter = async () => {
    try {
      setLoading(true);
      await fetchAllData();
      setCurrentPage(1);
    } catch (error) {
      console.error("Error applying date filter:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleMonthChange = async (e) => {
    const month = e.target.value;
    setSelectedMonth(month);
    setFromDate("");
    setToDate("");
    try {
      setLoading(true);
      const params = new URLSearchParams({ month, limit: "500" });
      const res = await fetch(`${BASE_URL}/attendancesummary/page-data?${params}`);
      if (!res.ok) throw new Error("Failed to fetch summary data");
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      
      setEmployees(data.employees || []);
      setEmployeeSummary(data.employees || []);
      setFilteredSummary(data.employees || []);
      setTopPerformers(data.topPerformers || []);
      setAllPerformers(data.allPerformers || []);
      setRegularizationRequests(data.regularizationRequests || []);
      setUniqueDepartments(data.meta?.departments || []);
      setUniqueDesignations(data.meta?.designations || []);
      if (Array.isArray(data.holidaysList)) setHolidays(data.holidaysList);
      
      const zeroList = (data.zeroAttendance || []).map(emp => ({
        employeeId: emp.employeeId,
        name: emp.name,
        department: emp.department || '-',
        designation: emp.designation || '-',
        totalWorkingDays: 0,
        attendedDays: emp.presentDays || 0,
        missingDays: 0,
        hasNoAttendance: true,
      }));
      setZeroAttendanceEmployeesList(zeroList);
      
      setCurrentPage(1);
    } catch (error) {
      console.error("Error applying month filter:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = async () => {
    const defaultMonth = new Date().toISOString().slice(0, 7);
    setFromDate("");
    setToDate("");
    setSelectedMonth(defaultMonth);
    setSearchTerm("");
    setFilterDepartment("");
    setFilterDesignation("");
    try {
      setLoading(true);
      const params = new URLSearchParams({ month: defaultMonth, limit: "500" });
      const res = await fetch(`${BASE_URL}/attendancesummary/page-data?${params}`);
      const data = await res.json();
      if (data.success) {
        setEmployees(data.employees || []);
        setEmployeeSummary(data.employees || []);
        setFilteredSummary(data.employees || []);
        setTopPerformers(data.topPerformers || []);
        setAllPerformers(data.allPerformers || []);
        setRegularizationRequests(data.regularizationRequests || []);
        setUniqueDepartments(data.meta?.departments || []);
        setUniqueDesignations(data.meta?.designations || []);
        if (Array.isArray(data.holidaysList)) setHolidays(data.holidaysList);
        
        const zeroList = (data.zeroAttendance || []).map(emp => ({
          employeeId: emp.employeeId,
          name: emp.name,
          department: emp.department || '-',
          designation: emp.designation || '-',
          totalWorkingDays: 0,
          attendedDays: emp.presentDays || 0,
          missingDays: 0,
          hasNoAttendance: true,
        }));
        setZeroAttendanceEmployeesList(zeroList);
      }
      setCurrentPage(1);
    } catch (error) {
      console.error("Error clearing filters:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleManualSave = async () => {
    try {
      await autoSaveSummary("manual");
    } catch (err) {
      console.error("Manual save failed:", err);
      showSaveStatus("❌ Failed to save data!", "error");
    }
  };

  const showSaveStatus = (message, type = "success") => {
    setSaveStatus(message);
    if (saveStatusTimeoutRef.current) {
      clearTimeout(saveStatusTimeoutRef.current);
    }
    saveStatusTimeoutRef.current = setTimeout(() => {
      setSaveStatus("");
    }, 3000);
  };

  const formatDate = (dateString) =>
    dateString
      ? new Date(dateString).toLocaleString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      })
      : "-";

  const updateRegularizationStatus = async (id, status) => {
    try {
      const response = await fetch(`${API_BASE_URL}/attendance-edit-requests/update-status/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status,
          adminComment: `Request ${status} by Admin from Summary Page`
        }),
      });
      const result = await response.json();
      if (result.success) {
        showSaveStatus(`✅ Request ${status} successfully`);
        fetchAllData();
      } else {
        showSaveStatus("❌ Failed to update status", "error");
      }
    } catch (error) {
      console.error("Error updating status:", error);
      showSaveStatus("🚨 Error updating status", "error");
    }
  };

  const getDayTypeBadge = (hours, targetDate = null) => {
    if (!selectedEmployee) return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">Unknown</span>;
    const dayType = calculateDayType(selectedEmployee, hours, targetDate);
    switch (dayType) {
      case "full":
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">Full Day</span>;
      case "half":
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-100">Half Day</span>;
      case "full_leave":
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-100">Leave</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">Unknown</span>;
    }
  };

  const handleShowTopPerformers = () => {
    setShowTopPerformersModal(true);
  };

  const handleShowAllPerformers = () => {
    setShowAllPerformersModal(true);
  };

  const handleShowPerformerDetails = (performer) => {
    setSelectedPerformer(performer);
    setPerformerDetails(performer);
    setShowPerformerDetailModal(true);
  };

  const formatMonthLabel = (ymStr) => {
    if (!ymStr) return "Current Month";
    const [y, m] = ymStr.split('-');
    const date = new Date(parseInt(y), parseInt(m) - 1, 1);
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  useEffect(() => {
    let filtered = [...employeeSummary];
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      filtered = filtered.filter(emp =>
        emp.employeeId?.toString().toLowerCase().includes(term) ||
        emp.name?.toLowerCase().includes(term)
      );
    }
    if (filterDepartment) {
      filtered = filtered.filter(emp =>
        emp.department === filterDepartment
      );
    }
    if (filterDesignation) {
      filtered = filtered.filter(emp =>
        emp.designation === filterDesignation
      );
    }
    setFilteredSummary(filtered);
    setCurrentPage(1);
  }, [employeeSummary, searchTerm, filterDepartment, filterDesignation]);

  useEffect(() => {
    fetchAllData();
    autoSaveIntervalRef.current = setInterval(() => { }, 5 * 60 * 1000);
    return () => {
      if (autoSaveIntervalRef.current) {
        clearInterval(autoSaveIntervalRef.current);
      }
      if (saveStatusTimeoutRef.current) {
        clearTimeout(saveStatusTimeoutRef.current);
      }
    };
  }, [clientId]); // ✅ clientId milte hi data fetch hoga

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredSummary.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredSummary.length / itemsPerPage);

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handlePageClick = (pageNumber) => setCurrentPage(pageNumber);

  const handleItemsPerPageChange = (e) => {
    setItemsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  const getPageNumbers = () => {
    const pageNumbers = [];
    const maxVisiblePages = 5;
    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) pageNumbers.push(i);
    } else {
      const startPage = Math.max(1, currentPage - 2);
      const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
      for (let i = startPage; i <= endPage; i++) pageNumbers.push(i);
    }
    return pageNumbers;
  };

  const getPeriodLabel = () => {
    try {
      const format = (d) =>
        new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

      if (fromDate && toDate) {
        if (fromDate === toDate) return format(fromDate);
        return `${format(fromDate)} - ${format(toDate)}`;
      }
      if (fromDate && !toDate) return format(fromDate);
      if (selectedMonth) {
        return new Date(`${selectedMonth}-01`).toLocaleDateString("en-IN", { month: "short", year: "numeric" });
      }
      return new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
    } catch {
      return "Selected period";
    }
  };

  const averageWorkingDays = filteredSummary.length > 0
    ? (filteredSummary.reduce((sum, emp) => sum + (emp.workingDays || 0), 0) / filteredSummary.length).toFixed(1)
    : "0.0";
  const totalLateDays = filteredSummary.reduce((sum, emp) => sum + (emp.lateDays || 0), 0);
  const totalOnsiteDays = filteredSummary.reduce((sum, emp) => sum + (emp.onsiteDays || 0), 0);
  const totalOvertime = filteredSummary.reduce((sum, emp) => sum + (emp.overTimeHours || 0), 0);

  if (loading) {
    return (
      <div className="emp-dash">
        <div className="emp-dash__loading">
          <div className="emp-dash__spinner" />
          <p className="emp-dash__loading-text">Loading attendance records...</p>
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
                <h3 className="emp-dash__card-title">Couldn't load attendance records</h3>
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
      <main className="p-2 sm:p-4 lg:p-6">
        {saveStatus && (
          <div className={`fixed top-4 right-4 z-[100] px-6 py-3 rounded-lg shadow-lg font-semibold text-white animate-fade-in ${
            saveStatus.includes("✅") || saveStatus.includes("successfully")
              ? "bg-green-600 border-l-4 border-green-700"
              : "bg-red-500 border-l-4 border-red-600"
            }`}
          >
            {saveStatus}
          </div>
        )}

        {/* Header */}
        <div className="hidden sm:flex items-center justify-between gap-4 flex-wrap mb-4">
          <div className="flex items-baseline gap-3 flex-wrap">
            <h1 className="emp-dash__greeting text-lg sm:text-xl font-bold whitespace-nowrap">
              Attendance <span>Summary</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-2 flex-wrap">
            {topPerformers.length > 0 && (
              <button
                onClick={handleShowTopPerformers}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold text-amber-700 bg-amber-100 border border-amber-200 rounded-full hover:bg-amber-200 transition shadow-sm cursor-pointer"
              >
                <FaStar className="text-amber-500 text-sm" />
                {topPerformers.length} Top Performers
                <span className="text-[10px] text-amber-500">★</span>
              </button>
            )}

            {allPerformers.length > 0 && (
              <button
                onClick={handleShowAllPerformers}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold text-blue-700 bg-blue-100 border border-blue-200 rounded-full hover:bg-blue-200 transition shadow-sm cursor-pointer"
              >
                <FaTrophy className="text-blue-500 text-sm" />
                {allPerformers.length} All Performers
                <span className="text-[10px] text-blue-500">▼</span>
              </button>
            )}

            {(() => {
              const zeroAttendanceEmployees = filteredSummary.filter(
                emp => (emp.presentDays || 0) === 0 && (emp.halfDays || 0) === 0
              );
              if (zeroAttendanceEmployees.length === 0) return null;
              return (
                <button
                  onClick={handleShowZeroAttendanceEmployees}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold text-red-700 bg-red-100 border border-red-200 rounded-full hover:bg-red-200 transition shadow-sm cursor-pointer"
                >
                  <span className="text-red-500 text-sm">🚨</span>
                  {zeroAttendanceEmployees.length} Zero Attendance
                  <span className="text-[10px] text-red-500">▼</span>
                </button>
              );
            })()}

            <div className="relative">
              <FaSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-[10px]" />
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-[140px] pl-7 pr-2 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
              />
            </div>

            <div className="relative" ref={departmentFilterRef}>
              <button
                onClick={() => {
                  setShowDepartmentFilter(!showDepartmentFilter);
                  setShowDesignationFilter(false);
                }}
                className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-all bg-white whitespace-nowrap ${
                  filterDepartment
                    ? "border-blue-500 text-blue-700 ring-2 ring-blue-500/10 bg-blue-50"
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
              >
                <FaBuilding className="text-gray-400 text-[10px]" />
                <span className="truncate max-w-[80px]">{filterDepartment || "Dept"}</span>
                <span className="text-gray-400 text-[10px]">▾</span>
              </button>
              {showDepartmentFilter && (
                <div 
                  className="fixed bg-white border border-gray-200 rounded-lg shadow-2xl min-w-[180px] max-h-60 overflow-y-auto"
                  style={{
                    zIndex: 99999,
                    top: departmentFilterRef.current ? departmentFilterRef.current.getBoundingClientRect().bottom + 4 : 'auto',
                    left: departmentFilterRef.current ? departmentFilterRef.current.getBoundingClientRect().left : 'auto',
                  }}
                >
                  <div
                    onClick={() => {
                      setFilterDepartment("");
                      setShowDepartmentFilter(false);
                    }}
                    className="px-3 py-2 text-xs font-medium text-gray-500 border-b border-gray-100 cursor-pointer hover:bg-blue-50"
                  >
                    All Departments
                  </div>
                  {uniqueDepartments.map((dept) => (
                    <div
                      key={dept}
                      onClick={() => {
                        setFilterDepartment(dept);
                        setShowDepartmentFilter(false);
                      }}
                      className={`px-3 py-2 text-xs cursor-pointer hover:bg-blue-50 ${
                        filterDepartment === dept ? "bg-blue-50 text-blue-700 font-semibold" : "text-gray-700"
                      }`}
                    >
                      {dept}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="relative" ref={designationFilterRef}>
              <button
                onClick={() => {
                  setShowDesignationFilter(!showDesignationFilter);
                  setShowDepartmentFilter(false);
                }}
                className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-all bg-white whitespace-nowrap ${
                  filterDesignation
                    ? "border-blue-500 text-blue-700 ring-2 ring-blue-500/10 bg-blue-50"
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
              >
                <FaUserTag className="text-gray-400 text-[10px]" />
                <span className="truncate max-w-[80px]">{filterDesignation || "Design"}</span>
                <span className="text-gray-400 text-[10px]">▾</span>
              </button>
              {showDesignationFilter && (
                <div 
                  className="fixed bg-white border border-gray-200 rounded-lg shadow-2xl min-w-[180px] max-h-60 overflow-y-auto"
                  style={{
                    zIndex: 99999,
                    top: designationFilterRef.current ? designationFilterRef.current.getBoundingClientRect().bottom + 4 : 'auto',
                    left: designationFilterRef.current ? designationFilterRef.current.getBoundingClientRect().left : 'auto',
                  }}
                >
                  <div
                    onClick={() => {
                      setFilterDesignation("");
                      setShowDesignationFilter(false);
                    }}
                    className="px-3 py-2 text-xs font-medium text-gray-500 border-b border-gray-100 cursor-pointer hover:bg-blue-50"
                  >
                    All Designations
                  </div>
                  {uniqueDesignations.map((des) => (
                    <div
                      key={des}
                      onClick={() => {
                        setFilterDesignation(des);
                        setShowDesignationFilter(false);
                      }}
                      className={`px-3 py-2 text-xs cursor-pointer hover:bg-blue-50 ${
                        filterDesignation === des ? "bg-blue-50 text-blue-700 font-semibold" : "text-gray-700"
                      }`}
                    >
                      {des}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="relative">
              <input
                type="month"
                value={selectedMonth}
                onChange={handleMonthChange}
                onClick={(e) => e.target.showPicker && e.target.showPicker()}
                className="w-[120px] h-8 px-2 py-1 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white font-semibold"
              />
            </div>

            <button
              onClick={handleDateRangeFilter}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all shadow-sm whitespace-nowrap"
            >
              <FaSearch className="w-3 h-3" />
              Apply
            </button>

            {/* ⚙️ Day Type Rules Button - Top Header */}
            <button
              onClick={() => {
                setEditingShiftRuleDuration(9);
                setShowDayTypeSettingsModal(true);
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-all shadow-sm whitespace-nowrap"
              title="Configure Full Day / Half Day / Leave rules"
            >
              ⚙️ Day Type Rules
            </button>

            <button
              onClick={() => {
                const employeesWithMissing = filteredSummary.filter(
                  emp => (emp.presentDays || 0) === 0 && (emp.halfDays || 0) === 0
                );
                if (employeesWithMissing.length === 0) {
                  showSaveStatus("✅ All employees have complete attendance for this month!", "success");
                  return;
                }
                setBulkUpdateEmployees(employeesWithMissing.map(emp => ({
                  employeeId: emp.employeeId,
                  name: emp.name,
                  department: emp.department,
                  designation: emp.designation,
                  totalWorkingDays: 0,
                  attendedDays: emp.presentDays || 0,
                  missingDays: 0,
                  attendancePercentage: 0,
                })));
                setSelectedEmployeesForBulkUpdate([]);
                setShowBulkUpdateModal(true);
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-all shadow-sm whitespace-nowrap"
            >
              <FiPlus className="w-3 h-3" />
              Bulk Update
            </button>

            <button
              onClick={() => {
                setBackupFilterEmployee(false);
                fetchBackupList(null);
                setShowBackupModal(true);
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded-lg transition-all shadow-sm whitespace-nowrap"
              title="View bulk update history and restore previous single/multi punch states"
            >
              <FiRotateCcw className="w-3 h-3" />
              Backups & Revert
            </button>

            {(searchTerm || filterDepartment || filterDesignation || fromDate || toDate || selectedMonth !== new Date().toISOString().slice(0, 7)) && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all shadow-sm whitespace-nowrap"
              >
                <FiTrash2 className="w-3 h-3" />
                Clear
              </button>
            )}

            <button
              onClick={downloadCombinedExcel}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 transition-all shadow-md whitespace-nowrap"
            >
              <FiDownload className="w-3 h-3" />
              Export
            </button>
          </div>
        </div>

        {/* Mobile Header */}
        <div className="sm:hidden flex items-center justify-between gap-2 flex-wrap mb-3">
          <h1 className="text-base font-bold whitespace-nowrap">
            Attendance <span className="text-indigo-600">Summary</span>
          </h1>
          
          <div className="flex items-center gap-1.5 flex-wrap">
            {topPerformers.length > 0 && (
              <button
                onClick={handleShowTopPerformers}
                className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-bold text-amber-700 bg-amber-100 border border-amber-200 rounded-full hover:bg-amber-200 transition shadow-sm cursor-pointer"
              >
                <FaStar className="text-amber-500 text-xs" />
                {topPerformers.length}
              </button>
            )}

            {allPerformers.length > 0 && (
              <button
                onClick={handleShowAllPerformers}
                className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-bold text-blue-700 bg-blue-100 border border-blue-200 rounded-full hover:bg-blue-200 transition shadow-sm cursor-pointer"
              >
                <FaTrophy className="text-blue-500 text-xs" />
                {allPerformers.length}
              </button>
            )}

            {(() => {
              const zeroAttendanceEmployees = filteredSummary.filter(
                emp => (emp.presentDays || 0) === 0 && (emp.halfDays || 0) === 0
              );
              if (zeroAttendanceEmployees.length === 0) return null;
              return (
                <button
                  onClick={handleShowZeroAttendanceEmployees}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold text-red-700 bg-red-100 border border-red-200 rounded-full hover:bg-red-200 transition shadow-sm cursor-pointer"
                >
                  <span className="text-red-500 text-xs">🚨</span>
                  {zeroAttendanceEmployees.length}
                </button>
              );
            })()}
          </div>
        </div>

        {/* Mobile Filters */}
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
            <span className="text-xs text-gray-500">
              <strong>{filteredSummary.length}</strong> employees
            </span>
          </div>

          {showMobileFilters && (
            <div className="mt-2 p-4 bg-white rounded-xl border border-gray-200 space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Search Employee</label>
                <div className="relative">
                  <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                  <input
                    type="text"
                    placeholder="Search ID or Name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                  />
                </div>
              </div>

              <div className="relative" ref={departmentFilterRef}>
                <label className="block text-xs font-medium text-gray-600 mb-1">Department</label>
                <button
                  onClick={() => {
                    setShowDepartmentFilter(!showDepartmentFilter);
                    setShowDesignationFilter(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg border transition-all bg-white ${
                    filterDepartment
                      ? "border-blue-500 text-blue-700 ring-2 ring-blue-500/10 bg-blue-50"
                      : "border-gray-300 text-gray-700"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <FaBuilding className="text-gray-400" />
                    {filterDepartment || "All Departments"}
                  </span>
                  <span className="text-gray-400">▾</span>
                </button>
                {showDepartmentFilter && (
                  <div className="absolute left-0 right-0 z-50 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                    <div
                      onClick={() => {
                        setFilterDepartment("");
                        setShowDepartmentFilter(false);
                      }}
                      className="px-3 py-2.5 text-sm font-medium text-gray-500 border-b border-gray-100 cursor-pointer hover:bg-blue-50"
                    >
                      All Departments
                    </div>
                    {uniqueDepartments.map((dept) => (
                      <div
                        key={dept}
                        onClick={() => {
                          setFilterDepartment(dept);
                          setShowDepartmentFilter(false);
                        }}
                        className={`px-3 py-2.5 text-sm cursor-pointer hover:bg-blue-50 ${
                          filterDepartment === dept ? "bg-blue-50 text-blue-700 font-semibold" : "text-gray-700"
                        }`}
                      >
                        {dept}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="relative" ref={designationFilterRef}>
                <label className="block text-xs font-medium text-gray-600 mb-1">Designation</label>
                <button
                  onClick={() => {
                    setShowDesignationFilter(!showDesignationFilter);
                    setShowDepartmentFilter(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg border transition-all bg-white ${
                    filterDesignation
                      ? "border-blue-500 text-blue-700 ring-2 ring-blue-500/10 bg-blue-50"
                      : "border-gray-300 text-gray-700"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <FaUserTag className="text-gray-400" />
                    {filterDesignation || "All Designations"}
                  </span>
                  <span className="text-gray-400">▾</span>
                </button>
                {showDesignationFilter && (
                  <div className="absolute left-0 right-0 z-50 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                    <div
                      onClick={() => {
                        setFilterDesignation("");
                        setShowDesignationFilter(false);
                      }}
                      className="px-3 py-2.5 text-sm font-medium text-gray-500 border-b border-gray-100 cursor-pointer hover:bg-blue-50"
                    >
                      All Designations
                    </div>
                    {uniqueDesignations.map((des) => (
                      <div
                        key={des}
                        onClick={() => {
                          setFilterDesignation(des);
                          setShowDesignationFilter(false);
                        }}
                        className={`px-3 py-2.5 text-sm cursor-pointer hover:bg-blue-50 ${
                          filterDesignation === des ? "bg-blue-50 text-blue-700 font-semibold" : "text-gray-700"
                        }`}
                      >
                        {des}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Month</label>
                <input
                  type="month"
                  value={selectedMonth}
                  onChange={handleMonthChange}
                  onClick={(e) => e.target.showPicker && e.target.showPicker()}
                  className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white font-semibold"
                />
              </div>

              <div className="pt-3 border-t border-gray-200 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleDateRangeFilter}
                    className="flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all shadow-sm"
                  >
                    <FaSearch className="w-4 h-4" />
                    Apply
                  </button>
                  <button
                    onClick={handleFixWrongData}
                    className="flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-all shadow-sm"
                  >
                    🔧 Fix
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      const employeesWithMissing = filteredSummary.filter(
                        emp => (emp.presentDays || 0) === 0 && (emp.halfDays || 0) === 0
                      );
                      if (employeesWithMissing.length === 0) {
                        showSaveStatus("✅ All employees have complete attendance for this month!", "success");
                        return;
                      }
                      setBulkUpdateEmployees(employeesWithMissing.map(emp => ({
                        employeeId: emp.employeeId,
                        name: emp.name,
                        department: emp.department,
                        designation: emp.designation,
                        totalWorkingDays: 0,
                        attendedDays: emp.presentDays || 0,
                        missingDays: 0,
                        attendancePercentage: 0,
                      })));
                      setSelectedEmployeesForBulkUpdate([]);
                      setShowBulkUpdateModal(true);
                    }}
                    className="flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-all shadow-sm"
                  >
                    <FiPlus className="w-4 h-4" />
                    Bulk Update
                  </button>
                  <button
                    onClick={() => {
                      setBackupFilterEmployee(false);
                      fetchBackupList(null);
                      setShowBackupModal(true);
                    }}
                    className="flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded-lg transition-all shadow-sm"
                  >
                    <FiRotateCcw className="w-4 h-4" />
                    Backups
                  </button>
                  <button
                    onClick={downloadCombinedExcel}
                    className="flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 transition-all shadow-sm"
                  >
                    <FiDownload className="w-4 h-4" />
                    Export
                  </button>
                </div>
                {(searchTerm || filterDepartment || filterDesignation || fromDate || toDate || selectedMonth !== new Date().toISOString().slice(0, 7)) && (
                  <button
                    onClick={clearFilters}
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all"
                  >
                    <FiTrash2 className="w-4 h-4" />
                    Clear
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 md:gap-4 mb-6">
          <div className="emp-dash__stat">
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label text-[10px] sm:text-xs">Total Employees</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--rate">
                <FiUsers className="text-sm sm:text-base" />
              </div>
            </div>
            <div className="emp-dash__stat-value text-lg sm:text-xl lg:text-2xl">{filteredSummary.length}</div>
            <div className="emp-dash__stat-meta text-[10px] sm:text-xs">active in view</div>
          </div>

          <div className="emp-dash__stat">
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label text-[10px] sm:text-xs">Avg Work Days</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--present">
                <FiTrendingUp className="text-sm sm:text-base" />
              </div>
            </div>
            <div className="emp-dash__stat-value text-lg sm:text-xl lg:text-2xl">{averageWorkingDays}</div>
            <div className="emp-dash__stat-meta text-[10px] sm:text-xs">days per employee</div>
          </div>

          <div className="emp-dash__stat">
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label text-[10px] sm:text-xs">Total Onsite</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--rate">
                <FiMapPin className="text-sm sm:text-base" />
              </div>
            </div>
            <div className="emp-dash__stat-value text-lg sm:text-xl lg:text-2xl">{totalOnsiteDays}</div>
            <div className="emp-dash__stat-meta text-[10px] sm:text-xs">office check-ins</div>
          </div>

          <div className="emp-dash__stat">
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label text-[10px] sm:text-xs">Total Late Days</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--late">
                <FiUserCheck className="text-sm sm:text-base" />
              </div>
            </div>
            <div className="emp-dash__stat-value text-lg sm:text-xl lg:text-2xl text-amber-600">{totalLateDays}</div>
            <div className="emp-dash__stat-meta text-[10px] sm:text-xs">grace exceeded</div>
          </div>

          <div className="emp-dash__stat col-span-2 lg:col-span-1">
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label text-[10px] sm:text-xs">Total Overtime</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--present">
                <FiCoffee className="text-sm sm:text-base" />
              </div>
            </div>
            <div className="emp-dash__stat-value text-lg sm:text-xl lg:text-2xl text-indigo-600 font-bold truncate">
              {formatDecimalHours(totalOvertime)}
            </div>
            <div className="emp-dash__stat-meta text-[10px] sm:text-xs">accumulated</div>
          </div>
        </div>

        {/* Table Card */}
        <div className="emp-dash__card">
          {employeeSummary.length === 0 ? (
            <div className="emp-dash__card-body py-12 text-center text-gray-500">
              <div className="mb-3 text-4xl text-gray-300">📭</div>
              <p className="mb-1 text-sm font-semibold text-gray-800">No summary records found</p>
              <p className="text-xs text-gray-500 mb-5 max-w-xs mx-auto">There are no records matching the selected search query or filters.</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="emp-dash__table">
                  <thead>
                    <tr>
                      <th>Emp ID</th>
                      <th>Employee Name</th>
                      <th style={{ textAlign: "center" }} className="hidden sm:table-cell">Department</th>
                      <th style={{ textAlign: "center" }} className="hidden md:table-cell">Designation</th>
                      <th style={{ textAlign: "center" }}>Month</th>
                      <th style={{ textAlign: "center" }}>Present</th>
                      <th style={{ textAlign: "center" }}>Late</th>
                      <th style={{ textAlign: "center" }} className="hidden sm:table-cell">Onsite</th>
                      <th style={{ textAlign: "center" }} className="hidden sm:table-cell">Remote</th>
                      <th style={{ textAlign: "center" }} className="hidden lg:table-cell">Half Day</th>
                      <th style={{ textAlign: "center" }} className="hidden lg:table-cell">Full Day</th>
                      <th style={{ textAlign: "center" }}>OT</th>
                      <th style={{ textAlign: "center" }}>Work Days</th>
                      <th style={{ textAlign: "center" }}>Status</th>
                      <th style={{ textAlign: "right" }}>Download</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentItems.map((emp) => {
                      const workingDays = emp.workingDays || 0;
                      const lateDays = emp.lateDays || 0;
                      const onsiteDays = emp.onsiteDays || 0;
                      const remoteDays = emp.remoteDays || 0;
                      const totalOT = emp.overTimeHours || 0;
                      const livePresentDays = emp.presentDays || 0;
                      const liveHalfDays = emp.halfDays || 0;
                      const department = emp.department || '-';
                      const designation = emp.designation || '-';

                      const status = {
                        color: emp.latestStatusColor || 'text-gray-500 bg-gray-50 border-gray-200',
                        icon: emp.latestStatusIcon || '⚪',
                        shortMessage: emp.latestStatusMessage || 'No Data',
                      };

                      return (
                        <tr
                          key={emp.employeeId}
                          onClick={() => handleViewDetails(emp.employeeId)}
                          className="transition-colors hover:bg-slate-50/50 cursor-pointer"
                        >
                          <td className="font-semibold text-slate-800 text-[11px]">
                            {emp.employeeId}
                          </td>
                          <td>
                            <div className="flex items-center justify-start gap-2">
                              <div className="flex items-center justify-center w-7 h-7 text-[10px] font-bold bg-gradient-to-br from-indigo-500 to-blue-600 text-white rounded-full shadow-inner">
                                {emp.name ? emp.name.charAt(0).toUpperCase() : "?"}
                              </div>
                              <span className="font-semibold text-slate-800 text-xs whitespace-nowrap">
                                {emp.name}
                              </span>
                            </div>
                          </td>
                          <td className="text-center text-slate-600 text-[11px] font-medium whitespace-nowrap hidden sm:table-cell">
                            {department}
                          </td>
                          <td className="text-center text-slate-600 text-[11px] font-medium whitespace-nowrap hidden md:table-cell">
                            {designation}
                          </td>
                          <td className="text-center text-slate-600 text-[11px] font-bold whitespace-nowrap">
                            {emp.month}
                          </td>
                          <td className="text-center whitespace-nowrap">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
                              {livePresentDays}
                            </span>
                          </td>
                          <td className="text-center whitespace-nowrap">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-100">
                              {lateDays}
                            </span>
                          </td>
                          <td className="text-center whitespace-nowrap hidden sm:table-cell">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-100">
                              {onsiteDays}
                            </span>
                          </td>
                          <td className="text-center whitespace-nowrap hidden sm:table-cell">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-50 text-teal-700 border border-teal-100">
                              {remoteDays}
                            </span>
                          </td>
                          <td className="text-center whitespace-nowrap hidden lg:table-cell">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-yellow-50 text-yellow-700 border border-yellow-100">
                              {liveHalfDays}
                            </span>
                          </td>
                          <td className="text-center whitespace-nowrap hidden lg:table-cell">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
                              {emp.fullDays !== undefined ? emp.fullDays : livePresentDays}
                            </span>
                          </td>
                          <td className="text-center whitespace-nowrap">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
                              {formatOTHours(totalOT)}
                            </span>
                          </td>
                          <td className="text-center whitespace-nowrap">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-100">
                              {workingDays.toFixed(1)}
                            </span>
                          </td>
                          <td className="text-center whitespace-nowrap">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${status.color}`}>
                              {status.icon} {status.shortMessage}
                            </span>
                          </td>
                          <td className="text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                downloadSingleEmployeeExcel(emp.employeeId);
                              }}
                              className="px-2 py-1 text-xs font-semibold text-blue-600 bg-blue-50 border border-blue-100 hover:bg-blue-100 rounded-lg transition-all shadow-sm"
                              title={`Download ${emp.name}'s report`}
                            >
                              ⬇ Excel
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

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
                    Showing <strong className="text-gray-800">{indexOfFirstItem + 1} - {Math.min(indexOfLastItem, filteredSummary.length)}</strong> of{" "}
                    <strong className="text-gray-800">{filteredSummary.length}</strong> employees
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handlePrevPage}
                    disabled={currentPage === 1}
                    className={`px-2.5 py-1 text-xs font-semibold border rounded-lg transition-all ${
                      currentPage === 1
                        ? "text-gray-400 bg-gray-100 border-gray-200 cursor-not-allowed"
                        : "text-gray-700 bg-white hover:bg-gray-55 border-gray-300 shadow-sm"
                    }`}
                  >
                    Prev
                  </button>

                  {getPageNumbers().map((page) => (
                    <button
                      key={page}
                      onClick={() => handlePageClick(page)}
                      className={`px-3 py-1 text-xs font-semibold border rounded-lg transition-all min-w-[32px] ${
                        currentPage === page
                          ? "text-white bg-blue-600 border-blue-600 shadow-sm"
                          : "text-gray-700 bg-white hover:bg-gray-55 border-gray-300"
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

      {/* Zero Attendance Modal */}
      {showZeroAttendanceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white shadow-2xl rounded-2xl w-full max-w-5xl flex flex-col max-h-[90vh]">
            <div className="flex flex-wrap items-center justify-between p-4 border-b gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <span className="text-red-500 text-xl">🚨</span>
                  Zero Attendance Employees - {selectedMonth}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {zeroAttendanceEmployeesList.length} employee(s) with no attendance this month
                </p>
              </div>
              <button
                onClick={() => {
                  setShowZeroAttendanceModal(false);
                  setSelectedZeroAttendanceEmployees([]);
                }}
                className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition"
              >
                <FaTimes className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50">
              <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-slate-200">
                <div className="overflow-x-auto">
                  <table className="emp-dash__table">
                    <thead>
                      <tr>
                        <th style={{ width: '40px' }}>
                          <input
                            type="checkbox"
                            checked={selectedZeroAttendanceEmployees.length === zeroAttendanceEmployeesList.length && zeroAttendanceEmployeesList.length > 0}
                            onChange={() => {
                              const allIds = zeroAttendanceEmployeesList.map(emp => emp.employeeId);
                              setSelectedZeroAttendanceEmployees(prev => {
                                if (prev.length === allIds.length) {
                                  return [];
                                } else {
                                  return allIds;
                                }
                              });
                            }}
                            className="w-4 h-4 cursor-pointer"
                          />
                        </th>
                        <th>Employee ID</th>
                        <th>Name</th>
                        <th style={{ textAlign: "center" }}>Department</th>
                        <th style={{ textAlign: "center" }}>Designation</th>
                      </tr>
                    </thead>
                    <tbody>
                      {zeroAttendanceEmployeesList.map((emp) => (
                        <tr key={emp.employeeId} className="transition-colors hover:bg-slate-50/50">
                          <td>
                            <input
                              type="checkbox"
                              checked={selectedZeroAttendanceEmployees.includes(emp.employeeId)}
                              onChange={() => {
                                setSelectedZeroAttendanceEmployees(prev => {
                                  if (prev.includes(emp.employeeId)) {
                                    return prev.filter(id => id !== emp.employeeId);
                                  } else {
                                    return [...prev, emp.employeeId];
                                  }
                                });
                              }}
                              className="w-4 h-4 cursor-pointer"
                            />
                          </td>
                          <td className="font-semibold text-slate-800 text-[11px]">
                            {emp.employeeId}
                          </td>
                          <td>
                            <div className="flex items-center justify-start gap-2">
                              <div className="flex items-center justify-center w-7 h-7 text-[10px] font-bold bg-gradient-to-br from-indigo-500 to-blue-600 text-white rounded-full shadow-inner">
                                {emp.name ? emp.name.charAt(0).toUpperCase() : "?"}
                              </div>
                              <span className="font-semibold text-slate-800 text-xs whitespace-nowrap">
                                {emp.name}
                              </span>
                            </div>
                          </td>
                          <td className="text-center text-slate-600 text-[11px] font-medium whitespace-nowrap">
                            {emp.department}
                          </td>
                          <td className="text-center text-slate-600 text-[11px] font-medium whitespace-nowrap">
                            {emp.designation}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between p-4 border-t gap-3 bg-slate-50/50">
              <div className="text-xs text-slate-600">
                <strong>{selectedZeroAttendanceEmployees.length}</strong> employee(s) selected
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setShowZeroAttendanceModal(false);
                    setSelectedZeroAttendanceEmployees([]);
                  }}
                  className="px-4 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    const selectedEmployees = zeroAttendanceEmployeesList.filter(emp => 
                      selectedZeroAttendanceEmployees.includes(emp.employeeId)
                    );
                    handleBulkAddAttendanceForZeroAttendanceEmployees(selectedEmployees);
                  }}
                  disabled={selectedZeroAttendanceEmployees.length === 0}
                  className={`px-4 py-2 text-xs font-semibold text-white rounded-lg transition ${
                    selectedZeroAttendanceEmployees.length === 0
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-red-600 hover:bg-red-700 shadow-sm'
                  }`}
                >
                  Add Attendance ({selectedZeroAttendanceEmployees.length})
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Update Modal */}
      {showBulkUpdateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white shadow-2xl rounded-2xl w-full max-w-5xl flex flex-col max-h-[90vh]">
            <div className="flex flex-wrap items-center justify-between p-4 border-b gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-800">
                  Bulk Update Attendance - {selectedMonth}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Select employees to add missing attendance for all working days
                </p>
              </div>
              <button
                onClick={() => {
                  setShowBulkUpdateModal(false);
                  setSelectedEmployeesForBulkUpdate([]);
                }}
                className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition"
              >
                <FaTimes className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50">
              <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-slate-200">
                <div className="overflow-x-auto">
                  <table className="emp-dash__table">
                    <thead>
                      <tr>
                        <th style={{ width: '40px' }}>
                          <input
                            type="checkbox"
                            checked={selectedEmployeesForBulkUpdate.length === bulkUpdateEmployees.length && bulkUpdateEmployees.length > 0}
                            onChange={() => {
                              const allIds = bulkUpdateEmployees.map(emp => emp.employeeId);
                              setSelectedEmployeesForBulkUpdate(prev => {
                                if (prev.length === allIds.length) {
                                  return [];
                                } else {
                                  return allIds;
                                }
                              });
                            }}
                            className="w-4 h-4 cursor-pointer"
                          />
                        </th>
                        <th>Employee ID</th>
                        <th>Name</th>
                        <th style={{ textAlign: "center" }}>Department</th>
                        <th style={{ textAlign: "center" }}>Designation</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bulkUpdateEmployees.map((emp) => (
                        <tr key={emp.employeeId} className="transition-colors hover:bg-slate-50/50">
                          <td>
                            <input
                              type="checkbox"
                              checked={selectedEmployeesForBulkUpdate.includes(emp.employeeId)}
                              onChange={() => {
                                setSelectedEmployeesForBulkUpdate(prev => {
                                  if (prev.includes(emp.employeeId)) {
                                    return prev.filter(id => id !== emp.employeeId);
                                  } else {
                                    return [...prev, emp.employeeId];
                                  }
                                });
                              }}
                              className="w-4 h-4 cursor-pointer"
                            />
                          </td>
                          <td className="font-semibold text-slate-800 text-[11px]">
                            {emp.employeeId}
                          </td>
                          <td>
                            <div className="flex items-center justify-start gap-2">
                              <div className="flex items-center justify-center w-7 h-7 text-[10px] font-bold bg-gradient-to-br from-indigo-500 to-blue-600 text-white rounded-full shadow-inner">
                                {emp.name ? emp.name.charAt(0).toUpperCase() : "?"}
                              </div>
                              <span className="font-semibold text-slate-800 text-xs whitespace-nowrap">
                                {emp.name}
                              </span>
                            </div>
                          </td>
                          <td className="text-center text-slate-600 text-[11px] font-medium whitespace-nowrap">
                            {emp.department}
                          </td>
                          <td className="text-center text-slate-600 text-[11px] font-medium whitespace-nowrap">
                            {emp.designation}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between p-4 border-t gap-3 bg-slate-50/50">
              <div className="text-xs text-slate-600">
                <strong>{selectedEmployeesForBulkUpdate.length}</strong> employee(s) selected
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setShowBulkUpdateModal(false);
                    setSelectedEmployeesForBulkUpdate([]);
                  }}
                  className="px-4 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    const selectedEmployees = bulkUpdateEmployees.filter(emp => 
                      selectedEmployeesForBulkUpdate.includes(emp.employeeId)
                    );
                    handleBulkAddAttendanceForZeroAttendanceEmployees(selectedEmployees);
                  }}
                  disabled={selectedEmployeesForBulkUpdate.length === 0}
                  className={`px-4 py-2 text-xs font-semibold text-white rounded-lg transition ${
                    selectedEmployeesForBulkUpdate.length === 0
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-indigo-600 hover:bg-indigo-700 shadow-sm'
                  }`}
                >
                  Update Selected ({selectedEmployeesForBulkUpdate.length})
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 📦 Bulk Update Backups & Revert Modal */}
      {showBackupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white shadow-2xl rounded-2xl w-full max-w-4xl flex flex-col max-h-[90vh] overflow-hidden border border-slate-200">
            {/* Modal Header */}
            <div className="flex flex-wrap items-center justify-between p-4 sm:p-5 border-b bg-gradient-to-r from-amber-50 to-orange-50 gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shadow-xs">
                  <FiRotateCcw className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-800 flex items-center gap-2">
                    Bulk Update Backups & Revert
                    <span className="text-xs px-2 py-0.5 rounded-full bg-amber-200 text-amber-800 font-semibold">
                      Auto-Saved in DB
                    </span>
                  </h3>
                  <p className="text-xs text-slate-600">
                    Previous states are backed up before bulk updates (single punch, multi-punch & week-offs protected).
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowBackupModal(false)}
                className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-200/60 rounded-lg transition"
              >
                <FaTimes className="w-5 h-5" />
              </button>
            </div>

            {/* Filter and Info Bar */}
            <div className="p-3 sm:px-5 bg-slate-50 border-b flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-slate-600">Employee:</span>
                <button
                  type="button"
                  onClick={() => {
                    setBackupFilterEmployee(false);
                    fetchBackupList(null, backupFilterMonth ? selectedMonth : null);
                  }}
                  className={`px-2.5 py-1 rounded-md font-medium transition ${
                    !backupFilterEmployee
                      ? "bg-amber-600 text-white shadow-xs"
                      : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-100"
                  }`}
                >
                  All Employees
                </button>
                {selectedEmployee && (
                  <button
                    type="button"
                    onClick={() => {
                      setBackupFilterEmployee(true);
                      fetchBackupList(selectedEmployee, backupFilterMonth ? selectedMonth : null);
                    }}
                    className={`px-2.5 py-1 rounded-md font-medium transition ${
                      backupFilterEmployee
                        ? "bg-amber-600 text-white shadow-xs"
                        : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-100"
                    }`}
                  >
                    Only Employee ({selectedEmployee})
                  </button>
                )}

                <span className="text-slate-300 mx-1">|</span>

                <span className="font-semibold text-slate-600">Month:</span>
                <button
                  type="button"
                  onClick={() => {
                    setBackupFilterMonth(true);
                    fetchBackupList(backupFilterEmployee && selectedEmployee ? selectedEmployee : null, selectedMonth);
                  }}
                  className={`px-2.5 py-1 rounded-md font-medium transition ${
                    backupFilterMonth
                      ? "bg-amber-600 text-white shadow-xs"
                      : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-100"
                  }`}
                >
                  {selectedMonth}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBackupFilterMonth(false);
                    fetchBackupList(backupFilterEmployee && selectedEmployee ? selectedEmployee : null, null);
                  }}
                  className={`px-2.5 py-1 rounded-md font-medium transition ${
                    !backupFilterMonth
                      ? "bg-amber-600 text-white shadow-xs"
                      : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-100"
                  }`}
                >
                  All Months
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fetchBackupList(backupFilterEmployee && selectedEmployee ? selectedEmployee : null, backupFilterMonth ? selectedMonth : null)}
                  className="px-2.5 py-1 text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-100 transition shadow-xs flex items-center gap-1"
                >
                  <FiRotateCcw className={`w-3 h-3 ${loadingBackups ? "animate-spin" : ""}`} />
                  Refresh
                </button>
              </div>
            </div>

            {/* Modal Body / List */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-slate-50/50 space-y-3">
              {loadingBackups ? (
                <div className="py-12 text-center text-slate-500">
                  <div className="w-8 h-8 border-2 border-amber-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-sm">Loading backup records...</p>
                </div>
              ) : backupList.length === 0 ? (
                <div className="py-12 text-center bg-white rounded-xl border border-dashed border-slate-300 p-8">
                  <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-3">
                    <FiRotateCcw className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-800">No Bulk Update Backups Found</h4>
                  <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                    When you perform bulk operations (applying shifts, converting single punches, or filling missing days), a database snapshot will appear here automatically so you can restore anytime.
                  </p>
                </div>
              ) : (
                backupList.map((b) => {
                  const createdDate = new Date(b.createdAt);
                  const isRestoring = restoringBatchId === b.batchId;
                  const isRestored = b.restored;

                  const actionLabels = {
                    apply_shift_timings: "⚡ Apply Shift Timings",
                    half_days_to_fullday: "⚡ Half Day to Full Day",
                    single_punch_to_fullday: "⚡ Single Punch to Full Day",
                    apply_custom_timings: "Custom Timings Bulk",
                    modal_1click_bulk_save: "1-Click Modal Bulk Save",
                    add_missing_punches: "Add Missing Punches",
                    bulk_add_missing_attendance: "Bulk Add (Zero Attendance)",
                    bulk_update: "Bulk Update",
                    manual_bulk_save: "Manual Bulk Save",
                    single_row_update: "Single Row Update",
                    single_row_create: "Single Row Save"
                  };
                  const label = actionLabels[b.actionType] || b.actionType || "Bulk Update";

                  return (
                    <div
                      key={b.batchId || b._id}
                      className={`p-4 rounded-xl border bg-white shadow-xs transition hover:shadow-md ${
                        isRestored ? "border-slate-300 bg-slate-50/70 opacity-80" : "border-slate-200"
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-sm text-slate-800">
                              {b.employeeName ? `${b.employeeName} (${b.employeeId})` : `Employee ${b.employeeId}`}
                            </span>
                            <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                              {label}
                            </span>
                            {isRestored ? (
                              <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-200 text-slate-700">
                                ↩️ Restored on {new Date(b.restoredAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-100 text-emerald-800">
                                ● Active
                              </span>
                            )}
                          </div>

                          <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-3">
                            <span>
                              🕒 Updated: {createdDate.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                            </span>
                            <span>•</span>
                            <span>📅 Month: <strong>{b.month}</strong></span>
                            <span>•</span>
                            <span className="font-mono text-slate-400">ID: {b.batchId}</span>
                          </div>
                        </div>

                        {/* Restore & Delete Actions */}
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleRestoreBackup(b.batchId)}
                            disabled={isRestoring}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow-xs ${
                              isRestoring
                                ? "bg-amber-100 text-amber-700 cursor-wait"
                                : "bg-amber-600 hover:bg-amber-700 text-white"
                            }`}
                            title="Revert attendance records back to the snapshot saved prior to this bulk update"
                          >
                            <FiRotateCcw className={`w-3.5 h-3.5 ${isRestoring ? "animate-spin" : ""}`} />
                            {isRestoring ? "Restoring..." : isRestored ? "Restore Again" : "Restore Backup"}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteBackup(b.batchId)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                            title="Delete this backup snapshot"
                          >
                            <FiTrash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Counts breakdown badges */}
                      <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs">
                        <span className="text-slate-500 text-[11px]">Snapshot Breakdown:</span>
                        
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium" title="Total attendance documents affected">
                          Total: <strong>{b.totalRecords}</strong>
                        </span>

                        {b.breakdown?.singlePunch > 0 && (
                          <span className="px-2 py-0.5 rounded-md bg-purple-100 text-purple-800 text-[11px] font-semibold" title="Single punch records backed up (restores checkOutTime: null)">
                            ⚡ Single Punches: <strong>{b.breakdown.singlePunch}</strong>
                          </span>
                        )}

                        {b.breakdown?.multiPunch > 0 && (
                          <span className="px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 text-[11px] font-semibold" title="Multi-punch records preserved">
                            🔁 Multi-Punches: <strong>{b.breakdown.multiPunch}</strong>
                          </span>
                        )}

                        {b.breakdown?.regular > 0 && (
                          <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[11px] font-semibold" title="Regular day punches">
                            ✓ Regular Punches: <strong>{b.breakdown.regular}</strong>
                          </span>
                        )}

                        {b.breakdown?.absentCreated > 0 && (
                          <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[11px] font-semibold" title="Records that were auto-created for absent days (will be removed on restore)">
                            ➕ Auto-Created: <strong>{b.breakdown.absentCreated}</strong>
                          </span>
                        )}

                        {b.skippedWeekoffs > 0 && (
                          <span className="px-2 py-0.5 rounded-md bg-teal-100 text-teal-800 text-[11px] font-semibold" title="Week-offs protected by WeekOff policy">
                            🛡️ Protected Week-Offs: <strong>{b.skippedWeekoffs}</strong>
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-3 sm:p-4 bg-slate-100 border-t flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Total Backups: <strong>{backupList.length}</strong>
              </span>
              <button
                type="button"
                onClick={() => setShowBackupModal(false)}
                className="px-4 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition shadow-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Performers Modal */}
      {showTopPerformersModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white shadow-2xl rounded-2xl w-full max-w-5xl flex flex-col max-h-[90vh]">
            <div className="flex flex-wrap items-center justify-between p-4 border-b gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <FaStar className="text-yellow-500 text-xl" />
                  Top Performers - {formatMonthLabel(selectedMonth)}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {topPerformers.length} employees with highest performance
                </p>
              </div>
              <button
                onClick={() => setShowTopPerformersModal(false)}
                className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition"
              >
                <FaTimes className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50">
              {topPerformers.length > 0 ? (
                <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-slate-200">
                  <div className="overflow-x-auto">
                    <table className="emp-dash__table">
                      <thead>
                        <tr>
                          <th style={{ textAlign: "center" }}>Rank</th>
                          <th>Employee</th>
                          <th style={{ textAlign: "center" }}>Department</th>
                          <th style={{ textAlign: "center" }}>Present Days</th>
                          <th style={{ textAlign: "center" }}>Working Days</th>
                          <th style={{ textAlign: "center" }}>Late Coming</th>
                          <th style={{ textAlign: "center" }}>OT Hours</th>
                          <th style={{ textAlign: "center" }}>Performance</th>
                        </tr>
                      </thead>
                      <tbody>
                        {topPerformers.map((perf, index) => {
                          const presentDays = perf.presentDays || perf.attendedDays || 0;
                          const workingDays = perf.expectedWorkingDays || perf.totalWorkingDays || 0;
                          const lateComing = perf.lateComingDays || perf.lateDays || 0;
                          const otHours = perf.actualWorkingHours || perf.overtimeHours || 0;
                          const performance = perf.performancePercentage || perf.rate || 0;
                          const name = perf.name || perf.employeeName || 'Unknown';
                          const dept = perf.department || '-';
                          
                          return (
                            <tr 
                              key={perf.employeeId || index}
                              className="transition-colors hover:bg-slate-50/50 cursor-pointer"
                              onClick={() => handleShowPerformerDetails(perf)}
                            >
                              <td className="text-center">
                                <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                                  index === 0 ? 'bg-yellow-100 text-yellow-700' :
                                  index === 1 ? 'bg-gray-100 text-gray-700' :
                                  index === 2 ? 'bg-orange-100 text-orange-700' :
                                  'bg-blue-50 text-blue-700'
                                }`}>
                                  {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                                </span>
                              </td>
                              <td>
                                <div className="flex items-center justify-start gap-2">
                                  <div className="flex items-center justify-center w-7 h-7 text-[10px] font-bold bg-gradient-to-br from-yellow-400 to-amber-500 text-white rounded-full shadow-inner">
                                    {name ? name.charAt(0).toUpperCase() : "?"}
                                  </div>
                                  <span className="font-semibold text-slate-800 text-xs whitespace-nowrap">
                                    {name}
                                  </span>
                                </div>
                              </td>
                              <td className="text-center text-slate-600 text-[11px] font-medium whitespace-nowrap">
                                {dept}
                              </td>
                              <td className="text-center font-semibold text-emerald-600 text-xs">
                                {presentDays}
                              </td>
                              <td className="text-center font-semibold text-slate-700 text-xs">
                                {workingDays}
                              </td>
                              <td className="text-center">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  lateComing === 0 
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                    : 'bg-amber-50 text-amber-700 border border-amber-100'
                                }`}>
                                  {lateComing} days
                                </span>
                              </td>
                              <td className="text-center font-semibold text-indigo-600 text-xs">
                                {formatOTHours(otHours)}
                              </td>
                              <td className="text-center">
                                <div className="flex items-center gap-2 justify-center">
                                  <div className="w-16 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                    <div 
                                      className="h-full rounded-full bg-gradient-to-r from-yellow-400 to-amber-500"
                                      style={{ width: `${Math.min(performance, 100)}%` }}
                                    />
                                  </div>
                                  <span className="font-bold text-slate-800 text-xs">
                                    {performance}%
                                  </span>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <p className="text-sm font-medium">No performer data available for {formatMonthLabel(selectedMonth)}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* All Performers Modal */}
      {showAllPerformersModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white shadow-2xl rounded-2xl w-full max-w-5xl flex flex-col max-h-[90vh]">
            <div className="flex flex-wrap items-center justify-between p-4 border-b gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <FaTrophy className="text-blue-500 text-xl" />
                  All Performers - {formatMonthLabel(selectedMonth)}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {allPerformers.length} employees with their performance metrics
                </p>
              </div>
              <button
                onClick={() => setShowAllPerformersModal(false)}
                className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition"
              >
                <FaTimes className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50">
              {allPerformers.length > 0 ? (
                <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-slate-200">
                  <div className="overflow-x-auto">
                    <table className="emp-dash__table">
                      <thead>
                        <tr>
                          <th style={{ textAlign: "center" }}>Rank</th>
                          <th>Employee</th>
                          <th style={{ textAlign: "center" }}>Department</th>
                          <th style={{ textAlign: "center" }}>Present Days</th>
                          <th style={{ textAlign: "center" }}>Working Days</th>
                          <th style={{ textAlign: "center" }}>Late Coming</th>
                          <th style={{ textAlign: "center" }}>OT Hours</th>
                          <th style={{ textAlign: "center" }}>Performance</th>
                        </tr>
                      </thead>
                      <tbody>
                        {allPerformers.map((perf, index) => {
                          const presentDays = perf.presentDays || perf.attendedDays || 0;
                          const workingDays = perf.expectedWorkingDays || perf.totalWorkingDays || 0;
                          const lateComing = perf.lateComingDays || perf.lateDays || 0;
                          const otHours = perf.actualWorkingHours || perf.overtimeHours || 0;
                          const performance = perf.performancePercentage || perf.rate || 0;
                          const name = perf.name || perf.employeeName || 'Unknown';
                          const dept = perf.department || '-';
                          
                          return (
                            <tr 
                              key={perf.employeeId || index}
                              className="transition-colors hover:bg-slate-50/50 cursor-pointer"
                              onClick={() => handleShowPerformerDetails(perf)}
                            >
                              <td className="text-center">
                                <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                                  index === 0 ? 'bg-yellow-100 text-yellow-700' :
                                  index === 1 ? 'bg-gray-100 text-gray-700' :
                                  index === 2 ? 'bg-orange-100 text-orange-700' :
                                  'bg-blue-50 text-blue-700'
                                }`}>
                                  {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                                </span>
                              </td>
                              <td>
                                <div className="flex items-center justify-start gap-2">
                                  <div className="flex items-center justify-center w-7 h-7 text-[10px] font-bold bg-gradient-to-br from-blue-400 to-indigo-500 text-white rounded-full shadow-inner">
                                    {name ? name.charAt(0).toUpperCase() : "?"}
                                  </div>
                                  <span className="font-semibold text-slate-800 text-xs whitespace-nowrap">
                                    {name}
                                  </span>
                                </div>
                              </td>
                              <td className="text-center text-slate-600 text-[11px] font-medium whitespace-nowrap">
                                {dept}
                              </td>
                              <td className="text-center font-semibold text-emerald-600 text-xs">
                                {presentDays}
                              </td>
                              <td className="text-center font-semibold text-slate-700 text-xs">
                                {workingDays}
                              </td>
                              <td className="text-center">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  lateComing === 0 
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                    : 'bg-amber-50 text-amber-700 border border-amber-100'
                                }`}>
                                  {lateComing} days
                                </span>
                              </td>
                              <td className="text-center font-semibold text-indigo-600 text-xs">
                                {formatOTHours(otHours)}
                              </td>
                              <td className="text-center">
                                <div className="flex items-center gap-2 justify-center">
                                  <div className="w-16 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                    <div 
                                      className="h-full rounded-full bg-gradient-to-r from-blue-400 to-indigo-500"
                                      style={{ width: `${Math.min(performance, 100)}%` }}
                                    />
                                  </div>
                                  <span className="font-bold text-slate-800 text-xs">
                                    {performance}%
                                  </span>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <p className="text-sm font-medium">No performer data available for {formatMonthLabel(selectedMonth)}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Performer Detail Modal */}
      {showPerformerDetailModal && performerDetails && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-2 sm:p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white shadow-2xl rounded-2xl w-full max-w-2xl flex flex-col max-h-[80vh]">
            <div className="flex flex-wrap items-center justify-between p-4 border-b gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <FaStar className="text-yellow-500 text-xl" />
                  Performer Details
                </h3>
                <p className="text-[11px] text-slate-500">
                  {performerDetails.name || performerDetails.employeeName || 'Employee'} - Performance Metrics
                </p>
              </div>
              <button
                onClick={() => {
                  setShowPerformerDetailModal(false);
                  setSelectedPerformer(null);
                  setPerformerDetails(null);
                }}
                className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition"
              >
                <FaTimes className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                  <p className="text-xs text-slate-500">Employee ID</p>
                  <p className="text-sm font-bold text-slate-800">
                    {performerDetails.employeeCode || performerDetails.employeeId || 'N/A'}
                  </p>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                  <p className="text-xs text-slate-500">Name</p>
                  <p className="text-sm font-bold text-slate-800">
                    {performerDetails.name || performerDetails.employeeName || 'Unknown'}
                  </p>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                  <p className="text-xs text-slate-500">Department</p>
                  <p className="text-sm font-bold text-slate-800">
                    {performerDetails.department || 'N/A'}
                  </p>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                  <p className="text-xs text-slate-500">Present Days</p>
                  <p className="text-lg font-bold text-emerald-600">
                    {performerDetails.presentDays || performerDetails.attendedDays || 0}
                  </p>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                  <p className="text-xs text-slate-500">Expected Working Days</p>
                  <p className="text-lg font-bold text-slate-800">
                    {performerDetails.expectedWorkingDays || performerDetails.totalWorkingDays || 0}
                  </p>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                  <p className="text-xs text-slate-500">Late Coming Days</p>
                  <p className={`text-lg font-bold ${(performerDetails.lateComingDays || performerDetails.lateDays || 0) === 0 ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {performerDetails.lateComingDays || performerDetails.lateDays || 0}
                  </p>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                  <p className="text-xs text-slate-500">OT Hours</p>
                  <p className="text-lg font-bold text-indigo-600">
                    {formatOTHours(performerDetails.overtimeHours || performerDetails.actualWorkingHours || 0)}
                  </p>
                </div>
                <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200 col-span-2">
                  <p className="text-xs text-slate-500">Performance Score</p>
                  <div className="flex items-center gap-4 mt-1">
                    <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full bg-gradient-to-r from-yellow-400 to-amber-500"
                        style={{ width: `${Math.min(performerDetails.performancePercentage || performerDetails.rate || 0, 100)}%` }}
                      />
                    </div>
                    <span className="text-xl font-bold text-slate-800">
                      {performerDetails.performancePercentage || performerDetails.rate || 0}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {selectedEmployee && (() => {
        const monthDates = getAllDatesOfMonth(selectedMonth);
        const empDetailsRecord = employees.find(e => e.employeeId === selectedEmployee);
        const empName = empDetailsRecord?.name || selectedEmployee;
        const shiftTimings = getEmployeeShiftTimings(selectedEmployee);
        const allDateKeys = monthDates.map(d => d.toLocaleDateString('en-CA'));
        const workingDateKeys = allDateKeys.filter(k => !isEmployeeWeekOff(selectedEmployee, k));
        const weekoffDateKeys = allDateKeys.filter(k => isEmployeeWeekOff(selectedEmployee, k));
        const allWorkingSelected = workingDateKeys.length > 0 && workingDateKeys.every(k => selectedModalDates.includes(k));

        const missingDates = workingDateKeys.filter(dateKey =>
          !employeeDetails.some(r => r.checkInTime && new Date(r.checkInTime).toLocaleDateString('en-CA') === dateKey)
        );

        const halfDayDates = workingDateKeys.filter(dateKey => {
          const rec = employeeDetails.find(r => r.checkInTime && new Date(r.checkInTime).toLocaleDateString('en-CA') === dateKey);
          if (!rec) return false;
          const hours = rec.totalHours || rec.hours || 0;
          return calculateDayType(selectedEmployee, hours, dateKey) === "half";
        });

        const singlePunchDates = workingDateKeys.filter(dateKey => {
          const rec = employeeDetails.find(r => r.checkInTime && new Date(r.checkInTime).toLocaleDateString('en-CA') === dateKey);
          if (!rec) return false;
          return !rec.checkOutTime || calculateDayType(selectedEmployee, rec.totalHours || rec.hours || 0, dateKey) === "full_leave";
        });

        const toggleSelectAll = () => {
          if (allWorkingSelected) {
            setSelectedModalDates([]);
          } else {
            setSelectedModalDates(workingDateKeys);
          }
        };

        const toggleDateSelection = (dateKey) => {
          setSelectedModalDates(prev =>
            prev.includes(dateKey) ? prev.filter(k => k !== dateKey) : [...prev, dateKey]
          );
        };

        const currentEmpDept = employees.find(e => e.employeeId === selectedEmployee)?.department || "";
        const applicableHolidays = holidays.filter(h => holidayAppliesToDepartment(h, currentEmpDept));
        const holidayDatesSet = new Set();
        applicableHolidays.forEach(h => {
          if (h.isActive === false) return;
          if (!h.fromDate || !h.toDate) return;
          const start = new Date(h.fromDate);
          const end = new Date(h.toDate);
          for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
            holidayDatesSet.add(d.toLocaleDateString('en-CA'));
          }
        });
        const isHolidayDate = (dateKey) => holidayDatesSet.has(dateKey);

        return (
          <div className="emp-dash-modal fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/50 backdrop-blur-sm">
            <div className="emp-dash__modal-panel bg-white shadow-2xl rounded-2xl w-full flex flex-col max-h-[92vh]" style={{ maxWidth: 1320 }}>
              {/* Modal Top Bar */}
              <div className="flex flex-wrap items-center justify-between px-5 py-3.5 border-b gap-3 bg-slate-50/80 rounded-t-2xl" style={{ borderColor: "var(--ed-border-light)" }}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-base shadow-sm">
                    {empName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-800">
                        Attendance Details - {empName}
                      </h3>
                      <span className="px-2 py-0.5 text-[11px] font-bold rounded bg-slate-200/70 text-slate-700">
                        ID: {selectedEmployee}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 mt-0.5 text-xs">
                      {shiftTimings.assignmentMode === 'weekly' && Array.isArray(shiftTimings.weekwiseShifts) && shiftTimings.weekwiseShifts.length > 0 ? (
                        <div className="flex flex-wrap items-center gap-1">
                          <span className="inline-flex items-center gap-1 font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                            ⏰ Week-Wise Shifts:
                          </span>
                          {shiftTimings.weekwiseShifts.map((ws) => (
                            <span
                              key={ws.week}
                              className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-semibold bg-white text-indigo-700 border border-indigo-200"
                              title={`Week ${ws.week}: ${ws.shiftName || ws.shiftType} (${ws.timeRange || ''})`}
                            >
                              W{ws.week}: {ws.shiftType}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                          ⏰ Shift {shiftTimings.shiftType ? `(${shiftTimings.shiftType})` : ''}: {shiftTimings.start} - {shiftTimings.end} ({shiftTimings.shiftHours} hrs/day)
                          {shiftTimings.assignmentMode === 'monthly' ? ' • Monthly' : ''}
                        </span>
                      )}
                      <span className="text-slate-400">•</span>
                      <span className="text-slate-600 font-medium">Month: {selectedMonth || "All"}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={closeModal}
                    className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition"
                    title="Close Modal"
                  >
                    <FaTimes className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Bulk Action Controls Bar (All in One Line) */}
              <div className="px-3 py-2 border-b bg-white" style={{ borderColor: "var(--ed-border-light)" }}>
                <div className="flex items-center justify-between gap-1 text-[10.5px] flex-nowrap overflow-x-auto">
                  <div className="flex items-center gap-1 flex-nowrap shrink-0">
                    <label
                      className="inline-flex items-center gap-1 px-1.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200/70 text-slate-700 font-bold cursor-pointer select-none border border-slate-300 whitespace-nowrap"
                      title="Select All Working Days"
                    >
                      <input
                        type="checkbox"
                        checked={allWorkingSelected}
                        onChange={toggleSelectAll}
                        className="w-3.5 h-3.5 text-indigo-600 rounded border-slate-300 cursor-pointer"
                      />
                      <span>S/All ({workingDateKeys.length})</span>
                    </label>

                    <span
                      className="inline-flex items-center gap-0.5 px-1.5 py-1 rounded-md font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap"
                      title={`${weekoffDateKeys.length} Week-Offs (Protected) - automatically protected from bulk updates`}
                    >
                      🏖️ {weekoffDateKeys.length} Week-Offs
                    </span>

                    <button
                      type="button"
                      onClick={() => setSelectedModalDates(missingDates)}
                      className={`px-1.5 py-1 rounded-md font-semibold border transition whitespace-nowrap ${
                        missingDates.length > 0
                          ? "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
                          : "bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed"
                      }`}
                      disabled={missingDates.length === 0}
                    >
                      Missing ({missingDates.length})
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedModalDates(halfDayDates)}
                      className={`px-1.5 py-1 rounded-md font-semibold border transition whitespace-nowrap ${
                        halfDayDates.length > 0
                          ? "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
                          : "bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed"
                      }`}
                      disabled={halfDayDates.length === 0}
                    >
                      Half Days ({halfDayDates.length})
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedModalDates(singlePunchDates)}
                      className={`px-1.5 py-1 rounded-md font-semibold border transition whitespace-nowrap ${
                        singlePunchDates.length > 0
                          ? "bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100"
                          : "bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed"
                      }`}
                      disabled={singlePunchDates.length === 0}
                    >
                      Single Punch ({singlePunchDates.length})
                    </button>

                    {selectedModalDates.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSelectedModalDates([])}
                        className="px-1.5 py-1 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-md font-semibold transition whitespace-nowrap"
                        title="Clear Selection"
                      >
                        ✕ Clear
                      </button>
                    )}

                    <span className="text-slate-300 px-0.5">|</span>

                    {/* Apply Shift Timing Button */}
                    <button
                      type="button"
                      onClick={() => handleApplyShiftToSelected(shiftTimings)}
                      disabled={selectedModalDates.length === 0}
                      className="inline-flex items-center gap-1 px-2 py-1 font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-md shadow-sm transition whitespace-nowrap"
                      title={
                        shiftTimings.assignmentMode === 'weekly'
                          ? 'Apply Shift Time (Week-Wise) to selected dates'
                          : `Apply Shift Time (${shiftTimings.start} - ${shiftTimings.end} | ${shiftTimings.shiftHours}h) to selected dates`
                      }
                    >
                      <span>
                        {shiftTimings.assignmentMode === 'weekly'
                          ? '⚡ Apply Shift (Week-Wise)'
                          : `⚡ Apply Shift (${shiftTimings.start}-${shiftTimings.end} | ${shiftTimings.shiftHours}h)`}
                      </span>
                    </button>

                    {/* Custom Timings inputs */}
                    <div className="inline-flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-md px-1.5 py-0.5 whitespace-nowrap">
                      <span className="text-slate-500 font-medium">Custom:</span>
                      <input
                        type="time"
                        value={modalBulkCheckIn}
                        onChange={(e) => {
                          const val = e.target.value;
                          setModalBulkCheckIn(val);
                          if (val && modalBulkCheckOut) {
                            setModalBulkHours(formatHoursToDisplay(calculateHoursBetween(val, modalBulkCheckOut)));
                          }
                        }}
                        className="px-1 py-0.5 bg-white border border-slate-300 rounded text-[10.5px] outline-none focus:ring-1 focus:ring-blue-500"
                        title="Bulk Check-In"
                      />
                      <span className="text-slate-400">to</span>
                      <input
                        type="time"
                        value={modalBulkCheckOut}
                        onChange={(e) => {
                          const val = e.target.value;
                          setModalBulkCheckOut(val);
                          if (modalBulkCheckIn && val) {
                            setModalBulkHours(formatHoursToDisplay(calculateHoursBetween(modalBulkCheckIn, val)));
                          }
                        }}
                        className="px-1 py-0.5 bg-white border border-slate-300 rounded text-[10.5px] outline-none focus:ring-1 focus:ring-blue-500"
                        title="Bulk Check-Out"
                      />
                      <input
                        type="text"
                        placeholder="9:00"
                        value={modalBulkHours}
                        onChange={(e) => setModalBulkHours(e.target.value)}
                        className="w-11 px-1 py-0.5 bg-white border border-slate-300 rounded text-[10.5px] text-center font-bold outline-none focus:ring-1 focus:ring-blue-500"
                        title="Bulk Hours (e.g. 9:00, 8:40)"
                      />
                      <span className="text-slate-500">hrs</span>
                      <button
                        type="button"
                        onClick={handleApplyCustomToSelected}
                        disabled={selectedModalDates.length === 0}
                        className="px-1.5 py-0.5 font-semibold text-slate-700 bg-white hover:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed border border-slate-300 rounded transition"
                      >
                        Apply
                      </button>
                    </div>
                  </div>

                  {/* Right Side: Selected Count + 1-Click Bulk Save Button */}
                  <div className="flex items-center gap-1.5 whitespace-nowrap shrink-0">
                    <span className="px-1.5 py-0.5 rounded-full font-bold bg-indigo-50 text-indigo-700 border border-indigo-200" title="Selected days">
                      {selectedModalDates.length}d
                    </span>
                    <button
                      type="button"
                      onClick={handleSaveSelectedModalRecords}
                      disabled={selectedModalDates.length === 0 || isBulkSavingModal}
                      className="inline-flex items-center gap-1 px-2.5 py-1 font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-md shadow transition whitespace-nowrap"
                    >
                      {isBulkSavingModal ? (
                        <>
                          <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <span>💾 Save / Update Selected ({selectedModalDates.length})</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Modal Body with Table */}
              <div className="emp-dash__modal-body flex-1 overflow-y-auto p-4 bg-slate-50/50">
                <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-slate-200">
                  <div className="overflow-x-auto">
                    <table className="emp-dash__table">
                      <thead>
                        <tr>
                          <th style={{ width: 40, textAlign: "center" }}>
                            <input
                              type="checkbox"
                              checked={allWorkingSelected}
                              onChange={toggleSelectAll}
                              className="w-4 h-4 text-indigo-600 rounded border-slate-300 cursor-pointer"
                              title="Select/Deselect All Working Days"
                            />
                          </th>
                          <th>Date</th>
                          <th style={{ textAlign: "center" }}>Check-In</th>
                          <th style={{ textAlign: "center" }}>Check-Out</th>
                          <th style={{ textAlign: "center" }}>Reason</th>
                          <th style={{ textAlign: "center" }}>Hours</th>
                          <th>Admin Comment</th>
                          <th style={{ textAlign: "center" }}>Over Time</th>
                          <th style={{ textAlign: "center" }}>Attendance Status</th>
                          <th style={{ textAlign: "center" }}>Day Type</th>
                          <th style={{ textAlign: "right" }}>Action</th>
                        </tr>
                      </thead>

                      <tbody>
                        {monthDates.map((date, index) => {
                          const dateKey = date.toLocaleDateString('en-CA');
                          const isSelected = selectedModalDates.includes(dateKey);
                          const rec = employeeDetails.find(r =>
                            r.checkInTime &&
                            new Date(r.checkInTime).toLocaleDateString('en-CA') === dateKey
                          );
                          const regReq = regularizationRequests.find(r => 
                            r.employeeId === selectedEmployee && 
                            r.selectedDates.some(d => new Date(d).toLocaleDateString('en-CA') === dateKey)
                          );
                          const edited = editedRows[dateKey] || {};
                          const currentReason = edited.reason !== undefined ? edited.reason : (rec?.reason || "");
                          const currentComment = edited.comment !== undefined ? edited.comment : (rec?.comment || "");
                          const baseCheckIn = rec?.checkInTime ? formatTimeForInput(rec.checkInTime) : "";
                          const baseCheckOut = rec?.checkOutTime ? formatTimeForInput(rec.checkOutTime) : "";
                          const currentCheckIn = edited.checkInTime !== undefined ? edited.checkInTime : baseCheckIn;
                          const currentCheckOut = edited.checkOutTime !== undefined ? edited.checkOutTime : baseCheckOut;

                          const calculatedHours = (currentCheckIn && currentCheckOut) 
                            ? calculateHoursBetween(currentCheckIn, currentCheckOut) 
                            : 0;
                          const baseHours = (calculatedHours > 0) 
                            ? calculatedHours 
                            : (rec ? (rec.totalHours || rec.hours || 0) : 0);
                          const currentHours = edited.hours !== undefined ? edited.hours : baseHours;

                          const effCheckInDate = currentCheckIn ? buildDateTime(dateKey, currentCheckIn) : rec?.checkInTime;
                          const effCheckOutDate = currentCheckOut ? buildDateTime(dateKey, currentCheckOut, currentCheckIn) : rec?.checkOutTime;

                          const rowShiftTimings = getEmployeeShiftTimings(selectedEmployee, dateKey);
                          const otHours = calculateOTForRecord(selectedEmployee, currentHours, dateKey);
                          
                          const isWeekOff = isEmployeeWeekOff(selectedEmployee, dateKey);
                          const isHoliday = isHolidayDate(dateKey);

                          const attendanceStatus = (effCheckInDate || rec) ? calculateAttendanceStatus(
                            selectedEmployee,
                            effCheckInDate,
                            effCheckOutDate,
                            currentHours,
                            dateKey
                          ) : null;

                          let rowBg = "hover:bg-slate-50/50";
                          if (isSelected) {
                            rowBg = "bg-indigo-50/70 font-medium";
                          } else if (isHoliday) {
                            rowBg = "bg-purple-50 hover:bg-purple-100/60";
                          } else if (isWeekOff) {
                            rowBg = "bg-orange-50 hover:bg-orange-100/60";
                          }

                          return (
                            <tr
                              key={dateKey}
                              className={`transition-colors ${rowBg}`}
                            >
                              <td className="text-center" style={{ width: 40 }}>
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => toggleDateSelection(dateKey)}
                                  className="w-4 h-4 text-indigo-600 rounded border-slate-300 cursor-pointer"
                                  title={isWeekOff ? "Week-off day (defined in Week-Off settings)" : "Select date"}
                                />
                              </td>

                              <td className="font-semibold text-slate-800 text-[11px]">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span>{date.toLocaleDateString("en-IN", { day: '2-digit', month: 'short', year: 'numeric', weekday: 'short' })}</span>
                                  {rowShiftTimings.assignmentMode === 'weekly' && rowShiftTimings.shiftType && (
                                    <span
                                      className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200"
                                      title={`Week ${rowShiftTimings.weekNum}: ${rowShiftTimings.start} - ${rowShiftTimings.end} (${rowShiftTimings.shiftHours}h)`}
                                    >
                                      W{rowShiftTimings.weekNum} • {rowShiftTimings.shiftType} ({rowShiftTimings.start}-{rowShiftTimings.end})
                                    </span>
                                  )}
                                  {isWeekOff && (
                                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300" title="Week-off day defined in Week-Off settings">
                                      🏖️ Week-Off
                                    </span>
                                  )}
                                  {isHoliday && !isWeekOff && (
                                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-purple-100 text-purple-800 border border-purple-300" title="Public Holiday">
                                      🎉 Holiday
                                    </span>
                                  )}
                                </div>
                                {regReq && (
                                  <div className={`mt-0.5 text-[9px] font-bold uppercase tracking-wider ${
                                    regReq.status === 'pending' ? 'text-amber-600' : 
                                    regReq.status === 'approved' ? 'text-emerald-600' : 'text-rose-600'
                                  }`}>
                                    {regReq.status === 'pending' ? '⏳ Request' : regReq.status === 'approved' ? '✅ Edited' : '❌ Denied'}
                                  </div>
                                )}
                              </td>

                              <td className="text-center">
                                <input
                                  type="time"
                                  className="px-2 py-1 text-slate-800 bg-white border border-slate-300 rounded text-xs focus:ring-1 focus:ring-blue-500 focus:border-transparent outline-none"
                                  value={currentCheckIn}
                                  onChange={(e) => {
                                    const newval = e.target.value;
                                    setEditedRows(prev => {
                                      const newRows = { ...prev };
                                      const checkOut = newRows[dateKey]?.checkOutTime !== undefined ? newRows[dateKey].checkOutTime : baseCheckOut;
                                      let hrs = newRows[dateKey]?.hours;
                                      let hrsInput = newRows[dateKey]?.hoursInput;
                                      if (newval && checkOut) {
                                        hrs = calculateHoursBetween(newval, checkOut);
                                        hrsInput = formatHoursToDisplay(hrs);
                                      }
                                      newRows[dateKey] = {
                                        ...newRows[dateKey],
                                        checkInTime: newval,
                                        ...(hrs !== undefined ? { hours: hrs, hoursInput: hrsInput } : {})
                                      };
                                      return newRows;
                                    });
                                  }}
                                />
                              </td>

                              <td className="text-center">
                                <input
                                  type="time"
                                  className="px-2 py-1 text-slate-800 bg-white border border-slate-300 rounded text-xs focus:ring-1 focus:ring-blue-500 focus:border-transparent outline-none"
                                  value={currentCheckOut}
                                  onChange={(e) => {
                                    const newval = e.target.value;
                                    setEditedRows(prev => {
                                      const newRows = { ...prev };
                                      const checkIn = newRows[dateKey]?.checkInTime !== undefined ? newRows[dateKey].checkInTime : baseCheckIn;
                                      let hrs = newRows[dateKey]?.hours;
                                      let hrsInput = newRows[dateKey]?.hoursInput;
                                      if (checkIn && newval) {
                                        hrs = calculateHoursBetween(checkIn, newval);
                                        hrsInput = formatHoursToDisplay(hrs);
                                      }
                                      newRows[dateKey] = {
                                        ...newRows[dateKey],
                                        checkOutTime: newval,
                                        ...(hrs !== undefined ? { hours: hrs, hoursInput: hrsInput } : {})
                                      };
                                      return newRows;
                                    });
                                  }}
                                />
                              </td>

                              <td className="text-center">
                                <select
                                  className="px-2 py-1 text-slate-800 bg-white border border-slate-300 rounded text-xs focus:ring-1 focus:ring-blue-500 focus:border-transparent outline-none"
                                  value={currentReason}
                                  onChange={e => handleReasonChange(dateKey, e.target.value)}
                                >
                                  <option value="">Select</option>
                                  <option value="Onsite">Onsite</option>
                                  <option value="Field Work">Field Work</option>
                                  <option value="Work From Home">Work From Home</option>
                                </select>
                              </td>

                              <td className="text-center">
                                <div className="flex flex-col items-center">
                                  <input
                                    type="text"
                                    placeholder="0:00"
                                    className="w-16 px-2 py-1 text-slate-800 bg-white border border-slate-300 rounded text-xs focus:ring-1 focus:ring-blue-500 focus:border-transparent outline-none text-center font-bold"
                                    value={edited.hoursInput !== undefined ? edited.hoursInput : formatHoursToDisplay(currentHours)}
                                    onChange={e => handleHoursChange(dateKey, e.target.value)}
                                    title="Hours worked (e.g. 9:00, 8:40)"
                                  />
                                  <span className="text-[10px] text-slate-400 mt-0.5 font-medium">
                                    {formatDecimalHours(currentHours)}
                                  </span>
                                </div>
                              </td>

                              <td>
                                <input
                                  type="text"
                                  className="w-full px-2 py-1 text-slate-800 bg-white border border-slate-300 rounded text-xs focus:ring-1 focus:ring-blue-500 focus:border-transparent outline-none"
                                  placeholder="Comment..."
                                  value={currentComment}
                                  onChange={e => handleCommentChange(dateKey, e.target.value)}
                                />
                              </td>

                              <td className="font-semibold text-center text-indigo-700 text-xs">
                                {(currentHours > 0 || rec) ? formatOTHours(otHours) : "-"}
                              </td>

                              <td className="text-center">
                                {isWeekOff && !effCheckInDate && !rec ? (
                                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold border bg-teal-50 text-teal-700 border-teal-200">
                                    🏖️ Week-Off (Protected)
                                  </span>
                                ) : isHoliday && !effCheckInDate && !rec ? (
                                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold border bg-purple-50 text-purple-700 border-purple-200">
                                    🎉 Public Holiday
                                  </span>
                                ) : attendanceStatus ? (
                                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${attendanceStatus.color}`}>
                                    {attendanceStatus.icon} {attendanceStatus.shortMessage || attendanceStatus.message}
                                  </span>
                                ) : (
                                  <span className="text-slate-300 text-xs">-</span>
                                )}
                              </td>
                              
                              <td className="text-center">
                                <div className="flex flex-col items-center">
                                  {isWeekOff && !effCheckInDate && !rec ? (
                                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                                      Off Day
                                    </span>
                                  ) : isHoliday && !effCheckInDate && !rec ? (
                                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                                      Public Holiday
                                    </span>
                                  ) : (currentHours > 0 || rec) ? getDayTypeBadge(currentHours, dateKey) : (
                                    <span className="text-slate-300 text-xs">-</span>
                                  )}
                                </div>
                              </td>

                              <td className="text-right">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const shiftStart = rowShiftTimings.start || "09:00";
                                    const shiftEnd = rowShiftTimings.end || "18:00";
                                    const shiftHrs = rowShiftTimings.shiftHours || 9;
                                    const hasManualTimeEdit =
                                      edited.checkInTime !== undefined || edited.checkOutTime !== undefined;
                                    const existingDayType = rec
                                      ? calculateDayType(selectedEmployee, rec.totalHours || rec.hours || 0, dateKey)
                                      : "missing";
                                    const isSinglePunchRow = Boolean(rec && !rec.checkOutTime);

                                    let effCin;
                                    let effCout;

                                    if (hasManualTimeEdit) {
                                      effCin = currentCheckIn || shiftStart;
                                      effCout = currentCheckOut || shiftEnd;
                                    } else if (!rec) {
                                      effCin = shiftStart;
                                      effCout = shiftEnd;
                                    } else if (isSinglePunchRow) {
                                      const hrsWithExistingIn = baseCheckIn ? calculateHoursBetween(baseCheckIn, shiftEnd) : 0;
                                      effCin =
                                        baseCheckIn && calculateDayType(selectedEmployee, hrsWithExistingIn, dateKey) === "full"
                                          ? baseCheckIn
                                          : shiftStart;
                                      effCout = shiftEnd;
                                    } else if (existingDayType !== "full") {
                                      // Half Day / Leave: take employee's shift automatically without manual re-entry
                                      effCin = shiftStart;
                                      effCout = shiftEnd;
                                    } else {
                                      effCin = currentCheckIn || shiftStart;
                                      effCout = currentCheckOut || shiftEnd;
                                    }

                                    const finalCheckIn = buildDateTime(dateKey, effCin);
                                    const finalCheckOut = buildDateTime(dateKey, effCout, effCin);
                                    const calcEffHrs = (effCin && effCout) ? calculateHoursBetween(effCin, effCout) : 0;
                                    const effHrs =
                                      edited.hours !== undefined
                                        ? edited.hours
                                        : (calcEffHrs > 0 ? calcEffHrs : shiftHrs);

                                    const dateLabel = date.toLocaleDateString("en-IN", {
                                      day: "2-digit",
                                      month: "short",
                                      year: "numeric"
                                    });
                                    const targetDayType = calculateDayType(selectedEmployee, effHrs, dateKey);

                                    let confirmMsg = `Are you sure you need to update attendance for ${dateLabel}?`;
                                    if (!rec) {
                                      confirmMsg = `Are you sure you need to save attendance for ${dateLabel}?`;
                                    } else if (isSinglePunchRow) {
                                      confirmMsg = `Are you sure you need to update Single Punch to Double Punch for ${dateLabel}?`;
                                    } else if (existingDayType === "half" && targetDayType === "full") {
                                      confirmMsg = `Are you sure you need to update Half Day to Full Day for ${dateLabel}?`;
                                    }

                                    setConfirmPopup({
                                      title: rec ? "Confirm Attendance Update" : "Confirm Save Attendance",
                                      message: confirmMsg,
                                      details: `Employee: ${empName} (${selectedEmployee}) • Timing: ${effCin} - ${effCout} (${formatHoursToDisplay(effHrs)} hrs) • Backup will be stored automatically.`,
                                      confirmLabel: rec ? "OK, Update" : "OK, Save",
                                      onConfirm: () =>
                                        handleSaveAttendance(
                                          rec,
                                          effHrs,
                                          null,
                                          currentComment,
                                          currentReason,
                                          index,
                                          dateKey,
                                          finalCheckIn,
                                          finalCheckOut
                                        )
                                    });
                                  }}
                                  className="px-3 py-1 text-xs font-bold text-white rounded transition-colors bg-emerald-600 hover:bg-emerald-700 shadow-sm cursor-pointer"
                                  title={rec ? "Update this attendance record" : "Save attendance with shift timing"}
                                >
                                  {rec ? "Update" : "Save"}
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
      {/* ⚙️ Day Type Rules Settings Modal */}
      {showDayTypeSettingsModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200 flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-slate-900 to-indigo-950 text-white flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold flex items-center gap-2">
                  <span>⚙️ Shift-Wise Day Type Attendance Rules</span>
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  Set exact minimum hours/minutes for Full Day, Half Day & Leave.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDayTypeSettingsModal(false)}
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center font-bold text-lg transition"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-5">
              {/* Shift Selector Pills */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Select Shift Duration:
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {[4, 5, 6, 7, 8, 9, 10, 11, 11.5, 12].map(dur => {
                    const isSelected = editingShiftRuleDuration === dur;
                    return (
                      <button
                        key={dur}
                        type="button"
                        onClick={() => setEditingShiftRuleDuration(dur)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition border ${
                          isSelected
                            ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                            : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {dur === 11.5 ? "11.5h Shift" : `${dur}h Shift`}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Editing Card for Selected Shift */}
              {(() => {
                const currentRule = dayTypeRules[editingShiftRuleDuration] || getDayTypeRuleForShift(editingShiftRuleDuration);
                const fullH = Math.floor(currentRule.fullDayMin / 60);
                const fullM = currentRule.fullDayMin % 60;
                const halfH = Math.floor(currentRule.halfDayMin / 60);
                const halfM = currentRule.halfDayMin % 60;

                return (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                      <div>
                        <span className="text-sm font-bold text-slate-800">
                          {editingShiftRuleDuration === 11.5 ? "11 Hours 30 Mins Shift" : `${editingShiftRuleDuration} Hours Shift`}
                        </span>
                        <span className="text-xs text-slate-500 ml-2">
                          (Total: {Math.round(editingShiftRuleDuration * 60)} minutes)
                        </span>
                      </div>
                      <span className="text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded">
                        Active Configuration
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Full Day Minimum */}
                      <div className="bg-white p-3 rounded-lg border border-slate-200">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 mb-2">
                          <span>✅ Full Day Minimum Requirement:</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            max="24"
                            value={fullH}
                            onChange={(e) => {
                              const newH = Math.max(0, parseInt(e.target.value) || 0);
                              const newTotal = newH * 60 + fullM;
                              setDayTypeRules(prev => ({
                                ...prev,
                                [editingShiftRuleDuration]: { ...prev[editingShiftRuleDuration], fullDayMin: newTotal }
                              }));
                            }}
                            className="w-16 px-2 py-1 text-xs border border-slate-300 rounded font-bold text-center"
                          />
                          <span className="text-xs text-slate-600 font-medium">hrs</span>
                          <input
                            type="number"
                            min="0"
                            max="59"
                            value={fullM}
                            onChange={(e) => {
                              const newM = Math.max(0, Math.min(59, parseInt(e.target.value) || 0));
                              const newTotal = fullH * 60 + newM;
                              setDayTypeRules(prev => ({
                                ...prev,
                                [editingShiftRuleDuration]: { ...prev[editingShiftRuleDuration], fullDayMin: newTotal }
                              }));
                            }}
                            className="w-16 px-2 py-1 text-xs border border-slate-300 rounded font-bold text-center"
                          />
                          <span className="text-xs text-slate-600 font-medium">mins</span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-2">
                          Total: <strong>{currentRule.fullDayMin} mins</strong> ({fullH}h {fullM}m). Equal to or above this is <strong>Full Day</strong>.
                        </p>
                      </div>

                      {/* Half Day Minimum */}
                      <div className="bg-white p-3 rounded-lg border border-slate-200">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 mb-2">
                          <span>🌓 Half Day Minimum Requirement:</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            max="24"
                            value={halfH}
                            onChange={(e) => {
                              const newH = Math.max(0, parseInt(e.target.value) || 0);
                              const newTotal = newH * 60 + halfM;
                              setDayTypeRules(prev => ({
                                ...prev,
                                [editingShiftRuleDuration]: { ...prev[editingShiftRuleDuration], halfDayMin: newTotal }
                              }));
                            }}
                            className="w-16 px-2 py-1 text-xs border border-slate-300 rounded font-bold text-center"
                          />
                          <span className="text-xs text-slate-600 font-medium">hrs</span>
                          <input
                            type="number"
                            min="0"
                            max="59"
                            value={halfM}
                            onChange={(e) => {
                              const newM = Math.max(0, Math.min(59, parseInt(e.target.value) || 0));
                              const newTotal = halfH * 60 + newM;
                              setDayTypeRules(prev => ({
                                ...prev,
                                [editingShiftRuleDuration]: { ...prev[editingShiftRuleDuration], halfDayMin: newTotal }
                              }));
                            }}
                            className="w-16 px-2 py-1 text-xs border border-slate-300 rounded font-bold text-center"
                          />
                          <span className="text-xs text-slate-600 font-medium">mins</span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-2">
                          Total: <strong>{currentRule.halfDayMin} mins</strong> ({halfH}h {halfM}m). Between {halfH}h {halfM}m and {fullH}h {fullM}m is <strong>Half Day</strong>.
                        </p>
                      </div>
                    </div>

                    {/* Leave Display */}
                    <div className="bg-rose-50 border border-rose-200 rounded-lg p-2.5 text-xs text-rose-800 flex items-center justify-between">
                      <span><strong>❌ Leave (Full Day Leave):</strong> Below {halfH}h {halfM}m (&lt; {currentRule.halfDayMin} mins)</span>
                      <span className="font-bold text-[10px] uppercase bg-rose-200 text-rose-900 px-1.5 py-0.5 rounded">Automatic</span>
                    </div>
                  </div>
                );
              })()}

              {/* All Shifts Summary Table */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Quick Reference for All Shifts:
                </label>
                <div className="border border-slate-200 rounded-lg overflow-hidden text-xs">
                  <table className="w-full text-left">
                    <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                      <tr>
                        <th className="py-1.5 px-3">Shift</th>
                        <th className="py-1.5 px-3 text-emerald-700">Full Day (≥)</th>
                        <th className="py-1.5 px-3 text-amber-700">Half Day (≥)</th>
                        <th className="py-1.5 px-3 text-rose-700">Leave (&lt;)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {[4, 5, 6, 7, 8, 9, 10, 11, 11.5, 12].map(dur => {
                        const rule = dayTypeRules[dur] || getDayTypeRuleForShift(dur);
                        const fH = Math.floor(rule.fullDayMin / 60);
                        const fM = rule.fullDayMin % 60;
                        const hH = Math.floor(rule.halfDayMin / 60);
                        const hM = rule.halfDayMin % 60;
                        return (
                          <tr key={dur} className={editingShiftRuleDuration === dur ? "bg-indigo-50/50 font-bold" : "hover:bg-slate-50"}>
                            <td className="py-1 px-3 font-semibold text-slate-800">{dur === 11.5 ? "11.5h" : `${dur}h`}</td>
                            <td className="py-1 px-3 text-emerald-600 font-medium">{fH}h {fM}m ({rule.fullDayMin}m)</td>
                            <td className="py-1 px-3 text-amber-600 font-medium">{hH}h {hM}m ({rule.halfDayMin}m)</td>
                            <td className="py-1 px-3 text-rose-600 font-medium">&lt; {hH}h {hM}m</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setDayTypeRules(DEFAULT_SHIFT_DAY_TYPE_RULES);
                  localStorage.removeItem("attendance_day_type_rules");
                  showSaveStatus("🔄 Reset Day Type rules to defaults!");
                }}
                className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-200 rounded-lg transition"
              >
                🔄 Reset to Defaults
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowDayTypeSettingsModal(false)}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    try {
                      localStorage.setItem("attendance_day_type_rules", JSON.stringify(dayTypeRules));
                    } catch (e) {}
                    showSaveStatus("✅ Day Type attendance rules saved successfully!");
                    setShowDayTypeSettingsModal(false);
                  }}
                  className="px-4 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition"
                >
                  💾 Save Rules
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ✅ Confirmation Popup Modal before any Save / Update */}
      {confirmPopup && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-fade-in">
            <div className="px-5 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800">
                {confirmPopup.title || "Confirm Update"}
              </h3>
              <button
                type="button"
                onClick={() => setConfirmPopup(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg transition"
                title="Close"
              >
                <FaTimes className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-2.5">
              <p className="text-sm font-semibold text-slate-800">
                {confirmPopup.message}
              </p>
              {confirmPopup.details && (
                <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-2.5 leading-relaxed">
                  {confirmPopup.details}
                </p>
              )}
            </div>
            <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmPopup(null)}
                className="px-4 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const action = confirmPopup.onConfirm;
                  setConfirmPopup(null);
                  if (typeof action === "function") {
                    action();
                  }
                }}
                className="px-4 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition cursor-pointer"
              >
                {confirmPopup.confirmLabel || "OK"}
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}