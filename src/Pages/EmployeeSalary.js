import axios from "axios";
import { Download, Eye, RefreshCw, Search } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import CountUp from "react-countup";
import { FaCalendarAlt, FaTimes } from "react-icons/fa";
import { FiDollarSign, FiDownloadCloud, FiFileText, FiPieChart } from "react-icons/fi";
import { API_BASE_URL } from "../config";
import logo from "../Images/Timely-Health-Logo.png";
import timelyHealthLogo from "../Images/Timelyhealth logo.png";
import companyStamp from "../Images/company-stamp-1780465131172.png";
import "./EmployeeDashboard.css";
import "./EmployeeLeaves.css";
import "./AttendanceSummary.css";

// ============================================
// 📅 HELPERS
// ============================================
const formatDateLocal = (date) => {
  if (!date) return "";
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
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
  const [year, month] = monthStr.split("-").map(Number);
  return new Date(year, month, 0).getDate();
};

const formatMonthDisplay = (monthStr) => {
  if (!monthStr || monthStr === "Not specified") return "Current Month";
  const [year, month] = monthStr.split("-");
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  return `${monthNames[parseInt(month, 10) - 1]} ${year}`;
};

const formatDecimalHours = (decimalHours) => {
  if (!decimalHours && decimalHours !== 0) return "0h 0m";
  const hours = Math.floor(decimalHours);
  const minutes = Math.round((decimalHours - hours) * 60);
  if (minutes === 60) return `${hours + 1}h 0m`;
  return `${hours}h ${minutes}m`;
};

const getCurrentMonth = () => {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
};

const isHistoricalMonth = (month) => {
  if (!month) return false;
  const today = new Date();
  const [year, monthNum] = month.split("-").map(Number);
  if (year < today.getFullYear()) return true;
  if (year === today.getFullYear() && monthNum < today.getMonth() + 1) return true;
  return false;
};

const isCurrentMonth = (month) => {
  if (!month) return true;
  const today = new Date();
  const [year, monthNum] = month.split("-").map(Number);
  return year === today.getFullYear() && monthNum === today.getMonth() + 1;
};

const shouldIncludeWeekOffInSalary = (month) => {
  if (!month) return false;
  const today = new Date();
  const [year, monthNum] = month.split("-").map(Number);
  if (year < today.getFullYear()) return true;
  if (year === today.getFullYear() && monthNum < today.getMonth() + 1) return true;
  if (year === today.getFullYear() && monthNum === today.getMonth() + 1) {
    return today.getDate() >= 26;
  }
  return false;
};

const isPayslipDownloadAllowed = (month) => {
  if (!month) return false;
  if (isHistoricalMonth(month)) return true;
  if (isCurrentMonth(month)) return new Date().getDate() >= getDaysInMonth(month);
  return true;
};

const getEmployeeData = (employee) => {
  if (!employee) return {};
  return {
    salaryPerMonth: employee.salaryPerMonth || employee.currentSalary || 0,
    originalSalary: employee.originalSalary || employee.salaryPerMonth || 0,
    basicPay: employee.basicPay || 0,
    hra: employee.hra || 0,
    conveyanceAllowance: employee.conveyanceAllowance || 0,
    medicalAllowance: employee.medicalAllowance || 0,
    performanceAllowance: employee.performanceAllowance || 0,
    specialAllowance: employee.specialAllowance || 0,
    gmc: employee.gmcAmount || employee.gmc || 0,
    profTax: employee.ptax || employee.profTax || 0,
    otherDeductions: employee.otherDeductions || 0,
    designation: employee.designation || employee.role || "",
    joiningDate: employee.joiningDate || employee.joinDate || "",
    bankName: employee.bankName || "",
    bankAccount: employee.bankAccount || "",
    panNo: employee.panNo || "",
    pfNo: employee.pfNo || "",
    uanNo: employee.uanNo || "",
    esicNo: employee.esicNo || "",
    branch: employee.branch || "",
    location: employee.location || "HYDERABAD",
  };
};

const calculateDailyRate = (employee) => {
  if (!employee) return 0;
  if (employee.dailyRate) return parseFloat(employee.dailyRate) || 0;
  if (employee.salaryPerDay) return parseFloat(employee.salaryPerDay) || 0;
  const sal = employee.salaryPerMonth || 0;
  const days = employee.monthDays || getDaysInMonth(employee.month);
  return days > 0 ? sal / days : 0;
};

// ============================================
// 🚀 COMPONENT
// ============================================
export default function EmployeeSalary() {
  const [records, setRecords] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredRecords, setFilteredRecords] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());
  const [isLoadingMonth, setIsLoadingMonth] = useState(false);
  const [monthInfo, setMonthInfo] = useState({
    isHistorical: false,
    isCurrent: false,
    includeWeekOff: false,
    canDownload: false,
  });
  const [templateConfig, setTemplateConfig] = useState({
    companyName: "Timely Health Tech Pvt Ltd",
    address:
      "H. No: 1-98/9/25/p, # 301, 3rd Floor, Sri Sai Balaji Avenue, Arunodaya Colony, Madhapur, Hyderabad, TG - 500081",
    logo: logo,
  });

  const recordsPerPage = 10;

  useEffect(() => {
    const savedTemplate = localStorage.getItem("payrollTemplateConfig");
    if (savedTemplate) {
      try {
        setTemplateConfig(JSON.parse(savedTemplate));
      } catch (e) {}
    }
  }, []);

  const getCurrentEmployee = () => {
    try {
      const employeeData = JSON.parse(localStorage.getItem("employeeData") || "{}");
      const userData = JSON.parse(localStorage.getItem("userData") || "{}");
      const employeeId =
        localStorage.getItem("employeeId") ||
        employeeData?.employeeId ||
        userData?.employeeId ||
        localStorage.getItem("adminId") ||
        "";
      const employeeEmail =
        localStorage.getItem("employeeEmail") ||
        employeeData?.email ||
        userData?.email ||
        localStorage.getItem("adminEmail") ||
        "";
      const employeeName =
        localStorage.getItem("employeeName") ||
        employeeData?.name ||
        userData?.name ||
        localStorage.getItem("adminName") ||
        "";
      return {
        ...userData,
        ...employeeData,
        employeeId: String(employeeId).trim(),
        email: employeeEmail,
        name: employeeName,
      };
    } catch (e) {
      return {};
    }
  };

  // ============================================
  // 🚀 SINGLE EMPLOYEE PAYROLL API
  // Response: { success, employee, stats, data: [ {...} ] }
  // ============================================
  const fetchSalaryData = useCallback(async (month = "") => {
    let isMounted = true;

    try {
      setLoading(true);
      setError(null);

      const loggedEmployee = getCurrentEmployee();
      const currentEmployeeId = loggedEmployee?.employeeId;

      if (!currentEmployeeId) {
        if (isMounted) {
          setError("Employee ID not found. Please login again.");
          setLoading(false);
        }
        return;
      }

      let monthsToCompute = [];
      if (month) {
        monthsToCompute = [month];
      } else {
        const cur = new Date();
        for (let i = 0; i < 12; i++) {
          const d = new Date(cur.getFullYear(), cur.getMonth() - i, 1);
          monthsToCompute.push(
            `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
          );
        }
      }

      const recordsPromises = monthsToCompute.map(async (m) => {
        try {
          const res = await fetch(
            `${API_BASE_URL}/attendancesummary/single-payroll?month=${m}&employeeId=${encodeURIComponent(
              currentEmployeeId
            )}`
          );

          // 404 = employee not found for this month (skip, not error)
          if (res.status === 404) return null;
          if (!res.ok) throw new Error(`API error: ${res.status}`);

          const json = await res.json();
          if (!json.success || !json.data || !json.data[0]) return null;

          const rec = json.data[0];

          // Joining date filter
          if (rec.joiningDate) {
            const jd = new Date(rec.joiningDate);
            const [yy, mm] = m.split("-").map(Number);
            if (jd.getFullYear() > yy) return null;
            if (jd.getFullYear() === yy && jd.getMonth() + 1 > mm) return null;
          }

          // Local carry-forward
          const prevMonth = getPreviousMonth(m);
          const prevCarryForwardRaw = prevMonth
            ? parseFloat(
                localStorage.getItem(getCarryForwardKey(rec.employeeId, prevMonth)) || "0"
              )
            : 0;
          const prevCarryForward = Math.max(0, prevCarryForwardRaw || 0);
          const carryForwardDays = Math.max(0, rec.carryForwardDays || 0);
          localStorage.setItem(
            getCarryForwardKey(rec.employeeId, m),
            String(carryForwardDays)
          );

          return {
            _id: rec._id || rec.employeeId,
            employeeId: rec.employeeId,
            name: rec.name,
            department: rec.department || "N/A",
            designation: rec.designation || rec.role || "",
            role: rec.role || rec.designation || "",

            month: rec.month,
            monthFormatted: rec.monthFormatted || formatMonthDisplay(rec.month),
            monthDays: rec.monthDays,

            presentDays: rec.presentDays || 0,
            halfDays: rec.halfDays || 0,
            halfDayWorking: rec.halfDayWorking ?? rec.halfDays ?? 0,
            totalWorkingDays: rec.totalWorkingDays || 0,
            workingDays: rec.workingDays || rec.totalWorkingDays || 0,
            fullDayNotWorking: rec.fullDayNotWorking || 0,

            overTimeHours: rec.overTimeHours || 0,
            overTimeHoursFormatted: rec.overTimeHoursFormatted || "0h 0m",

            weekOffs: rec.weekOffs || 0,
            earnedWeekOffs: rec.earnedWeekOffs || 0,
            usedWeekOffs: rec.weekOffs || rec.earnedWeekOffs || 0,
            unearnedAbsentDays: rec.lopDays || 0,
            workedOnWeekOff: rec.carryForwardDays || 0,
            carryForwardWeekOffs: rec.carryForwardDays || 0,
            defaultWeekOffs: rec.defaultWeekOffs || 4,
            totalWeekOffDays: rec.totalWeekOffDays || 0,
            maxAllowedWeekOffs:
              rec.targetWeekOffCount || rec.defaultWeekOffs || 4,
            weekOffDay: rec.weekOffDay || "Sunday",
            weekOffDates: rec.weekOffDates || [],
            usedWeekOffDates: rec.usedWeekOffDates || [],
            workedOnWeekOffDates: rec.workedOnWeekOffDates || [],
            weeklyBreakdown: rec.weeklyBreakdown || [],

            compOffDates: rec.compOffDates || [],
            compOffDays: rec.compOffEarned || 0,
            compOffAmount: Math.round(
              (rec.compOffEarned || 0) * (parseFloat(rec.dailyRate || 0) || 0)
            ),
            compOffEarned: rec.compOffEarned || 0,
            compOffUsed: rec.compOffUsed || 0,
            compOffBalance: rec.compOffBalance || 0,

            salaryPerMonth: rec.salaryPerMonth || 0,
            currentSalary: rec.salaryPerMonth || 0,
            originalSalary: rec.originalSalary || rec.salaryPerMonth || 0,
            salaryPerDay: rec.salaryPerDay || rec.dailyRate || "0.00",
            dailyRate: rec.dailyRate || rec.salaryPerDay || "0.00",
            calculatedSalary: rec.calculatedSalary || 0,
            baseCalculatedSalary:
              rec.baseCalculatedSalary || rec.calculatedSalary || 0,

            shiftHours: rec.shiftHours || 8,
            finalOTAmount: rec.finalOTAmount || 0,
            otAmount: rec.otAmount || rec.finalOTAmount || 0,
            finalPay: rec.finalPay || 0,
            hasApprovedOT: rec.hasApprovedOT || false,
            approvedOTAmount: rec.approvedOTAmount || 0,
            approvedOTHours: rec.approvedOTHours || 0,
            dashboardOTHours: null,
            otSource: rec.hasApprovedOT ? "approved" : "none",

            manualDeduction: 0,
            manualDeductionReason: "",

            holidayCount: rec.holidayCount || 0,
            holidayAmount: rec.holidayPay || 0,
            holidayDates: rec.holidayDates || [],

            totalLeaves: rec.totalLeaves || 0,
            leavesBreakdown:
              rec.leavesBreakdown || {
                CL: 0, SL: 0, EL: 0, COFF: 0, LOP: 0, Other: 0, leaveDetails: [],
              },

            expectedWorkingDays:
              rec.expectedWorkingDays || rec.totalWorkingDays || 0,
            payablePresentDays: rec.payablePresentDays || 0,
            carryForwardDays,
            carryForwardFromPrev: prevCarryForward,

            includeWeekOffInSalary:
              rec.includeWeekOffInSalary ?? shouldIncludeWeekOffInSalary(m),
            isHistoricalMonth: rec.isHistoricalMonth ?? isHistoricalMonth(m),
            isCurrentMonth: rec.isCurrentMonth ?? isCurrentMonth(m),
            canDownload: rec.canDownload ?? isPayslipDownloadAllowed(m),
            incrementDetails: rec.incrementDetails || null,

            basicPay: rec.basicPay || 0,
            hra: rec.hra || 0,
            conveyanceAllowance: rec.conveyanceAllowance || 0,
            medicalAllowance: rec.medicalAllowance || 0,
            performanceAllowance: rec.performanceAllowance || 0,
            specialAllowance: rec.specialAllowance || 0,
            gmcAmount: rec.gmcAmount || 0,
            ptax: rec.ptax || 0,
            otherDeductions: rec.otherDeductions || 0,
            bankAccount: rec.bankAccount || "",
            bankName: rec.bankName || "",
            panNo: rec.panNo || "",
            pfNo: rec.pfNo || "",
            uanNo: rec.uanNo || "",
            esicNo: rec.esicNo || "",
            branch: rec.branch || "",
            joiningDate: rec.joiningDate || "",
            location: rec.location || "HYDERABAD",
          };
        } catch (err) {
          console.error(`Error for month ${m}:`, err);
          return null;
        }
      });

      const recordsList = (await Promise.all(recordsPromises)).filter(Boolean);
      recordsList.sort((a, b) => b.month.localeCompare(a.month));

      if (isMounted) {
        setRecords(recordsList);
        setFilteredRecords(recordsList);
      }

      const targetMonth = month || getCurrentMonth();
      if (isMounted) {
        setMonthInfo({
          isHistorical: isHistoricalMonth(targetMonth),
          isCurrent: isCurrentMonth(targetMonth),
          includeWeekOff: shouldIncludeWeekOffInSalary(targetMonth),
          canDownload: isPayslipDownloadAllowed(targetMonth),
        });
      }
    } catch (err) {
      console.error("❌ Salary fetch error:", err);
      if (isMounted) setError(err.message || "Failed to load salary data");
    } finally {
      if (isMounted) {
        setLoading(false);
        setIsLoadingMonth(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchSalaryData(selectedMonth);
  }, [fetchSalaryData, selectedMonth]);

  const handleMonthSelect = async (e) => {
    const monthValue = e.target.value;
    setSelectedMonth(monthValue);
    setIsLoadingMonth(true);
    await fetchSalaryData(monthValue);
    setIsLoadingMonth(false);
  };

  const handleClearFilter = async () => {
    setSearchTerm("");
    setSelectedMonth("");
    await fetchSalaryData("");
  };

  useEffect(() => {
    let filtered = [...records];
    if (searchTerm.trim() !== "") {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (record) =>
          (record.monthFormatted &&
            record.monthFormatted.toLowerCase().includes(searchLower)) ||
          (record.month && record.month.toLowerCase().includes(searchLower))
      );
    }
    setFilteredRecords(filtered);
    setCurrentPage(1);
  }, [searchTerm, records]);

  const totalPages = Math.ceil(filteredRecords.length / recordsPerPage);
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = filteredRecords.slice(
    indexOfFirstRecord,
    indexOfLastRecord
  );

  const handlePrevious = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };
  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };
  const handlePageClick = (pageNumber) => setCurrentPage(pageNumber);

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

  const handleViewDetails = (employee) => {
    setSelectedEmployee(employee);
    setShowDetailsModal(true);
  };

  const handleCloseModal = () => {
    setShowDetailsModal(false);
    setSelectedEmployee(null);
  };

  const getLeaveTypes = (employee) => {
    const leaves = employee.leavesBreakdown || {
      CL: 0, SL: 0, EL: 0, COFF: 0, LOP: 0, Other: 0,
    };
    const arr = [];
    if (leaves.CL > 0) arr.push(`CL: ${leaves.CL}`);
    if (leaves.SL > 0) arr.push(`SL: ${leaves.SL}`);
    if (leaves.EL > 0) arr.push(`EL: ${leaves.EL}`);
    if (leaves.COFF > 0) arr.push(`COFF: ${leaves.COFF}`);
    if (leaves.LOP > 0) arr.push(`LOP: ${leaves.LOP}`);
    if (leaves.Other > 0) arr.push(`Other: ${leaves.Other}`);
    return arr.length > 0 ? arr.join(", ") : "No Leaves";
  };

  const extractDayNumbers = (datesArray, keyField = null) => {
    if (!datesArray || datesArray.length === 0) return "";
    return datesArray
      .map((item) => {
        const dateStr = keyField ? item[keyField] : item;
        if (!dateStr) return null;
        const day = parseInt(String(dateStr).split("-")[2], 10);
        return isNaN(day) ? null : day;
      })
      .filter((d) => d !== null)
      .sort((a, b) => a - b)
      .join(", ");
  };

  // ============================================
  // 🧾 PAYSLIP GENERATION (Premium Design)
  // ============================================
  const generateInvoiceHTML = (employee) => {
    const employeeData = getEmployeeData(employee);
    const monthForSlip = employee.month || selectedMonth;

    if (!employeeData.salaryPerMonth || employeeData.salaryPerMonth === 0) {
      return `<!DOCTYPE html><html><head><title>Payslip</title></head>
        <body style="font-family:Arial;text-align:center;padding:40px;">
          <h2 style="color:red;">Salary Data Not Available</h2>
          <p>Salary information is not available for ${employee?.name || "this employee"}.</p>
        </body></html>`;
    }

    const daysInMonth =
      employee.monthDays || getDaysInMonth(monthForSlip);
    const dailyRate = parseFloat(calculateDailyRate(employee)) || 0;

    const presentDays = employee.presentDays ?? 0;
    const halfDays = employee.halfDayWorking || 0;
    const actualWeekOffDaysNumeric = employee.usedWeekOffs || 0;
    const holidays = employee.holidayCount || 0;
    const compOffDays = employee.compOffDays || 0;

    const finalNetPay =
      employee.finalPay || employee.calculatedSalary || 0;
    const fixedSalary = employeeData.salaryPerMonth || 0;

    const totalPaidDays =
      presentDays +
      halfDays * 0.5 +
      actualWeekOffDaysNumeric +
      compOffDays +
      holidays;
    const lopDays = Math.max(0, daysInMonth - totalPaidDays);
    const lopAmount = Math.max(
      0,
      fixedSalary - (employee.calculatedSalary || 0)
    );

    const earningsItems = [];
    if (employeeData.basicPay > 0)
      earningsItems.push({ label: "Basic", amount: employeeData.basicPay });
    if (employeeData.hra > 0)
      earningsItems.push({ label: "House Rent Allowance", amount: employeeData.hra });
    if (employeeData.conveyanceAllowance > 0)
      earningsItems.push({
        label: "Conveyance Allowance",
        amount: employeeData.conveyanceAllowance,
      });
    if (employeeData.medicalAllowance > 0)
      earningsItems.push({
        label: "Medical Allowance",
        amount: employeeData.medicalAllowance,
      });
    if (employeeData.performanceAllowance > 0)
      earningsItems.push({
        label: "Performance Allowance",
        amount: employeeData.performanceAllowance,
      });
    if (employeeData.specialAllowance > 0)
      earningsItems.push({
        label: "Special Allowance",
        amount: employeeData.specialAllowance,
      });

    let currentEarningsSum = earningsItems.reduce((s, i) => s + i.amount, 0);
    let remainingAmount = fixedSalary - currentEarningsSum;
    if (remainingAmount > 0.5) {
      earningsItems.push({ label: "Fixed Allowance", amount: remainingAmount });
    }

    const grossEarnings = earningsItems.reduce((s, i) => s + i.amount, 0);

    const otherEarnings = [];
    if (employee.finalOTAmount > 0)
      otherEarnings.push({ label: "Over Time Pay", amount: employee.finalOTAmount });
    const totalOtherEarnings = otherEarnings.reduce((s, i) => s + i.amount, 0);

    const totalEarningsAmt = grossEarnings + totalOtherEarnings;

    const deductionsItems = [];
    if (employeeData.profTax > 0)
      deductionsItems.push({ label: "Professional Tax", amount: employeeData.profTax });
    if (employeeData.gmc > 0)
      deductionsItems.push({ label: "GMC", amount: employeeData.gmc });
    if (lopAmount > 0)
      deductionsItems.push({
        label: `Loss of Pay (${Math.round(lopDays * 10) / 10} days)`,
        amount: lopAmount,
      });
    if (employee.manualDeduction > 0)
      deductionsItems.push({
        label: `Deduction${
          employee.manualDeductionReason
            ? " (" + employee.manualDeductionReason + ")"
            : ""
        }`,
        amount: employee.manualDeduction,
      });
    if (employeeData.otherDeductions > 0)
      deductionsItems.push({
        label: "Other Deductions",
        amount: employeeData.otherDeductions,
      });

    const totalDeductionsAmt = deductionsItems.reduce((s, i) => s + i.amount, 0);
    const finalCalculatedNetPay = totalEarningsAmt - totalDeductionsAmt;

    const numberToWords = (num) => {
      if (!num || num === 0) return "Zero Rupees Only";
      const a = ["","One ","Two ","Three ","Four ","Five ","Six ","Seven ","Eight ","Nine ","Ten ","Eleven ","Twelve ","Thirteen ","Fourteen ","Fifteen ","Sixteen ","Seventeen ","Eighteen ","Nineteen "];
      const b = ["","","Twenty","Thirty","Forty","Fifty","Sixty","Seventy","Eighty","Ninety"];
      const numStr = Math.abs(Math.round(num)).toString();
      if (numStr.length > 9) return "Amount too large";
      const n = ("000000000" + numStr).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
      if (!n) return "";
      let str = "";
      str += n[1] != 0 ? (a[Number(n[1])] || b[n[1][0]] + " " + a[n[1][1]]) + "Crore " : "";
      str += n[2] != 0 ? (a[Number(n[2])] || b[n[2][0]] + " " + a[n[2][1]]) + "Lakh " : "";
      str += n[3] != 0 ? (a[Number(n[3])] || b[n[3][0]] + " " + a[n[3][1]]) + "Thousand " : "";
      str += n[4] != 0 ? (a[Number(n[4])] || b[n[4][0]] + " " + a[n[4][1]]) + "Hundred " : "";
      str += n[5] != 0 ? (str != "" ? "and " : "") + (a[Number(n[5])] || b[n[5][0]] + " " + a[n[5][1]]) + "Rupees Only" : "Rupees Only";
      return str.trim();
    };

    const logoData = templateConfig.logo || logo || "";
    const stampData = companyStamp || "";
    const monthDisplay = formatMonthDisplay(monthForSlip);

    // Merge earnings + deductions into rows
    let earnRowsHTML = "";
    const maxRows = Math.max(earningsItems.length, deductionsItems.length);
    for (let i = 0; i < maxRows; i++) {
      const earn = earningsItems[i];
      const ded = deductionsItems[i];
      earnRowsHTML += `
        <tr>
          <td style="padding:10px;border:1px solid #000;">${earn ? earn.label : ""}</td>
          <td style="padding:10px;text-align:right;border:1px solid #000;">${earn ? `₹${Number(earn.amount).toFixed(2)}` : ""}</td>
          <td style="padding:10px;border:1px solid #000;">${ded ? ded.label : ""}</td>
          <td style="padding:10px;text-align:right;border:1px solid #000;">${ded ? `₹${Number(ded.amount).toFixed(2)}` : ""}</td>
        </tr>`;
    }

    let otherEarnRowsHTML = "";
    if (otherEarnings.length > 0) {
      otherEarnings.forEach((item) => {
        otherEarnRowsHTML += `
          <tr>
            <td style="padding:10px;border:1px solid #000;">${item.label}</td>
            <td style="padding:10px;text-align:right;border:1px solid #000;">₹${Number(item.amount).toFixed(2)}</td>
            <td style="padding:10px;border:1px solid #000;"></td>
            <td style="padding:10px;text-align:right;border:1px solid #000;"></td>
          </tr>`;
      });
    }

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Payslip - ${employee.name}</title>
          <style>
            @page { size: A4; margin: 10mm; }
            * { margin:0; padding:0; box-sizing:border-box; -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important; }
            body { font-family:'Helvetica Neue',Helvetica,Arial,sans-serif; background:#fff; color:#333; }
            .payslip-container { max-width:800px; margin:0 auto; border:1px solid #000; padding:20px; }
            .header { display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid #000; padding-bottom:15px; margin-bottom:10px; }
            .header-logo { width:180px; flex-shrink:0; }
            .header-logo img { height:50px; max-width:100%; object-fit:contain; }
            .header-company { flex:1; text-align:center; padding:0 20px; }
            .header-company h2 { font-size:20px; margin-bottom:4px; color:#000; font-weight:bold; }
            .header-company p { font-size:11px; color:#555; line-height:1.4; }
            .header-spacer { width:180px; flex-shrink:0; }
            .payslip-title { text-align:center; font-size:16px; font-weight:bold; padding:10px 0; border:1px solid #000; margin-bottom:20px; background:#26204A !important; color:#fff; }
            .summary-container { display:flex; border:1px solid #000; margin-bottom:20px; }
            .summary-left { width:60%; padding:15px; border-right:1px solid #000; }
            .summary-right { width:40%; padding:15px; text-align:center; display:flex; flex-direction:column; justify-content:center; }
            .summary-left table { width:100%; border-collapse:collapse; font-size:13px; }
            .summary-left td { padding:6px 0; }
            .summary-left td.label { font-weight:bold; color:#333; width:40%; }
            .net-pay-title { font-size:14px; font-weight:bold; margin-bottom:5px; }
            .net-pay-amount { font-size:32px; font-weight:900; color:#000; margin-bottom:5px; }
            .net-pay-days { font-size:12px; color:#555; }
            .table-title { background:#26204A !important; color:#fff; font-weight:bold; text-align:center; padding:8px; font-size:13px; letter-spacing:1px; border:1px solid #000; border-bottom:none; }
            .salary-table { width:100%; border-collapse:collapse; font-size:12px; border:1px solid #000; }
            .salary-table th { background:#f8f9fa !important; padding:10px; border:1px solid #000; text-align:left; font-weight:bold; }
            .salary-table th.right { text-align:right; }
            .salary-table tr.total-row td { font-weight:bold; background:#f8f9fa !important; }
            .net-pay-summary { width:100%; border-collapse:collapse; font-size:13px; margin-top:15px; border:1px solid #000; }
            .net-pay-summary td { padding:10px; border:1px solid #000; }
            .net-pay-summary td.label { font-weight:bold; text-align:left; width:50%; }
            .net-pay-summary td.amount { text-align:right; font-weight:bold; width:50%; }
            .net-pay-highlight { background:#f0f0f0 !important; padding:10px; border-radius:5px; margin-top:20px; text-align:center; font-size:13px; font-weight:bold; }
            .footer-wrapper { margin-top:40px; display:flex; justify-content:space-between; align-items:flex-end; }
            .footer-note-wrapper { flex:1; font-size:11px; color:#555; padding-bottom:10px; }
            .stamp-box { text-align:center; margin-left:auto; }
            .stamp-box img { height:80px; opacity:0.9; margin-bottom:5px; }
            .stamp-text { font-size:11px; font-weight:bold; color:#333; }
            .stamp-subtext { font-size:9px; color:#666; }
          </style>
        </head>
        <body>
          <div class="payslip-container">
            <div class="header">
              <div class="header-logo">${logoData ? `<img src="${logoData}" alt="Logo">` : ""}</div>
              <div class="header-company">
                <h2>${templateConfig.companyName || "Timely Health Tech Pvt Ltd"}</h2>
                <p>${(templateConfig.address || "").replace(/\n/g, ", ")}</p>
              </div>
              <div class="header-spacer"></div>
            </div>
            <div class="payslip-title">Payslip for the month of ${monthDisplay}</div>
            <div class="summary-container">
              <div class="summary-left">
                <table>
                  <tr><td class="label">Employee Name</td><td>: ${employee.name || "-"}</td></tr>
                  <tr><td class="label">Employee ID</td><td>: ${employee.employeeId || "-"}</td></tr>
                  <tr><td class="label">Designation</td><td>: ${employeeData.designation || employee.designation || "-"}</td></tr>
                  <tr><td class="label">Department</td><td>: ${employee.department || "-"}</td></tr>
                  <tr><td class="label">Date of Joining</td><td>: ${employeeData.joiningDate ? new Date(employeeData.joiningDate).toLocaleDateString("en-GB") : "-"}</td></tr>
                  <tr><td class="label">Pay Period</td><td>: ${monthDisplay}</td></tr>
                </table>
              </div>
              <div class="summary-right">
                <div class="net-pay-title">Employee Net Pay</div>
                <div class="net-pay-amount">₹${finalCalculatedNetPay.toFixed(2)}</div>
                <div class="net-pay-days">Paid Days : ${totalPaidDays.toFixed(1)} | LOP Days : ${lopDays.toFixed(1)}</div>
              </div>
            </div>
            <div class="table-title">EARNINGS & DEDUCTIONS</div>
            <table class="salary-table">
              <thead>
                <tr>
                  <th style="width:35%;">EARNINGS</th>
                  <th style="width:15%;" class="right">AMOUNT</th>
                  <th style="width:35%;">DEDUCTIONS</th>
                  <th style="width:15%;" class="right">AMOUNT</th>
                </tr>
              </thead>
              <tbody>
                ${earnRowsHTML}
                ${otherEarnRowsHTML}
                <tr class="total-row">
                  <td>Gross Earnings</td>
                  <td class="right">₹${grossEarnings.toFixed(2)}</td>
                  <td>Total Deductions</td>
                  <td class="right">₹${totalDeductionsAmt.toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
            <div class="table-title" style="margin-top:15px;">NET PAY</div>
            <table class="net-pay-summary">
              <tr><td class="label">Gross Earnings (incl. OT)</td><td class="amount">₹${totalEarningsAmt.toFixed(2)}</td></tr>
              <tr><td class="label">Total Deductions</td><td class="amount">₹${totalDeductionsAmt.toFixed(2)}</td></tr>
              <tr style="background:#f8f9fa !important;font-size:14px;">
                <td class="label" style="font-size:14px;">Total Net Payable</td>
                <td class="amount" style="font-size:16px;color:#000;">₹${finalCalculatedNetPay.toFixed(2)}</td>
              </tr>
            </table>
            <div class="net-pay-highlight">
              Total Net Payable ₹${finalCalculatedNetPay.toFixed(2)} (${numberToWords(finalCalculatedNetPay)})
            </div>
            <div class="footer-wrapper">
              <div class="footer-note-wrapper"></div>
              <div class="stamp-box">
                ${stampData ? `<img src="${stampData}" alt="Company Stamp">` : ""}
                <div class="stamp-text">Authorized Signatory</div>
                <div class="stamp-subtext">${templateConfig.companyName || "Timely Health Tech Pvt Ltd"}</div>
              </div>
            </div>
          </div>
        </body>
      </html>
    `;
  };

  const downloadSalarySlip = async (employee) => {
    if (!employee.canDownload) {
      alert(
        `Salary slip for current month will be available for download from last day of the month onwards.`
      );
      return;
    }
    const slipContent = generateInvoiceHTML(employee);
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(slipContent);
      printWindow.document.close();
      printWindow.print();
    }
  };

  if (loading) {
    return (
      <div className="emp-dash">
        <div className="emp-dash__loading">
          <div className="emp-dash__spinner" />
          <p className="emp-dash__loading-text">Loading your salary data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="emp-dash">
        <main style={{ display: "grid", placeItems: "center", minHeight: "60vh", padding: "1rem" }}>
          <div className="emp-dash__card" style={{ maxWidth: 520, width: "100%" }}>
            <div className="emp-dash__card-header">
              <div>
                <h3 className="emp-dash__card-title">Couldn't load salary</h3>
                <p className="emp-dash__card-desc">{error}</p>
              </div>
              <button
                type="button"
                className="emp-dash__card-link"
                onClick={() => fetchSalaryData(selectedMonth)}
              >
                Retry
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const totalSalary = filteredRecords.reduce(
    (sum, emp) =>
      sum + (typeof emp.calculatedSalary === "number" ? emp.calculatedSalary : 0),
    0
  );
  const avgSalary = filteredRecords.length > 0
    ? Math.round(totalSalary / filteredRecords.length)
    : 0;
  const availableDocs = filteredRecords.filter((emp) => emp.canDownload).length;

  return (
    <div className="emp-dash">
      <main>
        <div className="emp-dash__header">
          <div>
            <h1 className="emp-dash__greeting">My <span>Salary</span></h1>
            <p className="emp-dash__subtitle">
              View monthly salary summary and download payslips.
            </p>
          </div>
          <div className="emp-dash__date-pill">
            <FaCalendarAlt />
            <span>
              {new Date().toLocaleDateString("en-US", {
                weekday: "short", year: "numeric", month: "short", day: "numeric",
              })}
            </span>
          </div>
        </div>

        <div className="emp-dash__stats">
          <div className="emp-dash__stat">
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label">Total Records</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--rate"><FiFileText /></div>
            </div>
            <div className="emp-dash__stat-value">{filteredRecords.length}</div>
            <div className="emp-dash__stat-meta">months</div>
          </div>

          <div className="emp-dash__stat">
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label">Total Net Pay</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--present"><FiDollarSign /></div>
            </div>
            <div className="emp-dash__stat-value">
              {totalSalary > 0 ? (
                <CountUp end={Math.round(totalSalary)} duration={1.2} separator="," prefix="₹" />
              ) : ("₹0")}
            </div>
            <div className="emp-dash__stat-meta">sum</div>
          </div>

          <div className="emp-dash__stat">
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label">Payslips</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--late"><FiDownloadCloud /></div>
            </div>
            <div className="emp-dash__stat-value">{availableDocs}</div>
            <div className="emp-dash__stat-meta">available</div>
          </div>

          <div className="emp-dash__stat">
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label">Avg Salary</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--rate"><FiPieChart /></div>
            </div>
            <div className="emp-dash__stat-value">
              {avgSalary > 0 ? (
                <CountUp end={avgSalary} duration={1.2} separator="," prefix="₹" />
              ) : ("₹0")}
            </div>
            <div className="emp-dash__stat-meta">per month</div>
          </div>
        </div>

        <div className="emp-dash__card" style={{ marginBottom: "1.5rem" }}>
          <div className="emp-dash__card-header">
            <div><h3 className="emp-dash__card-title">Filters</h3></div>
            <button
              type="button"
              className="emp-dash__card-link"
              onClick={() => fetchSalaryData(selectedMonth)}
              disabled={isLoadingMonth}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                <RefreshCw size={12} className={isLoadingMonth ? "animate-spin" : ""} />
                {isLoadingMonth ? "Refreshing" : "Refresh"}
              </span>
            </button>
          </div>
          <div className="emp-dash__card-body">
            <div className="emp-leaves__filters">
              <div className="emp-leaves__field" style={{ minWidth: 220 }}>
                <label>Search</label>
                <div style={{ position: "relative" }}>
                  <Search size={14} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#98a2b3" }} />
                  <input
                    type="text"
                    placeholder="Search by month..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="emp-leaves__input"
                    style={{ paddingLeft: "2rem" }}
                  />
                </div>
              </div>
              <div className="emp-leaves__field">
                <label>Month</label>
                <input
                  type="month"
                  value={selectedMonth}
                  onChange={handleMonthSelect}
                  className="emp-leaves__input"
                  max={getCurrentMonth()}
                />
              </div>
              <button
                type="button"
                className="emp-leaves__btn emp-leaves__btn--primary"
                onClick={() => { setSelectedMonth(""); fetchSalaryData(""); }}
              >
                All Months
              </button>
              <button
                type="button"
                className="emp-leaves__btn emp-leaves__btn--primary"
                onClick={() => { setSelectedMonth(""); fetchSalaryData(); }}
              >
                Current
              </button>
              {(searchTerm || selectedMonth) && (
                <button
                  type="button"
                  className="emp-leaves__btn emp-leaves__btn--ghost"
                  onClick={handleClearFilter}
                >
                  Clear
                </button>
              )}
            </div>
            <div style={{ marginTop: "0.75rem", fontSize: "0.8125rem", color: "var(--ed-text-secondary)" }}>
              Showing <strong>{filteredRecords.length}</strong> of <strong>{records.length}</strong> records
            </div>
          </div>
        </div>

        <div className="emp-dash__card">
          <div className="emp-dash__card-header">
            <div>
              <h3 className="emp-dash__card-title">Salary Records</h3>
              <p className="emp-dash__card-desc">
                Month-wise salary and payslip availability
              </p>
            </div>
          </div>
          {filteredRecords.length === 0 ? (
            <div className="emp-dash__card-body" style={{ textAlign: "center" }}>
              <p style={{ color: "var(--ed-text-muted)", margin: 0 }}>No salary records found.</p>
            </div>
          ) : (
            <>
              <div className="emp-dash__table-wrap">
                <table className="emp-dash__table">
                  <thead>
                    <tr>
                      <th>Month</th>
                      <th>Present</th>
                      <th>Working</th>
                      <th>Half</th>
                      <th>Carry Fwd</th>
                      <th>Used WO</th>
                      <th>Week Off Dates</th>
                      <th>Comp-off</th>
                      <th>Holiday</th>
                      <th>OT</th>
                      <th>Monthly Salary</th>
                      <th style={{ textAlign: "center" }}>Calculated</th>
                      <th style={{ textAlign: "center" }}>Final Pay</th>
                      <th>Status</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentRecords.map((emp, idx) => {
                      const statusText = emp.canDownload ? "Available" : "From Last Day";
                      return (
                        <tr key={idx}>
                          <td>
                            <div style={{ fontWeight: 700 }}>{emp.monthFormatted || formatMonthDisplay(emp.month)}</div>
                            <div style={{ fontSize: "0.6875rem", color: "var(--ed-text-muted)" }}>{emp.monthDays} days</div>
                          </td>
                          <td><span className="px-2 py-0.5 rounded text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">{emp.presentDays || 0}</span></td>
                          <td><span className="px-2 py-0.5 rounded text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100">{emp.workingDays || 0}</span></td>
                          <td><span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-50 text-amber-700 border border-amber-100">{emp.halfDays || 0}</span></td>
                          <td>
                            {(emp.carryForwardDays > 0 || emp.carryForwardFromPrev > 0) ? (
                              <div className="flex flex-col items-center gap-0.5">
                                {emp.carryForwardDays > 0 && (
                                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-orange-100 text-orange-700 border border-orange-300" title="Worked on week off">+{emp.carryForwardDays}→</span>
                                )}
                                {emp.carryForwardFromPrev > 0 && (
                                  <span className="px-1 py-0.5 rounded text-[9px] font-semibold bg-blue-50 text-blue-600 border border-blue-200" title="Carried from previous month">←{emp.carryForwardFromPrev}</span>
                                )}
                              </div>
                            ) : (<span className="text-gray-300 text-xs">—</span>)}
                          </td>
                          <td><span className="px-2 py-0.5 rounded text-xs font-bold bg-green-50 text-green-700 border border-green-200">{emp.usedWeekOffs || 0}</span></td>
                          <td>
                            {emp.weekOffDates && emp.weekOffDates.length > 0 ? (
                              <span className="font-mono text-[11px] font-bold text-orange-700" title={emp.weekOffDates.join(", ")}>
                                {extractDayNumbers(emp.weekOffDates)}
                              </span>
                            ) : (<span className="text-gray-300 text-[10px]">—</span>)}
                          </td>
                          <td>
                            {emp.compOffDates && emp.compOffDates.length > 0 ? (
                              <span className="font-mono text-[11px] font-bold text-teal-700" title={emp.compOffDates.map(co => co.date).join(", ")}>
                                {extractDayNumbers(emp.compOffDates, "date")}
                              </span>
                            ) : (<span className="text-gray-300 text-[10px]">—</span>)}
                          </td>
                          <td>
                            {emp.holidayCount > 0 ? (
                              <span className="px-2 py-0.5 rounded text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200">{emp.holidayCount}</span>
                            ) : (<span className="text-gray-300 text-[10px]">—</span>)}
                          </td>
                          <td>{emp.finalOTAmount > 0 ? (<span className="font-bold text-green-600">₹{emp.finalOTAmount}</span>) : (<span className="text-gray-400">-</span>)}</td>
                          <td>
                            <div className="font-semibold text-slate-700">₹{(emp.salaryPerMonth || 0).toLocaleString()}</div>
                            <div style={{ fontSize: "0.6875rem", color: "var(--ed-text-muted)" }}>₹{emp.salaryPerDay}/day</div>
                          </td>
                          <td style={{ textAlign: "center" }}>
                            <span className="font-bold text-blue-700" style={{ fontSize: "0.95rem" }}>₹{Math.round(emp.calculatedSalary || 0).toLocaleString()}</span>
                          </td>
                          <td style={{ textAlign: "center" }}>
                            <div style={{ fontWeight: 800, color: "var(--ed-success)", fontSize: "1rem" }}>₹{Math.round(emp.finalPay || 0).toLocaleString()}</div>
                          </td>
                          <td>
                            <span className={`emp-dash__table-status ${emp.canDownload ? "emp-dash__table-status--present" : "emp-dash__table-status--other"}`}>{statusText}</span>
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <div className="flex justify-end space-x-1.5">
                              <button onClick={() => handleViewDetails(emp)} className="p-1.5 text-blue-600 rounded-md hover:bg-blue-50 border border-blue-100" title="View Details"><Eye size={14} /></button>
                              <button onClick={() => downloadSalarySlip(emp)} disabled={!emp.canDownload} className={`p-1.5 rounded-md border ${emp.canDownload ? "text-purple-600 hover:bg-purple-50 border-purple-100" : "text-gray-300 border-gray-100 cursor-not-allowed"}`} title="Download Payslip"><Download size={14} /></button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {filteredRecords.length > 0 && (
                <div className="emp-dash__card-body" style={{ borderTop: "1px solid var(--ed-border-light)" }}>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ fontSize: "0.8125rem", color: "var(--ed-text-secondary)" }}>
                      Showing <strong>{indexOfFirstRecord + 1}-{Math.min(indexOfLastRecord, filteredRecords.length)}</strong> of <strong>{filteredRecords.length}</strong>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.25rem", flexWrap: "wrap" }}>
                      <button type="button" onClick={handlePrevious} disabled={currentPage === 1} className="emp-leaves__btn emp-leaves__btn--ghost" style={{ height: "2rem" }}>Prev</button>
                      {getPageNumbers().map((p) => (
                        <button key={p} type="button" onClick={() => handlePageClick(p)} className="emp-leaves__btn emp-leaves__btn--ghost" style={{ height: "2rem", minWidth: "2.25rem", borderColor: currentPage === p ? "var(--ed-primary)" : "var(--ed-border)", color: currentPage === p ? "var(--ed-primary)" : "var(--ed-text-secondary)", background: currentPage === p ? "var(--ed-primary-soft)" : "#fff" }}>{p}</button>
                      ))}
                      <button type="button" onClick={handleNext} disabled={currentPage === totalPages} className="emp-leaves__btn emp-leaves__btn--ghost" style={{ height: "2rem" }}>Next</button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {showDetailsModal && selectedEmployee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm">
          <div className="bg-white shadow-2xl rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: "var(--ed-border-light)" }}>
              <div>
                <h3 className="text-base font-bold text-gray-800">Salary Details - {selectedEmployee.name}</h3>
                <p className="text-xs text-gray-500">{selectedEmployee.monthFormatted || formatMonthDisplay(selectedEmployee.month)}</p>
              </div>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600"><FaTimes size={16} /></button>
            </div>

            <div className="p-4">
              <div className="flex items-start space-x-4 mb-4 pb-3 border-b border-gray-100">
                <div className="flex items-center justify-center w-10 h-10 bg-indigo-100 text-indigo-700 font-bold rounded-full shrink-0 text-base">
                  {selectedEmployee.name?.charAt(0) || "E"}
                </div>
                <div className="flex flex-col flex-1 space-y-0.5">
                  <h4 className="text-sm font-semibold text-gray-800">{selectedEmployee.name}</h4>
                  <div className="grid grid-cols-2 text-xs text-gray-500 gap-x-4 gap-y-0.5">
                    <p><span className="font-medium text-gray-700">Emp ID:</span> {selectedEmployee.employeeId}</p>
                    <p><span className="font-medium text-gray-700">Department:</span> {selectedEmployee.department || "N/A"}</p>
                    <p><span className="font-medium text-gray-700">Role:</span> {selectedEmployee.designation || selectedEmployee.role || "N/A"}</p>
                    <p><span className="font-medium text-gray-700">Month Days:</span> {selectedEmployee.monthDays}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 text-xs sm:grid-cols-2 gap-x-8 gap-y-2 mb-4">
                <div className="flex justify-between py-1 border-b border-gray-100"><span className="text-gray-500">Present Days</span><span className="font-bold text-emerald-700">{selectedEmployee.presentDays || 0}</span></div>
                <div className="flex justify-between py-1 border-b border-gray-100"><span className="text-gray-500">Working Days</span><span className="font-bold text-blue-700">{selectedEmployee.totalWorkingDays || 0}</span></div>
                <div className="flex justify-between py-1 border-b border-gray-100"><span className="text-gray-500">Half Days</span><span className="font-bold text-amber-700">{selectedEmployee.halfDays || 0}</span></div>
                <div className="flex justify-between py-1 border-b border-green-100 bg-green-50 rounded px-1"><span className="text-green-600 font-semibold">Used Week Offs (Paid)</span><span className="font-bold text-green-700">{selectedEmployee.usedWeekOffs || 0}</span></div>
                <div className="flex justify-between py-1 border-b border-gray-100"><span className="text-gray-500">Total Week Off Days</span><span className="font-bold text-gray-600">{selectedEmployee.totalWeekOffDays || 0}</span></div>
                {selectedEmployee.holidayCount > 0 && (
                  <div className="flex justify-between py-1 border-b border-purple-100 bg-purple-50 rounded px-1 sm:col-span-2">
                    <span className="text-purple-600 font-semibold">Holiday Pay ({selectedEmployee.holidayCount} day{selectedEmployee.holidayCount > 1 ? "s" : ""})</span>
                    <span className="font-bold text-purple-700">₹{(selectedEmployee.holidayAmount || 0).toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between py-1 border-b border-gray-100"><span className="text-gray-500">Month Days</span><span className="font-bold text-slate-700">{selectedEmployee.monthDays}</span></div>
                <div className="flex justify-between py-1 border-b border-gray-100"><span className="text-gray-500">Payable Present Days</span><span className="font-bold text-blue-700">{selectedEmployee.payablePresentDays}</span></div>
                {selectedEmployee.unearnedAbsentDays > 0 && (
                  <div className="flex justify-between py-1 border-b border-red-100 bg-red-50 rounded px-1 sm:col-span-2">
                    <span className="text-red-600 font-semibold">Unearned Absent Days (LOP)</span>
                    <span className="font-bold text-red-700">{selectedEmployee.unearnedAbsentDays}</span>
                  </div>
                )}
                {selectedEmployee.compOffDays > 0 && (
                  <div className="flex justify-between py-1 border-b border-teal-100 bg-teal-50 rounded px-1 sm:col-span-2">
                    <span className="text-teal-600 font-semibold">Comp-off Days ({selectedEmployee.compOffDays})</span>
                    <span className="font-bold text-teal-700">₹{selectedEmployee.compOffAmount?.toLocaleString() || 0}</span>
                  </div>
                )}
                {selectedEmployee.weekOffDates && selectedEmployee.weekOffDates.length > 0 && (
                  <div className="flex flex-col py-1 border-b border-orange-100 bg-orange-50 rounded px-1 sm:col-span-2">
                    <span className="text-orange-600 font-semibold mb-1">Week Off Dates ({selectedEmployee.weekOffDates.length})</span>
                    <div className="flex flex-wrap gap-1">
                      {selectedEmployee.weekOffDates.map((d) => (
                        <span key={d} className={`px-2 py-0.5 border rounded text-[10px] font-semibold ${
                          selectedEmployee.usedWeekOffDates?.includes(d)
                            ? "bg-orange-100 text-orange-700 border-orange-300"
                            : "bg-purple-100 text-purple-700 border-purple-300"
                        }`}>
                          {new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                          {selectedEmployee.workedOnWeekOffDates?.includes(d) && " (W)"}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <div className="flex justify-between py-1 border-b border-gray-100"><span className="text-gray-500">Monthly Assigned Salary</span><span className="font-bold text-slate-800">₹{(selectedEmployee.salaryPerMonth || 0).toLocaleString()}</span></div>
                <div className="flex justify-between py-1 border-b border-gray-100"><span className="text-gray-500">Daily Rate</span><span className="font-bold text-slate-700">₹{selectedEmployee.dailyRate}/day</span></div>
                <div className="flex justify-between py-1 border-b border-gray-100"><span className="text-gray-500">OT Amount</span><span className="font-bold text-emerald-600">₹{selectedEmployee.finalOTAmount || 0}</span></div>
                <div className="flex justify-between py-1 border-b border-gray-100"><span className="text-gray-500 font-medium text-blue-600">Calculated Base Salary</span><span className="font-bold text-blue-600">₹{Math.round(selectedEmployee.calculatedSalary || 0).toLocaleString()}</span></div>
                {selectedEmployee.manualDeduction > 0 && (
                  <div className="flex justify-between py-1 border-b border-rose-100 bg-rose-50 rounded px-1 sm:col-span-2">
                    <span className="text-rose-600 font-semibold">Manual Deduction{selectedEmployee.manualDeductionReason ? ` (${selectedEmployee.manualDeductionReason})` : ""}</span>
                    <span className="font-bold text-rose-700">- ₹{selectedEmployee.manualDeduction.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between py-1 border-b border-gray-100 sm:col-span-2 bg-green-50/60 px-2 rounded">
                  <span className="text-gray-800 font-bold text-sm">Final Net Payout</span>
                  <span className="font-extrabold text-emerald-700 text-sm">₹{Math.round(selectedEmployee.finalPay || 0).toLocaleString()}</span>
                </div>
                <div className="flex flex-col py-1 border-b border-gray-100 sm:col-span-2">
                  <div className="flex justify-between"><span className="text-gray-500">Approved Leaves</span><span className="font-bold text-rose-600">{getLeaveTypes(selectedEmployee)}</span></div>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-gray-100">
                <button
                  onClick={() => downloadSalarySlip(selectedEmployee)}
                  disabled={!selectedEmployee.canDownload}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition duration-200 ${
                    selectedEmployee.canDownload
                      ? "bg-purple-600 text-white hover:bg-purple-700 shadow-md"
                      : "bg-gray-100 text-gray-400 cursor-not-allowed"
                  }`}
                >
                  Download Payslip
                </button>
                <button
                  onClick={handleCloseModal}
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-slate-700 rounded-lg hover:bg-slate-800 transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}