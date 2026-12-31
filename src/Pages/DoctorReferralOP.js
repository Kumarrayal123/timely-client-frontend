// ReferralBookings.js — COMPLETE (Global Search + Fast Filters + QR in Payment Modal)
import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import api from "../utils/api";
import {
  FaUserMd, FaUserInjured, FaSearch, FaCalendarAlt, FaClock,
  FaTimes, FaPhoneAlt, FaRupeeSign, FaCheckCircle,
  FaTimesCircle, FaEye, FaEdit, FaHandHoldingUsd,
  FaBuilding,
  FaPills, FaFlask, FaClinicMedical, FaUser, FaServicestack,
  FaChevronLeft, FaChevronRight, FaMoneyBillWave, FaCreditCard,
  FaMobileAlt, FaUniversity, FaWallet, FaWalking, FaGlobe, FaQrcode,
  FaDownload,
} from "react-icons/fa";
import {
  FiUsers, FiUserCheck, FiClock, FiFilter, FiDownload, FiTrash2,
  FiEye, FiEdit2, FiRefreshCw, FiCheckCircle, FiXCircle,
  FiChevronDown, FiChevronUp, FiAward, FiDollarSign
} from "react-icons/fi";
import "./EmployeeDashboard.css";
import "./EmployeeLeaves.css";
import { useNavigate } from "react-router-dom";

const REFERRAL_API = "/referralcontacts";
const BOOKINGS_API = "/appointment-slots";

const TIME_FILTER_OPTIONS = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "thisWeek", label: "This Week" },
  { value: "last7Days", label: "Last 7 Days" },
  { value: "thisMonth", label: "This Month" },
  { value: "lastMonth", label: "Last Month" },
  { value: "thisYear", label: "This Year" },
  { value: "All", label: "All" },
];

const PAYMENT_TYPE_FILTER_OPTIONS = [
  { value: "All", label: "All Payment Modes" },
  { value: "cash", label: "Cash" },
  { value: "online", label: "Online" },
  { value: "wallet", label: "Wallet" },
];

const BOOKING_TYPE_OPTIONS = [
  { value: "All", label: "All Booking Types" },
  { value: "Walk-In", label: "Walk-In" },
  { value: "Online", label: "Online" },
];

const REVENUE_CATEGORY_OPTIONS = [
  { value: "All", label: "All Revenue Types" },
  { value: "service", label: "Service Only" },
  { value: "lab", label: "Lab Only" },
  { value: "pharmacy", label: "Pharmacy Only" },
  { value: "fees", label: "Fees Only" },
];

const PAYMENT_MODE_OPTIONS = [
  { value: "cash", label: "Cash", icon: FaMoneyBillWave, color: "emerald" },
  { value: "online", label: "Online", icon: FaMobileAlt, color: "cyan" },
  { value: "wallet", label: "Wallet", icon: FaWallet, color: "amber" },
];

const CATEGORY_META = {
  service: { label: "Service", icon: FaServicestack, bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200" },
  pharmacy: { label: "Pharmacy", icon: FaPills, bg: "bg-green-50", text: "text-green-700", border: "border-green-200" },
  lab: { label: "Lab", icon: FaFlask, bg: "bg-purple-50", text: "text-purple-700", border: "border-purple-200" },
  fees: { label: "Fees", icon: FaMoneyBillWave, bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
};

// ==================== HELPERS ====================
const extractId = (val) => {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object" && val._id) return String(val._id);
  return "";
};

const extractName = (val) => {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object") return val.customerName || val.doctorName || val.name || "";
  return "";
};

const formatDateToDDMMYYYY = (dateString) => {
  if (!dateString) return "N/A";
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return "N/A";
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const yy = String(d.getFullYear()).slice(-2);
    return `${day}/${month}/${yy}`;
  } catch { return "N/A"; }
};

const formatDateTimeToDDMMYYYY = (dateString) => {
  if (!dateString) return "N/A";
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return "N/A";
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const yy = String(d.getFullYear()).slice(-2);
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return `${day}/${month}/${yy} ${hh}:${mm}`;
  } catch { return "N/A"; }
};

const getPaymentStatusColors = (status) => {
  const normalized = status === "Due" ? "Pending" : status;
  const map = {
    Paid: { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200", icon: FaCheckCircle, iconColor: "text-emerald-600" },
    Partial: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200", icon: FaClock, iconColor: "text-amber-600" },
    Pending: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200", icon: FaTimesCircle, iconColor: "text-red-500" },
  };
  return map[normalized] || map.Pending;
};

const getBookingType = (booking) => {
  if (!booking) return { label: "Walk-In", icon: FaWalking, color: "bg-amber-50 text-amber-700 border-amber-200" };
  if (booking.bookingType === "N-Walkin") {
    return { label: "N-W", icon: FaWalking, color: "bg-emerald-50 text-emerald-700 border-emerald-200" };
  }
  if (booking.bookingType === "R-Walkin") {
    return { label: "R-W", icon: FaWalking, color: "bg-blue-50 text-blue-700 border-blue-200" };
  }
  if (booking.isOP === true) return { label: "Walk-In", icon: FaWalking, color: "bg-amber-50 text-amber-700 border-amber-200" };
  return { label: "Online", icon: FaGlobe, color: "bg-cyan-50 text-cyan-700 border-cyan-200" };
};

const getSlotTiming = (booking) => {
  if (!booking) return "-";
  const st = booking.startTime || booking.slotDetails?.startTime || "";
  const et = booking.endTime || booking.slotDetails?.endTime || "";
  return st && et ? `${st} - ${et}` : "-";
};

const getBookingServices = (booking) => {
  if (!booking) return [];
  const fromServiceItems = Array.isArray(booking.serviceItems) && booking.serviceItems.length > 0 ? booking.serviceItems : null;
  const fromServices = Array.isArray(booking.services) && booking.services.length > 0 ? booking.services : null;
  const arr = fromServiceItems || fromServices || [];
  return arr.map((s) => {
    const raw = s.paymentStatus || booking.paymentStatus || "Pending";
    return {
      serviceId: s.serviceId || s._id || "",
      _id: s.serviceId || s._id || "",
      name: s.name || "Service",
      price: Number(s.price) || 0,
      description: s.description || "",
      paymentStatus: raw === "Due" ? "Pending" : raw,
      category: s.category || s.serviceCategory || s.type || "",
      serviceCategory: s.serviceCategory || "",
    };
  });
};

const getBookingFinalPayable = (booking) => {
  if (!booking) return 0;
  const final =
    Number(booking.finalPayable) || Number(booking.finalPayableAmount) ||
    Number(booking.grandTotal) || Number(booking.totalAmount) || 0;
  if (final > 0) return final;
  const items = getBookingServices(booking);
  const subtotal = items.reduce((sum, s) => sum + (Number(s.price) || 0), 0);
  const commission = Number(booking.commissionAmount) || 0;
  const discount = Number(booking.discount) || 0;
  return subtotal - commission - discount;
};

const getBookingPaidInfo = (booking) => {
  if (!booking) return { final: 0, paid: 0, balance: 0, status: "Pending" };
  const final = getBookingFinalPayable(booking);
  const raw = booking.paymentStatus || "Pending";
  const status = raw === "Due" ? "Pending" : raw;
  let paid = Number(booking.amountPaid) || 0;
  if (status === "Paid") paid = final;
  else if (status === "Pending") paid = 0;
  const balance = Math.max(0, final - paid);
  return { final, paid, balance, status };
};

const getBookingCategoryAmounts = (booking) => {
  if (!booking) return { serviceAmount: 0, labAmount: 0, pharmacyAmount: 0, feesAmount: 0 };
  return {
    serviceAmount: Number(booking.serviceAmount) || 0,
    labAmount: Number(booking.labAmount) || 0,
    pharmacyAmount: Number(booking.pharmacyAmount) || 0,
    feesAmount: Number(booking.feesAmount) || 0,
  };
};

const getReferralPayable = (referrer, booking) => {
  if (!booking) return 0;
  return Number(booking.partnerPayable) || 0;
};

const getCategoryWisePayable = (booking) => {
  if (!booking) return { service: 0, pharmacy: 0, lab: 0, fees: 0 };
  return {
    service: Number(booking.servicePayable) || 0,
    pharmacy: Number(booking.pharmacyPayable) || 0,
    lab: Number(booking.labPayable) || 0,
    fees: Number(booking.feesPayable) || 0,
  };
};

const getReferralToPay = (referrer, booking) => {
  if (!booking) return 0;
  const bookingStatus = (booking.paymentStatus || "Pending") === "Due" ? "Pending" : (booking.paymentStatus || "Pending");
  if (bookingStatus !== "Paid") return null;
  const totalPayable = Number(booking.partnerPayable) || 0;
  const statusKey = referrer?.referralType === "doctor" ? "doctorPaymentStatus" : "customerPaymentStatus";
  const status = booking[statusKey] === "Due" ? "Pending" : (booking[statusKey] || "Pending");
  if (status === "Paid") return 0;
  const paidKey = referrer?.referralType === "doctor" ? "doctorReferralPaidAmount" : "customerReferralPaidAmount";
  const paidAmount = Number(booking[paidKey]) || 0;
  return Math.max(0, Math.round(totalPayable - paidAmount));
};

const getReferralPayoutPct = (booking) => {
  if (!booking) return 0;
  const total = getBookingFinalPayable(booking);
  const payable = Number(booking.partnerPayable) || 0;
  if (total <= 0) return 0;
  return Math.round((payable / total) * 10000) / 100;
};

const getCategoryRateMap = (booking) => {
  return {
    service: { value: Number(booking.serviceCommissionPct) || 0, type: booking.serviceCommissionType || "%" },
    pharmacy: { value: Number(booking.pharmacyCommissionPct) || 0, type: booking.pharmacyCommissionType || "%" },
    lab: { value: Number(booking.labCommissionPct) || 0, type: booking.labCommissionType || "%" },
    fees: { value: Number(booking.feesCommissionPct) || 0, type: booking.feesCommissionType || "%" },
  };
};

const formatBookingCommission = (booking, catKey) => {
  if (!booking) return "0%";
  const val = Number(booking[`${catKey}CommissionPct`]) || 0;
  const type = booking[`${catKey}CommissionType`] || "%";
  return type === "₹" ? `₹${val}` : `${val}%`;
};

// ✅ Commission bana tha par patient discount se poora adjust ho gaya => payable 0 (commission set hai, "First Update" nahi)
const isDiscountAdjusted = (booking) => {
  if (!booking) return false;
  if ((Number(booking.partnerPayable) || 0) > 0) return false;
  return ["service", "pharmacy", "lab", "fees"].some((c) => (Number(booking[`${c}CommissionAmount`]) || 0) > 0);
};

const FILE_BASE = "https://clientapi.timelyhealth.ai";
const resolveQrSrc = (v) => {
  if (!v) return "";
  if (/^(data:|blob:|https?:)/i.test(v)) return v;
  return `${FILE_BASE}${v.startsWith("/") ? "" : "/"}${v}`;
};

// ✅ Free revisit (validity active) + kuch pay nahi karna => status "Pending" ki jagah clear label
const isFreeRevisitZero = (booking) =>
  !!booking && booking.isFreeRevisit === true && (Number(booking.partnerPayable) || 0) <= 0 && getBookingFinalPayable(booking) <= 0;

const isWithin48Hours = (booking) => {
  if (!booking || !booking.createdAt) return false;
  const createdAt = new Date(booking.createdAt).getTime();
  const now = new Date().getTime();
  const hoursDiff = (now - createdAt) / (1000 * 60 * 60);
  return hoursDiff < 48;
};

/* ============================================================
DateRangePopup
============================================================ */
const DateRangePopup = ({
  isOpen, position, fromDate, toDate,
  onFromChange, onToChange, onClear, onClose, dataAttr,
}) => {
  const [calendarMonth, setCalendarMonth] = useState(new Date());
  const [hoverDate, setHoverDate] = useState(null);

  useEffect(() => {
    if (isOpen) {
      if (fromDate) {
        const d = new Date(fromDate);
        if (!isNaN(d.getTime())) setCalendarMonth(new Date(d.getFullYear(), d.getMonth(), 1));
        else setCalendarMonth(new Date());
      } else {
        setCalendarMonth(new Date());
      }
      setHoverDate(null);
    }
  }, [isOpen, fromDate]);

  if (!isOpen) return null;

  const toYMD = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();
    const days = [];
    for (let i = firstDay - 1; i >= 0; i--) {
      days.push({ date: new Date(year, month - 1, prevMonthDays - i), currentMonth: false });
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({ date: new Date(year, month, i), currentMonth: true });
    }
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({ date: new Date(year, month + 1, i), currentMonth: false });
    }
    return days;
  };

  const days = getDaysInMonth(calendarMonth);
  const monthLabel = calendarMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const weekdays = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const todayStr = toYMD(new Date());
  const currentStep = !fromDate ? 1 : (!toDate ? 2 : 3);

  const handleDayClick = (dateStr, isCurrentMonth) => {
    if (!isCurrentMonth) return;
    if (!fromDate || (fromDate && toDate)) {
      onFromChange(dateStr);
      onToChange("");
      setHoverDate(null);
    }
    else if (fromDate && !toDate) {
      if (dateStr >= fromDate) {
        onToChange(dateStr);
      } else {
        onFromChange(dateStr);
      }
      setHoverDate(null);
    }
  };

  const handleDayHover = (dateStr, isCurrentMonth) => {
    if (!isCurrentMonth) { setHoverDate(null); return; }
    if (fromDate && !toDate) setHoverDate(dateStr);
  };

  const isInRange = (d) => {
    if (!fromDate) return false;
    if (fromDate && !toDate && hoverDate) {
      const start = fromDate < hoverDate ? fromDate : hoverDate;
      const end = fromDate < hoverDate ? hoverDate : fromDate;
      return d > start && d < end;
    }
    if (!fromDate || !toDate) return false;
    return d > fromDate && d < toDate;
  };

  const isStart = (d) => d === fromDate;
  const isEnd = (d) => d === toDate;
  const isHoverEnd = (d) => fromDate && !toDate && hoverDate === d;

  const fmtDisplay = (ymd) => {
    if (!ymd) return "";
    const [y, m, d] = ymd.split("-");
    return `${d}/${m}/${y}`;
  };

  const isConfirmEnabled = !!(fromDate && toDate);

  const handleConfirm = () => {
    if (!isConfirmEnabled) return;
    onClose();
  };

  return (
    <div
      data-attr={dataAttr}
      className="fixed bg-white border border-gray-200 rounded-2xl shadow-2xl overflow-hidden"
      style={{ top: position.top, left: position.left, zIndex: 999999, width: 340 }}
    >
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
        <div className="flex items-center gap-2">
          <FaCalendarAlt className="w-3.5 h-3.5 text-blue-600" />
          <h3 className="text-xs font-bold text-gray-900">Select Date Range</h3>
        </div>
        <button
          type="button"
          onClick={() => { onClear(); setHoverDate(null); }}
          className="text-[10px] font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 px-2 py-1 rounded-md border border-rose-200 transition-colors flex items-center gap-1"
        >
          <FaTimes className="w-2.5 h-2.5" /> Clear
        </button>
      </div>

      <div className="px-4 pt-2.5 pb-1.5">
        <div className="flex items-center gap-2">
          <div className={`flex-1 flex items-center gap-1.5 px-2 py-1 rounded-lg border transition-all ${currentStep === 1 ? "bg-blue-600 text-white border-blue-600 shadow-sm"
            : fromDate ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-gray-50 text-gray-400 border-gray-200"
            }`}>
            {fromDate ? <FaCheckCircle className="w-2.5 h-2.5" /> : <span className="w-3.5 h-3.5 rounded-full bg-white/30 text-[8px] font-bold flex items-center justify-center">1</span>}
            <span className="text-[9px] font-bold uppercase tracking-wide">From</span>
          </div>
          <div className={`w-5 h-0.5 rounded ${fromDate ? "bg-emerald-400" : "bg-gray-200"}`}></div>
          <div className={`flex-1 flex items-center gap-1.5 px-2 py-1 rounded-lg border transition-all ${currentStep === 2 ? "bg-blue-600 text-white border-blue-600 shadow-sm"
            : toDate ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-gray-50 text-gray-400 border-gray-200"
            }`}>
            {toDate ? <FaCheckCircle className="w-2.5 h-2.5" /> : <span className="w-3.5 h-3.5 rounded-full bg-white/30 text-[8px] font-bold flex items-center justify-center">2</span>}
            <span className="text-[9px] font-bold uppercase tracking-wide">To</span>
          </div>
        </div>
        <p className="text-[9px] text-gray-500 mt-1.5 text-center font-medium">
          {currentStep === 1 && "👆 Select the FROM date"}
          {currentStep === 2 && "👆 Now select the TO date"}
          {currentStep === 3 && "✅ Both dates selected — click Confirm"}
        </p>
      </div>

      <div className="px-3 pb-2">
        <div className="grid grid-cols-2 gap-2">
          <div className={`px-2.5 py-1.5 rounded-lg border-2 transition-all ${fromDate ? "border-emerald-400 bg-emerald-50"
            : currentStep === 1 ? "border-blue-400 bg-blue-50 ring-1 ring-blue-500/20"
              : "border-dashed border-gray-300 bg-gray-50"
            }`}>
            <div className="flex items-center justify-between mb-0.5">
              <span className="text-[8px] font-bold text-gray-500 uppercase tracking-wider">From</span>
              {fromDate && <FaCheckCircle className="w-2.5 h-2.5 text-emerald-600" />}
            </div>
            <div className={`text-[11px] font-bold ${fromDate ? "text-emerald-800" : "text-gray-400 italic"}`}>
              {fmtDisplay(fromDate) || "Not selected"}
            </div>
          </div>
          <div className={`px-2.5 py-1.5 rounded-lg border-2 transition-all ${toDate ? "border-emerald-400 bg-emerald-50"
            : currentStep === 2 ? "border-blue-400 bg-blue-50 ring-1 ring-blue-500/20"
              : "border-dashed border-gray-300 bg-gray-50"
            }`}>
            <div className="flex items-center justify-between mb-0.5">
              <span className="text-[8px] font-bold text-gray-500 uppercase tracking-wider">To</span>
              {toDate && <FaCheckCircle className="w-2.5 h-2.5 text-emerald-600" />}
            </div>
            <div className={`text-[11px] font-bold ${toDate ? "text-emerald-800" : "text-gray-400 italic"}`}>
              {fmtDisplay(toDate) || "Not selected"}
            </div>
          </div>
        </div>
      </div>

      <div className="px-3 pb-2 pt-2 border-t border-gray-100">
        <div className="flex items-center justify-between mb-1.5">
          <button
            type="button"
            onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))}
            className="p-1 hover:bg-gray-100 rounded-md text-gray-600 transition-colors"
          >
            <FaChevronLeft className="w-3 h-3" />
          </button>
          <div className="text-[11px] font-bold text-gray-800">{monthLabel}</div>
          <button
            type="button"
            onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))}
            className="p-1 hover:bg-gray-100 rounded-md text-gray-600 transition-colors"
          >
            <FaChevronRight className="w-3 h-3" />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-0.5 mb-1">
          {weekdays.map((wd, i) => (
            <div key={wd} className={`text-[8px] font-bold text-center py-0.5 ${i === 0 ? "text-red-500" : "text-gray-500"}`}>{wd}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-0.5" onMouseLeave={() => setHoverDate(null)}>
          {days.map(({ date, currentMonth }, idx) => {
            const ymd = toYMD(date);
            const inRange = isInRange(ymd);
            const start = isStart(ymd);
            const end = isEnd(ymd);
            const hoverEnd = isHoverEnd(ymd);
            const isToday = ymd === todayStr;
            const isWeekend = date.getDay() === 0;

            let cls = "text-[10px] font-semibold py-1.5 rounded-md text-center transition-all relative ";
            if (!currentMonth) {
              cls += "text-gray-300 cursor-default ";
            } else if (start || end) {
              cls += "bg-blue-600 text-white cursor-pointer shadow-sm ";
            } else if (hoverEnd) {
              cls += "bg-blue-400 text-white cursor-pointer shadow-sm ";
            } else if (inRange) {
              cls += "bg-blue-100 text-blue-700 cursor-pointer ";
            } else if (isToday) {
              cls += "bg-amber-50 text-amber-700 ring-1 ring-amber-300 cursor-pointer hover:bg-amber-100 ";
            } else if (isWeekend) {
              cls += "text-red-500 hover:bg-blue-50 cursor-pointer ";
            } else {
              cls += "text-gray-800 hover:bg-blue-50 cursor-pointer ";
            }

            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleDayClick(ymd, currentMonth)}
                onMouseEnter={() => handleDayHover(ymd, currentMonth)}
                className={cls}
              >
                {String(date.getDate()).padStart(2, "0")}
                {(start || end) && (
                  <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-400 border border-white"></span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between px-3 py-2 border-t border-gray-100 bg-gray-50">
        <button
          type="button"
          onClick={onClose}
          className="text-[11px] font-bold text-gray-600 hover:text-gray-900 px-2.5 py-1 rounded-md hover:bg-gray-100 transition-colors"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={!isConfirmEnabled}
          className={`text-[11px] font-bold px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 ${isConfirmEnabled
            ? "text-white bg-blue-600 hover:bg-blue-700 shadow-sm"
            : "text-gray-400 bg-gray-200 cursor-not-allowed"
            }`}
        >
          <FaCheckCircle className="w-2.5 h-2.5" /> Confirm
        </button>
      </div>
    </div>
  );
};

export default function ReferralBookings() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("customer");
  const [doctorReferrals, setDoctorReferrals] = useState([]);
  const [customerReferrals, setCustomerReferrals] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [referrerFilter, setReferrerFilter] = useState("All");
  const [doctorFilter, setDoctorFilter] = useState("All");
  const [bookingTypeFilter, setBookingTypeFilter] = useState("All");
  const [revenueCategoryFilter, setRevenueCategoryFilter] = useState("All");
  const [paymentTypeFilter, setPaymentTypeFilter] = useState("All");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [apptFromDate, setApptFromDate] = useState("");
  const [apptToDate, setApptToDate] = useState("");
  const [timeFilter, setTimeFilter] = useState("today");
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [activeCardFilter, setActiveCardFilter] = useState("all");
  const [showRevenueBreakdown, setShowRevenueBreakdown] = useState(false);
  const [showRegDatePopup, setShowRegDatePopup] = useState(false);
  const [showApptDatePopup, setShowApptDatePopup] = useState(false);
  const [regPopupPos, setRegPopupPos] = useState({ top: 0, left: 0 });
  const [apptPopupPos, setApptPopupPos] = useState({ top: 0, left: 0 });
  const [toast, setToast] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(() => {
    const saved = localStorage.getItem("referralBookings_itemsPerPage");
    return saved ? parseInt(saved, 10) : 10;
  });
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedReferrer, setSelectedReferrer] = useState(null);
  const [selectedBookingForModal, setSelectedBookingForModal] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedBookingForPayment, setSelectedBookingForPayment] = useState(null);
  const [selectedReferrerForPayment, setSelectedReferrerForPayment] = useState(null);
  const [newPaymentStatus, setNewPaymentStatus] = useState("");
  const [newPaymentMode, setNewPaymentMode] = useState("");
  const [newPaidAmount, setNewPaidAmount] = useState("");
  const [savingPayment, setSavingPayment] = useState(false);
  // State me ye add karein:
  const [allReferralsList, setAllReferralsList] = useState([]);

  const [qrPreview, setQrPreview] = useState(null);

  const abortRef = useRef(null);
  const isFirstLoad = useRef(true);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery), 300);
    return () => clearTimeout(t);
  }, [searchQuery]);



  const fetchAllData = useCallback(async () => {
    setLoading(true);
    try {
      const refRes = await api.get(`${REFERRAL_API}/getallreferralcontacts`);
      let allReferrals = [];
      if (refRes.data?.success) allReferrals = refRes.data.data || [];
      else if (Array.isArray(refRes.data)) allReferrals = refRes.data;

      setAllReferralsList(allReferrals); // ✅ Saari raw list save karein
      setDoctorReferrals(allReferrals.filter((r) => (r.referralType || "").toLowerCase() === "doctor"));
      setCustomerReferrals(allReferrals.filter((r) => (r.referralType || "").toLowerCase() === "customer"));
    } catch (err) {
      console.error("Error fetching referral contacts:", err);
      showToast(err.response?.data?.message || "Failed to load referrals", "error");
    }
    await fetchBookings();
    setLoading(false);
  }, []);



  const fetchBookings = useCallback(async () => {
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const params = new URLSearchParams();
      const today = new Date();
      const toYMD = (d) => {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        return `${y}-${m}-${day}`;
      };

      let computedFrom = "";
      let computedTo = "";

      // ✅ FIX: If search is active, fetch ALL TIME data to allow global search
      const isSearching = debouncedSearch.trim().length > 0;
      const isAllTime = isSearching || (timeFilter === "All" && !apptFromDate && !apptToDate && !fromDate && !toDate && !selectedMonth);

      if (!isAllTime && !apptFromDate && !apptToDate && timeFilter && timeFilter !== "All") {
        if (timeFilter === "today") {
          computedFrom = toYMD(today); computedTo = toYMD(today);
        } else if (timeFilter === "yesterday") {
          const y = new Date(today); y.setDate(y.getDate() - 1);
          computedFrom = toYMD(y); computedTo = toYMD(y);
        } else if (timeFilter === "last7Days") {
          const s = new Date(today); s.setDate(s.getDate() - 6);
          computedFrom = toYMD(s); computedTo = toYMD(today);
        } else if (timeFilter === "thisWeek") {
          const dow = today.getDay();
          const diff = dow === 0 ? 6 : dow - 1;
          const mon = new Date(today); mon.setDate(mon.getDate() - diff);
          computedFrom = toYMD(mon); computedTo = toYMD(today);
        } else if (timeFilter === "thisMonth") {
          const first = new Date(today.getFullYear(), today.getMonth(), 1);
          const last = new Date(today.getFullYear(), today.getMonth() + 1, 0);
          computedFrom = toYMD(first); computedTo = toYMD(last);
        } else if (timeFilter === "lastMonth") {
          const first = new Date(today.getFullYear(), today.getMonth() - 1, 1);
          const last = new Date(today.getFullYear(), today.getMonth(), 0);
          computedFrom = toYMD(first); computedTo = toYMD(last);
        } else if (timeFilter === "thisYear") {
          computedFrom = toYMD(new Date(today.getFullYear(), 0, 1));
          computedTo = toYMD(new Date(today.getFullYear(), 11, 31));
        }
      }

      if (isAllTime) {
        params.append("all", "true");
      } else {
        if (computedFrom) params.append("apptFrom", computedFrom);
        if (computedTo) params.append("apptTo", computedTo);
      }

      if (fromDate) params.append("regFrom", fromDate);
      if (toDate) params.append("regTo", toDate);
      if (selectedMonth) params.append("month", selectedMonth);

      const url = `${BOOKINGS_API}/getallreferralbookings${params.toString() ? "?" + params.toString() : ""}`;
      const res = await api.get(url, { signal: controller.signal });
      if (res.data?.success) {
        setBookings(res.data.bookings || []);
      } else {
        setBookings([]);
      }
    } catch (err) {
      if (err.name === "CanceledError" || err.code === "ERR_CANCELED") return;
      console.error("Error fetching referral bookings:", err);
      setBookings([]);
    }
  }, [timeFilter, apptFromDate, apptToDate, fromDate, toDate, selectedMonth, debouncedSearch]);

  useEffect(() => {
    if (isFirstLoad.current) {
      isFirstLoad.current = false;
      fetchAllData();
    }
  }, [fetchAllData]);

  // ✅ Now fetchBookings will run when debouncedSearch changes
  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('[data-attr="reg"]') && !e.target.closest('[data-btn="reg"]')) {
        setShowRegDatePopup(false);
      }
      if (!e.target.closest('[data-attr="appt"]') && !e.target.closest('[data-btn="appt"]')) {
        setShowApptDatePopup(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const activeReferrals = activeTab === "doctor" ? doctorReferrals : customerReferrals;
  const isDoctorTab = activeTab === "doctor";

  const bookingsByReferral = useMemo(() => {
    const map = new Map();
    const nameMap = new Map();
    bookings.forEach((b) => {
      const cuId = extractId(b.referralCustomerId);
      const dId = extractId(b.referralDoctorId);
      const cId = extractId(b.referralContactId);
      const effectiveId = cuId || dId || cId;
      if (effectiveId) {
        if (!map.has(effectiveId)) map.set(effectiveId, []);
        map.get(effectiveId).push(b);
      }
      const refCustomerName = (extractName(b.referralCustomerId) || "").trim().toLowerCase();
      const refDoctorName = (extractName(b.referralDoctorId) || b.referredByDoctor || "").trim().toLowerCase();
      const referredBy = (b.referredBy || "").trim().toLowerCase();
      [refCustomerName, refDoctorName, referredBy].forEach((n) => {
        if (!n) return;
        if (!nameMap.has(n)) nameMap.set(n, []);
        if (!nameMap.get(n).includes(b)) nameMap.get(n).push(b);
      });
    });
    return { map, nameMap };
  }, [bookings]);

  const getBookingsForReferral = useCallback((referral) => {
    if (!referral) return [];
    // Ab hum filteredRows se hi data le rahe hain, 
    // ye function ab sirf detail modal ke liye use ho sakta hai
    return bookings.filter(b => {
      const rType = (b.referralType || "").toLowerCase();
      const refId = String(referral._id);

      if (rType === "doctor") {
        return String(b.referralDoctorId) === refId || String(b.referralContactId) === refId;
      } else {
        return String(b.referralCustomerId) === refId || String(b.referralContactId) === refId;
      }
    });
  }, [bookings]);


  const buildFlatRows = useCallback(() => {
    const rows = [];

    bookings.forEach((b) => {
      if (!b) return;

      const type = (b.referralType || "").toLowerCase();
      const qrFromBooking = b.paymentQrImage || b.referralContactDetails?.paymentQrImage || "";

      if (activeTab === "doctor" && type === "doctor") {
        const docName = b.referralContactDetails?.name || b.referredByDoctor || b.referredBy || "Unknown Doctor";
        const referrer = {
          _id: b.referralContactDetails?._id || b.referralDoctorId || b.referralContactId,
          doctorName: docName,
          doctorOrganization: b.referralContactDetails?.organization || "",
          doctorPhone: b.referralContactDetails?.phone || "",
          referralType: "doctor",
          paymentQrImage: qrFromBooking, // ✅ DIRECT BOOKING SE
        };
        rows.push({ referrer, booking: b });
      }
      else if (activeTab === "customer" && (type === "customer" || type === "")) {
        const custName = b.referralContactDetails?.name || b.referredByCustomer || b.referredBy || "Unknown Customer";
        const referrer = {
          _id: b.referralContactDetails?._id || b.referralCustomerId || b.referralContactId,
          customerName: custName,
          customerAddress: b.referralContactDetails?.organization || "",
          customerPhone: b.referralContactDetails?.phone || "",
          referralType: "customer",
          paymentQrImage: qrFromBooking, // ✅ DIRECT BOOKING SE
        };
        rows.push({ referrer, booking: b });
      }
    });

    rows.sort((a, b) => {
      const dateA = new Date(a.booking.createdAt || a.booking.bookedAt || 0).getTime();
      const dateB = new Date(b.booking.createdAt || b.booking.bookedAt || 0).getTime();
      return dateB - dateA;
    });

    return rows;
  }, [bookings, activeTab]);



  const flatRows = useMemo(() => buildFlatRows(), [buildFlatRows]);

  const uniqueReferrers = useMemo(() => {
    const map = new Map();
    activeReferrals.forEach((r) => {
      const name = isDoctorTab ? r.doctorName : r.customerName;
      if (name) map.set(r._id, name);
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [activeReferrals, activeTab]);

  const getUniqueDoctors = () => {
    const map = new Map();
    bookings.forEach((b) => { if (b.doctorName) map.set(b.doctorName, true); });
    return Array.from(map.keys());
  };

  const filteredRows = useMemo(() => {
    return flatRows.filter(({ referrer, booking }) => {
      if (!booking) return false;
      if (referrerFilter !== "All" && referrer._id !== referrerFilter) return false;
      if (statusFilter !== "All" && booking.paymentStatus !== statusFilter) return false;
      if (doctorFilter !== "All" && booking.doctorName !== doctorFilter) return false;
      if (bookingTypeFilter !== "All") {
        const bt = getBookingType(booking).label;
        if (bookingTypeFilter === "Walk-In" && bt !== "Walk-In" && bt !== "N-W" && bt !== "R-W") return false;
        if (bookingTypeFilter === "Online" && bt !== "Online") return false;
      }
      if (revenueCategoryFilter !== "All") {
        const cats = getBookingCategoryAmounts(booking);
        const map = { service: cats.serviceAmount, lab: cats.labAmount, pharmacy: cats.pharmacyAmount, fees: cats.feesAmount };
        if ((map[revenueCategoryFilter] || 0) <= 0) return false;
      }
      if (paymentTypeFilter !== "All" && (booking.paymentType || "").toLowerCase() !== paymentTypeFilter.toLowerCase()) return false;
      if (selectedMonth && selectedMonth !== "") {
        const d = new Date(booking.createdAt || booking.bookedAt);
        const m = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        if (m !== selectedMonth) return false;
      }
      if (fromDate && toDate) {
        const d = new Date(booking.createdAt || booking.bookedAt);
        const f = new Date(fromDate); f.setHours(0, 0, 0, 0);
        const t = new Date(toDate); t.setHours(23, 59, 59, 999);
        if (d < f || d > t) return false;
      } else if (fromDate) {
        const d = new Date(booking.createdAt || booking.bookedAt);
        const f = new Date(fromDate); f.setHours(0, 0, 0, 0);
        const t = new Date(fromDate); t.setHours(23, 59, 59, 999);
        if (d < f || d > t) return false;
      }
      if (debouncedSearch.trim()) {
        const q = debouncedSearch.toLowerCase();
        const name = isDoctorTab ? (referrer.doctorName || "") : (referrer.customerName || "");
        const org = isDoctorTab ? (referrer.doctorOrganization || "") : (referrer.customerAddress || "");
        const phone = isDoctorTab ? (referrer.doctorPhone || "") : (referrer.customerPhone || "");
        const m =
          (booking.patientName || "").toLowerCase().includes(q) ||
          (booking.patientPhone || "").toLowerCase().includes(q) ||
          (booking.customPID || "").toLowerCase().includes(q) ||
          (booking.bookingType || "").toLowerCase().includes(q) ||
          name.toLowerCase().includes(q) ||
          org.toLowerCase().includes(q) ||
          phone.toLowerCase().includes(q);
        if (!m) return false;
      }
      return true;
    });
  }, [flatRows, referrerFilter, statusFilter, debouncedSearch, fromDate, toDate, selectedMonth, isDoctorTab, doctorFilter, bookingTypeFilter, revenueCategoryFilter, paymentTypeFilter]);

  useEffect(() => { setCurrentPage(1); }, [
    debouncedSearch, statusFilter, referrerFilter, fromDate, toDate, selectedMonth, activeTab,
    timeFilter, doctorFilter, bookingTypeFilter, revenueCategoryFilter, paymentTypeFilter,
  ]);

  const stats = useMemo(() => {
    const bookingRows = filteredRows.filter((r) => r.booking);
    const totalBookings = bookingRows.length;
    let paidCount = 0, partialCount = 0, pendingCount = 0;
    bookingRows.forEach(({ booking }) => {
      const raw = booking.paymentStatus || "Pending";
      const st = raw === "Due" ? "Pending" : raw;
      if (st === "Paid") paidCount++;
      else if (st === "Partial") partialCount++;
      else if (st === "Pending") pendingCount++;
    });
    const referrerIds = new Set(bookingRows.map((r) => r.referrer._id));
    return { totalReferrers: referrerIds.size, totalBookings, paidCount, partialCount, pendingCount };
  }, [filteredRows]);

  const categoryRevenue = useMemo(() => {
    const bookingRows = filteredRows.filter((r) => r.booking);
    const service = { total: 0, cash: 0, online: 0, wallet: 0, pending: 0, footFall: 0, referralPayable: 0 };
    const lab = { total: 0, cash: 0, online: 0, wallet: 0, pending: 0, footFall: 0, referralPayable: 0 };
    const pharmacy = { total: 0, cash: 0, online: 0, wallet: 0, pending: 0, footFall: 0, referralPayable: 0 };
    const fees = { total: 0, cash: 0, online: 0, wallet: 0, pending: 0, footFall: 0, referralPayable: 0 };

    bookingRows.forEach(({ booking }) => {
      const serviceAmt = Number(booking.serviceAmount) || 0;
      const labAmt = Number(booking.labAmount) || 0;
      const pharmacyAmt = Number(booking.pharmacyAmount) || 0;
      const feesAmt = Number(booking.feesAmount) || 0;
      const servicePay = Number(booking.servicePayable) || 0;
      const labPay = Number(booking.labPayable) || 0;
      const pharmacyPay = Number(booking.pharmacyPayable) || 0;
      const feesPay = Number(booking.feesPayable) || 0;
      const paid = Number(booking.amountPaid) || 0;
      const pendingAmt = Number(booking.balanceAmount) || Math.max(0, getBookingFinalPayable(booking) - paid);
      const pt = (booking.paymentType || "").toString().toLowerCase();
      const catTotal = serviceAmt + labAmt + pharmacyAmt + feesAmt;
      if (catTotal <= 0) return;

      const sShare = serviceAmt / catTotal;
      const lShare = labAmt / catTotal;
      const pShare = pharmacyAmt / catTotal;
      const fShare = feesAmt / catTotal;

      if (serviceAmt > 0) service.footFall += 1;
      if (labAmt > 0) lab.footFall += 1;
      if (pharmacyAmt > 0) pharmacy.footFall += 1;
      if (feesAmt > 0) fees.footFall += 1;

      service.total += serviceAmt; service.pending += pendingAmt * sShare;
      if (pt === "cash") service.cash += paid * sShare;
      else if (pt === "online") service.online += paid * sShare;
      else if (pt === "wallet") service.wallet += paid * sShare;

      lab.total += labAmt; lab.pending += pendingAmt * lShare;
      if (pt === "cash") lab.cash += paid * lShare;
      else if (pt === "online") lab.online += paid * lShare;
      else if (pt === "wallet") lab.wallet += paid * lShare;

      pharmacy.total += pharmacyAmt; pharmacy.pending += pendingAmt * pShare;
      if (pt === "cash") pharmacy.cash += paid * pShare;
      else if (pt === "online") pharmacy.online += paid * pShare;
      else if (pt === "wallet") pharmacy.wallet += paid * pShare;

      fees.total += feesAmt; fees.pending += pendingAmt * fShare;
      if (pt === "cash") fees.cash += paid * fShare;
      else if (pt === "online") fees.online += paid * fShare;
      else if (pt === "wallet") fees.wallet += paid * fShare;

      service.referralPayable += servicePay;
      lab.referralPayable += labPay;
      pharmacy.referralPayable += pharmacyPay;
      fees.referralPayable += feesPay;
    });

    [service, lab, pharmacy, fees].forEach((obj) => {
      Object.keys(obj).forEach((k) => {
        if (k === "footFall") obj[k] = Number(obj[k]) || 0;
        else obj[k] = Math.round(obj[k]);
      });
    });

    const grandTotal = service.total + lab.total + pharmacy.total + fees.total;
    const grandFootFall = service.footFall + lab.footFall + pharmacy.footFall + fees.footFall;
    const grandReferralPayable = service.referralPayable + lab.referralPayable + pharmacy.referralPayable + fees.referralPayable;
    const referralPayoutPct = grandTotal > 0 ? Math.round((grandReferralPayable / grandTotal) * 10000) / 100 : 0;

    return { service, lab, pharmacy, fees, grandTotal, grandFootFall, grandReferralPayable, referralPayoutPct };
  }, [filteredRows]);

  const handleCardClick = (type) => {
    setActiveCardFilter(type);
    setCurrentPage(1);
    if (type === "all") setStatusFilter("All");
    else setStatusFilter(type);
  };

  const handleTimeFilterChange = (value) => {
    setTimeFilter(value);
    setApptFromDate(""); setApptToDate(""); setSelectedMonth(""); setFromDate(""); setToDate("");
  };

  const clearFilters = () => {
    setSearchQuery(""); setStatusFilter("All"); setReferrerFilter("All");
    setFromDate(""); setToDate(""); setSelectedMonth("");
    setApptFromDate(""); setApptToDate("");
    setDoctorFilter("All"); setBookingTypeFilter("All");
    setRevenueCategoryFilter("All"); setPaymentTypeFilter("All");
    setTimeFilter("All");
    setActiveCardFilter("all"); setCurrentPage(1);
    setShowRegDatePopup(false); setShowApptDatePopup(false);
    if (window.innerWidth < 1024) setShowMobileFilters(false);
  };

  const hasActiveFilters =
    searchQuery !== "" || statusFilter !== "All" || referrerFilter !== "All" ||
    fromDate !== "" || toDate !== "" || (selectedMonth && selectedMonth !== "") ||
    doctorFilter !== "All" || bookingTypeFilter !== "All" ||
    revenueCategoryFilter !== "All" || paymentTypeFilter !== "All" ||
    apptFromDate !== "" || apptToDate !== "" || timeFilter !== "All";

  const totalPages = Math.ceil(filteredRows.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentRows = filteredRows.slice(indexOfFirstItem, indexOfLastItem);

  const handleItemsPerPageChange = (e) => {
    const v = Number(e.target.value);
    setItemsPerPage(v);
    localStorage.setItem("referralBookings_itemsPerPage", String(v));
    setCurrentPage(1);
  };

  const getPageNumbers = () => {
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) pages.push(i);
      else if (i === currentPage - 3 || i === currentPage + 3) pages.push("...");
    }
    return pages;
  };

  const downloadCSV = () => {
    if (!filteredRows.length) { alert("No records available to export!"); return; }
    const referrerLabel = isDoctorTab ? "Doctor" : "Customer";
    const headers = ["#", "PID", "Created At", "Booking Type", "Appt. Date", "Slot", `${referrerLabel} Name`, `${referrerLabel} Phone`,
      isDoctorTab ? "Organization" : "Address",
      "Service %", "Pharmacy %", "Lab %", "Fees %", "Patient",
      "Service Amount", "Pharmacy Amount", "Lab Amount", "Fees Amount", "Total",
      "Payment Status", "Payment Mode",
      `${isDoctorTab ? "Receivables" : `${referrerLabel} Payable`}`, "Referral Paid", "To Pay",
      `${referrerLabel} Payment Status`, "Paid At"];

    const csvRows = [headers.join(","), ...filteredRows.map((row, idx) => {
      const { referrer, booking } = row;
      const name = isDoctorTab ? (referrer.doctorName || "") : (referrer.customerName || "");
      const phone = isDoctorTab ? (referrer.doctorPhone || "") : (referrer.customerPhone || "");
      const extra = isDoctorTab ? (referrer.doctorOrganization || "") : (referrer.customerAddress || "");
      const payStatus = isDoctorTab ? (booking?.doctorPaymentStatus || "Pending") : (booking?.customerPaymentStatus || "Pending");
      const payAt = isDoctorTab ? booking?.doctorPaymentUpdatedAt : booking?.customerPaymentUpdatedAt;
      const paidAmount = isDoctorTab ? (booking?.doctorReferralPaidAmount || 0) : (booking?.customerReferralPaidAmount || 0);
      if (!booking) return [];
      const info = getBookingPaidInfo(booking);
      const payable = getReferralPayable(referrer, booking);
      const toPayRaw = getReferralToPay(referrer, booking);
      const toPay = toPayRaw === null ? "1st Clear Payment" : toPayRaw;
      const cats = getBookingCategoryAmounts(booking);

      return [
        idx + 1,
        `"${booking.customPID || ""}"`,
        `"${formatDateTimeToDDMMYYYY(booking.createdAt)}"`,
        `"${booking.bookingType || ""}"`,
        `"${formatDateToDDMMYYYY(booking.appointmentDate || booking.date)}"`,
        `"${getSlotTiming(booking)}"`,
        `"${name.replace(/"/g, '""')}"`, `"${phone}"`, `"${extra.replace(/"/g, '""')}"`,
        `"${formatBookingCommission(booking, "service")}"`,
        `"${formatBookingCommission(booking, "pharmacy")}"`,
        `"${formatBookingCommission(booking, "lab")}"`,
        `"${formatBookingCommission(booking, "fees")}"`,
        `"${(booking.patientTitle || "")} ${(booking.patientName || "").replace(/"/g, '""')}"`,
        cats.serviceAmount, cats.pharmacyAmount, cats.labAmount, cats.feesAmount, info.final,
        `"${booking.paymentStatus || "Pending"}"`, `"${booking.paymentType || "cash"}"`,
        payable, paidAmount, `"${toPay}"`, `"${payStatus}"`,
        `"${payAt ? formatDateTimeToDDMMYYYY(payAt) : "-"}"`
      ].join(",");
    })];

    const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${referrerLabel}_Referral_OP_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredRows.length} records!`);
  };


  const openPaymentModal = (referrer, booking) => {
    if (!booking) { showToast("No booking selected", "error"); return; }

    // Referrer object me booking se QR ensure kar lein
    const modalReferrer = {
      ...referrer,
      paymentQrImage: referrer?.paymentQrImage || booking?.paymentQrImage || booking?.referralContactDetails?.paymentQrImage || "",
    };

    setSelectedReferrerForPayment(modalReferrer);
    setSelectedBookingForPayment(booking);

    const totalPayable = getReferralPayable(modalReferrer, booking);

    const currentPaymentStatusRaw = isDoctorTab
      ? (booking.doctorPaymentStatus || "Pending")
      : (booking.customerPaymentStatus || "Pending");
    const currentPaymentStatus = currentPaymentStatusRaw === "Due" ? "Pending" : currentPaymentStatusRaw;

    // ✅ Default: "Select Payment Type" / "Select Payment Status" (user khud chunega).
    // Status sirf tab pre-select jo pehle se Paid/Partial save ho.
    // ✅ Payment Type sirf tab pre-fill jab referral payment (customer/doctor) already "Paid" ho; warna "Select Payment Type"
    const savedMode = (booking.paymentType || "").toString().toLowerCase();
    const validMode = PAYMENT_MODE_OPTIONS.some((o) => o.value === savedMode) ? savedMode : "";
    setNewPaymentMode(currentPaymentStatus === "Paid" ? validMode : "");
    setNewPaymentStatus(currentPaymentStatus === "Pending" ? "" : currentPaymentStatus);

    const currentPaidAmount = isDoctorTab ? (booking.doctorReferralPaidAmount || 0) : (booking.customerReferralPaidAmount || 0);
    let initialAmount = currentPaidAmount;
    if (currentPaymentStatus === "Paid") initialAmount = totalPayable;
    setNewPaidAmount(String(totalPayable || 0));
    setShowPaymentModal(true);
  };



  const closePaymentModal = () => {
    setShowPaymentModal(false);
    setSelectedReferrerForPayment(null);
    setSelectedBookingForPayment(null);
    setNewPaymentStatus("");
    setNewPaymentMode("");
    setNewPaidAmount("");
  };

  const handleSavePaymentStatus = async () => {
    if (!selectedBookingForPayment) { showToast("No booking selected", "error"); return; }
    if (!newPaymentMode) { showToast("Please select payment mode", "error"); return; }
    if (!newPaymentStatus) { showToast("Please select payment status", "error"); return; }

    setSavingPayment(true);
    try {
      const endpoint = isDoctorTab
        ? `${BOOKINGS_API}/updatedoctorpayment/${selectedBookingForPayment._id}`
        : `${BOOKINGS_API}/updatecustomerpayment/${selectedBookingForPayment._id}`;

      const paidAmount = Number(newPaidAmount) || 0;
      const payload = isDoctorTab
        ? { doctorPaymentStatus: newPaymentStatus, doctorReferralPaidAmount: paidAmount, paymentType: newPaymentMode }
        : { customerPaymentStatus: newPaymentStatus, customerReferralPaidAmount: paidAmount, paymentType: newPaymentMode };

      const res = await api.put(endpoint, payload);
      if (res.data?.success || res.status === 200) {
        const updatedBooking = res.data?.data;
        setBookings((prev) => prev.map((b) => {
          if (b._id !== selectedBookingForPayment._id) return b;
          if (updatedBooking && updatedBooking._id) return { ...b, ...updatedBooking };
          return {
            ...b,
            paymentType: newPaymentMode,
            ...(isDoctorTab
              ? { doctorPaymentStatus: newPaymentStatus, doctorReferralPaidAmount: paidAmount, doctorPaymentUpdatedAt: new Date().toISOString() }
              : { customerPaymentStatus: newPaymentStatus, customerReferralPaidAmount: paidAmount, customerPaymentUpdatedAt: new Date().toISOString() }),
          };
        }));
        const label = isDoctorTab ? "Doctor" : "Customer";
        showToast(`✅ ${label} payment updated (${newPaymentStatus} • ${newPaymentMode})!`, "success");
        closePaymentModal();
      } else {
        showToast(res.data?.message || "Failed to update", "error");
      }
    } catch (err) {
      console.error("❌ Payment update error:", err);
      showToast(err.response?.data?.message || "Failed to update payment", "error");
    } finally {
      setSavingPayment(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setReferrerFilter("All");
    setCurrentPage(1);
    setActiveCardFilter("all");
    setStatusFilter("All");
  };

  const referrerLabel = isDoctorTab ? "Doctor" : "Customer";
  const referrerLabelPlural = isDoctorTab ? "Doctors" : "Customers";
  const avatarBg = isDoctorTab ? "bg-purple-500" : "bg-indigo-500";
  const avatarText = isDoctorTab ? "text-purple-800" : "text-indigo-800";
  const payableTextColor = isDoctorTab ? "text-purple-700" : "text-indigo-700";
  const payableBgColor = isDoctorTab ? "bg-purple-50" : "bg-indigo-50";
  const payableBorderColor = isDoctorTab ? "border-purple-200" : "border-indigo-200";
  const statPayableColor = isDoctorTab ? "text-purple-700" : "text-indigo-700";
  const headerAccent = isDoctorTab ? "text-purple-600" : "text-indigo-600";

  const fmt = (n) => `₹${Math.round(Number(n) || 0).toLocaleString("en-IN")}`;

  const CategoryPayableList = ({ booking }) => {
    const payable = getCategoryWisePayable(booking);
    const rateMap = getCategoryRateMap(booking);
    const baseAmounts = getBookingCategoryAmounts(booking);
    const baseKeyMap = { service: "serviceAmount", pharmacy: "pharmacyAmount", lab: "labAmount", fees: "feesAmount" };
    const categories = ["service", "pharmacy", "lab", "fees"];
    const activeCategories = categories.filter((c) => (Number(baseAmounts[baseKeyMap[c]]) || 0) > 0);

    if (activeCategories.length === 0) {
      return <span className="text-[10px] text-gray-400 italic">—</span>;
    }

    return (
      <div className="flex flex-col gap-1">
        {activeCategories.map((cat) => {
          const meta = CATEGORY_META[cat];
          const Icon = meta.icon;
          const rate = rateMap[cat];
          const netBase = Number(baseAmounts[baseKeyMap[cat]]) || 0;
          const grossBase = booking[`${cat}Gross`] != null ? Number(booking[`${cat}Gross`]) || 0 : netBase;
          const discGiven = Number(booking[`${cat}DiscountGiven`]) || 0;
          const base = grossBase;
          const pay = Number(payable[cat]) || 0;
          return (
            <div key={cat} className={`flex items-center justify-between gap-2 px-2 py-0.5 rounded border ${meta.bg} ${meta.border} text-[10px] ${meta.text}`}>
              <span className="font-semibold whitespace-nowrap flex items-center gap-1">
                <Icon className="text-[9px]" /> {meta.label}:
                <span className="text-[9px] opacity-75 font-normal">({rate.type === "₹" ? `₹${rate.value}` : `${rate.value}%`})</span>
              </span>
              <span className="font-bold whitespace-nowrap">
                <span className="text-[9px] opacity-70 font-normal">₹{base}{discGiven > 0 ? ` − ₹${discGiven} disc` : ""} → </span>₹{pay}
              </span>
            </div>
          );
        })}
        <div className={`flex items-center justify-between gap-2 px-2 py-0.5 rounded border-2 ${payableBorderColor} ${payableBgColor}`}>
          <span className={`text-[10px] font-bold uppercase ${payableTextColor}`}>Total:</span>
          <span className={`text-[11px] font-extrabold ${statPayableColor}`}>₹{Number(booking.partnerPayable) || 0}</span>
        </div>
      </div>
    );
  };

  const ReferrerTotalBreakdown = ({ referrer }) => {
    const refBookings = getBookingsForReferral(referrer);
    let totalService = 0, totalPharmacy = 0, totalLab = 0, totalFees = 0;
    refBookings.forEach((b) => {
      totalService += Number(b.servicePayable) || 0;
      totalPharmacy += Number(b.pharmacyPayable) || 0;
      totalLab += Number(b.labPayable) || 0;
      totalFees += Number(b.feesPayable) || 0;
    });
    const grand = totalService + totalPharmacy + totalLab + totalFees;

    const rateMap = {
      service: { value: Number(referrer.serviceCommission ?? referrer.clinicCommission) || 0, type: referrer.serviceCommissionType || referrer.clinicCommissionType || "%" },
      pharmacy: { value: Number(referrer.pharmacyCommission) || 0, type: referrer.pharmacyCommissionType || "%" },
      lab: { value: Number(referrer.labCommission) || 0, type: referrer.labCommissionType || "%" },
      fees: { value: Number(referrer.feesCommission) || 0, type: referrer.feesCommissionType || "%" },
    };

    const values = { service: totalService, pharmacy: totalPharmacy, lab: totalLab, fees: totalFees };

    return (
      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-2">
          {["service", "pharmacy", "lab", "fees"].map((cat) => {
            const meta = CATEGORY_META[cat];
            const Icon = meta.icon;
            const rate = rateMap[cat];
            return (
              <div key={cat} className={`${meta.bg} p-3 rounded-lg border ${meta.border}`}>
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-[10px] font-bold ${meta.text} uppercase flex items-center gap-1`}>
                    <Icon className="text-[10px]" /> {meta.label}
                  </span>
                  <span className={`text-[9px] font-bold ${meta.text} bg-white px-1.5 py-0.5 rounded border ${meta.border}`}>
                    {rate.type === "₹" ? `₹${rate.value}` : `${rate.value}%`}
                  </span>
                </div>
                <div className={`text-lg font-extrabold ${meta.text}`}>₹{Math.round(values[cat]).toLocaleString("en-IN")}</div>
              </div>
            );
          })}
        </div>
        <div className={`p-3 rounded-lg border-2 ${payableBorderColor} ${payableBgColor} flex items-center justify-between`}>
          <div className="flex items-center gap-2">
            <FiAward className={`w-4 h-4 ${statPayableColor}`} />
            <span className={`text-xs font-bold uppercase ${payableTextColor}`}>Total {referrerLabel} Payable</span>
          </div>
          <span className={`text-2xl font-extrabold ${statPayableColor}`}>₹{Math.round(grand).toLocaleString("en-IN")}</span>
        </div>
        {(() => {
          let totalPaid = 0;
          refBookings.forEach((b) => {
            totalPaid += isDoctorTab ? Number(b.doctorReferralPaidAmount) || 0 : Number(b.customerReferralPaidAmount) || 0;
          });
          const totalToPay = Math.max(0, grand - totalPaid);
          const isGrandZero = grand <= 0;
          return (
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-emerald-50 p-2 rounded-lg border border-emerald-200 text-center">
                <div className="text-[9px] font-bold text-emerald-600 uppercase">Already Paid</div>
                <div className="text-base font-extrabold text-emerald-800">₹{Math.round(totalPaid).toLocaleString("en-IN")}</div>
              </div>
              <div className={`p-2 rounded-lg border text-center ${isGrandZero ? "bg-indigo-50 border-indigo-200" : totalToPay > 0 ? "bg-red-50 border-red-200" : "bg-emerald-50 border-emerald-200"}`}>
                <div className={`text-[9px] font-bold uppercase ${isGrandZero ? "text-indigo-600" : totalToPay > 0 ? "text-red-600" : "text-emerald-600"}`}>
                  Remaining To Pay
                </div>
                <div className={`text-base font-extrabold ${isGrandZero ? "text-indigo-700" : totalToPay > 0 ? "text-red-700" : "text-emerald-700"}`}>
                  {isGrandZero ? `Update ${referrerLabel}` : totalToPay > 0 ? `₹${Math.round(totalToPay).toLocaleString("en-IN")}` : "✓ Settled"}
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    );
  };

  return (
  <div
    className="emp-dash op-font"
    style={{
      fontFamily:
        "'Segoe UI WestEuropean', 'Segoe UI', Quicksand, -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', sans-serif",
    }}
  >
    {/* ✅ OP Management jaisa SAME font/size: Segoe UI stack, 14px, weight 400, color rgb(50,49,48); table header 14px/600 */}
    <style>{`
      .op-font, .op-font *:not(svg):not(svg *) {
        font-family: "Segoe UI WestEuropean", "Segoe UI", Quicksand, -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", sans-serif !important;
        -webkit-font-smoothing: antialiased !important;
        font-size: var(--op-fs, 14px) !important;
        font-weight: 400 !important;
        letter-spacing: normal !important;
      }
      .op-font { color: rgb(50, 49, 48); --op-fs: 14px; /* ← poore page ka font size yahin se badlo */ }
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
          <div className={`fixed top-5 right-5 z-[99999] flex items-center gap-3 px-5 py-1 rounded-xl shadow-xl text-white ${toast.type === "error" ? "bg-red-600" : toast.type === "info" ? "bg-cyan-600" : "bg-emerald-600"}`}>
            {toast.type === "error" ? <FiXCircle className="w-5 h-5" /> : <FiCheckCircle className="w-5 h-5" />}
            <span className="font-medium text-sm">{toast.message}</span>
          </div>
        )}

        {/* TABS */}
        <div className="flex items-center gap-2 mb-4 border-b-2 border-gray-200 overflow-x-auto">
          <button onClick={() => handleTabChange("customer")} className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold whitespace-nowrap border-b-2 transition-all cursor-pointer ${activeTab === "customer" ? "border-indigo-600 text-indigo-700" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
            <FaUser className="w-4 h-4" /> Customer
          </button>
          <button onClick={() => handleTabChange("doctor")} className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold whitespace-nowrap border-b-2 transition-all cursor-pointer ${activeTab === "doctor" ? "border-purple-600 text-purple-700" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
            <FaUserMd className="w-4 h-4" /> Doctor
          </button>
        </div>

        {/* ROW 1 */}
        <div className="hidden lg:grid grid-cols-3 items-center gap-2 mb-3">
          <div className="flex items-center">
          </div>
          <div className="flex items-center justify-center gap-2">
            <div className="relative flex-shrink-0">
              <FaSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
              <input type="text" placeholder="Search PID, Name..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-[160px] pl-8 pr-2 py-2 text-xs border border-gray-300 bg-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
            </div>
            <div className="flex items-center gap-0.5 bg-gray-100 p-1 rounded-lg border border-gray-200">
              {TIME_FILTER_OPTIONS.map((opt) => (
                <button key={opt.value} onClick={() => handleTimeFilterChange(opt.value)}
                  className={`px-2.5 py-1.5 text-[11px] font-bold rounded-md transition-all whitespace-nowrap cursor-pointer ${timeFilter === opt.value ? "bg-blue-600 text-white shadow-sm" : "text-gray-600 hover:bg-white hover:text-gray-900"}`}
                  title={opt.label}>{opt.label}</button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-1.5 justify-end">
            <button onClick={downloadCSV} className="flex items-center gap-1.5 h-9 px-3 text-xs font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 whitespace-nowrap shadow-sm cursor-pointer">
              <FiDownload className="w-3.5 h-3.5" /> Export CSV
            </button>
          </div>
        </div>

        {/* ROW 2 — Filters */}
        {showRevenueBreakdown && (
          <div className="hidden lg:flex items-center gap-1.5 flex-nowrap mb-3">
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-9 px-2 text-xs border border-gray-300 bg-white rounded-lg flex-shrink-0 cursor-pointer">
              <option value="All">All Payment</option>
              <option value="Partial">Partial</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
            </select>
            <select value={bookingTypeFilter} onChange={(e) => setBookingTypeFilter(e.target.value)} className="h-9 px-2 text-xs border border-gray-300 bg-white rounded-lg flex-shrink-0 cursor-pointer">
              {BOOKING_TYPE_OPTIONS.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
            <select value={doctorFilter} onChange={(e) => setDoctorFilter(e.target.value)} className="h-9 px-2 text-xs border border-gray-300 bg-white rounded-lg max-w-[110px] truncate flex-shrink-0 cursor-pointer">
              <option value="All">All Doctors</option>
              {getUniqueDoctors().map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <select value={revenueCategoryFilter} onChange={(e) => setRevenueCategoryFilter(e.target.value)} className="h-9 px-2 text-xs border border-gray-300 bg-white rounded-lg flex-shrink-0 cursor-pointer">
              {REVENUE_CATEGORY_OPTIONS.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
            <select value={paymentTypeFilter} onChange={(e) => setPaymentTypeFilter(e.target.value)} className="h-9 px-2 text-xs border border-gray-300 bg-white rounded-lg flex-shrink-0 cursor-pointer">
              {PAYMENT_TYPE_FILTER_OPTIONS.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
            <select value={referrerFilter} onChange={(e) => setReferrerFilter(e.target.value)} className="h-9 px-2 text-xs border border-gray-300 bg-white rounded-lg max-w-[140px] truncate flex-shrink-0 cursor-pointer">
              <option value="All">All {referrerLabelPlural}</option>
              {uniqueReferrers.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>

            <div className="relative flex-shrink-0">
              <button
                data-btn="reg"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const popupWidth = 340;
                  const left = Math.min(rect.left, window.innerWidth - popupWidth - 20);
                  setRegPopupPos({ top: rect.bottom + 6, left });
                  setShowRegDatePopup(!showRegDatePopup);
                  setShowApptDatePopup(false);
                }}
                className={`flex items-center gap-1.5 h-9 px-2.5 text-xs font-semibold rounded-lg border transition-all whitespace-nowrap cursor-pointer ${(fromDate || toDate) ? "border-blue-500 text-blue-700 bg-blue-50 ring-2 ring-blue-500/10" : "border-gray-300 text-gray-700 bg-white hover:bg-gray-50"}`}
              >
                <FaCalendarAlt className="w-3 h-3" />
                <span>
                  {!fromDate && !toDate ? "Reg Date"
                    : fromDate && toDate ? `${fromDate.slice(8, 10)}/${fromDate.slice(5, 7)} – ${toDate.slice(8, 10)}/${toDate.slice(5, 7)}`
                      : fromDate ? `From ${fromDate.slice(8, 10)}/${fromDate.slice(5, 7)}`
                        : `To ${toDate.slice(8, 10)}/${toDate.slice(5, 7)}`}
                </span>
                {(fromDate || toDate) && (
                  <span onClick={(e) => { e.stopPropagation(); setFromDate(""); setToDate(""); }} className="ml-0.5 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] flex items-center justify-center hover:bg-red-600 cursor-pointer">✕</span>
                )}
              </button>
              <DateRangePopup
                isOpen={showRegDatePopup}
                position={regPopupPos}
                fromDate={fromDate}
                toDate={toDate}
                onFromChange={setFromDate}
                onToChange={setToDate}
                onClear={() => { setFromDate(""); setToDate(""); }}
                onClose={() => setShowRegDatePopup(false)}
                dataAttr="reg"
              />
            </div>

            <div className="relative flex-shrink-0">
              <button
                data-btn="appt"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const popupWidth = 340;
                  const left = Math.min(rect.left, window.innerWidth - popupWidth - 20);
                  setApptPopupPos({ top: rect.bottom + 6, left });
                  setShowApptDatePopup(!showApptDatePopup);
                  setShowRegDatePopup(false);
                }}
                className={`flex items-center gap-1.5 h-9 px-2.5 text-xs font-semibold rounded-lg border transition-all whitespace-nowrap cursor-pointer ${(apptFromDate || apptToDate) ? "border-blue-500 text-blue-700 bg-blue-50 ring-2 ring-blue-500/10" : "border-gray-300 text-gray-700 bg-white hover:bg-gray-50"}`}
              >
                <FaCalendarAlt className="w-3 h-3" />
                <span>
                  {!apptFromDate && !apptToDate ? "Appt Date"
                    : apptFromDate && apptToDate ? `${apptFromDate.slice(8, 10)}/${apptFromDate.slice(5, 7)} – ${apptToDate.slice(8, 10)}/${apptToDate.slice(5, 7)}`
                      : apptFromDate ? `From ${apptFromDate.slice(8, 10)}/${apptFromDate.slice(5, 7)}`
                        : `To ${apptToDate.slice(8, 10)}/${apptToDate.slice(5, 7)}`}
                </span>
                {(apptFromDate || apptToDate) && (
                  <span onClick={(e) => { e.stopPropagation(); setApptFromDate(""); setApptToDate(""); }} className="ml-0.5 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] flex items-center justify-center hover:bg-red-600 cursor-pointer">✕</span>
                )}
              </button>
              <DateRangePopup
                isOpen={showApptDatePopup}
                position={apptPopupPos}
                fromDate={apptFromDate}
                toDate={apptToDate}
                onFromChange={setApptFromDate}
                onToChange={setApptToDate}
                onClear={() => { setApptFromDate(""); setApptToDate(""); }}
                onClose={() => setShowApptDatePopup(false)}
                dataAttr="appt"
              />
            </div>

            <input type="month" value={selectedMonth} onChange={(e) => { setSelectedMonth(e.target.value); setFromDate(""); setToDate(""); setTimeFilter("All"); }} className="h-9 px-2 text-xs border border-gray-300 bg-white rounded-lg w-[110px] flex-shrink-0 cursor-pointer" title="Appointment month" />
            {hasActiveFilters && (
              <button onClick={clearFilters} className="flex items-center gap-1 h-9 px-2.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 flex-shrink-0 cursor-pointer">
                <FiTrash2 className="w-3 h-3 text-red-500" /> Clear
              </button>
            )}
          </div>
        )}

        {/* MOBILE HEADER */}
        <div className="lg:hidden flex items-center justify-between gap-2 flex-wrap mb-3">
          <div className="flex items-baseline gap-2">
            <div className="emp-dash__date-pill text-[10px] px-2 py-1">
              {isDoctorTab ? <FaUserMd className={`w-3 h-3 ${headerAccent}`} /> : <FaUser className={`w-3 h-3 ${headerAccent}`} />}
              <span>{activeReferrals.length}{isDoctorTab ? "D" : "C"} • {stats.totalBookings}B</span>
            </div>
          </div>
          <button onClick={() => setShowMobileFilters(!showMobileFilters)} className="flex items-center gap-1 px-2 py-1 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg cursor-pointer">
            <FiFilter className="w-3 h-3" /> Filters
          </button>
        </div>

        <div className="lg:hidden mb-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {TIME_FILTER_OPTIONS.map((opt) => (
              <button key={opt.value} onClick={() => handleTimeFilterChange(opt.value)}
                className={`px-4 py-2.5 text-xs font-bold rounded-lg border transition-all whitespace-nowrap flex-shrink-0 cursor-pointer ${timeFilter === opt.value ? "bg-blue-600 text-white border-blue-600 shadow-sm" : "bg-white text-gray-600 border-gray-300"}`}>{opt.label}</button>
            ))}
          </div>
        </div>

        {showMobileFilters && (
          <div className="lg:hidden mb-4 p-4 bg-white rounded-xl border border-gray-200 space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Search PID, Name, Phone</label>
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-300 rounded-lg cursor-pointer" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg cursor-pointer">
                <option value="All">All Status</option><option value="Partial">Partial</option><option value="Paid">Paid</option><option value="Pending">Pending</option>
              </select>
              <select value={referrerFilter} onChange={(e) => setReferrerFilter(e.target.value)} className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg cursor-pointer">
                <option value="All">All {referrerLabelPlural}</option>
                {uniqueReferrers.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Booking Type</label>
              <select value={bookingTypeFilter} onChange={(e) => setBookingTypeFilter(e.target.value)} className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg cursor-pointer">
                {BOOKING_TYPE_OPTIONS.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select value={revenueCategoryFilter} onChange={(e) => setRevenueCategoryFilter(e.target.value)} className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg cursor-pointer">
                {REVENUE_CATEGORY_OPTIONS.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
              </select>
              <select value={paymentTypeFilter} onChange={(e) => setPaymentTypeFilter(e.target.value)} className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg cursor-pointer">
                {PAYMENT_TYPE_FILTER_OPTIONS.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Registered Date</label>
              <div className="grid grid-cols-2 gap-2">
                <input type="date" value={fromDate} onChange={(e) => { setFromDate(e.target.value); if (e.target.value) setSelectedMonth(""); }} className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg cursor-pointer" />
                <input type="date" value={toDate} onChange={(e) => { setToDate(e.target.value); if (e.target.value) setSelectedMonth(""); }} className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg cursor-pointer" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Appointment Date</label>
              <div className="grid grid-cols-2 gap-2">
                <input type="date" value={apptFromDate} onChange={(e) => { setApptFromDate(e.target.value); if (e.target.value) { setSelectedMonth(""); setTimeFilter("All"); } }} className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg cursor-pointer" />
                <input type="date" value={apptToDate} onChange={(e) => { setApptToDate(e.target.value); if (e.target.value) { setSelectedMonth(""); setTimeFilter("All"); } }} className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg cursor-pointer" />
              </div>
            </div>
            <input type="month" value={selectedMonth} onChange={(e) => { setSelectedMonth(e.target.value); setFromDate(""); setToDate(""); setTimeFilter("All"); }} className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg cursor-pointer" />
            <div className="pt-3 border-t border-gray-200 flex gap-2">
              <button onClick={downloadCSV} disabled={!filteredRows.length} className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-white bg-green-600 rounded-lg disabled:opacity-50 cursor-pointer"><FiDownload className="w-4 h-4" /> Export</button>
              <button onClick={fetchAllData} className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg cursor-pointer"><FiRefreshCw className="w-4 h-4" /> Refresh</button>
            </div>
            {hasActiveFilters && (
              <button onClick={clearFilters} className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg cursor-pointer">
                <FiTrash2 className="w-4 h-4 text-red-500" /> Clear All
              </button>
            )}
          </div>
        )}

        {/* REVENUE BREAKDOWN */}
        <div className="mb-6 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-4 py-1 bg-gradient-to-r from-indigo-50 to-blue-50 border-b border-gray-200">
            <div className="flex items-center gap-2">
              <FaRupeeSign className="text-indigo-600 w-5 h-5" />
              <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Revenue Breakdown</h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-indigo-700 bg-white px-3 py-1 rounded-full border border-indigo-200">
                {filteredRows.filter((r) => r.booking).length} bookings
              </span>
              <button
                onClick={() => setShowRevenueBreakdown(!showRevenueBreakdown)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-indigo-700 bg-white border border-indigo-300 rounded-lg hover:bg-indigo-50 shadow-sm transition-colors cursor-pointer"
              >
                {showRevenueBreakdown ? <FiChevronUp className="w-3.5 h-3.5" /> : <FiChevronDown className="w-3.5 h-3.5" />}
                {showRevenueBreakdown ? "Hide" : "Show"}
              </button>
            </div>
          </div>
          {showRevenueBreakdown && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3 p-3">
              {/* SERVICE */}
              <div className="rounded-lg p-4 border border-blue-200 bg-blue-50 min-h-[120px] flex flex-col justify-between">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-blue-700 uppercase">
                    <FaServicestack className="text-xs" /> Service Revenue
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[11px] font-bold text-blue-600 leading-tight">FootFall: {categoryRevenue.service.footFall}</span>
                    <span className="text-xl font-extrabold text-blue-800">{fmt(categoryRevenue.service.total)}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-bold">
                  <span className="text-emerald-700 whitespace-nowrap">Cash: {fmt(categoryRevenue.service.cash)}</span>
                  <span className="text-cyan-700 whitespace-nowrap">Online: {fmt(categoryRevenue.service.online)}</span>
                  <span className="text-amber-700 whitespace-nowrap">Wallet: {fmt(categoryRevenue.service.wallet)}</span>
                  <span className="text-red-600 whitespace-nowrap">Pending: {fmt(categoryRevenue.service.pending)}</span>
                </div>
              </div>
              {/* LAB */}
              <div className="rounded-lg p-4 border border-purple-200 bg-purple-50 min-h-[120px] flex flex-col justify-between">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-purple-700 uppercase">
                    <FaFlask className="text-xs" /> Lab Revenue
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[11px] font-bold text-purple-600 leading-tight">FootFall: {categoryRevenue.lab.footFall}</span>
                    <span className="text-xl font-extrabold text-purple-800">{fmt(categoryRevenue.lab.total)}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-bold">
                  <span className="text-emerald-700 whitespace-nowrap">Cash: {fmt(categoryRevenue.lab.cash)}</span>
                  <span className="text-cyan-700 whitespace-nowrap">Online: {fmt(categoryRevenue.lab.online)}</span>
                  <span className="text-amber-700 whitespace-nowrap">Wallet: {fmt(categoryRevenue.lab.wallet)}</span>
                  <span className="text-red-600 whitespace-nowrap">Pending: {fmt(categoryRevenue.lab.pending)}</span>
                </div>
              </div>
              {/* PHARMACY */}
              <div className="rounded-lg p-4 border border-green-200 bg-green-50 min-h-[120px] flex flex-col justify-between">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-green-700 uppercase">
                    <FaPills className="text-xs" /> Pharmacy Revenue
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[11px] font-bold text-green-600 leading-tight">FootFall: {categoryRevenue.pharmacy.footFall}</span>
                    <span className="text-xl font-extrabold text-green-800">{fmt(categoryRevenue.pharmacy.total)}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-bold">
                  <span className="text-emerald-700 whitespace-nowrap">Cash: {fmt(categoryRevenue.pharmacy.cash)}</span>
                  <span className="text-cyan-700 whitespace-nowrap">Online: {fmt(categoryRevenue.pharmacy.online)}</span>
                  <span className="text-amber-700 whitespace-nowrap">Wallet: {fmt(categoryRevenue.pharmacy.wallet)}</span>
                  <span className="text-red-600 whitespace-nowrap">Pending: {fmt(categoryRevenue.pharmacy.pending)}</span>
                </div>
              </div>
              {/* FEES */}
              <div className="rounded-lg p-4 border border-amber-200 bg-amber-50 min-h-[120px] flex flex-col justify-between">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 uppercase">
                    <FaMoneyBillWave className="text-xs" /> Fees Revenue
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[11px] font-bold text-amber-600 leading-tight">FootFall: {categoryRevenue.fees.footFall}</span>
                    <span className="text-xl font-extrabold text-amber-800">{fmt(categoryRevenue.fees.total)}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-bold">
                  <span className="text-emerald-700 whitespace-nowrap">Cash: {fmt(categoryRevenue.fees.cash)}</span>
                  <span className="text-cyan-700 whitespace-nowrap">Online: {fmt(categoryRevenue.fees.online)}</span>
                  <span className="text-amber-700 whitespace-nowrap">Wallet: {fmt(categoryRevenue.fees.wallet)}</span>
                  <span className="text-red-600 whitespace-nowrap">Pending: {fmt(categoryRevenue.fees.pending)}</span>
                </div>
              </div>
              {/* TOTAL REVENUE */}
              <div className="rounded-lg p-4 border border-slate-300 bg-slate-50 min-h-[120px] flex flex-col justify-between">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase">
                    <FaRupeeSign className="text-xs" /> Total Revenue
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[11px] font-bold text-slate-600 leading-tight">FootFall: {categoryRevenue.grandFootFall}</span>
                    <span className="text-xl font-extrabold text-slate-900">{fmt(categoryRevenue.grandTotal)}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-bold">
                  <span className="text-blue-700 whitespace-nowrap">Svc: {fmt(categoryRevenue.service.total)}</span>
                  <span className="text-purple-700 whitespace-nowrap">Lab: {fmt(categoryRevenue.lab.total)}</span>
                  <span className="text-green-700 whitespace-nowrap">Pharm: {fmt(categoryRevenue.pharmacy.total)}</span>
                  <span className="text-amber-700 whitespace-nowrap">Fees: {fmt(categoryRevenue.fees.total)}</span>
                </div>
              </div>
              {/* TOTAL PAYABLE */}
              <div className="rounded-lg p-4 border border-rose-300 bg-rose-50 min-h-[120px] flex flex-col justify-between">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-rose-700 uppercase">
                    <FaHandHoldingUsd className="text-xs" /> Total Payable
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[11px] font-bold text-rose-600 leading-tight">Referral</span>
                    <span className="text-xl font-extrabold text-rose-800">{fmt(categoryRevenue.grandReferralPayable)}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-bold">
                  <span className="text-blue-700 whitespace-nowrap">Svc: {fmt(categoryRevenue.service.referralPayable)}</span>
                  <span className="text-purple-700 whitespace-nowrap">Lab: {fmt(categoryRevenue.lab.referralPayable)}</span>
                  <span className="text-green-700 whitespace-nowrap">Pharm: {fmt(categoryRevenue.pharmacy.referralPayable)}</span>
                  <span className="text-amber-700 whitespace-nowrap">Fees: {fmt(categoryRevenue.fees.referralPayable)}</span>
                </div>
              </div>
              {/* REFERRAL PAYOUT % */}
              <div className="rounded-lg p-4 border border-fuchsia-300 bg-fuchsia-50 min-h-[120px] flex flex-col justify-between">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-fuchsia-700 uppercase">
                    <FiAward className="text-xs" />Payout %
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[11px] font-bold text-fuchsia-600 leading-tight">of Revenue</span>
                    <span className="text-xl font-extrabold text-fuchsia-800">{categoryRevenue.referralPayoutPct}%</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-bold">
                  <span className="text-slate-600 whitespace-nowrap">Booking: {fmt(categoryRevenue.grandTotal)}</span>
                  <span className="text-rose-700 whitespace-nowrap">Payable: {fmt(categoryRevenue.grandReferralPayable)}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* STATS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
          <div className={`emp-dash__stat cursor-pointer hover:shadow-md transition-all ${activeCardFilter === "all" ? "ring-2 ring-blue-500/20 border-blue-400" : ""}`} onClick={() => handleCardClick("all")}>
            <div className="emp-dash__stat-top"><span className="emp-dash__stat-label">Total {referrerLabelPlural}</span><div className="emp-dash__stat-icon emp-dash__stat-icon--rate"><FiUsers /></div></div>
            <div className="emp-dash__stat-value">{stats.totalReferrers}</div>
            <div className="emp-dash__stat-meta">{stats.totalBookings} bookings</div>
          </div>
          <div className={`emp-dash__stat cursor-pointer hover:shadow-md transition-all ${activeCardFilter === "Paid" ? "ring-2 ring-emerald-500/20 border-emerald-400" : ""}`} onClick={() => handleCardClick("Paid")}>
            <div className="emp-dash__stat-top"><span className="emp-dash__stat-label">Paid</span><div className="emp-dash__stat-icon emp-dash__stat-icon--present"><FiUserCheck /></div></div>
            <div className="emp-dash__stat-value text-emerald-600">{stats.paidCount}</div>
            <div className="emp-dash__stat-meta">completed payments</div>
          </div>
          <div className={`emp-dash__stat cursor-pointer hover:shadow-md transition-all ${activeCardFilter === "Partial" ? "ring-2 ring-amber-500/20 border-amber-400" : ""}`} onClick={() => handleCardClick("Partial")}>
            <div className="emp-dash__stat-top"><span className="emp-dash__stat-label">Partial</span><div className="emp-dash__stat-icon emp-dash__stat-icon--rate"><FaClock /></div></div>
            <div className="emp-dash__stat-value text-amber-600">{stats.partialCount}</div>
            <div className="emp-dash__stat-meta">partially paid</div>
          </div>
          <div className={`emp-dash__stat cursor-pointer hover:shadow-md transition-all ${activeCardFilter === "Pending" ? "ring-2 ring-red-500/20 border-red-400" : ""}`} onClick={() => handleCardClick("Pending")}>
            <div className="emp-dash__stat-top"><span className="emp-dash__stat-label">Pending</span><div className="emp-dash__stat-icon emp-dash__stat-icon--late"><FiXCircle /></div></div>
            <div className="emp-dash__stat-value text-red-500">{stats.pendingCount}</div>
            <div className="emp-dash__stat-meta">pending payments</div>
          </div>
        </div>

        {/* TABLE / CARDS */}
        <div className="emp-dash__card -mx-2 sm:-mx-4 lg:-mx-6 !rounded-none">
          {loading ? (
            <div className="py-12 text-center">
              <FiRefreshCw className={`w-8 h-8 ${headerAccent} animate-spin mx-auto mb-3`} />
              <p className="text-sm text-gray-500">Loading {referrerLabel.toLowerCase()} referral OP records...</p>
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="py-12 text-center">
              {isDoctorTab ? <FaUserMd className="w-12 h-12 text-gray-300 mx-auto mb-3" /> : <FaUser className="w-12 h-12 text-gray-300 mx-auto mb-3" />}
              <h3 className="text-base font-bold text-gray-700">No {referrerLabel} Referral OP Records</h3>
              <p className="text-xs text-gray-500 mt-1 mb-4">
                {flatRows.length === 0 ? `No bookings from referred ${referrerLabelPlural.toLowerCase()} yet.` : "No records match your filters."}
              </p>
              {hasActiveFilters && <button onClick={clearFilters} className="px-4 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg cursor-pointer">Clear Filters</button>}
            </div>
          ) : (
            <>
              <div className="hidden lg:block overflow-x-auto">
                <table className="emp-dash__table op-ref-table [&_tbody_td]:border-b [&_tbody_td]:border-slate-200">
                  <thead>
                    <tr>
                      <th style={{ width: "35px", textAlign: "center" }}>#</th>
                      <th style={{ textAlign: "center", minWidth: "90px" }}>PID</th>
                      <th style={{ textAlign: "center", minWidth: "110px" }}>Created At</th>
                      <th>Referred By {referrerLabel}</th>
                      <th>Patient</th>
                      <th style={{ textAlign: "center", minWidth: "140px" }}>Booking / Slot</th>
                      <th style={{ textAlign: "center", minWidth: "130px" }}>Amount</th>
                      <th style={{ textAlign: "center" }}>Total</th>
                      <th style={{ textAlign: "center" }}>Payment Status</th>
                      <th style={{ textAlign: "center", minWidth: "180px" }}>{isDoctorTab ? "Receivables" : `${referrerLabel} Payable`}</th>
                      <th style={{ textAlign: "center" }}>To Pay</th>
                      <th style={{ textAlign: "center" }}>{referrerLabel} Pay Status</th>
                      <th style={{ textAlign: "center", minWidth: "110px" }}>Paid At</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentRows.map((row, idx) => {
                      const { referrer, booking } = row;
                      if (!booking) return null;
                      const name = isDoctorTab ? (referrer.doctorName || "N/A") : (referrer.customerName || "N/A");
                      const subInfo = isDoctorTab ? (referrer.doctorOrganization || "-") : (referrer.customerPhone || "-");
                      const info = getBookingPaidInfo(booking);
                      const paymentColors = getPaymentStatusColors(booking.paymentStatus);
                      const payStatusRaw = isDoctorTab ? (booking.doctorPaymentStatus || "Pending") : (booking.customerPaymentStatus || "Pending");
                      const payStatus = payStatusRaw === "Due" ? "Pending" : payStatusRaw;
                      const payColors = getPaymentStatusColors(payStatus);
                      const cats = getBookingCategoryAmounts(booking);
                      const payAt = isDoctorTab ? booking.doctorPaymentUpdatedAt : booking.customerPaymentUpdatedAt;
                      const bookingTypeInfo = getBookingType(booking);
                      const BookingTypeIcon = bookingTypeInfo.icon;
                      const slotTiming = getSlotTiming(booking);
                      const toPay = getReferralToPay(referrer, booking);
                      const isTotalZero = (Number(booking.partnerPayable) || 0) <= 0;

                      return (
                        <tr key={booking._id} className={`hover:${isDoctorTab ? "bg-purple-50/30" : "bg-indigo-50/30"}`}>
                          <td className="px-2 py-1 text-center text-slate-500 text-[11px]">{indexOfFirstItem + idx + 1}</td>
                          <td className="px-3 py-1 text-center whitespace-nowrap">
                          {booking.customPID ? (
  <span className="inline-block text-[10px] font-bold font-mono text-slate-700">
    {booking.customPID}
  </span>
) : (
  <span className="text-[10px] text-gray-400 italic">—</span>
)}
                          </td>
                          <td className="px-3 py-1 text-center whitespace-nowrap">
                            <div className="font-semibold text-[10px] text-slate-700">{formatDateToDDMMYYYY(booking.createdAt)}</div>
                            <div className="text-[9px] text-gray-400">
                              {booking.createdAt ? new Date(booking.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }) : ""}
                            </div>
                          </td>
                       <td className="px-3 py-1">
  <div className="flex items-center gap-2.5">
    <div>
      <div className={`font-semibold text-xs ${avatarText} truncate max-w-[120px]`}>{name}</div>
      <div className="text-[9px] text-gray-400 truncate max-w-[120px]">{subInfo}</div>
    </div>
  </div>
</td>
                          <td className="px-3 py-1">
                            <div className="font-semibold text-xs text-slate-800 truncate max-w-[120px]">{booking.patientTitle || ""} {booking.patientName || "N/A"}</div>
                           <div className="text-[9px] text-gray-400">{booking.patientAge || "?"}. {booking.patientGender === 'Male' ? 'M' : booking.patientGender === 'Female' ? 'F' : (booking.patientGender || '-')}</div>
                            <div className="text-[9px] text-gray-400">{booking.patientPhone || ""}</div>
                          </td>
                          <td className="px-3 py-1 text-center" style={{ minWidth: "140px" }}>
                            <div className="flex flex-col items-center gap-0.5">
                              <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${bookingTypeInfo.color}`}>
                                <BookingTypeIcon className="w-2.5 h-2.5" /> {bookingTypeInfo.label}
                              </span>
                              <div className="text-[10px] font-semibold text-slate-700">{formatDateToDDMMYYYY(booking.appointmentDate || booking.date)}</div>
                              {slotTiming !== "-" && (<div className="text-[9px] text-blue-700 font-semibold">{slotTiming}</div>)}
                            </div>
                          </td>
                          <td className="px-3 py-1" style={{ minWidth: "130px" }}>
                            <div className="flex flex-col gap-1">
                              {Number(cats.serviceAmount) > 0 && (
                                <div className="flex items-center justify-between gap-1 px-2 py-0.5 rounded border border-blue-200 bg-blue-50 text-blue-700 text-[10px]">
                                  <span className="font-semibold whitespace-nowrap flex items-center gap-1"><FaServicestack className="text-[9px]" /> Service:</span>
                                  <span className="font-bold whitespace-nowrap">₹{Math.round(cats.serviceAmount)}</span>
                                </div>
                              )}
                              {Number(cats.pharmacyAmount) > 0 && (
                                <div className="flex items-center justify-between gap-1 px-2 py-0.5 rounded border border-green-200 bg-green-50 text-green-700 text-[10px]">
                                  <span className="font-semibold whitespace-nowrap flex items-center gap-1"><FaPills className="text-[9px]" /> Pharmacy:</span>
                                  <span className="font-bold whitespace-nowrap">₹{Math.round(cats.pharmacyAmount)}</span>
                                </div>
                              )}
                              {Number(cats.labAmount) > 0 && (
                                <div className="flex items-center justify-between gap-1 px-2 py-0.5 rounded border border-purple-200 bg-purple-50 text-purple-700 text-[10px]">
                                  <span className="font-semibold whitespace-nowrap flex items-center gap-1"><FaFlask className="text-[9px]" /> Lab:</span>
                                  <span className="font-bold whitespace-nowrap">₹{Math.round(cats.labAmount)}</span>
                                </div>
                              )}
                              {Number(cats.feesAmount) > 0 && (
                                <div className="flex items-center justify-between gap-1 px-2 py-0.5 rounded border border-amber-200 bg-amber-50 text-amber-700 text-[10px]">
                                  <span className="font-semibold whitespace-nowrap flex items-center gap-1"><FaMoneyBillWave className="text-[9px]" /> Fees:</span>
                                  <span className="font-bold whitespace-nowrap">₹{Math.round(cats.feesAmount)}</span>
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="px-3 py-1 text-center whitespace-nowrap"><span className="text-xs font-bold text-slate-800">₹{Math.round(info.final)}</span></td>
                          <td className="px-3 py-1 text-center whitespace-nowrap">
                            {isFreeRevisitZero(booking) ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border bg-emerald-50 text-emerald-700 border-emerald-200" title="Free revisit — validity active">
                                <FaCheckCircle className="w-2.5 h-2.5 text-emerald-600" /> Free Revisit
                              </span>
                            ) : (
                              <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${paymentColors.bg} ${paymentColors.text} ${paymentColors.border}`}>
                                <paymentColors.icon className={`w-2.5 h-2.5 ${paymentColors.iconColor}`} /> {booking.paymentStatus || "Pending"}
                              </span>
                            )}
                          </td>

                          {/* 48-HOUR LOGIC FOR DOCTOR TAB */}
                          <td className="px-3 py-1 text-center">
                            {isDoctorTab && isWithin48Hours(booking) ? (
                              <div className="flex flex-col items-center justify-center gap-2 py-2">
                                <div className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-1.5 rounded border border-amber-200 text-center">
                                  Consolidation will update in 48hrs
                                </div>
                              
                              </div>
                            ) : (
                              <CategoryPayableList booking={booking} />
                            )}
                          </td>

                          <td className="px-3 py-1 text-center whitespace-nowrap">
                            {isTotalZero && isDiscountAdjusted(booking) ? (
                              <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-300" title="Patient discount commission ke barabar ya zyada hai">
                                ₹0 · Discount adjusted
                              </span>
                            ) : isTotalZero && booking.isFreeRevisit ? (
                              <div className="inline-flex flex-col items-center gap-0.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded border border-emerald-200" title="Free revisit — consultation fee waived, so no referral payable">
                                <span>Free Revisit · No payment needed</span>
                                {booking.freeRevisitTill && <span className="text-[9px] font-semibold text-emerald-600">Validity active till {formatDateToDDMMYYYY(booking.freeRevisitTill)}</span>}
                              </div>
                            ) : isTotalZero ? (
                              <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                                First Update {referrerLabel}
                              </span>
                            ) : toPay === null ? (
                              <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                                1st Clear Payment
                              </span>
                            ) : toPay > 0 ? (
                              <span className="text-xs font-extrabold text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-200">₹{toPay}</span>
                            ) : (
                              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">✓ Settled</span>
                            )}
                          </td>

                          <td className="px-3 py-1 text-center whitespace-nowrap">
                            <button type="button" onClick={() => openPaymentModal(referrer, booking)}
                              className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase border cursor-pointer hover:shadow-md transition-all ${isFreeRevisitZero(booking) && payStatus !== "Paid" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : `${payColors.bg} ${payColors.text} ${payColors.border}`}`}
                              title={`Click to update payment status`}>
                              {isFreeRevisitZero(booking) && payStatus !== "Paid"
                                ? <><FaCheckCircle className="w-2.5 h-2.5 text-emerald-600" /> No Payable</>
                                : <><payColors.icon className={`w-2.5 h-2.5 ${payColors.iconColor}`} /> {isDiscountAdjusted(booking) && payStatus !== "Paid" ? "No Payable" : payStatus}</>}
                            </button>
                          </td>
                          <td className="px-3 py-1 text-center whitespace-nowrap">
                            {payAt ? (
                              <div className="text-[10px] font-semibold text-slate-700">
                                {formatDateToDDMMYYYY(payAt)}
                                <div className="text-[9px] text-gray-400">{new Date(payAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })}</div>
                              </div>
                            ) : (<span className="text-[10px] text-gray-400 italic">-</span>)}
                          </td>
                          <td className="px-3 py-1 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1">
                              <button onClick={() => { setSelectedReferrer(referrer); setSelectedBookingForModal(booking); setShowDetailModal(true); }}
                                className="p-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg cursor-pointer" title="View Details">
                                <FiEye className="w-3.5 h-3.5" />
                              </button>
                              <button onClick={() => openPaymentModal(referrer, booking)}
                                className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg cursor-pointer" title={`Update Payment`}>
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

              {/* MOBILE CARDS */}
              <div className="lg:hidden space-y-3 p-3">
                {currentRows.map((row, idx) => {
                  const { referrer, booking } = row;
                  if (!booking) return null;
                  const name = isDoctorTab ? (referrer.doctorName || "N/A") : (referrer.customerName || "N/A");
                  const info = getBookingPaidInfo(booking);
                  const paymentColors = getPaymentStatusColors(booking.paymentStatus);
                  const payStatusRaw = isDoctorTab ? (booking.doctorPaymentStatus || "Pending") : (booking.customerPaymentStatus || "Pending");
                  const payStatus = payStatusRaw === "Due" ? "Pending" : payStatusRaw;
                  const payColors = getPaymentStatusColors(payStatus);
                  const bookingTypeInfo = getBookingType(booking);
                  const BookingTypeIcon = bookingTypeInfo.icon;

                  return (
                    <div key={booking._id} className="rounded-xl border-2 border-gray-200 bg-white shadow-sm overflow-hidden">
                      <div className="flex items-center justify-between gap-2 px-3 py-2.5 bg-gradient-to-r from-indigo-50 to-blue-50 border-b border-gray-200">
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${bookingTypeInfo.color}`}>
                            <BookingTypeIcon className="w-2.5 h-2.5" /> {bookingTypeInfo.label}
                          </span>
                          {booking.customPID && (
                            <span className="text-[10px] font-bold font-mono text-slate-700 bg-white px-1.5 py-0.5 rounded border border-slate-300">{booking.customPID}</span>
                          )}
                        </div>
                        <span className="text-[10px] text-gray-500 font-semibold">{formatDateToDDMMYYYY(booking.createdAt)}</span>
                      </div>

                      <div className="px-3 py-2.5 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold text-gray-500 uppercase">Referred By</span>
                          <span className={`text-xs font-bold ${avatarText} truncate max-w-[180px]`}>{name}</span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold text-gray-500 uppercase">Patient</span>
                          <div className="text-right">
                            <div className="text-xs font-bold text-slate-800">{booking.patientName || "N/A"}</div>
                            <div className="text-[10px] text-gray-500"><FaPhoneAlt className="inline text-[9px] mr-1" />{booking.patientPhone || ""}</div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold text-gray-500 uppercase">Payment</span>
                          {isFreeRevisitZero(booking) ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border bg-emerald-50 text-emerald-700 border-emerald-200">
                              <FaCheckCircle className="w-2.5 h-2.5 text-emerald-600" /> Free Revisit
                            </span>
                          ) : (
                            <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${paymentColors.bg} ${paymentColors.text} ${paymentColors.border}`}>
                              <paymentColors.icon className={`w-2.5 h-2.5 ${paymentColors.iconColor}`} /> {booking.paymentStatus || "Pending"}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold text-gray-500 uppercase">Total</span>
                          <span className="text-sm font-extrabold text-slate-800">₹{Math.round(info.final)}</span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold text-gray-500 uppercase">{referrerLabel} Pay Status</span>
                          <button type="button" onClick={() => openPaymentModal(referrer, booking)}
                            className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${isFreeRevisitZero(booking) && payStatus !== "Paid" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : `${payColors.bg} ${payColors.text} ${payColors.border}`}`}>
                            {isFreeRevisitZero(booking) && payStatus !== "Paid"
                              ? <><FaCheckCircle className="w-2.5 h-2.5 text-emerald-600" /> No Payable</>
                              : <><payColors.icon className={`w-2.5 h-2.5 ${payColors.iconColor}`} /> {isDiscountAdjusted(booking) && payStatus !== "Paid" ? "No Payable" : payStatus}</>}
                          </button>
                        </div>
                        <div className="pt-2 border-t border-gray-100 flex items-center justify-end gap-1.5">
                          <button onClick={() => { setSelectedReferrer(referrer); setSelectedBookingForModal(booking); setShowDetailModal(true); }}
                            className="px-2.5 py-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg text-[10px] font-bold flex items-center gap-1">
                            <FiEye className="w-3 h-3" /> Details
                          </button>
                          <button onClick={() => openPaymentModal(referrer, booking)}
                            className="px-2.5 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg text-[10px] font-bold flex items-center gap-1">
                            <FiEdit2 className="w-3 h-3" /> Update
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* PAGINATION */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-1 border-t border-gray-200 bg-gray-50">
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <span>Show</span>
                  <select value={itemsPerPage} onChange={handleItemsPerPageChange} className="px-2 py-1 text-xs border border-gray-300 rounded-lg cursor-pointer">
                    {[10, 25, 50, 100].map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                  <span>of {filteredRows.length}</span>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1}
                    className="px-2.5 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg disabled:opacity-50 cursor-pointer">
                    <FaChevronLeft className="w-2.5 h-2.5" />
                  </button>
                  {getPageNumbers().map((p, i) => (
                    typeof p === "number" ? (
                      <button key={i} onClick={() => setCurrentPage(p)}
                        className={`min-w-[28px] px-2 py-1.5 text-xs font-bold rounded-lg ${currentPage === p ? "bg-blue-600 text-white" : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-100"} cursor-pointer`}>{p}</button>
                    ) : (
                      <span key={i} className="px-1.5 text-gray-400">...</span>
                    )
                  ))}
                  <button onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages}
                    className="px-2.5 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg disabled:opacity-50 cursor-pointer">
                    <FaChevronRight className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* VIEW DETAILS MODAL */}
        {showDetailModal && selectedReferrer && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => { setShowDetailModal(false); setSelectedReferrer(null); setSelectedBookingForModal(null); }}>
            <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between pb-4 border-b">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl ${isDoctorTab ? "bg-purple-600" : "bg-indigo-600"} text-white flex items-center justify-center`}>
                    {isDoctorTab ? <FaUserMd /> : <FaUser />}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{referrerLabel} Referral Details</h3>
                    <p className="text-xs text-gray-500">
                      {isDoctorTab ? selectedReferrer.doctorName : selectedReferrer.customerName}
                      {(isDoctorTab ? selectedReferrer.doctorPhone : selectedReferrer.customerPhone) ? ` • ${isDoctorTab ? selectedReferrer.doctorPhone : selectedReferrer.customerPhone}` : ""}
                    </p>
                  </div>
                </div>
                <button onClick={() => { setShowDetailModal(false); setSelectedReferrer(null); setSelectedBookingForModal(null); }} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                  <FaTimes />
                </button>
              </div>

              <div className="my-4 bg-gray-50 p-5 rounded-xl border space-y-4">
                <div>
                  <div className="text-[10px] font-bold uppercase text-gray-400 mb-2 flex items-center gap-1">
                    <FaRupeeSign className="w-3 h-3" /> {referrerLabel} Wise Total Amount
                  </div>
                  <ReferrerTotalBreakdown referrer={selectedReferrer} />
                </div>

                {selectedBookingForModal && (() => {
                  const b = selectedBookingForModal;
                  const payStatusRaw = isDoctorTab ? (b.doctorPaymentStatus || "Pending") : (b.customerPaymentStatus || "Pending");
                  const payStatus = payStatusRaw === "Due" ? "Pending" : payStatusRaw;
                  const payAt = isDoctorTab ? b.doctorPaymentUpdatedAt : b.customerPaymentUpdatedAt;
                  const toPay = getReferralToPay(selectedReferrer, b);
                  const isTotalZero = (Number(b.partnerPayable) || 0) <= 0;
                  const bookingTypeInfo = getBookingType(b);
                  const slotTiming = getSlotTiming(b);
                  const payColors = getPaymentStatusColors(payStatus);

                  let toPayNode;
                  if (isDoctorTab && isWithin48Hours(b)) {
                    toPayNode = <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">Updates in 48hrs</span>;
                  } else if (isTotalZero && isDiscountAdjusted(b)) {
                    toPayNode = <span className="font-bold text-slate-600">₹0 · Discount adjusted</span>;
                  } else if (isTotalZero && b.isFreeRevisit) {
                    toPayNode = <span className="font-bold text-emerald-700">Free Revisit · No payment needed</span>;
                  } else if (isTotalZero) {
                    toPayNode = <span className="font-bold text-indigo-600">First Update {referrerLabel}</span>;
                  } else if (toPay === null) {
                    toPayNode = <span className="font-bold text-amber-600">1st Clear Payment</span>;
                  } else if (toPay > 0) {
                    toPayNode = <span className="font-bold text-red-600">₹{toPay}</span>;
                  } else {
                    toPayNode = <span className="font-bold text-emerald-600">✓ Settled</span>;
                  }

                  return (
                    <div className="pt-3 border-t">
                      <div className="text-[10px] font-bold uppercase text-gray-400 mb-2">Selected Booking Details</div>
                      <div className="bg-white p-3 rounded-lg border border-gray-200 space-y-1.5 text-xs">
                        {b.customPID && (
                          <div className="flex justify-between"><span className="text-gray-500">PID:</span><span className="font-bold text-slate-700">{b.customPID}</span></div>
                        )}
                        <div className="flex justify-between"><span className="text-gray-500">Created At:</span><span className="font-semibold">{formatDateTimeToDDMMYYYY(b.createdAt)}</span></div>
                        <div className="flex justify-between"><span className="text-gray-500">Patient:</span><span className="font-semibold">{b.patientTitle} {b.patientName}</span></div>
                        <div className="flex justify-between"><span className="text-gray-500">Booking Type:</span>
                          <span className={`font-semibold px-2 py-0.5 rounded-full uppercase border ${bookingTypeInfo.color}`}>{bookingTypeInfo.label}</span>
                        </div>
                        <div className="flex justify-between"><span className="text-gray-500">Appt. Date:</span><span className="font-semibold">{formatDateToDDMMYYYY(b.appointmentDate || b.date)}</span></div>
                        {slotTiming !== "-" && (
                          <div className="flex justify-between"><span className="text-gray-500">Slot:</span><span className="font-semibold text-blue-700">{slotTiming}</span></div>
                        )}
                        <div className="flex justify-between"><span className="text-gray-500">Total Amount:</span><span className="font-semibold">₹{Math.round(getBookingFinalPayable(b))}</span></div>
                        <div className="flex justify-between"><span className="text-gray-500">Referral Payout:</span><span className="font-semibold text-fuchsia-700">{getReferralPayoutPct(b)}%</span></div>
                        <div className="flex justify-between items-center"><span className="text-gray-500">{isDoctorTab ? "Receivables" : "To Pay"}:</span>{toPayNode}</div>
                        <div className="flex justify-between items-center"><span className="text-gray-500">{referrerLabel} Payment:</span>
                          <span className={`font-semibold px-2 py-0.5 rounded-full uppercase border ${payColors.bg} ${payColors.text} ${payColors.border}`}>{payStatus}</span>
                        </div>
                        {payAt && (<div className="flex justify-between"><span className="text-gray-500">Paid At:</span><span className="font-semibold">{formatDateTimeToDDMMYYYY(payAt)}</span></div>)}
                      </div>
                      <div className="mt-3">
                        <div className="text-[10px] font-bold uppercase text-gray-400 mb-1.5">Category-wise Commission</div>
                        <div className="bg-white rounded-lg border border-gray-200 p-3">
                          <CategoryPayableList booking={b} />
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>

              <div className="flex justify-end gap-2">
                {selectedBookingForModal && (
                  <button
                    onClick={() => { const r = selectedReferrer; const bk = selectedBookingForModal; setShowDetailModal(false); setSelectedReferrer(null); setSelectedBookingForModal(null); openPaymentModal(r, bk); }}
                    className="px-4 py-2 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 flex items-center gap-1.5 cursor-pointer">
                    <FiEdit2 className="w-3.5 h-3.5" /> Update Referral Payment
                  </button>
                )}
                <button onClick={() => { setShowDetailModal(false); setSelectedReferrer(null); setSelectedBookingForModal(null); }} className="px-4 py-2 rounded-lg text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer">Close</button>
              </div>
            </div>
          </div>
        )}

    {/* PAYMENT MODAL with QR (Wider UI + Auto-filled Data) */}
        {showPaymentModal && selectedBookingForPayment && (
          <div className="fixed inset-0 z-[99999] bg-black/60 flex items-center justify-center p-4 overflow-y-auto" onClick={closePaymentModal}>
            {/* ✅ Width increased to max-w-2xl */}
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-auto" onClick={(e) => e.stopPropagation()}>

              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-indigo-50 to-blue-50 rounded-t-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white shadow-sm">
                    <FaHandHoldingUsd className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-gray-900">
                      Update Payment
                    </h3>
                    
                    {/* ✅ CHANGED: Name, Phone, Organization, Address all in one row */}
                    {(() => {
                      const rd = selectedBookingForPayment?.referralContactDetails || {};
                      const full = allReferralsList.find((r) => String(r._id) === String(selectedReferrerForPayment?._id)) || {};
                      const name = isDoctorTab ? (selectedReferrerForPayment?.doctorName || rd.name || "N/A") : (selectedReferrerForPayment?.customerName || rd.name || "N/A");
                      const phone = rd.phone || (isDoctorTab ? (full.doctorPhone || selectedReferrerForPayment?.doctorPhone) : (full.customerPhone || selectedReferrerForPayment?.customerPhone)) || "";
                      const org = rd.organization || (isDoctorTab ? full.doctorOrganization : (full.customerOrganization || full.customerAddress)) || "";
                      const address = isDoctorTab ? full.doctorAddress : full.customerAddress;

                      return (
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-[11px] font-semibold text-slate-600">
                          <span className="text-indigo-600 font-bold">{name}</span>
                          {phone && <span className="inline-flex items-center gap-1"><FaPhoneAlt className="w-2.5 h-2.5 text-indigo-500" /> {phone}</span>}
                          {org && <span className="inline-flex items-center gap-1"><FaBuilding className="w-2.5 h-2.5 text-indigo-500" /> {org}</span>}
                          {address && String(address).trim().toLowerCase() !== String(org || "").trim().toLowerCase() && <span className="inline-flex items-center gap-1"><FaBuilding className="w-2.5 h-2.5 text-indigo-500" /> {address}</span>}
                        </div>
                      );
                    })()}
                  </div>
                </div>
                <button onClick={closePaymentModal} className="p-2 hover:bg-gray-200 rounded-full text-gray-500 transition-colors cursor-pointer">
                  <FaTimes className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">

                {/* Top Summary Box */}
                <div className={`${payableBgColor} border-2 ${payableBorderColor} rounded-xl p-4`}>
                  <div className="flex items-start justify-between gap-4 mb-3">
                    
                    {/* ✅ CHANGED: Left side now shows Patient */}
                    <div>
                      <div className={`text-[10px] font-bold ${payableTextColor} uppercase tracking-wider`}>Patient</div>
                      <div className="text-base font-extrabold text-slate-800">
                        {selectedBookingForPayment?.patientTitle ? `${selectedBookingForPayment.patientTitle} ` : ""}
                        {selectedBookingForPayment?.patientName || "N/A"}
                      </div>
                    </div>

                    {/* ✅ CHANGED: Right side now shows Customer Payable */}
                    <div className="text-right">
                      <div className={`text-[10px] font-bold ${payableTextColor} uppercase tracking-wider`}>Customer Payable</div>
                      <div className={`text-2xl font-extrabold ${statPayableColor}`}>
                        ₹{getReferralPayable(selectedReferrerForPayment, selectedBookingForPayment).toLocaleString("en-IN")}
                      </div>
                    </div>

                  </div>

                  {/* ✅ REMOVED: The old address grid was here, moved to the top header */}

                  {/* Breakdown inside modal */}
                  <div className="mt-3 bg-white/70 rounded-lg p-3 border border-white">
                    <CategoryPayableList booking={selectedBookingForPayment} />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Payment Need to Pay (₹)</label>
                    <input
                      type="number"
                      value={newPaidAmount}
                      onChange={(e) => {
                        const max = getReferralPayable(selectedReferrerForPayment, selectedBookingForPayment) || 0;
                        const val = e.target.value;
                        if (val === "") {
                          setNewPaidAmount("");
                          return;
                        }
                        const num = Number(val);
                        if (num > max) {
                          setNewPaidAmount(String(max));
                        } else {
                          setNewPaidAmount(val);
                        }
                      }}
                      max={getReferralPayable(selectedReferrerForPayment, selectedBookingForPayment) || 0}
                      min="0"
                      className="w-full px-3 py-2.5 text-sm font-semibold border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      placeholder="0"
                    />
                    <div className="flex items-center gap-2 mt-1.5">
                      {Number(newPaidAmount) > (getReferralPayable(selectedReferrerForPayment, selectedBookingForPayment) || 0) ? (
                        <span className="text-[11px] text-red-600 font-bold">
                          ⚠️ Amount exceeds payable (₹{getReferralPayable(selectedReferrerForPayment, selectedBookingForPayment)})
                        </span>
                      ) : (
                        <span className="text-[11px] text-green-600 font-bold">
                          Pending: {getReferralPayable(selectedReferrerForPayment, selectedBookingForPayment) - (Number(newPaidAmount) || 0) > 0
                            ? `₹${getReferralPayable(selectedReferrerForPayment, selectedBookingForPayment) - (Number(newPaidAmount) || 0)}`
                            : "✓ Settled"}
                        </span>
                      )}
                      <button
                        onClick={() => setNewPaidAmount(String(getReferralPayable(selectedReferrerForPayment, selectedBookingForPayment)))}
                        className="text-[11px] font-bold text-blue-600 hover:underline ml-auto"
                      >
                        Set Full
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Payment Type</label>
                    <select value={newPaymentMode} onChange={(e) => setNewPaymentMode(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm font-semibold border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer text-gray-700">
                      <option value="">Select Payment Type</option>
                      {PAYMENT_MODE_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1.5">Payment Status</label>
                    <select value={newPaymentStatus} onChange={(e) => setNewPaymentStatus(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm font-semibold border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer text-gray-700">
                      <option value="">Select Payment Status</option>
                      <option value="Pending">Pending</option>
                      <option value="Partial">Partial</option>
                      <option value="Paid">Paid</option>
                    </select>
                  </div>
                </div>

                {/* QR Code View Block */}
                <div className={`p-4 rounded-xl border-2 border-dashed flex flex-col items-center justify-center transition-all ${newPaymentMode === "online" ? "border-cyan-300 bg-cyan-50/50" : "border-gray-200 bg-gray-50"}`}>
                  {newPaymentMode !== "online" ? (
                    <div className="text-center py-1 text-gray-500 text-xs">
                      Select the Payment Type <span className="font-bold text-cyan-600">"Online"</span> to view the referral QR code.    </div>
                  ) : (() => {
                    // Booking ya Referrer dono me se jahan bhi ho URL le lo
                    const rawQr = selectedBookingForPayment?.paymentQrImage ||
                      selectedBookingForPayment?.referralContactDetails?.paymentQrImage ||
                      selectedReferrerForPayment?.paymentQrImage ||
                      "";

                    const qrUrl = resolveQrSrc(rawQr);

                    if (!qrUrl) {
                      return (
                        <div className="text-center py-4">
                          <FaQrcode className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                          <p className="text-xs font-bold text-gray-500">No QR code available for this {referrerLabel.toLowerCase()}</p>
                          <p className="text-[10px] text-gray-400 mt-1">Please add QR in referral contact settings.</p>
                        </div>
                      );
                    }

                    return (
                      <div className="w-full flex flex-col items-center">
                        <p className="text-xs font-bold text-cyan-800 uppercase tracking-wide mb-3 flex items-center gap-2">
                          <FaQrcode className="w-4 h-4" /> Scan to Pay Online
                        </p>
                        <div className="p-3 bg-white rounded-2xl shadow-sm border border-cyan-200 mb-3">
                          <img
                            src={qrUrl}
                            alt="Payment QR"
                            className="w-48 h-48 object-contain rounded-xl"
                            onError={(e) => {
                              console.error("Image failed to load:", qrUrl);
                            }}
                          />
                        </div>
                        <a
                          href={qrUrl}
                          download={`${referrerLabel}-Payment-QR.png`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 px-4 py-2 bg-white border border-cyan-300 rounded-lg text-xs font-bold text-cyan-700 hover:bg-cyan-100 transition-colors shadow-sm"
                        >
                          <FaDownload className="w-3.5 h-3.5" /> Download QR
                        </a>
                      </div>
                    );
                  })()}
                </div>
              </div>

              <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
                <div className="text-xs font-semibold text-gray-500 flex items-center gap-1.5">
                  {newPaymentStatus === "Paid" ? (
                    <span className="text-emerald-600 flex items-center gap-1"><FaCheckCircle /> Payment Complete</span>
                  ) : newPaymentStatus === "Partial" ? (
                    <span className="text-amber-600 flex items-center gap-1"><FaClock /> Partially Paid</span>
                  ) : (
                    <span className="text-red-500 flex items-center gap-1"><FaTimesCircle /> Pending Payment</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={closePaymentModal} disabled={savingPayment}
                    className="px-5 py-2.5 text-sm font-bold text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-100 disabled:opacity-50 transition-colors cursor-pointer">
                    Cancel
                  </button>
                  <button onClick={handleSavePaymentStatus} disabled={savingPayment || !newPaymentMode || !newPaymentStatus}
                    className="px-5 py-2.5 text-sm font-bold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2 shadow-sm transition-colors cursor-pointer">
                    {savingPayment ? <><FiRefreshCw className="w-4 h-4 animate-spin" /> Saving...</> : <><FiCheckCircle className="w-4 h-4" /> Save Payment</>}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}