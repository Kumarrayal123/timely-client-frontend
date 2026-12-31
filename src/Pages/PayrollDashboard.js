import axios from "axios";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FaCalendarAlt,
  FaSearch,
  FaExclamationTriangle,
  FaCheckCircle,
  FaClock,
  FaArrowUp,
  FaArrowDown,
  FaChevronRight,
  FaChevronDown,
  FaFolder,
  FaPlay,
  FaWallet,
  FaMoneyBillWave,
  FaCheck
} from "react-icons/fa";
import {
  FiTrendingUp,
  FiUsers,
  FiUserCheck,
  FiActivity,
  FiMoreHorizontal,
  FiDownload,
  FiCheckCircle,
  FiAlertCircle,
  FiClock as FiClockIcon,
  FiPieChart,
  FiCreditCard,
  FiDollarSign,
  FiPackage,
  FiLayers,
  FiChevronRight as FiChevronRightIcon,
  FiRefreshCw,
  FiBriefcase,
  FiShield
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config";
import { isEmployeeHidden } from "../utils/employeeStatus";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LabelList,
} from "recharts";
import "../index.css";
import "./EmployeeDashboard.css";
import "./AttendanceSummary.css";

// ============================================
// 📅 HELPERS
// ============================================
const formatDateLocal = (date) => {
  const d = new Date(date);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const formatMonthLocal = (date) => {
  const d = new Date(date);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${yyyy}-${mm}`;
};

const getCarryForwardKey = (employeeId, month) =>
  `payroll_carryForward_${employeeId}_${month}`;

const getPreviousMonth = (monthStr) => {
  if (!monthStr) return "";
  const [year, month] = monthStr.split("-").map(Number);
  const d = new Date(year, month - 2, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

const getDaysInMonth = (monthStr) => {
  if (!monthStr) return new Date().getDate();
  const [year, month] = monthStr.split('-').map(Number);
  return new Date(year, month, 0).getDate();
};

const isMedicalRole = (role) => {
  if (!role) return false;
  const medicalRoles = [
    "Phlebotomist", "Staff Nurse", "Consultant", "Pharmacist",
    "Lab Technician", "Doctor", "Physiotherapist", "Lab Intern"
  ];
  return medicalRoles.some(r => role.toLowerCase().includes(r.toLowerCase()));
};

// ============================================
// ✅ HOLIDAY DEPARTMENT HELPERS
// ============================================
const holidayAppliesToDepartment = (holiday, employeeDepartment) => {
  if (!holiday) return false;

  let depts = [];
  if (Array.isArray(holiday.departments) && holiday.departments.length > 0) {
    depts = holiday.departments;
  } else if (holiday.department && holiday.department !== "All" && holiday.department !== "All Departments") {
    depts = holiday.department.split(",").map(d => d.trim()).filter(Boolean);
  }

  if (depts.length === 0) return true;
  if (depts.some(d => d.toLowerCase() === "all" || d.toLowerCase() === "all departments")) return true;
  if (!employeeDepartment) return true;

  const empDept = employeeDepartment.toLowerCase().trim();
  return depts.some(d => d.toLowerCase().trim() === empDept);
};

const calculateHolidayCountForDepartment = (
  holidaysData,
  targetMonth,
  employeeDepartment,
  attendanceMap = null,
  weekOffDatesSet = null,
  leaveDatesSet = null
) => {
  if (!Array.isArray(holidaysData)) return 0;

  let count = 0;
  const [sYear, sMonth] = targetMonth.split('-').map(Number);
  const monthPrefix = `${sYear}-${String(sMonth).padStart(2, '0')}`;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  holidaysData.forEach(h => {
    if (h.isActive === false) return;
    if (!holidayAppliesToDepartment(h, employeeDepartment)) return;

    const hStartStr = h.fromDate;
    const hEndStr = h.toDate;
    if (!hStartStr || !hEndStr) return;

    const hStart = new Date(hStartStr + 'T00:00:00');
    const hEnd = new Date(hEndStr + 'T00:00:00');

    for (let d = new Date(hStart); d <= hEnd; d.setDate(d.getDate() + 1)) {
      const dateKey = formatDateLocal(d);

      if (!dateKey.startsWith(monthPrefix)) continue;

      const checkDate = new Date(dateKey + 'T00:00:00');
      if (checkDate > today) continue;

      if (attendanceMap && attendanceMap.has(dateKey) && attendanceMap.get(dateKey) > 0) continue;
      if (weekOffDatesSet && weekOffDatesSet.has(dateKey)) continue;
      if (leaveDatesSet && leaveDatesSet.has(dateKey)) continue;

      count++;
    }
  });

  return count;
};

const getEmployeeHolidaysForMonth = (holidaysData, targetMonth, employeeDepartment) => {
  if (!Array.isArray(holidaysData)) return [];

  const [sYear, sMonth] = targetMonth.split('-').map(Number);
  const monthPrefix = `${sYear}-${String(sMonth).padStart(2, '0')}`;
  const startOfMonth = new Date(sYear, sMonth - 1, 1);
  const endOfMonth = new Date(sYear, sMonth, 0, 23, 59, 59);

  return holidaysData.filter(h => {
    if (h.isActive === false) return false;
    if (!holidayAppliesToDepartment(h, employeeDepartment)) return false;

    const hStart = h.fromDate || '';
    const hEnd = h.toDate || '';

    if (hStart.startsWith(monthPrefix) && hEnd.startsWith(monthPrefix)) return true;

    try {
      const hStartDate = new Date(hStart);
      const hEndDate = new Date(hEnd);
      return hStartDate <= endOfMonth && hEndDate >= startOfMonth;
    } catch {
      return false;
    }
  });
};

const extractAssignedDepartments = (holidayList) => {
  const deptSet = new Set();
  holidayList.forEach(h => {
    let depts = [];
    if (Array.isArray(h.departments) && h.departments.length > 0) {
      depts = h.departments;
    } else if (h.department && h.department !== "All" && h.department !== "All Departments") {
      depts = h.department.split(",").map(d => d.trim()).filter(Boolean);
    }

    if (depts.length === 0 || depts.some(d => d.toLowerCase() === "all" || d.toLowerCase() === "all departments")) {
      deptSet.add("All");
    } else {
      depts.forEach(d => deptSet.add(d));
    }
  });
  return Array.from(deptSet);
};

// ============================================================================
// 🔥 calculateWeekOffData
// ============================================================================
const calculateWeekOffData = (
  employeeId,
  year,
  monthNum,
  dailyAttendance,
  employeeLeavesData,
  weekOffDates,
  shiftHours = 8,
  holidayDaysInMonth = 0,
  weekOffPerMonth = 4
) => {
  const firstDay = new Date(year, monthNum - 1, 1);
  const lastDay = new Date(year, monthNum, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const weekOffDateSet = new Set(weekOffDates || []);
  const totalWeekOffDaysInMonth = weekOffDateSet.size;

  const attendanceMap = new Map();
  const safeAttendance = Array.isArray(dailyAttendance) ? dailyAttendance : [];
  safeAttendance.forEach(record => {
    if (record.date || record.checkInTime) {
      const dateKey = formatDateLocal(record.date || record.checkInTime);
      let hours = 0;
      if (record.totalHours && parseFloat(record.totalHours) > 0) {
        hours = parseFloat(record.totalHours);
      } else if (record.workingHours && parseFloat(record.workingHours) > 0) {
        hours = parseFloat(record.workingHours);
      } else if (record.checkInTime && record.checkOutTime) {
        const cin = new Date(record.checkInTime);
        const cout = new Date(record.checkOutTime);
        hours = (cout - cin) / (1000 * 60 * 60);
      }
      if (hours > 0) {
        const existing = attendanceMap.get(dateKey) || 0;
        attendanceMap.set(dateKey, existing + hours);
      }
    }
  });

  const isLeaveDay = (date) => {
    if (!date || !employeeId) return false;
    const leaves = employeeLeavesData[employeeId];
    if (!leaves || !leaves.leaveDetails) return false;
    const dateStr = formatDateLocal(date);
    return leaves.leaveDetails.some(leave => {
      const startStr = formatDateLocal(leave.startDate);
      const endStr = formatDateLocal(leave.endDate);
      return dateStr >= startStr && dateStr <= endStr;
    });
  };

  const allWeekOffDates = [];
  for (let d = new Date(firstDay); d <= lastDay; d.setDate(d.getDate() + 1)) {
    const dateKey = formatDateLocal(d);
    if (weekOffDateSet.has(dateKey)) {
      allWeekOffDates.push(dateKey);
    }
  }

  const usedWeekOffDates = [];
  const workedOnWeekOffDates = [];

  allWeekOffDates.forEach(dateKey => {
    const hoursWorked = attendanceMap.get(dateKey);
    const isLeave = isLeaveDay(new Date(dateKey + 'T00:00:00'));

    if (isLeave) {
      usedWeekOffDates.push(dateKey);
    } else if (hoursWorked !== undefined && hoursWorked > 0) {
      workedOnWeekOffDates.push(dateKey);
    } else {
      usedWeekOffDates.push(dateKey);
    }
  });

  let presentDays = 0;
  let halfDays = 0;
  let leavesCount = 0;
  let totalWorkingDays = 0;
  const presentDates = [];
  const halfDayDates = [];
  const leaveDates = [];

  for (let d = new Date(firstDay); d <= lastDay; d.setDate(d.getDate() + 1)) {
    const dateKey = formatDateLocal(d);

    const checkDate = new Date(d);
    checkDate.setHours(0, 0, 0, 0);
    if (checkDate > today) continue;

    if (isLeaveDay(d)) {
      leavesCount++;
      leaveDates.push(dateKey);
      continue;
    }

    const hoursWorked = attendanceMap.get(dateKey);
    if (hoursWorked !== undefined && hoursWorked > 0) {
      if (hoursWorked >= shiftHours * 0.8) {
        presentDays++;
        presentDates.push(dateKey);
        totalWorkingDays += 1;
      } else if (hoursWorked >= shiftHours * 0.4) {
        halfDays += 0.5;
        halfDayDates.push(dateKey);
        totalWorkingDays += 0.5;
      }
    }
  }

  // ✅ FIX: Week-off cap ab month ki actual week-off dates ke hisaab se
  //    - 4 Sunday wale month: cap = 4
  //    - 5 Sunday wale month: cap = 5
  const weekOffCap = totalWeekOffDaysInMonth > 0
    ? totalWeekOffDaysInMonth
    : (weekOffPerMonth || 4);

  // ✅ FIX: Week-off divisor month ki Sunday count ke hisaab se
  //    - 4 Sunday wale month: floor(totalWorkingDays / 5) capped at 4
  //    - 5 Sunday wale month: floor(totalWorkingDays / 4) capped at 5
  const weekOffDivisor = weekOffCap === 5 ? 4 : 5;
  let earnedWeekOffs = Math.floor(totalWorkingDays / weekOffDivisor);
  earnedWeekOffs = Math.min(earnedWeekOffs, weekOffCap);

  const workedOnWeekOff = workedOnWeekOffDates.length;
  const carryForwardWeekOffs = workedOnWeekOff;

  const rawUsedWeekOffs = usedWeekOffDates.length;
  const usedWeekOffs = Math.min(rawUsedWeekOffs, earnedWeekOffs);
  const unearnedAbsentDays = Math.max(0, rawUsedWeekOffs - earnedWeekOffs);

  const weeklyBreakdown = [];
  let currentWeekStart = new Date(firstDay);
  while (currentWeekStart.getDay() !== 1) {
    currentWeekStart.setDate(currentWeekStart.getDate() - 1);
  }

  let weekNumber = 1;
  while (currentWeekStart <= lastDay) {
    const weekEnd = new Date(currentWeekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);

    let weekPresent = 0;
    let weekHalf = 0;
    let weekLeaves = 0;
    let weekOffsUsed = 0;
    let weekOffsWorked = 0;
    let daysInMonthInThisWeek = 0;

    for (let d = new Date(currentWeekStart); d <= weekEnd; d.setDate(d.getDate() + 1)) {
      if (d < firstDay || d > lastDay) continue;
      daysInMonthInThisWeek++;
      const dateKey = formatDateLocal(d);

      if (weekOffDateSet.has(dateKey)) {
        if (workedOnWeekOffDates.includes(dateKey)) {
          weekOffsWorked++;
        } else {
          weekOffsUsed++;
        }
        continue;
      }

      if (isLeaveDay(d)) {
        weekLeaves++;
        continue;
      }

      const hoursWorked = attendanceMap.get(dateKey);
      if (hoursWorked !== undefined && hoursWorked > 0) {
        if (hoursWorked >= shiftHours * 0.8) {
          weekPresent++;
        } else if (hoursWorked >= shiftHours * 0.4) {
          weekHalf += 0.5;
        }
      }
    }

    weeklyBreakdown.push({
      weekNumber,
      daysInMonth: daysInMonthInThisWeek,
      presentDays: weekPresent,
      halfDays: weekHalf,
      leaves: weekLeaves,
      weekOffsUsed,
      weekOffsWorked,
      effectiveWorkingDays: Math.round((weekPresent + weekHalf + weekLeaves) * 10) / 10
    });

    currentWeekStart.setDate(currentWeekStart.getDate() + 7);
    weekNumber++;
  }

  return {
    weeklyBreakdown,
    earnedWeekOffs,
    usedWeekOffs,
    unearnedAbsentDays,
    workedOnWeekOff,
    carryForwardWeekOffs,
    totalWeekOffDays: totalWeekOffDaysInMonth,
    maxAllowedWeekOffs: weekOffCap,
    weekOffDates: Array.from(weekOffDateSet).sort(),
    usedWeekOffDates: usedWeekOffDates.sort(),
    workedOnWeekOffDates: workedOnWeekOffDates.sort(),
    presentDates,
    halfDayDates,
    leaveDates,
    presentDays,
    halfDays,
    leavesCount,
    totalWorkingDaysInMonth: totalWorkingDays
  };
};

const PayrollDashboard = () => {
  const [clientId, setClientId] = useState("");   // ✅ ADD
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDepartment, setFilterDepartment] = useState("All");
  const [filterStatus, setFilterStatus] = useState("active");

  // ✅ PAGINATION STATE (NEW)
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [showOTModal, setShowOTModal] = useState(false);
  const [otModalEmployee, setOtModalEmployee] = useState(null);
  const [otHoursInput, setOtHoursInput] = useState("");
  const [otAppliedMap, setOtAppliedMap] = useState({});

  const [manualDeductionMap, setManualDeductionMap] = useState({});

  const [weekOffDatesMap, setWeekOffDatesMap] = useState({});
  const [compOffDatesMap, setCompOffDatesMap] = useState({});

  const [confirmStatusModal, setConfirmStatusModal] = useState({
    isOpen: false,
    employeeId: null,
    employeeName: null,
    currentStatus: null,
    newStatus: null
  });

  const navigate = useNavigate();
  const isFetchingRef = useRef(false);

  const EMPLOYEES_API_URL = `${API_BASE_URL}/employees/get-employees`;
  const LEAVES_API_URL = `${API_BASE_URL}/leaves/leaves?status=approved`;
  const ATTENDANCE_SUMMARY_API_URL = `${API_BASE_URL}/attendancesummary/get`;
  const ATTENDANCE_DETAILS_API_URL = `${API_BASE_URL}/attendance/allattendance`;
  const COMPOFF_API_URL = `${API_BASE_URL}/leaves/comp-offs`;
  // ✅ clientId ke saath dynamic URL banega
  const APPROVED_OT_API_URL = `${API_BASE_URL}/employees/allotclaimed?status=approved${clientId ? `&clientId=${clientId}` : ''}`;
  const BULK_PAYROLL_API_URL = `https://clientapi.timelyhealth.ai/api/attendancesummary/bulk-payroll`;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(`otApplied_${selectedMonth}`);
      setOtAppliedMap(saved ? JSON.parse(saved) : {});
    } catch { setOtAppliedMap({}); }
  }, [selectedMonth]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(`manualDeduction_${selectedMonth}`);
      setManualDeductionMap(saved ? JSON.parse(saved) : {});
    } catch { setManualDeductionMap({}); }
  }, [selectedMonth]);

  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key && (e.key.startsWith('otApplied_') || e.key.startsWith('manualDeduction_') || e.key === 'payrollSelectedOTEmployees')) {
        fetchData(selectedMonth);
      }
    };

    const handleOTUpdate = () => fetchData(selectedMonth);
    const handleDeductionUpdate = () => fetchData(selectedMonth);
    const handlePayrollOTUpdate = () => fetchData(selectedMonth);

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('otUpdated', handleOTUpdate);
    window.addEventListener('deductionUpdated', handleDeductionUpdate);
    window.addEventListener('payrollOTUpdated', handlePayrollOTUpdate);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('otUpdated', handleOTUpdate);
      window.removeEventListener('deductionUpdated', handleDeductionUpdate);
      window.removeEventListener('payrollOTUpdated', handlePayrollOTUpdate);
    };
  }, [selectedMonth]);

  const saveOTApplied = (map) => {
    try {
      localStorage.setItem(`otApplied_${selectedMonth}`, JSON.stringify(map));
    } catch (e) { console.error(e); }
  };

  const handleOpenOTModal = (employee) => {
    if (employee.hasApprovedOT && employee.approvedOTAmount > 0) {
      alert(`⚠️ This employee already has approved OT of ₹${employee.approvedOTAmount.toFixed(2)} (${employee.approvedOTHours}h) from OT Claims page. It will be used automatically.`);
      return;
    }

    setOtModalEmployee(employee);
    const existing = otAppliedMap[employee.employeeId];
    setOtHoursInput(existing !== undefined ? existing : (employee.totalOtHours || 0));
    setShowOTModal(true);
  };

  const handleSaveOT = () => {
    if (!otModalEmployee) return;
    const hours = parseFloat(otHoursInput) || 0;
    const newMap = { ...otAppliedMap, [otModalEmployee.employeeId]: hours };
    setOtAppliedMap(newMap);
    saveOTApplied(newMap);
    setShowOTModal(false);
    window.dispatchEvent(new Event('payrollOTUpdated'));
    fetchData(selectedMonth);
  };

  const handleRemoveOT = () => {
    if (!otModalEmployee) return;
    const newMap = { ...otAppliedMap };
    delete newMap[otModalEmployee.employeeId];
    setOtAppliedMap(newMap);
    saveOTApplied(newMap);
    setShowOTModal(false);
    window.dispatchEvent(new Event('payrollOTUpdated'));
    fetchData(selectedMonth);
  };

  const formatMonthDisplay = (monthStr) => {
    if (!monthStr) return "";
    const [year, month] = monthStr.split("-");
    const date = new Date(year, parseInt(month) - 1, 1);
    return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  };

  const wasEmployeeEmployedInMonth = (employee, monthStr) => {
    if (!monthStr || !employee.joinDate) return true;
    const [year, month] = monthStr.split('-').map(Number);
    const joiningDate = new Date(employee.joinDate);
    const joiningYear = joiningDate.getFullYear();
    const joiningMonth = joiningDate.getMonth() + 1;
    if (joiningYear > year || (joiningYear === year && joiningMonth > month)) return false;
    return true;
  };

  const isCurrentMonth = (month) => {
    if (!month) return true;
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth() + 1;
    const [year, monthNum] = month.split('-').map(Number);
    return year === currentYear && monthNum === currentMonth;
  };

  const isHistoricalMonth = (month) => {
    if (!month) return false;
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth() + 1;
    const [year, monthNum] = month.split('-').map(Number);
    if (year < currentYear) return true;
    if (year === currentYear && monthNum < currentMonth) return true;
    return false;
  };

  const shouldIncludeWeekOffInSalary = (month) => {
    if (!month) return false;
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth() + 1;
    const currentDay = today.getDate();
    const [year, monthNum] = month.split('-').map(Number);
    if (year < currentYear) return true;
    if (year === currentYear && monthNum < currentMonth) return true;
    if (year === currentYear && monthNum === currentMonth) {
      return currentDay >= 26;
    }
    return false;
  };

  const filterEmployeesByJoiningDate = useCallback((employees, monthStr) => {
    if (!monthStr || !employees.length) return employees;
    return employees.filter(emp => wasEmployeeEmployedInMonth(emp, monthStr));
  }, []);

  const processLeavesData = useCallback((leavesData, selectedMonth) => {
    const leavesMap = {};
    const [year, monthNum] = (selectedMonth || new Date().toISOString().slice(0, 7)).split('-').map(Number);
    const startOfMonth = new Date(year, monthNum - 1, 1);
    const endOfMonth = new Date(year, monthNum, 0, 23, 59, 59);

    leavesData.forEach(leave => {
      const employeeId = leave.employeeId;
      if (!employeeId) return;

      const leaveStart = new Date(leave.startDate);
      const leaveEnd = new Date(leave.endDate);

      const overlapStart = new Date(Math.max(leaveStart, startOfMonth));
      const overlapEnd = new Date(Math.min(leaveEnd, endOfMonth));
      const currentMonthDays = overlapStart <= overlapEnd
        ? Math.ceil(Math.abs(overlapEnd - overlapStart) / (1000 * 60 * 60 * 24)) + 1
        : 0;

      const safeStartOfMonth = new Date(startOfMonth);
      safeStartOfMonth.setDate(startOfMonth.getDate() - 6);
      const overlapSafeStart = new Date(Math.max(leaveStart, safeStartOfMonth));
      const inExtendedMonth = overlapSafeStart <= overlapEnd;

      if (!leavesMap[employeeId]) {
        leavesMap[employeeId] = {
          CL: 0, SL: 0, EL: 0, COFF: 0, LOP: 0, Other: 0,
          leaveDetails: []
        };
      }

      const leaveType = leave.leaveType || 'Other';

      if (currentMonthDays > 0) {
        if (leavesMap[employeeId][leaveType] !== undefined) {
          leavesMap[employeeId][leaveType] += currentMonthDays;
        } else if (["Casual Leave", "Casual", "casual", "Earned Leave", "Earned", "earned", "Sick Leave", "Sick", "sick", "Comp Off", "comp off"].includes(leaveType)) {
          const typeMap = {
            "Casual Leave": "CL", "Casual": "CL", "casual": "CL",
            "Earned Leave": "EL", "Earned": "EL", "earned": "EL",
            "Sick Leave": "SL", "Sick": "SL", "sick": "SL",
            "Comp Off": "COFF", "comp off": "COFF"
          };
          leavesMap[employeeId][typeMap[leaveType]] += currentMonthDays;
        } else {
          leavesMap[employeeId].Other += currentMonthDays;
        }
      }

      if (inExtendedMonth) {
        leavesMap[employeeId].leaveDetails.push({
          type: leaveType,
          startDate: leave.startDate,
          endDate: leave.endDate,
          days: Math.ceil(Math.abs(leaveEnd - leaveStart) / (1000 * 60 * 60 * 24)) + 1,
          reason: leave.reason || '',
          status: leave.status || 'pending'
        });
      }
    });

    return leavesMap;
  }, []);

  const fetchData = useCallback(async (month = "") => {
    if (isFetchingRef.current) return;
    if (!clientId) return;   // ✅ clientId ready hone tak wait
    isFetchingRef.current = true;

    try {
      setLoading(true);
      setError("");

      const targetMonth = month || selectedMonth;
      const includeWeekOffInSalary = shouldIncludeWeekOffInSalary(targetMonth);
      const isHistorical = isHistoricalMonth(targetMonth);
      const isCurrent = isCurrentMonth(targetMonth);

      const res = await fetch(`${BULK_PAYROLL_API_URL}?month=${targetMonth}&slim=0&clientId=${clientId}`);

      if (!res.ok) {
        throw new Error(`API error: ${res.status}`);
      }

      const json = await res.json();

      if (!json.success) {
        throw new Error(json.message || "Failed to fetch payroll data");
      }

      // ✅ Safety check
      if (!json.data) {
        throw new Error("Backend ne slim=true response bheja hai. URL me slim=0 add karo.");
      }

      const {
        employees: employeesData,
        attendanceByEmployee,
        leavesByEmployee,
        compOffsByEmployee,
        weekOffDatesMap: weekOffMap,
        summaryMap,
        holidays: holidaysData
      } = json.data;

      const daysInMonthValue = json.daysInMonth;

      const employeesForMonth = filterEmployeesByJoiningDate(employeesData, targetMonth);

      const allLeavesArray = [];
      Object.keys(leavesByEmployee).forEach(empId => {
        leavesByEmployee[empId].forEach(l => allLeavesArray.push(l));
      });
      const currentLeavesMap = processLeavesData(allLeavesArray, targetMonth);

      const compOffMap = {};
      Object.keys(compOffsByEmployee).forEach(empId => {
        compOffMap[empId] = compOffsByEmployee[empId].map(co => ({
          date: co.workDate,
          count: co.count || 1,
          reason: co.reason || '',
          workDate: co.workDate,
          _id: co._id
        }));
      });

      setWeekOffDatesMap(weekOffMap);
      setCompOffDatesMap(compOffMap);

      const employeesMap = {};
      employeesForMonth.forEach(emp => {
        employeesMap[emp.employeeId] = {
          salaryPerMonth: emp.salaryPerMonth || 0,
          shiftHours: emp.shiftHours || 9,
          weekOffPerMonth: emp.weekOffPerMonth || 4,
          weekOffDay: emp.weekOffDay || 'Sunday',
          name: emp.name,
          employeeId: emp.employeeId,
          department: emp.department || '',
          designation: emp.role || emp.designation || '',
          joiningDate: emp.joinDate || emp.joiningDate || '',
          bankAccount: emp.bankAccount || '',
          panCard: emp.panCard || '',
          pfNo: emp.pfNo || '',
          uanNo: emp.uanNo || '',
          esicNo: emp.esicNo || '',
          branch: emp.branch || '',
          weekOffType: emp.weekOffType || '0+4',
          _id: emp._id,
          originalSalary: emp.originalSalary || emp.salaryPerMonth,
          basicPay: emp.basicPay || 0,
          hra: emp.hra || 0,
          conveyanceAllowance: emp.conveyanceAllowance || 0,
          medicalAllowance: emp.medicalAllowance || 0,
          performanceAllowance: emp.performanceAllowance || 0,
          specialAllowance: emp.specialAllowance || 0,
          gmc: emp.gmc || 0,
          profTax: emp.profTax || 0,
          otherDeductions: emp.otherDeductions || 0,
          status: emp.status || 'active',
          isActive: emp.isActive !== false
        };
      });

      let approvedOTMapLocal = {};
      try {
        const [year2, monthNum2] = targetMonth.split('-').map(Number);
        const startDate = new Date(year2, monthNum2 - 1, 1);
        const endDate = new Date(year2, monthNum2, 0);

        const otRes = await fetch(`${API_BASE_URL}/employees/allotclaimed?status=approved&clientId=${clientId}`);
        const otData = await otRes.json();

        if (otData.success) {
          const monthClaims = (otData.claims || []).filter(claim => {
            const claimDate = new Date(claim.date);
            return claimDate >= startDate && claimDate <= endDate;
          });

          monthClaims.forEach(claim => {
            const empId = claim.employeeId;
            if (!approvedOTMapLocal[empId]) {
              approvedOTMapLocal[empId] = {
                totalOTHours: 0,
                totalOTAmount: 0,
                count: 0,
                claims: []
              };
            }
            approvedOTMapLocal[empId].totalOTHours += claim.otHours || 0;
            approvedOTMapLocal[empId].totalOTAmount += claim.otAmount || 0;
            approvedOTMapLocal[empId].count += 1;
            approvedOTMapLocal[empId].claims.push(claim);
          });
        }
      } catch (err) {
        console.warn("Failed to fetch approved OT claims:", err);
      }

      const summaryData = Object.values(summaryMap);

      const savedOTMap = (() => {
        try {
          const saved = localStorage.getItem(`otApplied_${targetMonth}`);
          return saved ? JSON.parse(saved) : {};
        } catch { return {}; }
      })();

      const savedManualDeductionMap = (() => {
        try {
          const saved = localStorage.getItem(`manualDeduction_${targetMonth}`);
          return saved ? JSON.parse(saved) : {};
        } catch { return {}; }
      })();

      const savedStatusKey = `payrollStatusMap_${targetMonth}`;
      const savedStatusMap = (() => {
        try {
          const saved = localStorage.getItem(savedStatusKey);
          return saved ? JSON.parse(saved) : {};
        } catch { return {}; }
      })();

      const savedStatusTimeMap = (() => {
        try {
          const saved = localStorage.getItem(`payrollStatusTimeMap_${targetMonth}`);
          return saved ? JSON.parse(saved) : {};
        } catch { return {}; }
      })();

      const savedOTEmpsString = localStorage.getItem("payrollSelectedOTEmployees");
      const savedOTEmps = savedOTEmpsString ? new Set(JSON.parse(savedOTEmpsString)) : new Set();

      const [year, monthNum] = targetMonth.split('-').map(Number);
      const processedSalaries = [];

      for (const emp of employeesForMonth) {
        const cleanEmpId = String(emp.employeeId || "").trim();
        const upperEmpId = cleanEmpId.toUpperCase();
        const summary =
          summaryMap[emp.employeeId] ||
          summaryMap[cleanEmpId] ||
          summaryMap[upperEmpId] ||
          summaryData.find(x => String(x.employeeId || "").trim().toUpperCase() === upperEmpId) ||
          {};

        const deptLower = (emp.department || '').toLowerCase().trim();
        const isConsultant = deptLower.includes("consultant");

        const employeeRole = summary.role || emp.role || emp.designation || '';
        const isMedicalStaff = isMedicalRole(employeeRole);

        const rawAttendance = attendanceByEmployee?.[emp.employeeId];
        const attendanceForEmployee = Array.isArray(rawAttendance)
          ? rawAttendance
          : (rawAttendance && typeof rawAttendance === 'object' ? Object.values(rawAttendance) : []);
        const rawWeekOff = weekOffMap?.[emp.employeeId];
        const weekOffDates = Array.isArray(rawWeekOff)
          ? rawWeekOff
          : (rawWeekOff && typeof rawWeekOff === 'object' ? Object.values(rawWeekOff) : []);

        const attendanceMapForHoliday = new Map();
        attendanceForEmployee.forEach(record => {
          const dateKey = formatDateLocal(record.date || record.checkInTime);
          let hours = 0;
          if (record.totalHours && parseFloat(record.totalHours) > 0) {
            hours = parseFloat(record.totalHours);
          } else if (record.workingHours && parseFloat(record.workingHours) > 0) {
            hours = parseFloat(record.workingHours);
          } else if (record.checkInTime && record.checkOutTime) {
            hours = (new Date(record.checkOutTime) - new Date(record.checkInTime)) / (1000 * 60 * 60);
          }
          if (hours > 0) {
            attendanceMapForHoliday.set(dateKey, hours);
          }
        });

        const weekOffDatesSetForHoliday = new Set(weekOffDates || []);

        const leaveDatesSetForHoliday = new Set();
        const empLeaveDetails = currentLeavesMap[emp.employeeId]?.leaveDetails || [];
        empLeaveDetails.forEach(leave => {
          const s = new Date(leave.startDate);
          const e = new Date(leave.endDate);
          for (let d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) {
            leaveDatesSetForHoliday.add(formatDateLocal(d));
          }
        });

        const employeeHolidayCount = calculateHolidayCountForDepartment(
          holidaysData,
          targetMonth,
          emp.department || '',
          attendanceMapForHoliday,
          weekOffDatesSetForHoliday,
          leaveDatesSetForHoliday
        );

        const employeeHolidayList = getEmployeeHolidaysForMonth(
          holidaysData,
          targetMonth,
          emp.department || ''
        );
        const assignedHolidayDepartments = extractAssignedDepartments(employeeHolidayList);

        const weekOffData = calculateWeekOffData(
          emp.employeeId,
          year,
          monthNum,
          attendanceForEmployee,
          currentLeavesMap,
          weekOffDates,
          emp.shiftHours || 8,
          employeeHolidayCount,
          emp.weekOffPerMonth || 4
        );

        // ✅ API ka record dhundo (sahi numbers isi se lo)
        const apiRecord = (json.records || []).find(r => r.employeeId === emp.employeeId) || {};

        // ✅ STEP 2: salaryForMonth + originalSalary (EK HI BAAR declare)
        let salaryForMonth = apiRecord.salaryPerMonth ?? emp.salaryPerMonth ?? 0;
        let originalSalary = apiRecord.originalSalary ?? emp.originalSalary ?? emp.salaryPerMonth ?? 0;
        let incrementDetails = null;

        // ✅ STEP 3: dailyRate (ab salaryForMonth initialized hai)
        const dailyRate = salaryForMonth > 0 ? salaryForMonth / daysInMonthValue : 0;

        // ✅ present/half days API se lo
        let presentDaysCount = apiRecord.presentDays ?? weekOffData.presentDays ?? summary.presentDays ?? 0;
        let halfDaysCount = apiRecord.halfDayWorking ?? weekOffData.halfDays ?? summary.halfDayWorking ?? 0;
        let totalWorkingDays = apiRecord.totalWorkingDays ?? summary.totalWorkingDays ?? (presentDaysCount + (halfDaysCount * 0.5));

        // ✅ shiftHours API se lo (yehi asli fix hai — 6.5 aayega)
        const backendShiftHours = apiRecord.shiftHours ?? emp.shiftHours ?? 9;

        const earnedWeekOffs = weekOffData.earnedWeekOffs;
        const usedWeekOffs = weekOffData.usedWeekOffs;
        const unearnedAbsentDays = weekOffData.unearnedAbsentDays || 0;
        const workedOnWeekOff = weekOffData.workedOnWeekOff;
        const carryForwardWeekOffs = weekOffData.carryForwardWeekOffs;
        const totalWeekOffDaysInMonth = weekOffData.totalWeekOffDays;

        let defaultWeekOffs = weekOffDates.length || (isConsultant ? 2 : (emp.weekOffPerMonth || 4));




        // let presentDaysCount = weekOffData.presentDays ?? summary.presentDays ?? 0;
        // let halfDaysCount = weekOffData.halfDays ?? summary.halfDayWorking ?? 0;
        // let totalWorkingDays = summary.totalWorkingDays ?? (presentDaysCount + (halfDaysCount * 0.5));

        const fullDayNotWorking = summary.fullDayNotWorking ?? 0;
        const overTimeHours = summary.overTimeHours ?? 0;

        const compOffData = { balance: 0 };
        const employeeCompOffDates = compOffMap[emp.employeeId] || [];
        const totalCompOffDays = employeeCompOffDates.reduce((sum, co) => sum + (co.count || 1), 0);
        const compOffAmount = totalCompOffDays * dailyRate;

        const payablePresentDays = presentDaysCount + (halfDaysCount * 0.5);
        const weekOffsForSalary = usedWeekOffs;

        let calculatedSalary = 0;
        if (salaryForMonth > 0 && daysInMonthValue > 0) {
          if (presentDaysCount === 0 && halfDaysCount === 0 && usedWeekOffs === 0 && totalCompOffDays === 0 && employeeHolidayCount === 0) {
            calculatedSalary = 0;
          } else {
            const effectivePaidDaysRaw =
              payablePresentDays +
              weekOffsForSalary +
              totalCompOffDays +
              employeeHolidayCount;

            const effectivePaidDays = Math.min(effectivePaidDaysRaw, daysInMonthValue);
            calculatedSalary = effectivePaidDays * dailyRate;
          }
        }

        const expectedWorkingDays = Math.max(0, daysInMonthValue - usedWeekOffs);
        const actualDaysWorked = payablePresentDays;
        const prevMonth = getPreviousMonth(targetMonth);
        const prevCarryForwardRaw = prevMonth
          ? parseFloat(localStorage.getItem(getCarryForwardKey(emp.employeeId, prevMonth)) || '0')
          : 0;
        const prevCarryForward = Math.max(0, prevCarryForwardRaw || 0);

        let carryForwardDays = Math.max(0, carryForwardWeekOffs || 0);
        localStorage.setItem(getCarryForwardKey(emp.employeeId, targetMonth), String(carryForwardDays));

        let totalOTHours = overTimeHours || 0;

        let calculatedOTHours = 0;
        attendanceForEmployee.forEach(record => {
          let hoursWorked = 0;
          if (record.hours) {
            hoursWorked = parseFloat(record.hours);
          } else if (record.totalHours) {
            hoursWorked = parseFloat(record.totalHours);
          } else if (record.checkInTime && record.checkOutTime) {
            const checkIn = new Date(record.checkInTime);
            const checkOut = new Date(record.checkOutTime);
            hoursWorked = (checkOut - checkIn) / (1000 * 60 * 60);
          }
          if (hoursWorked > backendShiftHours) {
            calculatedOTHours += (hoursWorked - backendShiftHours);
          }
        });

        if (totalOTHours === 0 && calculatedOTHours > 0) {
          totalOTHours = calculatedOTHours;
        }

        totalOTHours = Number(totalOTHours.toFixed(2));

        const approvedOTData = approvedOTMapLocal[emp.employeeId] || { totalOTAmount: 0, totalOTHours: 0 };
        const approvedOTAmount = approvedOTData.totalOTAmount || 0;
        const approvedOTHours = approvedOTData.totalOTHours || 0;

        const baseCalculatedSalary = Math.round(calculatedSalary);
        const dashboardOTHours = savedOTMap[emp.employeeId] !== undefined ? savedOTMap[emp.employeeId] : null;

        let finalOTAmount = 0;
        let otSource = 'none';

        if (approvedOTAmount > 0) {
          finalOTAmount = approvedOTAmount;
          otSource = 'approved';
        } else if (dashboardOTHours !== null && dashboardOTHours > 0) {
          const multiplier = 2;
          const shiftHours = emp.shiftHours || 8;
          // ✅ NEW
          const otRatePerHour = backendShiftHours > 0 ? dailyRate / backendShiftHours : 0;
          finalOTAmount = dashboardOTHours * otRatePerHour * multiplier;
          otSource = 'dashboard';
        } else {
          const isApprovedInOTPage = localStorage.getItem(`otStatus_${emp.employeeId}_${targetMonth}`) === "approved";

          if (totalOTHours > 0 && (savedOTEmps.has(emp.employeeId) || isApprovedInOTPage)) {
            const multiplier = Number(localStorage.getItem(`otMultiplier_${emp.employeeId}_${targetMonth}`)) || 2;
            const shiftHours = emp.shiftHours || 8;
            const otRatePerHour = shiftHours > 0 ? dailyRate / shiftHours : 0;
            finalOTAmount = totalOTHours * otRatePerHour * multiplier;
            otSource = 'manual';
          }
        }

        const manualEntry = savedManualDeductionMap[emp.employeeId] || { amount: 0, reason: '' };
        const manualDeductionAmount = manualEntry.amount || 0;
        const manualDeductionReason = manualEntry.reason || '';

        const finalPay = Math.max(0, Math.round(baseCalculatedSalary + finalOTAmount - manualDeductionAmount));
        const isInactive = isEmployeeHidden(emp);
        const holidayAmount = Math.round(employeeHolidayCount * dailyRate);

        const totalPaidDays = payablePresentDays + weekOffsForSalary + totalCompOffDays + employeeHolidayCount;
        const lopDays = Math.max(0, daysInMonthValue - totalPaidDays);
        const lopAmount = Math.round(lopDays * dailyRate);
        const halfDayDeductionAmount = Math.round(halfDaysCount * 0.5 * dailyRate);

        const gmcAmount = emp.gmc || 0;
        const profTax = emp.profTax || 0;
        const otherDeductions = emp.otherDeductions || 0;

        const totalDeductions =
          lopAmount +
          halfDayDeductionAmount +
          gmcAmount +
          profTax +
          otherDeductions +
          manualDeductionAmount;

        // ✅ NAYA CODE
        const cachedStatus = savedStatusMap[emp.employeeId] || savedStatusMap[cleanEmpId] || savedStatusMap[upperEmpId];
        let paymentStatus = summary.paymentStatus || cachedStatus || "Pending";

        // Agar localStorage me manually status update hua hai, toh usko priority do
        if (cachedStatus) {
          paymentStatus = cachedStatus;
        }

        const dbStatusTime = summary.statusUpdatedAt || summary.updatedAt || null;
        const localStatusTime = savedStatusTimeMap[emp.employeeId] || savedStatusTimeMap[cleanEmpId] || savedStatusTimeMap[upperEmpId] || null;
        const statusUpdatedAt = dbStatusTime || localStatusTime || null;

        if (dbStatusTime) {
          savedStatusTimeMap[emp.employeeId] = dbStatusTime;
          savedStatusTimeMap[cleanEmpId] = dbStatusTime;
          savedStatusTimeMap[upperEmpId] = dbStatusTime;
        }

        processedSalaries.push({
          employeeId: emp.employeeId,
          name: emp.name,
          department: emp.department || "Other",
          designation: employeeRole,
          role: employeeRole,

          presentDays: presentDaysCount,
          halfDayWorking: halfDaysCount,
          workingDays: totalWorkingDays,
          fullDayNotWorking: fullDayNotWorking,

          totalOtHours: totalOTHours,
          otAppliedHours: dashboardOTHours,
          otHours: totalOTHours,
          otAmount: Math.round(finalOTAmount),
          hourlyRate: (emp.shiftHours && emp.shiftHours > 0) ? dailyRate / emp.shiftHours : 0,
          shiftHours: backendShiftHours,
          otSource: otSource,
          hasApprovedOT: approvedOTAmount > 0,
          approvedOTAmount: approvedOTAmount,
          approvedOTHours: approvedOTHours,

          salaryPerMonth: salaryForMonth,
          currentSalary: emp.salaryPerMonth,
          originalSalary: originalSalary,
          salaryPerDay: dailyRate,
          calculatedSalary: baseCalculatedSalary,
          baseCalculatedSalary: baseCalculatedSalary,
          finalPay: finalPay,

          basicPay: emp.basicPay || 0,
          hra: emp.hra || 0,
          conveyanceAllowance: emp.conveyanceAllowance || 0,
          medicalAllowance: emp.medicalAllowance || 0,
          performanceAllowance: emp.performanceAllowance || 0,
          specialAllowance: emp.specialAllowance || 0,
          totalEarnings: (emp.basicPay || 0) + (emp.hra || 0) + (emp.conveyanceAllowance || 0) + (emp.medicalAllowance || 0) + (emp.performanceAllowance || 0) + (emp.specialAllowance || 0),

          earnedWeekOffs: earnedWeekOffs,
          usedWeekOffs: usedWeekOffs,
          unearnedAbsentDays: unearnedAbsentDays,
          workedOnWeekOff: workedOnWeekOff,
          carryForwardWeekOffs: carryForwardWeekOffs,
          weekOffs: weekOffsForSalary,
          defaultWeekOffs: defaultWeekOffs,
          totalWeekOffDays: totalWeekOffDaysInMonth,
          maxAllowedWeekOffs: weekOffData.maxAllowedWeekOffs,

          weekOffDay: emp.weekOffDay,
          weekOffDates: weekOffDates,
          usedWeekOffDates: weekOffData.usedWeekOffDates || [],
          workedOnWeekOffDates: weekOffData.workedOnWeekOffDates || [],
          weeklyBreakdown: weekOffData.weeklyBreakdown,

          compOffDates: employeeCompOffDates,
          compOffDays: totalCompOffDays,
          compOffAmount: Math.round(compOffAmount),

          holidayCount: employeeHolidayCount,
          holidayAmount: holidayAmount,
          holidayList: employeeHolidayList.map(h => ({
            name: h.name,
            fromDate: h.fromDate,
            toDate: h.toDate,
            type: h.type,
            departments: Array.isArray(h.departments) && h.departments.length > 0
              ? h.departments
              : (h.department ? h.department.split(",").map(d => d.trim()).filter(Boolean) : ["All"])
          })),
          assignedHolidayDepartments: assignedHolidayDepartments,

          lopDays: lopDays,
          lopAmount: lopAmount,
          halfDayDeduction: halfDayDeductionAmount,
          gmcAmount: gmcAmount,
          profTax: profTax,
          otherDeductions: otherDeductions,
          manualDeduction: manualDeductionAmount,
          manualDeductionReason: manualDeductionReason,
          deductions: totalDeductions,

          monthDays: daysInMonthValue,
          includeWeekOffInSalary: includeWeekOffInSalary,
          isHistoricalMonth: isHistorical,
          isCurrentMonth: isCurrent,
          isMedicalStaff: isMedicalStaff,
          incrementDetails: incrementDetails,
          _id: emp._id,

          expectedWorkingDays: expectedWorkingDays,
          payablePresentDays: payablePresentDays,
          carryForwardDays: carryForwardDays,
          carryForwardFromPrev: prevCarryForward,

          isInactive: isInactive,
          paymentStatus: paymentStatus,
          isProcessed: paymentStatus === "Paid",
          statusUpdatedAt: statusUpdatedAt
        });
      }

      try {
        localStorage.setItem(`payrollStatusTimeMap_${targetMonth}`, JSON.stringify(savedStatusTimeMap));
      } catch (e) { }

      setRecords(processedSalaries);
    } catch (err) {
      console.error("ERROR Loading Dashboard Data:", err);
      setError(err.message);
    } finally {
      setLoading(false);
      isFetchingRef.current = false;
    }
  }, [selectedMonth, filterEmployeesByJoiningDate, processLeavesData, clientId]);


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

    console.log("✅ PayrollDashboard clientId:", cid);
    if (cid) setClientId(cid);
  }, []);

  useEffect(() => {
    if (clientId) fetchData(selectedMonth);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMonth, clientId]);

  const initiateStatusToggle = (employee) => {
    const newStatus = employee.paymentStatus === "Paid" ? "Pending" : "Paid";
    setConfirmStatusModal({
      isOpen: true,
      employeeId: employee.employeeId,
      employeeName: employee.name,
      currentStatus: employee.paymentStatus,
      newStatus: newStatus
    });
  };

  const executeStatusToggle = async () => {
    const { employeeId, newStatus } = confirmStatusModal;
    if (!employeeId) return;

    setConfirmStatusModal({ isOpen: false, employeeId: null, employeeName: null, currentStatus: null, newStatus: null });

    const cleanEmpId = String(employeeId).trim();
    const upperEmpId = cleanEmpId.toUpperCase();
    const currentTimestamp = new Date().toISOString();

    const savedStatusKey = `payrollStatusMap_${selectedMonth}`;
    const savedStatusTimeKey = `payrollStatusTimeMap_${selectedMonth}`;

    let localStatusMap = {};
    try {
      localStatusMap = JSON.parse(localStorage.getItem(savedStatusKey) || "{}");
    } catch (e) { localStatusMap = {}; }
    localStatusMap[employeeId] = newStatus;
    localStatusMap[cleanEmpId] = newStatus;
    localStatusMap[upperEmpId] = newStatus;
    try {
      localStorage.setItem(savedStatusKey, JSON.stringify(localStatusMap));
    } catch (e) { console.warn("Failed to save status to localStorage", e); }

    let localStatusTimeMap = {};
    try {
      localStatusTimeMap = JSON.parse(localStorage.getItem(savedStatusTimeKey) || "{}");
    } catch (e) { localStatusTimeMap = {}; }
    localStatusTimeMap[employeeId] = currentTimestamp;
    localStatusTimeMap[cleanEmpId] = currentTimestamp;
    localStatusTimeMap[upperEmpId] = currentTimestamp;
    try {
      localStorage.setItem(savedStatusTimeKey, JSON.stringify(localStatusTimeMap));
    } catch (e) { console.warn("Failed to save status time to localStorage", e); }

    setRecords(prev => prev.map(rec =>
      (rec.employeeId === employeeId || String(rec.employeeId || "").trim().toUpperCase() === upperEmpId)
        ? { ...rec, paymentStatus: newStatus, isProcessed: newStatus === "Paid", statusUpdatedAt: currentTimestamp }
        : rec
    ));

    try {
      const response = await fetch(`${API_BASE_URL}/attendancesummary/updatePayroll`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: cleanEmpId,
          month: selectedMonth,
          paymentStatus: newStatus,
          statusUpdatedAt: currentTimestamp
        })
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        console.warn("Backend status update notice:", result?.message);
      }
    } catch (e) {
      console.error("Backend error updating status:", e);
    }
  };

  const activeRecords = records.filter(record => {
    if (filterStatus === "active") return !record.isInactive;
    if (filterStatus === "inactive") return record.isInactive;
    return true;
  });

  const totalEmployeesCount = activeRecords.length;
  const processedRecords = activeRecords.filter(r => r.paymentStatus === "Paid");
  const pendingRecords = activeRecords.filter(r => r.paymentStatus === "Pending");

  const totalGrossPayroll = activeRecords.reduce((sum, emp) => sum + emp.finalPay, 0);
  const totalNetPay = activeRecords.filter(r => r.paymentStatus === "Paid").reduce((sum, emp) => sum + emp.finalPay, 0);
  const totalPendingAmount = activeRecords.filter(r => r.paymentStatus === "Pending").reduce((sum, emp) => sum + emp.finalPay, 0);
  const totalDeductions = activeRecords.reduce((sum, emp) => sum + emp.deductions, 0);

  const totalBasic = activeRecords.reduce((sum, emp) => sum + emp.basicPay, 0);
  const totalHra = activeRecords.reduce((sum, emp) => sum + emp.hra, 0);
  const totalConveyance = activeRecords.reduce((sum, emp) => sum + emp.conveyanceAllowance, 0);
  const totalMedical = activeRecords.reduce((sum, emp) => sum + emp.medicalAllowance, 0);
  const totalPerformance = activeRecords.reduce((sum, emp) => sum + emp.performanceAllowance, 0);
  const totalSpecial = activeRecords.reduce((sum, emp) => sum + emp.specialAllowance, 0);
  const totalAllowances = totalConveyance + totalMedical + totalPerformance + totalSpecial;
  const totalHolidayAmount = activeRecords.reduce((sum, emp) => sum + emp.holidayAmount, 0);
  const totalOT = activeRecords.reduce((sum, emp) => sum + emp.otAmount, 0);
  const totalCompOffDays = activeRecords.reduce((sum, emp) => sum + (emp.compOffDays || 0), 0);
  const totalCompOffAmount = activeRecords.reduce((sum, emp) => sum + (emp.compOffAmount || 0), 0);

  const totalLOP = activeRecords.reduce((sum, emp) => sum + emp.lopAmount, 0);
  const totalHalfDayDed = activeRecords.reduce((sum, emp) => sum + emp.halfDayDeduction, 0);
  const totalGMC = activeRecords.reduce((sum, emp) => sum + emp.gmcAmount, 0);
  const totalProfTax = activeRecords.reduce((sum, emp) => sum + emp.profTax, 0);
  const totalOtherDed = activeRecords.reduce((sum, emp) => sum + emp.otherDeductions, 0);
  const totalManualDeduction = activeRecords.reduce((sum, emp) => sum + (emp.manualDeduction || 0), 0);

  const totalPresentDays = activeRecords.reduce((sum, emp) => sum + emp.presentDays, 0);
  const totalLeavesDays = activeRecords.reduce((sum, emp) => sum + emp.halfDayWorking * 0.5, 0);
  const totalWeekoffs = activeRecords.reduce((sum, emp) => sum + emp.weekOffs, 0);
  const totalOTHours = activeRecords.reduce((sum, emp) => sum + emp.otHours, 0);

  const filteredEmployeesList = activeRecords.filter(emp => {
    const matchesSearch = !searchTerm ||
      emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.employeeId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = filterDepartment === "All" || emp.department === filterDepartment;
    return matchesSearch && matchesDept;
  });

  // ✅ PAGINATION DERIVED VALUES (NEW)
  const totalPages = Math.max(1, Math.ceil(filteredEmployeesList.length / itemsPerPage));
  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const paginatedEmployees = filteredEmployeesList.slice(indexOfFirst, indexOfLast);

  // ✅ Reset to page 1 when filters/search change (NEW)
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterDepartment, filterStatus, selectedMonth]);

  // ✅ Clamp currentPage if it goes out of bounds (NEW)
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const uniqueDepts = Array.from(new Set(records.map(r => r.department))).filter(Boolean);

  const processedPercentage = totalEmployeesCount > 0
    ? Math.round((processedRecords.length / totalEmployeesCount) * 100)
    : 0;

  const grandGross = totalBasic + totalHra + totalAllowances + totalHolidayAmount + totalOT + totalCompOffAmount;

  // ── 1. Status Analytics ──
  const statusAnalytics = useMemo(() => {
    const total = activeRecords.length;
    if (total === 0) {
      return {
        total: 0,
        completed: 0,
        completedPct: "0.0",
        inProgress: 0,
        inProgressPct: "0.0",
        delayed: 0,
        delayedPct: "0.0",
        notStarted: 0,
        notStartedPct: "0.0",
        donutData: []
      };
    }

    const completedList = activeRecords.filter(e => e.paymentStatus === "Paid");
    const completedIds = new Set(completedList.map(e => e.employeeId));

    const notStartedList = activeRecords.filter(e => !completedIds.has(e.employeeId) && ((e.finalPay || 0) === 0 || (e.presentDays || 0) === 0 || e.status === "Inactive"));
    const notStartedIds = new Set(notStartedList.map(e => e.employeeId));

    const delayedList = activeRecords.filter(e => !completedIds.has(e.employeeId) && !notStartedIds.has(e.employeeId) && ((e.manualDeduction || 0) > 0 || (e.lopDays || 0) >= 5));
    const delayedIds = new Set(delayedList.map(e => e.employeeId));

    const inProgressList = activeRecords.filter(e => !completedIds.has(e.employeeId) && !notStartedIds.has(e.employeeId) && !delayedIds.has(e.employeeId));

    const c = completedList.length;
    const ip = inProgressList.length;
    const d = delayedList.length;
    const ns = notStartedList.length;

    const cPct = ((c / total) * 100).toFixed(1);
    const ipPct = ((ip / total) * 100).toFixed(1);
    const dPct = ((d / total) * 100).toFixed(1);
    const nsPct = ((ns / total) * 100).toFixed(1);

    const donutData = [
      { name: "Salary Paid", value: c, color: "#10b981", pct: cPct },
      { name: "Salary Pending", value: ip, color: "#f59e0b", pct: ipPct },
      { name: "With Deductions", value: d, color: "#ef4444", pct: dPct },
      { name: "On Hold", value: ns, color: "#3b82f6", pct: nsPct },
    ].filter(item => item.value > 0);

    return {
      total,
      completed: c,
      completedPct: cPct,
      inProgress: ip,
      inProgressPct: ipPct,
      delayed: d,
      delayedPct: dPct,
      notStarted: ns,
      notStartedPct: nsPct,
      donutData: donutData.length > 0 ? donutData : [{ name: "Salary Pending", value: total, color: "#f59e0b", pct: "100.0" }]
    };
  }, [activeRecords]);

  // ── 2. Budget Utilization % ──
  const budgetUtilization = totalGrossPayroll > 0
    ? ((totalNetPay / totalGrossPayroll) * 100).toFixed(1)
    : "0.0";

  // ── 3. Department Analytics ──
  const departmentBarData = useMemo(() => {
    const map = {};
    activeRecords.forEach(emp => {
      const dept = emp.department || "General";
      if (!map[dept]) {
        map[dept] = { name: dept, budget: 0, spent: 0, count: 0, paidCount: 0 };
      }
      map[dept].budget += (emp.finalPay || 0);
      map[dept].count += 1;
      if (emp.paymentStatus === "Paid") {
        map[dept].spent += (emp.finalPay || 0);
        map[dept].paidCount += 1;
      }
    });
    return Object.values(map)
      .sort((a, b) => b.budget - a.budget)
      .slice(0, 6);
  }, [activeRecords]);

  // ── 4. Progress Items ──
  const progressItems = useMemo(() => {
    const map = {};
    activeRecords.forEach(emp => {
      const dept = emp.department || "General";
      if (!map[dept]) {
        map[dept] = { name: dept, budget: 0, spent: 0, count: 0, paidCount: 0 };
      }
      map[dept].budget += (emp.finalPay || 0);
      map[dept].count += 1;
      if (emp.paymentStatus === "Paid") {
        map[dept].spent += (emp.finalPay || 0);
        map[dept].paidCount += 1;
      }
    });

    const deptList = Object.values(map).sort((a, b) => b.budget - a.budget);

    if (deptList.length >= 3) {
      return deptList.slice(0, 8).map(d => ({
        name: d.name,
        progress: d.budget > 0 ? Math.min(100, Math.round((d.spent / d.budget) * 100)) : (d.paidCount === d.count && d.count > 0 ? 100 : 0)
      }));
    }

    const roleMap = {};
    activeRecords.forEach(emp => {
      const key = emp.designation || emp.role || emp.department || emp.name;
      if (!roleMap[key]) {
        roleMap[key] = { name: key, budget: 0, spent: 0, count: 0, paidCount: 0 };
      }
      roleMap[key].budget += (emp.finalPay || 0);
      roleMap[key].count += 1;
      if (emp.paymentStatus === "Paid") {
        roleMap[key].spent += (emp.finalPay || 0);
        roleMap[key].paidCount += 1;
      }
    });

    return Object.values(roleMap).sort((a, b) => b.budget - a.budget).slice(0, 8).map(r => ({
      name: r.name,
      progress: r.budget > 0 ? Math.min(100, Math.round((r.spent / r.budget) * 100)) : (r.paidCount === r.count && r.count > 0 ? 100 : 0)
    }));
  }, [activeRecords]);

  const formatK = (val) => {
    if (!val || val === 0) return "0";
    if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) {
      const k = val / 1000;
      return `${k >= 10 ? Math.round(k) : k.toFixed(1)}K`;
    }
    return `${val}`;
  };

  const formatStatusTime = (isoString) => {
    if (!isoString) return "-";
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return "-";
    return d.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800 text-white p-3 rounded-lg shadow-lg text-xs border border-slate-700">
          <p className="font-bold mb-1">{label}</p>
          {payload.map((p, idx) => (
            <p key={idx} style={{ color: p.color }}>
              {p.name}: ₹{p.value.toLocaleString()}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // ✅ Helper: page numbers to display (with ellipsis) (NEW)
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible + 2) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      let start = Math.max(2, currentPage - 1);
      let end = Math.min(totalPages - 1, currentPage + 1);

      if (currentPage <= 3) {
        start = 2;
        end = Math.min(totalPages - 1, maxVisible);
      } else if (currentPage >= totalPages - 2) {
        start = Math.max(2, totalPages - maxVisible + 1);
        end = totalPages - 1;
      }

      if (start > 2) pages.push("...");
      for (let i = start; i <= end; i++) pages.push(i);
      if (end < totalPages - 1) pages.push("...");

      pages.push(totalPages);
    }

    return pages;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <div className="text-sm font-semibold text-indigo-600">Loading Dashboard...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="p-6 text-red-600 bg-red-50 border border-red-200 rounded-xl max-w-md text-center">
          <FaExclamationTriangle className="text-3xl mx-auto mb-3" />
          <p className="font-bold mb-1">Error Loading Data</p>
          <p className="text-xs mb-4">{error}</p>
          <button onClick={() => fetchData(selectedMonth)} className="px-4 py-2 text-sm text-white bg-red-600 rounded-lg hover:bg-red-700 transition">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 bg-[#f8fafc] min-h-screen font-sans text-slate-800 space-y-6">

      {/* ── HEADER SECTION ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="emp-dash__greeting text-lg sm:text-xl font-bold whitespace-nowrap">
            Payroll <span>Dashboard</span>
          </h1>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1 shadow-xs text-xs font-semibold">
            <button
              onClick={() => setFilterStatus("all")}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${filterStatus === "all" ? "bg-slate-900 text-white shadow-xs" : "text-slate-600 hover:bg-slate-50"
                }`}
            >
              All ({records.length})
            </button>
            <button
              onClick={() => setFilterStatus("active")}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${filterStatus === "active" ? "bg-emerald-600 text-white shadow-xs" : "text-slate-600 hover:bg-slate-50"
                }`}
            >
              Active
            </button>
            <button
              onClick={() => setFilterStatus("inactive")}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${filterStatus === "inactive" ? "bg-rose-600 text-white shadow-xs" : "text-slate-600 hover:bg-slate-50"
                }`}
            >
              Inactive
            </button>
          </div>

          <div className="relative inline-flex items-center bg-white border border-slate-200/90 rounded-xl px-3 py-1.5 shadow-xs text-xs font-bold text-slate-700">
            <FaCalendarAlt className="text-slate-400 mr-2 text-xs" />
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="border-none outline-none focus:ring-0 bg-transparent text-slate-800 cursor-pointer font-bold text-xs"
              title="Select Month"
            />
          </div>

          {/* <button
            type="button"
            onClick={() => fetchData(selectedMonth)}
            className="p-2 bg-white text-slate-600 hover:bg-slate-50 border border-slate-200 rounded-xl shadow-xs transition-colors cursor-pointer"
            title="Refresh Data"
          >
            <FiRefreshCw className="text-xs" />
          </button> */}

          <button
            onClick={() => navigate("/payroll")}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition shadow-xs cursor-pointer"
          >
            <FiCreditCard className="text-xs" />
            <span>Payroll Hub</span>
          </button>
        </div>
      </div>

      {/* ── ROW 1: 8 KPI CARDS ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">

        <div className="bg-white p-3 rounded-xl border border-slate-200/90 shadow-2xs flex flex-col justify-between hover:shadow-xs transition-all">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">TOTAL EMPLOYEES</span>
          <div className="flex items-center gap-2.5 mt-2">
            <div className="w-8 h-8 rounded-lg bg-[#10b981] text-white flex items-center justify-center flex-shrink-0 shadow-2xs">
              <FiUsers className="text-sm" />
            </div>
            <span className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {statusAnalytics.total}
            </span>
          </div>
        </div>

        <div className="bg-white p-3 rounded-xl border border-slate-200/90 shadow-2xs flex flex-col justify-between hover:shadow-xs transition-all">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">SALARY PAID</span>
          <div className="flex items-center gap-2.5 mt-2">
            <div className="w-8 h-8 rounded-full bg-[#10b981] text-white flex items-center justify-center flex-shrink-0 shadow-2xs">
              <FaCheck className="text-xs" />
            </div>
            <div className="leading-tight">
              <div className="text-xl sm:text-2xl font-bold text-slate-900">{statusAnalytics.completed}</div>
              <div className="text-[10px] font-semibold text-emerald-600">{statusAnalytics.completedPct}%</div>
            </div>
          </div>
        </div>

        <div className="bg-white p-3 rounded-xl border border-slate-200/90 shadow-2xs flex flex-col justify-between hover:shadow-xs transition-all">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">SALARY PENDING</span>
          <div className="flex items-center gap-2.5 mt-2">
            <div className="w-8 h-8 rounded-full bg-[#f59e0b] text-white flex items-center justify-center flex-shrink-0 shadow-2xs">
              <FaClock className="text-xs" />
            </div>
            <div className="leading-tight">
              <div className="text-xl sm:text-2xl font-bold text-slate-900">{statusAnalytics.inProgress}</div>
              <div className="text-[10px] font-semibold text-amber-600">{statusAnalytics.inProgressPct}%</div>
            </div>
          </div>
        </div>

        <div className="bg-white p-3 rounded-xl border border-slate-200/90 shadow-2xs flex flex-col justify-between hover:shadow-xs transition-all">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">ON HOLD / INACTIVE</span>
          <div className="flex items-center gap-2.5 mt-2">
            <div className="w-8 h-8 rounded-full bg-[#3b82f6] text-white flex items-center justify-center flex-shrink-0 shadow-2xs">
              <FaPlay className="text-[10px] ml-0.5" />
            </div>
            <div className="leading-tight">
              <div className="text-xl sm:text-2xl font-bold text-slate-900">{statusAnalytics.notStarted}</div>
              <div className="text-[10px] font-semibold text-blue-600">{statusAnalytics.notStartedPct}%</div>
            </div>
          </div>
        </div>

        <div className="bg-white p-3 rounded-xl border border-slate-200/90 shadow-2xs flex flex-col justify-between hover:shadow-xs transition-all">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">WITH DEDUCTIONS</span>
          <div className="flex items-center gap-2.5 mt-2">
            <div className="w-8 h-8 rounded-full bg-[#ef4444] text-white flex items-center justify-center flex-shrink-0 shadow-2xs">
              <FaExclamationTriangle className="text-xs" />
            </div>
            <div className="leading-tight">
              <div className="text-xl sm:text-2xl font-bold text-slate-900">{statusAnalytics.delayed}</div>
              <div className="text-[10px] font-semibold text-rose-600">{statusAnalytics.delayedPct}%</div>
            </div>
          </div>
        </div>

        <div className="bg-white p-3 rounded-xl border border-slate-200/90 shadow-2xs flex flex-col justify-between hover:shadow-xs transition-all">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">GROSS PAYROLL</span>
          <div className="flex items-center gap-2.5 mt-2">
            <div className="w-8 h-8 rounded-lg bg-[#10b981] text-white flex items-center justify-center flex-shrink-0 shadow-2xs">
              <FaWallet className="text-xs" />
            </div>
            <span className="text-xs sm:text-sm font-bold text-slate-900 truncate" title={`₹${totalGrossPayroll.toLocaleString()}`}>
              ₹{totalGrossPayroll.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="bg-white p-3 rounded-xl border border-slate-200/90 shadow-2xs flex flex-col justify-between hover:shadow-xs transition-all">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">NET DISBURSED</span>
          <div className="flex items-center gap-2.5 mt-2">
            <div className="w-8 h-8 rounded-lg bg-[#3b82f6] text-white flex items-center justify-center flex-shrink-0 shadow-2xs">
              <FaMoneyBillWave className="text-xs" />
            </div>
            <span className="text-xs sm:text-sm font-bold text-slate-900 truncate" title={`₹${totalNetPay.toLocaleString()}`}>
              ₹{totalNetPay.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="bg-white p-2.5 rounded-xl border border-slate-200/90 shadow-2xs flex flex-col items-center justify-between text-center hover:shadow-xs transition-all">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">DISBURSEMENT %</span>
          <div className="w-12 h-12 my-0.5 relative flex items-center justify-center">
            <svg className="w-12 h-12 -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-slate-100"
                strokeWidth="3.8"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="text-[#10b981]"
                strokeDasharray={`${Math.min(100, Math.max(0, parseFloat(budgetUtilization)))}, 100`}
                strokeWidth="3.8"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[10px] font-black text-slate-900 leading-none">
                {budgetUtilization}%
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* ── ROW 2: 3 ANALYTICS CARDS ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">

        <div className="lg:col-span-4 bg-white p-4 sm:p-5 rounded-xl border border-slate-200/90 shadow-2xs flex flex-col justify-between">
          <h3 className="text-xs sm:text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">
            PAYROLL STATUS
          </h3>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 my-auto">
            <div className="w-[145px] h-[145px] relative flex-shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusAnalytics.donutData}
                    cx="50%"
                    cy="50%"
                    innerRadius={42}
                    outerRadius={68}
                    paddingAngle={2}
                    dataKey="value"
                    stroke="#ffffff"
                    strokeWidth={2}
                  >
                    {statusAnalytics.donutData.map((entry, index) => (
                      <Cell key={`donut-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val, name, props) => [`${val} staff (${props.payload.pct}%)`, name]}
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 8, color: '#fff', fontSize: 11 }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight">
                  {statusAnalytics.completedPct}%
                </span>
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                  Disbursed
                </span>
              </div>
            </div>

            <div className="flex-1 space-y-2.5 text-xs w-full pl-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#10b981] flex-shrink-0" />
                  <span className="font-semibold text-slate-700">Salary Paid</span>
                </div>
                <span className="font-bold text-slate-900">
                  {statusAnalytics.completed} <span className="font-normal text-slate-400">({statusAnalytics.completedPct}%)</span>
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b] flex-shrink-0" />
                  <span className="font-semibold text-slate-700">Salary Pending</span>
                </div>
                <span className="font-bold text-slate-900">
                  {statusAnalytics.inProgress} <span className="font-normal text-slate-400">({statusAnalytics.inProgressPct}%)</span>
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444] flex-shrink-0" />
                  <span className="font-semibold text-slate-700">With Deductions</span>
                </div>
                <span className="font-bold text-slate-900">
                  {statusAnalytics.delayed} <span className="font-normal text-slate-400">({statusAnalytics.delayedPct}%)</span>
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#3b82f6] flex-shrink-0" />
                  <span className="font-semibold text-slate-700">On Hold / Inactive</span>
                </div>
                <span className="font-bold text-slate-900">
                  {statusAnalytics.notStarted} <span className="font-normal text-slate-400">({statusAnalytics.notStartedPct}%)</span>
                </span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 mt-2">
            <span>Disbursed Clearance</span>
            <span className="font-bold text-emerald-600">{statusAnalytics.completedPct}%</span>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white p-4 sm:p-5 rounded-xl border border-slate-200/90 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 uppercase tracking-wider">
              GROSS vs NET PAYROLL
            </h3>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#10b981]" />
                <span className="text-[11px] text-slate-600">Gross Payroll (₹)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#3b82f6]" />
                <span className="text-[11px] text-slate-600">Net Disbursed (₹)</span>
              </div>
            </div>
          </div>

          <div className="h-56 w-full my-auto">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentBarData} margin={{ top: 20, right: 10, left: -15, bottom: 5 }} barGap={3}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="name"
                  stroke="#64748b"
                  fontSize={10}
                  tickLine={false}
                  axisLine={{ stroke: '#cbd5e1' }}
                  interval={0}
                />
                <YAxis
                  stroke="#64748b"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={formatK}
                />
                <Tooltip
                  formatter={(val, name) => [`₹${Number(val).toLocaleString()}`, name === "budget" ? "Gross Payroll" : "Net Disbursed"]}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 8, color: '#fff', fontSize: 11 }}
                />
                <Bar dataKey="budget" name="Gross Payroll" fill="#10b981" radius={[3, 3, 0, 0]}>
                  <LabelList dataKey="budget" position="top" formatter={formatK} style={{ fontSize: 9, fontWeight: 700, fill: '#0f172a' }} />
                </Bar>
                <Bar dataKey="spent" name="Net Disbursed" fill="#3b82f6" radius={[3, 3, 0, 0]}>
                  <LabelList dataKey="spent" position="top" formatter={formatK} style={{ fontSize: 9, fontWeight: 700, fill: '#2563eb' }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Active Departments</span>
            <span className="font-bold text-slate-700">{departmentBarData.length} Units</span>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white p-4 sm:p-5 rounded-xl border border-slate-200/90 shadow-2xs flex flex-col justify-between">
          <h3 className="text-xs sm:text-sm font-bold text-slate-900 uppercase tracking-wider mb-2">
            DEPARTMENT DISBURSEMENT (%)
          </h3>

          <div className="space-y-2 py-1 max-h-[190px] overflow-y-auto pr-1 my-auto">
            {progressItems.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2 text-xs">
                <span className="w-28 sm:w-32 truncate text-[11px] font-semibold text-slate-700" title={item.name}>
                  {item.name}
                </span>
                <div className="flex-1 bg-slate-100 rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-[#10b981] h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(item.progress, 100)}%` }}
                  />
                </div>
                <span className="w-9 text-right text-[11px] font-bold text-slate-800">
                  {item.progress}%
                </span>
              </div>
            ))}
            {progressItems.length === 0 && (
              <p className="text-xs text-slate-400 py-4 text-center">No progress items to display</p>
            )}
          </div>

          <div className="flex justify-between text-[10px] font-semibold text-slate-400 pt-2 border-t border-slate-100 pl-28 sm:pl-32 pr-9">
            <span>0%</span>
            <span>25%</span>
            <span>50%</span>
            <span>75%</span>
            <span>100%</span>
          </div>
        </div>

      </div>

      {/* ── ROW 3: TABLE BANNER & DETAILS TABLE ── */}
      <div id="table-section" className="space-y-0">
        <div className="bg-[#10b981] text-white py-2.5 px-4 rounded-t-xl text-center font-bold tracking-wider text-xs sm:text-sm uppercase shadow-xs">
          EMPLOYEE PAYROLL DETAILS
        </div>

        <div className="bg-white rounded-b-xl shadow-xs border-x border-b border-slate-200/90 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900 font-sans">Employee Payroll Details</h3>
              <span className="text-[11px] font-semibold text-slate-400">
                ({filteredEmployeesList.length} of {activeRecords.length} records)
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <div className="relative">
                <FaSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-[10px]" />
                <input
                  type="text"
                  placeholder="Search employee..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-7 pr-3 py-1.5 text-xs border rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
                />
              </div>

              <select
                value={filterDepartment}
                onChange={(e) => setFilterDepartment(e.target.value)}
                className="border rounded-lg text-xs p-1.5 text-slate-600 bg-white cursor-pointer outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                <option value="All">All Departments</option>
                {uniqueDepts.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse min-w-[1400px]">
              <thead>
                <tr className="bg-slate-50 border-y border-slate-200">
                  <th className="py-3 px-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">Employee</th>
                  <th className="py-3 px-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">Department</th>
                  <th className="py-3 px-3 text-center text-[11px] font-bold text-slate-500 uppercase tracking-wider">Present</th>
                  <th className="py-3 px-3 text-center text-[11px] font-bold text-slate-500 uppercase tracking-wider">Half</th>
                  <th className="py-3 px-3 text-center text-[11px] font-bold text-slate-500 uppercase tracking-wider">OT Hrs</th>
                  <th className="py-3 px-3 text-right text-[11px] font-bold text-slate-500 uppercase tracking-wider">Basic</th>
                  <th className="py-3 px-3 text-right text-[11px] font-bold text-slate-500 uppercase tracking-wider">HRA</th>
                  <th className="py-3 px-3 text-right text-[11px] font-bold text-slate-500 uppercase tracking-wider">Allowances</th>
                  <th className="py-3 px-3 text-right text-[11px] font-bold text-slate-500 uppercase tracking-wider">Holiday</th>
                  <th className="py-3 px-3 text-right text-[11px] font-bold text-slate-500 uppercase tracking-wider">Comp-off</th>
                  <th className="py-3 px-3 text-right text-[11px] font-bold text-slate-500 uppercase tracking-wider">OT (₹)</th>
                  <th className="py-3 px-3 text-right text-[11px] font-bold text-slate-500 uppercase tracking-wider">LOP (₹)</th>
                  <th className="py-3 px-3 text-right text-[11px] font-bold text-slate-500 uppercase tracking-wider">Other Ded.</th>
                  <th className="py-3 px-3 text-right text-[11px] font-bold text-slate-500 uppercase tracking-wider">Manual Ded.</th>
                  <th className="py-3 px-3 text-right text-[11px] font-bold text-slate-500 uppercase tracking-wider">Net Salary</th>
                  <th className="py-3 px-3 text-center text-[11px] font-bold text-slate-500 uppercase tracking-wider">OT Action</th>
                  <th className="py-3 px-3 text-center text-[11px] font-bold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="py-3 px-3 text-center text-[11px] font-bold text-slate-500 uppercase tracking-wider">Status Updated At</th>
                </tr>
              </thead>
              <tbody>
                {paginatedEmployees.map((emp) => {
                  const otherAllowances = (emp.conveyanceAllowance || 0) + (emp.medicalAllowance || 0) + (emp.performanceAllowance || 0) + (emp.specialAllowance || 0);
                  const otherDeductions = Number(emp.otherDeductions || 0);
                  const isZeroSalary = (emp.finalPay || 0) === 0 || (emp.calculatedSalary || 0) === 0;
                  return (
                    <tr key={emp.employeeId} className="border-b border-slate-100 hover:bg-slate-50/80 transition">
                      <td className="p-3 font-semibold text-slate-800 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-[10px]">
                            {emp.name.charAt(0)}
                          </div>
                          <div>
                            <div className="text-slate-800">{emp.name}</div>
                            <div className="text-[10px] text-slate-400">{emp.employeeId}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-3 text-slate-600 whitespace-nowrap">{emp.department}</td>
                      <td className="p-3 text-center font-bold text-emerald-600">{emp.presentDays || 0}</td>
                      <td className="p-3 text-center font-bold text-amber-600">{emp.halfDayWorking || 0}</td>
                      <td className="p-3 text-center font-bold text-blue-600">
                        {emp.totalOtHours ? emp.totalOtHours.toFixed(1) : "0.0"}
                      </td>
                      <td className="p-3 text-right font-semibold text-slate-700 whitespace-nowrap">
                        {emp.basicPay > 0 ? `₹${emp.basicPay.toLocaleString()}` : "-"}
                      </td>
                      <td className="p-3 text-right font-semibold text-slate-700 whitespace-nowrap">
                        {emp.hra > 0 ? `₹${emp.hra.toLocaleString()}` : "-"}
                      </td>
                      <td className="p-3 text-right font-semibold text-slate-700 whitespace-nowrap">
                        {otherAllowances > 0 ? `₹${otherAllowances.toLocaleString()}` : "-"}
                      </td>
                      <td className="p-3 text-right font-bold text-purple-600 whitespace-nowrap">
                        {emp.holidayAmount > 0 ? (
                          <span
                            title={
                              emp.holidayList && emp.holidayList.length > 0
                                ? emp.holidayList.map(h => `${h.name} (${h.departments.join(", ")})`).join("\n")
                                : ""
                            }
                          >
                            ₹{emp.holidayAmount.toLocaleString()}
                          </span>
                        ) : (
                          <span className="text-slate-300">-</span>
                        )}
                      </td>
                      <td className="p-3 text-right font-bold text-teal-600 whitespace-nowrap">
                        {emp.compOffAmount > 0 ? (
                          <span title={`${emp.compOffDays} day(s)`}>₹{emp.compOffAmount.toLocaleString()}</span>
                        ) : "-"}
                      </td>
                      <td className="p-3 text-right font-bold text-emerald-600 whitespace-nowrap">
                        {emp.otAmount > 0 ? (
                          <span title={emp.otSource === 'approved' ? `Approved: ${emp.approvedOTHours}h` : ''}>
                            ₹{emp.otAmount.toLocaleString()}
                          </span>
                        ) : "-"}
                      </td>
                      <td className="p-3 text-right font-semibold text-rose-500 whitespace-nowrap">
                        {emp.lopAmount > 0 ? `₹${emp.lopAmount.toLocaleString()}` : "-"}
                      </td>
                      <td className="p-3 text-right font-semibold text-rose-500 whitespace-nowrap">
                        {otherDeductions > 0 ? `₹${otherDeductions.toLocaleString()}` : "-"}
                      </td>
                      <td className="p-3 text-right font-semibold text-rose-600 whitespace-nowrap">
                        {emp.manualDeduction > 0 ? `₹${emp.manualDeduction.toLocaleString()}` : "-"}
                      </td>
                      <td className="p-3 text-right font-bold text-indigo-600 whitespace-nowrap">₹{emp.finalPay.toLocaleString()}</td>
                      <td className="p-3 text-center">
                        {emp.hasApprovedOT ? (
                          <span
                            className="px-2 py-1 rounded-md text-[10px] font-bold border bg-emerald-50 text-emerald-700 border-emerald-200 whitespace-nowrap"
                            title={`Approved OT: ${emp.approvedOTHours}h = ₹${emp.approvedOTAmount.toFixed(2)}`}
                          >
                            ✓ Approved
                          </span>
                        ) : (
                          <button
                            onClick={() => handleOpenOTModal(emp)}
                            className={`px-2 py-1 rounded-md text-[10px] font-bold border cursor-pointer transition-all whitespace-nowrap ${emp.otAppliedHours !== null && emp.otAppliedHours !== undefined
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-indigo-50 text-indigo-600 border-indigo-200 hover:bg-indigo-100'
                              }`}
                          >
                            {emp.otAppliedHours !== null && emp.otAppliedHours !== undefined
                              ? `✓ ${emp.otAppliedHours}h`
                              : '+ Add OT'}
                          </button>
                        )}
                      </td>
                      <td className="p-3 text-center">
                        {isZeroSalary ? (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold border bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed whitespace-nowrap">
                            NA
                          </span>
                        ) : (
                          <button
                            onClick={() => initiateStatusToggle(emp)}
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold border cursor-pointer hover:opacity-80 transition-all whitespace-nowrap ${emp.paymentStatus === "Paid"
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-amber-50 text-amber-600 border-amber-200'
                              }`}
                          >
                            {emp.paymentStatus}
                          </button>
                        )}
                      </td>
                      <td className="p-3 text-center text-slate-500 text-[10px] whitespace-nowrap">
                        {emp.statusUpdatedAt ? (
                          <div className="flex items-center justify-center gap-1">
                            <FaClock className="text-slate-300" />
                            {formatStatusTime(emp.statusUpdatedAt)}
                          </div>
                        ) : (
                          <span className="text-slate-300">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {paginatedEmployees.length === 0 && (
                  <tr>
                    <td colSpan="18" className="text-center p-8 text-slate-400 font-semibold">
                      No employee records found matching current criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* ✅ PAGINATION FOOTER (NEW) */}
          {filteredEmployeesList.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 mt-2 border-t border-slate-200">
              <div className="flex items-center gap-2 text-[11px] text-slate-500 font-medium">
                <span>
                  Showing <span className="font-bold text-slate-700">{indexOfFirst + 1}</span>–
                  <span className="font-bold text-slate-700">
                    {Math.min(indexOfLast, filteredEmployeesList.length)}
                  </span>{" "}
                  of <span className="font-bold text-slate-700">{filteredEmployeesList.length}</span> records
                </span>
                <span className="hidden sm:inline text-slate-300">|</span>
                <div className="flex items-center gap-1.5">
                  <span className="hidden sm:inline">Rows per page:</span>
                  <select
                    value={itemsPerPage}
                    onChange={(e) => {
                      setItemsPerPage(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    className="border rounded-md text-[11px] px-1.5 py-0.5 text-slate-600 bg-white cursor-pointer outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-semibold"
                  >
                    {[5, 10, 20, 50, 100].map(n => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => setCurrentPage(1)}
                  disabled={currentPage === 1}
                  className={`px-2 py-1 rounded-md text-[11px] font-bold border transition-all ${currentPage === 1
                      ? "bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 cursor-pointer"
                    }`}
                  title="First Page"
                >
                  «
                </button>
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold border transition-all ${currentPage === 1
                      ? "bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 cursor-pointer"
                    }`}
                >
                  Prev
                </button>

                {getPageNumbers().map((p, idx) =>
                  p === "..." ? (
                    <span key={`ellipsis-${idx}`} className="px-1.5 text-slate-400 text-[11px] font-bold">
                      …
                    </span>
                  ) : (
                    <button
                      key={`page-${p}`}
                      onClick={() => setCurrentPage(p)}
                      className={`min-w-[26px] px-2 py-1 rounded-md text-[11px] font-bold border transition-all cursor-pointer ${currentPage === p
                          ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                        }`}
                    >
                      {p}
                    </button>
                  )
                )}

                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold border transition-all ${currentPage === totalPages
                      ? "bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 cursor-pointer"
                    }`}
                >
                  Next
                </button>
                <button
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={currentPage === totalPages}
                  className={`px-2 py-1 rounded-md text-[11px] font-bold border transition-all ${currentPage === totalPages
                      ? "bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 cursor-pointer"
                    }`}
                  title="Last Page"
                >
                  »
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {showOTModal && otModalEmployee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md mx-4 border border-slate-100">
            <h2 className="text-lg font-bold text-slate-900 mb-2">Add Overtime</h2>
            <p className="text-xs text-slate-500 mb-5">
              {otModalEmployee.name} ({otModalEmployee.employeeId})
            </p>

            <div className="bg-slate-50 p-4 rounded-xl mb-5 space-y-3 text-xs border border-slate-100">
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Daily Rate:</span>
                <span className="font-bold text-slate-800">₹{Math.round(otModalEmployee.salaryPerMonth / getDaysInMonth(selectedMonth)).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Hourly Rate:</span>
                <span className="font-bold text-slate-800">₹{otModalEmployee.hourlyRate ? otModalEmployee.hourlyRate.toFixed(2) : 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">OT Multiplier:</span>
                <span className="font-bold text-emerald-600">2×</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Actual OT Hours:</span>
                <span className="font-bold text-blue-600">{otModalEmployee.totalOtHours ? otModalEmployee.totalOtHours.toFixed(2) : 0} hrs</span>
              </div>
            </div>

            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              OT Hours to Pay
            </label>
            <input
              type="number"
              value={otHoursInput}
              onChange={(e) => setOtHoursInput(e.target.value)}
              className="w-full p-2.5 border border-slate-300 rounded-xl mb-3 text-sm font-semibold focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
              step="0.25"
              min="0"
              placeholder="Enter OT hours"
            />

            <div className="text-xs text-slate-500 mb-6 flex justify-between items-center bg-indigo-50 p-3 rounded-lg text-indigo-700 font-medium">
              <span>Calculated OT Amount:</span>
              <span className="font-bold text-lg">
                ₹{Math.round((parseFloat(otHoursInput) || 0) * (otModalEmployee.hourlyRate || 0) * 2).toLocaleString()}
              </span>
            </div>

            <div className="flex gap-2 justify-end">
              {otAppliedMap[otModalEmployee.employeeId] !== undefined && (
                <button
                  onClick={handleRemoveOT}
                  className="px-4 py-2 text-xs font-semibold text-rose-600 bg-rose-50 rounded-lg hover:bg-rose-100 transition"
                >
                  Remove
                </button>
              )}
              <button
                onClick={() => setShowOTModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveOT}
                className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition shadow-sm"
              >
                Save OT
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmStatusModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm mx-4 text-center border border-slate-100">
            <div className={`mx-auto flex items-center justify-center h-14 w-14 rounded-full mb-4 ${confirmStatusModal.newStatus === "Paid" ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
              }`}>
              {confirmStatusModal.newStatus === "Paid" ? (
                <FaCheckCircle className="h-7 w-7" />
              ) : (
                <FaExclamationTriangle className="h-7 w-7" />
              )}
            </div>

            <h3 className="text-lg font-bold text-slate-900 mb-2">
              Change Payment Status
            </h3>
            <p className="text-sm text-slate-500 mb-6 px-2">
              Are you sure you want to mark <strong className="text-slate-800">{confirmStatusModal.employeeName}</strong> as <strong className="text-slate-800">{confirmStatusModal.newStatus}</strong> for {formatMonthDisplay(selectedMonth)}?
            </p>

            <div className="flex gap-3 justify-center w-full">
              <button
                onClick={() => setConfirmStatusModal({ isOpen: false, employeeId: null, employeeName: null, currentStatus: null, newStatus: null })}
                className="px-4 py-2.5 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors w-full"
              >
                Cancel
              </button>
              <button
                onClick={executeStatusToggle}
                className={`px-4 py-2.5 text-sm font-semibold text-white rounded-xl transition-colors w-full shadow-sm ${confirmStatusModal.newStatus === "Paid"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-amber-500 hover:bg-amber-600"
                  }`}
              >
                Mark {confirmStatusModal.newStatus}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PayrollDashboard;