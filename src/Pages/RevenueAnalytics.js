// src/Pages/RevenueAnalytics.jsx
import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import api from "../utils/api";
import { API_BASE_URL } from "../config";
import {
  FaClinicMedical, FaFlask, FaPills, FaCalendarAlt, FaUsers, FaWalking,
  FaChevronLeft, FaChevronRight,
  FaRupeeSign, FaCheckCircle, FaTimesCircle,
  FaGlobe, FaArrowUp, FaArrowDown, FaEquals, FaSave,
  FaBullseye, FaEdit, FaPlus, FaTrash, FaMinusCircle, FaPlusCircle, FaMinus, FaMoneyBillWave, FaTimes,
} from "react-icons/fa";
import {
  FiRefreshCw, FiTrendingUp, FiAlertCircle, FiClock, FiFilter,
  FiDownload, FiTrash2, FiCheckCircle, FiXCircle, FiSearch,
  FiX, FiTarget, FiPlus, FiEye, FiEyeOff, FiChevronDown,
  FiPieChart, FiBarChart2
} from "react-icons/fi";

/* ============================================================ */
/* API Base URLs                                                 */
/* ============================================================ */
const TARGET_API_BASE = `${API_BASE_URL}/targetrev`;
const ANALYTICS_API_BASE = `${API_BASE_URL}/appointment-slots`;

const NAVBAR_HEIGHT = 80;

/* Denomination values used in Cash Reconciliation popup */
const DENOMINATIONS = [500, 200, 100, 50, 20, 10, 5, 2, 1];

/* ============================================================ */
/* Helpers                                                       */
/* ============================================================ */
const fmt = (n) => Number(n || 0).toLocaleString("en-IN");

// ✅ Updated at (DD/MM/YY, hh:mm AM/PM)
const fmtSavedAt = (v) => {
  if (!v) return "";
  const d = new Date(v);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleString("en-IN", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit", hour12: true });
};

// ✅ Kaun submit kar raha hai (employee ka naam / Admin)
// eslint-disable-next-line no-unused-vars
const getSubmitter = () => {
  try {
    const role = localStorage.getItem("userRole");
    return role === "employee" ? (localStorage.getItem("employeeName") || "Employee") : "Admin";
  } catch { return "Admin"; }
};
const fmtAmt = (n) => `₹${fmt(n)}`;

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const FY_MONTH_ORDER = [4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3];
const FY_MONTH_SHORT = {
  1: "Jan", 2: "Feb", 3: "Mar", 4: "Apr", 5: "May", 6: "Jun",
  7: "Jul", 8: "Aug", 9: "Sep", 10: "Oct", 11: "Nov", 12: "Dec",
};

const DEFAULT_CATEGORIES = [
  { key: "clinic", label: "Clinic", color: "blue", short: "CL", col1: "Amount", col2: "FootFall" },
  { key: "lab", label: "Lab", color: "purple", short: "LB", col1: "Amount", col2: "FootFall" },
  { key: "clinicPharmacy", label: "Clinic Pharmacy", color: "emerald", short: "CP", col1: "Amount", col2: "FootFall" },
  { key: "wPharmacy", label: "W Pharmacy", color: "cyan", short: "WP", col1: "Amount", col2: "FootFall", associatedWith: "Pharmacy", cardNeeded: true },
  { key: "retailPharmacy", label: "Total Pharmacy", color: "amber", short: "RP", col1: "Amount", col2: "FootFall" },
];

const COLOR_PALETTE = [
  { color: "blue", bg: "bg-blue-700", sub: "bg-blue-50 text-blue-700 border-blue-100", cell: "bg-blue-50/30", th: "bg-blue-800 border-blue-900" },
  { color: "purple", bg: "bg-purple-700", sub: "bg-purple-50 text-purple-700 border-purple-100", cell: "bg-purple-50/30", th: "bg-purple-800 border-purple-900" },
  { color: "emerald", bg: "bg-emerald-700", sub: "bg-emerald-50 text-emerald-700 border-emerald-100", cell: "bg-emerald-50/30", th: "bg-emerald-800 border-emerald-900" },
  { color: "amber", bg: "bg-amber-600", sub: "bg-amber-50 text-amber-700 border-amber-100", cell: "bg-amber-50/30", th: "bg-amber-700 border-amber-800" },
  { color: "rose", bg: "bg-rose-700", sub: "bg-rose-50 text-rose-700 border-rose-100", cell: "bg-rose-50/30", th: "bg-rose-800 border-rose-900" },
  { color: "cyan", bg: "bg-cyan-700", sub: "bg-cyan-50 text-cyan-700 border-cyan-100", cell: "bg-cyan-50/30", th: "bg-cyan-800 border-cyan-900" },
  { color: "indigo", bg: "bg-indigo-700", sub: "bg-indigo-50 text-indigo-700 border-indigo-100", cell: "bg-indigo-50/30", th: "bg-indigo-800 border-indigo-900" },
  { color: "fuchsia", bg: "bg-fuchsia-700", sub: "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-100", cell: "bg-fuchsia-50/30", th: "bg-fuchsia-800 border-fuchsia-900" },
];

const getDynamicStyles = (categories) => {
  const header = {};
  const sub = {};
  const cell = {};
  const th = {};
  categories.forEach((cat) => {
    const c = COLOR_PALETTE.find((p) => p.color === cat.color) || COLOR_PALETTE[0];
    header[cat.key] = c.bg;
    sub[cat.key] = c.sub;
    cell[cat.key] = c.cell;
    th[cat.key] = c.th;
  });
  return { header, sub, cell, th };
};

const FY_START_FROM = 2020;

const getCurrentFYStartYear = () => {
  const d = new Date();
  return d.getMonth() + 1 >= 4 ? d.getFullYear() : d.getFullYear() - 1;
};

const formatFY = (startYear) => `${startYear}-${String(startYear + 1).slice(-2)}`;

const getFYStartForMonth = (calendarYear, calendarMonth) => {
  return calendarMonth >= 4 ? calendarYear : calendarYear - 1;
};

const getDaysInMonth = (year, month) => new Date(year, month, 0).getDate();
const pad = (n) => String(n).padStart(2, "0");
const fmtDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const getMonthSummaryRetail = (r) => {
  const rc = Number(r.retailPharmacy?.cash) || 0;
  const ro = Number(r.retailPharmacy?.online) || 0;
  const rf = Number(r.retailPharmacy?.footFall) || 0;
  const zero = rc === 0 && ro === 0 && rf === 0;
  return {
    wCash: zero ? 0 : rc - (Number(r.pharmacy?.cash) || 0),
    wOnline: zero ? 0 : ro - (Number(r.pharmacy?.online) || 0),
    wFoot: zero ? 0 : rf - (Number(r.pharmacy?.footFall) || 0),
  };
};

const formatDateToDDMMYYYY = (dateStr) => {
  if (!dateStr) return "";
  try {
    const [y, m, d] = dateStr.split("-");
    return `${d}/${m}/${y.slice(-2)}`;
  } catch { return dateStr; }
};

const daysOverlapInMonth = (year, month, rangeStart, rangeEnd) => {
  const monthStart = new Date(year, month - 1, 1);
  const monthEnd = new Date(year, month, 0, 23, 59, 59, 999);
  if (rangeEnd < monthStart || rangeStart > monthEnd) return 0;
  const start = rangeStart > monthStart ? rangeStart : monthStart;
  const end = rangeEnd < monthEnd ? rangeEnd : monthEnd;
  const s = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const e = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  return Math.max(0, Math.floor((e - s) / (1000 * 60 * 60 * 24)) + 1);
};

const normalizeAnalyticsData = (raw) => {
  if (!raw) return null;
  const cb = raw.categoryBreakdown || {};
  const build = (k) => ({
    total: Number(cb[k]?.total) || 0,
    cash: Number(cb[k]?.cash) || 0,
    online: Number(cb[k]?.online) || 0,
    card: Number(cb[k]?.card) || 0,
    insurance: Number(cb[k]?.insurance) || 0,
    due: Number(cb[k]?.due) || 0,
    footFall: Number(cb[k]?.footFall) || 0,
  });

  const rpFromBank = raw.bankCredit?.retailPharmacy || {};
  const rpFromCb = cb.retailPharmacy || {};

  let rpTotal = Number(rpFromCb.total ?? rpFromBank.total) || 0;
  let rpCash = Number(rpFromCb.cash ?? rpFromBank.cash) || 0;
  let rpOnline = Number(rpFromCb.online ?? rpFromBank.online) || 0;
  let rpFoot = Number(rpFromCb.footFall ?? rpFromBank.footFall) || 0;

  if (!raw.bankCredit && Array.isArray(raw.rows) && raw.rows.length > 0) {
    let sumCash = 0, sumOnline = 0, sumFoot = 0;
    raw.rows.forEach(r => {
      if (r.bankCredit?.retailPharmacy) {
        sumCash += Number(r.bankCredit.retailPharmacy.cash) || 0;
        sumOnline += Number(r.bankCredit.retailPharmacy.online) || 0;
        sumFoot += Number(r.bankCredit.retailPharmacy.footFall) || 0;
      }
    });
    if (sumCash > 0 || sumOnline > 0 || sumFoot > 0) {
      rpCash = sumCash;
      rpOnline = sumOnline;
      rpTotal = sumCash + sumOnline;
      rpFoot = sumFoot;
    }
  }

  const retailPharmacy = {
    total: rpTotal,
    cash: rpCash,
    online: rpOnline,
    card: Number(rpFromCb.card ?? rpFromBank.card) || 0,
    insurance: Number(rpFromCb.insurance ?? rpFromBank.insurance) || 0,
    due: Number(rpFromCb.due ?? rpFromBank.due) || 0,
    footFall: rpFoot,
  };

  const rows = Array.isArray(raw.rows)
    ? raw.rows.map((r) => {
      const rcb = r.categoryBreakdown || {};
      const rBuild = (k) => ({
        total: Number(rcb[k]?.total) || 0,
        cash: Number(rcb[k]?.cash) || 0,
        online: Number(rcb[k]?.online) || 0,
        card: Number(rcb[k]?.card) || 0,
        insurance: Number(rcb[k]?.insurance) || 0,
        due: Number(rcb[k]?.due) || 0,
        footFall: Number(rcb[k]?.footFall) || 0,
      });
      const bank = r.bankCredit || null;
      const rp = bank?.retailPharmacy || {};

      const monthData = Array.isArray(r.monthData) ? r.monthData.map(md => {
        const mdcb = md.categoryBreakdown || {};
        const mdBuild = (k) => ({
          total: Number(mdcb[k]?.total) || 0,
          cash: Number(mdcb[k]?.cash) || 0,
          online: Number(mdcb[k]?.online) || 0,
          card: Number(mdcb[k]?.card) || 0,
          insurance: Number(mdcb[k]?.insurance) || 0,
          due: Number(mdcb[k]?.due) || 0,
          footFall: Number(mdcb[k]?.footFall) || 0,
        });
        const mdBank = md.bankCredit || null;
        const mdRp = mdBank?.retailPharmacy || {};
        return {
          date: md.date,
          label: md.label,
          count: md.count || 0,
          clinic: mdBuild("clinic"),
          lab: mdBuild("lab"),
          pharmacy: mdBuild("pharmacy"),
          retailPharmacy: {
            cash: Number(mdRp.cash) || 0,
            online: Number(mdRp.online) || 0,
            footFall: Number(mdRp.footFall) || 0,
            total: (Number(mdRp.cash) || 0) + (Number(mdRp.online) || 0),
            due: 0, card: 0, insurance: 0,
          },
          bankCredit: mdBank?.bankCredit != null ? Number(mdBank.bankCredit) : null,
          cashReceived: mdBank?.cashReceived != null ? Number(mdBank.cashReceived) : (md.cashReceived != null ? Number(md.cashReceived) : null),
          savedBy: mdBank?.savedBy || "",
          savedAt: mdBank?.savedAt || null,
          reconciledBy: mdBank?.reconciledBy || "",
          reconciledAt: mdBank?.reconciledAt || null,
          adminCashRcvd: !!mdBank?.adminCashRcvd,
          adminCashRcvdAt: mdBank?.adminCashRcvdAt || null,
          adminCashRcvdBy: mdBank?.adminCashRcvdBy || "",
          cashDenominations: Array.isArray(mdBank?.cashDenominations) ? mdBank.cashDenominations : [],
          rcvdCashDenominations: Array.isArray(mdBank?.rcvdCashDenominations) ? mdBank.rcvdCashDenominations : [],
          clinicCashDenominations: Array.isArray(mdBank?.clinicCashDenominations) ? mdBank.clinicCashDenominations : [],
          labCashDenominations: Array.isArray(mdBank?.labCashDenominations) ? mdBank.labCashDenominations : [],
          clinicRcvdCashDenominations: Array.isArray(mdBank?.clinicRcvdCashDenominations) ? mdBank.clinicRcvdCashDenominations : [],
          labRcvdCashDenominations: Array.isArray(mdBank?.labRcvdCashDenominations) ? mdBank.labRcvdCashDenominations : [],
        };
      }) : [];

      return {
        date: r.date,
        label: r.label,
        year: r.year,
        month: r.month,
        count: r.count || 0,
        clinic: rBuild("clinic"),
        lab: rBuild("lab"),
        pharmacy: rBuild("pharmacy"),
        retailPharmacy: {
          cash: Number(rp.cash) || 0,
          online: Number(rp.online) || 0,
          footFall: Number(rp.footFall) || 0,
          total: (Number(rp.cash) || 0) + (Number(rp.online) || 0),
          due: 0, card: 0, insurance: 0,
        },
        bankCredit: bank?.bankCredit != null ? Number(bank.bankCredit) : null,
        cashReceived: bank?.cashReceived != null ? Number(bank.cashReceived) : (r.cashReceived != null ? Number(r.cashReceived) : null),
        savedBy: bank?.savedBy || "",
        savedAt: bank?.savedAt || null,
        reconciledBy: bank?.reconciledBy || "",
        reconciledAt: bank?.reconciledAt || null,
        adminCashRcvd: !!bank?.adminCashRcvd,
        adminCashRcvdAt: bank?.adminCashRcvdAt || null,
        adminCashRcvdBy: bank?.adminCashRcvdBy || "",
        cashDenominations: Array.isArray(bank?.cashDenominations) ? bank.cashDenominations : [],
        rcvdCashDenominations: Array.isArray(bank?.rcvdCashDenominations) ? bank.rcvdCashDenominations : [],
        clinicCashDenominations: Array.isArray(bank?.clinicCashDenominations) ? bank.clinicCashDenominations : [],
        labCashDenominations: Array.isArray(bank?.labCashDenominations) ? bank.labCashDenominations : [],
        clinicRcvdCashDenominations: Array.isArray(bank?.clinicRcvdCashDenominations) ? bank.clinicRcvdCashDenominations : [],
        labRcvdCashDenominations: Array.isArray(bank?.labRcvdCashDenominations) ? bank.labRcvdCashDenominations : [],
        monthData: monthData
      };
    })
    : [];

  return {
    clinic: build("clinic"),
    lab: build("lab"),
    pharmacy: build("pharmacy"),
    retailPharmacy,
    rows,
    bankCredit: raw.bankCredit || null,
    cashReceived: raw.bankCredit?.cashReceived != null ? Number(raw.bankCredit.cashReceived) : (raw.cashReceived != null ? Number(raw.cashReceived) : null),
    dateRange: raw.dateRange || null,
  };
};

const buildRowInput = (r) => {
  const hasRetailData = (Number(r.retailPharmacy?.cash) > 0) || (Number(r.retailPharmacy?.online) > 0) || (Number(r.retailPharmacy?.footFall) > 0);
  const hasBankCredit = r.bankCredit != null && Number(r.bankCredit) > 0;
  const hasCashReceived = r.cashReceived != null && Number(r.cashReceived) > 0;
  return {
    cash: r.retailPharmacy?.cash ? String(r.retailPharmacy.cash) : "",
    online: r.retailPharmacy?.online ? String(r.retailPharmacy.online) : "",
    footFall: r.retailPharmacy?.footFall ? String(r.retailPharmacy.footFall) : "",
    bankCredit: r.bankCredit != null ? String(r.bankCredit) : "",
    savedBankCredit: hasBankCredit ? Number(r.bankCredit) : null,
    saved: hasBankCredit,
    cashReceived: r.cashReceived != null ? String(r.cashReceived) : "",
    savedCashReceived: hasCashReceived ? Number(r.cashReceived) : null,
    savedCash: hasCashReceived,
    savedRetail: hasRetailData,
    savedRetailCash: Number(r.retailPharmacy?.cash) || 0,
    savedRetailOnline: Number(r.retailPharmacy?.online) || 0,
    savedRetailFootFall: Number(r.retailPharmacy?.footFall) || 0,
    editingBankCredit: false,
    editingCashReceived: false,
  };
};

const MonthYearPickerPopup = ({ isOpen, position, month, year, onMonthSelect, onClose }) => {
  const [viewYear, setViewYear] = useState(year || new Date().getFullYear());
  useEffect(() => { if (isOpen) setViewYear(year || new Date().getFullYear()); }, [isOpen, year]);
  if (!isOpen) return null;

  const handleMonthClick = (mIdx) => { onMonthSelect(mIdx + 1, viewYear); onClose(); };

  return (
    <div className="fixed z-[999999] w-[340px] bg-white border border-blue-200 rounded-lg shadow-2xl overflow-hidden"
      style={{ top: position.top, left: position.left }}>
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-100 border-b border-slate-200">
        <button type="button" onClick={() => setViewYear((y) => y - 1)} className="w-7 h-7 flex items-center justify-center text-slate-500 hover:bg-white rounded">
          <FaChevronLeft className="w-3 h-3" />
        </button>
        <div className="text-base font-bold text-slate-800">{viewYear}</div>
        <button type="button" onClick={() => setViewYear((y) => y + 1)} className="w-7 h-7 flex items-center justify-center text-slate-500 hover:bg-white rounded">
          <FaChevronRight className="w-3 h-3" />
        </button>
      </div>
      <div className="grid grid-cols-4 gap-2 p-4">
        {MONTHS.map((mName, idx) => {
          const isSelected = month === idx + 1 && year === viewYear;
          return (
            <button key={mName} type="button" onClick={() => handleMonthClick(idx)}
              className={`py-2.5 text-xs font-bold rounded transition-all ${isSelected ? "bg-slate-700 text-white" : "text-slate-700 hover:bg-slate-100"}`}>
              {mName.slice(0, 3)}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================ */
/* Cash Reconciliation Popup (Employee ⇄ Admin) — Both Editable  */
/* ============================================================ */
const CashReconciliationPopup = ({
  isOpen,
  onClose,
  onSave,
  saving = false,
  rowLabel = "",
  employeeBreakdown = [],
  initialReceived = {},
  cashTotal = 0,
  catData = null, // { clinicEmp, labEmp, clinicRcvd, labRcvd } => Clinic / Lab blocks (date row)
  rcvdFlag = false,   // ✅ DB me adminCashRcvd true hai?
  rcvdAt = null,
  rcvdBy = "",
}) => {
  const [confirmRcv, setConfirmRcv] = useState(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [localRcvd, setLocalRcvd] = useState(null); // ✅ abhi-abhi Rcvd kiya (popup open rehte hue)
  const [initialSig, setInitialSig] = useState("");
  const [adminQtys, setAdminQtys] = useState({});
  const [employeeQtys, setEmployeeQtys] = useState({});
  const blankMap = () => { const m = {}; DENOMINATIONS.forEach((d) => { m[d] = ""; }); return m; };
  const toQtyMap = (arr) => {
    const m = blankMap();
    (Array.isArray(arr) ? arr : []).forEach((b) => {
      const d = Number(b?.denomination), q = Number(b?.qty) || 0;
      if (DENOMINATIONS.includes(d) && q > 0) m[d] = String((Number(m[d]) || 0) + q);
    });
    return m;
  };
  const toBreakdownArr = (m) => DENOMINATIONS.map((d) => { const q = Number(m[d]) || 0; return q > 0 ? { denomination: d, qty: q, amount: d * q } : null; }).filter(Boolean);
  const [clEmp, setClEmp] = useState(blankMap());
  const [clRcvd, setClRcvd] = useState(blankMap());
  const [lbEmp, setLbEmp] = useState(blankMap());
  const [lbRcvd, setLbRcvd] = useState(blankMap());

  // Seed employee from original breakdown (if any)
  const initialEmployeeMap = useMemo(() => {
    const m = {};
    DENOMINATIONS.forEach((d) => { m[d] = ""; });
    if (Array.isArray(employeeBreakdown)) {
      employeeBreakdown.forEach((b) => {
        const denom = Number(b?.denomination);
        const qty = Number(b?.qty) || 0;
        if (DENOMINATIONS.includes(denom) && qty > 0) m[denom] = String(qty);
      });
    }
    return m;
  }, [employeeBreakdown]);

  // Sync on open
  useEffect(() => {
    if (isOpen) {
      const nextAdmin = {};
      DENOMINATIONS.forEach((d) => { nextAdmin[d] = ""; });
      if (initialReceived && typeof initialReceived === "object") {
        Object.keys(initialReceived).forEach((k) => {
          const denom = Number(k);
          const qty = Number(initialReceived[k]) || 0;
          if (DENOMINATIONS.includes(denom) && qty > 0) nextAdmin[denom] = String(qty);
        });
      }
      setAdminQtys(nextAdmin);

      const nextEmp = {};
      DENOMINATIONS.forEach((d) => { nextEmp[d] = ""; });
      Object.keys(initialEmployeeMap).forEach((k) => {
        if (initialEmployeeMap[k]) nextEmp[k] = initialEmployeeMap[k];
      });
      setEmployeeQtys(nextEmp);

      setClEmp(toQtyMap(catData?.clinicEmp));
      setClRcvd(toQtyMap(catData?.clinicRcvd));
      setLbEmp(toQtyMap(catData?.labEmp));
      setLbRcvd(toQtyMap(catData?.labRcvd));
      setInitialSig(JSON.stringify([nextAdmin, nextEmp, toQtyMap(catData?.clinicEmp), toQtyMap(catData?.clinicRcvd), toQtyMap(catData?.labEmp), toQtyMap(catData?.labRcvd)]));
      setLocalRcvd(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialReceived, initialEmployeeMap, catData]);

  const employeeTotal = useMemo(
    () => DENOMINATIONS.reduce((s, d) => s + d * (Number(employeeQtys[d]) || 0), 0),
    [employeeQtys]
  );

  const adminTotal = useMemo(
    () => DENOMINATIONS.reduce((s, d) => s + d * (Number(adminQtys[d]) || 0), 0),
    [adminQtys]
  );

  const employeeBreakdownNew = useMemo(
    () => DENOMINATIONS
      .map((d) => {
        const q = Number(employeeQtys[d]) || 0;
        return q > 0 ? { denomination: d, qty: q, amount: d * q } : null;
      })
      .filter(Boolean),
    [employeeQtys]
  );

  const adminBreakdownNew = useMemo(
    () => DENOMINATIONS
      .map((d) => {
        const q = Number(adminQtys[d]) || 0;
        return q > 0 ? { denomination: d, qty: q, amount: d * q } : null;
      })
      .filter(Boolean),
    [adminQtys]
  );

  // ✅ Clinic + Lab bhi total me (jab catData ho)
  const sumQ = (m) => DENOMINATIONS.reduce((s, d) => s + d * (Number(m[d]) || 0), 0);
  const allEmpTotal = employeeTotal + (catData ? sumQ(clEmp) + sumQ(lbEmp) : 0);
  const allAdminTotal = adminTotal + (catData ? sumQ(clRcvd) + sumQ(lbRcvd) : 0);
  const diff = allAdminTotal - allEmpTotal;
  const diffAbs = Math.abs(diff);
  let status = "—";
  let statusColor = "text-slate-500";
  let statusBg = "bg-slate-50 border-slate-200";
  if (allEmpTotal > 0 || allAdminTotal > 0) {
    if (diffAbs < 0.5) { status = "MATCHED"; statusColor = "text-emerald-700"; statusBg = "bg-emerald-50 border-emerald-200"; }
    else if (diff > 0) { status = "RCVD MORE"; statusColor = "text-blue-700"; statusBg = "bg-blue-50 border-blue-200"; }
    else { status = "RCVD LESS"; statusColor = "text-rose-700"; statusBg = "bg-rose-50 border-rose-200"; }
  }

  // ✅ Rcv button state: qty badli ho to dobara "Did you rcv?", warna "Rcvd"
  const currentSig = JSON.stringify([adminQtys, employeeQtys, clEmp, clRcvd, lbEmp, lbRcvd]);
  const qtyChanged = initialSig !== "" && currentSig !== initialSig;
  const isRcvd = !qtyChanged && (!!localRcvd || !!rcvdFlag);
  const rcvdTimeLabel = localRcvd?.at || rcvdAt;

  // ✅ Clinic | Lab | Pharmacy — ek hi card me 3 columns (Employee Entry / Admin Received)
  const renderTriple = (side) => {
    const isEmp = side === "emp";
    const cols = [
      { label: "Clinic", map: isEmp ? clEmp : clRcvd, set: isEmp ? setClEmp : setClRcvd, head: "bg-blue-100 text-blue-800", ring: "focus:ring-blue-500/30 focus:border-blue-500" },
      { label: "Lab", map: isEmp ? lbEmp : lbRcvd, set: isEmp ? setLbEmp : setLbRcvd, head: "bg-purple-100 text-purple-800", ring: "focus:ring-purple-500/30 focus:border-purple-500" },
      { label: "Pharmacy", map: isEmp ? employeeQtys : adminQtys, set: isEmp ? setEmployeeQtys : setAdminQtys, head: "bg-amber-100 text-amber-800", ring: "focus:ring-amber-500/30 focus:border-amber-500" },
    ];
    const grand = cols.reduce((s, c) => s + sumQ(c.map), 0);
    const border = isEmp ? "border-slate-200 bg-slate-50" : "border-emerald-200 bg-emerald-50/30";
    return (
      <div className={`border rounded-lg overflow-hidden ${border}`}>
        <div className={`px-3 py-2 border-b flex items-center justify-between ${isEmp ? "bg-slate-200 border-slate-300" : "bg-emerald-600 border-emerald-700"}`}>
          <span className={`text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 ${isEmp ? "text-slate-700" : "text-white"}`}>
            {isEmp ? <FaUsers className="w-3 h-3" /> : <FaCheckCircle className="w-3 h-3" />} {isEmp ? "Employee Entry" : "Admin Received"}
          </span>
          <span className={`text-[10px] font-bold ${isEmp ? "text-slate-500" : "text-white/80"}`}>{isEmp ? "Editable" : "Enter qty"}</span>
        </div>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-slate-100">
              <th className="px-2 py-1.5 text-left font-bold text-slate-700 uppercase tracking-wider text-[11px] border-b border-slate-200">Denom</th>
              {cols.map((c) => (
                <th key={c.label} className={`px-1 py-1.5 text-center font-bold uppercase tracking-wider text-[11px] border-b border-l border-slate-200 ${c.head}`}>{c.label}</th>
              ))}
              <th className="px-2 py-1.5 text-right font-bold text-slate-700 uppercase tracking-wider text-[11px] border-b border-l border-slate-200 ">Amount</th>
            </tr>
          </thead>
          <tbody>
            {DENOMINATIONS.map((d) => {
              const rowAmt = cols.reduce((s, c) => s + d * (Number(c.map[d]) || 0), 0);
              const rowQty = cols.reduce((s, c) => s + (Number(c.map[d]) || 0), 0);
              return (
                <tr key={d}>
                  <td className="px-2 py-1.5 border-b border-slate-100 font-bold text-slate-700 whitespace-nowrap text-sm">₹{d} <span className="text-slate-400 font-semibold">×</span></td>
                  {cols.map((c) => (
                    <td key={c.label} className="px-1.5 py-1.5 border-b border-l border-slate-100">
                      <input
                        type="number" min="0" placeholder="0" disabled={saving}
                        value={c.map[d] || ""}
                        onChange={(e) => c.set((p) => ({ ...p, [d]: e.target.value }))}
                        className={`w-full text-center text-sm font-bold text-slate-800 border border-slate-300 rounded px-1 py-1.5 focus:outline-none focus:ring-2 ${c.ring}`}
                      />
                    </td>
                  ))}
                  <td className="px-2 py-1.5 border-b border-l border-slate-100 text-right whitespace-nowrap">
                    {rowAmt > 0 ? (
                      <span className="font-medium text-slate-700 text-sm">{rowQty} = {fmt(rowAmt)}</span>
                    ) : <span className="text-slate-300 font-bold">—</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className={isEmp ? "bg-slate-200" : "bg-emerald-600"}>
              <td className={`px-2 py-2 font-black uppercase tracking-wider text-[10px] ${isEmp ? "text-slate-900" : "text-white"}`}>Total</td>
              {cols.map((c) => (
                <td key={c.label} className={`px-1 py-2 text-center font-black text-sm ${isEmp ? "text-slate-900" : "text-white"}`}>{fmtAmt(sumQ(c.map))}</td>
              ))}
              <td className={`px-2 py-2 text-right font-black text-sm ${isEmp ? "text-slate-900" : "text-white"}`}>{fmtAmt(grand)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[999999] flex items-center justify-center p-2 sm:p-4">
      <div className={`bg-white rounded-2xl w-full ${catData ? "max-w-[1400px]" : "max-w-4xl"} shadow-2xl border border-emerald-200 overflow-hidden flex flex-col max-h-[96vh]`}>
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-3 text-white flex items-center gap-3 flex-shrink-0">
          <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center flex-shrink-0">
            <FaMoneyBillWave className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-sm m-0">Cash Reconciliation</h3>
            <p className="text-[10px] text-white/85 m-0 mt-0.5 truncate">
              {rowLabel ? `Reconciling for ${rowLabel}` : "Compare employee vs admin count"}
            </p>
          </div>
          <button type="button" onClick={onClose} disabled={saving}
            className="w-7 h-7 rounded-md flex items-center justify-center text-white/80 hover:bg-white/20 hover:text-white disabled:opacity-50">
            <FiX className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 auto-rows-max content-start gap-3 p-4 overflow-y-auto flex-1 min-h-0">
          {catData ? (
            <>
              {/* ── Employee Entry: Clinic | Lab | Pharmacy ── */}
              {renderTriple("emp")}
              {/* ── Admin Received: Clinic | Lab | Pharmacy ── */}
              {renderTriple("adm")}
            </>
          ) : (
            <>
          {/* ── LEFT: Employee Entry (NOW EDITABLE) ── */}
          <div className="border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
            <div className="px-3 py-2 bg-slate-200 border-b border-slate-300 flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <FaUsers className="w-3 h-3" /> Employee Entry
              </span>
              <span className="text-[10px] font-bold text-slate-500">Editable</span>
            </div>
            <div className="max-h-[420px] overflow-y-auto">
              <table className="w-full border-collapse text-xs">
                <thead className="sticky top-0 z-10">
                  <tr className="bg-slate-100">
                    <th className="px-2 py-1.5 text-left font-bold text-slate-700 uppercase tracking-wider text-[9px] border-b border-slate-200">Denom</th>
                    <th className="px-2 py-1.5 text-center font-bold text-slate-700 uppercase tracking-wider text-[9px] border-b border-l border-slate-200">Qty</th>
                    <th className="px-2 py-1.5 text-right font-bold text-slate-700 uppercase tracking-wider text-[9px] border-b border-l border-slate-200">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {DENOMINATIONS.map((d) => {
                    const q = Number(employeeQtys[d]) || 0;
                    const amt = d * q;
                    return (
                      <tr key={d} className={q > 0 ? "bg-white" : ""}>
                        <td className="px-2 py-1 border-b border-slate-100 font-bold text-slate-700 whitespace-nowrap">
                          ₹{d} <span className="text-slate-400 font-semibold">×</span>
                        </td>
                        <td className="px-1 py-1 border-b border-l border-slate-100">
                          <input
                            type="number"
                            min="0"
                            placeholder="0"
                            value={employeeQtys[d] || ""}
                            onChange={(e) => setEmployeeQtys((p) => ({ ...p, [d]: e.target.value }))}
                            className="w-full text-center text-xs font-bold text-slate-800 border border-slate-300 rounded px-1 py-1 focus:outline-none focus:ring-2 focus:ring-slate-500/30 focus:border-slate-500"
                          />
                        </td>
                        <td className="px-2 py-1 border-b border-l border-slate-100 text-right whitespace-nowrap">
                          {amt > 0 ? (
                            <span className="font-black text-slate-700">{fmt(amt)}</span>
                          ) : (
                            <span className="text-slate-300 font-bold">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot className="sticky bottom-0">
                  <tr className="bg-slate-200">
                    <td className="px-2 py-2 font-black text-slate-900 uppercase tracking-wider text-[10px]" colSpan={2}>Employee Total</td>
                    <td className="px-2 py-2 text-right font-black text-slate-900 text-sm">{fmtAmt(employeeTotal)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* ── RIGHT: Admin Received ── */}
          <div className="border border-emerald-200 rounded-lg overflow-hidden bg-emerald-50/30">
            <div className="px-3 py-2 bg-emerald-600 border-b border-emerald-700 flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-wider text-white flex items-center gap-1.5">
                <FaCheckCircle className="w-3 h-3" /> Admin Received
              </span>
              <span className="text-[10px] font-bold text-white/80">Enter qty</span>
            </div>
            <div className="max-h-[420px] overflow-y-auto">
              <table className="w-full border-collapse text-xs">
                <thead className="sticky top-0 z-10">
                  <tr className="bg-emerald-100">
                    <th className="px-2 py-1.5 text-left font-bold text-emerald-800 uppercase tracking-wider text-[9px] border-b border-emerald-200">Denom</th>
                    <th className="px-2 py-1.5 text-center font-bold text-emerald-800 uppercase tracking-wider text-[9px] border-b border-l border-emerald-200">Qty</th>
                    <th className="px-2 py-1.5 text-right font-bold text-emerald-800 uppercase tracking-wider text-[9px] border-b border-l border-emerald-200">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {DENOMINATIONS.map((d) => {
                    const q = Number(adminQtys[d]) || 0;
                    const amt = d * q;
                    const empQ = Number(employeeQtys[d]) || 0;
                    const rowDiff = q - empQ;
                    return (
                      <tr key={d} className={q > 0 ? "bg-white" : ""}>
                        <td className="px-2 py-1 border-b border-emerald-100 font-bold text-slate-700 whitespace-nowrap">
                          ₹{d} <span className="text-slate-400 font-semibold">×</span>
                        </td>
                        <td className="px-1 py-1 border-b border-l border-emerald-100">
                          <input
                            type="number"
                            min="0"
                            placeholder="0"
                            value={adminQtys[d] || ""}
                            onChange={(e) => setAdminQtys((p) => ({ ...p, [d]: e.target.value }))}
                            className="w-full text-center text-xs font-bold text-slate-800 border border-emerald-300 rounded px-1 py-1 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                          />
                        </td>
                        <td className="px-2 py-1 border-b border-l border-emerald-100 text-right whitespace-nowrap">
                          {amt > 0 ? (
                            <span className="font-black text-emerald-700">{fmt(amt)}</span>
                          ) : (
                            <span className="text-slate-300 font-bold">—</span>
                          )}
                          {rowDiff !== 0 && amt > 0 && (
                            <div className={`text-[9px] font-bold ${rowDiff > 0 ? "text-blue-600" : "text-rose-600"}`}>
                              {rowDiff > 0 ? `+${rowDiff}` : rowDiff} vs emp
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot className="sticky bottom-0">
                  <tr className="bg-emerald-600">
                    <td className="px-2 py-2 font-black uppercase tracking-wider text-[10px] text-white" colSpan={2}>Admin Total</td>
                    <td className="px-2 py-2 text-right font-black text-sm text-white">{fmtAmt(adminTotal)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

            </>
          )}
        </div>

        <div className={`px-4 py-3 border-t-2 border-slate-200 ${statusBg}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3 text-[11px]">
              <span className="font-bold text-slate-600">Employee:</span>
              <span className="font-black text-slate-800">{fmtAmt(allEmpTotal)}</span>
              <span className="text-slate-400">→</span>
              <span className="font-bold text-slate-600">Admin:</span>
              <span className="font-black text-slate-800">{fmtAmt(allAdminTotal)}</span>
            </div>
            <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-black uppercase tracking-wider ${statusBg} ${statusColor}`}>
              {status === "MATCHED" && <FaEquals className="w-3 h-3" />}
              {status === "RCVD MORE" && <FaArrowUp className="w-3 h-3" />}
              {status === "RCVD LESS" && <FaArrowDown className="w-3 h-3" />}
              {status === "—" && <FiAlertCircle className="w-3 h-3" />}
              {status}
            </div>
            <div className={`text-sm font-black ${statusColor}`}>
              {status === "MATCHED" ? "Diff: 0" : status === "—" ? "" : (diff > 0 ? `+${fmtAmt(diffAbs)}` : `−${fmtAmt(diffAbs)}`)}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 px-4 py-3 bg-slate-50 border-t border-slate-200 flex-shrink-0">
          <button type="button"
            onClick={() => { const n = {}; DENOMINATIONS.forEach((d) => { n[d] = ""; }); setAdminQtys(n); setEmployeeQtys(n); if (catData) { setClEmp(blankMap()); setClRcvd(blankMap()); setLbEmp(blankMap()); setLbRcvd(blankMap()); } }}
            disabled={saving}
            className="px-3 py-2 text-[11px] font-bold text-rose-600 bg-white border border-rose-200 rounded-lg hover:bg-rose-50 transition-colors disabled:opacity-50">
            Clear Both
          </button>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onClose} disabled={saving}
              className="px-4 py-2 text-xs font-bold text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors disabled:opacity-50">
              Cancel
            </button>
            <button type="button"
              onClick={() => setConfirmRcv({ msg: `Did you receive ${fmtAmt(allAdminTotal)} in cash? It will be marked as Rcvd.`, run: async () => {
                const ok = await onSave({
                  total: adminTotal,
                  breakdown: adminBreakdownNew,
                  status,
                  diff,
                  employeeTotal,
                  employeeBreakdown: employeeBreakdownNew,
                  adminCashRcvd: true,
                  ...(catData ? {
                    catEnabled: true,
                    clinicBreakdown: toBreakdownArr(clEmp),
                    clinicRcvdBreakdown: toBreakdownArr(clRcvd),
                    labBreakdown: toBreakdownArr(lbEmp),
                    labRcvdBreakdown: toBreakdownArr(lbRcvd),
                  } : {}),
                });
                if (ok) {
                  setLocalRcvd({ at: new Date().toISOString() });
                  setInitialSig(currentSig);
                }
              } })}
              disabled={saving || isRcvd || allAdminTotal <= 0}
              title={isRcvd ? `Rcvd${rcvdBy ? ` by ${rcvdBy}` : ""}${rcvdTimeLabel ? ` · ${fmtSavedAt(rcvdTimeLabel)}` : ""}` : (allAdminTotal <= 0 ? "Enter admin received qty first" : "Click to confirm cash received")}
              className={`px-5 py-2 text-xs font-bold text-white rounded-lg shadow-md flex items-center gap-1.5 disabled:cursor-not-allowed ${isRcvd ? "bg-emerald-700 opacity-100" : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 disabled:opacity-50"}`}>
              {saving ? <FiRefreshCw className="w-3 h-3 animate-spin" /> : <FaCheckCircle className="w-3 h-3" />}
              {saving ? "Saving..." : isRcvd ? `Rcvd${rcvdTimeLabel ? ` · ${fmtSavedAt(rcvdTimeLabel)}` : ""}` : "Did you rcv?"}
            </button>
          </div>
        </div>
      </div>
      <ConfirmRcvModal confirm={confirmRcv} busy={confirmBusy} onCancel={() => setConfirmRcv(null)}
        onYes={async () => { setConfirmBusy(true); try { await confirmRcv.run(); } finally { setConfirmBusy(false); setConfirmRcv(null); } }} />
    </div>
  );
};
/* ✅ Chhota confirmation popup — "Did you rcv?" click ke baad */
const ConfirmRcvModal = ({ confirm, busy, onCancel, onYes }) => {
  if (!confirm) return null;
  return (
    <div className="fixed inset-0 bg-slate-900/50 z-[1000000] flex items-center justify-center p-4" onClick={(ev) => { ev.stopPropagation(); if (!busy) onCancel(); }}>
      <div className="bg-white rounded-xl shadow-2xl border border-emerald-200 w-full max-w-sm overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2.5 text-white flex items-center gap-2">
          <FaCheckCircle className="w-4 h-4" />
          <h4 className="font-bold text-sm m-0">Confirm Rcvd</h4>
        </div>
        <div className="px-4 py-4 text-sm font-semibold text-slate-700">{confirm.msg}</div>
        <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
          <button type="button" onClick={onCancel} disabled={busy} className="px-4 py-1.5 text-xs font-bold text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 disabled:opacity-50">Cancel</button>
          <button type="button" onClick={onYes} disabled={busy} className="px-4 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg inline-flex items-center gap-1 disabled:opacity-60">
            {busy ? <FiRefreshCw className="w-3 h-3 animate-spin" /> : <FaCheckCircle className="w-3 h-3" />}{busy ? "Saving..." : "Yes, Rcvd"}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================ */
/* Cash Denomination Summary Popup (selected rows ka total)      */
/* ============================================================ */
const CashDenominationSummaryPopup = ({ isOpen, onClose, rows = [], rangeLabel = "", onSaveRow, savingKey = null }) => {
  const rowKeyOf = (r) => r.date || "__total__";
  const toStrMap = (arr) => {
    const m = {};
    DENOMINATIONS.forEach((d) => { m[d] = ""; });
    (Array.isArray(arr) ? arr : []).forEach((b) => {
      const d = Number(b?.denomination), q = Number(b?.qty) || 0;
      if (DENOMINATIONS.includes(d) && q > 0) m[d] = String((Number(m[d]) || 0) + q);
    });
    return m;
  };

  const [edits, setEdits] = useState({});
  const [dirty, setDirty] = useState({});
  const [showSummary, setShowSummary] = useState(false);
  const [confirmRcv, setConfirmRcv] = useState(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  // rows aane/refresh hone par: jo row edit ho rahi hai usko chhod kar baaki seed karo
  useEffect(() => {
    if (!isOpen) return;
    setEdits((prev) => {
      const next = {};
      (rows || []).forEach((r) => {
        const k = rowKeyOf(r);
        next[k] = dirty[k] && prev[k] ? prev[k] : { emp: toStrMap(r.cashDenominations), adm: toStrMap(r.rcvdCashDenominations), cl: toStrMap(r.clinicCashDenominations), lb: toStrMap(r.labCashDenominations), cr: toStrMap(r.clinicRcvdCashDenominations), lr: toStrMap(r.labRcvdCashDenominations) };
      });
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, isOpen]);

  useEffect(() => { if (!isOpen) { setDirty({}); setShowSummary(false); setConfirmRcv(null); } }, [isOpen]);

  if (!isOpen) return null;

  const setQty = (k, side, d, v) => {
    setEdits((p) => ({ ...p, [k]: { ...(p[k] || { emp: {}, adm: {} }), [side]: { ...((p[k] || {})[side] || {}), [d]: v } } }));
    setDirty((p) => ({ ...p, [k]: true }));
  };
  const sumOf = (m) => DENOMINATIONS.reduce((sum, d) => sum + d * (Number((m || {})[d]) || 0), 0);
  const toBreakdown = (m) => DENOMINATIONS.map((d) => { const q = Number((m || {})[d]) || 0; return q > 0 ? { denomination: d, qty: q, amount: d * q } : null; }).filter(Boolean);
  const labelOf = (r) => {
    const raw = r.date || "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return formatDateToDDMMYYYY(raw);
    if (r.year && r.month) return `${MONTHS[r.month - 1].slice(0, 3)} ${r.year}`;
    return r.label || raw || "Total";
  };

  let gEmp = 0, gAdm = 0;
  (rows || []).forEach((r) => { const e = edits[rowKeyOf(r)]; if (e) { gEmp += sumOf(e.emp) + sumOf(e.cl) + sumOf(e.lb); gAdm += sumOf(e.adm) + sumOf(e.cr) + sumOf(e.lr); } });
  const gDiff = gAdm - gEmp;

  // ✅ Summary view: total of the whole date range (only 2 tables: Employee | Admin) — read-only
  const aggEdits = { emp: {}, adm: {}, cl: {}, lb: {}, cr: {}, lr: {} };
  (rows || []).forEach((r) => {
    const e = edits[rowKeyOf(r)];
    if (!e) return;
    Object.keys(aggEdits).forEach((key) => DENOMINATIONS.forEach((d) => {
      const q = Number((e[key] || {})[d]) || 0;
      if (q) aggEdits[key][d] = (aggEdits[key][d] || 0) + q;
    }));
  });

  const inputCls = "w-14 text-center text-xs font-bold text-slate-800 border rounded px-1 py-1 focus:outline-none focus:ring-2";

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[999999] flex items-center justify-center p-2 sm:p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-[1100px] shadow-2xl border border-emerald-200 overflow-hidden flex flex-col max-h-[94vh]" onClick={(e) => e.stopPropagation()}>
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-3 text-white flex items-center gap-3 flex-shrink-0">
          <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center flex-shrink-0"><FaMoneyBillWave className="w-4 h-4" /></div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-sm m-0">Cash Denomination — Date Wise</h3>
            <p className="text-[10px] text-white/85 m-0 mt-0.5 truncate">{rangeLabel} · Edit quantities in Table view and click Rcv</p>
          </div>
          <button type="button" onClick={() => setShowSummary((v) => !v)}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-colors ${showSummary ? "bg-white text-emerald-700 border-white" : "bg-white/15 text-white border-white/40 hover:bg-white/25"}`}>
            {showSummary ? "Table" : "Summary"}
          </button>
          <button type="button" onClick={onClose} className="w-7 h-7 rounded-md flex items-center justify-center text-white/80 hover:bg-white/20 hover:text-white"><FiX className="w-4 h-4" /></button>
        </div>

        {showSummary && (
          <div className="overflow-auto flex-1 p-3 space-y-4 bg-slate-50">
            {(rows || []).length === 0 && <div className="text-center text-xs font-bold text-slate-400 py-10">No rows for this period</div>}
            {(rows || []).length > 0 && [{ __agg: true }].map((r) => {
              const k = "__agg__";
              const e = aggEdits;
              const eAll = sumOf(e.emp) + sumOf(e.cl) + sumOf(e.lb);
              const aAll = sumOf(e.adm) + sumOf(e.cr) + sumOf(e.lr);
              const renderTriple = (side) => {
                const isEmp = side === "emp";
                const cols = [
                  { label: "Clinic", key: isEmp ? "cl" : "cr", head: "bg-blue-100 text-blue-800", ring: "focus:ring-blue-500/30" },
                  { label: "Lab", key: isEmp ? "lb" : "lr", head: "bg-purple-100 text-purple-800", ring: "focus:ring-purple-500/30" },
                  { label: "Pharmacy", key: isEmp ? "emp" : "adm", head: "bg-amber-100 text-amber-800", ring: "focus:ring-amber-500/30" },
                ];
                const grand = cols.reduce((s, c) => s + sumOf(e[c.key]), 0);
                const tc = isEmp ? "text-slate-900" : "text-white";
                return (
                  <div className={`rounded-lg border overflow-hidden bg-white ${isEmp ? "border-slate-200" : "border-emerald-200"}`}>
                    <div className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-wider ${isEmp ? "bg-slate-200 text-slate-700" : "bg-emerald-600 text-white"}`}>{isEmp ? "Employee Entry" : "Admin Received"}</div>
                    <table className="w-full text-[10px]">
                      <thead>
                        <tr className="bg-slate-100">
                          <th className="px-2 py-1 text-left font-bold text-slate-700 uppercase text-[9px]">Denom</th>
                          {cols.map((c) => <th key={c.label} className={`px-1 py-1 text-center font-bold uppercase text-[9px] border-l border-slate-200 ${c.head}`}>{c.label}</th>)}
                          <th className="px-2 py-1 text-right font-bold text-slate-700 uppercase text-[9px] border-l border-slate-200">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {DENOMINATIONS.map((d) => {
                          const rowAmt = cols.reduce((s, c) => s + d * (Number((e[c.key] || {})[d]) || 0), 0);
                          const rowQty = cols.reduce((s, c) => s + (Number((e[c.key] || {})[d]) || 0), 0);
                          return (
                            <tr key={d}>
                              <td className="px-2 py-px font-bold text-slate-700 whitespace-nowrap">₹{d} ×</td>
                              {cols.map((c) => (
                                <td key={c.label} className="px-1 py-px border-l border-slate-100">
                                  <input type="number" placeholder="0" value={(e[c.key] || {})[d] || ""} readOnly tabIndex={-1}
                                    className="w-full text-center text-[10px] font-bold text-slate-800 border border-slate-200 bg-slate-50 rounded px-1 py-0.5 focus:outline-none cursor-default" />
                                </td>
                              ))}
                              <td className="px-2 py-px text-right font-medium text-slate-700 border-l border-slate-100 whitespace-nowrap">{rowAmt > 0 ? `${rowQty} = ${fmt(rowAmt)}` : "—"}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                      <tfoot>
                        <tr className={isEmp ? "bg-slate-200" : "bg-emerald-600"}>
                          <td className={`px-2 py-1 font-black uppercase ${tc}`}>Total</td>
                          {cols.map((c) => <td key={c.label} className={`px-1 py-1 text-center font-black ${tc}`}>{fmtAmt(sumOf(e[c.key]))}</td>)}
                          <td className={`px-2 py-1 text-right font-black ${tc}`}>{fmtAmt(grand)}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                );
              };
              return (
                <div key={k} className="space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-black text-slate-800">{rangeLabel || "Total"}</span>
                    <span className="text-[10px] font-bold text-slate-500">Total — whole date range</span>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
                    {renderTriple("emp")}
                    {renderTriple("adm")}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className={`overflow-auto flex-1 ${showSummary ? "hidden" : ""}`}>
          <table className="w-full border-collapse text-xs min-w-[980px]">
            <thead className="sticky top-0 z-10">
              <tr className="bg-slate-100">
                <th className="px-2 py-2 text-center font-bold text-slate-700 uppercase tracking-wider text-[10px] border-b border-r border-slate-200">Date</th>
                <th className="px-2 py-2 text-left font-bold text-slate-700 uppercase tracking-wider text-[10px] border-b border-r border-slate-200">By</th>
                {DENOMINATIONS.map((d) => (
                  <th key={d} className="px-1 py-2 text-center font-bold text-slate-700 uppercase tracking-wider text-[10px] border-b border-r border-slate-200">₹{d}</th>
                ))}
                <th className="px-2 py-2 text-right font-bold text-slate-700 uppercase tracking-wider text-[10px] border-b border-r border-slate-200">Total</th>
                <th className="px-2 py-2 text-center font-bold text-slate-700 uppercase tracking-wider text-[10px] border-b border-r border-slate-200">Status</th>
                <th className="px-2 py-2 text-center font-bold text-slate-700 uppercase tracking-wider text-[10px] border-b border-slate-200">Action</th>
              </tr>
            </thead>
            <tbody>
              {(rows || []).length === 0 && (
                <tr><td colSpan={DENOMINATIONS.length + 5} className="text-center text-xs font-bold text-slate-400 py-10">No rows for this period</td></tr>
              )}
              {(rows || []).map((r) => {
                const k = rowKeyOf(r);
                const e = edits[k] || { emp: {}, adm: {} };
                const eSum = sumOf(e.emp), aSum = sumOf(e.adm);
                const eAll = eSum + sumOf(e.cl) + sumOf(e.lb), aAll = aSum + sumOf(e.cr) + sumOf(e.lr);
                const diff = aAll - eAll;
                const has = eAll > 0 || aAll > 0;
                const matched = Math.abs(diff) < 0.5;
                const isDirty = !!dirty[k];
                const cMap = e.cl || {};
                const lMap = e.lb || {};
                const crMap = e.cr || {};
                const lrMap = e.lr || {};
                const saving = savingKey === k;
                return (
                  <React.Fragment key={k}>
                    <tr className="bg-white">
                      <td rowSpan={6} className="px-2 py-2 text-center font-black text-slate-800 text-xs border-b-2 border-r border-slate-300 bg-slate-50 whitespace-nowrap">{labelOf(r)}</td>
                      <td className="px-2 py-1.5 font-bold text-slate-600 text-[10px] uppercase border-b border-r border-slate-100 bg-slate-50/60">Emp</td>
                      {DENOMINATIONS.map((d) => (
                        <td key={d} className="px-1 py-1 text-center border-b border-r border-slate-100">
                          <input type="number" min="0" placeholder="0" value={e.emp[d] || ""} onChange={(ev) => setQty(k, "emp", d, ev.target.value)} className={`${inputCls} border-slate-300 focus:ring-slate-500/30`} />
                        </td>
                      ))}
                      <td className="px-2 py-1.5 text-right font-black text-slate-800 border-b border-r border-slate-100 whitespace-nowrap">{fmtAmt(eSum)}</td>
                      <td rowSpan={6} className="px-2 py-1.5 text-center border-b-2 border-r border-slate-300">
                        {has ? (
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border whitespace-nowrap ${matched ? "text-emerald-700 bg-emerald-50 border-emerald-200" : "text-rose-700 bg-rose-50 border-rose-200"}`}>
                            {matched ? "MATCHED" : diff > 0 ? `RCVD MORE ${fmtAmt(Math.abs(diff))}` : `RCVD LESS ${fmtAmt(Math.abs(diff))}`}
                          </span>
                        ) : <span className="text-slate-300 font-bold">—</span>}
                      </td>
                      <td rowSpan={6} className="px-2 py-1.5 text-center border-b-2 border-slate-300">
                        {(() => {
                          const isRcvdRow = !!r.adminCashRcvd && !isDirty;
                          return (
                            <button type="button" disabled={saving || isRcvdRow || aAll <= 0}
                              title={isRcvdRow ? `Rcvd${r.adminCashRcvdBy ? ` by ${r.adminCashRcvdBy}` : ""}${r.adminCashRcvdAt ? ` · ${fmtSavedAt(r.adminCashRcvdAt)}` : ""}` : (aAll <= 0 ? "Enter admin received qty first" : "Click to confirm cash received")}
                              onClick={() => setConfirmRcv({ msg: `Did you receive ${fmtAmt(aAll)} in cash for ${labelOf(r)}?`, run: () => onSaveRow && onSaveRow(r, { empBreakdown: toBreakdown(e.emp), adminBreakdown: toBreakdown(e.adm), clinicBreakdown: toBreakdown(cMap), labBreakdown: toBreakdown(lMap), clinicRcvdBreakdown: toBreakdown(crMap), labRcvdBreakdown: toBreakdown(lrMap), empTotal: eAll, adminTotal: aAll, adminCashRcvd: true }).then((ok) => {
                                if (!ok) return;
                                setDirty((p) => ({ ...p, [k]: false }));
                                const othersPending = (rows || []).some((o) => {
                                  if (rowKeyOf(o) === k) return false;
                                  const oe = edits[rowKeyOf(o)];
                                  return oe && (sumOf(oe.adm) + sumOf(oe.cr) + sumOf(oe.lr)) > 0 && (!o.adminCashRcvd || dirty[rowKeyOf(o)]);
                                });
                                if (!othersPending) onClose(); // ✅ last pending date Rcvd -> popup closes
                              }) })}
                              className={`px-3 py-1.5 text-[11px] font-bold text-white rounded-lg inline-flex items-center gap-1 disabled:cursor-not-allowed ${isRcvdRow ? "bg-emerald-700" : "bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40"}`}>
                              {saving ? <FiRefreshCw className="w-3 h-3 animate-spin" /> : <FaCheckCircle className="w-3 h-3" />}
                              {saving ? "Saving" : isRcvdRow ? "Rcvd" : "Did you rcv?"}
                            </button>
                          );
                        })()}
                      </td>
                    </tr>
                    <tr className="bg-emerald-50/30">
                      <td className="px-2 py-1.5 font-bold text-emerald-700 text-[10px] uppercase border-b border-r border-slate-100">Rcvd</td>
                      {DENOMINATIONS.map((d) => (
                        <td key={d} className="px-1 py-1 text-center border-b border-r border-slate-100">
                          <input type="number" min="0" placeholder="0" value={e.adm[d] || ""} onChange={(ev) => setQty(k, "adm", d, ev.target.value)} className={`${inputCls} border-emerald-300 focus:ring-emerald-500/30`} />
                        </td>
                      ))}
                      <td className="px-2 py-1.5 text-right font-black text-emerald-700 border-b border-r border-slate-100 whitespace-nowrap">{fmtAmt(aSum)}</td>
                    </tr>
                    <tr className="bg-blue-50/30">
                      <td className="px-2 py-1.5 font-bold text-blue-700 text-[10px] uppercase border-b border-r border-slate-100">Cl Emp</td>
                      {DENOMINATIONS.map((d) => {
                        return (
                          <td key={d} className="px-1 py-1 text-center border-b border-r border-slate-100">
                            <input type="number" min="0" placeholder="0" value={cMap[d] || ""} onChange={(ev) => setQty(k, "cl", d, ev.target.value)} className={`${inputCls} border-blue-300 focus:ring-blue-500/30`} />
                          </td>
                        );
                      })}
                      <td className="px-2 py-1.5 text-right font-black text-blue-700 border-b border-r border-slate-100 whitespace-nowrap">{fmtAmt(sumOf(cMap))}</td>
                    </tr>
                    <tr className="bg-purple-50/30">
                      <td className="px-2 py-1.5 font-bold text-purple-700 text-[10px] uppercase border-b border-r border-slate-100">Lab Emp</td>
                      {DENOMINATIONS.map((d) => {
                        return (
                          <td key={d} className="px-1 py-1 text-center border-b border-r border-slate-100">
                            <input type="number" min="0" placeholder="0" value={lMap[d] || ""} onChange={(ev) => setQty(k, "lb", d, ev.target.value)} className={`${inputCls} border-purple-300 focus:ring-purple-500/30`} />
                          </td>
                        );
                      })}
                      <td className="px-2 py-1.5 text-right font-black text-purple-700 border-b border-r border-slate-100 whitespace-nowrap">{fmtAmt(sumOf(lMap))}</td>
                    </tr>
                    <tr className="bg-blue-50/30">
                      <td className="px-2 py-1.5 font-bold text-blue-700 text-[10px] uppercase border-b border-r border-slate-100">Cl Rcvd</td>
                      {DENOMINATIONS.map((d) => {
                        return (
                          <td key={d} className="px-1 py-1 text-center border-b border-r border-slate-100">
                            <input type="number" min="0" placeholder="0" value={crMap[d] || ""} onChange={(ev) => setQty(k, "cr", d, ev.target.value)} className={`${inputCls} border-blue-300 focus:ring-blue-500/30`} />
                          </td>
                        );
                      })}
                      <td className="px-2 py-1.5 text-right font-black text-blue-700 border-b border-r border-slate-100 whitespace-nowrap">{fmtAmt(sumOf(crMap))}</td>
                    </tr>
                    <tr className="bg-purple-50/30">
                      <td className="px-2 py-1.5 font-bold text-purple-700 text-[10px] uppercase border-b-2 border-r border-slate-300">Lab Rcvd</td>
                      {DENOMINATIONS.map((d) => {
                        return (
                          <td key={d} className="px-1 py-1 text-center border-b-2 border-r border-slate-300">
                            <input type="number" min="0" placeholder="0" value={lrMap[d] || ""} onChange={(ev) => setQty(k, "lr", d, ev.target.value)} className={`${inputCls} border-purple-300 focus:ring-purple-500/30`} />
                          </td>
                        );
                      })}
                      <td className="px-2 py-1.5 text-right font-black text-purple-700 border-b-2 border-r border-slate-300 whitespace-nowrap">{fmtAmt(sumOf(lrMap))}</td>
                    </tr>
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between gap-2 px-4 py-3 bg-slate-50 border-t border-slate-200 flex-shrink-0 flex-wrap">
          <div className="text-[11px] font-black text-slate-700 flex items-center gap-3 flex-wrap">
            <span>Employee: {fmtAmt(gEmp)}</span>
            <span className="text-emerald-700">Received: {fmtAmt(gAdm)}</span>
            {(gEmp > 0 || gAdm > 0) && (
              <span className={Math.abs(gDiff) < 0.5 ? "text-emerald-700" : "text-rose-700"}>
                {Math.abs(gDiff) < 0.5 ? "MATCHED" : `${gDiff > 0 ? "MORE" : "LESS"} ${fmtAmt(Math.abs(gDiff))}`}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {(() => {
              const withAdmin = (rows || []).filter((r) => { const e = edits[rowKeyOf(r)]; return e && (sumOf(e.adm) + sumOf(e.cr) + sumOf(e.lr)) > 0; });
              const pending = withAdmin.filter((r) => !r.adminCashRcvd || dirty[rowKeyOf(r)]);
              const allRcvd = withAdmin.length > 0 && pending.length === 0;
              const pendingAmt = pending.reduce((t, r) => { const e = edits[rowKeyOf(r)]; return t + sumOf(e.adm) + sumOf(e.cr) + sumOf(e.lr); }, 0);
              const runAll = async () => {
                for (const r of pending) {
                  const k = rowKeyOf(r); const e = edits[k] || {};
                  const ok = await onSaveRow(r, { empBreakdown: toBreakdown(e.emp), adminBreakdown: toBreakdown(e.adm), clinicBreakdown: toBreakdown(e.cl), labBreakdown: toBreakdown(e.lb), clinicRcvdBreakdown: toBreakdown(e.cr), labRcvdBreakdown: toBreakdown(e.lr), empTotal: sumOf(e.emp) + sumOf(e.cl) + sumOf(e.lb), adminTotal: sumOf(e.adm) + sumOf(e.cr) + sumOf(e.lr), adminCashRcvd: true });
                  if (ok) setDirty((p) => ({ ...p, [k]: false })); else return;
                }
                onClose(); // ✅ all dates Rcvd -> popup closes
              };
              return (
                <button type="button" disabled={allRcvd || withAdmin.length === 0 || !!savingKey}
                  title={allRcvd ? "All dates are Rcvd" : withAdmin.length === 0 ? "Enter admin received qty first" : "Click to confirm cash received"}
                  onClick={() => setConfirmRcv({ msg: `Did you receive ${fmtAmt(pendingAmt)} in cash for ${rangeLabel || "this range"}? (${pending.length} date${pending.length > 1 ? "s" : ""})`, run: runAll })}
                  className={`px-4 py-2 text-xs font-bold text-white rounded-lg inline-flex items-center gap-1.5 disabled:cursor-not-allowed ${allRcvd ? "bg-emerald-700" : "bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50"}`}>
                  {savingKey ? <FiRefreshCw className="w-3 h-3 animate-spin" /> : <FaCheckCircle className="w-3 h-3" />}
                  {allRcvd ? "Rcvd" : "Did you rcv?"}
                </button>
              );
            })()}
            <button type="button" onClick={onClose} className="px-5 py-2 text-xs font-bold text-white bg-slate-600 hover:bg-slate-700 rounded-lg">Close</button>
          </div>
        </div>
      </div>
      <ConfirmRcvModal confirm={confirmRcv} busy={confirmBusy} onCancel={() => setConfirmRcv(null)}
        onYes={async () => { setConfirmBusy(true); try { await confirmRcv.run(); } finally { setConfirmBusy(false); setConfirmRcv(null); } }} />
    </div>
  );
};
/* ============================================================ */
/* Target Progress Strip                                         */
/* ============================================================ */
const TargetProgressStrip = ({ rangeTarget, achieved, hasTarget, rangeLabel = "Target", targetFootFall = 0, achievedFootFall = 0 }) => {
  if (!hasTarget || rangeTarget <= 0) return null;

  const diff = achieved - rangeTarget;
  const diffAbs = Math.abs(diff);
  const pct = rangeTarget > 0 ? (achieved / rangeTarget) * 100 : 0;
  const shortPct = 100 - pct;

  let statusLabel = "PENDING", statusColor = "text-slate-500", barColor = "bg-slate-400", displayPct = `${pct.toFixed(0)}%`;
  if (diffAbs < 0.5) { statusLabel = "MATCHED"; statusColor = "text-emerald-700"; barColor = "bg-emerald-500"; displayPct = "100%"; }
  else if (diff > 0) { statusLabel = "EXCEEDED"; statusColor = "text-blue-700"; barColor = "bg-blue-500"; displayPct = `+${(pct - 100).toFixed(0)}%`; }
  else { statusLabel = "SHORTFALL"; statusColor = "text-rose-700"; barColor = "bg-rose-500"; displayPct = `-${shortPct.toFixed(0)}%`; }

  const barWidth = Math.min(pct, 100);
  const formatAmt = (val) => `₹${fmt(Math.round(val))}`;

  return (
    <div className="mt-2.5 pt-2 border-t border-slate-200/70">
      <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-wide mb-1.5">
        <span className="text-slate-500">{rangeLabel}</span>
        <span className={statusColor}>{statusLabel}</span>
      </div>
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className="text-[11px] font-black text-slate-800">{formatAmt(achieved)} / {formatAmt(rangeTarget)}</span>
        <span className={`text-[10px] font-black ${statusColor}`}>{displayPct}</span>
      </div>
      <div className="w-full h-1 rounded-full bg-slate-200 overflow-hidden">
        <div className={`h-full ${barColor} transition-all`} style={{ width: `${barWidth}%` }} />
      </div>
      {diffAbs >= 0.5 && (
        <div className={`text-[9px] font-bold mt-1 ${statusColor}`}>
          {diff > 0 ? `+₹${fmt(Math.round(diffAbs))} surplus (+${shortPct.toFixed(0)}%)` : `−₹${fmt(Math.round(diffAbs))} short (-${shortPct.toFixed(0)}%)`}
        </div>
      )}
    </div>
  );
};

const CategoryCard = ({ title, icon, footfall, total, data, accent = "blue", rangeTarget = 0, hasTarget = false, rangeLabel = "Target", isCustom = false, rangeTargetFF = 0 }) => {
  const metrics = [
    { label: "Cash", key: "cash", icon: FaMoneyBillWave, color: "text-emerald-600" },
    { label: "Online", key: "online", icon: FaGlobe, color: "text-sky-600" },
    { label: "Due", key: "due", icon: FaTimesCircle, color: "text-rose-600" },
  ];
  const accentMap = {
    blue: { box: "bg-blue-50 text-blue-600", border: "border-slate-200", title: "text-slate-700" },
    purple: { box: "bg-purple-50 text-purple-600", border: "border-slate-200", title: "text-slate-700" },
    emerald: { box: "bg-emerald-50 text-emerald-600", border: "border-slate-200", title: "text-slate-700" },
    amber: { box: "bg-amber-50 text-amber-600", border: "border-amber-300", title: "text-slate-700" },
    rose: { box: "bg-rose-50 text-rose-600", border: "border-rose-200", title: "text-slate-700" },
    cyan: { box: "bg-cyan-50 text-cyan-600", border: "border-cyan-200", title: "text-slate-700" },
    indigo: { box: "bg-indigo-50 text-indigo-600", border: "border-indigo-200", title: "text-slate-700" },
    fuchsia: { box: "bg-fuchsia-50 text-fuchsia-600", border: "border-fuchsia-200", title: "text-slate-700" },
  };
  const a = accentMap[accent] || accentMap.blue;

  const formatSmartAmt = (val) => {
    const roundedNum = Math.round(Number(val) || 0);
    let displayStr = "";
    if (roundedNum >= 10000000) displayStr = `₹${(roundedNum / 10000000).toFixed(2).replace(/\.00$/, '')} Cr`;
    else if (roundedNum >= 100000) displayStr = `₹${(roundedNum / 100000).toFixed(2).replace(/\.00$/, '')} L`;
    else if (roundedNum >= 1000) displayStr = `₹${(roundedNum / 1000).toFixed(1).replace(/\.0$/, '')}K`;
    else displayStr = `₹${fmt(roundedNum)}`;
    return (
      <span className="group relative inline-block cursor-help">
        {displayStr}
        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:flex flex-col items-center z-[999] pointer-events-none">
          <span className="bg-slate-800 text-white text-[11px] font-medium py-1.5 px-3 rounded-md shadow-2xl whitespace-nowrap tracking-wide">
            Exact: <span className="font-bold text-emerald-300">₹{fmt(roundedNum)}</span>
          </span>
          <span className="w-2.5 h-2.5 bg-slate-800 transform rotate-45 -mt-1.5"></span>
        </span>
      </span>
    );
  };

  const isAmountShort = hasTarget && rangeTarget > 0 && total < rangeTarget;
  const amountColor = hasTarget && rangeTarget > 0 ? (isAmountShort ? "text-rose-600" : "text-emerald-600") : "text-slate-900";
  const AmountIcon = isAmountShort ? FaArrowDown : FaArrowUp;
  const amountIconClass = `w-3.5 h-3.5 ${amountColor} ${isAmountShort ? "rotate-45" : "-rotate-45"}`;
  const amountPrefix = (!isAmountShort && total > rangeTarget) ? "+" : "";

  const isFFShort = hasTarget && rangeTargetFF > 0 && footfall < rangeTargetFF;
  const ffColor = hasTarget && rangeTargetFF > 0 ? (isFFShort ? "text-rose-600" : "text-emerald-600") : "text-slate-900";
  const FFIcon = isFFShort ? FaArrowDown : FaArrowUp;
  const ffIconClass = `w-3.5 h-3.5 ${ffColor} ${isFFShort ? "rotate-45" : "-rotate-45"}`;
  const ffPrefix = (!isFFShort && footfall > rangeTargetFF) ? "+" : "";

  return (
    <div className={`bg-white rounded-lg border p-3 hover:border-blue-300 transition-colors ${a.border}`}>
      <div className="flex items-start gap-2 mb-2">
        <span className={`w-8 h-8 rounded-md flex items-center justify-center text-sm flex-shrink-0 ${a.box}`}>{icon}</span>
        <div className={`text-[12px] font-black uppercase tracking-wider leading-8 ${a.title}`}>{title}</div>
      </div>
      <div className="space-y-1 mb-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-black text-slate-800 uppercase tracking-wide">TOTAL:</span>
          <span className="text-[14px] font-black flex items-center gap-1">
            {hasTarget && rangeTarget > 0 ? (
              <>
                {React.createElement(AmountIcon, { className: amountIconClass })}
                <span className={amountColor}>{amountPrefix}{formatSmartAmt(total)}</span>
                <span className="text-slate-900"> / {formatSmartAmt(rangeTarget)}</span>
              </>
            ) : (
              <span className="text-slate-900">{formatSmartAmt(total)}</span>
            )}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-black text-slate-800 uppercase tracking-wide">FOOTFALL:</span>
          <span className="text-[14px] font-black flex items-center gap-1">
            {hasTarget && rangeTargetFF > 0 ? (
              <>
                {React.createElement(FFIcon, { className: ffIconClass })}
                <span className={ffColor}>{ffPrefix}{Math.round(footfall)}</span>
                <span className="text-slate-900"> / {Math.round(rangeTargetFF)}</span>
              </>
            ) : (
              <span className="text-slate-900">{Math.round(footfall)}</span>
            )}
          </span>
        </div>
      </div>
      <div className="space-y-1 pt-2 border-t border-slate-100">
        {metrics.map((m) => {
          const Icon = m.icon;
          const val = Number(data[m.key]) || 0;
          return (
            <div key={m.key} className="flex items-center justify-between text-[11px]">
              <span className="flex items-center gap-1.5 text-slate-600 font-bold"><Icon className={`w-2.5 h-2.5 ${m.color}`} /> {m.label}</span>
              <span className={`font-black ${m.color}`}>{formatSmartAmt(val)}</span>
            </div>
          );
        })}
      </div>
      {hasTarget && (
        <TargetProgressStrip rangeTarget={rangeTarget} achieved={total} hasTarget={hasTarget}
          rangeLabel={rangeLabel} targetFootFall={rangeTargetFF} achievedFootFall={footfall} />
      )}
    </div>
  );
};

const GrandTotalCard = ({ total, cash, online, due, footFall, rangeTarget = 0, hasTarget = false, rangeLabel = "Target", rangeTargetFF = 0 }) => {
  const formatSmartAmt = (val) => {
    const roundedNum = Math.round(Number(val) || 0);
    if (roundedNum >= 10000000) return `₹${(roundedNum / 10000000).toFixed(2).replace(/\.00$/, '')} Cr`;
    if (roundedNum >= 100000) return `₹${(roundedNum / 100000).toFixed(2).replace(/\.00$/, '')} L`;
    if (roundedNum >= 1000) return `₹${(roundedNum / 1000).toFixed(1).replace(/\.0$/, '')}K`;
    return `₹${fmt(roundedNum)}`;
  };

  const diff = total - rangeTarget;
  const diffAbs = Math.abs(diff);
  const pct = rangeTarget > 0 ? (total / rangeTarget) * 100 : 0;
  const shortPct = 100 - pct;
  const barWidth = Math.min(pct, 100);

  let statusLabel = "PENDING", barColor = "bg-white/60", displayPct = `${pct.toFixed(0)}%`;
  if (rangeTarget > 0) {
    if (diffAbs < 0.5) { statusLabel = "MATCHED"; barColor = "bg-emerald-300"; displayPct = "100%"; }
    else if (diff > 0) { statusLabel = "EXCEEDED"; barColor = "bg-cyan-300"; displayPct = `+${(pct - 100).toFixed(0)}%`; }
    else { statusLabel = "SHORTFALL"; barColor = "bg-rose-300"; displayPct = `-${shortPct.toFixed(0)}%`; }
  }

  const totalPrefix = (hasTarget && total > rangeTarget) ? "+" : "";
  const ffPrefix = (hasTarget && rangeTargetFF > 0 && footFall > rangeTargetFF) ? "+" : "";

  return (
    <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg p-3 text-white shadow-md shadow-blue-500/20">
      <div className="flex items-start gap-2 mb-2">
        <span className="w-8 h-8 rounded-md bg-white/20 flex items-center justify-center text-sm flex-shrink-0"><FaRupeeSign /></span>
        <div className="text-[12px] font-black uppercase tracking-wider leading-8 text-white">Grand Total</div>
      </div>
      <div className="space-y-1 mb-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-black text-white uppercase tracking-wide">GRAND TOTAL:</span>
          <span className="text-[14px] font-black text-white">
            {hasTarget && rangeTarget > 0 ? `${totalPrefix}${formatSmartAmt(total)} / ${formatSmartAmt(rangeTarget)}` : formatSmartAmt(total)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-black text-white uppercase tracking-wide">FOOTFALL TOTAL:</span>
          <span className="text-[14px] font-black text-white">
            {hasTarget && rangeTargetFF > 0 ? `${ffPrefix}${footFall} / ${Math.round(rangeTargetFF)}` : footFall}
          </span>
        </div>
      </div>
      <div className="space-y-1 pt-2 border-t border-white/20">
        {[{ label: "Cash", val: cash, isDue: false }, { label: "Online", val: online, isDue: false }, { label: "Due", val: due, isDue: true }].map((m) => (
          <div key={m.label} className="flex items-center justify-between text-[11px]">
            <span className="flex items-center gap-1.5 text-white/80 font-bold">{m.label}</span>
            <span className={`font-black ${m.isDue ? "text-rose-200" : "text-white"}`}>{formatSmartAmt(m.val)}</span>
          </div>
        ))}
      </div>
      {hasTarget && rangeTarget > 0 && (
        <div className="mt-2.5 pt-2 border-t border-white/20">
          <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-wide mb-1.5">
            <span className="text-white/70">{rangeLabel}</span>
            <span className="text-white">{statusLabel}</span>
          </div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] font-black text-white">{formatSmartAmt(total)} / {formatSmartAmt(rangeTarget)}</span>
            <span className="text-[10px] font-black text-white/90">{displayPct}</span>
          </div>
          <div className="w-full h-1 rounded-full bg-white/20 overflow-hidden">
            <div className={`h-full ${barColor}`} style={{ width: `${barWidth}%` }} />
          </div>
          {diffAbs >= 0.5 && (
            <div className="text-[9px] font-bold mt-1 text-white/90">
              {diff > 0 ? `+₹${fmt(Math.round(diffAbs))} surplus (+${shortPct.toFixed(0)}%)` : `−₹${fmt(Math.round(diffAbs))} short (-${shortPct.toFixed(0)}%)`}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const AddTargetModal = ({ isOpen, onClose, onSave, saving, editTarget = null, allTargets = [] }) => {
  const isEditMode = !!editTarget;
  const defaultFYStart = isEditMode ? getFYStartForMonth(Number(editTarget.year), Number(editTarget.month)) : getCurrentFYStartYear();
  const [fyStartYear, setFyStartYear] = useState(defaultFYStart);
  const [categories, setCategories] = useState([]);
  const [grid, setGrid] = useState({});
  const [fyError, setFyError] = useState("");
  const [showAddSegment, setShowAddSegment] = useState(false);
  const [newSegName, setNewSegName] = useState("");
  const [newSegCol1, setNewSegCol1] = useState("SALES");
  const [newSegCol2, setNewSegCol2] = useState("FOOTFALL");

  const [newSegAssoc, setNewSegAssoc] = useState("Pharmacy");
  const [newSegCard, setNewSegCard] = useState(false);

  const currentFYStart = getCurrentFYStartYear();

  const fyOptions = useMemo(() => {
    const arr = [];
    const endYear = currentFYStart + 2;
    for (let y = FY_START_FROM; y <= endYear; y++) arr.push(y);
    if (isEditMode && !arr.includes(defaultFYStart)) { arr.push(defaultFYStart); arr.sort((a, b) => a - b); }
    return arr;
  }, [currentFYStart, isEditMode, defaultFYStart]);

  useEffect(() => {
    if (isOpen) {
      setFyError("");
      setFyStartYear(defaultFYStart);
      let savedCats = [];
      try {
        const stored = localStorage.getItem("revenue_custom_segments");
        if (stored) savedCats = JSON.parse(stored);
      } catch (e) { console.error(e); }
      const allCats = [...DEFAULT_CATEGORIES, ...savedCats];
      setCategories(allCats);
    }
  }, [isOpen, defaultFYStart]);

  useEffect(() => {
    if (!isOpen) return;

    let savedCats = [];
    try {
      const stored = localStorage.getItem("revenue_custom_segments");
      if (stored) savedCats = JSON.parse(stored);
    } catch (e) { console.error(e); }
    const allCats = [...DEFAULT_CATEGORIES, ...savedCats];

    const emptyGrid = {};
    FY_MONTH_ORDER.forEach((m) => {
      emptyGrid[m] = {};
      allCats.forEach((c) => { emptyGrid[m][c.key] = { amount: "", footFall: "" }; });
    });

    if (isEditMode && editTarget) {
      const editMonth = Number(editTarget.month);
      const editYear = Number(editTarget.year);
      const editFYStart = getFYStartForMonth(editYear, editMonth);
      if (editFYStart === fyStartYear) {
        allCats.forEach((cat) => {
          const catData = editTarget.categories?.[cat.key];
          if (catData) {
            emptyGrid[editMonth][cat.key].amount = catData.amount > 0 ? (catData.amount / 100000).toFixed(2).replace(/\.00$/, '') : "";
            emptyGrid[editMonth][cat.key].footFall = catData.footFall > 0 ? String(catData.footFall) : "";
          }
        });
      }
    } 
    else if (!isEditMode && allTargets && allTargets.length > 0) {
      allTargets.forEach(t => {
        const tMonth = Number(t.month);
        const tYear = Number(t.year);
        const tFyStart = getFYStartForMonth(tYear, tMonth);
        
        if (tFyStart === fyStartYear && emptyGrid[tMonth] && emptyGrid[tMonth][t.category]) {
          if (Number(t.amount) > 0) {
            emptyGrid[tMonth][t.category].amount = (Number(t.amount) / 100000).toFixed(2).replace(/\.00$/, '');
          }
          if (Number(t.footFall) > 0) {
            emptyGrid[tMonth][t.category].footFall = String(t.footFall);
          }
        }
      });
    }
    
    FY_MONTH_ORDER.forEach((m) => {
      const wp = emptyGrid[m].wPharmacy || { amount: "", footFall: "" };
      const cp = emptyGrid[m].clinicPharmacy || { amount: "", footFall: "" };
      const tAmt = (Number(wp.amount) || 0) + (Number(cp.amount) || 0);
      const tFF = (Number(wp.footFall) || 0) + (Number(cp.footFall) || 0);
      emptyGrid[m].retailPharmacy = {
        amount: tAmt > 0 ? String(tAmt) : "",
        footFall: tFF > 0 ? String(tFF) : "",
      };
    });

    setGrid(emptyGrid);
  }, [isOpen, fyStartYear, editTarget, allTargets, isEditMode]);

  if (!isOpen) return null;

  const handleAddSegmentSubmit = () => {
    if (!newSegName.trim()) return;
    const key = `custom_${Date.now()}`;
    const color = COLOR_PALETTE[categories.length % COLOR_PALETTE.length].color;

    const newCat = {
      key,
      label: newSegName.trim(),
      color,
      short: newSegName.slice(0, 2).toUpperCase(),
      col1: newSegCol1.trim() || "SALES",
      col2: newSegCol2.trim() || "FOOTFALL",
      associatedWith: newSegAssoc,
      cardNeeded: newSegCard
    };

    const updatedCats = [...categories, newCat];
    setCategories(updatedCats);
    try { localStorage.setItem("revenue_custom_segments", JSON.stringify(updatedCats.filter(c => c.key.startsWith("custom_")))); } catch (e) { console.error(e); }
    setGrid(prev => {
      const next = { ...prev };
      FY_MONTH_ORDER.forEach((m) => { next[m] = { ...(next[m] || {}), [key]: { amount: "", footFall: "" } }; });
      return next;
    });
    setNewSegName(""); setNewSegCol1("SALES"); setNewSegCol2("FOOTFALL"); setNewSegAssoc("Pharmacy"); setNewSegCard(false); setShowAddSegment(false);
  };

  const handleRemoveSegment = (catKey) => {
    if (!window.confirm("Are you sure you want to remove this segment?")) return;
    const updatedCats = categories.filter(c => c.key !== catKey);
    setCategories(updatedCats);
    try { localStorage.setItem("revenue_custom_segments", JSON.stringify(updatedCats.filter(c => c.key.startsWith("custom_")))); } catch (e) { console.error(e); }
    setGrid(prev => {
      const next = { ...prev };
      FY_MONTH_ORDER.forEach((m) => { if (next[m]) delete next[m][catKey]; });
      return next;
    });
  };

  const handleSubmit = () => {
    const entries = [];
    let totalAmt = 0, totalFootFall = 0;
    FY_MONTH_ORDER.forEach((m) => {
      const calendarYear = m >= 4 ? fyStartYear : fyStartYear + 1;
      categories.forEach((cat) => {
        const amtRaw = grid?.[m]?.[cat.key]?.amount;
        const ffRaw = grid?.[m]?.[cat.key]?.footFall;
        const amt = (Number(amtRaw) || 0) * 100000;
        const ff = Number(ffRaw) || 0;
        if (amt > 0 || ff > 0) {
          entries.push({ category: cat.key, categoryLabel: cat.label, month: m, year: calendarYear, amount: amt, footFall: ff });
          totalAmt += amt; totalFootFall += ff;
        }
      });
    });
    if (entries.length === 0) { setFyError("Please enter at least one amount or footfall in the grid"); return; }
    setFyError("");
    onSave({ mode: isEditMode ? "edit" : "fy", fyStartYear, entries, totalAmount: totalAmt, totalFootFall, editTarget: isEditMode ? editTarget : null });
  };

  const handleGridChange = (month, catKey, field, value) => {
    setGrid((prev) => {
      const next = {
        ...prev,
        [month]: {
          ...(prev[month] || {}),
          [catKey]: { ...(prev[month]?.[catKey] || { amount: "", footFall: "" }), [field]: value },
        },
      };
      if (catKey === "wPharmacy" || catKey === "clinicPharmacy") {
        const wp = next[month]?.wPharmacy || { amount: "", footFall: "" };
        const cp = next[month]?.clinicPharmacy || { amount: "", footFall: "" };
        const tAmt = (Number(wp.amount) || 0) + (Number(cp.amount) || 0);
        const tFF = (Number(wp.footFall) || 0) + (Number(cp.footFall) || 0);
        next[month] = {
          ...next[month],
          retailPharmacy: {
            amount: tAmt > 0 ? String(tAmt) : "",
            footFall: tFF > 0 ? String(tFF) : "",
          },
        };
      }
      return next;
    });
  };

  const getCategoryTotal = (catKey, field) => {
    let sum = 0;
    FY_MONTH_ORDER.forEach((m) => { const val = Number(grid?.[m]?.[catKey]?.[field]) || 0; sum += field === "amount" ? val * 100000 : val; });
    return sum;
  };
  const getMonthTotal = (month, field) => {
    let sum = 0;
    categories.forEach((c) => { 
      if (c.key === "retailPharmacy") return; 
      const val = Number(grid?.[month]?.[c.key]?.[field]) || 0; 
      sum += field === "amount" ? val * 100000 : val; 
    });
    return sum;
  };
  const getGrandTotal = (field) => { 
    let sum = 0; 
    categories.forEach((c) => { 
      if (c.key === "retailPharmacy") return; 
      sum += getCategoryTotal(c.key, field); 
    }); 
    return sum; 
  };
  const editMonth = isEditMode ? Number(editTarget.month) : null;
  const styles = getDynamicStyles(categories);

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[999999] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-[95vw] shadow-2xl border border-purple-200 overflow-hidden flex flex-col max-h-[95vh]">
        <div className={`px-5 py-4 text-white flex items-center gap-3 flex-shrink-0 ${isEditMode ? "bg-gradient-to-r from-blue-600 to-indigo-600" : "bg-gradient-to-r from-purple-600 to-indigo-600"}`}>
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
            {isEditMode ? <FaEdit className="w-5 h-5" /> : <FiTarget className="w-5 h-5" />}
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-sm m-0">{isEditMode ? `Edit Target for ${MONTHS[editMonth - 1]} ${editTarget.year}` : "Set Your Target"}</h3>
            <p className="text-[10px] text-white/80 m-0 mt-0.5">{isEditMode ? "Update the target values for this month" : "Enter targets for the full Financial Year"}</p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setShowAddSegment(true)} className="px-3 py-1.5 text-[11px] font-bold text-purple-700 bg-white rounded shadow-sm hover:bg-purple-50 flex items-center gap-1.5 transition-colors">
              <FaPlus className="w-3 h-3" /> Add Segment
            </button>
            <button type="button" onClick={onClose} disabled={saving} className="w-7 h-7 rounded-md flex items-center justify-center text-white/80 hover:bg-white/20 hover:text-white disabled:opacity-50 ml-2">
              <FiX className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-3 overflow-y-auto flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <label className="text-[10px] font-bold text-purple-700 uppercase">Financial Year:</label>
              <select value={fyStartYear} onChange={(e) => setFyStartYear(Number(e.target.value))} disabled={isEditMode}
                className="h-9 text-xs font-bold text-purple-800 bg-white border border-purple-300 rounded px-3 focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500 disabled:bg-slate-100 disabled:text-slate-500">
                {fyOptions.map((y) => (<option key={y} value={y}>FY {formatFY(y)}</option>))}
              </select>
            </div>
            <div className="text-[10px] font-semibold text-slate-500">({FY_MONTH_SHORT[4]} {fyStartYear} → {FY_MONTH_SHORT[3]} {fyStartYear + 1})</div>
            <div className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded flex items-center gap-1">
              <FaEquals className="w-3 h-3" /> Total Pharmacy = W Pharmacy + Clinic Pharmacy (auto)
            </div>
          </div>

          <div className="border border-purple-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto overflow-y-auto max-h-[75vh]">
              <table className="w-full text-xs">
                <thead>
                  <tr>
                    <th className="px-2 py-2 text-center font-bold text-white uppercase tracking-wider text-[10px] border-r border-b border-purple-700 bg-purple-700 sticky left-0 z-20 whitespace-nowrap w-[80px]" rowSpan={2}>Month</th>
                    {categories.map((cat) => (
                      <th key={cat.key} colSpan={2} className={`px-2 py-2 text-center font-bold text-white uppercase tracking-wider text-[10px] border-r border-b ${styles.header[cat.key]} whitespace-nowrap relative group`}>
                        {cat.label}
                        {cat.key === "retailPharmacy" && <span className="ml-1 text-[8px] bg-white/30 px-1 py-0.5 rounded">AUTO</span>}
                        {cat.key.startsWith("custom_") && (
                          <button type="button" onClick={() => handleRemoveSegment(cat.key)} className="absolute top-1/2 -translate-y-1/2 right-2 p-1 rounded text-white/70 hover:bg-red-600 hover:text-white transition-colors" title="Remove Segment">
                            <FaMinusCircle className="w-4 h-4" />
                          </button>
                        )}
                      </th>
                    ))}
                    <th className="px-2 py-2 text-center font-bold text-white uppercase tracking-wider text-[10px] bg-indigo-700 border-b border-indigo-800 whitespace-nowrap" colSpan={2}>Total</th>
                  </tr>
                  <tr>
                    {categories.map((cat) => (
                      <React.Fragment key={cat.key}>
                        <th className={`px-1.5 py-1.5 text-center font-bold uppercase tracking-wider text-[9px] border-r border-b ${styles.sub[cat.key]} whitespace-nowrap w-[80px]`}>{cat.col1 || "Amount"} (₹ Lakhs)</th>
                        <th className={`px-1.5 py-1.5 text-center font-bold uppercase tracking-wider text-[9px] border-r border-b ${styles.sub[cat.key]} whitespace-nowrap w-[80px]`}>{cat.col2 || "FootFall"}</th>
                      </React.Fragment>
                    ))}
                    <th className="px-1.5 py-1.5 text-center font-bold text-indigo-700 uppercase tracking-wider text-[9px] border-r border-b border-indigo-100 bg-indigo-50 whitespace-nowrap w-[80px]">Total</th>
                    <th className="px-1.5 py-1.5 text-center font-bold text-indigo-700 uppercase tracking-wider text-[9px] border-b border-indigo-100 bg-indigo-50 whitespace-nowrap w-[80px]">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {FY_MONTH_ORDER.map((m) => {
                    const yr = m >= 4 ? fyStartYear : fyStartYear + 1;
                    const isEditRow = isEditMode && m === editMonth;
                    const monthTotalAmount = getMonthTotal(m, "amount");
                    const monthTotalFF = getMonthTotal(m, "footFall");
                    return (
                      <tr key={m} className={`hover:bg-slate-50 ${isEditRow ? "bg-blue-50/50" : ""}`}>
                        <td className={`px-2 py-2 text-center font-bold text-[11px] border-r border-b sticky left-0 z-10 whitespace-nowrap w-[80px] ${isEditRow ? "bg-blue-100 text-blue-800" : "bg-slate-50 text-slate-700"}`}>
                          <div>{FY_MONTH_SHORT[m]}</div>
                          <div className="text-[9px] font-semibold text-slate-500 mt-0.5">{yr}</div>
                        </td>
                        {categories.map((cat) => {
                          const isAuto = cat.key === "retailPharmacy";
                          let cellData = grid?.[m]?.[cat.key] || { amount: "", footFall: "" };
                          if (isAuto) {
                            const wp = grid?.[m]?.wPharmacy || { amount: "", footFall: "" };
                            const cp = grid?.[m]?.clinicPharmacy || { amount: "", footFall: "" };
                            const tAmt = (Number(wp.amount) || 0) + (Number(cp.amount) || 0);
                            const tFF = (Number(wp.footFall) || 0) + (Number(cp.footFall) || 0);
                            cellData = {
                              amount: tAmt > 0 ? String(tAmt) : "",
                              footFall: tFF > 0 ? String(tFF) : "",
                            };
                          }

                          return (
                            <React.Fragment key={cat.key}>
                              <td className={`px-1 py-1.5 border-r border-b text-center ${isEditRow ? "bg-blue-50" : isAuto ? "bg-amber-50/40" : "bg-white"}`}>
                                <input type="number" min="0" placeholder="0" value={cellData.amount} readOnly={isAuto} disabled={isAuto}
                                  onChange={(e) => handleGridChange(m, cat.key, "amount", e.target.value)}
                                  className={`w-full text-center text-[11px] font-bold text-slate-800 bg-white border rounded px-1 py-1 focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500 disabled:bg-amber-50 disabled:text-amber-800 disabled:cursor-not-allowed ${isEditRow ? "border-blue-400" : "border-slate-300"}`} />
                              </td>
                              <td className={`px-1 py-1.5 border-r border-b text-center ${isEditRow ? "bg-blue-50" : isAuto ? "bg-amber-50/40" : "bg-white"}`}>
                                <input type="number" min="0" placeholder="0" value={cellData.footFall} readOnly={isAuto} disabled={isAuto}
                                  onChange={(e) => handleGridChange(m, cat.key, "footFall", e.target.value)}
                                  className={`w-full text-center text-[11px] font-bold text-slate-800 bg-white border rounded px-1 py-1 focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500 disabled:bg-amber-50 disabled:text-amber-800 disabled:cursor-not-allowed ${isEditRow ? "border-blue-400" : "border-slate-300"}`} />
                              </td>
                            </React.Fragment>
                          );
                        })}
                        <td className="px-2 py-2 text-center font-black text-indigo-800 text-xs bg-indigo-50 border-r border-b whitespace-nowrap">{monthTotalAmount > 0 ? fmt(monthTotalAmount) : "—"}</td>
                        <td className="px-2 py-2 text-center font-black text-indigo-800 text-xs bg-indigo-50 border-b whitespace-nowrap">{monthTotalFF > 0 ? fmt(monthTotalFF) : "—"}</td>
                      </tr>
                    );
                  })}
                  <tr className="bg-gradient-to-r from-slate-100 to-slate-50 border-t-2 border-slate-300">
                    <td className="px-2 py-2 text-center font-black text-slate-900 text-[10px] uppercase tracking-wider border-r border-slate-300 bg-slate-200 sticky left-0 z-10 whitespace-nowrap w-[80px]">Grand Total</td>
                    {categories.map((cat) => {
                      const catTotalAmt = getCategoryTotal(cat.key, "amount");
                      const catTotalFF = getCategoryTotal(cat.key, "footFall");
                      return (
                        <React.Fragment key={cat.key}>
                          <td className="px-2 py-2 text-center font-black text-indigo-900 text-xs bg-indigo-100 border-r border-slate-200 whitespace-nowrap">{catTotalAmt > 0 ? fmt(catTotalAmt) : "—"}</td>
                          <td className="px-2 py-2 text-center font-black text-indigo-900 text-xs bg-indigo-100 border-r border-slate-200 whitespace-nowrap">{catTotalFF > 0 ? fmt(catTotalFF) : "—"}</td>
                        </React.Fragment>
                      );
                    })}
                    <td className="px-2 py-2 text-center font-black text-indigo-900 text-sm bg-indigo-200 border-r border-slate-200 whitespace-nowrap">{getGrandTotal("amount") > 0 ? fmt(getGrandTotal("amount")) : "—"}</td>
                    <td className="px-2 py-2 text-center font-black text-indigo-900 text-sm bg-indigo-200 whitespace-nowrap">{getGrandTotal("footFall") > 0 ? fmt(getGrandTotal("footFall")) : "—"}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {fyError && <div className="flex items-center gap-1 text-[10px] font-bold text-rose-600"><FiAlertCircle className="w-3 h-3" /> {fyError}</div>}
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-3 bg-slate-50 border-t border-slate-200 flex-shrink-0">
          <button type="button" onClick={onClose} disabled={saving} className="px-4 py-2 text-xs font-bold text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors disabled:opacity-50">Cancel</button>
          <button type="button" onClick={handleSubmit} disabled={saving}
            className={`px-5 py-2 text-xs font-bold text-white rounded-lg shadow-md transition-all flex items-center gap-1.5 disabled:opacity-50 ${isEditMode ? "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700" : "bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700"}`}>
            {saving ? <FiRefreshCw className="w-3 h-3 animate-spin" /> : <FaSave className="w-3 h-3" />}
            {saving ? (isEditMode ? "Updating..." : "Saving...") : (isEditMode ? `Update Targets` : `Save FY ${formatFY(fyStartYear)} Targets`)}
          </button>
        </div>
      </div>

      {showAddSegment && (
        <div className="fixed inset-0 z-[9999999] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full shadow-2xl p-5 border border-slate-200">
            <h3 className="text-base font-bold text-slate-800 mb-1">Add New Segment</h3>
            <div className="space-y-4 mb-5">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Segment Name</label>
                <input type="text" autoFocus value={newSegName} onChange={(e) => setNewSegName(e.target.value)} placeholder="e.g. W-PHARMACY" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20" />
              </div>
              <div className="flex items-center justify-end gap-2">
                <button type="button" onClick={() => setShowAddSegment(false)} className="px-3 py-1.5 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md">Cancel</button>
                <button type="button" onClick={handleAddSegmentSubmit} disabled={!newSegName.trim()} className="px-4 py-1.5 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-md shadow-sm disabled:opacity-50">Add Segment</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const getRowStatus = (hasAch, amt, d, dAbs) => {
  if (!hasAch) return { label: "PENDING", color: "text-slate-400", bg: "bg-slate-50", icon: FiClock, border: "border-slate-200" };
  if (!amt || amt === 0) return { label: "—", color: "text-slate-400", bg: "bg-slate-50", icon: FaEquals, border: "border-slate-200" };
  if (dAbs < 0.5) return { label: "ACHIEVED", color: "text-emerald-700", bg: "bg-emerald-50", icon: FaEquals, border: "border-emerald-200" };
  if (d > 0) return { label: "EXCEEDED", color: "text-blue-700", bg: "bg-blue-50", icon: FaArrowUp, border: "border-blue-200" };
  return { label: "SHORTFALL", color: "text-rose-700", bg: "bg-rose-50", icon: FaArrowDown, border: "border-rose-200" };
};

const filterRowsByRange = (rows, fromDate, toDate) => {
  if (!Array.isArray(rows)) return [];
  if (!fromDate || !toDate) return rows;
  return rows.filter((r) => { if (!r.date) return false; return r.date >= fromDate && r.date <= toDate; });
};

const sumCategoryFromRows = (rows) => {
  const acc = { clinic: 0, lab: 0, clinicPharmacy: 0, retailPharmacy: 0, total: 0, clinicFF: 0, labFF: 0, clinicPharmacyFF: 0, retailPharmacyFF: 0, totalFF: 0 };
  if (!Array.isArray(rows)) return acc;
  rows.forEach((r) => {
    acc.clinic += Number(r.clinic?.total) || 0;
    acc.lab += Number(r.lab?.total) || 0;
    acc.clinicPharmacy += Number(r.pharmacy?.total) || 0;
    acc.retailPharmacy += Number(r.retailPharmacy?.total) || 0;
    acc.clinicFF += Number(r.clinic?.footFall) || 0;
    acc.labFF += Number(r.lab?.footFall) || 0;
    acc.clinicPharmacyFF += Number(r.pharmacy?.footFall) || 0;
    acc.retailPharmacyFF += Number(r.retailPharmacy?.footFall) || 0;
  });
  acc.total = acc.clinic + acc.lab + acc.clinicPharmacy + acc.retailPharmacy;
  acc.totalFF = acc.clinicFF + acc.labFF + acc.clinicPharmacyFF + acc.retailPharmacyFF;
  return acc;
};


/* ============================================================ */
/* Concentric Thin Ring Chart                                    */
/* ============================================================ */
const RING_HEX = {
  blue: "#2563eb", purple: "#9333ea", emerald: "#059669", amber: "#d97706",
  rose: "#e11d48", cyan: "#0891b2", indigo: "#4f46e5", fuchsia: "#c026d3",
};

const SWEEP = 0.75; // rings sweep 270deg, top-left quadrant is kept free for labels

const ringShortNum = (v) => {
  const n = Math.round(Number(v) || 0);
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2).replace(/\.00$/, "")}Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(2).replace(/\.00$/, "")}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1).replace(/\.0$/, "")}K`;
  return `₹${n}`;
};

const ConcentricRingChart = ({ rings, grandTotal, hasTarget, size = 480 }) => {
  const [active, setActive] = useState(null);
  const [ready, setReady] = useState(false);
  useEffect(() => { const t = setTimeout(() => setReady(true), 80); return () => clearTimeout(t); }, []);
  const center = size / 2;
  const stroke = 20;
  const gap = 9;
  const outerR = size / 2 - stroke - 4;
  const gTotal = Number(grandTotal.total) || 0;
  const gTarget = Number(grandTotal.rangeTarget) || 0;

  const data = rings.map((r, i) => {
    const total = Number(r.total) || 0;
    const target = Number(r.rangeTarget) || 0;
    const withTarget = hasTarget && target > 0;
    const frac = withTarget ? total / target : gTotal > 0 ? total / gTotal : 0;
    const diff = total - target;
    const shown = Math.max(0, Math.min(frac, 1));
    const radius = outerR - i * (stroke + gap);
    const endRad = ((-90 + shown * SWEEP * 360) * Math.PI) / 180;
    return {
      key: r.key, title: r.title, total,
      cash: Number(r.data?.cash) || 0, online: Number(r.data?.online) || 0, due: Number(r.data?.due) || 0,
      footFall: Number(r.footfall) || 0, target, withTarget, frac, shown, pct: frac * 100, diff,
      color: RING_HEX[r.accent] || RING_HEX.blue, radius,
      ex: center + radius * Math.cos(endRad), ey: center + radius * Math.sin(endRad),
    };
  });

  const gPct = gTarget > 0 ? (gTotal / gTarget) * 100 : 0;
  const gDiff = gTotal - gTarget;
  const gMatched = hasTarget && gTarget > 0 && Math.abs(gDiff) < 0.5;
  const gSurplus = hasTarget && gTarget > 0 && gDiff > 0;
  const innerMost = data.length ? data[data.length - 1].radius - stroke / 2 : 0;
  const statusColor = gMatched ? "#059669" : gSurplus ? "#2563eb" : "#e11d48";

  return (
    <div className="flex flex-col xl:flex-row items-center gap-8">
      <div className="relative shrink-0 rounded-full" style={{ width: size, height: size, maxWidth: "100%", background: "radial-gradient(circle at 50% 50%, #ffffff 0%, #f1f5f9 100%)", boxShadow: "0 10px 40px -12px rgba(30,64,175,.25), inset 0 0 0 1px #e2e8f0" }}>
        <svg viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 w-full h-full" style={{ overflow: "visible" }}>
          <defs>
            {data.map((d) => (
              <linearGradient key={d.key} id={`rg-${d.key}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={d.color} stopOpacity="0.55" />
                <stop offset="100%" stopColor={d.color} stopOpacity="1" />
              </linearGradient>
            ))}
          </defs>
          <g style={{ transform: "rotate(-90deg)", transformOrigin: "50% 50%" }}>
            {data.map((d) => {
              const circ = 2 * Math.PI * d.radius;
              const dim = active && active !== d.key;
              return (
                <g key={d.key} opacity={dim ? 0.25 : 1} style={{ transition: "opacity .2s" }}
                  onMouseEnter={() => setActive(d.key)} onMouseLeave={() => setActive(null)}>
                  <circle cx={center} cy={center} r={d.radius} fill="none" stroke={d.color} strokeOpacity="0.12" strokeWidth={stroke}
                    strokeLinecap="round" strokeDasharray={`${SWEEP * circ} ${circ}`} />
                  {d.shown > 0 && (
                    <circle cx={center} cy={center} r={d.radius} fill="none" stroke={`url(#rg-${d.key})`} strokeWidth={stroke}
                      strokeLinecap="round"
                      strokeDasharray={`${ready ? Math.max(d.shown * SWEEP * circ, 0.01) : 0.01} ${circ}`}
                      style={{ transition: "stroke-dasharray 1.1s cubic-bezier(.22,1,.36,1)", filter: `drop-shadow(0 3px 5px ${d.color}55)` }} />
                  )}
                  <circle cx={center} cy={center} r={d.radius} fill="none" stroke="transparent" strokeWidth={stroke + gap} />
                </g>
              );
            })}
          </g>
          {/* end-of-arc dots */}
          {data.map((d) => d.shown > 0 && (
            <circle key={`e-${d.key}`} cx={d.ex} cy={d.ey} r={4.2} fill="#fff" opacity={ready ? (active && active !== d.key ? 0.25 : 1) : 0}
              style={{ transition: "opacity .4s ease 1s" }} />
          ))}
          {/* labels on rings */}
          {data.map((d) => {
            const name = d.title.length > 15 ? `${d.title.slice(0, 14)}…` : d.title;
            return (
              <text key={`t-${d.key}`} x={center - 10} y={center - d.radius} textAnchor="end" dominantBaseline="central"
                className="font-sans" style={{ fontSize: 11.5, fontWeight: 800, fill: d.color }}>
                {name} <tspan style={{ fill: "#1e293b" }}>{ringShortNum(d.total)}</tspan>
                {d.withTarget && <tspan style={{ fill: "#64748b", fontWeight: 700 }}> · {d.pct.toFixed(0)}%</tspan>}
              </text>
            );
          })}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="flex flex-col items-center text-center" style={{ maxWidth: Math.max(innerMost * 1.6, 90) }}>
            <div className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">Grand Total</div>
            <div className="font-black text-3xl leading-tight bg-clip-text text-transparent bg-gradient-to-br from-blue-700 to-indigo-500">{ringShortNum(gTotal)}</div>
            {hasTarget && gTarget > 0 && (
              <>
                <div className="text-[10px] font-semibold text-slate-500">of {ringShortNum(gTarget)} target</div>
                <div className="mt-1.5 text-[10px] font-black px-2.5 py-1 rounded-full" style={{ color: statusColor, background: `${statusColor}1a`, border: `1px solid ${statusColor}33` }}>
                  {gMatched ? "MATCHED" : gSurplus ? `+${(gPct - 100).toFixed(0)}% SURPLUS` : `${(100 - gPct).toFixed(0)}% SHORT`}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 w-full min-w-0 grid grid-cols-1 md:grid-cols-2 gap-3">
        {data.map((d) => {
          const matched = d.withTarget && Math.abs(d.diff) < 0.5;
          const surplus = d.withTarget && d.diff > 0;
          const sc = matched ? "#059669" : surplus ? "#2563eb" : "#e11d48";
          const barPct = Math.min(d.pct, 100);
          return (
            <div key={d.key}
              onMouseEnter={() => setActive(d.key)} onMouseLeave={() => setActive(null)}
              className="rounded-xl bg-white px-3.5 py-3 transition-all duration-200"
              style={{
                border: `1px solid ${active === d.key ? d.color : "#e2e8f0"}`,
                background: `linear-gradient(135deg, ${d.color}12 0%, #ffffff 55%)`,
                boxShadow: active === d.key ? `0 8px 20px -8px ${d.color}77` : "0 1px 2px rgba(15,23,42,.05)",
                transform: active === d.key ? "translateY(-2px)" : "none",
                opacity: active && active !== d.key ? 0.55 : 1,
              }}>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 min-w-0">
                  <span className="inline-block w-3.5 h-3.5 rounded-full shrink-0" style={{ background: d.color, boxShadow: `0 0 0 3px ${d.color}2e` }} />
                  <span className="text-[12px] font-black uppercase tracking-wide truncate" style={{ color: d.color }}>{d.title}</span>
                </span>
                <span className="text-[17px] font-black text-slate-800 leading-none">{ringShortNum(d.total)}</span>
              </div>

              <div className="mt-2.5 h-1.5 w-full rounded-full overflow-hidden" style={{ background: `${d.color}1f` }}>
                <div className="h-full rounded-full" style={{ width: ready ? `${barPct}%` : "0%", background: `linear-gradient(90deg, ${d.color}99, ${d.color})`, transition: "width 1s cubic-bezier(.22,1,.36,1)" }} />
              </div>
              <div className="mt-1 flex items-center justify-between text-[10px] font-bold">
                {d.withTarget ? (
                  <>
                    <span className="text-slate-500">{d.pct.toFixed(0)}% of {ringShortNum(d.target)}</span>
                    <span style={{ color: sc }}>
                      {matched ? "MATCHED" : surplus ? `+${ringShortNum(d.diff)} surplus` : `${ringShortNum(Math.abs(d.diff))} short`}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-slate-500">Share of grand total</span>
                    <span className="text-slate-700">{(d.frac * 100).toFixed(1)}%</span>
                  </>
                )}
              </div>

              <div className="mt-2.5 flex flex-wrap gap-1.5 text-[10px] font-bold">
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">Cash {ringShortNum(d.cash)}</span>
                <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-100">Online {ringShortNum(d.online)}</span>
                {d.due > 0 && <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-100">Due {ringShortNum(d.due)}</span>}
                <span className="px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 border border-violet-100">Footfall {d.footFall.toLocaleString("en-IN")}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const GraphRepresentation = ({ cards, grandTotal, hasRangeTarget, rangeLabel = "Target" }) => {
  return (
    <div className="rounded-xl border border-slate-200 overflow-hidden shadow-md mb-3 bg-white">
      <div className="bg-gradient-to-r from-blue-900 via-blue-700 to-indigo-600 px-4 py-2.5 flex items-center gap-2 text-white">
        <FiPieChart className="w-4 h-4" />
        <h2 className="text-sm font-bold m-0">Graphical Representation</h2>
        <span className="text-[9px] bg-white/20 px-2 py-0.5 rounded-full">
          {hasRangeTarget ? "Rings show achieved vs target" : "Rings show share of grand total"}
        </span>
      </div>
      <div className="p-5" style={{ background: "linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%)" }}>
        <ConcentricRingChart rings={cards} grandTotal={grandTotal} hasTarget={hasRangeTarget} />
      </div>
    </div>
  );
};

/* ============================================================ */
/* Target Tracker                                                */
/* ============================================================ */
const TargetTracker = ({ onSetTargetClick, onExportClick, allTargets, loadingAllTargets, onEditRow, onDeleteRow, isHidden, onToggleHidden, fromDate, toDate, activePreset, rangeAchieved = {} }) => {
  const dynamicCategories = useMemo(() => {
    let savedCats = [];
    try { const stored = localStorage.getItem("revenue_custom_segments"); if (stored) savedCats = JSON.parse(stored); } catch (e) { console.error(e); }
    const seen = new Set();
    const cats = [];
    DEFAULT_CATEGORIES.forEach(def => { seen.add(def.key); cats.push(def); });
    savedCats.forEach(c => { if (!seen.has(c.key)) { seen.add(c.key); cats.push(c); } });
    if (allTargets && allTargets.length > 0) {
      allTargets.forEach(t => {
        if (t.category && !seen.has(t.category)) {
          seen.add(t.category);
          cats.push({ key: t.category, label: t.categoryLabel || t.category.replace("custom_", "Segment "), color: COLOR_PALETTE[cats.length % COLOR_PALETTE.length].color, short: (t.categoryLabel || "SG").slice(0, 2).toUpperCase(), col1: "Amount", col2: "FootFall" });
        }
      });
    }
    return cats;
  }, [allTargets]);

  const filteredTargets = useMemo(() => {
    if (!allTargets || allTargets.length === 0) return [];
    if (!fromDate || !toDate) return [];
    const rangeStart = new Date(fromDate + "T00:00:00");
    const rangeEnd = new Date(toDate + "T23:59:59");
    const monthMap = new Map();
    allTargets.forEach((t) => {
      const m = Number(t.month), y = Number(t.year);
      const key = `${y}-${m}`;
      if (!monthMap.has(key)) monthMap.set(key, { year: y, month: m, categories: {}, ids: [], savedAt: t.savedAt });
      const g = monthMap.get(key);
      if (t.category) {
        if (!g.categories[t.category]) g.categories[t.category] = { amount: 0, footFall: 0, ids: [] };
        g.categories[t.category].amount += Number(t.amount) || 0;
        g.categories[t.category].footFall += Number(t.footFall) || 0;
        g.categories[t.category].ids.push(t._id);
      }
      if (t._id && !g.ids.includes(t._id)) g.ids.push(t._id);
      if (t.savedAt && (!g.savedAt || new Date(t.savedAt) > new Date(g.savedAt))) g.savedAt = t.savedAt;
    });
    const out = [];
    monthMap.forEach((g) => {
      const dim = getDaysInMonth(g.year, g.month);
      const daysInRange = daysOverlapInMonth(g.year, g.month, rangeStart, rangeEnd);
      if (daysInRange <= 0) return;
      const ratio = dim > 0 ? daysInRange / dim : 0;
      const scaledCategories = {};
      let totalScaled = 0, totalFootFall = 0;
      Object.keys(g.categories).forEach((ck) => {
        const amt = g.categories[ck].amount * ratio;
        const ff = g.categories[ck].footFall * ratio;
        scaledCategories[ck] = { amount: amt, footFall: ff, ids: g.categories[ck].ids };
        totalScaled += amt; totalFootFall += ff;
      });
      out.push({ _id: g.ids[0], ids: g.ids, month: g.month, year: g.year, amount: totalScaled, totalFootFall, categories: scaledCategories, daysInRange, daysInMonth: dim, ratio, savedAt: g.savedAt });
    });
    return out.sort((a, b) => { if (Number(b.year) !== Number(a.year)) return Number(b.year) - Number(a.year); return Number(b.month) - Number(a.month); });
  }, [allTargets, fromDate, toDate]);

  const rangeLabel = useMemo(() => {
    if (activePreset === "today") return "Today's Target";
    if (activePreset === "yesterday") return "Yesterday's Target";
    if (activePreset === "thisWeek") return "This Week's Target";
    if (activePreset === "last7Days") return "Last 7 Days Target";
    if (activePreset === "thisMonth") return "This Month's Target";
    if (activePreset === "lastMonth") return "Last Month's Target";
    if (activePreset === "thisYear") return "This Year's Target";
    return "Range Target";
  }, [activePreset]);

  const getDateLabelForRow = (t) => {
    if (activePreset === "today" || activePreset === "yesterday") return formatDateToDDMMYYYY(fromDate);
    if (["thisWeek", "thisMonth", "lastMonth", "thisYear", "last7Days"].includes(activePreset)) return `${FY_MONTH_SHORT[t.month]}-${t.year}`;
    return `${formatDateToDDMMYYYY(fromDate)} – ${formatDateToDDMMYYYY(toDate)}`;
  };

  const styles = getDynamicStyles(dynamicCategories);

  return (
    <div className="bg-white rounded-lg border border-purple-200 overflow-hidden shadow-sm mb-3">
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-3 py-2 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2 text-white">
          <FiTarget className="w-4 h-4" />
          <h2 className="text-sm font-bold m-0">Monthly Target Tracker</h2>
          <span className="text-[9px] bg-white/20 px-1.5 py-0.5 rounded">{filteredTargets.length} month{filteredTargets.length !== 1 ? "s" : ""} · {rangeLabel}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={onSetTargetClick} className="px-3 py-1.5 text-[11px] font-bold text-purple-700 bg-white rounded-md hover:bg-purple-50 flex items-center gap-1.5 shadow-sm"><FiPlus className="w-3 h-3" /> Set Your Target</button>
          <button type="button" onClick={onExportClick} className="px-3 py-1.5 text-[11px] font-bold text-blue-700 bg-white rounded-md hover:bg-blue-50 flex items-center gap-1.5 shadow-sm"><FiDownload className="w-3 h-3" /> Export</button>
          <button type="button" onClick={onToggleHidden} className="px-2.5 py-1.5 text-[10px] font-bold text-white bg-white/20 rounded hover:bg-white/30 flex items-center gap-1">
            {isHidden ? <FiEye className="w-3 h-3" /> : <FiEyeOff className="w-3 h-3" />}{isHidden ? "Show" : "Hide"}
          </button>
        </div>
      </div>
      {!isHidden && (
        <div className="p-3 overflow-x-auto">
          {loadingAllTargets && (!allTargets || allTargets.length === 0) ? (
            <div className="flex items-center justify-center py-8 text-slate-500"><FiRefreshCw className="w-5 h-5 text-purple-500 animate-spin mr-2" /><span className="text-xs font-medium">Loading targets...</span></div>
          ) : filteredTargets.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-slate-400">
              <FaBullseye className="w-10 h-10 mb-2 text-purple-300" />
              <p className="text-xs font-bold text-purple-600 m-0 mb-0.5">No targets for this period</p>
              <p className="text-[11px] font-medium m-0 mb-3">{allTargets && allTargets.length > 0 ? "No targets set for the selected date range." : "Click 'Set Your Target' to add your first target."}</p>
            </div>
          ) : (
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr>
                  <th className="px-1 py-2 text-center font-bold text-white uppercase tracking-wider text-[9px] border-r border-blue-800 bg-blue-900" rowSpan={2}>{activePreset === "today" || activePreset === "yesterday" ? "Date" : "Month"}</th>
                  {dynamicCategories.map((cat) => (<th key={cat.key} colSpan={6} className={`px-1 py-2 text-center font-bold text-white uppercase tracking-wider text-[9px] border-r ${styles.header[cat.key]} whitespace-nowrap`}>{cat.label}</th>))}
                  <th className="px-1 py-2 text-center font-bold text-white uppercase tracking-wider text-[9px] bg-indigo-700 border-r border-indigo-800 whitespace-nowrap" colSpan={6}>Summary</th>
                  <th className="px-1 py-2 text-center font-bold text-white uppercase tracking-wider text-[9px] bg-slate-800" rowSpan={2}>Act</th>
                </tr>
                <tr>
                  {dynamicCategories.map((cat) => (
                    <React.Fragment key={cat.key}>
                      <th className={`px-1 py-1.5 text-center font-bold uppercase tracking-wider text-[8px] border-r ${styles.sub[cat.key]}`}>Ach / Tgt</th>
                      <th className={`px-1 py-1.5 text-center font-bold uppercase tracking-wider text-[8px] border-r ${styles.sub[cat.key]}`}>Ach% / 100%</th>
                      <th className={`px-1 py-1.5 text-center font-bold uppercase tracking-wider text-[8px] border-r ${styles.sub[cat.key]}`}>Per Day</th>
                      <th className={`px-1 py-1.5 text-center font-bold uppercase tracking-wider text-[8px] border-r ${styles.sub[cat.key]}`}>Short/Surp</th>
                      <th className={`px-1 py-1.5 text-center font-bold uppercase tracking-wider text-[8px] border-r ${styles.sub[cat.key]}`}>FF A/T</th>
                      <th className={`px-1 py-1.5 text-center font-bold uppercase tracking-wider text-[8px] border-r ${styles.sub[cat.key]}`}>FF Ach%</th>
                    </React.Fragment>
                  ))}
                  <th className="px-1 py-1.5 text-center font-bold text-indigo-700 uppercase tracking-wider text-[8px] border-r border-indigo-100 bg-indigo-50">Ach / Tgt</th>
                  <th className="px-1 py-1.5 text-center font-bold text-indigo-700 uppercase tracking-wider text-[8px] border-r border-indigo-100 bg-indigo-50">Ach% / 100%</th>
                  <th className="px-1 py-1.5 text-center font-bold text-indigo-700 uppercase tracking-wider text-[8px] border-r border-indigo-100 bg-indigo-50">Per Day</th>
                  <th className="px-1 py-1.5 text-center font-bold text-indigo-700 uppercase tracking-wider text-[8px] border-r border-indigo-100 bg-indigo-50">Short/Surp</th>
                  <th className="px-1 py-1.5 text-center font-bold text-indigo-700 uppercase tracking-wider text-[8px] border-r border-indigo-100 bg-indigo-50">FF A/T</th>
                  <th className="px-1 py-1.5 text-center font-bold text-indigo-700 uppercase tracking-wider text-[8px] border-r border-indigo-200 bg-indigo-50">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredTargets.map((t) => {
                  const totalTarget = Number(t.amount) || 0;
                  const totalTargetFF = Number(t.totalFootFall) || 0;
                  const catAchMap = { clinic: rangeAchieved.clinic || 0, lab: rangeAchieved.lab || 0, clinicPharmacy: rangeAchieved.clinicPharmacy || 0, retailPharmacy: rangeAchieved.retailPharmacy || 0 };
                  const catAchFFMap = { clinic: rangeAchieved.clinicFF || 0, lab: rangeAchieved.labFF || 0, clinicPharmacy: rangeAchieved.clinicPharmacyFF || 0, retailPharmacy: rangeAchieved.retailPharmacyFF || 0 };
                  const totalAch = rangeAchieved.total || 0;
                  const totalAchFF = rangeAchieved.totalFF || 0;
                  const hasAch = rangeAchieved.hasData === true;
                  const rowDiff = totalAch - totalTarget;
                  const rowDiffAbs = Math.abs(rowDiff);
                  const rowPct = totalTarget > 0 ? (totalAch / totalTarget) * 100 : 0;
                  const rowStatus = getRowStatus(hasAch, totalTarget, rowDiff, rowDiffAbs);
                  const totalPerDay = t.daysInRange > 0 ? totalTarget / t.daysInRange : 0;

                  return (
                    <tr key={`${t.year}-${t.month}`} className="hover:bg-slate-50/60 border-b border-slate-200">
                      <td className="px-1 py-2 text-center font-bold text-slate-800 text-[10px] border-r border-slate-200 bg-slate-50 whitespace-nowrap">
                        <div className="text-purple-700">{getDateLabelForRow(t)}</div>
                        <div className="text-[8px] font-semibold text-slate-400 mt-0.5">({t.daysInRange}/{t.daysInMonth} days)</div>
                      </td>
                      {dynamicCategories.map((cat) => {
                        const catTarget = Number(t.categories?.[cat.key]?.amount) || 0;
                        const catTargetFF = Number(t.categories?.[cat.key]?.footFall) || 0;
                        const catAch = catAchMap[cat.key] || 0;
                        const catAchFF = catAchFFMap[cat.key] || 0;
                        const catDiff = catAch - catTarget;
                        const catDiffAbs = Math.abs(catDiff);
                        const catPct = catTarget > 0 ? (catAch / catTarget) * 100 : 0;
                        const catPerDay = t.daysInRange > 0 ? catTarget / t.daysInRange : 0;
                        const achColor = !hasAch ? "text-slate-400" : (catAch < catTarget ? "text-rose-700" : "text-emerald-700");
                        const pctColor = !hasAch ? "text-slate-400" : (catPct < 100 ? "text-rose-700" : "text-emerald-700");
                        const ffColor = !hasAch ? "text-slate-400" : (catAchFF < catTargetFF ? "text-rose-700" : "text-emerald-700");
                        return (
                          <React.Fragment key={cat.key}>
                            <td className={`px-1 py-2 text-center font-bold text-[9px] border-r ${styles.cell[cat.key]}`}>
                              <div className={achColor}>{hasAch ? (catAch > 0 ? fmtAmt(Math.round(catAch)) : "—") : "—"}</div>
                              <div className="w-3/4 mx-auto border-t border-slate-300 my-0.5"></div>
                              <div className="text-purple-800">{catTarget > 0 ? fmtAmt(Math.round(catTarget)) : "—"}</div>
                            </td>
                            <td className={`px-1 py-2 text-center font-bold text-[9px] border-r ${styles.cell[cat.key]}`}>
                              <div className={pctColor}>{hasAch && catTarget > 0 ? `${catPct.toFixed(1)}%` : "—"}</div>
                              <div className="w-3/4 mx-auto border-t border-slate-300 my-0.5"></div>
                              <div className="text-slate-500">100%</div>
                            </td>
                            <td className={`px-1 py-2 text-center font-bold text-slate-700 text-[9px] border-r ${styles.cell[cat.key]}`}>{catPerDay > 0 ? fmtAmt(Math.round(catPerDay)) : "—"}</td>
                            <td className={`px-1 py-2 text-center font-extrabold text-[9px] border-r ${styles.cell[cat.key]} ${!hasAch ? "text-slate-400" : catDiffAbs < 0.5 ? "text-emerald-700" : catDiff > 0 ? "text-blue-700" : "text-rose-700"}`}>
                              {hasAch ? (catDiffAbs < 0.5 ? "—" : (<>{catDiff > 0 ? `+${fmtAmt(Math.round(catDiffAbs))}` : `-${fmtAmt(Math.round(catDiffAbs))}`}<div className="text-[8px] font-normal opacity-80 mt-0.5">{catDiff > 0 ? "Surp" : "Short"}</div></>)) : "—"}
                            </td>
                            <td className={`px-1 py-2 text-center font-bold text-[9px] border-r ${styles.cell[cat.key]}`}>
                              <div className={ffColor}>{hasAch ? (catAchFF > 0 ? Math.round(catAchFF) : "—") : "—"}</div>
                              <div className="w-3/4 mx-auto border-t border-slate-300 my-0.5"></div>
                              <div className="text-purple-800">{catTargetFF > 0 ? Math.round(catTargetFF) : "—"}</div>
                            </td>
                            <td className={`px-1 py-2 text-center font-bold text-[9px] border-r ${styles.cell[cat.key]}`}>
                              <div className={catAchFF >= catTargetFF && hasAch ? "text-emerald-700" : "text-rose-700"}>{hasAch && catTargetFF > 0 ? `${((catAchFF / catTargetFF) * 100).toFixed(1)}%` : "—"}</div>
                            </td>
                          </React.Fragment>
                        );
                      })}
                      <td className="px-1 py-2 text-center font-extrabold text-[9px] border-r border-indigo-100 bg-indigo-50/50">
                        <div className={!hasAch ? "text-slate-400" : (totalAch < totalTarget ? "text-rose-700" : "text-emerald-700")}>{hasAch ? fmtAmt(Math.round(totalAch)) : "—"}</div>
                        <div className="w-3/4 mx-auto border-t border-indigo-300 my-0.5"></div>
                        <div className="text-purple-800">{fmtAmt(Math.round(totalTarget))}</div>
                      </td>
                      <td className="px-1 py-2 text-center font-bold text-[9px] border-r border-indigo-100 bg-indigo-50/50">
                        <div className={!hasAch ? "text-slate-400" : (rowPct < 100 ? "text-rose-700" : "text-emerald-700")}>{hasAch ? `${rowPct.toFixed(1)}%` : "—"}</div>
                        <div className="w-3/4 mx-auto border-t border-indigo-300 my-0.5"></div>
                        <div className="text-slate-500">100%</div>
                      </td>
                      <td className="px-1 py-2 text-center font-bold text-slate-700 text-[9px] border-r border-indigo-100 bg-indigo-50/50">{totalPerDay > 0 ? fmtAmt(Math.round(totalPerDay)) : "—"}</td>
                      <td className={`px-1 py-2 text-center font-extrabold text-[9px] border-r border-indigo-100 bg-indigo-50/50 ${!hasAch ? "text-slate-400" : rowDiffAbs < 0.5 ? "text-emerald-700" : rowDiff > 0 ? "text-blue-700" : "text-rose-700"}`}>
                        {hasAch ? (rowDiffAbs < 0.5 ? "—" : (<>{rowDiff > 0 ? `+${fmtAmt(Math.round(rowDiffAbs))}` : `-${fmtAmt(Math.round(rowDiffAbs))}`}<div className="text-[8px] font-normal opacity-80 mt-0.5">{rowDiff > 0 ? "Surp" : "Short"}</div></>)) : "—"}
                      </td>
                      <td className="px-1 py-2 text-center font-extrabold text-[9px] border-r border-indigo-100 bg-indigo-50/50">
                        <div className={!hasAch ? "text-slate-400" : (totalAchFF < totalTargetFF ? "text-rose-700" : "text-emerald-700")}>{hasAch ? (totalAchFF > 0 ? Math.round(totalAchFF) : "—") : "—"}</div>
                        <div className="w-3/4 mx-auto border-t border-indigo-300 my-0.5"></div>
                        <div className="text-purple-800">{totalTargetFF > 0 ? Math.round(totalTargetFF) : "—"}</div>
                      </td>
                      <td className={`px-1 py-2 text-center font-black text-[8px] uppercase tracking-wider border-r border-indigo-200 bg-indigo-50/50 ${rowStatus.color}`}>
                        {hasAch ? (<span className={`inline-flex items-center gap-1 px-1 py-0.5 rounded-full border ${rowStatus.bg} ${rowStatus.border}`}>{React.createElement(rowStatus.icon, { className: "w-2.5 h-2.5" })}{rowStatus.label}</span>) : (<span className="inline-flex items-center gap-1 px-1 py-0.5 rounded-full border bg-slate-50 text-slate-400 border-slate-200"><FiClock className="w-2.5 h-2.5" /> PEND</span>)}
                      </td>
                      <td className="px-1 py-2 text-center border-slate-200">
                        <div className="flex items-center justify-center gap-1">
                          <button type="button" onClick={() => onEditRow(t)} title="Edit" className="w-6 h-6 rounded-md flex items-center justify-center text-blue-600 bg-blue-50 border border-blue-200 hover:bg-blue-100"><FaEdit className="w-3 h-3" /></button>
                          <button type="button" onClick={() => onDeleteRow(t)} title="Delete" className="w-6 h-6 rounded-md flex items-center justify-center text-rose-600 bg-rose-50 border border-rose-200 hover:bg-rose-100"><FiTrash2 className="w-3 h-3" /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};

/* ============================================================ */
/* Main Component                                                */
/* ============================================================ */
export default function RevenueAnalytics() {
  const now = new Date();
  const today = fmtDate(now);

  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(today);
  const [activePreset, setActivePreset] = useState("today");

  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [monthPickerPos, setMonthPickerPos] = useState({ top: 0, left: 0 });

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  const [bankCredit, setBankCredit] = useState("");
  const [savedBankCredit, setSavedBankCredit] = useState(null);
  const [showSaveConfirm, setShowSaveConfirm] = useState(false);
  const [savingBankCredit, setSavingBankCredit] = useState(false);
  const [isEditingTotalBC, setIsEditingTotalBC] = useState(false);

  const [cashReceived, setCashReceived] = useState("");
  const [savedCashReceived, setSavedCashReceived] = useState(null);
  const [showSaveCashConfirm, setShowSaveCashConfirm] = useState(false);
  const [savingCashReceived, setSavingCashReceived] = useState(false);
  const [isEditingTotalCash, setIsEditingTotalCash] = useState(false);

  /* ---- Cash Reconciliation Popup state ---- */
  const [cashReconOpen, setCashReconOpen] = useState(false);
  const [cashReconRowKey, setCashReconRowKey] = useState(null);
  const [cashReconRowLabel, setCashReconRowLabel] = useState("");
  const [cashReconEmployeeBreakdown, setCashReconEmployeeBreakdown] = useState([]);
  const [cashReconAdminInitial, setCashReconAdminInitial] = useState({});
  const [cashReconCashTotal, setCashReconCashTotal] = useState(0);
  const [cashReconCatData, setCashReconCatData] = useState(null);
  const [cashReconSaving, setCashReconSaving] = useState(false);
  const [showCashSummary, setShowCashSummary] = useState(false);
  const [denomSavingKey, setDenomSavingKey] = useState(null);

  const [retailInput, setRetailInput] = useState({ cash: "", online: "", footFall: "" });
  const [rowInputs, setRowInputs] = useState({});
  const [savingRowKey, setSavingRowKey] = useState(null);
  const [savingCashRowKey, setSavingCashRowKey] = useState(null);
  const [savingRetailKey, setSavingRetailKey] = useState(null);

  const [savedTarget, setSavedTarget] = useState(null);
  const [savingTarget, setSavingTarget] = useState(false);
  const [deletingTarget, setDeletingTarget] = useState(false);
  const [showAddTargetModal, setShowAddTargetModal] = useState(false);
  const [editTargetData, setEditTargetData] = useState(null);

  const [allTargets, setAllTargets] = useState([]);
  const [loadingAllTargets, setLoadingAllTargets] = useState(false);
  const [isTargetHidden, setIsTargetHidden] = useState(false);
  const [customSegments, setCustomSegments] = useState([]);
  const [showExportDropdown, setShowExportDropdown] = useState(false);
  const exportDropdownRef = useRef(null);
const exportDropdownMobileRef = useRef(null);
  const [expandedMonths, setExpandedMonths] = useState({});
  const [showGraph, setShowGraph] = useState(false);

  const [showClearDueModal, setShowClearDueModal] = useState(false);
  const [clearDueCategory, setClearDueCategory] = useState("lab");
  const [clearDuePaymentType, setClearDuePaymentType] = useState("Cash");
  const [clearDueTransactionId, setClearDueTransactionId] = useState("");
  const [clearDuePaidDate, setClearDuePaidDate] = useState("");
  const [clearDueLoading, setClearDueLoading] = useState(false);
  const [clearDueSaving, setClearDueSaving] = useState(false);
  const [clearDueRowKey, setClearDueRowKey] = useState(null);
  const [clearDueBookings, setClearDueBookings] = useState([]);
  const [clearDueItemsList, setClearDueItemsList] = useState([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("revenue_custom_segments");
      if (stored) setCustomSegments(JSON.parse(stored));
    } catch (e) { console.error(e); }
  }, [showAddTargetModal]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      const insideDesktop = exportDropdownRef.current && exportDropdownRef.current.contains(event.target);
      const insideMobile = exportDropdownMobileRef.current && exportDropdownMobileRef.current.contains(event.target);
      if (!insideDesktop && !insideMobile) setShowExportDropdown(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);


  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

const openCashRecon = (rowKey, rowLabel, employeeBreakdown, initialReceived, cashTotal, catData = null) => {
  setCashReconCatData(catData);
  setCashReconRowKey(rowKey);
  setCashReconRowLabel(rowLabel);
  setCashReconEmployeeBreakdown(Array.isArray(employeeBreakdown) ? employeeBreakdown : []);

  // ✅ Array of {denomination, qty} → { 500: qty, 200: qty, ... }
  const seedMap = {};
  if (Array.isArray(initialReceived)) {
    initialReceived.forEach((b) => {
      const denom = Number(b?.denomination);
      const qty = Number(b?.qty) || 0;
      if (denom && qty > 0) seedMap[denom] = qty;
    });
  } else if (initialReceived && typeof initialReceived === "object") {
    Object.keys(initialReceived).forEach((k) => {
      const denom = Number(k);
      const qty = Number(initialReceived[k]) || 0;
      if (denom && qty > 0) seedMap[denom] = qty;
    });
  }

  setCashReconAdminInitial(seedMap);
  setCashReconCashTotal(Number(cashTotal) || 0);
  setCashReconOpen(true);
};
  const cashReconBankRow = (() => {
    if (!cashReconRowKey) return null;
    const rowsArr = data?.rows || [];
    for (const rr of rowsArr) {
      if ((rr.date || "__total__") === cashReconRowKey) return rr;
      const mdArr = Array.isArray(rr.monthData) ? rr.monthData : [];
      for (const m of mdArr) {
        const mk = m.date || (m.year && m.month ? `${m.year}-${String(m.month).padStart(2, "0")}` : "");
        if (mk === cashReconRowKey) return m;
      }
    }
    return null;
  })();

   /* ---------- Cash Reconciliation save handler ---------- */
  const handleCashReconSave = async ({ total: topTotal, breakdown, status: topStatus, diff: topDiff, employeeBreakdown: empBreakdownNew, catEnabled, clinicBreakdown, labBreakdown, clinicRcvdBreakdown, labRcvdBreakdown, adminCashRcvd }) => {
    if (!cashReconRowKey) return false;
    const rowKey = cashReconRowKey;

    // ✅ Date row: Cash Rcvd = Admin received (top) + Clinic rcvd + Lab rcvd  → system cash (clinic+lab+pharmacy) se compare
    const sumAmt = (a) => (a || []).reduce((s, b) => s + (Number(b.amount) || 0), 0);
    const total = catEnabled ? (Number(topTotal) || 0) + sumAmt(clinicRcvdBreakdown) + sumAmt(labRcvdBreakdown) : topTotal;
    const diff = catEnabled ? total - (Number(cashReconCashTotal) || 0) : topDiff;
    const status = catEnabled
      ? (total > 0 || cashReconCashTotal > 0 ? (Math.abs(diff) < 0.5 ? "MATCHED" : diff > 0 ? "RCVD MORE" : "RCVD LESS") : "—")
      : topStatus;

    let rowFrom, rowTo;
    if (/^\d{4}-\d{2}$/.test(rowKey)) { const [y, m] = rowKey.split("-").map(Number); rowFrom = fmtDate(new Date(y, m - 1, 1)); rowTo = fmtDate(new Date(y, m, 0)); }
    else { rowFrom = rowKey; rowTo = rowKey; }

    const ri = rowInputs[rowKey] || {};
    const existingBC = ri.savedBankCredit != null ? Number(ri.savedBankCredit) : (parseFloat(ri.bankCredit) || 0);
    const existingRetail = {
      cash: Number(ri.cash) || 0,
      online: Number(ri.online) || 0,
      footFall: Number(ri.footFall) || 0,
      total: (Number(ri.cash) || 0) + (Number(ri.online) || 0),
    };

    // Build cashReceived initial-received map from breakdown for storage
    const receivedMap = {};
    (breakdown || []).forEach((b) => { if (b?.denomination) receivedMap[b.denomination] = Number(b.qty) || 0; });

    setCashReconSaving(true);
    try {
      const res = await api.post(`${ANALYTICS_API_BASE}/save-bank-credit`, {
        fromDate: rowFrom, toDate: rowTo, rowKey,
        bankCredit: existingBC,
        cashReceived: total,
        grandTotal: cashReconCashTotal,
        cashDiff: diff,
        cashStatus: status,
        cashDenominations: empBreakdownNew || [],  // ✅ Employee edited
        rcvdCashDenominations: breakdown || [],    // ✅ Admin entered
        ...(adminCashRcvd ? { adminCashRcvd: true, adminCashRcvdBy: getSubmitter() } : {}), // ✅ Rcv button
        ...(catEnabled ? {
          clinicCashDenominations: clinicBreakdown || [],
          labCashDenominations: labBreakdown || [],
          clinicRcvdCashDenominations: clinicRcvdBreakdown || [],
          labRcvdCashDenominations: labRcvdBreakdown || [],
          clinicCashReceived: (clinicBreakdown || []).reduce((s, b) => s + (Number(b.amount) || 0), 0),
          labCashReceived: (labBreakdown || []).reduce((s, b) => s + (Number(b.amount) || 0), 0),
          clinicRcvdCashReceived: (clinicRcvdBreakdown || []).reduce((s, b) => s + (Number(b.amount) || 0), 0),
          labRcvdCashReceived: (labRcvdBreakdown || []).reduce((s, b) => s + (Number(b.amount) || 0), 0),
        } : {}),
        retailPharmacy: existingRetail,
      });
      
      if (res.data?.success) {
        setRowInputs((p) => ({
          ...p,
          [rowKey]: {
            ...(p[rowKey] || {}),
            cashReceived: String(total),
            savedCashReceived: total,
            savedCash: total > 0,
            editingCashReceived: false,
            adminCashReceivedQtys: receivedMap,
          }
        }));
        showToast(adminCashRcvd ? `✅ Cash Rcvd! Total: ${fmtAmt(total)}` : `✅ Cash reconciled! Total: ${fmtAmt(total)}`, "success");
        setCashReconOpen(false); setCashReconRowKey(null); // ✅ popup closes after save / Rcvd
        fetchAnalytics();
        return true;
      } else {
        showToast(res.data?.message || "Failed to save reconciliation", "error");
        return false;
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to save reconciliation", "error");
      return false;
    } finally {
      setCashReconSaving(false);
    }
  };

  /* ---------- Date-wise denomination popup: row save ---------- */
  const handleDenomRowSave = async (r, { empBreakdown, adminBreakdown, clinicBreakdown, labBreakdown, clinicRcvdBreakdown, labRcvdBreakdown, empTotal, adminTotal, adminCashRcvd }) => {
    const rowKey = r.date || "__total__";
    let rowFrom, rowTo;
    if (/^\d{4}-\d{2}$/.test(rowKey)) { const [y, m] = rowKey.split("-").map(Number); rowFrom = fmtDate(new Date(y, m - 1, 1)); rowTo = fmtDate(new Date(y, m, 0)); }
    else { rowFrom = rowKey; rowTo = rowKey; }

    const ri = rowInputs[rowKey] || {};
    const existingBC = ri.savedBankCredit != null ? Number(ri.savedBankCredit) : (parseFloat(ri.bankCredit) || 0);
    const existingRetail = {
      cash: Number(ri.cash) || 0,
      online: Number(ri.online) || 0,
      footFall: Number(ri.footFall) || 0,
      total: (Number(ri.cash) || 0) + (Number(ri.online) || 0),
    };
    const rowGrandCash = (Number(r.clinic?.cash) || 0) + (Number(r.lab?.cash) || 0) + (Number(r.pharmacy?.cash) || 0) + (existingRetail.cash - (Number(r.pharmacy?.cash) || 0));
    const diff = adminTotal - empTotal;
    const status = (empTotal > 0 || adminTotal > 0) ? (Math.abs(diff) < 0.5 ? "MATCHED" : diff > 0 ? "RCVD MORE" : "RCVD LESS") : "—";
    const receivedMap = {};
    (adminBreakdown || []).forEach((b) => { if (b?.denomination) receivedMap[b.denomination] = Number(b.qty) || 0; });

    setDenomSavingKey(rowKey);
    try {
      const res = await api.post(`${ANALYTICS_API_BASE}/save-bank-credit`, {
        fromDate: rowFrom, toDate: rowTo, rowKey,
        bankCredit: existingBC,
        cashReceived: adminTotal,
        grandTotal: rowGrandCash,
        cashDiff: diff,
        cashStatus: status,
        cashDenominations: empBreakdown || [],
        rcvdCashDenominations: adminBreakdown || [],
        ...(adminCashRcvd ? { adminCashRcvd: true, adminCashRcvdBy: getSubmitter() } : {}), // ✅ Rcv button
        clinicCashDenominations: clinicBreakdown || [],
        labCashDenominations: labBreakdown || [],
        clinicCashReceived: (clinicBreakdown || []).reduce((t, b) => t + (Number(b.amount) || 0), 0),
        labCashReceived: (labBreakdown || []).reduce((t, b) => t + (Number(b.amount) || 0), 0),
        clinicRcvdCashDenominations: clinicRcvdBreakdown || [],
        labRcvdCashDenominations: labRcvdBreakdown || [],
        clinicRcvdCashReceived: (clinicRcvdBreakdown || []).reduce((t, b) => t + (Number(b.amount) || 0), 0),
        labRcvdCashReceived: (labRcvdBreakdown || []).reduce((t, b) => t + (Number(b.amount) || 0), 0),
        retailPharmacy: existingRetail,
      });
      if (res.data?.success) {
        setRowInputs((p) => ({
          ...p,
          [rowKey]: {
            ...(p[rowKey] || {}),
            cashReceived: String(adminTotal),
            savedCashReceived: adminTotal,
            savedCash: adminTotal > 0,
            editingCashReceived: false,
            adminCashReceivedQtys: receivedMap,
          }
        }));
        showToast(`✅ Cash denomination saved! Rcvd: ${fmtAmt(adminTotal)}`, "success");
        fetchAnalytics();
        return true;
      }
      showToast(res.data?.message || "Failed to save", "error");
      return false;
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to save", "error");
      return false;
    } finally {
      setDenomSavingKey(null);
    }
  };

  const openClearDueModal = async (rowKey, category) => {
    setClearDueCategory(category);
    setClearDuePaymentType("Cash");
    setClearDueTransactionId("");
    setClearDuePaidDate(fmtDate(new Date()));
    setClearDueRowKey(rowKey);
    setShowClearDueModal(true);
    setClearDueLoading(true);
    setClearDueItemsList([]);
    setClearDueBookings([]);

    try {
      let from = rowKey, to = rowKey;
      if (/^\d{4}-\d{2}$/.test(rowKey)) {
        const [y, m] = rowKey.split("-").map(Number);
        from = fmtDate(new Date(y, m - 1, 1));
        to = fmtDate(new Date(y, m, 0));
      } else if (rowKey === "__total__") {
        from = fromDate;
        to = toDate;
      }

      const params = new URLSearchParams();
      params.append("apptFrom", from);
      params.append("apptTo", to);

      const res = await api.get(`${ANALYTICS_API_BASE}/getallbookings?${params.toString()}`);

      let bookingsData = [];
      if (res.data?.success) {
        bookingsData = res.data.bookings || res.data.data || [];
      } else if (Array.isArray(res.data)) {
        bookingsData = res.data;
      }

      const rowData = data?.rows?.find(x => (x.date || "__total__") === rowKey);
      let targetDue = 0;
      if (rowData) {
        if (category === "clinic") targetDue = Number(rowData.clinic?.due) || 0;
        else if (category === "lab") targetDue = Number(rowData.lab?.due) || 0;
        else if (category === "pharmacy") targetDue = Number(rowData.pharmacy?.due) || 0;
      }

      const isSpecificDate = /^\d{4}-\d{2}-\d{2}$/.test(rowKey);
      const filteredBookingsForRow = isSpecificDate 
        ? bookingsData.filter(b => (b.appointmentDate || b.date) === rowKey)
        : bookingsData;

      const itemsList = [];
      if (targetDue > 0) {
        itemsList.push({
          bookingId: "MULTIPLE",
          patientName: "Multiple Patients (Combined)",
          patientPhone: "-",
          serviceId: "",
          name: `${category.charAt(0).toUpperCase() + category.slice(1)} Due (Combined)`,
          price: targetDue,
          discount: 0,
          paidAmount: 0,
          dueAmount: targetDue,
          paymentMode: "",
          paymentStatus: "Due",
          transactionId: "",
        });
      }

      setClearDueBookings(filteredBookingsForRow); 
      setClearDueItemsList(itemsList);
    } catch (err) {
      console.error("Fetch clear due items error:", err);
      showToast(err.response?.data?.message || "Failed to load due items", "error");
      setShowClearDueModal(false);
    } finally {
      setClearDueLoading(false);
    }
  };

  const handleConfirmClearDue = async () => {
    if (clearDueItemsList.length === 0) return;
    setClearDueSaving(true);

    try {
      let updatedCount = 0;
      let failedCount = 0;
      let totalToClear = Number(clearDueItemsList[0]?.dueAmount) || 0;

      if (totalToClear <= 0) {
        showToast("Nothing to clear", "error");
        setClearDueSaving(false);
        return;
      }

      let remainingToClear = totalToClear;

      for (const orig of clearDueBookings) {
        if (remainingToClear <= 0) break;

        let bookingClearedAmt = 0;
        let updatedItems = [];
        let payload = {};

        if (clearDueCategory === "lab") {
          const existingLab = Array.isArray(orig.labItems) ? orig.labItems : [];
          updatedItems = existingLab.map((item) => {
            if (remainingToClear <= 0) return item;
            const net = Math.max(0, (Number(item.price) || 0) - (Number(item.discount) || 0));
            const paid = Number(item.paidAmount) || 0;
            let due = Number(item.dueAmount) || Math.max(0, net - paid);

            if (due > 0) {
              const clearAmt = Math.min(due, remainingToClear);
              remainingToClear -= clearAmt;
              bookingClearedAmt += clearAmt;
              return { ...item.toObject?.() ?? item, paidAmount: paid + clearAmt, dueAmount: due - clearAmt, paymentStatus: due - clearAmt <= 0.5 ? "Paid" : "Partial", paymentMode: clearDuePaymentType, transactionId: clearDueTransactionId || "" };
            }
            return item;
          });

          if (bookingClearedAmt > 0) {
            const labTotal = updatedItems.reduce((s, x) => s + (Number(x.price) || 0), 0);
            const catPay = orig.categoryPayment || {};
            const newCatPay = {
              clinic: { paidAmount: Number(catPay.clinic?.paidAmount) || 0 },
              lab: { paidAmount: updatedItems.reduce((s, x) => s + (Number(x.paidAmount) || 0), 0) },
              pharmacy: { paidAmount: Number(catPay.pharmacy?.paidAmount) || 0 },
            };
            const totalPaid = newCatPay.clinic.paidAmount + newCatPay.lab.paidAmount + newCatPay.pharmacy.paidAmount;
            payload = { ...copyBookingBasics(orig), labItems: updatedItems, labTotal, categoryPayment: newCatPay, amountPaid: totalPaid, partialAmount: totalPaid, paymentStatus: computeStatusFromCategoryPayment(newCatPay, orig), balanceAmount: computeBalance(orig, totalPaid) };
          }
        } 
        else if (clearDueCategory === "pharmacy") {
          const existingMed = Array.isArray(orig.medicineItems) ? orig.medicineItems : [];
          updatedItems = existingMed.map((item) => {
            if (remainingToClear <= 0) return item;
            const net = Math.max(0, (Number(item.price) || 0) - (Number(item.discount) || 0));
            const paid = Number(item.paidAmount) || 0;
            let due = Number(item.dueAmount) || Math.max(0, net - paid);

            if (due > 0) {
              const clearAmt = Math.min(due, remainingToClear);
              remainingToClear -= clearAmt;
              bookingClearedAmt += clearAmt;
              return { ...item.toObject?.() ?? item, paidAmount: paid + clearAmt, dueAmount: due - clearAmt, paymentStatus: due - clearAmt <= 0.5 ? "Paid" : "Partial", paymentMode: clearDuePaymentType, transactionId: clearDueTransactionId || "" };
            }
            return item;
          });

          if (bookingClearedAmt > 0) {
            const medicineTotal = updatedItems.reduce((s, x) => s + (Number(x.price) || 0), 0);
            const catPay = orig.categoryPayment || {};
            const newCatPay = {
              clinic: { paidAmount: Number(catPay.clinic?.paidAmount) || 0 },
              lab: { paidAmount: Number(catPay.lab?.paidAmount) || 0 },
              pharmacy: { paidAmount: updatedItems.reduce((s, x) => s + (Number(x.paidAmount) || 0), 0) },
            };
            const totalPaid = newCatPay.clinic.paidAmount + newCatPay.lab.paidAmount + newCatPay.pharmacy.paidAmount;
            payload = { ...copyBookingBasics(orig), medicineItems: updatedItems, medicineTotal, categoryPayment: newCatPay, amountPaid: totalPaid, partialAmount: totalPaid, paymentStatus: computeStatusFromCategoryPayment(newCatPay, orig), balanceAmount: computeBalance(orig, totalPaid) };
          }
        } 
        else if (clearDueCategory === "clinic") {
          const svcKey = Array.isArray(orig.serviceItems) && orig.serviceItems.length > 0 ? "serviceItems" : "services";
          const existingSvc = Array.isArray(orig[svcKey]) ? orig[svcKey] : [];

          updatedItems = existingSvc.map((item) => {
            const cat = (item.category || item.serviceCategory || "").toLowerCase();
            const isClinic = !cat.includes("lab") && !cat.includes("test") && !cat.includes("pharm") && !cat.includes("medic");
            if (!isClinic || remainingToClear <= 0) return item;

            const net = Math.max(0, (Number(item.price) || 0) - (Number(item.discount) || 0));
            const paid = Number(item.paidAmount) || 0;
            let due = Number(item.dueAmount) || Math.max(0, net - paid);

            if (due > 0) {
              const clearAmt = Math.min(due, remainingToClear);
              remainingToClear -= clearAmt;
              bookingClearedAmt += clearAmt;
              return { ...item.toObject?.() ?? item, paidAmount: paid + clearAmt, dueAmount: due - clearAmt, paymentStatus: due - clearAmt <= 0.5 ? "Paid" : "Partial", paymentMode: clearDuePaymentType, transactionId: clearDueTransactionId || "" };
            }
            return item;
          });

          if (bookingClearedAmt > 0) {
            const catPay = orig.categoryPayment || {};
            const newCatPay = {
              clinic: { paidAmount: updatedItems.reduce((s, x) => {
                const cat = (x.category || x.serviceCategory || "").toLowerCase();
                const isClinic = !cat.includes("lab") && !cat.includes("test") && !cat.includes("pharm") && !cat.includes("medic");
                return isClinic ? s + (Number(x.paidAmount) || 0) : s;
              }, 0) },
              lab: { paidAmount: Number(catPay.lab?.paidAmount) || 0 },
              pharmacy: { paidAmount: Number(catPay.pharmacy?.paidAmount) || 0 },
            };
            const totalPaid = newCatPay.clinic.paidAmount + newCatPay.lab.paidAmount + newCatPay.pharmacy.paidAmount;
            payload = { ...copyBookingBasics(orig), [svcKey]: updatedItems, serviceItems: updatedItems, services: updatedItems, categoryPayment: newCatPay, amountPaid: totalPaid, partialAmount: totalPaid, paymentStatus: computeStatusFromCategoryPayment(newCatPay, orig), balanceAmount: computeBalance(orig, totalPaid) };
          }
        }

        if (bookingClearedAmt > 0 && Object.keys(payload).length > 0) {
          try {
            const res = await api.put(`${ANALYTICS_API_BASE}/updateop/${orig._id}`, payload);
            if (res.data?.success) updatedCount++;
            else failedCount++;
          } catch (e) { failedCount++; }
        }
      }

      if (failedCount === 0) {
        showToast(`✅ ${clearDueCategory} due cleared! Total cleared: ₹${Math.round(totalToClear)}`, "success");
        setShowClearDueModal(false);
        setClearDueItemsList([]);
        setClearDueBookings([]);
        setClearDueRowKey(null);
        await fetchAnalytics();
      } else {
        showToast(`⚠️ Some failures. ${updatedCount} updated, ${failedCount} failed`, "error");
        await fetchAnalytics();
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to clear due", "error");
    } finally {
      setClearDueSaving(false);
    }
  };

  const copyBookingBasics = (b) => ({
    patientTitle: b.patientTitle,
    patientName: b.patientName,
    patientPhone: b.patientPhone,
    patientAge: b.patientAge,
    patientDob: b.patientDob,
    patientGender: b.patientGender,
    patientAddress: b.patientAddress,
    patientCity: b.patientCity,
    patientPincode: b.patientPincode,
    purpose: b.purpose,
    paymentType: b.paymentType,
    doctorId: b.doctorId,
    appointmentDate: b.appointmentDate,
    isOP: true,
    status: b.status || "confirmed",
    subtotal: b.subtotal,
    commissionAmount: b.commissionAmount,
    discount: b.discount,
    discountType: b.discountType || "₹",
    finalPayable: b.finalPayable,
    finalPayableAmount: b.finalPayableAmount || b.finalPayable,
    grandTotal: b.grandTotal || b.finalPayable,
    totalAmount: b.totalAmount || b.finalPayable,
    referredByCustomer: b.referredByCustomer,
    referredByDoctor: b.referredByDoctor,
    referralCustomerId: b.referralCustomerId,
    referralDoctorId: b.referralDoctorId,
    referralCommission: b.referralCommission,
    referralCommissionType: b.referralCommissionType,
    offerApplied: b.offerApplied || null,
    serviceItems: Array.isArray(b.serviceItems) ? b.serviceItems : (Array.isArray(b.services) ? b.services : []),
    services: Array.isArray(b.services) ? b.services : (Array.isArray(b.serviceItems) ? b.serviceItems : []),
    labItems: Array.isArray(b.labItems) ? b.labItems : [],
    medicineItems: Array.isArray(b.medicineItems) ? b.medicineItems : [],
    labTotal: Number(b.labTotal) || 0,
    medicineTotal: Number(b.medicineTotal) || 0,
  });

  const computeStatusFromCategoryPayment = (catPay, booking) => {
    const totalPaid = (catPay.clinic?.paidAmount || 0) + (catPay.lab?.paidAmount || 0) + (catPay.pharmacy?.paidAmount || 0);
    const totalFinal = Number(booking.finalPayable) || Number(booking.grandTotal) || Number(booking.totalAmount) || 0;
    if (totalFinal <= 0) return totalPaid > 0 ? "Paid" : "Due";
    if (totalPaid >= totalFinal - 0.5) return "Paid";
    if (totalPaid > 0) return "Partial";
    return "Due";
  };

  const computeBalance = (booking, totalPaid) => {
    const totalFinal = Number(booking.finalPayable) || Number(booking.grandTotal) || Number(booking.totalAmount) || 0;
    return Math.max(0, totalFinal - totalPaid);
  };

  const fetchAllTargets = useCallback(async () => {
    setLoadingAllTargets(true);
    try {
      const res = await api.get(`${TARGET_API_BASE}/revenue-target`);
      const list = res.data?.targets || res.data?.data || [];
      setAllTargets(Array.isArray(list) ? list : []);
    } catch (err) { console.error("Fetch all targets error:", err); setAllTargets([]); }
    finally { setLoadingAllTargets(false); }
  }, []);

  useEffect(() => { fetchAllTargets(); }, [fetchAllTargets]);

  const handleSaveFYTargets = async (payload) => {
    setSavingTarget(true);
    const { entries, fyStartYear } = payload;
    let savedCount = 0, failedCount = 0;
    const errors = [];
    try {
      for (const entry of entries) {
        try {
          const res = await api.post(`${TARGET_API_BASE}/save-revenue-target`, {
            month: entry.month, year: entry.year, amount: entry.amount, category: entry.category, categoryLabel: entry.categoryLabel, footFall: entry.footFall,
          });
          if (res.data?.success) savedCount++;
          else { failedCount++; errors.push(`${MONTHS[entry.month - 1]} ${entry.year}: ${res.data?.message || "failed"}`); }
        } catch (err) { failedCount++; errors.push(`${MONTHS[entry.month - 1]} ${entry.year}: ${err.response?.data?.message || err.message}`); }
      }
      if (failedCount === 0) { showToast(`✅ FY ${formatFY(fyStartYear)} — ${savedCount} target${savedCount > 1 ? "s" : ""} saved!`, "success"); setShowAddTargetModal(false); setEditTargetData(null); fetchAllTargets(); }
      else if (savedCount > 0) { showToast(`⚠️ ${savedCount} saved, ${failedCount} failed.`, "error"); fetchAllTargets(); }
      else { showToast(`❌ Failed to save. ${errors[0] || ""}`, "error"); }
    } finally { setSavingTarget(false); }
  };

  const handleUpdateTargets = async (payload) => {
    setSavingTarget(true);
    const { entries, editTarget } = payload;
    let updatedCount = 0, failedCount = 0;
    const errors = [];
    try {
      for (const entry of entries) {
        const existing = allTargets.find((t) => Number(t.month) === entry.month && Number(t.year) === entry.year && t.category === entry.category);
        try {
          if (existing && existing._id) {
            const res = await api.put(`${TARGET_API_BASE}/update-revenue-target/${existing._id}`, { amount: entry.amount, footFall: entry.footFall });
            if (res.data?.success) updatedCount++;
            else { failedCount++; errors.push(`${entry.category}: ${res.data?.message || "failed"}`); }
          } else {
            const res = await api.post(`${TARGET_API_BASE}/save-revenue-target`, { month: entry.month, year: entry.year, amount: entry.amount, category: entry.category, categoryLabel: entry.categoryLabel, footFall: entry.footFall });
            if (res.data?.success) updatedCount++;
            else { failedCount++; errors.push(`${entry.category}: ${res.data?.message || "failed"}`); }
          }
        } catch (err) { failedCount++; errors.push(`${entry.category}: ${err.response?.data?.message || err.message}`); }
      }
      const editMonth = Number(editTarget.month);
      const editYear = Number(editTarget.year);
      const existingCats = allTargets.filter((t) => Number(t.month) === editMonth && Number(t.year) === editYear);
      const newCatKeys = new Set(entries.map((e) => e.category));
      for (const ex of existingCats) {
        if (!newCatKeys.has(ex.category)) {
          try { const res = await api.delete(`${TARGET_API_BASE}/revenue-target/${ex._id}`); if (res.data?.success) updatedCount++; } catch (err) { console.error("Delete removed category error:", err); }
        }
      }
      if (failedCount === 0) { showToast(`✅ Target updated for ${updatedCount} categor${updatedCount !== 1 ? "ies" : "y"}`, "success"); setShowAddTargetModal(false); setEditTargetData(null); fetchAllTargets(); }
      else if (updatedCount > 0) { showToast(`⚠️ ${updatedCount} updated, ${failedCount} failed.`, "error"); fetchAllTargets(); }
      else { showToast(`❌ Failed to update. ${errors[0] || ""}`, "error"); }
    } finally { setSavingTarget(false); }
  };

  const handleEditRow = (row) => {
    const categories = {};
    DEFAULT_CATEGORIES.forEach((cat) => {
      const rawAmt = Number(row.categories?.[cat.key]?.amount) || 0;
      const rawFF = Number(row.categories?.[cat.key]?.footFall) || 0;
      const ratio = row.ratio || 1;
      const originalAmt = ratio > 0 ? rawAmt / ratio : 0;
      const originalFF = ratio > 0 ? rawFF / ratio : 0;
      if (originalAmt > 0 || originalFF > 0) { categories[cat.key] = { amount: Math.round(originalAmt), footFall: Math.round(originalFF) }; }
    });
    setEditTargetData({ month: row.month, year: row.year, categories });
    setShowAddTargetModal(true);
  };

  const handleDeleteRow = async (row) => {
    const ids = row.ids || (row._id ? [row._id] : []);
    if (ids.length === 0) { showToast("Cannot delete: missing id", "error"); return; }
    if (!window.confirm(`Delete all targets for ${MONTHS[row.month - 1]} ${row.year}?`)) return;
    setDeletingTarget(true);
    try {
      let deletedCount = 0;
      for (const id of ids) { try { const res = await api.delete(`${TARGET_API_BASE}/revenue-target/${id}`); if (res.data?.success) deletedCount++; } catch (err) { console.error("Delete row error:", err); } }
      if (deletedCount > 0) { showToast(`✅ Target deleted for ${MONTHS[row.month - 1]} ${row.year}`, "success"); fetchAllTargets(); }
      else { showToast("Failed to delete target", "error"); }
    } finally { setDeletingTarget(false); }
  };

  const fetchSeqRef = useRef(0);
  const fetchAnalytics = useCallback(async () => {
    const seq = ++fetchSeqRef.current;
    let queryFrom = fromDate;
    let queryTo = toDate;
    if (activePreset === "all") { queryFrom = "2020-01-01"; queryTo = fmtDate(new Date()); }
    else if (!fromDate || !toDate) return;

    setLoading(true);
    setError(null);
    setData(null);
    setRowInputs({});
    setExpandedMonths({});
    setBankCredit("");
    setSavedBankCredit(null);
    setCashReceived("");
    setSavedCashReceived(null);
    try {
      const url = `${ANALYTICS_API_BASE}/revenue-analytics?from=${queryFrom}&to=${queryTo}`;
      const res = await api.get(url);
      if (seq !== fetchSeqRef.current) return;
      if (res.data?.success) {
        const normalized = normalizeAnalyticsData(res.data);
        setData(normalized);

        const rp = normalized.retailPharmacy || {};
        setRetailInput({ cash: rp.cash ? String(rp.cash) : "", online: rp.online ? String(rp.online) : "", footFall: rp.footFall ? String(rp.footFall) : "" });

        const nextRowInputs = {};
        (normalized.rows || []).forEach((r) => {
          nextRowInputs[r.date] = buildRowInput(r);
          (r.monthData || []).forEach((md) => {
            if (md.date && !nextRowInputs[md.date]) nextRowInputs[md.date] = buildRowInput(md);
          });
        });
        setRowInputs(nextRowInputs);

        setIsEditingTotalBC(false);
        setIsEditingTotalCash(false);

        if (res.data.bankCredit && Number(res.data.bankCredit.bankCredit) > 0) {
          setBankCredit(String(res.data.bankCredit.bankCredit || ""));
          setSavedBankCredit(Number(res.data.bankCredit.bankCredit) || 0);
        } else {
          const firstRowWithBC = normalized.rows.find(r => r.bankCredit != null && Number(r.bankCredit) > 0);
          if (firstRowWithBC) { setBankCredit(String(firstRowWithBC.bankCredit)); setSavedBankCredit(Number(firstRowWithBC.bankCredit)); }
          else { setBankCredit(""); setSavedBankCredit(null); }
        }

        if (res.data.bankCredit && Number(res.data.bankCredit.cashReceived) > 0) {
          setCashReceived(String(res.data.bankCredit.cashReceived || ""));
          setSavedCashReceived(Number(res.data.bankCredit.cashReceived) || 0);
        } else {
          const firstRowWithCR = normalized.rows.find(r => r.cashReceived != null && Number(r.cashReceived) > 0);
          if (firstRowWithCR) { setCashReceived(String(firstRowWithCR.cashReceived)); setSavedCashReceived(Number(firstRowWithCR.cashReceived)); }
          else { setCashReceived(""); setSavedCashReceived(null); }
        }
      } else {
        setError(res.data?.message || "Failed to fetch analytics");
        setData(null);
      }
    } catch (err) {
      if (seq !== fetchSeqRef.current) return;
      setError(err.response?.data?.message || err.message || "Failed to fetch analytics");
      setData(null);
    } finally {
      if (seq === fetchSeqRef.current) setLoading(false);
    }
  }, [fromDate, toDate, activePreset]);

  useEffect(() => {
    const localToday = new Date();
    const todayStr = fmtDate(localToday);
    setActivePreset("today");
    setFromDate(todayStr);
    setToDate(todayStr);
    setSelectedMonth(localToday.getMonth() + 1);
    setSelectedYear(localToday.getFullYear());
  }, []);

  useEffect(() => { fetchAnalytics(); }, [fetchAnalytics]);

  const handleMonthPickerClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const popupWidth = 340;
    const left = Math.min(rect.left, window.innerWidth - popupWidth - 20);
    setMonthPickerPos({ top: rect.bottom + 6, left });
    setShowMonthPicker(!showMonthPicker);
  };

  const handleMonthSelect = (month, year) => {
    setSelectedMonth(month); setSelectedYear(year);
    const first = new Date(year, month - 1, 1);
    const last = new Date(year, month, 0);
    setFromDate(fmtDate(first)); setToDate(fmtDate(last));
    setActivePreset("");
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest(".ra-month-picker") && !e.target.closest(".ra-month-trigger")) setShowMonthPicker(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const setPreset = (preset) => {
    const nowD = new Date();
    setActivePreset(preset);
    let anchor = new Date(nowD);

    if (preset === "today") {
      const t = fmtDate(nowD); setFromDate(t); setToDate(t); anchor = nowD;
    }
    else if (preset === "yesterday") {
      const y = new Date(nowD); y.setDate(y.getDate() - 1);
      const t = fmtDate(y); setFromDate(t); setToDate(t); anchor = y;
    }
    else if (preset === "last7Days") {
      const past7Days = new Date(nowD); past7Days.setDate(nowD.getDate() - 6);
      setFromDate(fmtDate(past7Days)); setToDate(fmtDate(nowD)); anchor = nowD;
    }
    else if (preset === "thisWeek") {
      const dow = nowD.getDay(); const diff = dow === 0 ? 6 : dow - 1;
      const mon = new Date(nowD); mon.setDate(mon.getDate() - diff);
      setFromDate(fmtDate(mon)); setToDate(fmtDate(nowD)); anchor = nowD;
    }
    else if (preset === "thisMonth") {
      const first = new Date(nowD.getFullYear(), nowD.getMonth(), 1);
      const last = new Date(nowD.getFullYear(), nowD.getMonth() + 1, 0);
      setFromDate(fmtDate(first)); setToDate(fmtDate(last)); anchor = nowD;
    }
    else if (preset === "lastMonth") {
      const first = new Date(nowD.getFullYear(), nowD.getMonth() - 1, 1);
      const last = new Date(nowD.getFullYear(), nowD.getMonth(), 0);
      setFromDate(fmtDate(first)); setToDate(fmtDate(last));
      anchor = new Date(nowD.getFullYear(), nowD.getMonth() - 1, 1);
    }
    else if (preset === "thisYear") {
      const first = new Date(nowD.getFullYear(), 0, 1);
      const last = new Date(nowD.getFullYear(), 11, 31);
      setFromDate(fmtDate(first)); setToDate(fmtDate(last)); anchor = nowD;
    }
    else if (preset === "all") {
      setFromDate(""); setToDate(""); anchor = nowD;
    }

    setSelectedMonth(anchor.getMonth() + 1);
    setSelectedYear(anchor.getFullYear());
  };

  const handleClearAnalyticsFilters = () => {
    const t = fmtDate(new Date());
    setFromDate(t); setToDate(t); setActivePreset("today");
    setSelectedMonth(now.getMonth() + 1); setSelectedYear(now.getFullYear());
  };

  const hasAnalyticsFilters = activePreset !== "today" && (!!activePreset || !!fromDate || !!toDate);

  const retailPharmacyLive = useMemo(() => {
    const cash = Number(retailInput.cash) || 0;
    const online = Number(retailInput.online) || 0;
    return { cash, online, due: 0, total: cash + online, card: 0, insurance: 0, footFall: Number(retailInput.footFall) || 0 };
  }, [retailInput]);

  const wPharmacyLive = useMemo(() => {
    const totalPharmacyCash = retailPharmacyLive.cash;
    const totalPharmacyOnline = retailPharmacyLive.online;
    const totalPharmacyFF = retailPharmacyLive.footFall;

    const isRetailZero = (totalPharmacyCash === 0 && totalPharmacyOnline === 0 && totalPharmacyFF === 0);

    if (isRetailZero) {
      return { cash: 0, online: 0, total: 0, footFall: 0, due: 0 };
    }

    const cp = data?.pharmacy || { cash: 0, online: 0, total: 0, footFall: 0 };
    return {
      cash: totalPharmacyCash - (Number(cp.cash) || 0),
      online: totalPharmacyOnline - (Number(cp.online) || 0),
      total: (totalPharmacyCash + totalPharmacyOnline) - (Number(cp.cash) + Number(cp.online)),
      footFall: totalPharmacyFF - (Number(cp.footFall) || 0),
      due: 0,
    };
  }, [retailPharmacyLive, data]);

  const grandTotalLive = useMemo(() => {
    if (!data) return null;
    const c = data.clinic, l = data.lab, cp = data.pharmacy, w = wPharmacyLive;

    let total = c.total + l.total + cp.total + w.total;
    let cash = c.cash + l.cash + cp.cash + w.cash;
    let online = c.online + l.online + cp.online + w.online;
    let due = c.due + l.due + cp.due + w.due;
    let footFall = c.footFall + l.footFall + cp.footFall + w.footFall;

    if (data.rows) {
      data.rows.forEach(row => {
        const ri = rowInputs[row.date] || {};
        customSegments.forEach(cat => {
          const cCash = Number(ri[cat.key]?.cash) || 0;
          const cOnline = Number(ri[cat.key]?.online) || 0;
          const cFoot = Number(ri[cat.key]?.footFall) || 0;

          cash += cCash;
          online += cOnline;
          total += (cCash + cOnline);
          footFall += cFoot;
        });
      });
    }

    return { total, cash, online, due, footFall };
  }, [data, wPharmacyLive, customSegments, rowInputs]);

  const rangeTargets = useMemo(() => {
    const empty = { clinic: 0, lab: 0, clinicPharmacy: 0, retailPharmacy: 0, wPharmacy: 0, total: 0, hasAny: false, daysCount: 0, clinicFF: 0, labFF: 0, clinicPharmacyFF: 0, retailPharmacyFF: 0, wPharmacyFF: 0, totalFF: 0 };
    if (!fromDate || !toDate) return empty;
    const start = new Date(fromDate), end = new Date(toDate);
    if (end < start) return empty;
    const acc = { ...empty };
    const cur = new Date(start);
    while (cur <= end) {
      const y = cur.getFullYear(), m = cur.getMonth() + 1;
      const dim = getDaysInMonth(y, m);
      const monthTargets = allTargets.filter((t) => Number(t.year) === y && Number(t.month) === m);
      monthTargets.forEach((t) => {
        const catKey = t.category;
        if (!catKey) return;
        const perDay = (Number(t.amount) || 0) / dim;
        const perDayFF = (Number(t.footFall) || 0) / dim;
        if (acc[catKey] !== undefined) { acc[catKey] += perDay; acc[`${catKey}FF`] = (acc[`${catKey}FF`] || 0) + perDayFF; }
        else { acc[catKey] = perDay; acc[`${catKey}FF`] = perDayFF; }
        acc.hasAny = true;
      });
      acc.daysCount += 1;
      cur.setDate(cur.getDate() + 1);
    }
    acc.total = acc.clinic + acc.lab + acc.clinicPharmacy + acc.wPharmacy;
    acc.totalFF = acc.clinicFF + acc.labFF + acc.clinicPharmacyFF + acc.wPharmacyFF;
    return acc;
  }, [fromDate, toDate, allTargets]);

  const hasRangeTarget = rangeTargets.hasAny;

  const rangeLabel = useMemo(() => {
    if (activePreset === "today") return "Today's Target";
    if (activePreset === "yesterday") return "Yesterday's Target";
    if (activePreset === "thisWeek") return "This Week's Target";
    if (activePreset === "last7Days") return "Last 7 Days Target";
    if (activePreset === "thisMonth") return "This Month's Target";
    if (activePreset === "lastMonth") return "Last Month's Target";
    if (activePreset === "thisYear") return "This Year's Target";
    if (rangeTargets.daysCount === 1) return "Day Target";
    return `${rangeTargets.daysCount} Days Target`;
  }, [activePreset, rangeTargets.daysCount]);

  const rangeAchieved = useMemo(() => {
    if (!data || !data.rows || data.rows.length === 0) {
      return { clinic: 0, lab: 0, clinicPharmacy: 0, retailPharmacy: 0, wPharmacy: 0, total: 0, hasData: false, clinicFF: 0, labFF: 0, clinicPharmacyFF: 0, retailPharmacyFF: 0, wPharmacyFF: 0, totalFF: 0 };
    }
    const filteredRows = filterRowsByRange(data.rows, fromDate, toDate);
    const sums = sumCategoryFromRows(filteredRows);
    return { ...sums, hasData: filteredRows.length > 0 };
  }, [data, fromDate, toDate]);

  const tableTotal = useMemo(() => {
    if (!data || !data.rows || data.rows.length === 0) return null;
    const acc = {
      clinic: { cash: 0, online: 0, total: 0, footFall: 0, due: 0 },
      lab: { cash: 0, online: 0, total: 0, footFall: 0, due: 0 },
      pharmacy: { cash: 0, online: 0, total: 0, footFall: 0, due: 0 },
      retail: { cash: 0, online: 0, total: 0, footFall: 0 },
      wPharmacy: { cash: 0, online: 0, total: 0, footFall: 0, due: 0 },
      grand: { cash: 0, online: 0, total: 0, footFall: 0, due: 0 },
      bankCredit: 0, creditedDiff: 0,
      cashReceived: 0, cashDiff: 0,
      statusSummary: { less: { count: 0, amt: 0 }, more: { count: 0, amt: 0 }, matched: { count: 0 } },
      cashStatusSummary: { less: { count: 0, amt: 0 }, more: { count: 0, amt: 0 }, matched: { count: 0 } },
    };
    data.rows.forEach((r) => {
      const rowKey = r.date || "__total__";
      const ri = rowInputs[rowKey] || {};
      const rCash = Number(ri.cash) || 0, rOnline = Number(ri.online) || 0, rFoot = Number(ri.footFall) || 0;

      acc.clinic.cash += Number(r.clinic.cash) || 0; acc.clinic.online += Number(r.clinic.online) || 0; acc.clinic.total += Number(r.clinic.total) || 0; acc.clinic.footFall += Number(r.clinic.footFall) || 0; acc.clinic.due += Number(r.clinic.due) || 0;
      acc.lab.cash += Number(r.lab.cash) || 0; acc.lab.online += Number(r.lab.online) || 0; acc.lab.total += Number(r.lab.total) || 0; acc.lab.footFall += Number(r.lab.footFall) || 0; acc.lab.due += Number(r.lab.due) || 0;
      acc.pharmacy.cash += Number(r.pharmacy.cash) || 0; acc.pharmacy.online += Number(r.pharmacy.online) || 0; acc.pharmacy.total += Number(r.pharmacy.total) || 0; acc.pharmacy.footFall += Number(r.pharmacy.footFall) || 0; acc.pharmacy.due += Number(r.pharmacy.due) || 0;
      acc.retail.cash += rCash; acc.retail.online += rOnline; acc.retail.total += rCash + rOnline; acc.retail.footFall += rFoot;

      let rowCustomCash = 0, rowCustomOnline = 0, rowCustomFoot = 0;
      customSegments.forEach(cat => {
        rowCustomCash += Number(ri[cat.key]?.cash) || 0;
        rowCustomOnline += Number(ri[cat.key]?.online) || 0;
        rowCustomFoot += Number(ri[cat.key]?.footFall) || 0;
      });

      const isRetailZero = (rCash === 0 && rOnline === 0 && rFoot === 0);
      const wCashVal = isRetailZero ? 0 : (rCash - (Number(r.pharmacy.cash) || 0));
      const wOnlineVal = isRetailZero ? 0 : (rOnline - (Number(r.pharmacy.online) || 0));

      acc.grand.cash += (Number(r.clinic.cash) || 0) + (Number(r.lab.cash) || 0) + (Number(r.pharmacy.cash) || 0) + wCashVal + rowCustomCash;
      acc.grand.online += (Number(r.clinic.online) || 0) + (Number(r.lab.online) || 0) + (Number(r.pharmacy.online) || 0) + wOnlineVal + rowCustomOnline;
      acc.grand.total += (Number(r.clinic.total) || 0) + (Number(r.lab.total) || 0) + (Number(r.pharmacy.total) || 0) + (wCashVal + wOnlineVal) + (rowCustomCash + rowCustomOnline);
      acc.grand.footFall += (Number(r.clinic.footFall) || 0) + (Number(r.lab.footFall) || 0) + (Number(r.pharmacy.footFall) || 0) + (isRetailZero ? 0 : (rFoot - (Number(r.pharmacy.footFall) || 0))) + rowCustomFoot;

      const rBC = ri.savedBankCredit != null ? Number(ri.savedBankCredit) : (parseFloat(ri.bankCredit) || 0);
      acc.bankCredit += rBC;

      const rCR = ri.savedCashReceived != null ? Number(ri.savedCashReceived) : (parseFloat(ri.cashReceived) || 0);
      acc.cashReceived += rCR;

      const rowGrandOnline = (Number(r.clinic.online) || 0) + (Number(r.lab.online) || 0) + (Number(r.pharmacy.online) || 0) + wOnlineVal + rowCustomOnline;
      const rowGrandCash = (Number(r.clinic.cash) || 0) + (Number(r.lab.cash) || 0) + (Number(r.pharmacy.cash) || 0) + wCashVal + rowCustomCash;

      if (rBC) {
        const rowDiff = rBC - rowGrandOnline;
        if (Math.abs(rowDiff) < 0.5) acc.statusSummary.matched.count += 1;
        else if (rowDiff > 0) { acc.statusSummary.more.count += 1; acc.statusSummary.more.amt += rowDiff; }
        else { acc.statusSummary.less.count += 1; acc.statusSummary.less.amt += Math.abs(rowDiff); }
      }

      if (rCR) {
        const rowCashDiff = rCR - rowGrandCash;
        if (Math.abs(rowCashDiff) < 0.5) acc.cashStatusSummary.matched.count += 1;
        else if (rowCashDiff > 0) { acc.cashStatusSummary.more.count += 1; acc.cashStatusSummary.more.amt += rowCashDiff; }
        else { acc.cashStatusSummary.less.count += 1; acc.cashStatusSummary.less.amt += Math.abs(rowCashDiff); }
      }
    });

    acc.clinic.total = acc.clinic.cash + acc.clinic.online + acc.clinic.due;
    acc.lab.total = acc.lab.cash + acc.lab.online + acc.lab.due;
    acc.pharmacy.total = acc.pharmacy.cash + acc.pharmacy.online + acc.pharmacy.due;

    const isRetailZeroTotal = (acc.retail.cash === 0 && acc.retail.online === 0 && acc.retail.footFall === 0);
    acc.wPharmacy.cash = isRetailZeroTotal ? 0 : (acc.retail.cash - acc.pharmacy.cash);
    acc.wPharmacy.online = isRetailZeroTotal ? 0 : (acc.retail.online - acc.pharmacy.online);
    acc.wPharmacy.total = isRetailZeroTotal ? 0 : (acc.retail.total - (acc.pharmacy.cash + acc.pharmacy.online));
    acc.wPharmacy.footFall = isRetailZeroTotal ? 0 : (acc.retail.footFall - acc.pharmacy.footFall);
    acc.wPharmacy.due = 0;

    acc.grand.due = acc.clinic.due + acc.lab.due + acc.pharmacy.due + acc.wPharmacy.due;
    acc.grand.total = acc.grand.cash + acc.grand.online + acc.grand.due;

    acc.creditedDiff = acc.bankCredit - acc.grand.online;
    acc.cashDiff = acc.cashReceived - acc.grand.cash;
    return acc;
  }, [data, rowInputs, customSegments]);

  const handleSaveRetail = async (rowKey, retailData, rowGrandTotal) => {
    setSavingRetailKey(rowKey);
    try {
      const ri = rowInputs[rowKey] || {};
      const existingBC = ri.savedBankCredit != null ? Number(ri.savedBankCredit) : (parseFloat(ri.bankCredit) || 0);
      const existingCR = ri.savedCashReceived != null ? Number(ri.savedCashReceived) : (parseFloat(ri.cashReceived) || 0);

      let rowFrom, rowTo;
      if (/^\d{4}-\d{2}$/.test(rowKey)) { const [y, m] = rowKey.split("-").map(Number); rowFrom = fmtDate(new Date(y, m - 1, 1)); rowTo = fmtDate(new Date(y, m, 0)); }
      else { rowFrom = rowKey; rowTo = rowKey; }

      const diff = existingBC - (Number(rowInputs[rowKey]?.online) + (Number(data?.clinic?.online) || 0) + (Number(data?.lab?.online) || 0) + (Number(data?.pharmacy?.online) || 0));
      const absDiff = Math.abs(diff);
      let diffStatus = "—";
      if (existingBC && rowGrandTotal) { if (absDiff < 0.5) diffStatus = "MATCHED"; else if (diff > 0) diffStatus = "CREDIT MORE"; else diffStatus = "CREDIT LESS"; }

      const res = await api.post(`${ANALYTICS_API_BASE}/save-bank-credit`, {
        fromDate: rowFrom, toDate: rowTo, rowKey,
        bankCredit: existingBC, cashReceived: existingCR, grandTotal: rowGrandTotal,
        creditedDiff: diff, diffStatus,
        retailPharmacy: { cash: retailData.cash, online: retailData.online, footFall: retailData.footFall, total: retailData.total },
      });

      if (res.data?.success) {
        setRowInputs((p) => ({
          ...p,
          [rowKey]: {
            ...(p[rowKey] || {}),
            savedRetail: true,
            savedRetailCash: retailData.cash,
            savedRetailOnline: retailData.online,
            savedRetailFootFall: retailData.footFall
          }
        }));
        showToast("✅ Total Pharmacy saved!", "success");
      } else { showToast(res.data?.message || "Failed to save retail", "error"); }
    } catch (err) { showToast(err.response?.data?.message || "Failed to save retail", "error"); }
    finally { setSavingRetailKey(null); }
  };

  const handleEditRetail = (rowKey) => {
    setRowInputs((p) => ({ ...p, [rowKey]: { ...(p[rowKey] || {}), savedRetail: false } }));
  };

  const handleSaveRow = async (rowKey, bankCreditNum, rowGrandTotal, retailData) => {
    let rowFrom, rowTo;
    if (/^\d{4}-\d{2}$/.test(rowKey)) { const [y, m] = rowKey.split("-").map(Number); rowFrom = fmtDate(new Date(y, m - 1, 1)); rowTo = fmtDate(new Date(y, m, 0)); }
    else { rowFrom = rowKey; rowTo = rowKey; }

    const ri = rowInputs[rowKey] || {};
    const existingCR = ri.savedCashReceived != null ? Number(ri.savedCashReceived) : (parseFloat(ri.cashReceived) || 0);

    const diff = bankCreditNum - (Number(retailData.online) + (Number(data?.clinic?.online) || 0) + (Number(data?.lab?.online) || 0) + (Number(data?.pharmacy?.online) || 0));
    const absDiff = Math.abs(diff);
    let diffStatus = "—";
    if (bankCreditNum && rowGrandTotal) { if (absDiff < 0.5) diffStatus = "MATCHED"; else if (diff > 0) diffStatus = "CREDIT MORE"; else diffStatus = "CREDIT LESS"; }
    setSavingRowKey(rowKey);
    try {
      const res = await api.post(`${ANALYTICS_API_BASE}/save-bank-credit`, {
        fromDate: rowFrom, toDate: rowTo, rowKey,
        bankCredit: bankCreditNum, cashReceived: existingCR, grandTotal: rowGrandTotal,
        creditedDiff: diff, diffStatus,
        retailPharmacy: { cash: retailData.cash, online: retailData.online, footFall: retailData.footFall, total: retailData.total },
      });
      if (res.data?.success) {
        setRowInputs((p) => ({ ...p, [rowKey]: { ...(p[rowKey] || {}), saved: true, savedBankCredit: bankCreditNum, savedRetail: true, editingBankCredit: false } }));
        showToast(`✅ Bank Credit saved!`, "success");
      } else { showToast(res.data?.message || "Failed to save", "error"); }
    } catch (err) { showToast(err.response?.data?.message || "Failed to save", "error"); }
    finally { setSavingRowKey(null); }
  };

  const handleSaveCashRow = async (rowKey, cashReceivedNum, rowGrandTotal, retailData, rowGrandCash) => {
    let rowFrom, rowTo;
    if (/^\d{4}-\d{2}$/.test(rowKey)) { const [y, m] = rowKey.split("-").map(Number); rowFrom = fmtDate(new Date(y, m - 1, 1)); rowTo = fmtDate(new Date(y, m, 0)); }
    else { rowFrom = rowKey; rowTo = rowKey; }

    const ri = rowInputs[rowKey] || {};
    const existingBC = ri.savedBankCredit != null ? Number(ri.savedBankCredit) : (parseFloat(ri.bankCredit) || 0);

    const diff = cashReceivedNum - (rowGrandCash || 0);
    const absDiff = Math.abs(diff);
    let cashStatus = "—";
    if (cashReceivedNum && rowGrandTotal) {
      if (absDiff < 0.5) cashStatus = "MATCHED";
      else if (diff > 0) cashStatus = "RCVD MORE";
      else cashStatus = "RCVD LESS";
    }

    setSavingCashRowKey(rowKey);
    try {
      const res = await api.post(`${ANALYTICS_API_BASE}/save-bank-credit`, {
        fromDate: rowFrom, toDate: rowTo, rowKey,
        bankCredit: existingBC, cashReceived: cashReceivedNum, grandTotal: rowGrandTotal,
        cashDiff: diff, cashStatus,
        retailPharmacy: { cash: retailData.cash, online: retailData.online, footFall: retailData.footFall, total: retailData.total },
      });
      if (res.data?.success) {
        setRowInputs((p) => ({
          ...p,
          [rowKey]: {
            ...(p[rowKey] || {}),
            savedCash: true,
            savedCashReceived: cashReceivedNum,
            editingCashReceived: false,
          }
        }));
        showToast(`✅ Cash Received saved!`, "success");
      } else { showToast(res.data?.message || "Failed to save cash received", "error"); }
    } catch (err) { showToast(err.response?.data?.message || "Failed to save cash received", "error"); }
    finally { setSavingCashRowKey(null); }
  };

  const handleSaveClick = () => { setShowSaveConfirm(true); };

  const handleConfirmSave = async () => {
    const bankCreditNum = parseFloat(bankCredit) || 0;
    const onlineTotalNum = grandTotalLive?.online || 0;
    const diff = bankCreditNum - onlineTotalNum;
    const absDiff = Math.abs(diff);
    let diffStatus = "—";
    if (bankCreditNum && onlineTotalNum) { if (absDiff < 0.5) diffStatus = "MATCHED"; else if (diff > 0) diffStatus = "CREDIT MORE"; else diffStatus = "CREDIT LESS"; }
    setSavingBankCredit(true);
    try {
      const res = await api.post(`${ANALYTICS_API_BASE}/save-bank-credit`, {
        fromDate, toDate, rowKey: "__total__",
        bankCredit: bankCreditNum,
        cashReceived: savedCashReceived !== null ? savedCashReceived : (parseFloat(cashReceived) || 0),
        grandTotal: grandTotalLive?.total || 0,
        creditedDiff: diff, diffStatus,
        retailPharmacy: retailPharmacyLive,
      });
      if (res.data?.success) {
        setSavedBankCredit(bankCreditNum);
        setIsEditingTotalBC(false);
        setShowSaveConfirm(false);
        showToast(`✅ Bank Credit ${fmtAmt(bankCreditNum)} saved!`, "success");
      } else { showToast(res.data?.message || "Failed to save bank credit", "error"); }
    } catch (err) { showToast(err.response?.data?.message || "Failed to save bank credit", "error"); }
    finally { setSavingBankCredit(false); }
  };

  const handleSaveCashClick = () => { setShowSaveCashConfirm(true); };

  const handleConfirmSaveCash = async () => {
    const cashReceivedNum = parseFloat(cashReceived) || 0;
    const cashTotalNum = grandTotalLive?.cash || 0;
    const diff = cashReceivedNum - cashTotalNum;
    const absDiff = Math.abs(diff);
    let cashStatus = "—";
    if (cashReceivedNum && cashTotalNum) {
      if (absDiff < 0.5) cashStatus = "MATCHED";
      else if (diff > 0) cashStatus = "RCVD MORE";
      else cashStatus = "RCVD LESS";
    }
    setSavingCashReceived(true);
    try {
      const res = await api.post(`${ANALYTICS_API_BASE}/save-bank-credit`, {
        fromDate, toDate, rowKey: "__total__",
        bankCredit: savedBankCredit !== null ? savedBankCredit : (parseFloat(bankCredit) || 0),
        cashReceived: cashReceivedNum,
        grandTotal: grandTotalLive?.total || 0,
        cashDiff: diff, cashStatus,
        retailPharmacy: retailPharmacyLive,
      });
      if (res.data?.success) {
        setSavedCashReceived(cashReceivedNum);
        setIsEditingTotalCash(false);
        setShowSaveCashConfirm(false);
        showToast(`✅ Cash Received ${fmtAmt(cashReceivedNum)} saved!`, "success");
      } else { showToast(res.data?.message || "Failed to save cash received", "error"); }
    } catch (err) { showToast(err.response?.data?.message || "Failed to save cash received", "error"); }
    finally { setSavingCashReceived(false); }
  };

  const bankCreditNum = savedBankCredit !== null ? savedBankCredit : (parseFloat(bankCredit) || 0);
  const cashReceivedNum = savedCashReceived !== null ? savedCashReceived : (parseFloat(cashReceived) || 0);

  const handleExportCSV = () => {
    if (!data || !grandTotalLive) return;
    const diff = bankCreditNum - (grandTotalLive.online || 0);
    const diffLabel = !bankCreditNum ? "—" : Math.abs(diff) < 0.5 ? "MATCHED" : diff > 0 ? "CREDIT MORE" : "CREDIT LESS";

    const cashDiff = cashReceivedNum - (grandTotalLive.cash || 0);
    const cashDiffLabel = !cashReceivedNum ? "—" : Math.abs(cashDiff) < 0.5 ? "MATCHED" : cashDiff > 0 ? "RCVD MORE" : "RCVD LESS";

    const rowCells = (r) => {
      const rowKey = r.date || "__total__";
      const ri = rowInputs[rowKey] || {};
      const rCash = Number(ri.cash) || 0, rOnline = Number(ri.online) || 0, rFoot = Number(ri.footFall) || 0;
      const rRetail = { cash: rCash, online: rOnline, total: rCash + rOnline, footFall: rFoot };
      const rBC = ri.savedBankCredit != null ? Number(ri.savedBankCredit) : 0;
      const rCR = ri.savedCashReceived != null ? Number(ri.savedCashReceived) : 0;

      const wCash = rRetail.cash - (Number(r.pharmacy.cash) || 0);
      const wOnline = rRetail.online - (Number(r.pharmacy.online) || 0);
      const wTotal = rRetail.total - ((Number(r.pharmacy.cash) || 0) + (Number(r.pharmacy.online) || 0));
      const wFoot = rRetail.footFall - (Number(r.pharmacy.footFall) || 0);

      const rGrand = {
        cash: r.clinic.cash + r.lab.cash + r.pharmacy.cash + (rRetail.cash - (Number(r.pharmacy.cash) || 0)),
        online: r.clinic.online + r.lab.online + r.pharmacy.online + (rRetail.online - (Number(r.pharmacy.online) || 0)),
        total: (r.clinic.cash + r.clinic.online + (Number(r.clinic.due) || 0)) + (r.lab.cash + r.lab.online + (Number(r.lab.due) || 0)) + (r.pharmacy.cash + r.pharmacy.online + (Number(r.pharmacy.due) || 0)) + (rRetail.total - ((Number(r.pharmacy.cash) || 0) + (Number(r.pharmacy.online) || 0))),
        footFall: r.clinic.footFall + r.lab.footFall + r.pharmacy.footFall + (rRetail.footFall - (Number(r.pharmacy.footFall) || 0)),
      };

      const rDiff = rBC - rGrand.online;
      const rDiffLabel = !rBC ? "—" : Math.abs(rDiff) < 0.5 ? "MATCHED" : rDiff > 0 ? "CREDIT MORE" : "CREDIT LESS";

      const rCashDiff = rCR - rGrand.cash;
      const rCashDiffLabel = !rCR ? "—" : Math.abs(rCashDiff) < 0.5 ? "MATCHED" : rCashDiff > 0 ? "RCVD MORE" : "RCVD LESS";

      const isMonthly = r.year && r.month;
      const dateLabel = rowKey === "__total__" ? `${formatDateToDDMMYYYY(fromDate)} – ${formatDateToDDMMYYYY(toDate)}` : isMonthly ? `${MONTHS[r.month - 1].slice(0, 3)} ${r.year}` : formatDateToDDMMYYYY(r.date);

      return `
    <tr class="data-row">
      <td>${dateLabel}</td>
      <td>${r.clinic.cash}</td><td>${r.clinic.online}</td><td class="total-cell">${r.clinic.total}</td><td class="footfall">${r.clinic.footFall}</td>
      <td>${r.lab.cash}</td><td>${r.lab.online}</td><td class="total-cell">${r.lab.total}</td><td class="footfall">${r.lab.footFall}</td>
      <td>${r.pharmacy.cash}</td><td>${r.pharmacy.online}</td><td class="total-cell">${(r.pharmacy.cash || 0) + (r.pharmacy.online || 0) + (r.pharmacy.due || 0)}</td><td class="footfall">${r.pharmacy.footFall}</td>
      
      <td style="background:#e0f2fe;font-weight:bold;color:#0e7490;">${wCash}</td>
      <td style="background:#e0f2fe;font-weight:bold;color:#0e7490;">${wOnline}</td>
      <td style="background:#e0f2fe;font-weight:900;color:#155e75;">${wTotal}</td>
      <td style="background:#e0f2fe;font-weight:bold;color:#155e75;">${wFoot}</td>
      
      <td>${rRetail.cash}</td><td>${rRetail.online}</td><td class="total-cell">${rRetail.total}</td><td class="footfall">${rRetail.footFall}</td>
      
      <td>${rGrand.cash}</td><td>${rGrand.online}</td><td class="grand-total">${rGrand.total}</td><td class="footfall">${rGrand.footFall}</td>
      
      <td>${rCR || "—"}</td>
      <td>${Math.abs(rCashDiff) >= 0.5 && rCR ? Math.abs(rCashDiff) : (rCR ? 0 : "—")}</td>
      <td>${rCashDiffLabel}</td>

      <td>${rBC || "—"}</td>
      <td>${Math.abs(rDiff) >= 0.5 && rBC ? Math.abs(rDiff) : (rBC ? 0 : "—")}</td>
      <td>${rDiffLabel}</td>
    </tr>`;
    };

    const totalRowHtml = `
    <tr class="data-row" style="background:#fef3c7;">
      <td style="font-weight:bold;">TOTAL</td>
      <td>${data.clinic.cash}</td><td>${data.clinic.online}</td><td class="total-cell">${data.clinic.total}</td><td class="footfall">${data.clinic.footFall}</td>
      <td>${data.lab.cash}</td><td>${data.lab.online}</td><td class="total-cell">${data.lab.total}</td><td class="footfall">${data.lab.footFall}</td>
      <td>${data.pharmacy.cash}</td><td>${data.pharmacy.online}</td><td class="total-cell">${data.pharmacy.total}</td><td class="footfall">${data.pharmacy.footFall}</td>
      
      <td style="background:#e0f2fe;font-weight:bold;color:#0e7490;">${retailPharmacyLive.cash - data.pharmacy.cash}</td>
      <td style="background:#e0f2fe;font-weight:bold;color:#0e7490;">${retailPharmacyLive.online - data.pharmacy.online}</td>
      <td style="background:#e0f2fe;font-weight:900;color:#155e75;">${retailPharmacyLive.total - data.pharmacy.total}</td>
      <td style="background:#e0f2fe;font-weight:bold;color:#155e75;">${retailPharmacyLive.footFall - data.pharmacy.footFall}</td>
      
      <td>${retailPharmacyLive.cash}</td><td>${retailPharmacyLive.online}</td><td class="total-cell">${retailPharmacyLive.total}</td><td class="footfall">${retailPharmacyLive.footFall}</td>
      
      <td>${grandTotalLive.cash}</td><td>${grandTotalLive.online}</td><td class="grand-total">${grandTotalLive.total}</td><td class="footfall">${grandTotalLive.footFall}</td>
      
      <td>${cashReceivedNum || "—"}</td>
      <td>${Math.abs(cashDiff) >= 0.5 && cashReceivedNum ? Math.abs(cashDiff) : (cashReceivedNum ? 0 : "—")}</td>
      <td>${cashDiffLabel}</td>

      <td>${bankCreditNum || "—"}</td>
      <td>${Math.abs(diff) >= 0.5 && bankCreditNum ? Math.abs(diff) : (bankCreditNum ? 0 : "—")}</td>
      <td>${diffLabel}</td>
    </tr>`;
    const bodyRows = (data.rows || []).map(rowCells).join("");
    const htmlContent = `
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
<head><meta charset="UTF-8">
<style>
  table { border-collapse: collapse; font-family: Calibri, Arial, sans-serif; font-size: 10pt; }
  th, td { border: 1px solid #94a3b8; padding: 5px 8px; text-align: center; white-space: nowrap; }
  .grp-clinic { background: #1e40af; color: #fff; font-weight: bold; }
  .grp-lab { background: #6d28d9; color: #fff; font-weight: bold; }
  .grp-pharmacy { background: #047857; color: #fff; font-weight: bold; }
  .grp-wpharmacy { background: #0891b2; color: #fff; font-weight: bold; }
  .grp-retail { background: #d97706; color: #fff; font-weight: bold; }
  .grp-summary { background: #4338ca; color: #fff; font-weight: bold; }
  .grp-cash { background: #047857; color: #fff; font-weight: bold; }
  .grp-bank { background: #be123c; color: #fff; font-weight: bold; }
  .sub-clinic { background: #dbeafe; color: #1e40af; font-weight: bold; }
  .sub-lab { background: #ede9fe; color: #6d28d9; font-weight: bold; }
  .sub-pharmacy { background: #d1fae5; color: #047857; font-weight: bold; }
  .sub-wpharmacy { background: #cffafe; color: #0e7490; font-weight: bold; }
  .sub-retail { background: #fef3c7; color: #b45309; font-weight: bold; }
  .sub-summary { background: #e0e7ff; color: #4338ca; font-weight: bold; }
  .data-row td { background: #f8fafc; font-weight: 600; }
  .total-cell { background: #dbeafe; font-weight: bold; color: #1e40af; }
  .grand-total { background: #e0e7ff; font-weight: 900; color: #312e81; }
  .footfall { background: #eff6ff; font-weight: bold; color: #1e3a8a; }
</style>
</head>
<body>
<table>
<thead>
    <tr>
      <th class="grp-clinic" rowspan="2">Date</th>
      <th class="grp-clinic" colspan="4">Clinic</th>
      <th class="grp-lab" colspan="4">Lab</th>
      <th class="grp-pharmacy" colspan="4">Clinic Pharmacy</th>
      <th class="grp-wpharmacy" colspan="4">W Pharmacy</th>
      <th class="grp-retail" colspan="4">Total Pharmacy</th>
      <th class="grp-summary" colspan="4">Grand Total</th>
      <th class="grp-cash" rowspan="2">Cash Rcvd</th>
      <th class="grp-cash" rowspan="2">Cash D/W</th>
      <th class="grp-cash" rowspan="2">Cash Status</th>
      <th class="grp-bank" rowspan="2">Bank Credit</th>
      <th class="grp-bank" rowspan="2">Credited D/W</th>
      <th class="grp-bank" rowspan="2">Status</th>
    </tr>
    <tr>
      <th class="sub-clinic">Cash</th><th class="sub-clinic">Online</th><th class="sub-clinic">Total</th><th class="sub-clinic">FootFall</th>
      <th class="sub-lab">Cash</th><th class="sub-lab">Online</th><th class="sub-lab">Total</th><th class="sub-lab">FootFall</th>
      <th class="sub-pharmacy">Cash</th><th class="sub-pharmacy">Online</th><th class="sub-pharmacy">Total</th><th class="sub-pharmacy">FootFall</th>
      <th class="sub-wpharmacy">Cash</th><th class="sub-wpharmacy">Online</th><th class="sub-wpharmacy">Total</th><th class="sub-wpharmacy">FootFall</th>
      <th class="sub-retail">Cash</th><th class="sub-retail">Online</th><th class="sub-retail">Total</th><th class="sub-retail">FootFall</th>
      <th class="sub-summary">Cash</th><th class="sub-summary">Online</th><th class="sub-summary">Grand Total</th><th class="sub-summary">FootFall</th>
    </tr>
  </thead>
  <tbody>${bodyRows}${totalRowHtml}</tbody>
</table>
</body>
</html>`;
    const blob = new Blob([`\uFEFF${htmlContent}`], { type: "application/vnd.ms-excel;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `Revenue_Analytics_${fromDate}_to_${toDate}.xls`;
    a.click(); URL.revokeObjectURL(url);
    showToast(`Exported revenue analytics to Excel!`, "success");
  };

  const handleExportTrackerCSV = () => {
    if (!allTargets || allTargets.length === 0) { showToast("No targets to export", "error"); return; }
    const rows = [["Month", "Year", "Category", "Target Amount", "Target Footfall"]];
    allTargets.forEach(t => { rows.push([MONTHS[t.month - 1], t.year, t.categoryLabel || t.category, t.amount, t.footFall]); });
    const csvContent = rows.map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `Target_Tracker_Export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Target Tracker exported successfully!", "success");
  };

  const presetOptions = [
    { v: "today", l: "Today" }, { v: "yesterday", l: "Yesterday" },
    { v: "thisWeek", l: "This Week" }, { v: "last7Days", l: "Last 7 Days" },
    { v: "thisMonth", l: "This Month" }, { v: "lastMonth", l: "Last Month" },
    { v: "thisYear", l: "This Year" }, { v: "all", l: "All" },
  ];

  const compactInputCls = "w-[70px] text-center text-xs font-bold bg-white border border-amber-400 rounded px-1 py-1 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 disabled:bg-slate-100 disabled:text-slate-500";

  const styles = getDynamicStyles(customSegments);

  const allCardCategories = useMemo(() => {
    const defaultCards = [
      { key: "clinic", title: "Clinic", icon: <FaClinicMedical />, accent: "blue", total: data?.clinic?.total || 0, footfall: data?.clinic?.footFall || 0, data: data?.clinic || {}, rangeTarget: rangeTargets.clinic, rangeTargetFF: rangeTargets.clinicFF, isCustom: false },
      { key: "lab", title: "Lab", icon: <FaFlask />, accent: "purple", total: data?.lab?.total || 0, footfall: data?.lab?.footFall || 0, data: data?.lab || {}, rangeTarget: rangeTargets.lab, rangeTargetFF: rangeTargets.labFF, isCustom: false },
      { key: "clinicPharmacy", title: "Clinic Pharmacy", icon: <FaPills />, accent: "emerald", total: data?.pharmacy?.total || 0, footfall: data?.pharmacy?.footFall || 0, data: data?.pharmacy || {}, rangeTarget: rangeTargets.clinicPharmacy, rangeTargetFF: rangeTargets.clinicPharmacyFF, isCustom: false },
      { key: "retailPharmacy", title: "Total Pharmacy", icon: <FaPills />, accent: "amber", total: retailPharmacyLive.total, footfall: retailPharmacyLive.footFall, data: retailPharmacyLive, rangeTarget: rangeTargets.retailPharmacy, rangeTargetFF: rangeTargets.retailPharmacyFF, isCustom: false },
    ];

    const customCards = customSegments.filter(cat => cat.cardNeeded).map((cat, idx) => {
      let totalCash = 0, totalOnline = 0, totalFF = 0;
      if (data?.rows) {
        data.rows.forEach(r => {
          const ri = rowInputs[r.date] || {};
          totalCash += Number(ri[cat.key]?.cash) || 0;
          totalOnline += Number(ri[cat.key]?.online) || 0;
          totalFF += Number(ri[cat.key]?.footFall) || 0;
        });
      }
      return {
        key: cat.key,
        title: cat.label,
        icon: <FiTarget />,
        accent: COLOR_PALETTE[idx % COLOR_PALETTE.length].color,
        total: totalCash + totalOnline,
        footfall: totalFF,
        data: { cash: totalCash, online: totalOnline, due: 0, footFall: totalFF },
        rangeTarget: rangeTargets[cat.key] || 0,
        rangeTargetFF: rangeTargets[`${cat.key}FF`] || 0,
        isCustom: true
      };
    });

    return [...defaultCards, ...customCards];
  }, [data, retailPharmacyLive, rangeTargets, customSegments, rowInputs]);

  const toggleExpand = (rowKey) => { setExpandedMonths(prev => ({ ...prev, [rowKey]: !prev[rowKey] })); };

  const renderTableRow = (r, isSubRow = false) => {
    const rowKey = r.date || "__total__";
    const isTotal = rowKey === "__total__";
    const ri = rowInputs[rowKey] || {};
    
    const hasMonthData = r.monthData && r.monthData.length > 0;
    
    const rCash = hasMonthData ? r.retailPharmacy.cash : (isTotal ? (Number(retailInput.cash) || 0) : (Number(ri.cash) || 0));
    const rOnline = hasMonthData ? r.retailPharmacy.online : (isTotal ? (Number(retailInput.online) || 0) : (Number(ri.online) || 0));
    const rFoot = hasMonthData ? r.retailPharmacy.footFall : (isTotal ? (Number(retailInput.footFall) || 0) : (Number(ri.footFall) || 0));
    const rRetail = { cash: rCash, online: rOnline, total: rCash + rOnline, footFall: rFoot };

    const rBC = isTotal ? (savedBankCredit !== null ? savedBankCredit : (parseFloat(bankCredit) || 0)) : (ri.savedBankCredit != null ? Number(ri.savedBankCredit) : (parseFloat(ri.bankCredit) || 0));
    const rCR = isTotal ? (savedCashReceived !== null ? savedCashReceived : (parseFloat(cashReceived) || 0)) : (ri.savedCashReceived != null ? Number(ri.savedCashReceived) : (parseFloat(ri.cashReceived) || 0));

    const isRetailZero = (rCash === 0 && rOnline === 0 && rFoot === 0);
    const wCash = isRetailZero ? 0 : rCash - (Number(r.pharmacy.cash) || 0);
    const wOnline = isRetailZero ? 0 : rOnline - (Number(r.pharmacy.online) || 0);
    const wTotal = isRetailZero ? 0 : rRetail.total - ((Number(r.pharmacy.cash) || 0) + (Number(r.pharmacy.online) || 0));
    const wFoot = isRetailZero ? 0 : rFoot - (Number(r.pharmacy.footFall) || 0);
    const wDue = 0;

    const clinicDue = Number(r.clinic.due) || 0;
    const labDue = Number(r.lab.due) || 0;
    const pharmacyDue = Number(r.pharmacy.due) || 0;

    let rGrand = {
      cash: r.clinic.cash + r.lab.cash + r.pharmacy.cash + (isRetailZero ? 0 : wCash),
      online: r.clinic.online + r.lab.online + r.pharmacy.online + (isRetailZero ? 0 : wOnline),
      total: (r.clinic.cash + r.clinic.online) + (r.lab.cash + r.lab.online) + (r.pharmacy.cash + r.pharmacy.online) + (isRetailZero ? 0 : wTotal),
      footFall: r.clinic.footFall + r.lab.footFall + r.pharmacy.footFall + (isRetailZero ? 0 : wFoot),
      due: clinicDue + labDue + pharmacyDue + wDue,
    };
    customSegments.forEach(cat => {
      const cCash = hasMonthData ? 0 : (isTotal ? (Number(retailInput[`${cat.key}_cash`]) || 0) : (Number(ri[cat.key]?.cash) || 0));
      const cOnline = hasMonthData ? 0 : (isTotal ? (Number(retailInput[`${cat.key}_online`]) || 0) : (Number(ri[cat.key]?.online) || 0));
      const cFoot = hasMonthData ? 0 : (isTotal ? (Number(retailInput[`${cat.key}_ff`]) || 0) : (Number(ri[cat.key]?.footFall) || 0));

      rGrand.cash += cCash;
      rGrand.online += cOnline;
      rGrand.total += (cCash + cOnline);
      rGrand.footFall += cFoot;
    });

    rGrand.total = rGrand.cash + rGrand.online + rGrand.due;

    const rDiff = rBC - rGrand.online;
    const rDiffAbs = Math.abs(rDiff);
    const rDiffLabel = !rBC ? "—" : rDiffAbs < 0.5 ? "MATCHED" : rDiff > 0 ? "CREDIT MORE" : "CREDIT LESS";
    const rDiffColor = rDiffLabel === "MATCHED" ? "text-emerald-700" : rDiffLabel === "CREDIT MORE" ? "text-blue-700" : rDiffLabel === "CREDIT LESS" ? "text-rose-700" : "text-slate-400";

    const rCashDiff = rCR - rGrand.cash;
    const rCashDiffAbs = Math.abs(rCashDiff);
    const rCashDiffLabel = !rCR ? "—" : rCashDiffAbs < 0.5 ? "MATCHED" : rCashDiff > 0 ? "RCVD MORE" : "RCVD LESS";
    const rCashDiffColor = rCashDiffLabel === "MATCHED" ? "text-emerald-700" : rCashDiffLabel === "RCVD MORE" ? "text-blue-700" : rCashDiffLabel === "RCVD LESS" ? "text-rose-700" : "text-slate-400";

    const isMonthly = r.year && r.month;
    const dateLabel = isTotal ? `${formatDateToDDMMYYYY(fromDate)} – ${formatDateToDDMMYYYY(toDate)}` : isMonthly ? `${MONTHS[r.month - 1].slice(0, 3)} ${r.year}` : formatDateToDDMMYYYY(r.date);
    const isExpanded = expandedMonths[rowKey];

    const isRetailSaved = !isTotal && (hasMonthData || ri.savedRetail === true);
    const isRetailSaving = savingRetailKey === rowKey;

    const savedCash = hasMonthData ? rRetail.cash : (Number(ri.savedRetailCash) || 0);
    const savedOnline = hasMonthData ? rRetail.online : (Number(ri.savedRetailOnline) || 0);
    const savedFoot = hasMonthData ? rRetail.footFall : (Number(ri.savedRetailFootFall) || 0);
    const hasUnsavedRetailChange = rCash !== savedCash || rOnline !== savedOnline || rFoot !== savedFoot;

    /* Get employee breakdown (from API) for cash recon */
    const employeeDenoms = Array.isArray(r.cashDenominations) ? r.cashDenominations : [];
    const existingAdminQtys = ri.adminCashReceivedQtys || null;

    return (
      <tr key={rowKey} className={`hover:bg-slate-50 ${isTotal ? "bg-amber-50/60 border-t-2 border-amber-300" : isSubRow ? "bg-slate-50/50" : ""}`}>
        <td className={`sticky left-0 z-30 px-3 py-3 text-center font-bold text-slate-800 text-[11px] border-r border-slate-200 whitespace-nowrap shadow-[2px_0_4px_-1px_rgba(0,0,0,0.12)] ${isTotal ? "bg-amber-50" : isSubRow ? "bg-slate-100" : "bg-slate-50"}`}>
          <div className="flex items-center justify-center gap-1.5">
            {hasMonthData && !isTotal && (
              <div className="relative group flex items-center justify-center">
                <button onClick={() => toggleExpand(rowKey)} className="text-blue-600 hover:text-blue-800 transition-colors focus:outline-none">
                  {isExpanded ? <FaMinusCircle className="w-3.5 h-3.5" /> : <FaPlusCircle className="w-3.5 h-3.5" />}
                </button>
                <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 hidden group-hover:block bg-slate-800 text-white text-[10px] font-medium px-2 py-1 rounded shadow-lg whitespace-nowrap z-[999] pointer-events-none">
                  {isExpanded ? "Collapse Month" : "Expand Month"}
                </div>
              </div>
            )}
            <span>{dateLabel}</span>
          </div>
        </td>
        <td className="px-2 py-3 text-center font-semibold text-emerald-600 border-r border-slate-100 text-xs">{fmt(r.clinic.cash)}</td>
        <td className="px-2 py-3 text-center font-semibold text-sky-600 border-r border-slate-100 text-xs">{fmt(r.clinic.online)}</td>
<td className="px-2 py-3 text-center font-bold text-rose-600 border-r border-slate-200 bg-rose-50/40 text-xs">
  {clinicDue > 0 ? (
    <button type="button" onClick={() => openClearDueModal(rowKey, "clinic")} className="text-rose-600 hover:text-rose-800 hover:underline font-black" title="Click to Clear Clinic Due">
      {fmt(clinicDue)}
    </button>
  ) : (<span className="text-slate-400">{fmt(clinicDue)}</span>)}
</td>        <td className="px-2 py-3 text-center font-bold text-blue-700 border-r border-slate-100 bg-blue-50/40 text-xs">{fmt((r.clinic.cash || 0) + (r.clinic.online || 0) + (r.clinic.due || 0))}</td>
        <td className="px-2 py-3 text-center font-bold text-blue-800 border-r border-slate-200 bg-blue-50/40 text-xs">{r.clinic.footFall}</td>

        <td className="px-2 py-3 text-center font-semibold text-emerald-600 border-r border-slate-100 text-xs">{fmt(r.lab.cash)}</td>
        <td className="px-2 py-3 text-center font-semibold text-sky-600 border-r border-slate-100 text-xs">{fmt(r.lab.online)}</td>
      <td className="px-2 py-3 text-center font-bold text-rose-600 border-r border-slate-200 bg-rose-50/40 text-xs">
  {labDue > 0 ? (
    <button type="button" onClick={() => openClearDueModal(rowKey, "lab")} className="text-rose-600 hover:text-rose-800 hover:underline font-black" title="Click to Clear Lab Due">
      {fmt(labDue)}
    </button>
  ) : (<span className="text-slate-400">{fmt(labDue)}</span>)}
</td>
        <td className="px-2 py-3 text-center font-bold text-purple-700 border-r border-slate-100 bg-purple-50/40 text-xs">{fmt((r.lab.cash || 0) + (r.lab.online || 0) + (r.lab.due || 0))}</td>
        <td className="px-2 py-3 text-center font-bold text-purple-800 border-r border-slate-200 bg-purple-50/40 text-xs">{r.lab.footFall}</td>

        <td className="px-2 py-3 text-center font-semibold text-emerald-600 border-r border-slate-100 text-xs">{fmt(r.pharmacy.cash)}</td>
        <td className="px-2 py-3 text-center font-semibold text-sky-600 border-r border-slate-100 text-xs">{fmt(r.pharmacy.online)}</td>
        <td className="px-2 py-3 text-center font-bold text-rose-600 border-r border-slate-200 bg-rose-50/40 text-xs">
  {pharmacyDue > 0 ? (
    <button type="button" onClick={() => openClearDueModal(rowKey, "pharmacy")} className="text-rose-600 hover:text-rose-800 hover:underline font-black" title="Click to Clear Pharmacy Due">
      {fmt(pharmacyDue)}
    </button>
  ) : (<span className="text-slate-400">{fmt(pharmacyDue)}</span>)}
</td>
        <td className="px-2 py-3 text-center font-bold text-emerald-700 border-r border-slate-100 bg-emerald-50/40 text-xs">{fmt((r.pharmacy.cash || 0) + (r.pharmacy.online || 0) + (r.pharmacy.due || 0))}</td>
        <td className="px-2 py-3 text-center font-bold text-emerald-800 border-r border-slate-200 bg-emerald-50/40 text-xs">{r.pharmacy.footFall}</td>

        <td className="px-2 py-3 text-center font-semibold text-cyan-600 border-r border-slate-100 text-xs">{fmt(wCash)}</td>
        <td className="px-2 py-3 text-center font-semibold text-cyan-600 border-r border-slate-100 text-xs">{fmt(wOnline)}</td>
        <td className="px-2 py-3 text-center font-bold text-rose-600 border-r border-slate-200 bg-rose-50/40 text-xs">{fmt(wDue)}</td>
        <td className="px-2 py-3 text-center font-bold text-cyan-700 border-r border-slate-100 bg-cyan-50/40 text-xs">{fmt(wTotal)}</td>
        <td className="px-2 py-3 text-center font-bold text-cyan-800 border-r border-slate-200 bg-cyan-50/40 text-xs">{wFoot}</td>

        <td className="px-1 py-2 border-r border-slate-100 bg-amber-50/40 w-[75px]">
          <input type="number" min="0" placeholder="0" disabled={!isTotal && isRetailSaved}
            value={isTotal ? retailInput.cash : (hasMonthData ? rRetail.cash : (ri.cash || ""))}
            onChange={(e) => {
              const v = e.target.value;
              if (isTotal) setRetailInput((p) => ({ ...p, cash: v }));
              else setRowInputs((p) => ({ ...p, [rowKey]: { ...(p[rowKey] || {}), cash: v, savedRetail: false } }));
            }}
            className={compactInputCls} />
        </td>
        <td className="px-1 py-2 border-r border-slate-100 bg-amber-50/40 w-[75px]">
          <input type="number" min="0" placeholder="0" disabled={!isTotal && isRetailSaved}
            value={isTotal ? retailInput.online : (hasMonthData ? rRetail.online : (ri.online || ""))}
            onChange={(e) => {
              const v = e.target.value;
              if (isTotal) setRetailInput((p) => ({ ...p, online: v }));
              else setRowInputs((p) => ({ ...p, [rowKey]: { ...(p[rowKey] || {}), online: v, savedRetail: false } }));
            }}
            className={compactInputCls} />
        </td>

        <td className="px-1 py-2 text-center border-r border-slate-100 bg-amber-50/40 w-[110px]">
          <div className="flex items-center justify-center gap-0.5">
            <span className="font-bold text-amber-700 text-xs">{fmt(rRetail.total)}</span>
            {!isTotal && (
              isRetailSaved ? (
                <button type="button" onClick={() => handleEditRetail(rowKey)} className="w-5 h-5 rounded flex items-center justify-center text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200" title="Edit">
                  <FaEdit className="w-2.5 h-2.5" />
                </button>
              ) : (
                <button type="button" onClick={() => handleSaveRetail(rowKey, rRetail, rGrand.total)} disabled={isRetailSaving || !hasUnsavedRetailChange} className={`w-5 h-5 rounded flex items-center justify-center border ${isRetailSaving || !hasUnsavedRetailChange ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed" : "bg-amber-600 text-white hover:bg-amber-700 border-amber-600 shadow-sm"}`} title="Save">
                  {isRetailSaving ? <FiRefreshCw className="w-2.5 h-2.5 animate-spin" /> : <FaSave className="w-2.5 h-2.5" />}
                </button>
              )
            )}
          </div>
        </td>

        <td className="px-1 py-2 border-r border-slate-200 bg-amber-50/40 w-[75px]">
          <input type="number" min="0" placeholder="0" disabled={!isTotal && isRetailSaved}
            value={isTotal ? retailInput.footFall : (hasMonthData ? rRetail.footFall : (ri.footFall || ""))}
            onChange={(e) => {
              const v = e.target.value;
              if (isTotal) setRetailInput((p) => ({ ...p, footFall: v }));
              else setRowInputs((p) => ({ ...p, [rowKey]: { ...(p[rowKey] || {}), footFall: v, savedRetail: false } }));
            }}
            className={compactInputCls} />
        </td>

        {customSegments.map(cat => {
          const cCash = hasMonthData ? 0 : (isTotal ? (Number(retailInput[`${cat.key}_cash`]) || 0) : (Number(ri[cat.key]?.cash) || 0));
          const cOnline = hasMonthData ? 0 : (isTotal ? (Number(retailInput[`${cat.key}_online`]) || 0) : (Number(ri[cat.key]?.online) || 0));
          const cTotal = cCash + cOnline;

          return (
            <React.Fragment key={cat.key}>
              <td className="px-1 py-2 border-r border-slate-100 bg-white w-[70px]">
                <input type="number" min="0" placeholder="0"
                  value={isTotal ? (retailInput[`${cat.key}_cash`] || "") : (hasMonthData ? "" : (ri[cat.key]?.cash || ""))}
                  onChange={(e) => {
                    const v = e.target.value;
                    if (isTotal) setRetailInput((p) => ({ ...p, [`${cat.key}_cash`]: v }));
                    else setRowInputs((p) => ({ ...p, [rowKey]: { ...(p[rowKey] || {}), [cat.key]: { ...(p[rowKey]?.[cat.key] || {}), cash: v } } }));
                  }}
                  className={compactInputCls} />
              </td>
              <td className="px-1 py-2 border-r border-slate-100 bg-white w-[70px]">
                <input type="number" min="0" placeholder="0"
                  value={isTotal ? (retailInput[`${cat.key}_online`] || "") : (hasMonthData ? "" : (ri[cat.key]?.online || ""))}
                  onChange={(e) => {
                    const v = e.target.value;
                    if (isTotal) setRetailInput((p) => ({ ...p, [`${cat.key}_online`]: v }));
                    else setRowInputs((p) => ({ ...p, [rowKey]: { ...(p[rowKey] || {}), [cat.key]: { ...(p[rowKey]?.[cat.key] || {}), online: v } } }));
                  }}
                  className={compactInputCls} />
              </td>
              <td className="px-2 py-3 text-center font-bold text-slate-700 border-r border-slate-100 bg-white text-xs w-[70px]">
                {fmt(cTotal)}
              </td>
              <td className="px-1 py-2 border-r border-slate-100 bg-white w-[70px]">
                <input type="number" min="0" placeholder="0"
                  value={isTotal ? (retailInput[`${cat.key}_ff`] || "") : (hasMonthData ? "" : (ri[cat.key]?.footFall || ""))}
                  onChange={(e) => {
                    const v = e.target.value;
                    if (isTotal) setRetailInput((p) => ({ ...p, [`${cat.key}_ff`]: v }));
                    else setRowInputs((p) => ({ ...p, [rowKey]: { ...(p[rowKey] || {}), [cat.key]: { ...(p[rowKey]?.[cat.key] || {}), footFall: v } } }));
                  }}
                  className={compactInputCls} />
              </td>
            </React.Fragment>
          );
        })}

        <td className="px-2 py-3 text-center font-bold text-emerald-700 border-r border-slate-100 bg-indigo-50/40 text-xs">{fmt(rGrand.cash)}</td>
        <td className="px-2 py-3 text-center font-bold text-sky-700 border-r border-slate-100 bg-indigo-50/40 text-xs">{fmt(rGrand.online)}</td>
        <td className="px-2 py-3 text-center font-black text-rose-600 border-r border-slate-200 bg-rose-50/40 text-xs">{fmt(rGrand.due)}</td>
        <td className="px-2 py-3 text-center font-black text-indigo-800 border-r border-slate-100 bg-indigo-50/40 text-sm">{fmt(rGrand.total)}</td>
        <td className="px-2 py-3 text-center font-black text-indigo-800 border-r border-slate-200 bg-indigo-50/40 text-xs">{rGrand.footFall}</td>

        {/* ================= CASH RECEIVED CELL (opens Reconciliation Popup) ================= */}
        <td className="px-2 py-2 border-r border-slate-200 bg-emerald-50/40">
          {(() => {
            const isCRSaved = isTotal ? (savedCashReceived !== null && savedCashReceived > 0) : (ri.savedCash && ri.savedCashReceived !== null && ri.savedCashReceived > 0);

            // ✅ Amount stays blurred until admin marks Rcvd (Rcv button)
            const hasRcvdDenoms = (x) => Array.isArray(x?.rcvdCashDenominations) && x.rcvdCashDenominations.length > 0;
            let isAdminRcvd = !!r.adminCashRcvd;
            if (isTotal) {
              const dateRows = (data?.rows || []).filter((x) => x.date && /^\d{4}-\d{2}-\d{2}$/.test(x.date) && hasRcvdDenoms(x));
              if (dateRows.length > 0) isAdminRcvd = dateRows.every((x) => !!x.adminCashRcvd);
            } else if (hasMonthData) {
              const mdRows = r.monthData.filter(hasRcvdDenoms);
              if (mdRows.length > 0) isAdminRcvd = mdRows.every((x) => !!x.adminCashRcvd);
            }
            const blurAmt = rCR > 0 && !isAdminRcvd;

            return (
              <div className="flex flex-col items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => openCashRecon(
                    rowKey,
                    isTotal ? `${formatDateToDDMMYYYY(fromDate)} – ${formatDateToDDMMYYYY(toDate)}` : (isMonthly ? `${MONTHS[r.month - 1].slice(0, 3)} ${r.year}` : formatDateToDDMMYYYY(r.date)),
                    employeeDenoms,
                    r.rcvdCashDenominations || [],
                    rGrand.cash,
                    (!isTotal && !isMonthly) ? {
                      clinicEmp: r.clinicCashDenominations || [],
                      labEmp: r.labCashDenominations || [],
                      clinicRcvd: r.clinicRcvdCashDenominations || [],
                      labRcvd: r.labRcvdCashDenominations || [],
                    } : null
                  )}
                  className={`px-2 py-1 rounded text-xs font-extrabold whitespace-nowrap border transition-colors ${isCRSaved ? "text-emerald-700 bg-white border-emerald-300 hover:bg-emerald-50" : "text-emerald-700 bg-white border-emerald-300 hover:bg-emerald-50"}`}
                  title={blurAmt ? "Not Rcvd yet - open to confirm" : "Click to open Cash Reconciliation"}
                >
                  {rCR > 0 ? (blurAmt ? "₹0" : `₹${fmt(rCR)}`) : "Enter"}
                </button>
                {isCRSaved && (
                  <span className="text-[9px] font-bold text-emerald-600 flex items-center justify-center gap-1">
                    <FaCheckCircle className="w-2 h-2" /> Reconciled
                  </span>
                )}
                {!isCRSaved && employeeDenoms.length > 0 && (
                  <span className="text-[8px] font-bold text-amber-600">Emp: {employeeDenoms.length} denoms</span>
                )}
              </div>
            );
          })()}
        </td>

        <td className={`px-2 py-3 text-center font-black text-sm border-r border-slate-200 bg-emerald-50/40 ${rCashDiffColor}`}>
          {rCashDiffLabel === "—" ? "—" : (rCashDiffAbs < 0.5 ? "0" : fmt(rCashDiffAbs))}
        </td>
        <td className={`px-2 py-3 text-center font-bold text-[10px] uppercase tracking-wider border-r border-slate-200 bg-emerald-50/40 ${rCashDiffColor}`}>
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border ${rCashDiffLabel === "MATCHED" ? "bg-emerald-50 border-emerald-200" : rCashDiffLabel === "RCVD MORE" ? "bg-blue-50 border-blue-200" : rCashDiffLabel === "RCVD LESS" ? "bg-rose-50 border-rose-200" : "bg-slate-50 border-slate-200"}`}>
            {rCashDiffLabel === "MATCHED" && <FaEquals className="w-2.5 h-2.5" />}
            {rCashDiffLabel === "RCVD MORE" && <FaArrowUp className="w-2.5 h-2.5" />}
            {rCashDiffLabel === "RCVD LESS" && <FaArrowDown className="w-2.5 h-2.5" />}
            {rCashDiffLabel}
          </span>
        </td>

        <td className="px-2 py-2 border-r border-slate-200 bg-rose-50/40">
          {(() => {
            const isBCSaved = isTotal ? (savedBankCredit !== null && savedBankCredit > 0) : (ri.saved && ri.savedBankCredit !== null && ri.savedBankCredit > 0);
            const isEditingBC = isTotal ? isEditingTotalBC : !!ri.editingBankCredit;

            if (isBCSaved && !isEditingBC) {
              return (
                <div className="flex flex-col items-center gap-0.5">
                  <div className="flex items-center justify-center gap-1.5">
                    <span className="text-sm font-extrabold text-rose-700 whitespace-nowrap">₹{fmt(isTotal ? savedBankCredit : ri.savedBankCredit)}</span>
                    <button type="button" onClick={() => { if (isTotal) setIsEditingTotalBC(true); else setRowInputs(p => ({ ...p, [rowKey]: { ...p[rowKey], editingBankCredit: true } })); }} className="w-6 h-6 rounded flex items-center justify-center text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200" title="Edit Bank Credit"><FaEdit className="w-2.5 h-2.5" /></button>
                  </div>
                  <span className="text-[9px] font-bold text-emerald-600 flex items-center justify-center gap-1"><FaCheckCircle className="w-2 h-2" /> Saved</span>
                </div>
              );
            }

            const currentInputNum = parseFloat(isTotal ? bankCredit : ri.bankCredit) || 0;
            const savedBCNum = isTotal ? (savedBankCredit || 0) : (ri.savedBankCredit || 0);
            const hasUnsavedChange = currentInputNum !== savedBCNum;

            return (
              <div className="flex items-center gap-1 justify-center">
                <input type="number" min="0" placeholder="0"
                  value={(isTotal ? bankCredit : ri.bankCredit) === "0" || (isTotal ? bankCredit : ri.bankCredit) === 0 ? "" : (isTotal ? bankCredit : ri.bankCredit) || ""}
                  onChange={(e) => {
                    const v = e.target.value;
                    if (isTotal) setBankCredit(v);
                    else setRowInputs((p) => ({ ...p, [rowKey]: { ...(p[rowKey] || {}), bankCredit: v } }));
                  }}
                  className="w-[70px] text-center text-sm font-extrabold text-rose-700 bg-white border border-rose-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500" />

                {isBCSaved && (
                  <button type="button" onClick={() => { if (isTotal) { setIsEditingTotalBC(false); setBankCredit(String(savedBankCredit)); } else { setRowInputs(p => ({ ...p, [rowKey]: { ...p[rowKey], editingBankCredit: false, bankCredit: String(ri.savedBankCredit) } })); } }} className="flex-shrink-0 w-7 h-7 rounded-md flex items-center justify-center text-slate-500 bg-slate-200 hover:bg-slate-300 shadow-sm" title="Cancel"><FiX className="w-3 h-3" /></button>
                )}

                <button type="button"
                  onClick={() => {
                    if (isTotal) handleSaveClick();
                    else { const bcNum = parseFloat(ri.bankCredit) || 0; handleSaveRow(rowKey, bcNum, rGrand.total, rRetail); }
                  }}
                  disabled={!hasUnsavedChange}
                  title="Save"
                  className={`flex-shrink-0 w-7 h-7 rounded-md flex items-center justify-center transition-all shadow-sm ${hasUnsavedChange ? "bg-gradient-to-br from-rose-500 to-rose-600 text-white hover:from-rose-600 hover:to-rose-700 hover:scale-105" : "bg-slate-100 text-slate-400 cursor-not-allowed"}`}>
                  {savingRowKey === rowKey ? <FiRefreshCw className="w-3 h-3 animate-spin" /> : <FaSave className="w-3 h-3" />}
                </button>
              </div>
            );
          })()}
        </td>

        <td className={`px-2 py-3 text-center font-black text-sm border-r border-slate-200 bg-rose-50/40 ${rDiffColor}`}>
          {rDiffLabel === "—" ? "—" : (rDiffAbs < 0.5 ? "0" : fmt(rDiffAbs))}
        </td>
        <td className={`px-2 py-3 text-center font-bold text-[10px] uppercase tracking-wider bg-rose-50/40 ${rDiffColor}`}>
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border ${rDiffLabel === "MATCHED" ? "bg-emerald-50 border-emerald-200" : rDiffLabel === "CREDIT MORE" ? "bg-blue-50 border-blue-200" : rDiffLabel === "CREDIT LESS" ? "bg-rose-50 border-rose-200" : "bg-slate-50 border-slate-200"}`}>
            {rDiffLabel === "MATCHED" && <FaEquals className="w-2.5 h-2.5" />}
            {rDiffLabel === "CREDIT MORE" && <FaArrowUp className="w-2.5 h-2.5" />}
            {rDiffLabel === "CREDIT LESS" && <FaArrowDown className="w-2.5 h-2.5" />}
            {rDiffLabel}
          </span>
        </td>
        <td className="px-2 py-3 text-center border-l border-slate-200 bg-slate-50 whitespace-nowrap">
          {r.savedBy
            ? <div className="leading-tight"><div className="text-[11px] font-bold text-slate-700">{r.savedBy}</div>{r.savedAt && <div className="text-[9px] font-medium text-slate-400 mt-0.5">{fmtSavedAt(r.savedAt)}</div>}</div>
            : <span className="text-[11px] text-slate-400">—</span>}
        </td>
        <td className="px-2 py-3 text-center border-l border-slate-200 bg-slate-50 whitespace-nowrap">
          {r.reconciledBy
            ? <div className="leading-tight"><div className="text-[11px] font-bold text-slate-700">{r.reconciledBy}</div>{r.reconciledAt && <div className="text-[9px] font-medium text-slate-400 mt-0.5">{fmtSavedAt(r.reconciledAt)}</div>}</div>
            : <span className="text-[11px] text-slate-400">—</span>}
        </td>
      </tr>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 p-2 sm:p-3 lg:p-4">
      {toast && (
        <div className={`fixed top-5 right-5 z-[99999] flex items-center gap-3 px-4 py-2.5 rounded-lg shadow-lg text-white ${toast.type === "error" ? "bg-red-600" : "bg-emerald-600"}`}>
          {toast.type === "error" ? <FiXCircle className="w-4 h-4" /> : <FiCheckCircle className="w-4 h-4" />}
          <span className="font-medium text-xs">{toast.message}</span>
        </div>
      )}

      <AddTargetModal isOpen={!!showAddTargetModal}
        onClose={() => { setShowAddTargetModal(false); setEditTargetData(null); }}
        onSave={(payload) => { if (payload.mode === "edit") handleUpdateTargets(payload); else if (payload.mode === "fy") handleSaveFYTargets(payload); }}
        saving={savingTarget} editTarget={editTargetData} allTargets={allTargets} />

      <CashDenominationSummaryPopup
        isOpen={showCashSummary}
        onClose={() => setShowCashSummary(false)}
        rows={data?.rows || []}
        rangeLabel={`${formatDateToDDMMYYYY(fromDate)} – ${formatDateToDDMMYYYY(toDate)}`}
        onSaveRow={handleDenomRowSave}
        savingKey={denomSavingKey}
      />

      {/* Cash Reconciliation Popup */}
      {/* (cashReconBankRow: is row ka saved bank record -> Rcvd state) */}
      <CashReconciliationPopup
        isOpen={cashReconOpen}
        onClose={() => { if (!cashReconSaving) { setCashReconOpen(false); setCashReconRowKey(null); } }}
        onSave={handleCashReconSave}
        saving={cashReconSaving}
        rowLabel={cashReconRowLabel}
        employeeBreakdown={cashReconEmployeeBreakdown}
        initialReceived={cashReconAdminInitial}
        cashTotal={cashReconCashTotal}
        catData={cashReconCatData}
        rcvdFlag={!!cashReconBankRow?.adminCashRcvd}
        rcvdAt={cashReconBankRow?.adminCashRcvdAt || null}
        rcvdBy={cashReconBankRow?.adminCashRcvdBy || ""}
      />

      {showSaveConfirm && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[999999] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl border border-purple-200 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-5 py-4 text-white flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0"><FaSave className="w-5 h-5" /></div>
              <div><h3 className="font-bold text-sm m-0">Save Bank Credit</h3><p className="text-[10px] text-white/80 m-0 mt-0.5">Confirm before saving</p></div>
            </div>
            <div className="p-5 space-y-3">
              <div className="bg-purple-50 rounded-lg border border-purple-200 p-3">
                <div className="flex items-center justify-between text-xs"><span className="text-slate-600 font-medium">Bank Credit:</span><span className="font-extrabold text-purple-700 text-base">{fmtAmt(parseFloat(bankCredit) || 0)}</span></div>
                <div className="flex items-center justify-between text-xs mt-2 pt-2 border-t border-purple-200"><span className="text-slate-600 font-medium">Online Total:</span><span className="font-bold text-slate-700">{fmtAmt(grandTotalLive?.online || 0)}</span></div>
              </div>
              <p className="text-sm text-slate-700 text-center font-medium m-0">Do you want to save this bank credit?</p>
            </div>
            <div className="flex items-center justify-end gap-2 px-5 py-3 bg-slate-50 border-t border-slate-200">
              <button onClick={() => setShowSaveConfirm(false)} disabled={savingBankCredit} type="button" className="px-4 py-2 text-xs font-bold text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 disabled:opacity-50">Cancel</button>
              <button onClick={handleConfirmSave} disabled={savingBankCredit} type="button" className="px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 rounded-lg shadow-md flex items-center gap-1.5 disabled:opacity-50">
                {savingBankCredit ? <FiRefreshCw className="w-3 h-3 animate-spin" /> : <FaSave className="w-3 h-3" />}
                {savingBankCredit ? "Saving..." : "Yes, Save"}
              </button>
            </div>
          </div>
        </div>
      )}

{showClearDueModal && (
  <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[999999] flex items-center justify-center p-4">
    <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border relative max-h-[90vh] overflow-hidden flex flex-col">
      <div className="flex items-center justify-between px-5 py-4 border-b">
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-xl text-white flex items-center justify-center ${clearDueCategory === "lab" ? "bg-purple-500" : clearDueCategory === "pharmacy" ? "bg-green-500" : "bg-blue-500"}`}>
            <FaMoneyBillWave className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 text-sm">Clear {clearDueCategory.charAt(0).toUpperCase() + clearDueCategory.slice(1)} Due</h3>
            <p className="text-[10px] text-gray-500">{clearDueItemsList.length} due item(s) · {clearDueRowKey}</p>
          </div>
        </div>
        <button onClick={() => { setShowClearDueModal(false); setClearDueTransactionId(""); setClearDuePaidDate(""); setClearDueRowKey(null); setClearDueItemsList([]); setClearDueBookings([]); }} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100"><FiX className="w-4 h-4" /></button>
      </div>

      {clearDueLoading ? (
        <div className="p-8 flex items-center justify-center gap-2 text-slate-500"><FiRefreshCw className="w-4 h-4 animate-spin" /><span className="text-xs font-medium">Loading due items...</span></div>
      ) : (
        <>
          <div className="px-5 pt-4">
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex justify-between items-center">
              <span className="text-xs font-bold text-red-800">Total Due Amount:</span>
              <span className="text-lg font-extrabold text-red-600">₹{Math.round(clearDueItemsList.reduce((s, x) => s + (Number(x.dueAmount) || 0), 0))}</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-3">
            {clearDueItemsList.length === 0 ? (
              <div className="text-center py-8 text-gray-400 text-xs italic">No due items found for this selection.</div>
            ) : (
              <div className="space-y-2">
                {clearDueItemsList.map((it, i) => (
                  <div key={`${it.bookingId}-${i}`} className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-gray-200 bg-gray-50 text-xs">
                    <div className="flex-1 min-w-0"><div className="font-bold text-slate-800 truncate">{it.name}</div><div className="text-[10px] text-gray-500 truncate">{it.patientName} · {it.patientPhone}</div></div>
                    <div className="text-right flex-shrink-0"><div className="font-black text-red-600">₹{Math.round(it.dueAmount)}</div><div className="text-[9px] text-gray-400">of ₹{Math.round(it.price)}</div></div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="px-5 py-3 space-y-3 border-t bg-gray-50/50">
            <div>
              <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Payment Type</label>
              <select value={clearDuePaymentType} onChange={(e) => setClearDuePaymentType(e.target.value)} className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2.5 text-sm font-semibold text-gray-800 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none">
                <option value="Cash">Cash</option><option value="Online">Online</option><option value="Card">Card</option><option value="UPI">UPI</option>
              </select>
            </div>
            {(clearDuePaymentType === "Online" || clearDuePaymentType === "Card" || clearDuePaymentType === "UPI") && (
              <div>
                <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Transaction ID</label>
                <input type="text" value={clearDueTransactionId} onChange={(e) => setClearDueTransactionId(e.target.value)} placeholder="Enter Transaction ID" className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2.5 text-sm font-semibold text-gray-800 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none" />
              </div>
            )}
            <div>
              <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Paid Date</label>
              <input type="date" value={clearDuePaidDate} onChange={(e) => setClearDuePaidDate(e.target.value)} className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2.5 text-sm font-semibold text-gray-800 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none" />
            </div>
          </div>

          <div className="flex justify-end gap-3 px-5 py-3 border-t bg-gray-50/50">
            <button onClick={() => { setShowClearDueModal(false); setClearDueTransactionId(""); setClearDuePaidDate(""); setClearDueRowKey(null); setClearDueItemsList([]); setClearDueBookings([]); }} disabled={clearDueSaving} className="px-4 py-2 rounded-lg text-xs font-bold bg-gray-200 hover:bg-gray-300 text-gray-700 disabled:opacity-50">Cancel</button>
            <button onClick={handleConfirmClearDue} disabled={clearDueSaving || clearDueItemsList.length === 0} className="px-5 py-2 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm flex items-center gap-1.5 disabled:opacity-50">
              {clearDueSaving ? <FiRefreshCw className="w-3.5 h-3.5 animate-spin" /> : <FaCheckCircle className="w-3.5 h-3.5" />}
              {clearDueSaving ? "Clearing..." : "Confirm & Clear"}
            </button>
          </div>
        </>
      )}
    </div>
  </div>
)}

      {showSaveCashConfirm && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[999999] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl border border-emerald-200 overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-4 text-white flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0"><FaMoneyBillWave className="w-5 h-5" /></div>
              <div><h3 className="font-bold text-sm m-0">Save Cash Received</h3><p className="text-[10px] text-white/80 m-0 mt-0.5">Confirm before saving</p></div>
            </div>
            <div className="p-5 space-y-3">
              <div className="bg-emerald-50 rounded-lg border border-emerald-200 p-3">
                <div className="flex items-center justify-between text-xs"><span className="text-slate-600 font-medium">Cash Received:</span><span className="font-extrabold text-emerald-700 text-base">{fmtAmt(parseFloat(cashReceived) || 0)}</span></div>
                <div className="flex items-center justify-between text-xs mt-2 pt-2 border-t border-emerald-200"><span className="text-slate-600 font-medium">Cash Total:</span><span className="font-bold text-slate-700">{fmtAmt(grandTotalLive?.cash || 0)}</span></div>
              </div>
              <p className="text-sm text-slate-700 text-center font-medium m-0">Do you want to save this cash received?</p>
            </div>
            <div className="flex items-center justify-end gap-2 px-5 py-3 bg-slate-50 border-t border-slate-200">
              <button onClick={() => setShowSaveCashConfirm(false)} disabled={savingCashReceived} type="button" className="px-4 py-2 text-xs font-bold text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 disabled:opacity-50">Cancel</button>
              <button onClick={handleConfirmSaveCash} disabled={savingCashReceived} type="button" className="px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 rounded-lg shadow-md flex items-center gap-1.5 disabled:opacity-50">
                {savingCashReceived ? <FiRefreshCw className="w-3 h-3 animate-spin" /> : <FaSave className="w-3 h-3" />}
                {savingCashReceived ? "Saving..." : "Yes, Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="w-full">
        <div className="hidden lg:flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 flex-shrink-0">
            <h1 className="emp-dash__greeting text-lg sm:text-xl font-bold whitespace-nowrap">Revenue <span>Analytics</span></h1>
            <span className="text-[11px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-full uppercase tracking-wider">
              {activePreset === "all" ? "All Time Data" : (fromDate && toDate ? `${formatDateToDDMMYYYY(fromDate)} – ${formatDateToDDMMYYYY(toDate)}` : "—")}
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-end">
            <div className="flex items-center gap-0.5 bg-gray-100 p-1 rounded-lg border border-gray-200">
              {presetOptions.map((p) => (
                <button key={p.v} onClick={() => setPreset(p.v)} type="button"
                  className={`px-2.5 py-1.5 text-[11px] font-bold rounded-md transition-all whitespace-nowrap ${activePreset === p.v ? "bg-blue-600 text-white shadow-sm" : "text-gray-600 hover:bg-white hover:text-gray-900"}`}>
                  {p.l}
                </button>
              ))}
            </div>
            <div className="relative ra-month-trigger">
              <button onClick={handleMonthPickerClick} type="button" className="flex items-center gap-2 h-8 px-3 text-[11px] font-bold text-white bg-blue-600 border border-blue-600 rounded-md hover:bg-blue-700 whitespace-nowrap shadow-sm">
                <span>{MONTHS[selectedMonth - 1]}, {selectedYear}</span><FaCalendarAlt className="w-3 h-3" />
              </button>
              <div className="ra-month-picker">
                <MonthYearPickerPopup isOpen={showMonthPicker} position={monthPickerPos} month={selectedMonth} year={selectedYear} onMonthSelect={handleMonthSelect} onClose={() => setShowMonthPicker(false)} />
              </div>
            </div>

                        {/* ✅ NEW: Custom From–To Date Range (Desktop) */}
            <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-md px-2 py-0.5">
              <label className="text-[9px] font-bold text-slate-500 uppercase">From</label>
              <input
                type="date"
                value={fromDate}
                max={toDate}
                onChange={(e) => { setFromDate(e.target.value); setActivePreset(""); }}
                className="h-7 text-[11px] font-bold text-slate-700 bg-transparent border-0 focus:outline-none"
              />
              <span className="text-slate-400 text-[10px]">→</span>
              <label className="text-[9px] font-bold text-slate-500 uppercase">To</label>
              <input
                type="date"
                value={toDate}
                min={fromDate}
                onChange={(e) => { setToDate(e.target.value); setActivePreset(""); }}
                className="h-7 text-[11px] font-bold text-slate-700 bg-transparent border-0 focus:outline-none"
              />
            </div>
            {hasAnalyticsFilters && (
              <button type="button" onClick={handleClearAnalyticsFilters} className="flex items-center gap-1 h-8 px-2.5 text-[11px] font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-md hover:bg-rose-100 whitespace-nowrap">
                <FiX className="w-3 h-3" /> Clear
              </button>
            )}
            <button type="button" onClick={() => { setEditTargetData(null); setShowAddTargetModal(true); }} className="flex items-center gap-1.5 h-8 px-3 text-[11px] font-bold text-white bg-purple-600 rounded-md hover:bg-purple-700 whitespace-nowrap shadow-sm">
              <FiTarget className="w-3 h-3" /> Seg & Target
            </button>
            <button type="button" onClick={() => setShowGraph((p) => !p)}
              className={`flex items-center gap-1.5 h-8 px-3 text-[11px] font-bold rounded-md whitespace-nowrap shadow-sm transition-colors ${showGraph ? "text-white bg-indigo-600 hover:bg-indigo-700" : "text-indigo-700 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100"}`}>
              <FiPieChart className="w-3 h-3" /> {showGraph ? "Hide Graph" : "Show Graph"}
            </button>
            <div className="relative" ref={exportDropdownRef}>
              <button onClick={() => setShowExportDropdown(!showExportDropdown)} disabled={!data} type="button" className="flex items-center gap-1.5 h-8 px-2.5 text-[11px] font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap">
                <FiDownload className="w-3 h-3" /> Export <FiChevronDown className="w-3 h-3" />
              </button>
              {showExportDropdown && (
                <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-xl border border-slate-200 py-1 z-[999]">
                  <button onClick={() => { handleExportCSV(); setShowExportDropdown(false); }} className="w-full text-left px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700 flex items-center gap-2"><FiDownload className="w-3.5 h-3.5" /> Export Revenue</button>
                  <button onClick={() => { handleExportTrackerCSV(); setShowExportDropdown(false); }} className="w-full text-left px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-purple-50 hover:text-purple-700 flex items-center gap-2"><FiDownload className="w-3.5 h-3.5" /> Export Targets</button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:hidden flex items-center justify-between gap-2 flex-wrap mb-3 bg-white border border-slate-200 rounded-lg px-3 py-2.5">
          <h1 className="text-base font-bold whitespace-nowrap">Revenue <span className="text-indigo-600">Analytics</span></h1>
          <div className="flex items-center gap-1">
            {hasAnalyticsFilters && (<button type="button" onClick={handleClearAnalyticsFilters} className="p-1.5 text-rose-700 bg-rose-50 border border-rose-200 rounded-md"><FiX className="w-3 h-3" /></button>)}
            <button type="button" onClick={() => { setEditTargetData(null); setShowAddTargetModal(true); }} className="p-1.5 text-purple-700 bg-purple-50 border border-purple-200 rounded-md"><FiTarget className="w-3 h-3" /></button>
            <button type="button" onClick={() => setShowGraph((p) => !p)} className={`p-1.5 rounded-md border ${showGraph ? "text-white bg-indigo-600 border-indigo-600" : "text-indigo-700 bg-indigo-50 border-indigo-200"}`}><FiPieChart className="w-3 h-3" /></button>
                      <div className="relative" ref={exportDropdownMobileRef}>
              <button onClick={() => setShowExportDropdown(!showExportDropdown)} disabled={!data} className="p-1.5 text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md disabled:opacity-50"><FiDownload className="w-3 h-3" /></button>
              {showExportDropdown && (
                <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-lg shadow-xl border border-slate-200 py-1 z-[999]">
                  <button onClick={() => { handleExportCSV(); setShowExportDropdown(false); }} className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-blue-50">Export Revenue</button>
                  <button onClick={() => { handleExportTrackerCSV(); setShowExportDropdown(false); }} className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-purple-50">Export Targets</button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:hidden mb-3 flex items-center gap-1 overflow-x-auto pb-1">
          {presetOptions.map((p) => (
            <button key={p.v} onClick={() => setPreset(p.v)} className={`px-3 py-1.5 text-[11px] font-bold rounded-md border transition-all whitespace-nowrap flex-shrink-0 ${activePreset === p.v ? "bg-blue-600 text-white border-blue-600" : "bg-white text-blue-600 border-blue-200"}`}>
              {p.l}
            </button>
          ))}
        </div>

                {/* ✅ NEW: Custom From–To Date Range (Mobile) */}
        <div className="lg:hidden mb-3 flex items-center gap-2 bg-white border border-slate-200 rounded-md px-2 py-1.5">
          <label className="text-[10px] font-bold text-slate-500 uppercase">From</label>
          <input
            type="date"
            value={fromDate}
            max={toDate}
            onChange={(e) => { setFromDate(e.target.value); setActivePreset(""); }}
            className="flex-1 h-8 text-[11px] font-bold text-slate-700 bg-transparent border-0 focus:outline-none"
          />
          <span className="text-slate-400">→</span>
          <label className="text-[10px] font-bold text-slate-500 uppercase">To</label>
          <input
            type="date"
            value={toDate}
            min={fromDate}
            onChange={(e) => { setToDate(e.target.value); setActivePreset(""); }}
            className="flex-1 h-8 text-[11px] font-bold text-slate-700 bg-transparent border-0 focus:outline-none"
          />
        </div>

        {error && (
          <div className="flex items-center gap-2 px-3 py-2 mb-3 bg-red-50 border border-red-200 rounded-md text-red-700 text-xs font-medium">
            <FiAlertCircle className="w-4 h-4 flex-shrink-0" /><span>{error}</span>
            <button onClick={fetchAnalytics} type="button" className="ml-auto px-2.5 py-1 text-[10px] font-bold text-red-700 bg-red-100 border border-red-200 rounded hover:bg-red-200">Retry</button>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center py-16 text-slate-500 bg-white rounded-lg border border-slate-200 mt-3 mb-3">
            <FiRefreshCw className="w-6 h-6 text-blue-500 animate-spin mb-2" />
            <p className="text-xs m-0 font-medium">Loading TIMELYHEALTH revenue analytics...</p>
          </div>
        )}

        {!loading && data && grandTotalLive && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-2.5 mb-3">
              {allCardCategories.map((card) => (
                <CategoryCard key={card.key} title={card.title} icon={card.icon} footfall={card.footfall} total={card.total} data={card.data} accent={card.accent}
                  rangeTarget={card.rangeTarget} rangeTargetFF={card.rangeTargetFF} hasTarget={hasRangeTarget && card.rangeTarget > 0} rangeLabel={rangeLabel} isCustom={card.isCustom} />
              ))}
              <GrandTotalCard total={grandTotalLive.total} cash={grandTotalLive.cash} online={grandTotalLive.online} due={grandTotalLive.due} footFall={grandTotalLive.footFall}
                rangeTarget={rangeTargets.total} rangeTargetFF={rangeTargets.totalFF} hasTarget={hasRangeTarget && rangeTargets.total > 0} rangeLabel={rangeLabel} />
            </div>

            {showGraph && (
              <GraphRepresentation cards={allCardCategories}
                grandTotal={{ total: grandTotalLive.total, cash: grandTotalLive.cash, online: grandTotalLive.online, due: grandTotalLive.due, footFall: grandTotalLive.footFall, rangeTarget: rangeTargets.total, rangeTargetFF: rangeTargets.totalFF }}
                hasRangeTarget={hasRangeTarget && rangeTargets.total > 0} rangeLabel={rangeLabel} />
            )}

            <div className="bg-white rounded-lg border border-slate-200 shadow-sm">
              <div className="overflow-auto" style={{ maxHeight: `calc(100vh - ${NAVBAR_HEIGHT}px)` }}>
                <table className="w-full text-xs" style={{ minWidth: `${1650 + customSegments.length * 260}px` }}>
                  <thead>
                    <tr>
                      <th className="sticky top-0 left-0 z-50 h-[34px] px-2 py-0 text-center font-bold text-white uppercase tracking-wider text-[10px] border-r border-b border-blue-700 bg-blue-800 bg-clip-padding shadow-[2px_0_4px_-1px_rgba(0,0,0,0.25)]" rowSpan={2}>Date</th>
                      <th className="sticky top-0 z-40 h-[34px] px-2 py-0 text-center font-bold text-white uppercase tracking-wider text-[10px] border-r border-b border-blue-700 bg-blue-800 bg-clip-padding" colSpan={5}>Clinic</th>
                      <th className="sticky top-0 z-40 h-[34px] px-2 py-0 text-center font-bold text-white uppercase tracking-wider text-[10px] border-r border-b border-purple-700 bg-purple-700 bg-clip-padding" colSpan={5}>Lab</th>
                      <th className="sticky top-0 z-40 h-[34px] px-2 py-0 text-center font-bold text-white uppercase tracking-wider text-[10px] border-r border-b border-emerald-700 bg-emerald-700 bg-clip-padding" colSpan={5}>Clinic Pharmacy</th>
                      <th className="sticky top-0 z-40 h-[34px] px-2 py-0 text-center font-bold text-white uppercase tracking-wider text-[10px] border-r border-b border-cyan-700 bg-cyan-700 bg-clip-padding" colSpan={5}>
                        <div className="flex items-center justify-center gap-1.5"><FaWalking className="w-3 h-3" /> W Pharmacy</div>
                      </th>
                      <th className="sticky top-0 z-40 h-[34px] px-2 py-0 text-center font-bold text-white uppercase tracking-wider text-[10px] border-r border-b border-amber-700 bg-amber-600 bg-clip-padding" colSpan={4}>Total Pharmacy</th>

                      {customSegments.map(cat => (
                        <React.Fragment key={cat.key}>
                          <th className={`sticky top-0 z-40 h-[34px] px-2 py-0 text-center font-bold text-white uppercase tracking-wider text-[10px] border-r border-b bg-clip-padding ${styles.header[cat.key]}`} colSpan={4}>{cat.label}</th>
                        </React.Fragment>
                      ))}

                      <th className="sticky top-0 z-40 h-[34px] px-2 py-0 text-center font-bold text-white uppercase tracking-wider text-[10px] border-r border-b border-indigo-700 bg-indigo-700 bg-clip-padding" colSpan={5}>Grand Total</th>
                      
                      <th className="sticky top-0 z-40 h-[34px] px-2 py-0 text-center font-bold text-white uppercase tracking-wider text-[10px] border-r border-b border-teal-700 bg-teal-700 bg-clip-padding" rowSpan={2}>Cash Rcvd</th>
                      <th className="sticky top-0 z-40 h-[34px] px-2 py-0 text-center font-bold text-white uppercase tracking-wider text-[10px] border-r border-b border-teal-700 bg-teal-700 bg-clip-padding" rowSpan={2}>Cash D/W</th>
                      <th className="sticky top-0 z-40 h-[34px] px-2 py-0 text-center font-bold text-white uppercase tracking-wider text-[10px] border-r border-b border-teal-700 bg-teal-700 bg-clip-padding" rowSpan={2}>Cash Status</th>

                      <th className="sticky top-0 z-40 h-[34px] px-2 py-0 text-center font-bold text-white uppercase tracking-wider text-[10px] border-r border-b border-rose-700 bg-rose-700 bg-clip-padding" rowSpan={2}>Bank Credit</th>
                      <th className="sticky top-0 z-40 h-[34px] px-2 py-0 text-center font-bold text-white uppercase tracking-wider text-[10px] border-r border-b border-rose-700 bg-rose-700 bg-clip-padding" rowSpan={2}>Credited D/W</th>
                      <th className="sticky top-0 z-40 h-[34px] px-2 py-0 text-center font-bold text-white uppercase tracking-wider text-[10px] border-b bg-rose-700 bg-clip-padding" rowSpan={2}>Status</th>
                      <th className="sticky top-0 z-40 h-[34px] px-2 py-0 text-center font-bold text-white uppercase tracking-wider text-[10px] border-b border-l border-slate-900 bg-slate-700 bg-clip-padding whitespace-nowrap" rowSpan={2}>Employee Submitted By</th>
                      <th className="sticky top-0 z-40 h-[34px] px-2 py-0 text-center font-bold text-white uppercase tracking-wider text-[10px] border-b border-l border-slate-900 bg-slate-700 bg-clip-padding whitespace-nowrap" rowSpan={2}>Reconciled By</th>
                    </tr>
                    <tr>
                      <th className="sticky top-[34px] z-40 px-2 py-1.5 text-center font-bold text-blue-700 uppercase tracking-wider text-[9px] border-r border-b border-blue-200 bg-blue-50 bg-clip-padding">Cash</th>
                      <th className="sticky top-[34px] z-40 px-2 py-1.5 text-center font-bold text-blue-700 uppercase tracking-wider text-[9px] border-r border-b border-blue-200 bg-blue-50 bg-clip-padding">Online</th>
                      <th className="sticky top-[34px] z-40 px-2 py-1.5 text-center font-bold text-rose-600 uppercase tracking-wider text-[9px] border-r border-b border-rose-200 bg-rose-50 bg-clip-padding">Due</th>
                      <th className="sticky top-[34px] z-40 px-2 py-1.5 text-center font-bold text-blue-700 uppercase tracking-wider text-[9px] border-r border-b border-blue-200 bg-blue-50 bg-clip-padding">Total</th>
                      <th className="sticky top-[34px] z-40 px-2 py-1.5 text-center font-bold text-blue-700 uppercase tracking-wider text-[9px] border-r border-b border-blue-200 bg-blue-50 bg-clip-padding">FootFall</th>

                      <th className="sticky top-[34px] z-40 px-2 py-1.5 text-center font-bold text-purple-700 uppercase tracking-wider text-[9px] border-r border-b border-purple-200 bg-purple-50 bg-clip-padding">Cash</th>
                      <th className="sticky top-[34px] z-40 px-2 py-1.5 text-center font-bold text-purple-700 uppercase tracking-wider text-[9px] border-r border-b border-purple-200 bg-purple-50 bg-clip-padding">Online</th>
                      <th className="sticky top-[34px] z-40 px-2 py-1.5 text-center font-bold text-rose-600 uppercase tracking-wider text-[9px] border-r border-b border-rose-200 bg-rose-50 bg-clip-padding">Due</th>
                      <th className="sticky top-[34px] z-40 px-2 py-1.5 text-center font-bold text-purple-700 uppercase tracking-wider text-[9px] border-r border-b border-purple-200 bg-purple-50 bg-clip-padding">Total</th>
                      <th className="sticky top-[34px] z-40 px-2 py-1.5 text-center font-bold text-purple-700 uppercase tracking-wider text-[9px] border-r border-b border-purple-200 bg-purple-50 bg-clip-padding">FootFall</th>

                      <th className="sticky top-[34px] z-40 px-2 py-1.5 text-center font-bold text-emerald-700 uppercase tracking-wider text-[9px] border-r border-b border-emerald-200 bg-emerald-50 bg-clip-padding">Cash</th>
                      <th className="sticky top-[34px] z-40 px-2 py-1.5 text-center font-bold text-emerald-700 uppercase tracking-wider text-[9px] border-r border-b border-emerald-200 bg-emerald-50 bg-clip-padding">Online</th>
                      <th className="sticky top-[34px] z-40 px-2 py-1.5 text-center font-bold text-rose-600 uppercase tracking-wider text-[9px] border-r border-b border-rose-200 bg-rose-50 bg-clip-padding">Due</th>
                      <th className="sticky top-[34px] z-40 px-2 py-1.5 text-center font-bold text-emerald-700 uppercase tracking-wider text-[9px] border-r border-b border-emerald-200 bg-emerald-50 bg-clip-padding">Total</th>
                      <th className="sticky top-[34px] z-40 px-2 py-1.5 text-center font-bold text-emerald-700 uppercase tracking-wider text-[9px] border-r border-b border-emerald-200 bg-emerald-50 bg-clip-padding">FootFall</th>

                      <th className="sticky top-[34px] z-40 px-2 py-1.5 text-center font-bold text-cyan-700 uppercase tracking-wider text-[9px] border-r border-b border-cyan-200 bg-cyan-50 bg-clip-padding">Cash</th>
                      <th className="sticky top-[34px] z-40 px-2 py-1.5 text-center font-bold text-cyan-700 uppercase tracking-wider text-[9px] border-r border-b border-cyan-200 bg-cyan-50 bg-clip-padding">Online</th>
                      <th className="sticky top-[34px] z-40 px-2 py-1.5 text-center font-bold text-rose-600 uppercase tracking-wider text-[9px] border-r border-b border-rose-200 bg-rose-50 bg-clip-padding">Due</th>
                      <th className="sticky top-[34px] z-40 px-2 py-1.5 text-center font-bold text-cyan-700 uppercase tracking-wider text-[9px] border-r border-b border-cyan-200 bg-cyan-50 bg-clip-padding">Total</th>
                      <th className="sticky top-[34px] z-40 px-2 py-1.5 text-center font-bold text-cyan-700 uppercase tracking-wider text-[9px] border-r border-b border-cyan-200 bg-cyan-50 bg-clip-padding">FootFall</th>

                      <th className="sticky top-[34px] z-40 px-1 py-1.5 text-center font-bold text-amber-700 uppercase tracking-wider text-[9px] border-r border-b border-amber-200 bg-amber-50 bg-clip-padding w-[75px]">Cash</th>
                      <th className="sticky top-[34px] z-40 px-1 py-1.5 text-center font-bold text-amber-700 uppercase tracking-wider text-[9px] border-r border-b border-amber-200 bg-amber-50 bg-clip-padding w-[75px]">Online</th>
                      <th className="sticky top-[34px] z-40 px-1 py-1.5 text-center font-bold text-amber-700 uppercase tracking-wider text-[9px] border-r border-b border-amber-200 bg-amber-50 bg-clip-padding w-[110px]">Total</th>
                      <th className="sticky top-[34px] z-40 px-1 py-1.5 text-center font-bold text-amber-700 uppercase tracking-wider text-[9px] border-r border-b border-amber-200 bg-amber-50 bg-clip-padding w-[75px]">FootFall</th>

                      {customSegments.map(cat => (
                        <React.Fragment key={cat.key}>
                          <th className={`sticky top-[34px] z-40 px-1 py-1.5 text-center font-bold uppercase tracking-wider text-[9px] border-r border-b bg-clip-padding ${styles.sub[cat.key]} w-[70px]`}>Cash</th>
                          <th className={`sticky top-[34px] z-40 px-1 py-1.5 text-center font-bold uppercase tracking-wider text-[9px] border-r border-b bg-clip-padding ${styles.sub[cat.key]} w-[70px]`}>Online</th>
                          <th className={`sticky top-[34px] z-40 px-1 py-1.5 text-center font-bold uppercase tracking-wider text-[9px] border-r border-b bg-clip-padding ${styles.sub[cat.key]} w-[70px]`}>Total</th>
                          <th className={`sticky top-[34px] z-40 px-1 py-1.5 text-center font-bold uppercase tracking-wider text-[9px] border-r border-b bg-clip-padding ${styles.sub[cat.key]} w-[70px]`}>FootFall</th>
                        </React.Fragment>
                      ))}

                      <th className="sticky top-[34px] z-40 px-2 py-1.5 text-center font-bold text-indigo-700 uppercase tracking-wider text-[9px] border-r border-b border-indigo-200 bg-indigo-50 bg-clip-padding">Cash</th>
                      <th className="sticky top-[34px] z-40 px-2 py-1.5 text-center font-bold text-indigo-700 uppercase tracking-wider text-[9px] border-r border-b border-indigo-200 bg-indigo-50 bg-clip-padding">Online</th>
                      <th className="sticky top-[34px] z-40 px-2 py-1.5 text-center font-bold text-rose-600 uppercase tracking-wider text-[9px] border-r border-b border-rose-200 bg-rose-50 bg-clip-padding">Due</th>
                      <th className="sticky top-[34px] z-40 px-2 py-1.5 text-center font-bold text-indigo-700 uppercase tracking-wider text-[9px] border-r border-b border-indigo-200 bg-indigo-50 bg-clip-padding">Grand Total</th>
                      <th className="sticky top-[34px] z-40 px-2 py-1.5 text-center font-bold text-indigo-700 uppercase tracking-wider text-[9px] border-r border-b border-indigo-200 bg-indigo-50 bg-clip-padding">FootFall</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data.rows && data.rows.length > 0 ? data.rows : [{
                      date: "__total__", label: "", year: null, month: null,
                      clinic: data.clinic, lab: data.lab, pharmacy: data.pharmacy,
                      retailPharmacy: { cash: 0, online: 0, footFall: 0, total: 0 },
                      bankCredit: data.bankCredit?.bankCredit ?? null,
                      cashReceived: data.bankCredit?.cashReceived ?? null,
                      cashDenominations: [],
                    }]).map((r, idx) => {
                      const rowKey = r.date || "__total__";
                      const isExpanded = expandedMonths[rowKey];
                      return (
                        <React.Fragment key={rowKey || idx}>
                          {renderTableRow(r, false)}
                          {isExpanded && r.monthData && r.monthData.map(md => renderTableRow(md, true))}
                          {isExpanded && r.monthData && r.monthData.length > 0 && (
                            <>
                              <tr>
                                <td colSpan={50} className="py-2 bg-slate-100 border-y border-slate-300 text-center">
                                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center justify-center gap-2">
                                    <span className="w-10 h-px bg-slate-400"></span>END OF {r.label.toUpperCase()}<span className="w-10 h-px bg-slate-400"></span>
                                  </span>
                                </td>
                              </tr>
                              <tr className="bg-indigo-50/50 border-b-2 border-indigo-200">
                                <td className="sticky left-0 z-30 px-2 py-2 text-center font-bold text-indigo-800 text-[10px] uppercase tracking-wider border-r border-indigo-200 whitespace-nowrap bg-indigo-100 shadow-[2px_0_4px_-1px_rgba(0,0,0,0.12)]">Summary ({r.label})</td>
                                <td className="px-2 py-2 text-center font-black text-emerald-700 border-r border-indigo-100 text-[10px]">{fmt(r.clinic.cash)}</td>
                                <td className="px-2 py-2 text-center font-black text-sky-700 border-r border-indigo-100 text-[10px]">{fmt(r.clinic.online)}</td>
                                <td className="px-2 py-2 text-center font-black text-rose-600 border-r border-indigo-100 bg-rose-100/30 text-[10px]">{fmt(r.clinic.due)}</td>
                                <td className="px-2 py-2 text-center font-black text-blue-800 border-r border-indigo-100 bg-blue-100/30 text-[10px]">{fmt((r.clinic.cash || 0) + (r.clinic.online || 0) + (r.clinic.due || 0))}</td>
                                <td className="px-2 py-2 text-center font-black text-blue-900 border-r border-indigo-100 bg-blue-100/30 text-[10px]">{r.clinic.footFall}</td>
                                <td className="px-2 py-2 text-center font-black text-emerald-700 border-r border-indigo-100 text-[10px]">{fmt(r.lab.cash)}</td>
                                <td className="px-2 py-2 text-center font-black text-sky-700 border-r border-indigo-100 text-[10px]">{fmt(r.lab.online)}</td>
                                <td className="px-2 py-2 text-center font-black text-rose-600 border-r border-indigo-100 bg-rose-100/30 text-[10px]">{fmt(r.lab.due)}</td>
                                <td className="px-2 py-2 text-center font-black text-purple-800 border-r border-indigo-100 bg-purple-100/30 text-[10px]">{fmt((r.lab.cash || 0) + (r.lab.online || 0) + (r.lab.due || 0))}</td>
                                <td className="px-2 py-2 text-center font-black text-purple-900 border-r border-indigo-100 bg-purple-100/30 text-[10px]">{r.lab.footFall}</td>
                                <td className="px-2 py-2 text-center font-black text-emerald-700 border-r border-indigo-100 text-[10px]">{fmt(r.pharmacy.cash)}</td>
                                <td className="px-2 py-2 text-center font-black text-sky-700 border-r border-indigo-100 text-[10px]">{fmt(r.pharmacy.online)}</td>
                                <td className="px-2 py-2 text-center font-black text-rose-600 border-r border-indigo-100 bg-rose-100/30 text-[10px]">{fmt(r.pharmacy.due)}</td>
                                <td className="px-2 py-2 text-center font-black text-emerald-800 border-r border-indigo-100 bg-emerald-100/30 text-[10px]">{fmt((r.pharmacy.cash || 0) + (r.pharmacy.online || 0) + (r.pharmacy.due || 0))}</td>
                                <td className="px-2 py-2 text-center font-black text-emerald-900 border-r border-indigo-100 bg-emerald-100/30 text-[10px]">{r.pharmacy.footFall}</td>
                                
                                <td className="px-2 py-2 text-center font-black text-cyan-700 border-r border-indigo-100 bg-cyan-100/30 text-[10px]">{fmt((Number(rowInputs[rowKey]?.cash) || 0) - (Number(r.pharmacy.cash) || 0))}</td>
                                <td className="px-2 py-2 text-center font-black text-cyan-700 border-r border-indigo-100 bg-cyan-100/30 text-[10px]">{fmt((Number(rowInputs[rowKey]?.online) || 0) - (Number(r.pharmacy.online) || 0))}</td>
                                <td className="px-2 py-2 text-center font-black text-rose-600 border-r border-indigo-100 bg-rose-100/30 text-[10px]">{fmt(0)}</td>
                                <td className="px-2 py-2 text-center font-black text-cyan-800 border-r border-indigo-100 bg-cyan-100/30 text-[10px]">{fmt((Number(rowInputs[rowKey]?.cash) || 0) + (Number(rowInputs[rowKey]?.online) || 0) - (Number(r.pharmacy.cash) || 0) - (Number(r.pharmacy.online) || 0))}</td>
                                <td className="px-2 py-2 text-center font-black text-cyan-900 border-r border-indigo-100 bg-cyan-100/30 text-[10px]">{(Number(rowInputs[rowKey]?.footFall) || 0) - (Number(r.pharmacy.footFall) || 0)}</td>
                                
                                <td className="px-2 py-2 border-r border-indigo-100 bg-amber-100/30"></td>
                                <td className="px-2 py-2 border-r border-indigo-100 bg-amber-100/30"></td>
                                <td className="px-2 py-2 text-center font-black text-amber-800 border-r border-indigo-100 bg-amber-100/30 text-[10px]">{fmt((Number(rowInputs[rowKey]?.cash) || 0) + (Number(rowInputs[rowKey]?.online) || 0))}</td>
                                <td className="px-2 py-2 text-center font-black text-amber-900 border-r border-indigo-200 bg-amber-100/30 text-[10px]">{rowInputs[rowKey]?.footFall || 0}</td>

                                {customSegments.map(cat => (
                                  <React.Fragment key={cat.key}>
                                    <td className="px-2 py-2 border-r border-indigo-100 bg-slate-100/30"></td>
                                    <td className="px-2 py-2 border-r border-indigo-100 bg-slate-100/30"></td>
                                    <td className="px-2 py-2 border-r border-indigo-100 bg-slate-100/30"></td>
                                    <td className="px-2 py-2 border-r border-indigo-100 bg-slate-100/30"></td>
                                  </React.Fragment>
                                ))}

                                <td className="px-2 py-2 text-center font-black text-indigo-900 border-r border-indigo-100 bg-indigo-100 text-[10px]">
                                  {fmt(r.clinic.cash + r.lab.cash + r.pharmacy.cash + getMonthSummaryRetail(r).wCash)}
                                </td>
                                <td className="px-2 py-2 text-center font-black text-indigo-900 border-r border-indigo-100 bg-indigo-100 text-[10px]">
                                  {fmt(r.clinic.online + r.lab.online + r.pharmacy.online + getMonthSummaryRetail(r).wOnline)}
                                </td>
                                <td className="px-2 py-2 text-center font-black text-rose-600 border-r border-indigo-100 bg-rose-100/30 text-[10px]">
                                  {fmt((Number(r.clinic.due) || 0) + (Number(r.lab.due) || 0) + (Number(r.pharmacy.due) || 0))}
                                </td>
                                <td className="px-2 py-2 text-center font-black text-indigo-900 border-r border-indigo-100 bg-indigo-100 text-[10px]">
                                  {(() => {
                                    const w = getMonthSummaryRetail(r);
                                    return fmt(
                                      (r.clinic.cash + r.lab.cash + r.pharmacy.cash + w.wCash) +
                                      (r.clinic.online + r.lab.online + r.pharmacy.online + w.wOnline) +
                                      (Number(r.clinic.due) || 0) + (Number(r.lab.due) || 0) + (Number(r.pharmacy.due) || 0)
                                    );
                                  })()}
                                </td>
                                <td className="px-2 py-2 text-center font-black text-indigo-900 border-r border-indigo-100 bg-indigo-100 text-[10px]">
                                  {r.clinic.footFall + r.lab.footFall + r.pharmacy.footFall + getMonthSummaryRetail(r).wFoot}
                                </td>

                                <td className="px-2 py-2 border-r border-indigo-100 bg-emerald-100/30"></td>
                                <td className="px-2 py-2 border-r border-indigo-100 bg-emerald-100/30"></td>
                                <td className="px-2 py-2 border-r border-indigo-100 bg-emerald-100/30"></td>

                                <td className="px-2 py-2 border-r border-indigo-100 bg-rose-100/30"></td>
                                <td className="px-2 py-2 border-r border-indigo-100 bg-rose-100/30"></td>
                                <td className="px-2 py-2 text-center border-indigo-100 bg-rose-100/30"></td>
                                <td className="px-2 py-2 border-l border-indigo-100 bg-slate-50"></td>
                                <td className="px-2 py-2 border-l border-indigo-100 bg-slate-50"></td>
                              </tr>
                            </>
                          )}
                        </React.Fragment>
                      );
                    })}

                    {tableTotal && data.rows && data.rows.length > 0 && (
                      <tr className="bg-gradient-to-r from-slate-100 to-slate-50 border-t-2 border-b-2 border-slate-400 font-bold">
                        <td className="sticky left-0 z-30 px-2 py-3 text-center font-black text-slate-900 text-[11px] uppercase tracking-wider border-r border-slate-300 bg-slate-200 whitespace-nowrap shadow-[2px_0_4px_-1px_rgba(0,0,0,0.12)]">
                          TOTAL<div className="text-[9px] font-semibold text-slate-500 normal-case mt-0.5">({data.rows.length} row{data.rows.length > 1 ? "s" : ""})</div>
                        </td>
                        <td className="px-2 py-3 text-center font-black text-emerald-700 border-r border-slate-200 bg-slate-100 text-xs">{fmt(tableTotal.clinic.cash)}</td>
                        <td className="px-2 py-3 text-center font-black text-sky-700 border-r border-slate-200 bg-slate-100 text-xs">{fmt(tableTotal.clinic.online)}</td>
                        <td className="px-2 py-3 text-center font-black text-rose-600 border-r border-slate-200 bg-rose-100 text-xs">{fmt(tableTotal.clinic.due)}</td>
                        <td className="px-2 py-3 text-center font-black text-blue-800 border-r border-slate-200 bg-blue-100 text-xs">{fmt(tableTotal.clinic.total)}</td>
                        <td className="px-2 py-3 text-center font-black text-blue-900 border-r border-slate-200 bg-blue-100 text-xs">{tableTotal.clinic.footFall}</td>
                        <td className="px-2 py-3 text-center font-black text-emerald-700 border-r border-slate-200 bg-slate-100 text-xs">{fmt(tableTotal.lab.cash)}</td>
                        <td className="px-2 py-3 text-center font-black text-sky-700 border-r border-slate-200 bg-slate-100 text-xs">{fmt(tableTotal.lab.online)}</td>
                        <td className="px-2 py-3 text-center font-black text-rose-600 border-r border-slate-200 bg-rose-100 text-xs">{fmt(tableTotal.lab.due)}</td>
                        <td className="px-2 py-3 text-center font-black text-purple-800 border-r border-slate-200 bg-purple-100 text-xs">{fmt(tableTotal.lab.total)}</td>
                        <td className="px-2 py-3 text-center font-black text-purple-900 border-r border-slate-200 bg-purple-100 text-xs">{tableTotal.lab.footFall}</td>
                        <td className="px-2 py-3 text-center font-black text-emerald-700 border-r border-slate-200 bg-slate-100 text-xs">{fmt(tableTotal.pharmacy.cash)}</td>
                        <td className="px-2 py-3 text-center font-black text-sky-700 border-r border-slate-200 bg-slate-100 text-xs">{fmt(tableTotal.pharmacy.online)}</td>
                        <td className="px-2 py-3 text-center font-black text-rose-600 border-r border-slate-200 bg-rose-100 text-xs">{fmt(tableTotal.pharmacy.due)}</td>
                        <td className="px-2 py-3 text-center font-black text-emerald-800 border-r border-slate-200 bg-emerald-100 text-xs">{fmt(tableTotal.pharmacy.total)}</td>
                        <td className="px-2 py-3 text-center font-black text-emerald-900 border-r border-slate-200 bg-emerald-100 text-xs">{tableTotal.pharmacy.footFall}</td>
                        
                        <td className="px-2 py-3 text-center font-black text-cyan-700 border-r border-slate-200 bg-cyan-100 text-xs">{fmt(tableTotal.wPharmacy.cash)}</td>
                        <td className="px-2 py-3 text-center font-black text-cyan-700 border-r border-slate-200 bg-cyan-100 text-xs">{fmt(tableTotal.wPharmacy.online)}</td>
                        <td className="px-2 py-3 text-center font-black text-rose-600 border-r border-slate-200 bg-rose-100 text-xs">{fmt(tableTotal.wPharmacy.due)}</td>
                        <td className="px-2 py-3 text-center font-black text-cyan-800 border-r border-slate-200 bg-cyan-100 text-xs">{fmt(tableTotal.wPharmacy.total)}</td>
                        <td className="px-2 py-3 text-center font-black text-cyan-900 border-r border-slate-200 bg-cyan-100 text-xs">{tableTotal.wPharmacy.footFall}</td>
                        
                        <td className="px-2 py-3 text-center font-black text-amber-700 border-r border-slate-200 bg-amber-100 text-xs">{fmt(tableTotal.retail.cash)}</td>
                        <td className="px-2 py-3 text-center font-black text-amber-700 border-r border-slate-200 bg-amber-100 text-xs">{fmt(tableTotal.retail.online)}</td>
                        <td className="px-2 py-3 text-center font-black text-amber-800 border-r border-slate-200 bg-amber-100 text-xs">{fmt(tableTotal.retail.total)}</td>
                        <td className="px-2 py-3 text-center font-black text-amber-900 border-r border-slate-200 bg-amber-100 text-xs">{tableTotal.retail.footFall}</td>

                        {customSegments.map(cat => {
                          const sumCash = data.rows.reduce((sum, r) => sum + (Number(rowInputs[r.date]?.[cat.key]?.cash) || 0), 0);
                          const sumOnline = data.rows.reduce((sum, r) => sum + (Number(rowInputs[r.date]?.[cat.key]?.online) || 0), 0);
                          const sumFoot = data.rows.reduce((sum, r) => sum + (Number(rowInputs[r.date]?.[cat.key]?.footFall) || 0), 0);
                          return (
                            <React.Fragment key={cat.key}>
                              <td className="px-2 py-3 text-center font-black text-slate-800 border-r border-slate-200 bg-slate-100 text-xs">{fmt(sumCash)}</td>
                              <td className="px-2 py-3 text-center font-black text-slate-800 border-r border-slate-200 bg-slate-100 text-xs">{fmt(sumOnline)}</td>
                              <td className="px-2 py-3 text-center font-black text-slate-800 border-r border-slate-200 bg-slate-100 text-xs">{fmt(sumCash + sumOnline)}</td>
                              <td className="px-2 py-3 text-center font-black text-slate-800 border-r border-slate-200 bg-slate-100 text-xs">{fmt(sumFoot)}</td>
                            </React.Fragment>
                          );
                        })}

                        <td className="px-2 py-3 text-center font-black text-emerald-800 border-r border-slate-200 bg-indigo-100 text-xs">{fmt(tableTotal.grand.cash)}</td>
                        <td className="px-2 py-3 text-center font-black text-sky-800 border-r border-slate-200 bg-indigo-100 text-xs">{fmt(tableTotal.grand.online)}</td>
                        <td className="px-2 py-3 text-center font-black text-rose-600 border-r border-slate-200 bg-rose-100 text-xs">{fmt(tableTotal.grand.due)}</td>
                        <td className="px-2 py-3 text-center font-black text-indigo-900 border-r border-slate-200 bg-indigo-200 text-sm">{fmt(tableTotal.grand.total)}</td>
                        <td className="px-2 py-3 text-center font-black text-indigo-900 border-r border-slate-200 bg-indigo-100 text-xs">{tableTotal.grand.footFall}</td>

                        <td className="px-2 py-3 text-center font-black text-emerald-800 border-r border-slate-200 bg-emerald-100 text-sm">
                          <button type="button" onClick={() => setShowCashSummary(true)} title="Click to view date wise denomination" className="flex flex-col items-center mx-auto bg-transparent border-0 p-0 cursor-pointer">
                            <span className={`font-black text-sm ${tableTotal.cashReceived ? "text-emerald-800" : "text-slate-400"}`}>{tableTotal.cashReceived ? fmt(tableTotal.cashReceived) : "—"}</span>
                            <span className="text-[9px] font-black text-rose-600 leading-tight">Click me</span>
                          </button>
                        </td>
                        <td className={`px-2 py-3 text-center font-black text-sm border-r border-slate-200 bg-emerald-100 ${!tableTotal.cashReceived ? "text-slate-400" : Math.abs(tableTotal.cashDiff) < 0.5 ? "text-emerald-800" : tableTotal.cashDiff > 0 ? "text-blue-800" : "text-rose-800"}`}>
                        </td>
                        <td className="px-2 py-3 text-center border-r border-slate-200 bg-emerald-100">
                          {(() => {
                            const ss = tableTotal.cashStatusSummary;
                            const mismatched = ss.less.count + ss.more.count;
                            if (mismatched + ss.matched.count === 0) return null;
                            return (
                              <div className="flex items-center justify-center gap-1 text-sm font-black leading-tight" title={`Mismatched / Matched — Less: ₹${fmt(Math.round(ss.less.amt))} | More: ₹${fmt(Math.round(ss.more.amt))}`}>
                                <span className="text-rose-700">{mismatched}</span>
                                <span className="text-slate-400">/</span>
                                <span className="text-emerald-700">{ss.matched.count}</span>
                              </div>
                            );
                          })()}
                        </td>

                        <td className="px-2 py-3 text-center font-black text-rose-800 border-r border-slate-200 bg-rose-100 text-sm">{tableTotal.bankCredit ? fmt(tableTotal.bankCredit) : "—"}</td>
<td className={`px-2 py-3 text-center font-black text-sm border-r border-slate-200 bg-rose-100 ${!tableTotal.bankCredit ? "text-slate-400" : Math.abs(tableTotal.creditedDiff) < 0.5 ? "text-emerald-800" : tableTotal.creditedDiff > 0 ? "text-blue-800" : "text-rose-800"}`}>
  <div>
    {!tableTotal.bankCredit ? "—" : (Math.abs(tableTotal.creditedDiff) < 0.5 ? "0" : fmt(Math.abs(tableTotal.creditedDiff)))}
  </div>
  {tableTotal.bankCredit && tableTotal.statusSummary?.less?.amt > 0 && (
    <div className="text-[11px] font-black leading-tight text-rose-700 mt-1">
      {fmt(Math.round(tableTotal.statusSummary.less.amt))}
    </div>
  )}
</td>
                        <td className="px-2 py-3 text-center bg-rose-100"></td>
                        <td className="px-2 py-3 text-center border-l border-slate-200 bg-slate-50 whitespace-nowrap">
                          {data.bankCredit?.savedBy
                            ? <div className="leading-tight"><div className="text-[11px] font-bold text-slate-700">{data.bankCredit.savedBy}</div>{data.bankCredit.savedAt && <div className="text-[9px] font-medium text-slate-400 mt-0.5">{fmtSavedAt(data.bankCredit.savedAt)}</div>}</div>
                            : <span className="text-[11px] text-slate-400">—</span>}
                        </td>
                        <td className="px-2 py-3 text-center border-l border-slate-200 bg-slate-50 whitespace-nowrap">
                          {data.bankCredit?.reconciledBy
                            ? <div className="leading-tight"><div className="text-[11px] font-bold text-slate-700">{data.bankCredit.reconciledBy}</div>{data.bankCredit.reconciledAt && <div className="text-[9px] font-medium text-slate-400 mt-0.5">{fmtSavedAt(data.bankCredit.reconciledAt)}</div>}</div>
                            : <span className="text-[11px] text-slate-400">—</span>}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {grandTotalLive.total === 0 && (
              <div className="flex flex-col items-center justify-center py-10 mt-3 bg-white rounded-lg border border-dashed border-blue-200 text-blue-400">
                <FiAlertCircle className="w-8 h-8" />
                <h3 className="text-sm font-bold text-blue-600 mt-2 mb-0.5">No revenue data found</h3>
                <p className="text-[11px] m-0">No bookings with revenue in the selected date range.</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}