// Bookings.js (Online Appointments) — OpManagement jaisa same UI, data: /getonlinebookings (api util) — COMPLETE (Per-Category Independent Payment + Per-Item Status Sync)
// ✅ FIX: Table columns properly ordered — PID → Created At → Patient → ... → Referred By → BILL → Actions
import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import api from "../utils/api";
import { API_BASE_URL } from "../config";
import {
  FaSearch, FaCalendarAlt, FaClock, FaUserMd, FaStethoscope, FaTimes,
  FaPhoneAlt, FaMapMarkerAlt, FaRupeeSign, FaCreditCard, FaMoneyBillWave,
  FaPrint, FaCheckCircle, FaTimesCircle, FaFileInvoiceDollar, FaUserInjured,
  FaPlus, FaTrashAlt, FaEdit, FaEye, FaCheck, FaClipboardList, FaCalendarCheck,
  FaHistory, FaPrescription, FaFilePdf, FaServicestack, FaUserPlus, FaShareAlt,
  FaPercent, FaGift, FaBuilding, FaClinicMedical, FaPills, FaFlask, FaHome, FaCloudUploadAlt,
  FaMinusCircle, FaPlusCircle, FaUserTag, FaUserFriends,
  FaUserMd as FaUserMdIcon, FaExternalLinkAlt, FaMicroscope, FaLock,
  FaHeartbeat, FaNotesMedical, FaAllergies, FaTint, FaBirthdayCake, FaVenusMars,
  FaEnvelope, FaIdCard, FaStickyNote, FaCommentMedical, FaUserCheck, FaUserClock,
  FaToggleOn, FaToggleOff, FaStar, FaWalking, FaGlobe, FaDownload, FaWhatsapp,
  FaCalculator, FaChevronLeft, FaChevronRight, FaMagic
} from "react-icons/fa";
import {
  FiUsers, FiUserCheck, FiClock, FiFilter, FiDownload, FiTrash2, FiPlus,
  FiEdit2, FiEye, FiRefreshCw, FiCheckCircle, FiXCircle, FiCalendar,
  FiFileText, FiDollarSign, FiPlusCircle, FiChevronDown, FiChevronUp,
  FiAlertCircle, FiLock, FiUserX, FiUserPlus as FiUserPlusIcon, FiMoreVertical, FiCopy
} from "react-icons/fi";
import "./EmployeeDashboard.css";
import "./EmployeeLeaves.css";
import logo from "../Images/Timelyhealth logo.png";
import companyStamp from "../Images/company-stamp-1780465131172.png";
import prescriptionTemplate from "../Images/prescription.jpg";
import prescriptionBackTemplate from "../Images/prescriptionbackside.jpg";
import { jsPDF } from "jspdf";

const TITLE_OPTIONS = [
  { value: "Mr.", label: "Mr." },
  { value: "Mrs.", label: "Mrs." },
  { value: "Ms.", label: "Ms." },
  { value: "Miss", label: "Miss" },
  { value: "Master", label: "Master" },
  { value: "Baby", label: "Baby" },
  { value: "BabyOf", label: "Baby Of" },
  { value: "Dr.", label: "Dr." },
];

const GENDER_OPTIONS = [
  { value: "Male", label: "Male" },
  { value: "Female", label: "Female" },
  { value: "Other", label: "Other" }
];

const PAYMENT_TYPE_OPTIONS = [
  { value: "cash", label: "Cash" },
  { value: "online", label: "Online" },
  { value: "Credit", label: "Credit" },
  { value: "card", label: "Card" },
];

const PAYMENT_STATUS_OPTIONS = [
  { value: "Partial", label: "Partial" },
  { value: "Paid", label: "Paid" },
  { value: "Due", label: "Due" }
];

const BOOKING_STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "consulting", label: "Consulting" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" }
];

// ✅ B Type / Status par click karne par ye options (alag API se sirf booking status change hota hai)
const BOOKING_STATUS_CHANGE_OPTIONS = [
  { value: "walkin", label: "Walkin" },
  { value: "waiting", label: "Waiting" },
  { value: "show", label: "Show" },
  { value: "noshow", label: "No Show" },
  { value: "postponed", label: "Postpone" },
  { value: "rescheduled", label: "Reschedule" },
  { value: "cancelled", label: "Cancelled" },
];
const STATUS_SHORT = { confirmed: "CONF", pending: "PEND", consulting: "CONSULT", completed: "COMP", cancelled: "CANC", walkin: "WALKIN", waiting: "WAIT", show: "SHOW", noshow: "NO SHOW", postponed: "POSTPONE", rescheduled: "RESCHED" };

const BOOKING_TYPE_OPTIONS = [
  { value: "All", label: "All Booking Types" },
  { value: "Walk-In", label: "Walk-In" },
  { value: "Online", label: "Online" }
];

const REVENUE_CATEGORY_OPTIONS = [
  { value: "All", label: "All Revenue Types" },
  { value: "clinic", label: "Clinic Only" },
  { value: "lab", label: "Lab Only" },
  { value: "pharmacy", label: "Pharmacy Only" },
];

const PAYMENT_TYPE_FILTER_OPTIONS = [
  { value: "All", label: "All Payment Modes" },
  { value: "cash", label: "Cash" },
  { value: "online", label: "Online" },
  { value: "Credit", label: "Credit" },
  { value: "card", label: "Card" },
  { value: "due", label: "Due" },
];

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



const DISCOUNT_TYPE_OPTIONS = [
  { value: "₹", label: "₹ (Rupees)" },
  { value: "%", label: "% (Percent)" }
];

const ITEM_PAYMENT_MODE_OPTIONS = [
  { value: "N/A", label: "N/A" },
  { value: "Cash", label: "Cash" },
  { value: "Online", label: "Online" },
  { value: "Wallet", label: "Wallet" },
  { value: "Credit Card", label: "Credit Card" },
];

const ITEM_PAYMENT_STATUS_OPTIONS = [
  { value: "Due", label: "Due" },
  { value: "Paid", label: "Paid" },
  { value: "Pending", label: "Pending" },
];

const EMPTY_FORM = {
  title: "", name: "", dob: "", age: "", gender: "Male",
  phone: "", address: "", landmark: "", city: "", pincode: "",
  serviceItems: [], paymentType: "", reason: "", paymentStatus: "Due",
  doctorId: "", slotId: "", appointmentDate: "", selectedServices: [],
  referredByCustomer: "", referredByDoctor: "", referralCustomerId: "",
  referralDoctorId: "", referralCommission: "", referralCommissionType: "",
  partialAmount: "", discount: "", discountType: "₹", bookingId: "",
  status: "confirmed", offerApplied: null,
  transactionId: "",
  doctorConsultation: false,
  regDateTime: "",   // ✅ Registration date+time (khali = abhi ka)
};

const CLINIC_INFO = {
  name: "TimelyHealth",
  address: "Flat No: 301, H.No: 1-68/22, Plot No. 54 & 55, Sri Sai Balaji Avenue, Arunodaya Colony, Madhapur, Hyderabad, Telangana-500081",
  contact: "90 1048 1048" // Helpline number bhi update kar diya
};


const modeToDisplay = (mode) => {
  if (!mode) return "Cash";
  const s = String(mode).trim().toLowerCase();
  if (s === "cash") return "Cash";
  if (s === "online") return "Online";
  if (s === "card" || s === "credit card") return "Credit Card";
  if (s === "wallet") return "Wallet";
  if (s === "Credit") return "Credit";
  if (s === "due") return "Due";
  return mode.charAt(0).toUpperCase() + mode.slice(1);
};

const calculateAgeFromDOB = (dob) => {
  if (!dob) return "";
  try {
    const birthDate = new Date(dob);
    if (isNaN(birthDate.getTime())) return "";
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) age--;
    return age > 0 ? age.toString() : "";
  } catch { return ""; }
};

const genderFromTitle = (title) => {
  if (!title) return "";
  const t = title.toString().trim();
  if (t === "Mr." || t === "Master") return "Male";
  if (t === "Mrs." || t === "Miss" || t === "Ms.") return "Female";
  if (t === "Baby" || t === "BabyOf") return "Other";
  if (t === "Dr.") return "";
  return "";
};

const autoSelectTitleFromDob = (dob, gender) => {
  if (!dob) return null;
  try {
    const birthDate = new Date(dob);
    if (isNaN(birthDate.getTime())) return null;
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) age--;
    if (age < 0) return null;
    if (age < 2) return "Baby";
    if (age < 13) return gender === "Female" ? "Miss" : "Master";
    if (age < 18) return gender === "Female" ? "Miss" : "Mr.";
    if (gender === "Female") return "Miss";
    return "Mr.";
  } catch { return null; }
};

const getDayNameFromDate = (dateStr) => {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("en-US", { weekday: "long" });
};

const formatDateToDDMMYYYY = (dateString) => {
  if (!dateString) return "N/A";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "N/A";
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = String(date.getFullYear()).slice(-2);
    return `${day}/${month}/${year}`;
  } catch { return "N/A"; }
};

const formatDateTimeToDDMMYYYY = (dateString) => {
  if (!dateString) return "N/A";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "N/A";
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${day}/${month}/${date.getFullYear()} ${hours}:${minutes}`;
  } catch { return "N/A"; }
};

const getStatusColors = (status) => {
  const map = {
    booked: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200" },
    completed: { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
    consulting: { bg: "bg-purple-50", text: "text-purple-700", border: "border-purple-200" },
    cancelled: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200" },
    pending: { bg: "bg-gray-50", text: "text-gray-700", border: "border-gray-200" },
    confirmed: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200" },
    walkin: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
    waiting: { bg: "bg-yellow-50", text: "text-yellow-700", border: "border-yellow-200" },
    show: { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
    noshow: { bg: "bg-rose-50", text: "text-rose-700", border: "border-rose-200" },
    postponed: { bg: "bg-orange-50", text: "text-orange-700", border: "border-orange-200" },
    rescheduled: { bg: "bg-indigo-50", text: "text-indigo-700", border: "border-indigo-200" }
  };
  return map[status?.toLowerCase()] || map.booked;
};

const getPaymentStatusColors = (status) => {
  const normalized = status === "Pending" ? "Due" : status;
  const map = {
    Paid: { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200", icon: FaCheckCircle, iconColor: "text-emerald-600" },
    Partial: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200", icon: FaClock, iconColor: "text-amber-600" },
    Due: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200", icon: FaTimesCircle, iconColor: "text-red-500" },
    Empty: { bg: "bg-gray-50", text: "text-gray-400", border: "border-gray-200", icon: FaTimesCircle, iconColor: "text-gray-400" }
  };
  return map[normalized] || map.Due;
};

const getBookingType = (booking) => {
  if (!booking) return { label: "Walk-In", icon: FaWalking, color: "bg-amber-50 text-amber-700 border-amber-200" };
  if (booking.bookingType === "N-Walkin") {
    return { label: "N-Walkin", icon: FaWalking, color: "bg-emerald-50 text-emerald-700 border-emerald-200" };
  }
  if (booking.bookingType === "R-Walkin") {
    return { label: "R-Walkin", icon: FaWalking, color: "bg-blue-50 text-blue-700 border-blue-200" };
  }
  if (booking.isOP === true) return { label: "Walk-In", icon: FaWalking, color: "bg-amber-50 text-amber-700 border-amber-200" };
  return { label: "Online", icon: FaGlobe, color: "bg-cyan-50 text-cyan-700 border-cyan-200" };
};

const numberToWords = (num) => {
  if (num === 0) return "Zero";
  const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const convert = (n) => {
    if (n < 20) return ones[n];
    if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
    if (n < 1000) return ones[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " and " + convert(n % 100) : "");
    if (n < 100000) return convert(Math.floor(n / 1000)) + " Thousand" + (n % 1000 ? " " + convert(n % 1000) : "");
    if (n < 10000000) return convert(Math.floor(n / 100000)) + " Lakh" + (n % 100000 ? " " + convert(n % 100000) : "");
    return convert(Math.floor(n / 10000000)) + " Crore" + (n % 10000000 ? " " + convert(n % 10000000) : "");
  };
  return convert(Math.round(num)) + " Rupees Only";
};

// ✅ Prescription icon sirf Doctor Consultation wali booking me (lab / pharmacy-only me nahi)
const hasDoctorConsultation = (b) => !!b && [...(Array.isArray(b.serviceItems) ? b.serviceItems : []), ...(Array.isArray(b.services) ? b.services : [])]
  .some((x) => /doctor\s*consultation/i.test(String(x?.name || "")));

const getBookingServices = (booking) => {
  if (!booking) return [];
  const fromServiceItems = Array.isArray(booking.serviceItems) && booking.serviceItems.length > 0 ? booking.serviceItems : null;
  const fromServices = Array.isArray(booking.services) && booking.services.length > 0 ? booking.services : null;
  const arr = fromServiceItems || fromServices || [];

  const baseServices = arr.map((s) => {
    const rawStatus = s.paymentStatus || booking.paymentStatus || "Due";
    const normalizedStatus = rawStatus === "Pending" ? "Due" : rawStatus;
    return {
      serviceId: s.serviceId || s._id || "",
      _id: s.serviceId || s._id || "",
      name: s.name || "Service",
      price: Number(s.price) || 0,
      discount: Number(s.discount) || 0,
      discountType: s.discountType || "₹",
      paidAmount: Number(s.paidAmount) || 0,
      transactionId: s.transactionId || "",
      payments: s.payments || [],
      description: s.description || "",
      category: s.category || s.serviceCategory || s.type || "",
      paymentStatus: normalizedStatus,
      paymentMode: s.paymentMode || "N/A",
      isReviewService: false,
    };
  });

  const reviewServices = Array.isArray(booking?.reviews)
    ? booking.reviews.map((r) => {
      const rawStatus = booking.paymentStatus || "Due";
      const normalizedStatus = rawStatus === "Pending" ? "Due" : rawStatus;
      return {
        serviceId: r.serviceId || r._id || "",
        _id: r.serviceId || r._id || "",
        name: r.name || "Review Service",
        price: Number(r.price) || 0,
        description: r.description || "",
        category: "clinic",
        paymentStatus: normalizedStatus,
        paymentMode: r.paymentMode || "",
        isReviewService: true,
        addedAt: r.addedAt || null,
      };
    })
    : [];

  return [...baseServices, ...reviewServices];
};
const classifyService = (svc) => {
  if (!svc) return "clinic";

  const cat = (svc.category || svc.serviceCategory || svc.type || "")
    .toString()
    .toLowerCase();

  const name = (svc.name || "").toString().toLowerCase();
  const text = `${cat} ${name}`;

  if (/\b(pharm\w*)/.test(text)) return "pharmacy";

  if (/\b(lab|labs|laboratory|test|tests|testing|diagnos\w*)\b/.test(text))
    return "lab";

  return "clinic";
};


// ✅ NEW — payment mode normalize helper
const normalizePaymentMode = (mode) => {
  let m = String(mode || "").trim().toLowerCase();
  if (m === "wallet") return "online";
  if (
    m === "card" ||
    m === "credit card" ||
    m === "debit card" ||
    m === "creditcard" ||
    m === "debitcard" ||
    m.includes("card")
  ) return "online";
  if (m === "cash") return "cash";
  if (m === "online") return "online";
  if (m === "Credit") return "Credit";
  return "";
};

const addToRevenueBucket = (bucket, mode, amount) => {
  if (!amount || amount <= 0) return;
  const m = normalizePaymentMode(mode);
  if (m === "cash") bucket.cash += amount;
  else if (m === "online") bucket.online += amount;
  else if (m === "Credit") bucket.Credit += amount;
};


// ✅ Ek item ke alag-alag payments (50 Online + 50 Cash) ko sahi bucket me daalo
const addItemRevenue = (bucket, item, amount, fallbackMode) => {
  let left = Number(amount) || 0;
  (Array.isArray(item?.payments) ? item.payments : []).forEach((p) => {
    const part = Math.min(Number(p.amount) || 0, left);
    addToRevenueBucket(bucket, normalizePaymentMode(p.mode) ? p.mode : fallbackMode, part);
    left -= part;
  });
  if (left > 0.001) {
    addToRevenueBucket(bucket, normalizePaymentMode(item?.paymentMode) ? item.paymentMode : fallbackMode, left);
  }
};

// ✅ Item (clinic/lab/pharmacy) discount helpers — ₹ ya % dono
const itemDiscAmt = (price, discount, type) =>
  type === "%" ? ((Number(price) || 0) * (Number(discount) || 0)) / 100 : (Number(discount) || 0);
const itemNetOf = (s) => {
  const price = Number(s?.price) || 0;
  return Math.max(0, price - itemDiscAmt(price, s?.discount, s?.discountType === "%" ? "%" : "₹"));
};
const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
// booking ke saare items (clinic/lab/pharmacy) ka discount ₹ me
const bookingItemDiscountTotal = (b) => {
  if (!b) return 0;
  const svc = Array.isArray(b.serviceItems) && b.serviceItems.length > 0 ? b.serviceItems : (Array.isArray(b.services) ? b.services : []);
  const sum = (arr) => (Array.isArray(arr) ? arr : []).reduce((s, x) => s + itemDiscAmt(x?.price, x?.discount, x?.discountType === "%" ? "%" : "₹"), 0);
  return r2(sum(svc) + sum(b.labItems) + sum(b.medicineItems));
};
// patch apply karo, net/due/status dobara nikalo. syncPaid=true => discount/price/type badalne par
// paid amount khud adjust (pehle poora paid tha to naya net, warna naye net se zyada nahi)
const rebuildItem = (s, patch, syncPaid) => {
  const next = { ...s, ...patch };
  next.discountType = next.discountType === "%" ? "%" : "₹";
  const net = r2(itemNetOf(next));
  let paid = Number(next.paidAmount) || 0;
  if (syncPaid) {
    const prevNet = r2(itemNetOf(s));
    const prevPaid = Number(s.paidAmount) || 0;
    paid = (prevPaid > 0 && prevPaid >= prevNet - 0.01) || (prevNet <= 0.01 && "price" in patch) ? net : Math.min(prevPaid, net);
  }
  paid = r2(paid);
  const mode = (next.paymentMode || "").toString().trim();
  const hasMode = mode !== "" && mode.toLowerCase() !== "n/a";
  let status = "Due";
  if (hasMode) {
    if (paid > 0 && paid >= net - 0.01) status = "Paid";
    else if (paid > 0) status = "Partial";
  }
  return { ...next, paidAmount: paid, dueAmount: r2(Math.max(0, net - paid)), paymentStatus: status };
};

// ✅ Service item ka net price (per-item discount minus karke) + clinic item me ab tak kitna paid hai
const svcNetPrice = (s) => {
  const price = Number(s?.price) || 0;
  const d = Number(s?.discount) || 0;
  const disc = s?.discountType === "%" ? (price * d) / 100 : d;
  return Math.max(0, price - disc);
};
const svcPaidNet = (s) => {
  const net = svcNetPrice(s);
  if ((s?.paymentStatus || "").toString().toLowerCase() === "paid") return net;
  const p = Number(s?.paidAmount) || 0;
  return p > 0 ? Math.min(p, net) : 0;
};

const getAmountBreakdown = (booking) => {
  if (!booking)
    return { clinic: 0, lab: 0, pharmacy: 0, total: 0, manualMedicineTotal: 0, manualLabTotal: 0, reviewTotal: 0 };

  const services = getBookingServices(booking);
  let clinic = 0, lab = 0, pharmacy = 0;

  services.forEach((s) => {
    const cat = classifyService(s);
    const price = svcNetPrice(s);
    if (s.isReviewService) clinic += price;
    else if (cat === "lab") lab += price;
    else if (cat === "pharmacy") pharmacy += price;
    else clinic += price;
  });

  const manualMedicineTotal = Number(booking?.medicineTotal) || 0;
  const manualLabTotal = Number(booking?.labTotal) || 0;
  pharmacy += manualMedicineTotal;
  lab += manualLabTotal;

  const reviewServices = Array.isArray(booking?.reviews) ? booking.reviews : [];
  const reviewTotal = reviewServices.reduce((sum, r) => sum + (Number(r.price) || 0), 0);

  const computed = clinic + lab + pharmacy;
  if (computed === 0) {
    const fallback =
      Number(booking.finalPayable) || Number(booking.finalPayableAmount) ||
      Number(booking.grandTotal) || Number(booking.totalAmount) || 0;
    clinic = fallback;
  }

  return { clinic, lab, pharmacy, total: clinic + lab + pharmacy, manualMedicineTotal, manualLabTotal, reviewTotal };
};

// ✅ Category-wise discount (Clinic / Lab / Pharmacy): amount ₹ + type label ("5%" ya "₹5")
const getCategoryDiscounts = (booking) => {
  const out = { clinic: { amt: 0, label: "" }, lab: { amt: 0, label: "" }, pharmacy: { amt: 0, label: "" } };
  if (!booking) return out;
  const groups = { clinic: [], lab: [], pharmacy: [] };
  getBookingServices(booking).forEach((s) => {
    if (s.isReviewService) return;
    const c = classifyService(s);
    (groups[c] || groups.clinic).push(s);
  });
  (Array.isArray(booking.labItems) ? booking.labItems : []).forEach((x) => groups.lab.push(x));
  (Array.isArray(booking.medicineItems) ? booking.medicineItems : []).forEach((x) => groups.pharmacy.push(x));
  Object.keys(groups).forEach((cat) => {
    const withDisc = groups[cat].filter((x) => (Number(x?.discount) || 0) > 0);
    const amt = withDisc.reduce((s, x) => s + itemDiscAmt(x.price, x.discount, x.discountType === "%" ? "%" : "₹"), 0);
    let label = "";
    if (withDisc.length > 0) {
      const t0 = withDisc[0].discountType === "%" ? "%" : "₹";
      const v0 = Number(withDisc[0].discount) || 0;
      const same = withDisc.every((x) => (x.discountType === "%" ? "%" : "₹") === t0 && (Number(x.discount) || 0) === v0);
      label = same && t0 === "%" ? `${v0}%` : "";
    }
    out[cat] = { amt: r2(amt), label };
  });
  // purana data: booking-level discount (items me nahi) => clinic me dikhao
  const bookDisc = Number(booking.discount) || 0;
  if (bookDisc > 0) {
    out.clinic.amt = r2(out.clinic.amt + bookDisc);
  }
  return out;
};
const fmtDiscAmt = (n) => { const v = r2(n); return Number.isInteger(v) ? String(v) : v.toFixed(2); };

const getBookingSubtotal = (booking) => {
  if (!booking) return 0;
  const items = getBookingServices(booking);
  return items.reduce((sum, s) => sum + svcNetPrice(s), 0);
};

const getBookingFinalPayable = (booking) => {
  if (!booking) return 0;
  const final =
    Number(booking.finalPayable) || Number(booking.finalPayableAmount) ||
    Number(booking.grandTotal) || Number(booking.totalAmount) || 0;
  if (final > 0) return final;
  const subtotal = getBookingSubtotal(booking);
  const commission = Number(booking.commissionAmount) || 0;
  const discount = Number(booking.discount) || 0;
  return subtotal - commission - discount;
};
const getBookingPaidInfo = (booking) => {
  if (!booking) return { final: 0, paid: 0, balance: 0, status: "Due" };

  const final = getBookingFinalPayable(booking);

  // Agar upar se final payable 0 aata hai, toh sab 0 hi rahega
  if (final <= 0) return { final: 0, paid: 0, balance: 0, status: "Due" };

  let totalDueFromItems = 0;
  let hasExplicitDue = false;

  // ✅ Lab Due
  if (Array.isArray(booking.labItems) && booking.labItems.length > 0) {
    totalDueFromItems += booking.labItems.reduce((sum, item) => sum + (Number(item.dueAmount) || 0), 0);
    hasExplicitDue = true;
  }

  // ✅ Pharmacy Due
  if (Array.isArray(booking.medicineItems) && booking.medicineItems.length > 0) {
    totalDueFromItems += booking.medicineItems.reduce((sum, item) => sum + (Number(item.dueAmount) || 0), 0);
    hasExplicitDue = true;
  }

  // ✅ Clinic Due
  const rawSvcList = Array.isArray(booking.serviceItems) && booking.serviceItems.length > 0
    ? booking.serviceItems
    : (Array.isArray(booking.services) ? booking.services : []);

  let clinicDueSum = 0;
  let hasExplicitClinicDue = false;
  rawSvcList.forEach(item => {
    const netPrice = itemNetOf(item);
    let paid = Number(item.paidAmount) || 0;
    if (paid === 0 && item.paymentStatus === "Paid") paid = netPrice;
    clinicDueSum += Math.max(0, netPrice - paid);
    if (item.dueAmount !== undefined || item.paidAmount !== undefined || item.paymentStatus === "Paid") {
      hasExplicitClinicDue = true;
    }
  });
  if (hasExplicitClinicDue) {
    totalDueFromItems += clinicDueSum;
    hasExplicitDue = true;
  }

  let balance, paid;
  if (hasExplicitDue) {
    balance = totalDueFromItems;
    paid = Math.max(0, final - balance);
  } else {
    // Agar per item due nahi mila, toh Booking ke overall status par bharosa karo
    const rawStatus = booking.paymentStatus || "Due";
    const status = rawStatus === "Pending" ? "Due" : rawStatus;

    if (status === "Paid") {
      paid = final;
      balance = 0;
    } else if (status === "Due") {
      paid = 0;
      balance = final;
    } else if (status === "Partial") {
      // Agar Partial hai, toh amountPaid check karo
      paid = Number(booking.amountPaid) || 0;
      balance = Math.max(0, final - paid);
    } else {
      paid = 0;
      balance = final;
    }
  }

  let status = "Due";
  if (paid >= final - 0.5 && paid > 0) status = "Paid";
  else if (paid > 0) status = "Partial";

  return { final, paid, balance, status };
};
const getCategoryStatuses = (booking) => {
  const breakdown = getAmountBreakdown(booking);
  const categories = ["clinic", "lab", "pharmacy"];
  const stored = booking?.categoryPayment || {};
  const result = {};
  const bookingPaid = booking?.paymentStatus === "Paid";

  categories.forEach((cat) => {
    const amt = Number(breakdown?.[cat]) || 0;
    if (amt <= 0) {
      result[cat] = "Empty";
      return;
    }

    let paidAmt = 0;
    let hasExplicit = false;

    if (cat === "clinic") {
      const rawSvcList = Array.isArray(booking?.serviceItems) && booking.serviceItems.length > 0
        ? booking.serviceItems
        : (Array.isArray(booking?.services) ? booking.services : []);
      const clinicItems = rawSvcList.filter((s) => !s.isReviewService && classifyService(s) === "clinic");
      hasExplicit = clinicItems.some((s) => {
        const m = (s.paymentMode || "").toString().trim().toLowerCase();
        return m && m !== "n/a";
      });
      if (hasExplicit && clinicItems.length > 0) {
        paidAmt = clinicItems.reduce((sum, item) => sum + svcPaidNet(item), 0);
      } else {
        paidAmt = Number(stored?.clinic?.paidAmount) || 0;
      }
    } else if (cat === "lab" && Array.isArray(booking?.labItems) && booking.labItems.length > 0) {
      hasExplicit = booking.labItems.some((item) => {
        const m = (item.paymentMode || "").toString().trim().toLowerCase();
        return m && m !== "n/a";
      });
      if (hasExplicit) {
        paidAmt = booking.labItems.reduce(
          (sum, item) => sum + ((item.paymentStatus || "").toLowerCase() === "paid"
            ? itemNetOf(item)
            : Math.min(Number(item.paidAmount) || 0, itemNetOf(item))),
          0
        );
      } else {
        paidAmt = Number(stored?.lab?.paidAmount) || 0;
      }
    } else if (cat === "pharmacy" && Array.isArray(booking?.medicineItems) && booking.medicineItems.length > 0) {
      hasExplicit = booking.medicineItems.some((item) => {
        const m = (item.paymentMode || "").toString().trim().toLowerCase();
        return m && m !== "n/a";
      });
      if (hasExplicit) {
        paidAmt = booking.medicineItems.reduce(
          (sum, item) => sum + ((item.paymentStatus || "").toLowerCase() === "paid"
            ? itemNetOf(item)
            : Math.min(Number(item.paidAmount) || 0, itemNetOf(item))),
          0
        );
      } else {
        paidAmt = Number(stored?.pharmacy?.paidAmount) || 0;
      }
    } else {
      paidAmt = Number(stored?.[cat]?.paidAmount) || 0;
    }

    if (!hasExplicit && bookingPaid && paidAmt <= 0 && amt > 0) {
      paidAmt = amt;
    }

    if (paidAmt >= amt - 0.5) result[cat] = "Paid";
    else if (paidAmt > 0) result[cat] = "Partial";
    else result[cat] = "Due";
  });

  return result;
};

const getCategoryPaymentModeDisplay = (booking, category) => {
  if (!booking) return "";

  let items = [];
  if (category === "clinic") {
    const svcList = Array.isArray(booking.serviceItems) && booking.serviceItems.length > 0
      ? booking.serviceItems
      : (Array.isArray(booking.services) ? booking.services : []);
    items = svcList.filter((s) => classifyService(s) === "clinic");
  } else if (category === "lab") {
    items = Array.isArray(booking.labItems) ? booking.labItems : [];
  } else if (category === "pharmacy") {
    items = Array.isArray(booking.medicineItems) ? booking.medicineItems : [];
  }

  if (items.length === 0) return "";

  const modes = [];
  items.forEach((it) => {
    const list = it.payments?.length ? it.payments.map((p) => p.mode) : [it.paymentMode];
    list.forEach((raw) => {
      const m = (raw || "").toString().trim().toLowerCase();
      if (m && m !== "n/a" && !modes.includes(m)) modes.push(m);
    });
  });
  if (modes.length === 0) {
    const fallback = (booking.paymentType || "").toString().trim().toLowerCase();
    return fallback ? modeToDisplay(fallback) : "";
  }

  return modes.map((m) => modeToDisplay(m)).join("/");
};

const fetchCityFromPincode = async (pincode) => {
  if (!pincode || pincode.trim().length < 6) return null;
  try {
    const res = await axios.get(`https://api.postalpincode.in/pincode/${encodeURIComponent(pincode.trim())}`);
    if (Array.isArray(res.data) && res.data[0]?.Status === "Success") {
      const offices = res.data[0].PostOffice || [];
      if (offices.length > 0) {
        const first = offices[0];
        return { city: first.District || first.Block || first.Name || "", state: first.State || "", area: first.Name || "", allOffices: offices };
      }
    }
    return null;
  } catch (err) { console.warn("City fetch failed:", err); return null; }
};

const computePaymentStatusFromAmount = (amountEntered, finalPayable) => {
  const amt = parseFloat(amountEntered) || 0;
  const final = parseFloat(finalPayable) || 0;
  // 👇 FIX: Agar amount 0 hai toh hamesha Due dikhega, chahe entered amount kuch bhi ho
  if (final <= 0) return "Due";
  if (amt <= 0) return "Due";
  if (amt >= final) return "Paid";
  return "Partial";
};

const computeDiscountAmount = (subtotal, discountValue, discountType) => {
  const val = parseFloat(discountValue) || 0;
  if (val <= 0) return 0;
  if (discountType === "%") return (subtotal * val) / 100;
  return val;
};

const computeFinancials = (serviceItems, { labTotal = 0, medicineTotal = 0, referralCommission = 0, discount = 0, discountType = "₹", partialAmount = 0, offerAmount = 0 } = {}) => {
  const servicesSubtotal = (serviceItems || []).reduce((sum, s) => sum + svcNetPrice(s), 0);
  const subtotal = servicesSubtotal + (Number(labTotal) || 0) + (Number(medicineTotal) || 0);
  const commissionPercent = parseFloat(referralCommission) || 0;
  const commissionAmount = (subtotal * commissionPercent) / 100;
  const discountAmount = computeDiscountAmount(subtotal, discount, discountType);
  const offerDeduction = Number(offerAmount) || 0;
  const finalPayable = Math.max(0, subtotal - commissionAmount - discountAmount - offerDeduction);

  const parsedPartial = parseFloat(partialAmount) || 0;
  const paymentStatus = computePaymentStatusFromAmount(parsedPartial, finalPayable);
  const amountPaid = paymentStatus === "Paid" ? finalPayable : (paymentStatus === "Partial" ? Math.min(parsedPartial, finalPayable) : 0);
  const balanceAmount = Math.max(0, finalPayable - amountPaid);

  return { servicesSubtotal, subtotal, commissionPercent, commissionAmount, discountAmount, offerDeduction, finalPayable, parsedPartial, paymentStatus, amountPaid, balanceAmount };
};

const DateRangePopup = ({
  isOpen, position, fromDate, toDate, onFromChange, onToChange, onClear, onClose, dataAttr,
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

  // Step indicator
  const currentStep = !fromDate ? 1 : (!toDate ? 2 : 3);

  const handleDayClick = (dateStr, isCurrentMonth) => {
    if (!isCurrentMonth) return;

    // Step 1: no from yet OR both are set → start fresh
    if (!fromDate || (fromDate && toDate)) {
      onFromChange(dateStr);
      onToChange("");
      setHoverDate(null);
    }
    // Step 2: from is set, to is not → set to
    else if (fromDate && !toDate) {
      if (dateStr >= fromDate) {
        onToChange(dateStr);
        onClose(); // ✅ From + To select hote hi calendar apne aap band
      } else {
        // User clicked earlier date → treat it as new FROM
        onFromChange(dateStr);
      }
      setHoverDate(null);
    }
  };

  const handleDayHover = (dateStr, isCurrentMonth) => {
    if (!isCurrentMonth) { setHoverDate(null); return; }
    // Only show hover preview in step 2
    if (fromDate && !toDate) setHoverDate(dateStr);
  };

  const isInRange = (d) => {
    if (!fromDate) return false;
    // Step 2: show preview from → hoverDate
    if (fromDate && !toDate && hoverDate) {
      const start = fromDate < hoverDate ? fromDate : hoverDate;
      const end = fromDate < hoverDate ? hoverDate : fromDate;
      return d > start && d < end;
    }
    // Step 3: both set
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

  return (
    <div
      data-attr={dataAttr}
      className="fixed bg-white border border-gray-200 rounded-2xl shadow-2xl overflow-hidden"
      style={{ top: position.top, left: position.left, zIndex: 999999, width: 340 }}
    >
      {/* ─── HEADER ─── */}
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

      {/* ─── STEP INDICATOR ─── */}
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
          {currentStep === 3 && "✅ Both dates selected"}
        </p>
      </div>

      {/* ─── FROM / TO DISPLAY BOXES ─── */}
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

      {/* ─── CALENDAR ─── */}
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

      {/* ─── FOOTER ─── */}
      <div className="flex items-center justify-between px-3 py-2 border-t border-gray-100 bg-gray-50">
        <button
          type="button"
          onClick={onClose}
          className="text-[11px] font-bold text-gray-600 hover:text-gray-900 px-2.5 py-1 rounded-md hover:bg-gray-100 transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};
// ✅ Date/Month field pe kahin bhi click karo to picker khul jaye (sirf icon pe nahi)
const openNativePicker = (e) => {
  try { if (e.currentTarget.showPicker) e.currentTarget.showPicker(); } catch (err) { /* ignore */ }
};

export default function Bookings() {
  const navigate = useNavigate();
  const location = useLocation();

  // 👇 YE LINES ADD KARO
  const userRole = localStorage.getItem("userRole");
  const isAdmin = userRole === "admin";
  // 👆

  // 🩺 DOCTOR LOGIN: agar logged-in employee ka role "Doctor" hai to sirf usi doctor ki bookings dikhengi
  const doctorLoginData = (() => {
    try {
      return JSON.parse(localStorage.getItem("employeeData") || localStorage.getItem("userData") || "{}") || {};
    } catch (e) { return {}; }
  })();
  const isDoctorUser =
    userRole === "employee" &&
    String(doctorLoginData.role || "").toLowerCase().includes("doctor");
  const loggedInDoctorName = doctorLoginData.name || localStorage.getItem("employeeName") || "";
  // spelling ka thoda fark (Vamsi / Vamshi, Dr / DR.) ignore karne ke liye naam ko "sound" form me badalta hai
  const normalizeDoctorName = (n) =>
    String(n || "")
      .toLowerCase()
      .replace(/\bdr\b\.?/g, " ")
      .replace(/[^a-z\s]/g, " ")
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w.replace(/h/g, "").replace(/y/g, "i").replace(/(.)\1+/g, "$1"))
      .sort()
      .join(" ");
  const isOwnDoctorBooking = (doctorName) =>
    normalizeDoctorName(doctorName) !== "" &&
    normalizeDoctorName(doctorName) === normalizeDoctorName(loggedInDoctorName);
  // 🩺 Doctor ko sirf CLINIC ka amount/payment dikhana hai (lab & pharmacy nahi)
  const getClinicOnlyPaidInfo = (booking) => {
    if (!booking) return { final: 0, paid: 0, balance: 0, status: "Due" };
    const clinic = Math.round(Number(getAmountBreakdown(booking).clinic) || 0);
    const st = getCategoryStatuses(booking).clinic;
    let paid = 0;
    if (st === "Paid") paid = clinic;
    else if (st === "Partial") {
      const items = (Array.isArray(booking.serviceItems) && booking.serviceItems.length > 0
        ? booking.serviceItems
        : (Array.isArray(booking.services) ? booking.services : [])
      ).filter((x) => !x.isReviewService && classifyService(x) === "clinic");
      const explicit = items.some((x) => {
        const m = (x.paymentMode || "").toString().trim().toLowerCase();
        return m && m !== "n/a";
      });
      paid = explicit
        ? items.reduce((sum, x) => sum + ((x.paymentStatus || "").toLowerCase() === "paid" ? (Number(x.price) || 0) : 0), 0)
        : (Number(booking?.categoryPayment?.clinic?.paidAmount) || 0);
      paid = Math.min(clinic, Math.round(paid));
    }
    return { final: clinic, paid, balance: Math.max(0, clinic - paid), status: st === "Empty" ? "Due" : st };
  };
  // 🩺 DOCTOR LOGIC END


  const [bookings, setBookings] = useState([]);
  const [filterOptionsSource, setFilterOptionsSource] = useState([]); // ✅ dropdown options: ALL bookings (unfiltered)
  const [backendStats, setBackendStats] = useState(null);
  // ✅ NEW: table view — "classic" (pehle jaisa) ya "latest" (row expand karke payment details)
  const [viewMode, setViewMode] = useState("classic"); // ✅ hamesha Classic se start hota hai
  const [expandedRows, setExpandedRows] = useState({});
  const changeViewMode = (v) => setViewMode(v);
  const toggleRowExpand = (id) => setExpandedRows((prev) => (prev[id] ? {} : { [id]: true })); // ✅ ek time par sirf ek row open
  const [categoryBreakdown, setCategoryBreakdown] = useState(null);
  // ✅ SERVER PAGINATION states
  const [categoryRevenueServer, setCategoryRevenueServer] = useState(null); // cards ka category revenue (poore filtered set ka, server se)
  const [totalCount, setTotalCount] = useState(0);            // filters ke baad total bookings (sirf ek page nahi)
  const [serverTotalPages, setServerTotalPages] = useState(0);
  const [calcSource, setCalcSource] = useState([]);           // calculation popup ke liye poori list (sirf jab popup chalna ho)
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const pageReqRef = useRef(0);                                // stale (purani) response ignore karne ke liye
  const summaryReqRef = useRef(0);
  const prevPageKeyRef = useRef(null);
  const prevSummaryKeyRef = useRef(null);
  const [doctors, setDoctors] = useState([]);
  const [allSlots, setAllSlots] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [referralContacts, setReferralContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ ...EMPTY_FORM });
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [formStep, setFormStep] = useState(1);
  // Doctor / Lab / Pharmacy buttons — ek time pe sirf ek mode.
  // Doctor = formData.doctorConsultation | Lab / Pharmacy = svcCats (["lab"] | ["pharmacy"])
  const [svcCats, setSvcCats] = useState([]);
  const catMode = svcCats.length === 1 ? svcCats[0] : ""; // "lab" | "pharmacy" | ""
  // ✅ Clinic Service button (naya) — Doctor / Clinic / Lab / Pharmacy me se ek time pe sirf ek
  const [clinicMode, setClinicMode] = useState(false);

  // Lab / Pharmacy rows (table ke Lab + / Pharmacy + popup jaise fields)
  const [catItems, setCatItems] = useState([]);
  const [catItemPrice, setCatItemPrice] = useState("");
  const [hcPicker, setHcPicker] = useState(null); // "lab" | "cat" => Home Collection amount picker popup


  // Prescription upload related states
  const [prescriptionUploadBooking, setPrescriptionUploadBooking] = useState(null);
  const [showPrescriptionUploadModal, setShowPrescriptionUploadModal] = useState(false);
  const [prescriptionFile, setPrescriptionFile] = useState(null);
  const [prescriptionPreview, setPrescriptionPreview] = useState("");
  const [scannedImageBase64, setScannedImageBase64] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanEffectApplying, setScanEffectApplying] = useState(false);
  const [scanApplied, setScanApplied] = useState(false);

  // ✅ Scanner canvas: image/processed image badalte hi khud draw (setTimeout hack ki zaroorat nahi)
  useEffect(() => {
    if (!isScanning || !scannedImageBase64) return;
    const canvas = document.getElementById("scanCanvas");
    if (!canvas) return;
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      canvas.getContext("2d").drawImage(img, 0, 0);
    };
    img.src = scannedImageBase64;
  }, [isScanning, scannedImageBase64]);
  const [uploadingPrescription, setUploadingPrescription] = useState(false);
  const [prescriptionUploadMode, setPrescriptionUploadMode] = useState("upload"); // "upload" | "camera" | "view"
  const [prescriptionRemarks, setPrescriptionRemarks] = useState("");
  const cameraInputRef = useRef(null);
  const fileInputRef = useRef(null);

  const catNet = (s) => {
    const price = Number(s.price) || 0;
    const discount = Number(s.discount) || 0;
    const discountAmt = (s.discountType || "₹") === "%" ? (price * discount) / 100 : discount;
    return Math.max(0, price - discountAmt);
  };
  const recalcCatItem = (s) => {
    const net = catNet(s);
    const paid = Number(s.paidAmount) || 0;
    let status = "Due";
    if (s.paymentMode && String(s.paymentMode).trim() !== "") {
      if (paid > 0 && paid >= net) status = "Paid";
      else if (paid > 0) status = "Partial";
    }
    return { ...s, dueAmount: Math.max(0, net - paid), paymentStatus: status };
  };
  // ✅ Price / Discount / Disc Type badalne par Payment (paid) auto-sync: pehle full paid tha to naye net ke barabar, warna min(paid, net)
  const updateCatItem = (index, patch) =>
    setCatItems((prev) => prev.map((s, i) => {
      if (i !== index) return s;
      const next = { ...s, ...patch };
      if ("price" in patch || "discount" in patch || "discountType" in patch) {
        const prevNet = catNet(s);
        const newNet = Math.round(catNet(next) * 100) / 100;
        const prevPaid = Number(s.paidAmount) || 0;
        const wasFull = (prevPaid > 0 && prevPaid >= prevNet - 0.01) || (prevNet <= 0.01 && "price" in patch);
        next.paidAmount = wasFull ? newNet : Math.min(prevPaid, newNet);
      }
      return recalcCatItem(next);
    }));
  const removeCatItem = (index) => setCatItems((prev) => prev.filter((_, i) => i !== index));
  const addCatItem = (isHome = false, overridePrice) => {
    const raw = String(overridePrice !== undefined ? overridePrice : catItemPrice).trim();
    if (!raw) { showToast(`Please enter ${catMode === "lab" ? "lab" : "medicine"} amount`, "error"); return; }
    if (Number(raw) < 0) { showToast("Invalid amount", "error"); return; }
    const p = Number(raw) || 0;
    setCatItems((prev) => [...prev, {
      serviceId: "",
      name: catMode === "lab" ? (isHome === true ? "Home Collection" : `Lab Test ${prev.length + 1}`) : `Medicine ${prev.length + 1}`,
      price: p, discount: 0, discountType: "₹",
      paidAmount: p, dueAmount: 0, description: "", // ✅ Payment auto-fill (edit/clear kar sakte ho)
      paymentMode: "", paymentStatus: "Due", transactionId: "",
    }]);
    if (overridePrice === undefined) setCatItemPrice("");
  };

  // Mode buttons
  const selectDoctorMode = () => {
    setSvcCats([]); setCatItems([]); setCatItemPrice("");
    setClinicMode(false);
    setFormData((p) => ({
      ...p,
      doctorConsultation: !p.doctorConsultation,
      // naye booking me mode badalte hi purani services hata do (edit me nahi)
      ...(editingId ? {} : { serviceItems: [], serviceName: "", servicePrice: "" }),
    }));
  };
  const selectClinicMode = () => {
    setSvcCats([]); setCatItems([]); setCatItemPrice("");
    setFormData((p) => ({
      ...p, doctorConsultation: false, doctorId: "", slotId: "",
      serviceItems: [], serviceName: "", servicePrice: "",
    }));
    setClinicMode((v) => !v);
  };
  const selectCatMode = (mode) => {
    setClinicMode(false);
    setCatItems([]); setCatItemPrice("");
    if (svcCats.includes(mode)) { setSvcCats([]); return; } // dobara click = unselect
    setSvcCats([mode]);
    // Lab: referred doctor dropdown ke liye all doctors ki list fresh fetch
    if (mode === "lab") fetchDoctors();
    // Lab / Pharmacy me services + doctor section nahi chahiye
    setFormData((p) => ({
      ...p, doctorConsultation: false, doctorId: "", slotId: "",
      serviceItems: [], serviceName: "", servicePrice: "",
    }));
  };

  // Lab / Pharmacy mode ka financial summary (form + booking payload dono isi se)
  const getCatSummary = () => {
    const isLab = catMode === "lab";
    const items = catItems.map((s, idx) => {
      const price = Number(s.price) || 0;
      const discount = Number(s.discount) || 0;
      const dType = s.discountType || "₹";
      const net = catNet(s);
      let paid = Number(s.paidAmount) || 0;
      if (s.paymentStatus === "Paid" && paid === 0) paid = net;
      return {
        serviceId: "",
        name: s.name || (isLab ? `Lab Test ${idx + 1}` : `Medicine ${idx + 1}`),
        price, discount, discountType: dType,
        paidAmount: paid, dueAmount: Math.max(0, net - paid),
        description: s.description || "",
        category: isLab ? "lab" : "pharmacy",
        paymentMode: s.paymentMode || "",
        paymentStatus: s.paymentStatus || "Due",
        transactionId: s.transactionId || "",
      };
    });
    const total = catItems.reduce((sum, s) => sum + catNet(s), 0);
    const paidTotal = items.reduce((sum, s) => sum + s.paidAmount, 0);
    const fin = computeFinancials([], {
      labTotal: isLab ? total : 0, medicineTotal: isLab ? 0 : total,
      referralCommission: formData.referralCommission,
      discount: 0, discountType: "₹",
      partialAmount: paidTotal,
      offerAmount: appliedOffer?.offerAmount || 0,
    });
    const firstMode = (items.find((s) => s.paidAmount > 0 && s.paymentMode) || {}).paymentMode || "";
    const bookingMode = /credit/i.test(firstMode) ? "card" : String(firstMode).toLowerCase();
    return { isLab, items, total, paidTotal, fin, bookingMode };
  };

  // popup khulte hi hamesha Step 1 se start ho
  useEffect(() => {
    if (showForm) { setFormStep(1); setSvcCats([]); setCatItems([]); setCatItemPrice(""); setClinicMode(false); }
  }, [showForm]);

  // ✅ Validity: patient ne isi doctor ko validity ke andar pehle paid consultation di hai => fee 0 (backend se check)
  const [consultFree, setConsultFree] = useState(null);
  useEffect(() => {
    if (!showForm || editingId || !formData.doctorConsultation || !formData.doctorId) { setConsultFree(null); return; }
    const phone = String(formData.phone || "").trim();
    if (phone.length < 7) { setConsultFree(null); return; }
    const doc = doctors.find((d) => (d._id || d.id) === formData.doctorId);
    let cancelled = false;
    const t = setTimeout(async () => {
      try {
        const res = await api.get(`/appointment-slots/consultation-validity`, {
          params: {
            phone,
            doctorId: formData.doctorId,
            doctorName: doc?.name || "",
            date: formData.appointmentDate || new Date().toISOString().split("T")[0],
            validity: doc?.validity || "",
          },
        });
        if (!cancelled) setConsultFree(res.data?.free ? { ...res.data, doctorId: formData.doctorId } : null);
      } catch (err) {
        if (!cancelled) setConsultFree(null);
      }
    }, 400);
    return () => { cancelled = true; clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showForm, editingId, formData.doctorConsultation, formData.doctorId, formData.phone, formData.appointmentDate, doctors]);

  // Doctor Consultation checkbox: doctor chuna to uski consultationFee ek service ki tarah auto-add (sirf new booking me)
  useEffect(() => {
    if (!showForm || editingId) return;
    setFormData((prev) => {
      const rest = (prev.serviceItems || []).filter((s) => !s.isDoctorConsultation);
      const hadAuto = rest.length !== (prev.serviceItems || []).length;

      // checkbox off => doctor/slot + auto service hata do
      if (!prev.doctorConsultation) {
        if (!hadAuto && !prev.doctorId && !prev.slotId) return prev;
        return { ...prev, serviceItems: rest, doctorId: "", slotId: "" };
      }

      const doc = doctors.find((d) => (d._id || d.id) === prev.doctorId);
      if (!doc) {
        if (!hadAuto) return prev;
        return { ...prev, serviceItems: rest };
      }

      const isFree = !!(consultFree && consultFree.free && consultFree.doctorId === prev.doctorId);
      const fee = isFree ? 0 : (Number(doc.consultationFee) || 0);
      const existing = (prev.serviceItems || []).find((s) => s.isDoctorConsultation);
      if (existing && Number(existing.price) === fee && existing.doctorRefId === prev.doctorId && !!existing.isFreeConsult === isFree) return prev;

      return {
        ...prev,
        serviceItems: [
          {
            _id: "", serviceId: "", name: "Doctor Consultation", price: fee,
            description: isFree ? `Free revisit (valid till ${consultFree.validUntil})` : "", category: "clinic", custom: false,
            isDoctorConsultation: true, doctorRefId: prev.doctorId, isFreeConsult: isFree,
          },
          ...rest,
        ],
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.doctorConsultation, formData.doctorId, doctors, showForm, editingId, consultFree]);


  const getPrescriptionUrl = (booking) => {
    if (!booking) return "";
    const url =
      booking.prescriptionUrl ||
      booking.prescriptionFileUrl ||
      booking.prescription?.url ||
      booking.prescriptionImage ||
      "";
    return url ? String(url) : "";
  };

  // ✅ Prescription file ka full URL: server root (…/api hata ke) + /uploads/... ; absolute URL ho to waisa hi
  const getPrescriptionFileSrc = (url) => {
    if (!url) return "";
    const u = String(url);
    if (/^(https?:)?\/\//i.test(u) || u.startsWith("data:") || u.startsWith("blob:")) return u;
    const root = String(API_BASE_URL || "").replace(/\/api\/?$/, "");
    return `${root}${u.startsWith("/") ? "" : "/"}${u}`;
  };

  const openPrescriptionUploadModal = (bookingOrPatient) => {
    if (!bookingOrPatient) return;

    // ✅ FIX: Agar patient object mein prescriptionUrl nahi hai, toh main `bookings` state se dhoondho
    const actualBooking = bookings.find(b => b._id === bookingOrPatient._id || b._id === bookingOrPatient.bookingId) || bookingOrPatient;

    const existing = getPrescriptionUrl(actualBooking);

    setPrescriptionUploadBooking(actualBooking);
    setPrescriptionFile(null);
    setPrescriptionPreview(existing || "");
    setPrescriptionRemarks(actualBooking.prescriptionRemarks || "");
    setPrescriptionUploadMode(existing ? "view" : "upload");
    setShowPrescriptionUploadModal(true);
  };


  // REPLACE existing handlePrescriptionFileChange with this:
  const handlePrescriptionFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("Please select an image file for scanning", "error");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showToast("File size must be less than 10MB", "error");
      return;
    }

    setPrescriptionFile(file);
    setScanApplied(false);
    setScanEffectApplying(false);
    setIsScanning(true); // Scanner modal open karo

    // Image ko Base64 me convert karo
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result;
      setScannedImageBase64(base64);

      // 🆕 FIX: Canvas ka size set karna zaroori hai warna blank dikhega
      setTimeout(() => {
        const canvas = document.getElementById("scanCanvas");
        if (canvas) {
          const ctx = canvas.getContext("2d");
          const img = new Image();
          img.onload = () => {
            // Canvas ko image ke barabar size do
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0);
          };
          img.src = base64;
        }
      }, 100); // Thoda delay taaki DOM render ho jaye
    };
    reader.readAsDataURL(file);
  };

  // REPLACE existing handleSavePrescription with this:
  const handleSavePrescription = async () => {
    if (!prescriptionUploadBooking) return;

    if (!prescriptionFile && !scannedImageBase64) {
      showToast("Please select a prescription file to upload", "error");
      return;
    }

    setUploadingPrescription(true);
    try {
      let fileToUpload = prescriptionFile;

      // 🆕 LOGIC: Agar scannedImageBase64 hai (yani user ne scan kiya hai), toh usse PDF banao
      if (scannedImageBase64) {
        const pdf = new jsPDF();

        // Image properties nikalo
        const imgProps = pdf.getImageProperties(scannedImageBase64);
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

        // PDF me image add karo
        pdf.addImage(scannedImageBase64, "JPEG", 0, 0, pdfWidth, pdfHeight);

        // PDF Blob banao
        const pdfBlob = pdf.output("blob");

        // File object create karo backend ke liye
        fileToUpload = new File([pdfBlob], `prescription_scanned_${prescriptionUploadBooking._id}.pdf`, {
          type: "application/pdf",
        });
      }

      const booking = prescriptionUploadBooking;
      const formData = new FormData();
      formData.append("prescription", fileToUpload);
      formData.append("prescriptionRemarks", prescriptionRemarks || "");
      formData.append("bookingId", booking._id);

      const res = await axios.post(
        `${API_BASE_URL}/appointment-slots/upload-prescription/${booking._id}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      if (res?.data?.success) {
        showToast("✅ Prescription Scanned & Uploaded as PDF!", "success");

        const newUrl = res.data.url || res.data.data?.prescriptionUrl || "";
        const newUploadedAt = res.data.data?.prescriptionUploadedAt || new Date().toISOString();

        setPrescriptionUploadBooking((prev) => ({
          ...prev,
          prescriptionUrl: newUrl,
          prescriptionUploadedAt: newUploadedAt,
          prescriptionRemarks: prescriptionRemarks || "",
        }));
        setPrescriptionPreview(newUrl);
        setPrescriptionUploadMode("view");

        // Reset states
        setPrescriptionFile(null);
        setScannedImageBase64(null);
        setScanApplied(false);
        setIsScanning(false);

        setBookings((prevBookings) =>
          prevBookings.map((b) =>
            b._id === booking._id
              ? {
                ...b,
                prescriptionUrl: newUrl,
                prescriptionUploadedAt: newUploadedAt,
                prescriptionRemarks: prescriptionRemarks || "",
              }
              : b
          )
        );

        await fetchBookings();
        if (typeof refreshPatientBookings === "function") refreshPatientBookings();
      } else {
        showToast(res.data?.message || "Failed to upload prescription", "error");
      }
    } catch (err) {
      console.error("Prescription upload error:", err);
      showToast(err.response?.data?.message || "Failed to upload prescription", "error");
    } finally {
      setUploadingPrescription(false);
    }
  };


  const goToStep = (n) => {
    setFormStep(n);
    const el = document.getElementById("op-form-modal");
    if (el) el.scrollTo({ top: 0, behavior: "smooth" });
  };
  const [slotsLoading, setSlotsLoading] = useState(false);

  const [services, setServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(false);
  const [filteredServices, setFilteredServices] = useState([]);
  const [showServiceSuggestions, setShowServiceSuggestions] = useState(false);

  const [showStatusModal, setShowStatusModal] = useState(false);
  const [statusModalBooking, setStatusModalBooking] = useState(null);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [openPaymentDropdown, setOpenPaymentDropdown] = useState(null);
  const [paymentUpdating, setPaymentUpdating] = useState(false);

  const [existingPatient, setExistingPatient] = useState(null);
  const [showExistingPatientPopup, setShowExistingPatientPopup] = useState(false);
  const [searchingPatient, setSearchingPatient] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [feeTypeFilter, setFeeTypeFilter] = useState("All");
  const [doctorFilter, setDoctorFilter] = useState("All");
  const [bookingTypeFilter, setBookingTypeFilter] = useState("All");
  const [revenueCategoryFilter, setRevenueCategoryFilter] = useState("All");
  const [paymentTypeFilter, setPaymentTypeFilter] = useState("All");
  const [referredByFilter, setReferredByFilter] = useState("All");
  const [addedByFilter, setAddedByFilter] = useState("All");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [apptFromDate, setApptFromDate] = useState("");
  const [apptToDate, setApptToDate] = useState("");
  const [timeFilter, setTimeFilter] = useState("today");
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [activeCardFilter, setActiveCardFilter] = useState("all");
  const [activeFilter, setActiveFilter] = useState("all");

  const [showMoreFilters, setShowMoreFilters] = useState(false);
  // ✅ Table scroll box ki height: screen ke neeche tak (footer + horizontal scrollbar hamesha screen me dikhe)
  const tableScrollRef = useRef(null);
  const [tableMaxH, setTableMaxH] = useState(null);
  useEffect(() => {
    let raf = 0;
    const calc = () => {
      raf = 0;
      const el = tableScrollRef.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      const FOOTER_SPACE = 84; // pagination footer + card padding
      const h = Math.max(240, Math.floor(window.innerHeight - Math.max(top, 56) - FOOTER_SPACE));
      setTableMaxH((prev) => (prev === h ? prev : h));
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(calc); };
    calc();
    window.addEventListener("scroll", schedule, true);
    window.addEventListener("resize", schedule);
    let ro = null;
    if (typeof ResizeObserver !== "undefined") { ro = new ResizeObserver(schedule); ro.observe(document.body); }
    const t1 = setTimeout(calc, 300);
    return () => {
      window.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", schedule);
      if (ro) ro.disconnect();
      clearTimeout(t1);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [showMoreFilters]);

  const [showRegDatePopup, setShowRegDatePopup] = useState(false);
  const [showApptDatePopup, setShowApptDatePopup] = useState(false);
  const [regPopupPos, setRegPopupPos] = useState({ top: 0, left: 0 });
  const [apptPopupPos, setApptPopupPos] = useState({ top: 0, left: 0 });

  const [showMobileWelcome, setShowMobileWelcome] = useState(false);

  const [showCalculationPopup, setShowCalculationPopup] = useState(false);
  const [calculationData, setCalculationData] = useState(null);
  const [userClosedCalcPopup, setUserClosedCalcPopup] = useState(false);

  const [toast, setToast] = useState(null);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showPatientModal, setShowPatientModal] = useState(false);
  const [patientBookings, setPatientBookings] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [selectedBookingForPrescription, setSelectedBookingForPrescription] = useState(null);
  const prescriptionRef = useRef(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(() => {
    const saved = localStorage.getItem("opMgmt_itemsPerPage");
    return saved ? parseInt(saved, 10) : 10;
  });

  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [invoiceModalUrl, setInvoiceModalUrl] = useState("");
  const [invoiceModalBooking, setInvoiceModalBooking] = useState(null);
  const [invoiceLoading, setInvoiceLoading] = useState(null);
  const [invoiceSending, setInvoiceSending] = useState(null);

  const [showMedicineTotalModal, setShowMedicineTotalModal] = useState(false);
  const [medicineTotalBooking, setMedicineTotalBooking] = useState(null);
  const [editingMedicineTotal, setEditingMedicineTotal] = useState("");
  const [savingMedicineTotal, setSavingMedicineTotal] = useState(false);

  const [showLabTotalModal, setShowLabTotalModal] = useState(false);
  const [labTotalBooking, setLabTotalBooking] = useState(null);
  const [editingLabTotal, setEditingLabTotal] = useState("");
  const [savingLabTotal, setSavingLabTotal] = useState(false);

  const [showLabItemsModal, setShowLabItemsModal] = useState(false);
  const [labItemsBooking, setLabItemsBooking] = useState(null);
  const [labItemsList, setLabItemsList] = useState([]);
  const [labItemPrice, setLabItemPrice] = useState("");
  const [savingLabItems, setSavingLabItems] = useState(false);

  const [showPharmacyItemsModal, setShowPharmacyItemsModal] = useState(false);
  const [pharmacyItemsBooking, setPharmacyItemsBooking] = useState(null);
  const [pharmacyItemsList, setPharmacyItemsList] = useState([]);
  const [pharmacyItemPrice, setPharmacyItemPrice] = useState("");
  const [savingPharmacyItems, setSavingPharmacyItems] = useState(false);

  const [showPartialModal, setShowPartialModal] = useState(false);
  const [partialBooking, setPartialBooking] = useState(null);
  const [partialCategory, setPartialCategory] = useState(null);
  const [partialAmountInput, setPartialAmountInput] = useState("");
  const [savingPartial, setSavingPartial] = useState(false);
  const [partialPaymentType, setPartialPaymentType] = useState("cash");

  const [showPaymentTypeEditModal, setShowPaymentTypeEditModal] = useState(false);
  const [paymentTypeEditBooking, setPaymentTypeEditBooking] = useState(null);
  const [paymentTypeEditValue, setPaymentTypeEditValue] = useState("cash");
  const [savingPaymentTypeEdit, setSavingPaymentTypeEdit] = useState(false);

  const [citySuggestions, setCitySuggestions] = useState([]);
  const [fetchingCity, setFetchingCity] = useState(false);
  const [showCitySuggestions, setShowCitySuggestions] = useState(false);
  const pincodeDebounceRef = useRef(null);

  const [showVitalsModal, setShowVitalsModal] = useState(false);
  const [vitalsBooking, setVitalsBooking] = useState(null);
  const [vitalsData, setVitalsData] = useState({ temp: "", bp: "", pr: "", weight: "", glucose: "" });
  const [savingVitals, setSavingVitals] = useState(false);

  const [togglingStatus, setTogglingStatus] = useState(null);

  const [selectedCustomerOffers, setSelectedCustomerOffers] = useState([]);
  const [selectedOfferId, setSelectedOfferId] = useState("");
  const [appliedOffer, setAppliedOffer] = useState(null);

  const [showClinicServicesModal, setShowClinicServicesModal] = useState(false);
  const [clinicServicesBooking, setClinicServicesBooking] = useState(null);
  const [clinicServicesList, setClinicServicesList] = useState([]);
  const [clinicServiceInput, setClinicServiceInput] = useState("");
  const [clinicServicePrice, setClinicServicePrice] = useState("");
  const [clinicServiceSuggestions, setClinicServiceSuggestions] = useState([]);
  const [showClinicServiceSuggestions, setShowClinicServiceSuggestions] = useState(false);
  const [savingClinicServices, setSavingClinicServices] = useState(false);

  const [selectedServiceId, setSelectedServiceId] = useState("");

  const [openActionDropdown, setOpenActionDropdown] = useState(null);
  const [actionMenuPos, setActionMenuPos] = useState({ top: null, bottom: null, right: 0, maxHeight: 420 });

  // ✅ 3-dot menu fixed position pe hai — scroll / resize par band kar do
  useEffect(() => {
    if (!openActionDropdown) return;
    const close = () => setOpenActionDropdown(null);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [openActionDropdown]);

  const toggleActionMenu = (e, patientId) => {
    e.stopPropagation();
    if (openActionDropdown === patientId) { setOpenActionDropdown(null); return; }
    const rect = e.currentTarget.getBoundingClientRect();
    const gap = 6, margin = 10;
    const spaceBelow = window.innerHeight - rect.bottom - margin;
    const spaceAbove = rect.top - margin;
    const openUp = spaceBelow < 300 && spaceAbove > spaceBelow; // neeche jagah kam ho to upar khulega
    setActionMenuPos(
      openUp
        ? { top: null, bottom: window.innerHeight - rect.top + gap, right: window.innerWidth - rect.right, maxHeight: spaceAbove - gap }
        : { top: rect.bottom + gap, bottom: null, right: window.innerWidth - rect.right, maxHeight: spaceBelow - gap }
    );
    setOpenActionDropdown(patientId);
  };


  // ✅ Naya State Confirmation Modal ke liye
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, type: "", index: null });


  // ✅ Naye States Clear Due ke liye
  const [showClearDueModal, setShowClearDueModal] = useState(false);
  const [clearDuePaymentType, setClearDuePaymentType] = useState("Cash");
  const [clearDueCategory, setClearDueCategory] = useState("lab");
  const [clearDueTransactionId, setClearDueTransactionId] = useState("");
  const [clearDuePaidDate, setClearDuePaidDate] = useState("");   // ✅ NAYA

  const phoneInputRef = useRef(null);
  const nameInputRef = useRef(null);
  const searchTimeoutRef = useRef(null);

  const API_BASE_INVURL = 'https://clientapi.timelyhealth.ai';
  //const API_BASE_INVURL = 'https://clientapi.timelyhealth.ai';



  const computeCategoryPaymentFromBooking = (booking, overrides = {}) => {
    if (!booking) {
      return {
        clinic: { paidAmount: 0 },
        lab: { paidAmount: 0 },
        pharmacy: { paidAmount: 0 },
      };
    }

    const bd = getAmountBreakdown(booking);
    const existing = booking.categoryPayment;
    const wasPaid = booking.paymentStatus === "Paid";

    const labList = overrides.labItems !== undefined
      ? overrides.labItems
      : (Array.isArray(booking.labItems) ? booking.labItems : []);

    const medList = overrides.medicineItems !== undefined
      ? overrides.medicineItems
      : (Array.isArray(booking.medicineItems) ? booking.medicineItems : []);

    const svcList = overrides.serviceItems !== undefined
      ? overrides.serviceItems
      : (Array.isArray(booking.serviceItems) && booking.serviceItems.length > 0
        ? booking.serviceItems
        : (Array.isArray(booking.services) ? booking.services : []));

    const clinicItems = svcList.filter(
      (s) => !s.isReviewService && classifyService(s) === "clinic"
    );
    const hasExplicitClinicPerItem = clinicItems.some(
      (s) => {
        const m = (s.paymentMode || "").toString().trim().toLowerCase();
        return m && m !== "n/a";
      }
    );
    let clinicPaid = 0;
    if (hasExplicitClinicPerItem && clinicItems.length > 0) {
      clinicPaid = clinicItems.reduce((sum, item) => sum + svcPaidNet(item), 0);
    } else if (existing?.clinic?.paidAmount !== undefined) {
      clinicPaid = Number(existing.clinic.paidAmount) || 0;
    } else if (wasPaid && labList.length === 0 && medList.length === 0 && Number(bd.clinic) > 0) {
      clinicPaid = Number(bd.clinic) || 0;
    }

    let labPaid = 0;
    const hasExplicitLab = labList.some((item) => {
      const m = (item.paymentMode || "").toString().trim().toLowerCase();
      return m && m !== "n/a";
    });
    if (hasExplicitLab && labList.length > 0) {
      labPaid = labList.reduce(
        (sum, item) =>
          sum + ((item.paymentStatus || "").toLowerCase() === "paid" ? (Number(item.price) || 0) : 0),
        0
      );
    } else if (existing?.lab?.paidAmount !== undefined && existing.lab.paidAmount > 0) {
      labPaid = Number(existing.lab.paidAmount) || 0;
    } else if (wasPaid && Number(bd.lab) > 0) {
      labPaid = Number(bd.lab) || 0;
    }

    let pharmacyPaid = 0;
    const hasExplicitPharmacy = medList.some((item) => {
      const m = (item.paymentMode || "").toString().trim().toLowerCase();
      return m && m !== "n/a";
    });
    if (hasExplicitPharmacy && medList.length > 0) {
      pharmacyPaid = medList.reduce(
        (sum, item) =>
          sum + ((item.paymentStatus || "").toLowerCase() === "paid" ? (Number(item.price) || 0) : 0),
        0
      );
    } else if (existing?.pharmacy?.paidAmount !== undefined && existing.pharmacy.paidAmount > 0) {
      pharmacyPaid = Number(existing.pharmacy.paidAmount) || 0;
    } else if (wasPaid && Number(bd.pharmacy) > 0) {
      pharmacyPaid = Number(bd.pharmacy) || 0;
    }

    return {
      clinic: { paidAmount: clinicPaid },
      lab: { paidAmount: labPaid },
      pharmacy: { paidAmount: pharmacyPaid },
    };
  };

  const computeExistingPaidTotal = (booking, overrides = {}) => {
    if (!booking) return 0;
    const snap = computeCategoryPaymentFromBooking(booking, overrides);
    return (
      (snap.clinic?.paidAmount || 0) +
      (snap.lab?.paidAmount || 0) +
      (snap.pharmacy?.paidAmount || 0)
    );
  };

  const buildCategoryPaymentSnapshot = (booking, overrides = {}) => {
    return computeCategoryPaymentFromBooking(booking, overrides);
  };

  const hasActiveFilters =
    searchQuery !== "" || statusFilter !== "All" || feeTypeFilter !== "All" ||
    doctorFilter !== "All" || bookingTypeFilter !== "All" ||
    fromDate !== "" || toDate !== "" || apptFromDate !== "" || apptToDate !== "" ||
    (selectedMonth && selectedMonth !== "") ||
    (timeFilter && timeFilter !== "All") ||
    revenueCategoryFilter !== "All" || paymentTypeFilter !== "All" ||
    referredByFilter !== "All" || addedByFilter !== "All";

  useEffect(() => {
    const isMobile = window.innerWidth < 1024;
    // Online Appointments page: welcome popup nahi
  }, []);

  const handleMobileWelcomeChoice = (choice) => {
    setShowMobileWelcome(false);
    if (choice === "register") setTimeout(() => { handleAddNewPatient(); }, 200);
  };

  const openClinicServicesModal = (booking) => {
    if (!booking) return;
    const allServices = getBookingServices(booking);
    const clinicOnly = allServices.filter((s) => {
      if (s.isReviewService) return false;
      return classifyService(s) === "clinic";
    });

    setClinicServicesList(clinicOnly.map((s) => {
      const price = Number(s.price) || 0;
      const discount = Number(s.discount) || 0;
      const netPrice = itemNetOf(s);
      const isPaid = (s.paymentStatus || "").toLowerCase() === "paid";

      let paidAmount = Number(s.paidAmount) || 0;
      if (isPaid && paidAmount === 0) paidAmount = netPrice;
      const dueAmount = Math.max(0, netPrice - paidAmount);

      return {
        serviceId: s.serviceId || s._id || "",
        name: s.name,
        price,
        discount,
        discountType: s.discountType === "%" ? "%" : "₹",
        paidAmount,
        dueAmount,
        description: s.description || "",
        paymentMode: s.paymentMode === "N/A" ? "" : (s.paymentMode || ""),
        paymentStatus: s.paymentStatus || (isPaid ? "Paid" : "Due"),
        transactionId: s.transactionId || "",
        payments: s.payments || [],
        _wasPaid: isPaid,
      };
    }));

    setClinicServicesBooking(booking);
    setClinicServiceInput("");
    setClinicServicePrice("");
    setClinicServiceSuggestions([]);
    setShowClinicServiceSuggestions(false);
    setShowClinicServicesModal(true);
  };

  const handleAddClinicServiceItem = (service) => {
    if (!service) return;
    setClinicServicesList((prev) => [...prev, {
      serviceId: service._id || "",
      name: service.name,
      price: Number(service.price) || 0,
      discount: 0,
      discountType: "₹",
      paidAmount: 0,
      dueAmount: Number(service.price) || 0,
      description: service.description || "",
      paymentMode: "N/A",
      paymentStatus: "",
      transactionId: "",
      _wasPaid: false,
    }]);
    setClinicServiceInput("");
    setClinicServicePrice("");
    setClinicServiceSuggestions([]);
    setShowClinicServiceSuggestions(false);
  };

  const handleAddCustomClinicService = async () => {
    const name = clinicServiceInput.trim();
    const price = clinicServicePrice.trim();
    if (!name) { showToast("Please enter a service name", "error"); return; }
    if (!price) { showToast("Please enter service price", "error"); return; }
    const existingService = services.find((s) => s.name.toLowerCase() === name.toLowerCase());
    if (existingService) { handleAddClinicServiceItem(existingService); return; }

    try {
      const res = await api.post(`/services/addservice`, { name, price: parseFloat(price), description: "" });
      if (res?.data?.success) {
        const newService = res.data.data;
        await fetchServices();
        setClinicServicesList((prev) => [...prev, {
          serviceId: newService._id || "",
          name: newService.name,
          price: Number(newService.price) || 0,
          description: newService.description || "",
          paymentMode: "N/A",
          paymentStatus: "",
          _wasPaid: false,
        }]);
        setClinicServiceInput("");
        setClinicServicePrice("");
        setClinicServiceSuggestions([]);
        setShowClinicServiceSuggestions(false);
        showToast(`Service "${newService.name}" created and added!`, "success");
      } else { showToast(res.data?.message || "Failed to create service", "error"); }
    } catch (error) { showToast(error.response?.data?.message || "Failed to create service", "error"); }
  };

  const handleRemoveClinicServiceItem = (index) => {
    setDeleteConfirm({ isOpen: true, type: "clinic", index });
  };


  const handleConfirmDeleteItem = () => {
    const { type, index } = deleteConfirm;
    if (type === "lab") {
      setLabItemsList((prev) => prev.filter((_, i) => i !== index));
    } else if (type === "pharmacy") {
      setPharmacyItemsList((prev) => prev.filter((_, i) => i !== index));
    } else if (type === "clinic") {
      setClinicServicesList((prev) => prev.filter((_, i) => i !== index));
    }
    setDeleteConfirm({ isOpen: false, type: "", index: null });
  };

  const handleUpdateClinicServicePrice = (index, newPrice) => {
    setClinicServicesList((prev) => prev.map((s, i) => (i === index ? rebuildItem(s, { price: Number(newPrice) || 0 }, true) : s)));
  };


  const handleUpdateClinicServicePaymentMode = (index, mode) => {
    setClinicServicesList((prev) => prev.map((s, i) => (i === index ? rebuildItem(s, { paymentMode: mode }, false) : s)));
  };


  const handleUpdateClinicServicePaidAmount = (index, newPaid) => {
    setClinicServicesList((prev) => prev.map((s, i) => (i === index ? rebuildItem(s, { paidAmount: Number(newPaid) || 0 }, false) : s)));
  };


  const handleUpdateClinicServiceDiscount = (index, newDiscount) => {
    setClinicServicesList((prev) => prev.map((s, i) => (i === index ? rebuildItem(s, { discount: Number(newDiscount) || 0 }, true) : s)));
  };
  // ✅ NEW: Clinic Discount Type (₹ / %)
  const handleUpdateClinicServiceDiscountType = (index, newType) => {
    setClinicServicesList((prev) => prev.map((s, i) => (i === index ? rebuildItem(s, { discountType: newType, discount: newType === "%" ? Math.min(Number(s.discount) || 0, 100) : (Number(s.discount) || 0) }, true) : s)));
  };
  // ✅ NEW: Update Clinic Transaction ID
  const handleUpdateClinicServiceTransactionId = (index, txnId) => {
    setClinicServicesList((prev) =>
      prev.map((s, i) => (i === index ? { ...s, transactionId: txnId } : s))
    );
  };

  const handleUpdateClinicServicePaymentStatus = (index, status) => {
    setClinicServicesList((prev) =>
      prev.map((s, i) => (i === index ? { ...s, paymentStatus: status, paymentMode: s.paymentMode || modeToDisplay(clinicServicesBooking?.paymentType || "cash") } : s))
    );
  };

  const handleSaveClinicServices = async () => {
    if (!clinicServicesBooking) return;

    for (let i = 0; i < clinicServicesList.length; i++) {
      const item = clinicServicesList[i];
      const paidAmt = Number(item.paidAmount) || 0;
      const mode = item.paymentMode || "";
      const isModeEmpty = !mode || mode.trim() === "" || mode.trim().toLowerCase() === "n/a";

      if (paidAmt > 0 && isModeEmpty) {
        showToast(`Please select Payment Type for Clinic item ${i + 1}`, "error");
        return;
      }
      if (!isModeEmpty && paidAmt <= 0) {
        showToast(`Please enter Paid Amount for Clinic item ${i + 1}`, "error");
        return;
      }
    }
    setSavingClinicServices(true);
    try {
      const booking = clinicServicesBooking;
      const allServices = getBookingServices(booking);
      const nonClinic = allServices.filter((s) => {
        if (s.isReviewService) return false;
        return classifyService(s) !== "clinic";
      });
      const fallbackModeDisplay = modeToDisplay(booking.paymentType || "cash");

      const mergedServices = [
        ...clinicServicesList.map((s) => ({
          serviceId: s.serviceId || "",
          name: s.name,
          price: Number(s.price) || 0,
          discount: Number(s.discount) || 0,
          discountType: s.discountType || "₹",
          paidAmount: Number(s.paidAmount) || 0, // 👈 YE ADD KARO
          description: s.description || "",
          category: "clinic",
          paymentMode: s.paymentMode || fallbackModeDisplay,
          paymentStatus: s.paymentStatus || "Due",
          transactionId: s.transactionId || "",
        })),
        ...nonClinic.map((s) => ({
          serviceId: s.serviceId || s._id || "",
          name: s.name,
          price: Number(s.price) || 0,
          description: s.description || "",
          category: s.category || "",
          paymentMode: s.paymentMode || fallbackModeDisplay,
          paymentStatus: s.paymentStatus || "Due",
        })),
      ];

      const categoryPayment = computeCategoryPaymentFromBooking(booking, { serviceItems: mergedServices });

      const totalPaidFromCategories =
        (categoryPayment.clinic?.paidAmount || 0) +
        (categoryPayment.lab?.paidAmount || 0) +
        (categoryPayment.pharmacy?.paidAmount || 0);

      const fin = computeFinancials(mergedServices, {
        labTotal: Number(booking.labTotal) || 0,
        medicineTotal: Number(booking.medicineTotal) || 0,
        referralCommission: booking.referralCommission || 0,
        discount: booking.discount || 0,
        discountType: booking.discountType || "₹",
        partialAmount: totalPaidFromCategories,
        offerAmount: booking.offerApplied?.offerAmount || 0,
      });

      const payload = {
        patientTitle: booking.patientTitle, patientName: booking.patientName,
        patientPhone: booking.patientPhone, patientAge: booking.patientAge,
        patientDob: booking.patientDob, patientGender: booking.patientGender,
        patientAddress: booking.patientAddress, patientLandmark: booking.patientLandmark, patientCity: booking.patientCity,
        patientPincode: booking.patientPincode, purpose: booking.purpose,
        paymentType: booking.paymentType, paymentStatus: fin.paymentStatus,
        partialAmount: fin.parsedPartial, amountPaid: fin.amountPaid,
        balanceAmount: fin.balanceAmount, subtotal: fin.subtotal,
        commissionAmount: fin.commissionAmount, discount: fin.discountAmount,
        discountType: booking.discountType || "₹", offerDeduction: fin.offerDeduction,
        finalPayable: fin.finalPayable, finalPayableAmount: fin.finalPayable,
        grandTotal: fin.finalPayable, totalAmount: fin.finalPayable,
        doctorId: booking.doctorId, appointmentDate: booking.appointmentDate,
        isOP: false, status: booking.status || "confirmed",
        serviceItems: mergedServices, services: mergedServices,
        labItems: Array.isArray(booking.labItems) ? booking.labItems : [],
        medicineItems: Array.isArray(booking.medicineItems) ? booking.medicineItems : [],
        referredByCustomer: booking.referredByCustomer, referredByDoctor: booking.referredByDoctor,
        referralCustomerId: booking.referralCustomerId, referralDoctorId: booking.referralDoctorId,
        referralCommission: booking.referralCommission, referralCommissionType: booking.referralCommissionType,
        offerApplied: booking.offerApplied || null,
        categoryPayment,
      };

      const res = await api.put(`/appointment-slots/updateop/${booking._id}`, payload);
      if (res?.data?.success) {
        showToast(`✅ Services updated! ${clinicServicesList.length} clinic service${clinicServicesList.length !== 1 ? "s" : ""}.`, "success");
        setShowClinicServicesModal(false);
        setClinicServicesBooking(null);
        setClinicServicesList([]);
        await fetchBookings();
        refreshPatientBookings();
      } else { showToast(res.data?.message || "Failed to update services", "error"); }
    } catch (err) {
      console.error("Clinic services save error:", err);
      showToast(err.response?.data?.message || "Failed to update services", "error");
    } finally { setSavingClinicServices(false); }
  };

  // ✅ FIXED: openLabItemsModal
  const openLabItemsModal = (booking) => {
    if (!booking) return;
    let items = Array.isArray(booking.labItems) ? booking.labItems : [];
    if (items.length === 0 && (Number(booking.labTotal) || 0) > 0) {
      items = [{
        serviceId: "", name: "Lab Test",
        price: Number(booking.labTotal) || 0, description: "",
        category: "lab", paymentMode: "N/A", paymentStatus: "",
      }];
    }
    setLabItemsList(items.map((s, idx) => {
      const price = Number(s.price) || 0;
      const discount = Number(s.discount) || 0;
      const netPrice = itemNetOf(s);
      const isPaid = (s.paymentStatus || "").toLowerCase() === "paid";

      // ✅ FIX
      let paidAmount = Number(s.paidAmount) || 0;
      if (isPaid && paidAmount === 0) paidAmount = netPrice;
      const dueAmount = Math.max(0, netPrice - paidAmount);

      return {
        serviceId: s.serviceId || s._id || "",
        name: s.name || `Lab Test ${idx + 1}`,
        price, discount, paidAmount, dueAmount,
        discountType: s.discountType || "₹", // 👈 NAYA FIELD
        description: s.description || "",
        paymentMode: s.paymentMode === "N/A" ? "" : (s.paymentMode || ""),
        paymentStatus: s.paymentStatus || (isPaid ? "Paid" : "Due"),
        transactionId: s.transactionId || "",
        payments: s.payments || [],
        _wasPaid: isPaid,
      };
    }));
    setLabItemsBooking(booking);
    setLabItemPrice("");
    setShowLabItemsModal(true);
  };
  const handleAddLabItem = (isHome = false, overridePrice) => {
    const price = String(overridePrice !== undefined ? overridePrice : labItemPrice).trim();
    if (!price) { showToast("Please enter lab amount", "error"); return; }
    if (Number(price) < 0) { showToast("Invalid amount", "error"); return; }

    const p = Number(price) || 0;
    setLabItemsList((prev) => [...prev, {
      serviceId: "",
      name: isHome === true ? "Home Collection" : `Lab Test ${prev.length + 1}`,
      price: p,
      discount: 0,
      discountType: "₹", // 👈 NAYA FIELD
      paidAmount: p, // ✅ Payment auto-fill (edit/clear kar sakte ho)
      dueAmount: 0,
      description: "",
      paymentMode: "",
      paymentStatus: "Due",
      transactionId: "",
      _wasPaid: false,
    }]);
    if (overridePrice === undefined) setLabItemPrice("");
  };

  const handleRemoveLabItem = (index) => {
    setDeleteConfirm({ isOpen: true, type: "lab", index });
  };



  const handleUpdateLabItemPrice = (index, newPrice) => {
    setLabItemsList((prev) => prev.map((s, i) => (i === index ? rebuildItem(s, { price: Number(newPrice) || 0 }, true) : s)));
  };
  const handleUpdateLabItemPaidAmount = (index, newPaid) => {
    setLabItemsList((prev) => prev.map((s, i) => (i === index ? rebuildItem(s, { paidAmount: Number(newPaid) || 0 }, false) : s)));
  };
  // ✅ NEW: Update Transaction ID
  const handleUpdateLabItemTransactionId = (index, txnId) => {
    setLabItemsList((prev) =>
      prev.map((s, i) => (i === index ? { ...s, transactionId: txnId } : s))
    );
  };



  const handleUpdateLabItemDiscount = (index, newDiscount) => {
    setLabItemsList((prev) => prev.map((s, i) => (i === index ? rebuildItem(s, { discount: Number(newDiscount) || 0 }, true) : s)));
  };
  // ✅ NEW: Update Pharmacy Item Discount
  const handleUpdatePharmacyItemDiscount = (index, newDiscount) => {
    setPharmacyItemsList((prev) => prev.map((s, i) => (i === index ? rebuildItem(s, { discount: Number(newDiscount) || 0 }, true) : s)));
  };


  // ✅ NAYA FUNCTION: Pharmacy Discount Type (₹ / %) change karne ke liye
  const handleUpdatePharmacyItemDiscountType = (index, newType) => {
    setPharmacyItemsList((prev) => prev.map((s, i) => (i === index ? rebuildItem(s, { discountType: newType, discount: newType === "%" ? Math.min(Number(s.discount) || 0, 100) : (Number(s.discount) || 0) }, true) : s)));
  };

  // ✅ NAYA FUNCTION: Lab Discount Type (₹ / %) change karne ke liye
  const handleUpdateLabItemDiscountType = (index, newType) => {
    setLabItemsList((prev) => prev.map((s, i) => (i === index ? rebuildItem(s, { discountType: newType, discount: newType === "%" ? Math.min(Number(s.discount) || 0, 100) : (Number(s.discount) || 0) }, true) : s)));
  };


  const handleUpdateLabItemPaymentMode = (index, mode) => {
    setLabItemsList((prev) => prev.map((s, i) => (i === index ? rebuildItem(s, { paymentMode: mode }, false) : s)));
  };


  const handleUpdateLabItemPaymentStatus = (index, status) => {
    setLabItemsList((prev) =>
      prev.map((s, i) => (i === index ? { ...s, paymentStatus: status } : s))
    );
  };

  const handleSaveLabItems = async () => {
    if (!labItemsBooking) return;

    // 👇 YE NAYA VALIDATION CODE ADD KAREIN 👇
    for (let i = 0; i < labItemsList.length; i++) {
      const item = labItemsList[i];
      const paidAmt = Number(item.paidAmount) || 0;
      const mode = item.paymentMode || "";

      if (paidAmt > 0 && !mode) {
        showToast(`Please select Payment Type for Lab item ${i + 1}`, "error");
        return;
      }
      if (mode && paidAmt <= 0) {
        showToast(`Please enter Paid Amount for Lab item ${i + 1}`, "error");
        return;
      }
    }
    setSavingLabItems(true);
    try {
      const booking = labItemsBooking;
      const allServices = getBookingServices(booking);
      const nonReviewServices = allServices.filter((s) => !s.isReviewService);
      const fallbackModeDisplay = modeToDisplay(booking.paymentType || "cash");

      const mergedServices = nonReviewServices.map((s) => {
        const price = Number(s.price) || 0;
        const discount = Number(s.discount) || 0;
        const netPrice = itemNetOf(s);
        let paidAmount = Number(s.paidAmount) || 0;
        if (s.paymentStatus === "Paid" && paidAmount === 0) paidAmount = netPrice;

        return {
          serviceId: s.serviceId || s._id || "",
          name: s.name,
          price: price,
          discount: discount,
          discountType: s.discountType === "%" ? "%" : "₹",
          paidAmount: paidAmount,
          description: s.description || "",
          category: s.category || "",
          paymentMode: s.paymentMode || fallbackModeDisplay,
          paymentStatus: s.paymentStatus || "Due",
        };
      });

      const labItems = labItemsList.map((s) => {
        const price = Number(s.price) || 0;
        const discount = Number(s.discount) || 0;
        const dType = s.discountType || "₹";

        // 👈 Discount type ke hisaab se netPrice calculate karo
        const discountAmt = dType === "%" ? (price * discount) / 100 : discount;
        const netPrice = Math.max(0, price - discountAmt);

        let paidAmount = Number(s.paidAmount) || 0;
        if (s.paymentStatus === "Paid" && paidAmount === 0) paidAmount = netPrice;

        return {
          serviceId: s.serviceId || "",
          name: s.name || `Lab Test ${labItemsList.indexOf(s) + 1}`,
          price: price,
          discount: discount,
          discountType: dType, // 👈 Ye add karo
          paidAmount: paidAmount,
          description: s.description || "",
          category: "lab",
          paymentMode: s.paymentMode || "",
          paymentStatus: s.paymentStatus || "Due",
          transactionId: s.transactionId || "",
        };
      });

      // 👈 YAHAN CHANGE HAI: labTotal me netPrice ka sum lo
      const labTotal = labItems.reduce((sum, s) => {
        const price = Number(s.price) || 0;
        const discountVal = Number(s.discount) || 0;
        const dType = s.discountType || "₹";
        const discountAmt = dType === "%" ? (price * discountVal) / 100 : discountVal;
        return sum + Math.max(0, price - discountAmt);
      }, 0);

      // ✅ EXPLICIT CATEGORY PAYMENT CALCULATION (Yahan fix hai)
      const safeCategoryPayment = {
        clinic: { paidAmount: Number(booking.categoryPayment?.clinic?.paidAmount) || 0 },
        lab: { paidAmount: labItems.reduce((sum, item) => sum + (Number(item.paidAmount) || 0), 0) },
        pharmacy: { paidAmount: Number(booking.categoryPayment?.pharmacy?.paidAmount) || 0 }
      };

      // Agar purane data me categoryPayment nahi tha, toh fallback logic use karo
      const finalCategoryPayment = booking.categoryPayment ? safeCategoryPayment : computeCategoryPaymentFromBooking(booking, { labItems });

      const totalPaidFromCategories =
        (finalCategoryPayment.clinic?.paidAmount || 0) +
        (finalCategoryPayment.lab?.paidAmount || 0) +
        (finalCategoryPayment.pharmacy?.paidAmount || 0);

      const fin = computeFinancials(mergedServices, {
        labTotal,
        medicineTotal: Number(booking.medicineTotal) || 0,
        referralCommission: booking.referralCommission || 0,
        discount: booking.discount || 0,
        discountType: booking.discountType || "₹",
        partialAmount: totalPaidFromCategories,
        offerAmount: booking.offerApplied?.offerAmount || 0,
      });

      const payload = {
        patientTitle: booking.patientTitle, patientName: booking.patientName,
        patientPhone: booking.patientPhone, patientAge: booking.patientAge,
        patientDob: booking.patientDob, patientGender: booking.patientGender,
        patientAddress: booking.patientAddress, patientLandmark: booking.patientLandmark, patientCity: booking.patientCity,
        patientPincode: booking.patientPincode, purpose: booking.purpose,
        paymentType: booking.paymentType, paymentStatus: fin.paymentStatus,
        partialAmount: fin.parsedPartial, amountPaid: fin.amountPaid,
        balanceAmount: fin.balanceAmount, subtotal: fin.subtotal,
        commissionAmount: fin.commissionAmount, discount: fin.discountAmount,
        discountType: booking.discountType || "₹", offerDeduction: fin.offerDeduction,
        finalPayable: fin.finalPayable, finalPayableAmount: fin.finalPayable,
        grandTotal: fin.finalPayable, totalAmount: fin.finalPayable,
        doctorId: booking.doctorId, appointmentDate: booking.appointmentDate,
        isOP: false, status: booking.status || "confirmed",
        serviceItems: mergedServices, services: mergedServices,
        labItems, labTotal,
        medicineItems: Array.isArray(booking.medicineItems) ? booking.medicineItems : [],
        medicineTotal: Number(booking.medicineTotal) || 0,
        referredByCustomer: booking.referredByCustomer, referredByDoctor: booking.referredByDoctor,
        referralCustomerId: booking.referralCustomerId, referralDoctorId: booking.referralDoctorId,
        referralCommission: booking.referralCommission, referralCommissionType: booking.referralCommissionType,
        offerApplied: booking.offerApplied || null,
        categoryPayment: finalCategoryPayment, // ✅ Safe payload
      };

      const res = await api.put(`/appointment-slots/updateop/${booking._id}`, payload);
      if (res?.data?.success) {
        showToast(`✅ Lab items updated! Total: ₹${Math.round(labTotal)} (${labItems.length} item${labItems.length !== 1 ? "s" : ""})`, "success");
        setShowLabItemsModal(false);
        setLabItemsBooking(null);
        setLabItemsList([]);
        await fetchBookings();
        refreshPatientBookings();
      } else {
        showToast(res.data?.message || "Failed to update lab items", "error");
      }
    } catch (err) {
      console.error("Lab items save error:", err);
      showToast(err.response?.data?.message || "Failed to update lab items", "error");
    } finally {
      setSavingLabItems(false);
    }
  };

  const openPharmacyItemsModal = (booking) => {
    if (!booking) return;
    let items = Array.isArray(booking.medicineItems) ? booking.medicineItems : [];
    if (items.length === 0 && (Number(booking.medicineTotal) || 0) > 0) {
      items = [{
        serviceId: "", name: "Medicine",
        price: Number(booking.medicineTotal) || 0, description: "",
        category: "pharmacy", paymentMode: "N/A", paymentStatus: "",
      }];
    }
    setPharmacyItemsList(items.map((s, idx) => {
      const price = Number(s.price) || 0;
      const discount = Number(s.discount) || 0;
      const netPrice = itemNetOf(s);
      const isPaid = (s.paymentStatus || "").toLowerCase() === "paid";

      // ✅ FIX
      let paidAmount = Number(s.paidAmount) || 0;
      if (isPaid && paidAmount === 0) paidAmount = netPrice;
      const dueAmount = Math.max(0, netPrice - paidAmount);

      return {
        serviceId: s.serviceId || s._id || "",
        name: s.name || `Medicine ${idx + 1}`,
        price, discount, paidAmount, dueAmount,
        discountType: s.discountType === "%" ? "%" : "₹",
        description: s.description || "",
        paymentMode: s.paymentMode === "N/A" ? "" : (s.paymentMode || ""),
        paymentStatus: s.paymentStatus || (isPaid ? "Paid" : "Due"),
        transactionId: s.transactionId || "",
        payments: s.payments || [],
        _wasPaid: isPaid,
      };
    }));
    setPharmacyItemsBooking(booking);
    setPharmacyItemPrice("");
    setShowPharmacyItemsModal(true);
  };
  const handleAddPharmacyItem = () => {
    const price = pharmacyItemPrice.trim();
    if (!price) { showToast("Please enter medicine amount", "error"); return; }
    if (Number(price) < 0) { showToast("Invalid amount", "error"); return; }

    const p = Number(price) || 0;
    setPharmacyItemsList((prev) => [...prev, {
      serviceId: "",
      name: `Medicine ${prev.length + 1}`,
      price: p,
      discount: 0,
      paidAmount: p, // ✅ Payment auto-fill (edit/clear kar sakte ho)
      dueAmount: 0,
      description: "",
      paymentMode: "",
      paymentStatus: "Due",
      transactionId: "",
      _wasPaid: false,
    }]);
    setPharmacyItemPrice("");
  };


  const handleRemovePharmacyItem = (index) => {
    setDeleteConfirm({ isOpen: true, type: "pharmacy", index });
  };

  const handleUpdatePharmacyItemPrice = (index, newPrice) => {
    setPharmacyItemsList((prev) => prev.map((s, i) => (i === index ? rebuildItem(s, { price: Number(newPrice) || 0 }, true) : s)));
  };


  const handleUpdatePharmacyItemPaidAmount = (index, newPaid) => {
    setPharmacyItemsList((prev) => prev.map((s, i) => (i === index ? rebuildItem(s, { paidAmount: Number(newPaid) || 0 }, false) : s)));
  };

  // ✅ NEW: Update Pharmacy Transaction ID
  const handleUpdatePharmacyItemTransactionId = (index, txnId) => {
    setPharmacyItemsList((prev) =>
      prev.map((s, i) => (i === index ? { ...s, transactionId: txnId } : s))
    );
  };


  const handleUpdatePharmacyItemPaymentMode = (index, mode) => {
    setPharmacyItemsList((prev) => prev.map((s, i) => (i === index ? rebuildItem(s, { paymentMode: mode }, false) : s)));
  };
  const handleUpdatePharmacyItemPaymentStatus = (index, status) => {
    setPharmacyItemsList((prev) =>
      prev.map((s, i) => (i === index ? { ...s, paymentStatus: status } : s))
    );
  };

  const handleSavePharmacyItems = async () => {
    if (!pharmacyItemsBooking) return;

    // 👇 YE NAYA VALIDATION CODE ADD KAREIN 👇
    for (let i = 0; i < pharmacyItemsList.length; i++) {
      const item = pharmacyItemsList[i];
      const paidAmt = Number(item.paidAmount) || 0;
      const mode = item.paymentMode || "";

      if (paidAmt > 0 && !mode) {
        showToast(`Please select Payment Type for Pharmacy item ${i + 1}`, "error");
        return;
      }
      if (mode && paidAmt <= 0) {
        showToast(`Please enter Paid Amount for Pharmacy item ${i + 1}`, "error");
        return;
      }
    }
    setSavingPharmacyItems(true);
    try {
      const booking = pharmacyItemsBooking;
      const allServices = getBookingServices(booking);
      const nonReviewServices = allServices.filter((s) => !s.isReviewService);
      const fallbackModeDisplay = modeToDisplay(booking.paymentType || "cash");

      const mergedServices = nonReviewServices.map((s) => {
        const price = Number(s.price) || 0;
        const discount = Number(s.discount) || 0;
        const netPrice = itemNetOf(s);
        let paidAmount = Number(s.paidAmount) || 0;
        if (s.paymentStatus === "Paid" && paidAmount === 0) paidAmount = netPrice;

        return {
          serviceId: s.serviceId || s._id || "",
          name: s.name,
          price: price,
          discount: discount,
          discountType: s.discountType === "%" ? "%" : "₹",
          paidAmount: paidAmount,
          description: s.description || "",
          category: s.category || "",
          paymentMode: s.paymentMode || fallbackModeDisplay,
          paymentStatus: s.paymentStatus || "Due",
        };
      });

      const medicineItems = pharmacyItemsList.map((s, idx) => {
        const price = Number(s.price) || 0;
        const discount = Number(s.discount) || 0;
        const dType = s.discountType || "₹";
        const discountAmt = dType === "%" ? (price * discount) / 100 : discount;
        const netPrice = Math.max(0, price - discountAmt);
        let paidAmount = Number(s.paidAmount) || 0;
        if (s.paymentStatus === "Paid" && paidAmount === 0) paidAmount = netPrice;

        return {
          serviceId: s.serviceId || "",
          name: s.name || `Medicine ${idx + 1}`,
          price: price,
          discount: discount,
          discountType: dType,        // 👈 NAYA
          paidAmount: paidAmount,
          description: s.description || "",
          category: "pharmacy",
          paymentMode: s.paymentMode || "",
          paymentStatus: s.paymentStatus || "Due",
          transactionId: s.transactionId || "",
        };
      });
      const medicineTotal = medicineItems.reduce((sum, s) => {
        const price = Number(s.price) || 0;
        const discountVal = Number(s.discount) || 0;
        const dType = s.discountType || "₹";
        const discountAmt = dType === "%" ? (price * discountVal) / 100 : discountVal;
        return sum + Math.max(0, price - discountAmt);
      }, 0);

      // ✅ EXPLICIT CATEGORY PAYMENT CALCULATION (Yahan fix hai)
      const safeCategoryPayment = {
        clinic: { paidAmount: Number(booking.categoryPayment?.clinic?.paidAmount) || 0 },
        lab: { paidAmount: Number(booking.categoryPayment?.lab?.paidAmount) || 0 },
        pharmacy: { paidAmount: medicineItems.reduce((sum, item) => sum + (Number(item.paidAmount) || 0), 0) }
      };

      // Agar purane data me categoryPayment nahi tha, toh fallback logic use karo
      const finalCategoryPayment = booking.categoryPayment ? safeCategoryPayment : computeCategoryPaymentFromBooking(booking, { medicineItems });

      const totalPaidFromCategories =
        (finalCategoryPayment.clinic?.paidAmount || 0) +
        (finalCategoryPayment.lab?.paidAmount || 0) +
        (finalCategoryPayment.pharmacy?.paidAmount || 0);

      const fin = computeFinancials(mergedServices, {
        labTotal: Number(booking.labTotal) || 0,
        medicineTotal,
        referralCommission: booking.referralCommission || 0,
        discount: booking.discount || 0,
        discountType: booking.discountType || "₹",
        partialAmount: totalPaidFromCategories,
        offerAmount: booking.offerApplied?.offerAmount || 0,
      });

      const payload = {
        patientTitle: booking.patientTitle, patientName: booking.patientName,
        patientPhone: booking.patientPhone, patientAge: booking.patientAge,
        patientDob: booking.patientDob, patientGender: booking.patientGender,
        patientAddress: booking.patientAddress, patientLandmark: booking.patientLandmark, patientCity: booking.patientCity,
        patientPincode: booking.patientPincode, purpose: booking.purpose,
        paymentType: booking.paymentType, paymentStatus: fin.paymentStatus,
        partialAmount: fin.parsedPartial, amountPaid: fin.amountPaid,
        balanceAmount: fin.balanceAmount, subtotal: fin.subtotal,
        commissionAmount: fin.commissionAmount, discount: fin.discountAmount,
        discountType: booking.discountType || "₹", offerDeduction: fin.offerDeduction,
        finalPayable: fin.finalPayable, finalPayableAmount: fin.finalPayable,
        grandTotal: fin.finalPayable, totalAmount: fin.finalPayable,
        doctorId: booking.doctorId, appointmentDate: booking.appointmentDate,
        isOP: false, status: booking.status || "confirmed",
        serviceItems: mergedServices, services: mergedServices,
        labItems: Array.isArray(booking.labItems) ? booking.labItems : [],
        labTotal: Number(booking.labTotal) || 0,
        medicineItems, medicineTotal,
        referredByCustomer: booking.referredByCustomer, referredByDoctor: booking.referredByDoctor,
        referralCustomerId: booking.referralCustomerId, referralDoctorId: booking.referralDoctorId,
        referralCommission: booking.referralCommission, referralCommissionType: booking.referralCommissionType,
        offerApplied: booking.offerApplied || null,
        categoryPayment: finalCategoryPayment, // ✅ Safe payload
      };

      const res = await api.put(`/appointment-slots/updateop/${booking._id}`, payload);
      if (res?.data?.success) {
        showToast(`✅ Pharmacy items updated! Total: ₹${Math.round(medicineTotal)} (${medicineItems.length} item${medicineItems.length !== 1 ? "s" : ""})`, "success");
        setShowPharmacyItemsModal(false);
        setPharmacyItemsBooking(null);
        setPharmacyItemsList([]);
        await fetchBookings();
        refreshPatientBookings();
      } else {
        showToast(res.data?.message || "Failed to update pharmacy items", "error");
      }
    } catch (err) {
      console.error("Pharmacy items save error:", err);
      showToast(err.response?.data?.message || "Failed to update pharmacy items", "error");
    } finally {
      setSavingPharmacyItems(false);
    }
  };
  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleRoleBasedNavigate = (path) => {
    const userRole = localStorage.getItem("userRole");
    if (userRole === "employee") {
      const cleanPath = path.startsWith("/") ? path.substring(1) : path;
      navigate(`/employee/${cleanPath}`);
    } else { navigate(path); }
  };

  // ✅ ek booking -> ek patient row (CSV export me bhi yahi use hota hai)
  const bookingToPatient = (b) => {
    const rawPS = b.paymentStatus || "Due";
    const normalizedPS = rawPS === "Pending" ? "Due" : rawPS;
    return {
      _id: b._id, // Unique Booking ID
      bookingId: b._id,
      customPID: b.customPID || "",
      title: b.patientTitle || "Mr.",
      name: b.patientName || "",
      dob: b.patientDob || "",
      age: b.patientAge || "",
      gender: b.patientGender || "",
      phone: b.patientPhone || "",
      email: b.patientEmail || "",
      address: b.patientAddress || "",
      city: b.patientCity || "",
      pincode: b.patientPincode || "",
      landmark: b.patientLandmark || "",
      bloodGroup: b.patientBloodGroup || "",
      medicalHistory: b.patientMedicalHistory || "",
      prescriptionUrl: b.prescriptionUrl || b.prescriptionFileUrl || "",
      prescriptionRemarks: b.prescriptionRemarks || "",
      prescriptionUploadedAt: b.prescriptionUploadedAt || null,
      allergies: b.patientAllergies || "",
      medications: b.patientMedications || "",
      reason: b.purpose || "",
      paymentType: b.paymentType || "",
      paymentStatus: normalizedPS,
      serviceItems: getBookingServices(b),
      referredByCustomer: b.referredByCustomer || "",
      referredByDoctor: b.referredByDoctor || "",
      referralCustomerId: b.referralCustomerId || "",
      referralDoctorId: b.referralDoctorId || "",
      referralCommission: b.referralCommission || "",
      referralCommissionType: b.referralCommissionType || "",
      createdAt: b.createdAt || b.bookedAt,
      latestBookingId: b._id,
      isActive: b.isActive !== undefined ? b.isActive : true,
      isReviewed: b.isReviewed === true,
      reviewDate: b.reviewDate || null,
      isOP: b.isOP,
    };
  };

  // ✅ FIX: Grouping hata di, ab har booking ki alag row banegi
  const patients = useMemo(() => bookings.map(bookingToPatient), [bookings]);

  useEffect(() => {
    fetchAllData();
    const today = new Date().toISOString().split("T")[0];
    setFormData((prev) => ({ ...prev, appointmentDate: today }));
  }, []);

  // ✅ Search: type karte hi har key pe nahi, 400ms ruk ke server ko bhejo
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed === debouncedSearch) return;
    const delayDebounceFn = setTimeout(() => setDebouncedSearch(trimmed), trimmed === "" ? 0 : 400);
    return () => clearTimeout(delayDebounceFn);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery]);

  // summaryKey = jin filters se CARDS (stats) badalte hain | pageKey = jin se TABLE ke rows badalte hain
  const summaryKey = JSON.stringify([
    timeFilter, fromDate, toDate, apptFromDate, apptToDate, selectedMonth,
    doctorFilter, paymentTypeFilter, statusFilter, bookingTypeFilter,
    revenueCategoryFilter, debouncedSearch,
  ]);
  const pageKey = JSON.stringify([summaryKey, activeFilter, addedByFilter, referredByFilter, itemsPerPage]);

  // ✅ Ek hi effect: filter badle -> page 1 + naya data | sirf page badle -> bas wahi page (cards dobara nahi)
  useEffect(() => {
    const regDateIncomplete = !!fromDate && !toDate;
    const apptDateIncomplete = !!apptFromDate && !apptToDate;
    if (regDateIncomplete || apptDateIncomplete) return;

    const keyChanged = prevPageKeyRef.current !== pageKey;

    // 🩺 Doctor login: poori list aati hai, pagination browser me hi (pehle jaisa)
    if (isDoctorUser) {
      if (!keyChanged) return;
      prevPageKeyRef.current = pageKey;
      fetchBookings();
      return;
    }

    // filter badla aur hum page 1 pe nahi the -> pehle page 1 pe jao, phir fetch hoga
    if (keyChanged && prevPageKeyRef.current !== null && currentPage !== 1) {
      setCurrentPage(1);
      return;
    }
    prevPageKeyRef.current = pageKey;

    const summaryChanged = prevSummaryKeyRef.current !== summaryKey;
    prevSummaryKeyRef.current = summaryKey;
    fetchBookings({ summary: summaryChanged, silent: !keyChanged });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageKey, currentPage]);

  // ✅ Calculation popup (Time + Revenue filter dono laga ho) ko POORI filtered list chahiye, isliye sirf tab alag se laate hain
  const popupBookings = isDoctorUser ? bookings : calcSource;
  useEffect(() => {
    const need = !isDoctorUser && timeFilter && timeFilter !== "All" && revenueCategoryFilter !== "All";
    if (!need) { setCalcSource((prev) => (prev.length ? [] : prev)); return; }
    if ((!!fromDate && !toDate) || (!!apptFromDate && !apptToDate)) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await api.get(`/appointment-slots/getonlinebookings?${buildBookingParams({ extra: { unpaged: "true" } }).toString()}`);
        if (cancelled) return;
        const list = (res.data?.bookings || res.data?.data || []).map(transformBooking);
        list.sort((a, b) => new Date(b.createdAt || b.bookedAt || 0) - new Date(a.createdAt || a.bookedAt || 0));
        setCalcSource(list);
      } catch (err) {
        console.error("Error fetching calculation data:", err);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [summaryKey, backendStats]);

  useEffect(() => {
    const isSpecificTimeFilter = timeFilter && timeFilter !== "All";
    const isSpecificRevenueFilter = revenueCategoryFilter !== "All";

    if (isSpecificTimeFilter && isSpecificRevenueFilter && popupBookings.length > 0) {
      const details = popupBookings
        .map((b) => {
          const bd = getAmountBreakdown(b);
          const pi = getBookingPaidInfo(b);
          const mode = (b.paymentType || "cash").toString().toLowerCase();
          const catTotal = (Number(bd.clinic) || 0) + (Number(bd.lab) || 0) + (Number(bd.pharmacy) || 0);
          const catAmount = Number(bd[revenueCategoryFilter]) || 0;
          const ratio = catTotal > 0 ? catAmount / catTotal : 0;
          const catPaid = pi.paid * ratio;
          const catDue = pi.balance * ratio;

          return {
            bookingId: b._id,
            patientName: b.patientName || "N/A",
            patientPhone: b.patientPhone || "",
            doctorName: b.doctorName || "",
            date: b.appointmentDate || b.date || "",
            paymentType: mode,
            clinic: Number(bd.clinic) || 0,
            lab: Number(bd.lab) || 0,
            pharmacy: Number(bd.pharmacy) || 0,
            categoryAmount: catAmount,
            categoryPaid: catPaid,
            categoryDue: catDue,
            cash: mode === "cash" ? catPaid : 0,
            online: mode === "online" ? catPaid : 0,
            card: mode === "card" ? catPaid : 0,
            Credit: mode === "Credit" ? catPaid : 0,
          };
        })
        .filter((d) => d.categoryAmount > 0);

      const sum = (key) => details.reduce((s, d) => s + (d[key] || 0), 0);

      setCalculationData({
        timeFilter,
        revenueCategory: revenueCategoryFilter,
        bookings: details,
        total: sum("categoryAmount"),
        totalPaid: sum("categoryPaid"),
        totalDue: sum("categoryDue"),
        cash: sum("cash"),
        online: sum("online"),
        card: sum("card"),
        Credit: sum("Credit"),
      });
      setUserClosedCalcPopup(false);
      setShowCalculationPopup(true);
    } else {
      setShowCalculationPopup(false);
      setCalculationData(null);
      setUserClosedCalcPopup(false);
    }
  }, [popupBookings, timeFilter, revenueCategoryFilter]);

  useEffect(() => {
    if (location.state?.openAddPatient) {
      setTimeout(() => {
        const today = new Date().toISOString().split("T")[0];
        setFormData({ ...EMPTY_FORM, appointmentDate: today });
        setEditingId(null);
        setShowForm(true);
      }, 150);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state]);

  useEffect(() => {
    if (!formData.doctorId || !formData.appointmentDate) {
      setAllSlots([]);
      setAvailableSlots([]);
      return;
    }
    // doctor ya date change hote hi DB se us doctor + din ke slots fetch karo
    fetchAllSlots(formData.doctorId, formData.appointmentDate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.doctorId, formData.appointmentDate]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest(".payment-dropdown")) setOpenPaymentDropdown(null);
      if (!e.target.closest(".service-dropdown-add-patient")) setShowServiceSuggestions(false);
      if (!e.target.closest(".city-dropdown-add-patient")) setShowCitySuggestions(false);
      if (!e.target.closest(".action-dropdown")) setOpenActionDropdown(null);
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

  useEffect(() => {
    return () => {
      if (pincodeDebounceRef.current) clearTimeout(pincodeDebounceRef.current);
    };
  }, []);

  const fetchAllData = () => {
    // (bookings ka fetch upar wale filter-effect se ho jata hai)
    fetchFilterOptions();
    fetchDoctors();
    fetchAllSlots(formData.doctorId, formData.appointmentDate);
    fetchServices();
    fetchReferralContacts();
  };

  // ✅ Dropdown options (Doctors / Referred By / Booked By) — hamesha DB ki SAARI bookings se,
  // chahe koi bhi date / doctor / status filter laga ho
  const fetchFilterOptions = async () => {
    try {
      // ✅ ab poori bookings nahi, sirf unique Doctors / Referred By / Booked By aate hain (bahut halka)
      const res = await api.get(`/appointment-slots/getonlinebookings?options=true`);
      const slim = Array.isArray(res.data?.options) ? res.data.options : [];
      setFilterOptionsSource(isDoctorUser ? slim.filter((x) => isOwnDoctorBooking(x.doctorName)) : slim);
    } catch (error) {
      console.error("Error fetching filter options:", error);
    }
  };

  // ✅ Ek raw booking (API se) -> UI wali booking  (pehle fetchBookings ke andar inline tha, logic same)
  const transformBooking = (b) => {
    const slotDetails = b.slotDetails || {};
    const slotObj = (b.slotId && typeof b.slotId === "object") ? b.slotId : {};

    const rawServices =
      (Array.isArray(b.services) && b.services.length > 0 && b.services) ||
      (Array.isArray(b.serviceItems) && b.serviceItems.length > 0 && b.serviceItems) ||
      [];

    const normalizedServices = rawServices.map((s) => {
      const rawSvcPS = s.paymentStatus;
      const rawBookPS = b.paymentStatus;
      const fallback = rawSvcPS
        ? (rawSvcPS === "Pending" ? "Due" : rawSvcPS)
        : (rawBookPS ? (rawBookPS === "Pending" ? "Due" : rawBookPS) : "Due");
      return {
        serviceId: s.serviceId || s._id || "",
        _id: s.serviceId || s._id || "",
        name: s.name || "Service",
        price: Number(s.price) || 0,
        discount: Number(s.discount) || 0,
        discountType: s.discountType || "₹",
        paidAmount: Number(s.paidAmount) || 0,
        transactionId: s.transactionId || "",
        payments: s.payments || [],
        description: s.description || "",
        category: s.category || s.serviceCategory || s.type || "",
        paymentStatus: fallback,
        paymentMode: s.paymentMode || "N/A",
        addedAt: s.addedAt || b.createdAt || new Date().toISOString(),
      };
    });

    const normalizedLabItems = Array.isArray(b.labItems)
      ? b.labItems.map((item) => ({
        serviceId: item.serviceId || item._id || "",
        name: item.name || "Lab Test",
        price: Number(item.price) || 0,
        discount: Number(item.discount) || 0,
        discountType: item.discountType || "₹", // 👈 Ye add karo
        paidAmount: Number(item.paidAmount) || 0,
        dueAmount: Number(item.dueAmount) || 0,
        transactionId: item.transactionId || "",
        payments: item.payments || [],
        description: item.description || "",
        category: "lab",
        paymentMode: item.paymentMode || "",
        paymentStatus: item.paymentStatus || "Due",
      }))
      : [];


    const normalizedMedicineItems = Array.isArray(b.medicineItems)
      ? b.medicineItems.map((item) => ({
        serviceId: item.serviceId || item._id || "",
        name: item.name || "Medicine",
        price: Number(item.price) || 0,
        discount: Number(item.discount) || 0,
        discountType: item.discountType || "₹",
        paidAmount: Number(item.paidAmount) || 0,
        dueAmount: Number(item.dueAmount) || 0,
        transactionId: item.transactionId || "",
        payments: item.payments || [],
        description: item.description || "",
        category: "pharmacy",
        paymentMode: item.paymentMode || "",
        paymentStatus: item.paymentStatus || "Due",
      }))
      : [];

    const servicesTotal = normalizedServices.reduce((sum, s) => sum + svcNetPrice(s), 0);
    const subtotal = Number(b.subtotal) || servicesTotal;
    const commissionAmount = Number(b.commissionAmount) || 0;
    const discount = Number(b.discount) || 0;
    const finalPayable =
      Number(b.finalPayable) || Number(b.finalPayableAmount) || Number(b.grandTotal) ||
      Number(b.totalAmount) || (subtotal - commissionAmount - discount) || 0;
    const totalAmount = Number(b.totalAmount) || Number(b.grandTotal) || finalPayable;
    const amountPaid = Number(b.amountPaid) || 0;
    const balanceAmount = Number(b.balanceAmount) || Math.max(0, finalPayable - amountPaid);
    const rawBookingPS = b.paymentStatus || "Due";
    const normalizedBookingPS = rawBookingPS === "Pending" ? "Due" : rawBookingPS;

    return {
      _id: b._id || b.id,
      customPID: b.customPID || "",
      bookingType: b.bookingType || "",
      slotId: slotObj._id || (typeof b.slotId === "string" ? b.slotId : b._id),
      patientId: b.patientId || "",
      patientName: b.patientName || "",
      patientAge: b.patientAge || "",
      patientGender: b.patientGender || "",
      patientPhone: b.patientPhone || "",
      patientEmail: b.patientEmail || "",
      patientAddress: b.patientAddress || "",
      patientCity: b.patientCity || "",
      patientPincode: b.patientPincode || "",
      patientLandmark: b.patientLandmark || "",
      patientTitle: b.patientTitle || "Mr.",
      patientDob: b.patientDob || "",
      patientBloodGroup: b.patientBloodGroup || "",
      patientMedicalHistory: b.patientMedicalHistory || "",
      patientAllergies: b.patientAllergies || "",
      patientMedications: b.patientMedications || "",
      dayOfWeek: slotDetails.dayOfWeek || b.dayOfWeek || slotObj.dayOfWeek || "",
      date: slotDetails.date || b.appointmentDate || b.date || slotObj.date || "",
      startTime: slotDetails.startTime || b.startTime || slotObj.startTime || "",
      endTime: slotDetails.endTime || b.endTime || slotObj.endTime || "",
      doctorId: slotDetails.doctorId || b.doctorId || slotObj.doctorId || "",
      doctorName: slotDetails.doctorName || b.doctorName || slotObj.doctorName || "",
      doctorSpecialization: slotDetails.doctorSpecialization || b.doctorSpecialization || slotObj.doctorSpecialization || "",
      purpose: b.purpose || "",
      symptoms: b.symptoms || "",
      appointmentType: b.appointmentType || "Consultation",
      priority: b.priority || "Normal",
      paymentType: b.paymentType || "",
      paymentStatus: normalizedBookingPS,
      partialAmount: Number(b.partialAmount) || 0,
      subtotal, commissionAmount, discount, finalPayable, finalPayableAmount: finalPayable,
      totalAmount, grandTotal: totalAmount, amountPaid, balanceAmount,
      tax: Number(b.tax) || 0,
      status: b.status || "confirmed",
      services: normalizedServices,
      serviceItems: normalizedServices,
      labItems: normalizedLabItems,
      medicineItems: normalizedMedicineItems,
      categoryPayment: b.categoryPayment || null,
      createdAt: b.createdAt || b.bookedAt || new Date().toISOString(),
      bookedAt: b.bookedAt || b.createdAt || new Date().toISOString(),
      appointmentDate: b.appointmentDate || slotDetails.date || slotObj.date || "",
      isOP: b.isOP || false,
      isActive: b.isActive !== undefined ? b.isActive : true,
      referredBy: b.referredBy || "",
      referralContactId: b.referralContactId || "",
      referredByCustomer: b.referredByCustomer || "",
      referredByDoctor: b.referredByDoctor || "",
      referralCustomerId: b.referralCustomerId || "",
      referralDoctorId: b.referralDoctorId || "",
      referralCommission: b.referralCommission || "",
      referralCommissionType: b.referralCommissionType || "",
      clinicalNotes: b.clinicalNotes || "",
      diagnosis: b.diagnosis || "",
      prescription: b.prescription || "",
      medicines: Array.isArray(b.medicines) ? b.medicines : [],
      medicineTotal: Number(b.medicineTotal) || 0,
      labTotal: Number(b.labTotal) || 0,
      vitalsTemp: b.vitalsTemp || "",
      vitalsBp: b.vitalsBp || "",
      vitalsPr: b.vitalsPr || "",
      vitalsWeight: b.vitalsWeight || "",
      vitalsGlucose: b.vitalsGlucose || "",
      followUpRequired: b.followUpRequired || false,
      followUpDate: b.followUpDate || "",
      followUpNotes: b.followUpNotes || "",
      checkInTime: b.checkInTime || null,
      checkOutTime: b.checkOutTime || null,
      waitingTime: Number(b.waitingTime) || 0,
      notes: b.notes || "",
      patientRating: b.patientRating ?? null,
      patientFeedback: b.patientFeedback || "",
      isReviewed: b.isReviewed === true,
      reviewDate: b.reviewDate || null,
      reviews: Array.isArray(b.reviews) ? b.reviews : [],
      reviewServicesTotal: Number(b.reviewServicesTotal) || 0,
      invoiceUrl: b.invoiceUrl || null,
      offerApplied: b.offerApplied || null,
      addedBy: b.addedBy || null,
      // ✅ Prescription upload fields (pehle drop ho rahe the → Upload button "Uploaded" nahi hota tha)
      prescriptionUrl: b.prescriptionUrl || b.prescriptionFileUrl || "",
      prescriptionRemarks: b.prescriptionRemarks || "",
      prescriptionUploadedAt: b.prescriptionUploadedAt || null,
    };
  };

  // ✅ Server ko jaane wale saare filters ek jagah
  const buildBookingParams = ({ narrow = false, extra = {} } = {}) => {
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

    const isAllTime =
      timeFilter === "All" &&
      !apptFromDate && !apptToDate &&
      !fromDate && !toDate &&
      !selectedMonth;

    // "All" hone par koi date restriction nahi
    // ✅ Reg Date range select ho to Today/Yesterday jaisa auto appt-filter nahi lagega (warna dono AND ho jate the)
    if (!isAllTime && !apptFromDate && !apptToDate && !fromDate && !toDate && timeFilter && timeFilter !== "All") {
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

    if (!isAllTime) {
      if (computedFrom) params.append("apptFrom", computedFrom);
      if (computedTo) params.append("apptTo", computedTo);
      if (apptFromDate) params.append("apptFrom", apptFromDate);
      if (apptToDate) params.append("apptTo", apptToDate);
    }

    if (fromDate) params.append("regFrom", fromDate);
    if (toDate) params.append("regTo", toDate);
    if (selectedMonth) params.append("month", selectedMonth);
    if (doctorFilter !== "All") params.append("doctor", doctorFilter);
    if (paymentTypeFilter !== "All") params.append("paymentType", paymentTypeFilter);
    if (statusFilter !== "All") params.append("paymentStatus", statusFilter);
    if (bookingTypeFilter !== "All") params.append("bookingType", bookingTypeFilter);
    if (revenueCategoryFilter !== "All") params.append("revenueCategory", revenueCategoryFilter);
    if (debouncedSearch) params.append("search", debouncedSearch);

    // table ke rows ke liye extra (cards pe in teeno ka asar nahi padta - pehle jaisa)
    if (narrow) {
      params.append("narrow", "1");
      if (activeFilter !== "all") params.append("active", activeFilter);
      if (addedByFilter !== "All") params.append("addedBy", addedByFilter);
      if (referredByFilter !== "All") params.append("referredBy", referredByFilter);
    }

    Object.keys(extra).forEach((k) => params.append(k, String(extra[k])));
    return params;
  };

  // ✅ Cards (stats + category revenue) - poore filtered set ke, alag parallel call (table ko rokta nahi)
  // Sirf data laata hai (state set nahi karta) — taaki table ke saath hi cards update ho sakein
  const loadBookingSummary = async () => {
    try {
      const params = buildBookingParams({ extra: { summary: "true" } });
      const res = await api.get(`/appointment-slots/getonlinebookings?${params.toString()}`);
      return res.data?.success ? res.data : null;
    } catch (error) {
      console.error("Error fetching booking summary:", error);
      return null;
    }
  };
  const applyBookingSummary = (data) => {
    if (!data) return;
    setBackendStats(data.stats || null);
    setCategoryBreakdown(data.categoryBreakdown || null);
    setCategoryRevenueServer(data.categoryRevenue || null);
  };
  const fetchBookingSummary = async () => {
    const reqId = ++summaryReqRef.current;
    const data = await loadBookingSummary();
    if (reqId !== summaryReqRef.current) return; // purani response
    applyBookingSummary(data);
  };

  // ✅ Table ke liye sirf current PAGE (server se). summary=true -> cards bhi refresh. silent=true -> table pe spinner nahi (sirf page badla)
  const fetchBookings = async ({ summary = true, silent = false } = {}) => {
    const reqId = ++pageReqRef.current;
    if (!silent) setLoading(true);
    try {
      // 🩺 Doctor login: poori list (pehle jaisa) - client side filter + pagination
      if (isDoctorUser) {
        const params = buildBookingParams({ extra: { unpaged: "true" } });
        const res = await api.get(`/appointment-slots/getonlinebookings?${params.toString()}`);
        if (reqId !== pageReqRef.current) return;
        let list = [];
        if (res.data?.success) list = res.data.bookings || res.data.data || [];
        else if (Array.isArray(res.data)) list = res.data;
        const transformed = list.map(transformBooking);
        transformed.sort((a, b) => new Date(b.createdAt || b.bookedAt || 0) - new Date(a.createdAt || a.bookedAt || 0));
        setBookings(transformed.filter((b) => isOwnDoctorBooking(b.doctorName)));
        return;
      }

      // cards ka data parallel me laate hain, par table ke saath EK SAATH dikhate hain
      const summaryPromise = summary ? loadBookingSummary() : null;
      // loading ke dauraan cards 0 dikhao (purane filter ka data nahi)
      if (summary && !silent) { setBackendStats(null); setCategoryBreakdown(null); setCategoryRevenueServer(null); }

      const params = buildBookingParams({ narrow: true, extra: { page: currentPage, limit: itemsPerPage } });
      const res = await api.get(`/appointment-slots/getonlinebookings?${params.toString()}`);
      const summaryData = summaryPromise ? await summaryPromise : null;
      if (reqId !== pageReqRef.current) return; // user ne tab tak aur filter/page badal diya
      if (summaryData) { summaryReqRef.current++; applyBookingSummary(summaryData); }

      let bookingsData = [];
      let total = 0;
      let pages = 0;
      if (res.data?.success) {
        bookingsData = res.data.bookings || res.data.data || [];
        total = res.data.pagination?.totalRecords ?? res.data.count ?? bookingsData.length;
        pages = res.data.pagination?.totalPages ?? Math.ceil(total / itemsPerPage);
      } else if (Array.isArray(res.data)) {
        bookingsData = res.data;
        total = bookingsData.length;
        pages = Math.ceil(total / itemsPerPage);
      }

      // page ab exist nahi karta (jaise last page ki saari rows delete/inactive ho gayi) -> last page pe jao
      if (bookingsData.length === 0 && total > 0 && currentPage > pages && pages > 0) {
        setTotalCount(total);
        setServerTotalPages(pages);
        setCurrentPage(pages);
        return;
      }

      const transformedBookings = bookingsData.map(transformBooking);
      transformedBookings.sort((a, b) => new Date(b.createdAt || b.bookedAt || 0) - new Date(a.createdAt || a.bookedAt || 0));

      setBookings(transformedBookings);
      setTotalCount(total);
      setServerTotalPages(pages);
    } catch (error) {
      if (reqId !== pageReqRef.current) return;
      console.error("Error fetching bookings:", error);
      setBookings([]);
      setTotalCount(0);
      setServerTotalPages(0);
      setBackendStats(null);
      setCategoryBreakdown(null);
      setCategoryRevenueServer(null);
    } finally {
      if (reqId === pageReqRef.current) setLoading(false);
    }
  };
  const fetchDoctors = async () => {
    try {
      const res = await api.get(`/doctors/getalldoctors`);
      if (res.data?.success) setDoctors(res.data.data || []);
    } catch (error) { console.error("Error fetching doctors:", error); setDoctors([]); }
  };

  const fetchAllSlots = async (doctorId, appointmentDate) => {
    if (!doctorId || !appointmentDate) {
      setAllSlots([]);
      setAvailableSlots([]);
      return;
    }

    setSlotsLoading(true);
    try {
      const dayOfWeek = getDayNameFromDate(appointmentDate);
      const res = await api.get(`/appointment-slots`, {
        params: { doctorId, dayOfWeek, date: appointmentDate },
      });

      if (res.data?.success) {
        const fresh = res.data.slots || [];
        setAllSlots(fresh);
        // fresh data par hi filter karo (state update ka wait nahi)
        filterSlotsByDoctorAndDate(doctorId, appointmentDate, fresh);
      } else {
        setAllSlots([]);
        setAvailableSlots([]);
      }
    } catch (error) {
      console.error("Error fetching slots:", error);
      setAllSlots([]);
      setAvailableSlots([]);
    } finally {
      setSlotsLoading(false);
    }
  };


  const fetchServices = async () => {
    setServicesLoading(true);
    try {
      const res = await api.get(`/services/allservices`);
      setServices(res?.data?.success ? res.data.services || [] : []);
    } catch (error) { console.error("Error fetching services:", error); setServices([]); }
    finally { setServicesLoading(false); }
  };

  const fetchReferralContacts = async () => {
    try {
      const res = await api.get(`/referralcontacts/getallreferralcontactswithoutpagination`);
      let contacts = [];
      if (res.data?.success) contacts = res.data.data || [];
      else if (Array.isArray(res.data)) contacts = res.data;
      setReferralContacts(contacts);
    } catch (error) { console.error("Error fetching referral contacts:", error); setReferralContacts([]); }
  };

  const getCustomerOffers = (customerId) => {
    if (!customerId) return [];
    const contact = referralContacts.find((c) => c._id === customerId && c.referralType === "customer");
    return Array.isArray(contact?.offers) ? contact.offers : [];
  };

  const parseSlotTimeToMinutes = (timeStr) => {
    if (!timeStr) return 0;
    try {
      const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
      if (!match) return 0;
      let hours = parseInt(match[1], 10);
      const minutes = parseInt(match[2], 10);
      const meridiem = (match[3] || "").toUpperCase();
      if (meridiem === "PM" && hours !== 12) hours += 12;
      if (meridiem === "AM" && hours === 12) hours = 0;
      return hours * 60 + minutes;
    } catch { return 0; }
  };

  const filterSlotsByDoctorAndDate = (doctorId, date, slotsSource = allSlots) => {
    if (!doctorId || !date) {
      setAvailableSlots([]);
      setSlotsLoading(false);
      return;
    }
    setSlotsLoading(true);
    try {
      const selectedDay = getDayNameFromDate(date);
      let filtered = slotsSource.filter((slot) => {
        // doctorId populated object ho ya plain string, dono handle
        const slotDoctorId = slot.doctorId?._id || slot.doctorId;
        if (String(slotDoctorId) !== String(doctorId)) return false;
        if (slot.type === "break") return false;
        if (slot.date && slot.date.trim() !== "") return slot.date === date;
        return slot.dayOfWeek === selectedDay;
      });

      const seen = new Set();
      filtered = filtered.filter((slot) => {
        if (seen.has(slot.startTime)) return false;
        seen.add(slot.startTime);
        return true;
      });

      // ✅ Agar selected date aaj ki hai to guzre hue (past) slots mat dikhao
      {
        const now = new Date();
        const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
        if (date === todayStr) {
          const nowMinutes = now.getHours() * 60 + now.getMinutes();
          filtered = filtered.filter((slot) => {
            // edit karte waqt jo slot pehle se selected hai wo hata mat do
            if (formData.slotId && slot._id === formData.slotId) return true;
            return parseSlotTimeToMinutes(slot.startTime) >= nowMinutes;
          });
        }
      }

      filtered.sort((a, b) =>
        parseSlotTimeToMinutes(a.startTime) - parseSlotTimeToMinutes(b.startTime)
      );

      setAvailableSlots(filtered);

      // ✅ slotId sirf tab clear karo jab list me nahi hai (edit-safe)
      setFormData((prev) => {
        if (!prev.slotId) return prev;
        const stillExists = filtered.some((s) => s._id === prev.slotId);
        return stillExists ? prev : { ...prev, slotId: "" };
      });
    } catch (error) {
      console.error("Error filtering slots:", error);
      setAvailableSlots([]);
      showToast("Failed to filter slots", "error");
    } finally {
      setSlotsLoading(false);
    }
  };
  const checkExistingPatient = (value) => {
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    if (editingId) { setExistingPatient(null); setShowExistingPatientPopup(false); return; }
    if (!value || value.length < 2) { setExistingPatient(null); setShowExistingPatientPopup(false); return; }
    setSearchingPatient(true);
    searchTimeoutRef.current = setTimeout(async () => {
      let matches = bookings
        .filter((b) => b.patientPhone === value)
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      // ✅ pagination ke baad table me sirf ek page hota hai, isliye local me na mile to server se (poori history me) dhundo
      if (matches.length === 0 && !isDoctorUser && value.length >= 7) {
        try {
          const res = await api.get(`/appointment-slots/getallbookings?phone=${encodeURIComponent(value)}&page=1&limit=1`);
          matches = (res.data?.bookings || []).map(transformBooking).filter((b) => b.patientPhone === value);
        } catch (err) {
          console.error("Existing patient lookup failed:", err);
        }
      }
      const latest = matches[0];
      // ✅ pichhli booking jisme Doctor Consultation tha -> uska doctor (lab me Referred By auto-fill ke liye)
      const consultBooking = matches.find((b) =>
        b.doctorName && getBookingServices(b).some((s) => /doctor\s*consultation/i.test(String(s?.name || "")))
      );
      if (latest) {
        const rawPS = latest.paymentStatus || "Due";
        const normalizedPS = rawPS === "Pending" ? "Due" : rawPS;
        // ✅ FIX: Direct latest booking se data uthao (kyunki patients array me ab duplicate phones hain)
        const derived = {
          _id: latest.patientId || latest._id,
          customPID: latest.customPID || "",
          title: latest.patientTitle || "Mr.",
          name: latest.patientName || "",
          dob: latest.patientDob || "", age: latest.patientAge || "",
          gender: latest.patientGender || "", phone: latest.patientPhone || "",
          address: latest.patientAddress || "", landmark: latest.patientLandmark || "", city: latest.patientCity || "",
          pincode: latest.patientPincode || "", reason: latest.purpose || "",
          paymentType: latest.paymentType || "cash",
          paymentStatus: normalizedPS,
          serviceItems: getBookingServices(latest),
          referredByCustomer: latest.referredByCustomer || "",
          referredByDoctor: latest.referredByDoctor || "",
          referralCustomerId: latest.referralCustomerId || "",
          referralDoctorId: latest.referralDoctorId || "",
          referralCommission: latest.referralCommission || "",
          referralCommissionType: latest.referralCommissionType || "",
          lastDoctorName: latest.doctorName || "",
          lastConsultDoctor: consultBooking?.doctorName || "",
          lastAppointmentDate: latest.appointmentDate || latest.date || "",
          lastStartTime: latest.startTime || "",
          lastEndTime: latest.endTime || "",
        };
        setExistingPatient(derived);
        setShowExistingPatientPopup(true);
      } else { setExistingPatient(null); setShowExistingPatientPopup(false); }
      setSearchingPatient(false);
    }, 500);
  };

  const autoFillPatientDetails = () => {
    if (!existingPatient) return;
    setFormData((prev) => ({
      ...prev,
      title: existingPatient.title || "Mr.",
      name: existingPatient.name || "",
      dob: existingPatient.dob || "",
      age: existingPatient.age ?? "",
      gender: existingPatient.gender || "",
      phone: existingPatient.phone || "",
      address: existingPatient.address || "",
      landmark: existingPatient.landmark || "",
      city: existingPatient.city || "",
      pincode: existingPatient.pincode || "",
      referredByCustomer: existingPatient.referredByCustomer || "",
      referredByDoctor: existingPatient.referredByDoctor || "",
      referralCustomerId: existingPatient.referralCustomerId || "",
      referralDoctorId: existingPatient.referralDoctorId || "",
      referralCommission: existingPatient.referralCommission || "",
      referralCommissionType: existingPatient.referralCommissionType || "",

      // 👇 YAHAN FIX HAI: Yeh sab blank kar diya taaki purana data na aaye
      serviceItems: [],
      paymentStatus: "Due",
      partialAmount: "",
      discount: "",
      discountType: "₹",
      paymentType: "",
      transactionId: "",
      offerApplied: null,
      doctorConsultation: false,
      // 👆 FIX KHATAM

      doctorId: "",
      slotId: "",
      bookingId: "",
      status: "confirmed",
    }));

    if (existingPatient.referralCustomerId) {
      const offers = getCustomerOffers(existingPatient.referralCustomerId);
      setSelectedCustomerOffers(offers);
    } else {
      setSelectedCustomerOffers([]);
    }

    setSelectedOfferId("");
    setAppliedOffer(null); // Yeh bhi reset karna zaroori hai
    setCitySuggestions([]);
    setShowCitySuggestions(false);
    setShowExistingPatientPopup(false);

    // Toast message update karein taaki user ko pata chale
    showToast(`Basic details auto-filled for patient ${existingPatient.name}! Please add services now.`, "info");
  };
  const handleDobChange = (dob) => {
    const newAge = calculateAgeFromDOB(dob);
    setFormData((prev) => {
      const autoTitle = autoSelectTitleFromDob(dob, prev.gender);
      const finalTitle = autoTitle || prev.title;
      const autoGender = genderFromTitle(finalTitle);
      return { ...prev, dob, age: newAge, title: finalTitle, gender: autoGender || prev.gender };
    });
  };

  const handleGenderChange = (gender) => {
    setFormData((prev) => {
      const autoTitle = autoSelectTitleFromDob(prev.dob, gender);
      return { ...prev, gender, title: autoTitle || prev.title };
    });
  };

  const handleTitleChange = (title) => {
    setFormData((prev) => {
      const autoGender = genderFromTitle(title);
      const newGender = autoGender || prev.gender;
      return { ...prev, title, gender: newGender };
    });
  };

  const handlePincodeChange = (e) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 6);
    setFormData((prev) => ({ ...prev, pincode: value }));
    if (pincodeDebounceRef.current) clearTimeout(pincodeDebounceRef.current);
    if (!value || value.length < 6) { setCitySuggestions([]); setShowCitySuggestions(false); return; }
    pincodeDebounceRef.current = setTimeout(async () => {
      setFetchingCity(true);
      const result = await fetchCityFromPincode(value);
      setFetchingCity(false);
      if (result) {
        setCitySuggestions(result.allOffices.map((o) => ({
          pincode: o.Pincode, area: o.Name, district: o.District, state: o.State,
        })));
        setShowCitySuggestions(true);
        // ✅ pincode se poori detail city field me auto: "Area, District, State"
        const first = result.allOffices[0];
        const fullCity = first ? [first.Name, first.District, first.State].filter(Boolean).join(", ") : "";
        setFormData((prev) => ({ ...prev, city: fullCity || prev.city || result.city }));
      } else { setCitySuggestions([]); setShowCitySuggestions(false); }
    }, 500);
  };

  const handleSelectCity = (suggestion) => {
    setFormData((prev) => ({
      ...prev,
      city: [suggestion.area, suggestion.district, suggestion.state].filter(Boolean).join(", ") || prev.city,
      pincode: suggestion.pincode,
    }));
    setShowCitySuggestions(false);
  };

  const handleReferralCustomerSelect = (contact) => {
    if (!contact) return;
    const offers = Array.isArray(contact.offers) ? contact.offers : [];
    setSelectedCustomerOffers(offers);
    setSelectedOfferId("");
    setAppliedOffer(null);
    setFormData((prev) => ({
      ...prev,
      referredByCustomer: contact.customerName || "",
      referralCustomerId: contact._id,
      offerApplied: null,
      removeReferral: false,
    }));
  };

  // In-house doctor (All Doctors) ka naam Referral Management ke doctor se match karke uska id nikalo
  const findDoctorContactByName = (name) => {
    const n = (name || "").trim().toLowerCase();
    if (!n || n === "self") return null;
    return referralContacts.find((c) => c.referralType === "doctor" && (c.doctorName || "").trim().toLowerCase() === n) || null;
  };

  const handleReferralDoctorSelect = (contact) => {
    if (!contact) return;
    setFormData((prev) => ({
      ...prev,
      referredByDoctor: contact.doctorName || "",
      referralDoctorId: contact._id,
      removeReferral: false,
    }));
  };

  // ✅ Lab-only booking: patient ne pehle Doctor Consultation liya hai to Referred By me wahi doctor auto-select
  useEffect(() => {
    if (!showForm || editingId || catMode !== "lab" || !existingPatient?.lastConsultDoctor) return;
    setFormData((p) => {
      if (p.referralDoctorId || p.referredByCustomer || p.referralCustomerId) return p;
      const cur = (p.referredByDoctor || "").trim();
      if (cur && cur.toLowerCase() !== "self") return p;
      const dc = findDoctorContactByName(existingPatient.lastConsultDoctor);
      return {
        ...p,
        referredByDoctor: dc?.doctorName || existingPatient.lastConsultDoctor,
        referralDoctorId: dc?._id || "",
        removeReferral: false,
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [catMode, existingPatient, showForm, editingId, referralContacts]);

  // ✅ Edit mode: referral poora clear (Update dabane par DB se bhi clean)
  const handleRemoveReferral = () => {
    setFormData((p) => ({
      ...p,
      referredByCustomer: "", referredByDoctor: "",
      referralCustomerId: "", referralDoctorId: "",
      referralCommission: "", referralCommissionType: "",
      offerApplied: null, removeReferral: true,
    }));
    setSelectedCustomerOffers([]); setSelectedOfferId(""); setAppliedOffer(null);
    showToast("Referral removed — click Update to save", "success");
  };

  const handleAddCustomerReferral = () => handleRoleBasedNavigate("/referral-management");
  const handleAddDoctorReferral = () => handleRoleBasedNavigate("/referral-management?tab=doctor"); // ✅ Doctor tab direct khule

  const handleAddServiceItem = (service) => {
    if (!service) return;
    setFormData((prev) => ({ ...prev, serviceItems: [...prev.serviceItems, { ...service, custom: false }] }));
    setFilteredServices([]);
    setShowServiceSuggestions(false);
  };

  const handleAddCustomServiceItem = async () => {
    const serviceName = formData.serviceName?.trim();
    const servicePrice = formData.servicePrice?.trim();
    if (!serviceName) { showToast("Please enter a service name", "error"); return; }
    if (!servicePrice) { showToast("Please enter service price", "error"); return; }

    // 👇 PEHLE WALI LINE HATA KAR YEH NAYA LOGIC DAALEIN 👇
    let existingService = null;

    // 1. Pehle ID se check karein (Yeh sabse sahi tarika hai)
    if (selectedServiceId) {
      existingService = services.find((s) => s._id === selectedServiceId);
    }
    // 2. Agar ID nahi hai (user ne manually type kiya hai), toh Name + Price dono se match karein
    if (!existingService) {
      existingService = services.find((s) =>
        s.name.toLowerCase() === serviceName.toLowerCase() &&
        Number(s.price) === Number(servicePrice)
      );
    }

    if (existingService) {
      // Agar service mil gayi, toh use add karein
      setFormData((prev) => ({
        ...prev,
        serviceItems: [...prev.serviceItems, { ...existingService, custom: false }],
        serviceName: "", servicePrice: ""
      }));
      setSelectedServiceId(""); // Reset ID
      return;
    }
    try {
      const res = await api.post(`/services/addservice`, {
        name: serviceName, price: parseFloat(servicePrice), description: ""
      });
      if (res?.data?.success) {
        const newService = res.data.data;
        await fetchServices();
        setFormData((prev) => ({
          ...prev,
          serviceItems: [...prev.serviceItems, { ...newService, custom: false }],
          serviceName: "", servicePrice: ""
        }));
        showToast(`Service "${newService.name}" created and added!`, "success");
      } else { showToast(res.data?.message || "Failed to create service", "error"); }
    } catch (error) { showToast(error.response?.data?.message || "Failed to create service", "error"); }
  };

  const handleRemoveServiceItem = (serviceId) => {
    setFormData((prev) => ({ ...prev, serviceItems: prev.serviceItems.filter((s) => s._id !== serviceId) }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === "phone") { setFormData((prev) => ({ ...prev, [name]: value })); checkExistingPatient(value); }
    else if (name === "dob") handleDobChange(value);
    else if (name === "gender") handleGenderChange(value);
    else if (name === "title") handleTitleChange(value);
    else if (name === "name") setFormData((prev) => ({ ...prev, name: value.toUpperCase() }));
    else if ((name === "discount" || name === "discountType") && !isEditMode && !catMode) {
      // ✅ discount / type badalne par "Enter Amount" khud adjust: poora paid tha to naya payable, warna payable se zyada nahi
      setFormData((prev) => {
        const base = {
          labTotal: 0, medicineTotal: 0, referralCommission: prev.referralCommission,
          partialAmount: 0, offerAmount: appliedOffer?.offerAmount || 0,
        };
        const nextDiscount = name === "discount" ? value : prev.discount;
        const nextType = name === "discountType" ? value : prev.discountType;
        const before = computeFinancials(prev.serviceItems, { ...base, discount: prev.discount, discountType: prev.discountType });
        const after = computeFinancials(prev.serviceItems, { ...base, discount: nextDiscount, discountType: nextType });
        let paid = prev.partialAmount;
        const p = parseFloat(paid) || 0;
        if (p > 0 && (p >= before.finalPayable - 0.01 || p > after.finalPayable)) paid = String(r2(after.finalPayable));
        return { ...prev, [name]: value, partialAmount: paid };
      });
    }
    else if (name === "appointmentDate") setFormData((prev) => ({ ...prev, appointmentDate: value, _apptTouched: true })); // ✅ user ne khud appt date chuni
    else setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ✅ Clinic / Doctor Consultation: "Enter Amount" payable ke barabar auto-fill (jab tak user khud edit na kare)
  const partialTouchedRef = useRef(false);
  useEffect(() => { if (showForm) partialTouchedRef.current = false; }, [showForm]);
  useEffect(() => {
    if (!showForm || editingId || catMode || !(clinicMode || formData.doctorConsultation)) return;
    if (partialTouchedRef.current) return;
    const finAuto = computeFinancials(formData.serviceItems, {
      labTotal: 0, medicineTotal: 0,
      referralCommission: formData.referralCommission,
      discount: formData.discount, discountType: formData.discountType,
      partialAmount: 0,
      offerAmount: appliedOffer?.offerAmount || 0,
    });
    const v = finAuto.finalPayable > 0 ? String(r2(finAuto.finalPayable)) : "";
    setFormData((p) => (String(p.partialAmount) === v ? p : { ...p, partialAmount: v }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.serviceItems, formData.discount, formData.discountType, formData.referralCommission, appliedOffer, clinicMode, formData.doctorConsultation, showForm, editingId, catMode]);

  const handleSlotSelect = (slotId) => setFormData((prev) => ({ ...prev, slotId }));

  const handleEdit = (patient, existingBooking) => {
    const today = new Date().toISOString().split("T")[0];
    const doctorId = existingBooking?.doctorId || "";
    const appointmentDate = existingBooking?.appointmentDate || existingBooking?.date || today;
    const slotId = existingBooking?.slotId || existingBooking?._id || "";
    const bookingId = existingBooking?._id || "";

    const rawPS = existingBooking?.paymentStatus || patient.paymentStatus || "Due";
    const normalizedPS = rawPS === "Pending" ? "Due" : rawPS;

    setFormData({
      title: existingBooking?.patientTitle || patient.title || "Mr.",
      name: existingBooking?.patientName || patient.name || "",
      dob: existingBooking?.patientDob || patient.dob || "",
      age: existingBooking?.patientAge ?? patient.age ?? "",
      gender: existingBooking?.patientGender || patient.gender || "",
      phone: existingBooking?.patientPhone || patient.phone || "",
      address: existingBooking?.patientAddress || patient.address || "",
      landmark: existingBooking?.patientLandmark || patient.landmark || "",
      city: existingBooking?.patientCity || patient.city || "",
      pincode: existingBooking?.patientPincode || patient.pincode || "",
      serviceItems: getBookingServices(existingBooking),
      paymentType: existingBooking?.paymentType || patient.paymentType || "",
      reason: existingBooking?.purpose || patient.reason || "",
      paymentStatus: normalizedPS,
      doctorId, slotId, bookingId, appointmentDate,
      selectedServices: existingBooking?.services || [],
      doctorConsultation: !!doctorId,
      referredByCustomer: existingBooking?.referredByCustomer || patient.referredByCustomer || "",
      referredByDoctor: existingBooking?.referredByDoctor || patient.referredByDoctor || "",
      referralCustomerId: existingBooking?.referralCustomerId || patient.referralCustomerId || "",
      referralDoctorId: existingBooking?.referralDoctorId || patient.referralDoctorId || "",
      referralCommission: existingBooking?.referralCommission || patient.referralCommission || "",
      referralCommissionType: existingBooking?.referralCommissionType || patient.referralCommissionType || "",
      partialAmount: existingBooking?.amountPaid || existingBooking?.partialAmount || "",
      discount: existingBooking?.discount || "",
      discountType: "₹",
      serviceName: "", servicePrice: "",
      status: existingBooking?.status || "confirmed",
      offerApplied: existingBooking?.offerApplied || null,
      transactionId: existingBooking?.transactionId || "",
    });

    const customerId = existingBooking?.referralCustomerId || patient.referralCustomerId || "";
    if (customerId) {
      const offers = getCustomerOffers(customerId);
      setSelectedCustomerOffers(offers);
      const appliedOfferId = existingBooking?.offerApplied?.offerId || "";
      setSelectedOfferId(appliedOfferId);
      if (appliedOfferId) {
        const offer = offers.find((o) => o._id === appliedOfferId);
        setAppliedOffer(offer || null);
      } else { setAppliedOffer(null); }
    } else {
      setSelectedCustomerOffers([]);
      setSelectedOfferId("");
      setAppliedOffer(null);
    }

    setEditingId(bookingId);
    setShowForm(true);
    setExistingPatient(null);
    setShowExistingPatientPopup(false);
    setFilteredServices([]);
    setShowServiceSuggestions(false);
    setAvailableSlots([]);
    setCitySuggestions([]);
    setShowCitySuggestions(false);

  };

  const handleAddNewPatient = () => {
    const today = new Date().toISOString().split("T")[0];
    setFormData({ ...EMPTY_FORM, appointmentDate: today });
    setEditingId(null);
    setShowForm(true);
    setAvailableSlots([]);
    setExistingPatient(null);
    setShowExistingPatientPopup(false);
    setFilteredServices([]);
    setShowServiceSuggestions(false);
    setCitySuggestions([]);
    setShowCitySuggestions(false);
    setSelectedCustomerOffers([]);
    setSelectedOfferId("");
    setAppliedOffer(null);
  };

  const cancelForm = () => {
    const today = new Date().toISOString().split("T")[0];
    setFormData({ ...EMPTY_FORM, appointmentDate: today });
    setEditingId(null);
    setShowForm(false);
    setAvailableSlots([]);
    setExistingPatient(null);
    setShowExistingPatientPopup(false);
    setFilteredServices([]);
    setShowServiceSuggestions(false);
    setCitySuggestions([]);
    setShowCitySuggestions(false);
    setSelectedCustomerOffers([]);
    setSelectedOfferId("");
    setAppliedOffer(null);
  };

  const handleToggleActiveStatus = async (patient) => {
    if (!isAdmin) { showToast("Only admin can change active status", "error"); return; }
    const matchingBooking = getMatchingBooking(patient);
    if (!matchingBooking) { showToast("No booking found for this patient", "error"); return; }
    const currentStatus = matchingBooking.isActive !== undefined ? matchingBooking.isActive : true;
    const newStatus = !currentStatus;
    setTogglingStatus(patient._id);
    try {
      const res = await api.put(`/appointment-slots/toggle-active/${matchingBooking._id}`, { isActive: newStatus });
      if (res?.data?.success) {
        showToast(`Patient marked as ${newStatus ? "Active" : "Inactive"}!`, "success");
        await fetchBookings();
        refreshPatientBookings();
      } else { showToast(res.data.message || "Failed to update status", "error"); }
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to update status", "error");
    } finally { setTogglingStatus(null); }
  };

  const handleRowClick = (patient) => fetchPatientData(patient);

  const fetchPatientData = async (patient) => {
    setHistoryLoading(true);
    setSelectedPatient(patient);
    try {
      const isSamePatient = (b) =>
        b.patientPhone === patient.phone ||
        (b.patientName && patient.name && b.patientName.toLowerCase() === patient.name.toLowerCase());
      const list = bookings.filter(isSamePatient);
      // ✅ table me sirf ek page hai, isliye is patient ki baaki bookings server se (exact phone) laao
      if (!isDoctorUser && patient.phone) {
        try {
          const res = await api.get(`/appointment-slots/getallbookings?phone=${encodeURIComponent(patient.phone)}&unpaged=true`);
          const seen = new Set(list.map((b) => b._id));
          (res.data?.bookings || []).map(transformBooking).forEach((b) => {
            if (!seen.has(b._id)) { seen.add(b._id); list.push(b); }
          });
        } catch (err) {
          console.error("Patient history fetch failed:", err);
        }
      }
      list.sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date));
      setPatientBookings(list);
      setShowPatientModal(true);
    } catch (err) {
      console.error("Error fetching patient data:", err);
      showToast("Failed to fetch patient data", "error");
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleStatusSelect = async (booking, status, e) => {
  if (e) { e.stopPropagation(); e.preventDefault(); }
  if (statusUpdating || status === booking.status) {
    setShowStatusModal(false);
    setStatusModalBooking(null);
    return;
  }
  setStatusUpdating(true);
  try {
    // ✅ Alag API: sirf booking status (walkin/show par isOP=true + bookingType backend set karta hai)
    const res = await fetch(
      `https://clientapi.timelyhealth.ai/api/appointment-slots/booking-status/${booking._id}`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      }
    );

    const data = await res.json().catch(() => ({}));

    if (res.ok && data?.success) {
      const label =
        BOOKING_STATUS_CHANGE_OPTIONS.find((o) => o.value === status)?.label ||
        status;
      showToast(`Status updated to ${label}!`, 'success');
      setShowStatusModal(false);
      setStatusModalBooking(null);
      await fetchBookings();
      refreshPatientBookings();
    } else {
      showToast(data?.message || 'Failed to update status', 'error');
    }
  } catch (error) {
    console.error('Status update error:', error);
    showToast(error.message || 'Failed to update status', 'error');
  } finally {
    setStatusUpdating(false);
  }
};

  const handlePaymentDropdownToggle = (bookingId, e) => {
    e.stopPropagation();
    setOpenPaymentDropdown(openPaymentDropdown === bookingId ? null : bookingId);
  };

  const handlePaymentSelect = async (booking, paymentStatus, e) => {
    if (e) { e.stopPropagation(); e.preventDefault(); }
    if (paymentUpdating || paymentStatus === booking.paymentStatus) { setOpenPaymentDropdown(null); return; }
    if (paymentStatus === "Partial" || paymentStatus === "Due") {
      openPartialModal(booking);
      setOpenPaymentDropdown(null);
      return;
    }
    setPaymentUpdating(true);
    try {
      const payload = { paymentStatus };
      if (paymentStatus === "Due") {
        payload.categoryPayment = {
          clinic: { paidAmount: 0 },
          lab: { paidAmount: 0 },
          pharmacy: { paidAmount: 0 },
        };
      } else if (paymentStatus === "Paid") {
        const bd = getAmountBreakdown(booking);
        payload.categoryPayment = {
          clinic: { paidAmount: Number(bd.clinic) || 0 },
          lab: { paidAmount: Number(bd.lab) || 0 },
          pharmacy: { paidAmount: Number(bd.pharmacy) || 0 },
        };
        const markPaid = (arr) => Array.isArray(arr) ? arr.map((x) => ({ ...x, paymentStatus: "Paid" })) : [];
        payload.serviceItems = markPaid(booking.serviceItems);
        payload.services = payload.serviceItems;
        payload.labItems = markPaid(booking.labItems);
        payload.medicineItems = markPaid(booking.medicineItems);
      }
      const res = await api.put(`/appointment-slots/${booking._id}`, payload);
      if (res?.data?.success) {
        showToast(`Payment updated to ${paymentStatus}!`, "success");
        setOpenPaymentDropdown(null);
        await fetchBookings();
        refreshPatientBookings();
      } else showToast(res.data.message || "Failed to update payment", "error");
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to update payment", "error");
    } finally { setPaymentUpdating(false); }
  };

  const refreshPatientBookings = () => {
    if (selectedPatient) {
      if (!isDoctorUser) {
        // history me poori bookings hain, isliye sirf wahi update karo jo abhi loaded page me fresh mili
        setPatientBookings((prev) => prev.map((pb) => bookings.find((b) => b._id === pb._id) || pb));
        return;
      }
      const updated = bookings.filter((b) =>
        b.patientPhone === selectedPatient.phone ||
        (b.patientName && selectedPatient.name && b.patientName.toLowerCase() === selectedPatient.name.toLowerCase()));
      updated.sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date));
      setPatientBookings(updated);
    }
  };

  const openPartialModal = (booking, category = null) => {
    setPartialBooking(booking);
    setPartialCategory(category);
    setPartialAmountInput(String(booking.amountPaid || booking.partialAmount || ""));
    setPartialPaymentType(booking.paymentType || "cash");
    setShowPartialModal(true);
  };

  const handleMarkFullPaid = async () => {
    if (!partialBooking) return;
    const bd = getAmountBreakdown(partialBooking);

    // ✅ Purana snapshot uthao
    const existing = partialBooking.categoryPayment || {};
    const wasPaid = partialBooking.paymentStatus === "Paid";

    const categoryPayment = {
      clinic: { paidAmount: existing?.clinic?.paidAmount !== undefined ? Number(existing.clinic.paidAmount) : (wasPaid ? (Number(bd.clinic) || 0) : 0) },
      lab: { paidAmount: existing?.lab?.paidAmount !== undefined ? Number(existing.lab.paidAmount) : (wasPaid ? (Number(bd.lab) || 0) : 0) },
      pharmacy: { paidAmount: existing?.pharmacy?.paidAmount !== undefined ? Number(existing.pharmacy.paidAmount) : (wasPaid ? (Number(bd.pharmacy) || 0) : 0) },
    };

    // ✅ Sirf selected category ko 100% Paid karo, baaki ko chhedo mat
    if (partialCategory) {
      categoryPayment[partialCategory] = {
        paidAmount: Number(bd[partialCategory]) || 0,
      };
    } else {
      // Agar bina category ke mark kiya hai toh sabko paid karo
      categoryPayment.clinic = { paidAmount: Number(bd.clinic) || 0 };
      categoryPayment.lab = { paidAmount: Number(bd.lab) || 0 };
      categoryPayment.pharmacy = { paidAmount: Number(bd.pharmacy) || 0 };
    }
    const totalPaid =
      (categoryPayment.clinic.paidAmount || 0) +
      (categoryPayment.lab.paidAmount || 0) +
      (categoryPayment.pharmacy.paidAmount || 0);
    const totalAmount =
      (Number(bd.clinic) || 0) + (Number(bd.lab) || 0) + (Number(bd.pharmacy) || 0);
    const totalDue = Math.max(0, totalAmount - totalPaid);

    let paymentStatus = "Due";
    if (totalDue <= 0.5 && totalPaid > 0) paymentStatus = "Paid";
    else if (totalPaid > 0) paymentStatus = "Partial";

    setSavingPartial(true);
    try {
      const res = await api.put(`/appointment-slots/${partialBooking._id}`, {
        paymentStatus,
        paymentType: partialPaymentType,
        amountPaid: totalPaid,
        partialAmount: totalPaid,
        balanceAmount: totalDue,
        categoryPayment,
      });
      if (res?.data?.success) {
        const label = partialCategory
          ? `${partialCategory.charAt(0).toUpperCase() + partialCategory.slice(1)}`
          : "Payment";
        showToast(`✅ ${label} marked as Paid!`, "success");
        setShowPartialModal(false);
        setPartialBooking(null);
        setPartialCategory(null);
        setPartialAmountInput("");
        setPartialPaymentType("cash");
        await fetchBookings();
        refreshPatientBookings();
      } else showToast(res.data.message || "Failed to update payment", "error");
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to update payment", "error");
    } finally { setSavingPartial(false); }
  };

  const openPaymentTypeEditModal = (booking) => {
    if (!booking) return;
    setPaymentTypeEditBooking(booking);
    setPaymentTypeEditValue(booking?.paymentType || "cash");
    setShowPaymentTypeEditModal(true);
  };

  const handleSavePaymentTypeEdit = async () => {
    if (!paymentTypeEditBooking) return;
    setSavingPaymentTypeEdit(true);
    try {
      const res = await api.put(`/appointment-slots/${paymentTypeEditBooking._id}`, { paymentType: paymentTypeEditValue });
      if (res?.data?.success) {
        showToast(`✅ Payment Type updated to ${paymentTypeEditValue}!`, "success");
        setShowPaymentTypeEditModal(false);
        setPaymentTypeEditBooking(null);
        setPaymentTypeEditValue("cash");
        await fetchBookings();
        refreshPatientBookings();
      } else { showToast(res.data?.message || "Failed to update payment type", "error"); }
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to update payment type", "error");
    } finally { setSavingPaymentTypeEdit(false); }
  };

  const openMedicineTotalModal = (booking) => {
    setMedicineTotalBooking(booking);
    setEditingMedicineTotal(booking.medicineTotal ? String(booking.medicineTotal) : "");
    setShowMedicineTotalModal(true);
  };

  const handleSaveMedicineTotal = async () => {
    if (!medicineTotalBooking) return;
    const total = parseFloat(editingMedicineTotal) || 0;
    if (total < 0) { showToast("Invalid amount", "error"); return; }
    setSavingMedicineTotal(true);
    try {
      const res = await api.put(`/appointment-slots/updatecharges/${medicineTotalBooking._id}`, { medicineTotal: total });
      if (res?.data?.success) {
        showToast(`Medicine ₹${total} saved. New Total: ₹${res.data.data.totalAmount}`, "success");
        setShowMedicineTotalModal(false);
        setMedicineTotalBooking(null);
        await fetchBookings();
        refreshPatientBookings();
      } else showToast(res.data.message || "Failed to update", "error");
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to update", "error");
    } finally { setSavingMedicineTotal(false); }
  };

  const openLabTotalModal = (booking) => {
    setLabTotalBooking(booking);
    setEditingLabTotal(booking.labTotal ? String(booking.labTotal) : "");
    setShowLabTotalModal(true);
  };

  const handleSaveLabTotal = async () => {
    if (!labTotalBooking) return;
    const total = parseFloat(editingLabTotal) || 0;
    if (total < 0) { showToast("Invalid amount", "error"); return; }
    setSavingLabTotal(true);
    try {
      const res = await api.put(`/appointment-slots/updatecharges/${labTotalBooking._id}`, { labTotal: total });
      if (res?.data?.success) {
        showToast(`Lab ₹${total} saved. New Total: ₹${res.data.data.totalAmount}`, "success");
        setShowLabTotalModal(false);
        setLabTotalBooking(null);
        await fetchBookings();
        refreshPatientBookings();
      } else showToast(res.data.message || "Failed to update", "error");
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to update", "error");
    } finally { setSavingLabTotal(false); }
  };

  const openVitalsModal = (booking) => {
    setVitalsBooking(booking);
    setVitalsData({
      temp: booking.vitalsTemp || "", bp: booking.vitalsBp || "",
      pr: booking.vitalsPr || "", weight: booking.vitalsWeight || "",
      glucose: booking.vitalsGlucose || "",
    });
    setShowVitalsModal(true);
  };
  const handleSaveVitals = async () => {
    if (!vitalsBooking) return;
    setSavingVitals(true);
    try {
      const res = await api.put(`/appointment-slots/vitals/${vitalsBooking._id}`, {
        vitalsTemp: vitalsData.temp, vitalsBp: vitalsData.bp,
        vitalsPr: vitalsData.pr, vitalsWeight: vitalsData.weight,
        vitalsGlucose: vitalsData.glucose,
      });
      if (res?.data?.success) {
        showToast("Vitals saved successfully!", "success");
        setShowVitalsModal(false);
        setVitalsBooking(null);
        setVitalsData({ temp: "", bp: "", pr: "", weight: "", glucose: "" });
        setVitalsData({ temp: "", bp: "", pr: "", weight: "" });
        await fetchBookings();
        refreshPatientBookings();
      } else { showToast(res.data.message || "Failed to save vitals", "error"); }
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to save vitals", "error");
    } finally { setSavingVitals(false); }
  };

  const handleBookNow = async (e) => {
    e.preventDefault();

    if (!formData.title) {
      showToast("Please select patient title.", "error");
      return;
    }
    if (!catMode && !clinicMode && !formData.doctorConsultation) {
      showToast("Please select a service type: Clinic Service, Doctor Consultation, Lab or Pharmacy.", "error");
      return;
    }
    if (clinicMode && (formData.serviceItems || []).length === 0) {
      showToast("Please add at least one clinic service.", "error");
      return;
    }

    if (formData.doctorConsultation && !formData.doctorId) {
      showToast("Please select a doctor for the consultation.", "error");
      return;
    }

    // ✅ NEW VALIDATION: Slot mandatory if doctor is selected
    if (formData.doctorId && !formData.slotId) {
      showToast("Please select a slot for the selected doctor.", "error");
      return;
    }
    // ✅ Lab / Pharmacy mode validation (Lab + / Pharmacy + popup jaisa)
    if (catMode) {
      if (catItems.length === 0) {
        showToast(`Please add at least one ${catMode === "lab" ? "lab" : "pharmacy"} amount.`, "error");
        return;
      }
      for (let k = 0; k < catItems.length; k++) {
        const paidAmt = Number(catItems[k].paidAmount) || 0;
        const mode = catItems[k].paymentMode || "";
        const label = catMode === "lab" ? "Lab" : "Pharmacy";
        if (paidAmt > 0 && !mode) { showToast(`Please select Payment Type for ${label} item ${k + 1}`, "error"); return; }
        if (mode && paidAmt <= 0) { showToast(`Please enter Paid Amount for ${label} item ${k + 1}`, "error"); return; }
      }
    }
    setSubmitting(true);
    try {
      // ✅ 1. LocalStorage se login user ki details nikalein
      const userRole = localStorage.getItem("userRole");
      const userName = userRole === 'employee'
        ? (localStorage.getItem("employeeName") || "Employee")
        : "Admin";
      const userEmpId = userRole === 'employee'
        ? (localStorage.getItem("employeeId") || "")
        : "";

      const catSummary = catMode ? getCatSummary() : null;
      const fin = catSummary ? catSummary.fin : computeFinancials(formData.serviceItems, {
        labTotal: 0, medicineTotal: 0,
        referralCommission: formData.referralCommission,
        discount: formData.discount, discountType: formData.discountType,
        // ✅ Payment Mode select nahi hua => paid nahi maana jayega (Due, mode "")
        partialAmount: formData.paymentType ? formData.partialAmount : 0,
        offerAmount: appliedOffer?.offerAmount || 0,
      });

      // ✅ Har service ke saath paymentMode + paymentStatus (backend schema: services[].paymentMode / paymentStatus)
      const itemModeDisplay = formData.paymentType ? modeToDisplay(formData.paymentType) : "";
      let remainingPaid = fin.amountPaid;

      // ✅ Form ka booking-level discount (₹ / %) har service ke apne discount me baant do,
      // taaki Clinic amount, popup (Disc/Disc Type/Payment) aur table sab same dikhe
      const bookDisc = catMode ? 0 : (fin.discountAmount || 0);
      const svcNets = catMode ? [] : formData.serviceItems.map((s) => svcNetPrice(s));
      const sumSvcNet = svcNets.reduce((a, b) => a + b, 0);
      const distributeDisc = !catMode && bookDisc > 0 && sumSvcNet > 0;
      const allPlainSvc = formData.serviceItems.every((s) => !(Number(s.discount) > 0));
      let remainingDisc = bookDisc;
      let sumSvcNetAfter = 0;

      const svcPayload = catMode ? [] : formData.serviceItems.map((s, idx) => {
        const price = Number(s.price) || 0;
        let discount = Number(s.discount) || 0;
        let discountType = s.discountType === "%" ? "%" : "₹";
        if (distributeDisc) {
          if (formData.discountType === "%" && allPlainSvc) {
            discount = Number(formData.discount) || 0;
            discountType = "%";
          } else {
            const share = idx === formData.serviceItems.length - 1
              ? remainingDisc
              : r2((bookDisc * svcNets[idx]) / sumSvcNet);
            remainingDisc = r2(remainingDisc - share);
            discount = r2((price - svcNets[idx]) + share);
            discountType = "₹";
          }
        }
        const net = r2(Math.max(0, price - itemDiscAmt(price, discount, discountType)));
        sumSvcNetAfter += net;
        let paidAmount = 0;
        if (fin.paymentStatus === "Paid") {
          paidAmount = net;
        } else if (fin.paymentStatus === "Partial") {
          paidAmount = r2(Math.min(net, Math.max(0, remainingPaid)));
          remainingPaid -= paidAmount;
        }
        const itemStatus = net > 0 && paidAmount >= net - 0.01 ? "Paid" : paidAmount > 0 ? "Partial" : "Due";
        return {
          serviceId: s._id || s.serviceId || "",
          name: s.name,
          price,
          discount,
          discountType,
          description: s.description || "",
          category: s.category || "",
          paymentMode: paidAmount > 0 ? itemModeDisplay : "",
          paymentStatus: itemStatus,
          paidAmount,
        };
      });

      const bookingPayload = {
        patientTitle: formData.title, patientName: formData.name,
        patientPhone: formData.phone, patientAge: formData.age,
        patientDob: formData.dob, patientGender: formData.gender,
        patientAddress: formData.address, patientLandmark: formData.landmark || "", patientCity: formData.city,
        patientPincode: formData.pincode, purpose: formData.reason,
        paymentMode: catSummary ? catSummary.bookingMode : formData.paymentType, paymentStatus: fin.paymentStatus,
        partialAmount: fin.parsedPartial, amountPaid: fin.amountPaid,
        balanceAmount: fin.balanceAmount, subtotal: distributeDisc ? r2(sumSvcNetAfter) : fin.subtotal,
        commissionAmount: fin.commissionAmount, discount: distributeDisc ? 0 : fin.discountAmount,
        discountType: (catSummary || distributeDisc) ? "₹" : formData.discountType, offerDeduction: fin.offerDeduction,
        finalPayable: fin.finalPayable, finalPayableAmount: fin.finalPayable,
        grandTotal: fin.finalPayable, totalAmount: fin.finalPayable,
        doctorId: formData.doctorId, appointmentDate: formData.appointmentDate,
        isOP: false, status: formData.status || "confirmed",
        // ✅ Lab / Pharmacy mode: items + totals + category-wise paid (updateop jaisa same shape)
        ...(catSummary ? {
          labItems: catSummary.isLab ? catSummary.items : [],
          labTotal: catSummary.isLab ? catSummary.total : 0,
          medicineItems: catSummary.isLab ? [] : catSummary.items,
          medicineTotal: catSummary.isLab ? 0 : catSummary.total,
          categoryPayment: {
            clinic: { paidAmount: 0 },
            lab: { paidAmount: catSummary.isLab ? catSummary.paidTotal : 0 },
            pharmacy: { paidAmount: catSummary.isLab ? 0 : catSummary.paidTotal },
          },
        } : {}),
        serviceItems: svcPayload,
        services: svcPayload,
        referredByCustomer: formData.referredByCustomer,
        referredByDoctor: catMode === "lab"
          ? (formData.referredByDoctor || ((formData.referredByCustomer || formData.referralCustomerId) ? "" : "Self"))
          : formData.referredByDoctor,
        referralCustomerId: formData.referralCustomerId,
        referralDoctorId: formData.referralDoctorId || findDoctorContactByName(formData.referredByDoctor)?._id || "",
        referralCommission: formData.referralCommission,
        referralCommissionType: formData.referralCommissionType,
        slotId: formData.slotId,
        offerApplied: formData.offerApplied || null,
        transactionId: formData.transactionId || "",
        // ✅ Doctor ki validity (e.g. "3 days") booking me store hogi
        validity: String(doctors.find((d) => (d._id || d.id) === formData.doctorId)?.validity || ""),

        // ✅ 2. Naya field yahan add karein
        addedBy: { name: userName, empId: userEmpId },

        // ✅ Registration date/time: createdAt + bookedAt (appointmentDate alag rehti hai)
        ...(formData.regDateTime && !isNaN(new Date(formData.regDateTime).getTime())
          ? (() => {
            const iso = new Date(formData.regDateTime).toISOString();
            return { createdAt: iso, bookedAt: iso, registrationDate: iso };
          })()
          : {}),
      };

      const slotRes = await api.post(`/appointment-slots/book`, bookingPayload);
      if (slotRes.data.success) {
        showToast(`✅ Appointment booked successfully for ${formData.title} ${formData.name}!`, "success");
        await fetchBookings();
        fetchAllSlots(formData.doctorId, formData.appointmentDate);
        if (formData.doctorId) filterSlotsByDoctorAndDate(formData.doctorId, formData.appointmentDate);
        const today = new Date().toISOString().split("T")[0];
        setFormData({ ...EMPTY_FORM, appointmentDate: today });
        setEditingId(null); setShowForm(false); setAvailableSlots([]);
        setExistingPatient(null); setShowExistingPatientPopup(false);
        setFilteredServices([]); setShowServiceSuggestions(false);
        setCitySuggestions([]); setShowCitySuggestions(false);
        setSelectedCustomerOffers([]); setSelectedOfferId(""); setAppliedOffer(null);
      } else { showToast(slotRes.data.message || "Failed to book appointment", "error"); }
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to book appointment", "error");
    } finally { setSubmitting(false); }
  };

  const handleUpdateNow = async (e) => {
    e.preventDefault();

    // ✅ NEW VALIDATION: Slot mandatory if doctor is selected
    if (formData.doctorId && !formData.slotId) {
      showToast("Please select a slot for the selected doctor.", "error");
      return;
    }
    setSubmitting(true);
    try {
      const matchBForUpdate = getMatchingBooking({ phone: formData.phone, name: formData.name, _id: formData.bookingId });
      const labTotalForUpdate = Number(matchBForUpdate?.labTotal) || 0;
      const medicineTotalForUpdate = Number(matchBForUpdate?.medicineTotal) || 0;

      const fin = computeFinancials(formData.serviceItems, {
        labTotal: labTotalForUpdate, medicineTotal: medicineTotalForUpdate,
        referralCommission: formData.referralCommission,
        discount: formData.discount, discountType: formData.discountType,
        partialAmount: formData.partialAmount,
        offerAmount: appliedOffer?.offerAmount || 0,
      });

      // ✅ Update me bhi har service ka paymentMode + paymentStatus preserve karke bhejo (services[] schema: paymentMode / paymentStatus)
      const updSvcPayload = formData.serviceItems.map((s) => ({
        serviceId: s._id || s.serviceId,
        name: s.name,
        price: Number(s.price) || 0,
        // ✅ Pehle se saved discount / type / paid / txn preserve karo (warna edit save pe discount 0 ho jata tha)
        discount: Number(s.discount) || 0,
        discountType: s.discountType === "%" ? "%" : "₹",
        paidAmount: Number(s.paidAmount) || 0,
        transactionId: s.transactionId || "",
        description: s.description || "",
        category: s.category || "",
        paymentMode: s.paymentMode && s.paymentMode !== "N/A" ? s.paymentMode : "",
        paymentStatus: !s.paymentStatus || s.paymentStatus === "Pending" ? "Due" : s.paymentStatus,
        ...(s.addedAt ? { addedAt: s.addedAt } : {}),
      }));

      const bookingPayload = {
        patientTitle: formData.title, patientName: formData.name,
        patientPhone: formData.phone, patientAge: formData.age,
        patientDob: formData.dob, patientGender: formData.gender,
        patientAddress: formData.address, patientLandmark: formData.landmark || "", patientCity: formData.city,
        patientPincode: formData.pincode, purpose: formData.reason,
        paymentMode: formData.paymentType, paymentStatus: fin.paymentStatus,
        partialAmount: fin.parsedPartial, amountPaid: fin.amountPaid,
        balanceAmount: fin.balanceAmount, subtotal: fin.subtotal,
        commissionAmount: fin.commissionAmount, discount: fin.discountAmount,
        discountType: formData.discountType, offerDeduction: fin.offerDeduction,
        finalPayable: fin.finalPayable, finalPayableAmount: fin.finalPayable,
        grandTotal: fin.finalPayable, totalAmount: fin.finalPayable,

        // ✅ CRITICAL — doctorId bhej (warna backend me update nahi hoga)
        doctorId: formData.doctorId || "",
        slotId: formData.slotId || "",
        appointmentDate: formData.appointmentDate || "",

        isOP: false, status: formData.status || "confirmed",
        serviceItems: updSvcPayload,
        services: updSvcPayload,
        labItems: Array.isArray(matchBForUpdate?.labItems) ? matchBForUpdate.labItems : [],
        medicineItems: Array.isArray(matchBForUpdate?.medicineItems) ? matchBForUpdate.medicineItems : [],
        // ✅ Referral: full replace / remove (stale ids na rahein)
        replaceReferral: true,
        removeReferral: !!formData.removeReferral,
        referredByCustomer: formData.removeReferral ? "" : (formData.referredByCustomer || ""),
        referredByDoctor: formData.removeReferral ? "" : (formData.referredByDoctor || ""),
        referralCustomerId: formData.removeReferral ? "" : (formData.referralCustomerId || ""),
        referralDoctorId: formData.removeReferral ? "" : (formData.referralDoctorId || findDoctorContactByName(formData.referredByDoctor)?._id || ""),
        referralCommission: formData.removeReferral ? "" : (formData.referralCommission || ""),
        referralCommissionType: formData.removeReferral ? "" : (formData.referralCommissionType || ""),
        offerApplied: formData.offerApplied || null,
        transactionId: formData.transactionId || "",
      };

      const slotRes = await api.put(`/appointment-slots/updateop/${formData.bookingId}`, bookingPayload);

      if (slotRes.data.success) {
        showToast(`✅ Appointment updated successfully for ${formData.title} ${formData.name}!`, "success");
        await fetchBookings();
        fetchAllSlots(formData.doctorId, formData.appointmentDate);
        if (formData.doctorId && formData.appointmentDate) {
          filterSlotsByDoctorAndDate(formData.doctorId, formData.appointmentDate);
        }
        const today = new Date().toISOString().split("T")[0];
        setFormData({ ...EMPTY_FORM, appointmentDate: today });
        setEditingId(null); setShowForm(false); setAvailableSlots([]);
        setExistingPatient(null); setShowExistingPatientPopup(false);
        setFilteredServices([]); setShowServiceSuggestions(false);
        setCitySuggestions([]); setShowCitySuggestions(false);
        setSelectedCustomerOffers([]); setSelectedOfferId(""); setAppliedOffer(null);
      } else {
        showToast(slotRes.data.message || "Failed to update appointment", "error");
      }
    } catch (err) {
      console.error("❌ API Error:", err);
      showToast(err.response?.data?.message || "Failed to update appointment", "error");
    } finally {
      setSubmitting(false);
    }
  };
  const openPrescriptionModal = (booking) => {
    if (!booking) { showToast("No booking data found", "error"); return; }
    handlePrintPrescription(booking);
  };

  const handlePrintPrescription = (booking) => {
    const b = booking || selectedBookingForPrescription;
    if (!b) { showToast("No prescription data to print", "error"); return; }
    const win = window.open("", "_blank", "width=800,height=1100");
    if (!win) return;
    win.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Prescription</title>
        <style>
          * { margin:0; padding:0; box-sizing:border-box; }
          html, body { margin: 0; padding: 0; background: #fff; width: 100%; }
          .prescription-page { width: 210mm; max-width: 210mm; height: 293mm; max-height: 293mm; overflow: hidden; page-break-inside: avoid; break-inside: avoid; position: absolute; top: 0; left: 0; background: #fff; display: block; margin: 0; padding: 0; }
          .prescription-page img { width: 100%; height: auto; display: block; margin: 0; padding: 0; }
          .overlay-print { position: absolute; top: 0; left: 0; right: 0; bottom: 0; }
          .overlay-print .fld { position: absolute; font-size: 15px; font-weight: 600; color: #1a1a1a; letter-spacing: 0.2px; line-height: 1.3; }
          @page { size: A4; margin: 0; }
          @media print {
            html, body { margin: 0 !important; padding: 0 !important; height: 0 !important; min-height: 0 !important; overflow: hidden !important; }
            .prescription-page { margin: 0 !important; padding: 0 !important; width: 100% !important; max-width: 100% !important; height: calc(100vh - 3mm) !important; max-height: calc(100vh - 3mm) !important; page-break-after: avoid; break-after: avoid; page-break-before: avoid; break-before: avoid; }
          }
        </style>
      </head>
      <body>
        <div class="prescription-page">
          <img src="${prescriptionTemplate}" alt="Prescription" />
          <div class="overlay-print">
            <div class="fld" style="top:102px;left:90px;max-width:280px;">${b.patientTitle || ""} ${b.patientName || "N/A"}</div>
            <div class="fld" style="top:106px;right:40px;">${formatDateToDDMMYYYY(b.appointmentDate || b.date)}</div>
            <div class="fld" style="top:138px;left:90px;">${b.patientAge || "N/A"}</div>
            <div class="fld" style="top:138px;left:320px;">${b.patientGender || "N/A"}</div>
            <div class="fld" style="top:138px;right:100px;">${b.patientPhone || "N/A"}</div>
            <div class="fld" style="top:168px;left:90px;max-width:320px;">${b.purpose || "N/A"}</div>
<div class="fld" style="top:200px;left:90px;">${b.vitalsTemp ? b.vitalsTemp + " °F" : ""}</div>
<div class="fld" style="top:200px;left:300px;">${b.vitalsBp ? b.vitalsBp + " mmHg" : ""}</div>
<div class="fld" style="top:200px;left:500px;">${b.vitalsPr ? b.vitalsPr + " bpm" : ""}</div>
<div class="fld" style="top:200px;right:80px;">${b.vitalsWeight ? b.vitalsWeight + " Kg" : ""}</div>
            ${b.vitalsGlucose ? `<div class="fld" style="top:240px;right:40px;white-space:nowrap;font-size:16px;font-weight:800;color:#1d4ed8;-webkit-print-color-adjust:exact;print-color-adjust:exact;">Glucose: ${b.vitalsGlucose}mg/dl</div>` : ""}
          </div>
        </div>
        <script>window.onload = function() { window.print(); }</script>
      </body>
      </html>
    `);
    win.document.close();
    win.focus();
  };

  const handlePrintInvoice = async () => {
    const iframe = document.getElementById("invoice-pdf-iframe");
    try {
      if (iframe && iframe.contentWindow) { iframe.contentWindow.focus(); iframe.contentWindow.print(); return; }
    } catch (err) { /* cross-origin PDF — blob se print karenge */ }
    try {
      const res = await fetch(invoiceModalUrl);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const tmp = document.createElement("iframe");
      tmp.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;";
      tmp.src = blobUrl;
      tmp.onload = () => {
        try { tmp.contentWindow.focus(); tmp.contentWindow.print(); }
        catch (e) { window.open(blobUrl, "_blank"); }
        setTimeout(() => { try { document.body.removeChild(tmp); URL.revokeObjectURL(blobUrl); } catch (e) { } }, 60000);
      };
      document.body.appendChild(tmp);
    } catch (err) {
      window.open(invoiceModalUrl, "_blank");
    }
  };

  const getMatchingBooking = (patient) => {
    if (!patient) return null;
    // ✅ FIX: Pehle exact Booking ID se match karo
    if (patient.bookingId) {
      const match = bookings.find((b) => b._id === patient.bookingId);
      if (match) return match;
    }
    if (patient._id) {
      const match = bookings.find((b) => b._id === patient._id);
      if (match) return match;
    }
    // Fallback (purane code ke liye)
    return bookings.find((b) =>
      b.patientPhone === patient.phone ||
      (b.patientName && patient.name && b.patientName.toLowerCase() === patient.name.toLowerCase()));
  };

  const getConsultationPaymentStatus = (patient) => {
    const raw = getMatchingBooking(patient)?.paymentStatus || patient.paymentStatus || "Due";
    return raw === "Pending" ? "Due" : raw;
  };
  const getBookingStatus = (patient) => getMatchingBooking(patient)?.status || "No Booking";
  const getAppointmentDate = (patient) => {
    const b = getMatchingBooking(patient);
    return b ? (b.appointmentDate || b.date || "-") : "-";
  };
  const getSlotTiming = (patient) => {
    const b = getMatchingBooking(patient);
    return b && b.startTime && b.endTime ? `${b.startTime} - ${b.endTime}` : "-";
  };
  const getPatientActiveStatus = (patient) => {
    const b = getMatchingBooking(patient);
    return b ? (b.isActive !== undefined ? b.isActive : true) : true;
  };


  const buildBillHtml = async (bd, bk) => {
    // ✅ 1. Logo Base64
    let logoBase64 = "";
    try {
      logoBase64 = await new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = "Anonymous";
        img.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0);
          resolve(canvas.toDataURL("image/png"));
        };
        img.onerror = () => resolve("");
        img.src = logo;
      });
    } catch (err) { console.log("Logo load error:", err); }

    // ✅ 2. Stamp Base64
    let stampBase64 = "";
    try {
      stampBase64 = await new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = "Anonymous";
        img.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0);
          resolve(canvas.toDataURL("image/png"));
        };
        img.onerror = () => resolve("");
        img.src = companyStamp;
      });
    } catch (err) { console.log("Stamp load error:", err); }

    // ✅ 3. Rows Generation (har item ki alag row; baad me pages me baanti jayengi)
    const items = bd.items || [];

    // 🔧 PAGINATION SETTINGS: ek page (148mm) me kitni rows aayengi
    // ROWS_PER_FULL_PAGE  = aisa page jo last nahi hai (header + rows + prepared by/stamp + footer)
    // ROWS_PER_LAST_PAGE  = last page (rows + total + net payable + stamp + footer, isliye kam rows)
    const ROWS_PER_FULL_PAGE = 12;
    const ROWS_PER_LAST_PAGE = 8;

    const rowCellStyle = "padding:2px 6px; border-bottom: 1px solid #ccc; font-size:10.5px; font-weight: normal; line-height:1.25;";
    const rowHtmlList = items.map((item, i) => {
      const amount = Number(item.amount) || 0;
      const itemDiscount = 0;
      const rowTotal = amount - itemDiscount;
      return `
        <tr style="page-break-inside: avoid; break-inside: avoid;">
          <td style="${rowCellStyle} text-align:center;">${i + 1}</td>
          <td style="${rowCellStyle} text-align:left;">${item.name}</td>
          <td style="${rowCellStyle} text-align:center;">₹ ${amount.toFixed(2)}</td>
          <td style="${rowCellStyle} text-align:center;">₹ ${itemDiscount.toFixed(2)}</td>
          <td style="${rowCellStyle} text-align:left; padding-left: 40px;">₹ ${rowTotal.toFixed(2)}</td>
        </tr>`;
    });

    // Rows ko pages me todo
    const pageChunks = [];
    {
      let idx = 0;
      let remaining = rowHtmlList.length;
      while (remaining > ROWS_PER_LAST_PAGE) {
        // last page pe kam se kam 1 row zaroor rahe
        const take = Math.min(ROWS_PER_FULL_PAGE, remaining - 1);
        pageChunks.push(rowHtmlList.slice(idx, idx + take));
        idx += take;
        remaining -= take;
      }
      pageChunks.push(rowHtmlList.slice(idx)); // last page
    }
    const totalPages = pageChunks.length;

    // Total Calculations
    let calculatedGrossTotal = 0;
    items.forEach((item) => {
      calculatedGrossTotal += Number(item.amount) || 0;
    });

    const overallDiscount = Number(bd.discount) || 0;
    const finalNetAmount = calculatedGrossTotal - overallDiscount;

    let actualPaymentType = "N/A";
    const svcList = Array.isArray(bk?.services) && bk.services.length > 0 ? bk.services : (Array.isArray(bk?.serviceItems) ? bk.serviceItems : []);
    const paidSvc = svcList.find(s => (s.paymentMode || "").trim() !== "" && s.paymentMode !== "N/A");
    if (paidSvc) actualPaymentType = paidSvc.paymentMode;
    if (actualPaymentType === "N/A" && bk?.paymentType) {
      actualPaymentType = bk.paymentType.charAt(0).toUpperCase() + bk.paymentType.slice(1);
    }

    // ✅ INVOICE FORMAT: TH202601 — same booking ke liye same number (regenerate pe change nahi hoga)
    let currentYear = new Date().getFullYear();
    if (bk?.appointmentDate) {
      const d = new Date(bk.appointmentDate);
      if (!isNaN(d.getTime())) currentYear = d.getFullYear();
    }

    const bookingKey =
      bk?.id ||
      bk?.bookingId ||
      bk?.appointmentId ||
      `${bk?.patientName || ""}_${bk?.appointmentDate || ""}_${bk?.patientPhone || ""}`;

    const bookingInvoiceKey = `invoiceNo_${bookingKey}`;
    const invKey = `invoiceCounter_${currentYear}`;

    let finalInvoiceNo = localStorage.getItem(bookingInvoiceKey);

    if (!finalInvoiceNo) {
      let currentCount = parseInt(localStorage.getItem(invKey) || "0", 10) + 1;
      const seqStr = String(currentCount).padStart(2, "0");
      finalInvoiceNo = `TH${currentYear}${seqStr}`;
      localStorage.setItem(bookingInvoiceKey, finalInvoiceNo);
      localStorage.setItem(invKey, String(currentCount));
    }

    const appointmentDateStr = formatDateToDDMMYYYY(bk?.appointmentDate || bk?.date);
    const billedBy = localStorage.getItem('employeeName') || 'Admin';
    const dueAmount = Number(bd.balanceAmount) || 0;

    // ✅ Default patient address (khali ho to ye dikhega, N/A nahi)
    const DEFAULT_PATIENT_ADDRESS = "Sri Sai Nagar, Madhapur, Hyderabad, Telangana 500081";
    const patientAddressText = (bk?.patientAddress || "").trim() || DEFAULT_PATIENT_ADDRESS;

    // ✅ Ek page ka HTML (header, bill-to, rows, footer, watermark har page pe same; totals + stamp sirf last page pe)
    const buildPage = (pageRows, pageNo) => {
      const isLast = pageNo === totalPages;
      return `
        <div class="a4-paper">
          <img src="${logoBase64 || logo}" alt="Watermark" class="watermark-img" />

          <div class="content-wrapper">
            <!-- HEADER -->
            <div class="header">
              <div class="logo-section">
                <img src="${logoBase64 || logo}" alt="Logo"/>
              </div>
              <div class="title-section">
                <h1>BILL / INVOICE</h1>
              </div>
                         <div class="invoice-info">
                <div class="inv-no">Invoice No: ${finalInvoiceNo}</div>
                <div>Date: ${appointmentDateStr}</div>
                <div class="gst-no">GST: 36AAJCT3528Q1ZN</div>
              </div>
            </div>

            <!-- BILL TO SECTION -->
            <div class="bill-to-section">
              <div class="bill-to-title">Bill To</div>
              <div class="bill-to-grid">

                <div class="bill-col-left">
                  <div class="bill-field">Name: <span class="val-bold">${bk?.patientTitle || ""} ${bk?.patientName || "N/A"}</span></div>
                  <div class="bill-field">Address: <span class="address-val">${patientAddressText}</span></div>
                </div>

                <div class="bill-col-right">
                  <div class="bill-field">Age/Gen: <span class="val-bold">${bk?.patientAge ? bk.patientAge + " years" : "N/A"}/${bk?.patientGender || "N/A"}</span></div>
                  <div class="bill-field">Phone: <span>${bk?.patientPhone || "N/A"}</span></div>
                  <div class="bill-field">Doctor: <span>${bd.doctorName || "N/A"}</span></div>
                </div>

              </div>
            </div>

            <!-- TABLE -->
            <table>
              <thead>
                <tr>
                  <th style="width: 8%;">S.No</th>
                  <th style="width: 40%; text-align: left;">Test/Services</th>
                  <th style="width: 18%;">Amount</th>
                  <th style="width: 15%;">Disc</th>
                  <th style="width: 19%; text-align: left; padding-left: 45px;">Total</th>
                </tr>
              </thead>
              <tbody>
                ${pageRows.join("")}
                ${isLast ? `
                <!-- TOTAL ROW -->
                              <tr class="calc-row">
                  <td colspan="2" style="text-align: right; color: #555;">Total:</td>
                  <!-- 👇 yahan se font-weight hata diya (normal kar diya) -->
                  <td style="font-weight: normal;">₹ ${calculatedGrossTotal.toFixed(2)}</td>
                  <!-- 👇 disc wala bold hi rehne diya -->
                  <td style="font-weight: bold;">₹ ${overallDiscount.toFixed(2)}</td>
                  <!-- 👇 final amount wala bold kar diya -->
                  <td style="text-align: left; padding-left: 40px; font-weight: bold;">₹ ${finalNetAmount.toFixed(2)}</td>
                </tr>

                <!-- NET PAYABLE -->
                <tr>
                  <td colspan="5" style="padding-top: 4px; border-bottom: none;">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; width: 100%;">

                      <!-- Left Side -->
                      <div style="width: 50%; text-align: left;">
                        <div class="amount-words-box">
                          Amount in Words: <span style="font-weight: normal;">${numberToWords(finalNetAmount)}</span>
                        </div>
                        <div style="font-size: 10px; font-weight: bold; color: #333;">
                          Payment Type: <span style="font-weight: normal;">${actualPaymentType}</span>
                        </div>
                      </div>

                                        <!-- Right Side -->
                      <div style="width: 50%; display: flex; flex-direction: column; align-items: flex-end; padding-right: 3%;">
                        <div class="net-payable-text" style="font-weight: 900; font-size: 13px;">Net Payable: ₹ ${finalNetAmount.toFixed(2)}</div>
                        <div class="due-box" style="padding-right: 12%; font-weight: 900;">Balance / Due: ₹ ${dueAmount.toFixed(2)}</div>
                      </div>

                    </div>
                  </td>
                </tr>

                ` : `
                <tr><td colspan="5" style="text-align:right; font-size:9px; font-style:italic; color:#555; padding:3px 6px; border:none;">Continued on next page...</td></tr>
                `}
              </tbody>
            </table>

            <!-- BOTTOM SECTION (ab har page pe) -->
            <div class="bottom-section">
              <div class="bottom-left-prep">
                <div style="display: flex; gap: 20px;">
                  <div>Prepared by: <span style="font-weight: normal;">${billedBy}</span></div>
                  <div>Amount Rcvd by: <span style="font-weight: normal;">${billedBy}</span></div>
                </div>
              </div>

              <!-- Stamp Section -->
              <div class="stamp-section">
                ${stampBase64 ? `<img src="${stampBase64}" alt="Stamp"/>` : ''}
                <div class="sign-line">Authorised Signatory</div>
                <div class="company-name">Timely HealthTech Pvt. LTD</div>
              </div>
            </div>




            <!-- FOOTER -->
            <div class="footer">
              <div class="address-line">
                <b>Address:</b> <span style="font-weight: normal;">${CLINIC_INFO.address}</span>
              </div>

              <!-- ✅ Need Help Row -->
              <div class="need-help-row">
                <span class="label-title">Need help?</span>
                <span>Call: <span class="data-val">${CLINIC_INFO.contact}</span></span>
                <span>Email: <span class="data-val">support@timelyhealth.in</span></span>
                <span>Web: <span class="data-val">www.timelyhealth.in</span></span>
              </div>
            </div>


          </div>
          ${totalPages > 1 ? `<div style="position:absolute; right:5mm; bottom:2mm; z-index:2; font-size:9px; font-weight:normal; color:#333;">Page ${pageNo} of ${totalPages}</div>` : ""}
        </div>`;
    };

    const pagesHtml = pageChunks.map((rows, i) => buildPage(rows, i + 1)).join("");

    // ✅ 4. FINAL HTML STRUCTURE (A4 Page, Content 148mm, No Extra Gaps)
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8"/>
        <title>Invoice_${bk?.patientName || "Patient"}_${finalInvoiceNo}</title>
        <style>
          @page { size: A4; margin: 0; } /* 🔧 Paper size A4 (210x297mm) — content same, sirf paper bada */
          * { margin: 0; padding: 0; box-sizing: border-box; font-family: Arial, sans-serif; }
          /* 🔧 CHANGE 1: html/body ko exact page size (210x148mm) pe lock kiya, bg white, extra space/scroll nahi */
          html, body { background: #fff; margin: 0; padding: 0; width: 210mm; display: block; }

.a4-paper {
  width: 210mm; height: 147.6mm; background: #fff; color: #000;
  position: relative; overflow: hidden; 
  box-shadow: none; /* Preview me shadow hatadi */
  display: flex; flex-direction: column;
  margin: 0; /* Left, right, top margin 0 */
  /* 🔧 NEW: har page alag PDF page par jaye */
  page-break-after: always; break-after: page;
}
.a4-paper:last-child { page-break-after: auto; break-after: auto; }

          .content-wrapper {
            position: relative; z-index: 1; display: flex; flex-direction: column;
            /* 🔧 CHANGE 2: padding 5mm se kam kiya (top, right, bottom, left) */
            height: 147.6mm; padding: 5mm 5mm 2mm 5mm;
          }

          /* ✅ Watermark: Ab sirf content area ke center me dikhega */
          .watermark-img {
            /* 🔧 CHANGE 3: fixed -> absolute (print me shift/extra space nahi aayega) */
            position: absolute;
            top: 50%; /* page ka center */
            left: 50%; 
            transform: translate(-50%, -50%);
            width: 80mm; 
            opacity: 0.08; 
            z-index: 0; 
            pointer-events: none;
          }

          .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid #ccc; padding-bottom: 2px; margin-bottom: 4px; position: relative; }
          .logo-section { width: 160px; margin-top: 5px; }
          .logo-section img { max-width: 100%; max-height: 55px; object-fit: contain; }

          .title-section { position: absolute; left: 50%; transform: translateX(-50%); top: 0; }
                    .title-section h1 { 
            font-size: 16px; 
            font-weight: bold; 
            text-transform: uppercase; 
            background-color: #1e3a8a; 
            color: #fff; 
            display: inline-block; 
            padding: 6px 25px; /* Padding thodi badhayi taaki capsule acha lage */
            border-radius: 25px; /* 👈 Ye line add karo capsule ke liye */
            letter-spacing: 1px; 
          }

          /* ✅ Invoice Info: Thoda left shift kiya, Invoice No & GST ka size badhaya */
                    .invoice-info { 
            text-align: left; 
            font-size: 10px; 
            line-height: 1.4; 
            font-weight: bold; 
            margin-top: 0; 
            margin-right: 40px; /* 👈 Bas ye ek line add karni hai, value 30px ya 50px apne hisaab se rakhna */
          }
          .invoice-info div { margin-bottom: 2px; }
          .invoice-info .inv-no { font-size: 11.5px; } /* Invoice No size badhaya */
          .invoice-info .gst-no { font-size: 11.5px; } /* GST size badhaya */

          .bill-to-section { margin: 2px 0 4px 0; }
          .bill-to-title { font-size: 10px; font-weight: bold; color: #1e3a8a; text-transform: uppercase; border-bottom: 1px solid #eee; padding-bottom: 1px; margin-bottom: 3px; letter-spacing: 0.5px; }

          .bill-to-grid { display: flex; justify-content: space-between; }
          .bill-col-left { width: 60%; padding-left: 19px; /* 🔧 Name/Address ka left edge S.No ke barabar */ display: flex; flex-direction: column; gap: 2px; font-size: 10px; font-weight: bold; }
          .bill-col-right { width: 35%; padding-left: 55px; /* 🔧 Age/Gen, Phone, Doctor ka left edge Disc ke barabar */ display: flex; flex-direction: column; gap: 2px; font-size: 10px; font-weight: bold; align-items: flex-start; }
          
          .bill-field { display: flex; gap: 4px; align-items: baseline; }
          .bill-field span { font-weight: normal; font-size: 12px; }
          
          .bill-field .val-bold { font-weight: bold; font-size: 12px; }
          
          .address-val { display: inline-block; max-width: 220px; word-break: break-word; white-space: normal; line-height: 1.2; }

          table { width: 100%; border-collapse: collapse; }
          th { border-bottom: 1px solid #333; border-top: 1px solid #333; padding: 4px; font-size: 10px; font-weight: bold; text-align: center; }
          td { font-size: 10px; padding: 4px; text-align: center; }

          /* ✅ Total Size Increased & Bold */
          .calc-row td { padding: 5px 4px; font-size: 12px; font-weight: 900; border-bottom: 1px solid #ccc; border-top: 1px solid #ccc; background: rgba(249, 249, 249, 0.9); text-align: center; }

          /* ✅ Net Payable: Green Capsule Button */
          .net-payable-text { 
            text-align: center; 
            font-weight: bold; 
            font-size: 12px; 
            color: #ffffff; 
            background-color: #15803d; 
            padding: 4px 15px; 
            border-radius: 20px; 
            margin-top: 2px; 
            display: inline-block; 
            min-width: 180px;
            box-shadow: none; /* shadow hata diya */
          }
          
          .due-box { 
            font-size: 11px; 
            font-weight: bold; 
            text-align: right; 
            margin-top: 3px; 
            color: #d32f2f; 
          }
          /* ✅ Amount in Words: Bada amount aane par automatic next line me break hoga */
          .amount-words-box { 
            font-size: 10px; 
            font-weight: bold; 
            color: #333; 
            margin-bottom: 2px; 
            max-width: 250px; 
            white-space: normal; 
            word-wrap: break-word; 
            line-height: 1.3;
          }

          .bottom-section { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 4px; }
          
          /* ✅ Prepared by Size Increased */
          .bottom-left-prep { display: flex; flex-direction: column; gap: 2px; font-size: 12px; font-weight: bold; padding-bottom: 2px; }

                    /* ✅ Stamp Section Left Shifted */
          .stamp-section { 
            text-align: center; 
            display: flex; 
            flex-direction: column; 
            align-items: center; 
            margin-bottom: 0; 
            position: relative; 
            margin-right: 40px; /* 👈 Right margin badha kar left shift kiya */
          }
          .stamp-section img { width: 120px; opacity: 1; margin-bottom: -22px; }
          .stamp-section .sign-line { font-size: 9px; font-weight: bold; width: 150px; margin: 0 auto; margin-top: -2px; }
          .stamp-section .company-name { font-size: 8px; font-weight: bold; margin-top: 0px; color: #1e3a8a; }

          .footer { border-top: 1px solid #ccc; margin-top: 6px; /* 🔧 footer ab Prepared by ke just neeche, gap nahi */ padding-top: 4px; font-size: 10px; }
          
          /* ✅ Footer Address Size Increased */
          .footer .address-line { font-size: 11px; line-height: 1.2; margin-bottom: 4px; white-space: normal; width: 100%; display: block; }

           .need-help-row {
            display: flex;
            justify-content: space-between; /* Isse sab barabar batega */
            align-items: center;
            font-size: 14.5px;
            color: #1e3a8a;
            padding-top: 8px; 
            padding-left: 5px;
            padding-right: 80px; /* 👈 Right side me thoda gap badhaya taaki Email/Web left aaye */
          }
          .need-help-row span { white-space: nowrap; }
          
          .need-help-row .label-title { font-weight: bold; font-size: 14.5px; }
          .need-help-row .data-val { font-weight: bold; font-size: 15px; } 


          @media print {
            body { background: #fff; padding: 0; display: block; }
            .a4-paper { box-shadow: none; width: 210mm; height: 147.6mm; margin: 0; }
            .watermark-img { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          }
        </style>
      </head>
      <body>
        ${pagesHtml}
      </body>
      </html>
    `;
  };
  const saveInvoiceToBackend = async (bookingId, billHtml) => {
    if (!bookingId || !billHtml) return null;
    try {
      const res = await api.post(`/appointment-slots/save-invoice`, { bookingId, html: billHtml });
      if (res?.data?.success) {
        setBookings((prev) =>
          prev.map((b) =>
            b._id === bookingId
              ? { ...b, invoiceUrl: res.data.invoiceUrl, invoiceGeneratedAt: new Date().toISOString() }
              : b
          )
        );
        return res.data.invoiceUrl;
      }
      showToast(res.data?.message || "Failed to save invoice", "error");
      return null;
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to save invoice", "error");
      return null;
    }
  };

  const handleSendInvoice = async (booking) => {
    if (!booking || !booking._id) { showToast("Booking data missing", "error"); return; }
    if (!booking.invoiceUrl || booking.invoiceUrl.trim() === "") {
      showToast("Invoice not generated yet. Please generate invoice first.", "error"); return;
    }
    setInvoiceSending(booking._id);
    try {
      const res = await api.post(`/appointment-slots/send-invoice`, { bookingId: booking._id });
      if (res?.data?.success) {
        showToast(`✅ Invoice sent to ${booking.patientName || "patient"} on WhatsApp!`, "success");
      } else { showToast(res.data?.message || "Failed to send invoice", "error"); }
    } catch (err) {
      console.error("Send invoice error:", err);
      showToast(err.response?.data?.message || err.message || "Failed to send invoice", "error");
    } finally { setInvoiceSending(null); }
  };

  const openBillingModal = async (booking) => {
    if (!booking) return;
    if (booking.invoiceUrl && booking.invoiceUrl.trim() !== "") {
      const base = API_BASE_INVURL.replace(/\/$/, "");
      const fullUrl = booking.invoiceUrl.startsWith("http")
        ? booking.invoiceUrl
        : `${base}${booking.invoiceUrl.startsWith("/") ? "" : "/"}${booking.invoiceUrl}`;
      setInvoiceModalUrl(fullUrl);
      setInvoiceModalBooking(booking);
      setShowInvoiceModal(true);
      return;
    }

    setInvoiceLoading(booking._id);

    // ✅ Yahan hum direct booking ke actual items utha rahe hain, purane fallback hata diye hain
    const items = [];

    // 1. Lab Items Check
    if (Array.isArray(booking.labItems) && booking.labItems.length > 0) {
      booking.labItems.forEach((item, idx) => {
        // "Lab Test 1" ko "Lab Test" banane ke liye
        const cleanName = (item.name || "").replace(/\s*\d+$/, "").trim() || "Lab Test";
        items.push({
          no: items.length + 1,
          name: cleanName,
          amount: Number(item.price) || 0,
          category: "lab",
          isReviewService: false,
        });
      });
    }

    // 3. Clinic Services Check
    const rawClinicItems = getBookingServices(booking).filter(s => {
      const cat = classifyService(s);
      return cat === "clinic" || s.isReviewService;
    });

    rawClinicItems.forEach((s, idx) => {
      items.push({
        no: items.length + 1,
        name: s.name,
        amount: Number(s.price) || 0,
        category: "clinic",
        isReviewService: s.isReviewService || false,
      });
    });

    // Agar upar se kuch bhi na mile, tabhi Consultation Fee ka fallback use karein
    if (items.length === 0) {
      const fallback = Number(booking.finalPayable) || Number(booking.finalPayableAmount) || Number(booking.grandTotal) || Number(booking.totalAmount) || 0;
      if (fallback > 0) {
        items.push({
          no: 1, name: "Consultation Fee",
          category: "clinic", amount: fallback,
          isReviewService: false,
        });
      }
    }

    const finalBreakdown = { clinic: 0, lab: 0, pharmacy: 0 };
    items.forEach((it) => {
      const cat = it.category || "clinic";
      const amt = Number(it.amount) || 0;
      if (finalBreakdown[cat] !== undefined) {
        finalBreakdown[cat] += amt;
      } else {
        finalBreakdown.clinic += amt;
      }
    });

    const grossAmount = items.reduce((sum, s) => sum + (Number(s.amount) || 0), 0);
    const commissionPercent = parseFloat(booking.referralCommission) || 0;
    const commissionAmount = (grossAmount * commissionPercent) / 100;
    const discountAmount = Number(booking.discount) || 0;
    const netAmount = Math.max(0, grossAmount - commissionAmount - discountAmount);

    const catStatuses = getCategoryStatuses(booking);
    let paidAmount = 0;
    ["clinic", "lab", "pharmacy"].forEach((cat) => {
      const catAmount = Number(finalBreakdown[cat]) || 0;
      if (catAmount <= 0) return;
      if (catStatuses[cat] === "Paid") {
        paidAmount += catAmount;
      } else if (catStatuses[cat] === "Partial") {
        paidAmount += Math.min(catAmount, Number(booking.categoryPayment?.[cat]?.paidAmount) || 0);
      }
    });
    paidAmount = Math.min(netAmount, paidAmount);
    {
      const billCats = ["clinic", "lab", "pharmacy"].filter((c) => (Number(finalBreakdown[c]) || 0) > 0);
      if (billCats.length > 0 && billCats.every((c) => catStatuses[c] === "Paid")) {
        paidAmount = netAmount;
      }
    }

    const balanceAmount = Math.max(0, netAmount - paidAmount);
    const isPaid = paidAmount >= netAmount && netAmount > 0;
    const isPartial = paidAmount > 0 && paidAmount < netAmount;
    const finalPaymentStatus = isPaid ? "Paid" : isPartial ? "Partial" : "Due";

    const now = new Date();
    const dateStamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
    const shortId = String(booking._id || "").slice(-6).toUpperCase() || "000000";
    const invoiceNo = `${dateStamp}-${shortId}`;
    const dateTimeLabel = `${now.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })} ${now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`;

    const newBillingData = {
      invoiceNo, invoiceDate: dateTimeLabel,
      receiptNo: `R-${shortId.slice(-4)}`, receiptDate: dateTimeLabel,
      paymentMode: booking.paymentType ? booking.paymentType.charAt(0).toUpperCase() + booking.paymentType.slice(1) : "Cash",
      receivedBy: "Front Desk",
      branch: booking.doctorSpecialization || "Main Branch",
      doctorName: booking.doctorName || "N/A",
      items,
      breakdown: {
        clinic: Math.round(finalBreakdown.clinic || 0),
        lab: Math.round(finalBreakdown.lab || 0),
        pharmacy: Math.round(finalBreakdown.pharmacy || 0),
      },
      grossAmount, discount: discountAmount, netAmount, paidAmount, balanceAmount,
      paymentStatus: finalPaymentStatus,
      amountInWords: numberToWords(netAmount),
    };

    const html = await buildBillHtml(newBillingData, booking);
    const savedUrl = await saveInvoiceToBackend(booking._id, html);
    setInvoiceLoading(null);

    if (savedUrl) {
      const base = API_BASE_INVURL.replace(/\/$/, "");
      const fullUrl = savedUrl.startsWith("http") ? savedUrl : `${base}${savedUrl.startsWith("/") ? "" : "/"}${savedUrl}`;
      setInvoiceModalUrl(fullUrl);
      setInvoiceModalBooking(booking);
      setShowInvoiceModal(true);
      showToast(`✅ Invoice generated!`, "success");
    } else { showToast("Invoice generation failed", "error"); }
  };


  const handleFromDateChange = (e) => {
    setFromDate(e.target.value);
    if (e.target.value) { setSelectedMonth(""); setTimeFilter("All"); }
  };
  const handleToDateChange = (e) => {
    setToDate(e.target.value);
    if (e.target.value) { setSelectedMonth(""); setTimeFilter("All"); }
  };
  const handleApptFromChange = (e) => {
    setApptFromDate(e.target.value);
    if (e.target.value) { setSelectedMonth(""); setTimeFilter("All"); }
  };
  const handleApptToChange = (e) => {
    setApptToDate(e.target.value);
    if (e.target.value) { setSelectedMonth(""); setTimeFilter("All"); }
  };



  // ✅ NEW — add this
  const handleMonthChange = (e) => {
    const value = e.target.value;
    setSelectedMonth(value);
    if (value) {
      setFromDate("");
      setToDate("");
      setApptFromDate("");
      setApptToDate("");
      setTimeFilter("All");
    }
  };



  const handleTimeFilterChange = (value) => {
    setShowRegDatePopup(false);
    setShowApptDatePopup(false);
    setTimeFilter(value);
    setApptFromDate("");
    setApptToDate("");
    setSelectedMonth("");
    setFromDate("");
    setToDate("");
    setCurrentPage(1);
  };

  // ✅ Doctor / Referred By / Booked By select karte hi date filter "All" ho jaye,
  // taaki us doctor ki bookings kisi bhi date ki ho — dikhein (Today pe khaali na aaye)
  const handleDropdownFilterChange = (setter, value) => {
    setter(value);
    if (value !== "All") handleTimeFilterChange("All");
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchQuery(""); setStatusFilter("All"); setFeeTypeFilter("All"); setDoctorFilter("All");
    setBookingTypeFilter("All");
    setFromDate(""); setToDate(""); setSelectedMonth("");
    setApptFromDate(""); setApptToDate("");
    setTimeFilter("today");
    setRevenueCategoryFilter("All"); setPaymentTypeFilter("All");
    setReferredByFilter("All");
    setAddedByFilter("All");
    setActiveCardFilter("all"); setCurrentPage(1);
    setActiveFilter("all");
    setShowRegDatePopup(false); setShowApptDatePopup(false);
    if (window.innerWidth < 1024) setShowMobileFilters(false);
  };

  const handleCardClick = (type) => {
    setActiveCardFilter(type); setCurrentPage(1);
    if (type === "all") { setStatusFilter("All"); setActiveFilter("all"); }
    else if (type === "active") { setActiveFilter("active"); setStatusFilter("All"); }
    else if (type === "inactive") { setActiveFilter("inactive"); handleRoleBasedNavigate("/inactive-patients"); }
    else { setStatusFilter(type); setActiveFilter("all"); }
  };

  const getOptionSourceBookings = () => [...filterOptionsSource, ...bookings];

  const getUniqueDoctors = () => {
    const map = new Map();
    getOptionSourceBookings().forEach((b) => { if (b.doctorName) map.set(b.doctorName, { name: b.doctorName, specialization: b.doctorSpecialization || "" }); });
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  };

  const getUniqueReferrers = () => {
    const customers = new Set();
    const doctors = new Set();
    getOptionSourceBookings().forEach((b) => {
      if (b.referredByCustomer) customers.add(b.referredByCustomer);
      if (b.referredByDoctor) doctors.add(b.referredByDoctor);
    });
    return {
      customers: Array.from(customers).sort(),
      doctors: Array.from(doctors).sort(),
    };
  };


  const getUniqueAddedBy = () => {
    const map = new Map();
    getOptionSourceBookings().forEach((b) => {
      if (b.addedBy && b.addedBy.name) {
        const key = b.addedBy.empId
          ? `${b.addedBy.name}::${b.addedBy.empId}`
          : b.addedBy.name;
        if (!map.has(key)) {
          map.set(key, {
            name: b.addedBy.name,
            empId: b.addedBy.empId || "",
          });
        }
      }
    });
    return Array.from(map.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  };

  const handleCopyPhone = (phone) => {
    if (!phone) return;
    navigator.clipboard.writeText(phone)
      .then(() => {
        showToast("📋 Mobile number copied!", "success");
      })
      .catch((err) => {
        console.error("Failed to copy:", err);
        showToast("Failed to copy number", "error");
      });
  };

  const filteredPatients = useMemo(() => {
    // ✅ Server pagination: search / active / booked-by / referred-by sab server pe lag chuka hai
    if (!isDoctorUser) return patients;
    return patients.filter((p) => {
      const isActive = getPatientActiveStatus(p);
      if (activeFilter === "active" && !isActive) return false;
      if (activeFilter === "inactive" && isActive) return false;

      // 👇 SEARCH FILTER (Name, Phone, PID) 👇
      if (searchQuery.trim()) {
        const query = searchQuery.trim().toLowerCase();
        const nameMatch = (p.name || "").toLowerCase().includes(query);
        const phoneMatch = (p.phone || "").includes(query);
        const pidMatch = (p.customPID || "").toLowerCase().includes(query);

        // Agar teeno mein se kuch match nahi hua, toh row hata do
        if (!nameMatch && !phoneMatch && !pidMatch) return false;
      }
      // 👆 SEARCH FILTER KHATAM 👆

      if (feeTypeFilter !== "All") {
        const b = getMatchingBooking(p);
        if (referredByFilter.startsWith("customer::")) {
          const name = referredByFilter.replace("customer::", "");
          if ((b?.referredByCustomer || "") !== name) return false;
        } else if (referredByFilter.startsWith("doctor::")) {
          const name = referredByFilter.replace("doctor::", "");
          if ((b?.referredByDoctor || "") !== name) return false;
        }
      }

      if (addedByFilter !== "All") {
        const b = getMatchingBooking(p);
        const addedByName = b?.addedBy?.name || "";
        const addedByEmpId = b?.addedBy?.empId || "";
        const itemKey = addedByEmpId
          ? `${addedByName}::${addedByEmpId}`
          : addedByName;
        if (itemKey !== addedByFilter) return false;
      }

      return true;
    });
  }, [patients, activeFilter, feeTypeFilter, referredByFilter, addedByFilter, bookings, searchQuery, isDoctorUser]);

  useEffect(() => { setCurrentPage(1); }, [
    searchQuery, statusFilter, feeTypeFilter, doctorFilter, bookingTypeFilter,
    fromDate, toDate, selectedMonth, apptFromDate, apptToDate, activeFilter,
    revenueCategoryFilter, paymentTypeFilter, timeFilter, referredByFilter,
    addedByFilter
  ]);

  const stats = useMemo(() => {
    // 🩺 Doctor login: cards sirf us doctor ki (clinic) bookings se calculate honge
    if (isDoctorUser) {
      let paid = 0, partial = 0, due = 0, active = 0, inactive = 0, rev = 0;
      bookings.forEach((b) => {
        const st = getCategoryStatuses(b).clinic;
        if (st === "Paid") paid++; else if (st === "Partial") partial++; else due++;
        if (b.isActive !== false) active++; else inactive++;
        rev += getClinicOnlyPaidInfo(b).paid;
      });
      return { total: bookings.length, active, inactive, paid, partial, due, pending: 0, totalRevenue: rev, split: null };
    }
    if (backendStats) {
      return {
        total: backendStats.totalPatients || 0,
        active: backendStats.active || 0,
        inactive: backendStats.inactive || 0,
        paid: backendStats.paid || 0,
        partial: backendStats.partial || 0,
        due: backendStats.due || 0,
        pending: 0,
        totalRevenue: backendStats.totalRevenue || 0,
        split: backendStats.categorySplit || null, // ✅ NEW: clinic/lab/pharmacy wise counts
      };
    }
    return { total: 0, active: 0, inactive: 0, paid: 0, partial: 0, due: 0, pending: 0, totalRevenue: 0, split: null };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backendStats, bookings, isDoctorUser]);

  // ✅ NEW: stat cards ke neeche "Clinic / Lab / Pharmacy" kitne (kis source se aaye)
  const renderSplit = (key) => {
    const sp = stats.split?.[key];
    if (!sp) return null;
    return (
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0 text-[10px] font-bold leading-tight mt-0.5 op-bold">
        <span className="text-blue-700 whitespace-nowrap">Clinic: {sp.clinic || 0}</span>
        {!isDoctorUser && <span className="text-purple-700 whitespace-nowrap">Lab: {sp.lab || 0}</span>}
        {!isDoctorUser && <span className="text-green-700 whitespace-nowrap">Pharmacy: {sp.pharmacy || 0}</span>}
      </div>
    );
  };

  const categoryRevenue = useMemo(() => {
    const empty = () => ({ total: 0, cash: 0, online: 0, card: 0, Credit: 0, due: 0, footFall: 0 });
    const result = { clinic: empty(), lab: empty(), pharmacy: empty() };

    // ✅ Normal login: poore filtered set ka category revenue server se aata hai (same calculation)
    if (!isDoctorUser) {
      return categoryRevenueServer || { ...result, grandTotal: 0, grandFootFall: 0 };
    }

    bookings.forEach((booking) => {
      const bd = getAmountBreakdown(booking);

      if (bd.clinic > 0) {
        result.clinic.total += bd.clinic;
        result.clinic.footFall += 1;

        const catStatuses = getCategoryStatuses(booking);
        const clinicStatus = catStatuses.clinic;
        const fallbackMode = (booking.paymentType || "cash").toLowerCase();

        const rawSvcList = Array.isArray(booking.serviceItems) && booking.serviceItems.length > 0
          ? booking.serviceItems
          : (Array.isArray(booking.services) ? booking.services : []);
        const clinicItems = rawSvcList.filter((s) => classifyService(s) === "clinic");
        const hasPerItemMode = clinicItems.some(
          (s) => {
            const m = (s.paymentMode || "").toString().trim().toLowerCase();
            return m && m !== "n/a";
          }
        );
        if (clinicStatus === "Paid" || clinicStatus === "Partial") {
          let clinicPaidDistributed = 0;
          const clinicPaidTotal = clinicStatus === "Paid"
            ? bd.clinic
            : (Number(booking?.categoryPayment?.clinic?.paidAmount) || 0);
          if (hasPerItemMode && clinicItems.length > 0) {
            clinicItems.forEach((item) => {
              const isPaid = (item.paymentStatus || "").toLowerCase() === "paid";
              if (!isPaid && !item.payments?.length) return;
              const amt = isPaid ? svcNetPrice(item) : Math.min(Number(item.paidAmount) || 0, svcNetPrice(item));
              addItemRevenue(result.clinic, item, amt, fallbackMode);
              clinicPaidDistributed += amt;
            });
          }
          const remaining = Math.max(0, clinicPaidTotal - clinicPaidDistributed);
          if (remaining > 0) {
            addToRevenueBucket(result.clinic, fallbackMode, remaining);
          }
          const due = Math.max(0, bd.clinic - clinicPaidTotal);
          result.clinic.due += due;
        } else {
          result.clinic.due += bd.clinic;
        }
      }

      if (bd.lab > 0) {
        result.lab.total += bd.lab;
        result.lab.footFall += 1;

        const labItems = Array.isArray(booking.labItems) ? booking.labItems : [];
        let hasExplicitLabDue = false;

        if (labItems.length > 0) {
          labItems.forEach((item) => {
            const netAmt = itemNetOf(item);
            if (netAmt <= 0) return;
            const paidAmt = Number(item.paidAmount) || 0;
            const itemDue = Number(item.dueAmount) || 0;

            if (item.dueAmount !== undefined) {
              hasExplicitLabDue = true;
            }

            const fallbackLab = (booking.paymentType || "cash").toLowerCase();

            if (paidAmt > 0) {
              addItemRevenue(result.lab, item, paidAmt, fallbackLab);
            }

            if (itemDue > 0) {
              result.lab.due += itemDue;
            }
          });
        }

        if (!hasExplicitLabDue) {
          const catStatuses = getCategoryStatuses(booking);
          const labStatus = catStatuses.lab;
          const mode = (booking.paymentType || "cash").toLowerCase();

          if (labStatus === "Paid") {
            if (mode === "cash") result.lab.cash += bd.lab;
            else if (mode === "online") result.lab.online += bd.lab;
            else if (mode === "card") result.lab.card += bd.lab;
            else if (mode === "Credit") result.lab.Credit += bd.lab;
          } else if (labStatus === "Partial") {
            const paid = Number(booking?.categoryPayment?.lab?.paidAmount) || 0;
            const due = Math.max(0, bd.lab - paid);
            if (mode === "cash") result.lab.cash += paid;
            else if (mode === "online") result.lab.online += paid;
            else if (mode === "card") result.lab.card += paid;
            else if (mode === "Credit") result.lab.Credit += paid;
            result.lab.due += due;
          } else {
            result.lab.due += bd.lab;
          }
        }
      }

      if (bd.pharmacy > 0) {
        result.pharmacy.total += bd.pharmacy;
        result.pharmacy.footFall += 1;

        const medItems = Array.isArray(booking.medicineItems) ? booking.medicineItems : [];
        let hasExplicitPharmacyDue = false;

        if (medItems.length > 0) {
          medItems.forEach((item) => {
            const netAmt = itemNetOf(item);
            if (netAmt <= 0) return;
            const paidAmt = Number(item.paidAmount) || 0;
            const itemDue = Number(item.dueAmount) || 0;

            if (item.dueAmount !== undefined) {
              hasExplicitPharmacyDue = true;
            }

            const fallbackPh = (booking.paymentType || "cash").toLowerCase();

            if (paidAmt > 0) {
              addItemRevenue(result.pharmacy, item, paidAmt, fallbackPh);
            }

            if (itemDue > 0) {
              result.pharmacy.due += itemDue;
            }
          });
        }

        if (!hasExplicitPharmacyDue) {
          const catStatuses = getCategoryStatuses(booking);
          const phStatus = catStatuses.pharmacy;
          const mode = (booking.paymentType || "cash").toLowerCase();

          if (phStatus === "Paid") {
            if (mode === "cash") result.pharmacy.cash += bd.pharmacy;
            else if (mode === "online") result.pharmacy.online += bd.pharmacy;
            else if (mode === "card") result.pharmacy.card += bd.pharmacy;
            else if (mode === "Credit") result.pharmacy.Credit += bd.pharmacy;
          } else if (phStatus === "Partial") {
            const paid = Number(booking?.categoryPayment?.pharmacy?.paidAmount) || 0;
            const due = Math.max(0, bd.pharmacy - paid);
            if (mode === "cash") result.pharmacy.cash += paid;
            else if (mode === "online") result.pharmacy.online += paid;
            else if (mode === "card") result.pharmacy.card += paid;
            else if (mode === "Credit") result.pharmacy.Credit += paid;
            result.pharmacy.due += due;
          } else {
            result.pharmacy.due += bd.pharmacy;
          }
        }
      }
    });

    // ✅ Return se just pehle add karo
    result.clinic.card = 0;
    result.lab.card = 0;
    result.pharmacy.card = 0;

    return {
      clinic: result.clinic,
      lab: result.lab,
      pharmacy: result.pharmacy,
      grandTotal: result.clinic.total + result.lab.total + result.pharmacy.total,
      grandFootFall: result.clinic.footFall + result.lab.footFall + result.pharmacy.footFall,
    };
  }, [bookings, categoryRevenueServer, isDoctorUser]);

  // ✅ NEW: Total Collected cards ke liye Cash / Online / Due (doctor login = sirf clinic)
  const collectedSplit = useMemo(() => {
    const cats = isDoctorUser ? ["clinic"] : ["clinic", "lab", "pharmacy"];
    const sum = (k) => cats.reduce((t, c) => t + (Number(categoryRevenue?.[c]?.[k]) || 0), 0);
    return { cash: sum("cash"), online: sum("online"), due: sum("due") };
  }, [categoryRevenue, isDoctorUser]);

  // ✅ NEW: Total Collected me "Disc" — backend stats.totalDiscount (filtered bookings ka total discount, nahi ho to 0)
  const totalDiscountAmt = Number(backendStats?.totalDiscount) || 0;

  const formatTime = (dateStr) => !dateStr ? "" : new Date(dateStr).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });

  // ✅ Normal login: rows already ek page ki hain (server se) | Doctor login: pehle jaisa browser pagination
  const totalPages = isDoctorUser ? Math.ceil(filteredPatients.length / itemsPerPage) : serverTotalPages;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentPatients = isDoctorUser ? filteredPatients.slice(indexOfFirstItem, indexOfLastItem) : filteredPatients;
  const displayTotal = isDoctorUser ? filteredPatients.length : totalCount;

  const handleItemsPerPageChange = (e) => {
    const v = Number(e.target.value);
    setItemsPerPage(v);
    localStorage.setItem("opMgmt_itemsPerPage", String(v));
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

  const downloadCSV = async () => {
    // ✅ Table me sirf ek page hota hai, isliye export ke liye filters wali POORI list server se laate hain
    let exportBookings = bookings;
    let exportPatients = filteredPatients;
    if (!isDoctorUser) {
      try {
        showToast("Preparing export...", "info");
        const res = await api.get(`/appointment-slots/getonlinebookings?${buildBookingParams({ narrow: true, extra: { unpaged: "true" } }).toString()}`);
        exportBookings = (res.data?.bookings || res.data?.data || []).map(transformBooking);
        exportBookings.sort((a, b) => new Date(b.createdAt || b.bookedAt || 0) - new Date(a.createdAt || a.bookedAt || 0));
        exportPatients = exportBookings.map(bookingToPatient);
      } catch (err) {
        console.error("Export fetch failed:", err);
        showToast("Export failed. Please try again.", "error");
        return;
      }
    }
    if (!exportPatients.length) { alert("No patient records available to export!"); return; }

    const byId = new Map(exportBookings.map((b) => [b._id, b]));
    const sameAs = (p) => (b) =>
      b.patientPhone === p.phone ||
      (b.patientName && p.name && b.patientName.toLowerCase() === p.name.toLowerCase());
    const matchFor = (p) =>
      (p.bookingId && byId.get(p.bookingId)) || (p._id && byId.get(p._id)) || exportBookings.find(sameAs(p));
    const servicesFor = (p) => {
      const all = [];
      exportBookings.filter(sameAs(p)).forEach((b) => getBookingServices(b).forEach((s) => all.push({ name: s.name })));
      return all;
    };

    const headers = ["#", "Patient Name", "Phone", "Address", "City", "Pincode", "Doctor", "Booking Type", "Appointment Date & Time", "Booking Status", "Active Status", "Services", "Clinic Amount", "Lab Amount", "Pharmacy Amount", "Medicine Total", "Discount", "Offer Applied", "Offer Amount", "Total Fee", "Paid Amount", "Balance Amount", "Payment Status", "Payment Mode", "Reason", "Referred By Customer", "Referred By Doctor", "Booked By", "Booked By Emp ID", "Created At", "Registered"];
    const csvRows = [headers.join(","), ...exportPatients.map((p, idx) => {
      const booking = matchFor(p);
      const paidInfo = getBookingPaidInfo(booking);
      const breakdown = getAmountBreakdown(booking);
      const services = servicesFor(p);
      const slotTiming = booking && booking.startTime && booking.endTime ? `${booking.startTime} - ${booking.endTime}` : "-";
      const isActive = booking ? (booking.isActive !== undefined ? booking.isActive : true) : true;
      const bookingType = getBookingType(booking).label;
      const offerName = booking?.offerApplied?.offerName || "";
      const offerAmount = booking?.offerApplied?.offerAmount || 0;
      const totalFee = paidInfo.final;
      const regDate = p.createdAt ? formatDateToDDMMYYYY(p.createdAt) : "-";
      const regTime = p.createdAt ? formatTime(p.createdAt) : "-";
      const apptDate = booking ? (booking.appointmentDate || booking.date || "-") : "-";
      const bookingStatus = booking?.status || "No Booking";
      const createdDate = booking ? (booking.bookedAt || booking.createdAt || "-") : "-";
      const rawPayStatus = booking?.paymentStatus || p.paymentStatus || "Due";
      const payStatus = rawPayStatus === "Pending" ? "Due" : rawPayStatus;
      return [
        idx + 1,
        `"${(p.title || "")} ${(p.name || "").replace(/"/g, '""')}"`,
        `"${p.phone || ""}"`,
        `"${(p.address || "").replace(/"/g, '""')}"`,
        `"${(p.city || "").replace(/"/g, '""')}"`,
        `"${p.pincode || ""}"`,
        `"${booking?.doctorName || "N/A"}"`,
        `"${bookingType}"`,
        `"${formatDateToDDMMYYYY(apptDate)} ${slotTiming !== "-" ? slotTiming : ""}"`,
        `"${bookingStatus}"`,
        `"${isActive ? "Active" : "Inactive"}"`,
        `"${services.map((s) => s.name).join("; ")}"`,
        breakdown.clinic, breakdown.lab, breakdown.pharmacy,
        booking?.medicineTotal || 0,
        booking?.discount || 0,
        `"${offerName}"`, offerAmount,
        totalFee, paidInfo.paid, paidInfo.balance,
        `"${payStatus}"`,
        `"${p.paymentType || "cash"}"`,
        `"${(p.reason || "").replace(/"/g, '""')}"`,
        `"${(p.referredByCustomer || "").replace(/"/g, '""')}"`,
        `"${(p.referredByDoctor || "").replace(/"/g, '""')}"`,
        `"${(booking?.addedBy?.name || "").replace(/"/g, '""')}"`,
        `"${(booking?.addedBy?.empId || "").replace(/"/g, '""')}"`,
        `"${formatDateTimeToDDMMYYYY(createdDate)}"`,
        `${regDate} ${regTime}`
      ].join(",");
    })];
    const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `OP_Patient_Records_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${exportPatients.length} patient records to CSV!`);
  };

  const isEditMode = Boolean(editingId);
  const showDoctorSection = !!formData.doctorConsultation;

  const fmt = (n) => `₹${Math.round(Number(n) || 0).toLocaleString("en-IN")}`;

  return (
    <div className="emp-dash op-font">
      {/* ✅ Lab page jaisa SAME font poore OP page par: Segoe UI, 12px, weight 400, color rgb(50,49,48); table header 14px/600 */}
      <style>{`
        /* ✅ Filters ek hi row me rahen: screen/zoom bada hone par sab chhote hokar adjust hon */
        .op-fit-row.op-fit-row { flex-wrap: nowrap !important; min-width: 0; }
        .op-fit-row.op-fit-row > *, .op-fit-row.op-fit-row > * > .relative, .op-fit-row.op-fit-row > div > * { min-width: 0; flex-shrink: 1 !important; }
        .op-fit-row.op-fit-row select,
        .op-fit-row.op-fit-row button:not([data-attr] *),
        .op-fit-row.op-fit-row input[type="text"] {
          font-size: clamp(8px, 0.72vw, 12px) !important;
          min-width: 0; max-width: 100%;
          padding-left: clamp(3px, 0.45vw, 10px) !important;
          padding-right: clamp(3px, 0.45vw, 10px) !important;
          text-overflow: ellipsis; white-space: nowrap;
        }
        .op-fit-row.op-fit-row select { max-width: clamp(60px, 9vw, 140px) !important; }
        .op-fit-row.op-fit-row input[type="text"] { width: clamp(70px, 9vw, 140px) !important; padding-left: clamp(22px, 2vw, 32px) !important; }
        .op-fit-row.op-fit-row input[type="text"]:focus { width: clamp(90px, 13vw, 220px) !important; }
        .op-fit-row.op-fit-row .op-fit-month { width: clamp(56px, 6vw, 100px) !important; font-size: clamp(8px, 0.72vw, 12px) !important; }
        .op-fit-row.op-fit-row .op-fit-month * { font-size: clamp(8px, 0.72vw, 12px) !important; }
        .op-font, .op-font *:not(svg):not(svg *) {
          font-family: "Segoe UI WestEuropean", "Segoe UI", Quicksand, -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", sans-serif !important;
          -webkit-font-smoothing: antialiased !important;
          font-size: var(--op-fs, 14px) !important;
          font-weight: 400 !important;
          letter-spacing: normal !important;
        }
        .op-font .op-bold, .op-font .op-bold * { font-weight: 700 !important; }
        .op-font .op-semi, .op-font .op-semi * { font-weight: 600 !important; }
        .op-font .op-latest-table tbody td, .op-font .op-latest-table tbody td *:not(svg):not(svg *) { font-size: var(--op-lt-fs, 16px) !important; }
        .op-font .op-rev-head, .op-font .op-rev-head *:not(svg):not(svg *) { font-size: 17px !important; }
        .op-font .op-rev-foot, .op-font .op-rev-foot *:not(svg):not(svg *) { font-size: 16px !important; }
        .op-font .op-compact-table th:first-child, .op-font .op-compact-table td:first-child { padding-left: 30px !important; text-align: left !important; }
        .op-font .op-rev-head > span:not(svg):not(svg *) { font-size: 24px !important; }
        .op-font { color: rgb(50, 49, 48); --op-fs: 14px; /* ← poore page ka font size yahin se badlo */ }
        .op-font .op-compact-table td { color: rgb(50, 49, 48); word-break: break-word; }
        .op-font .op-compact-table thead th, .op-font .op-compact-table thead th * {
          font-size: var(--op-fs, 14px) !important;
          font-weight: 600 !important;
          text-transform: none !important;
          color: rgb(50, 49, 48) !important;
        }
      `}</style>
      <main className="p-2 sm:p-4 lg:p-6">
        {toast && (
          <div className={`fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[999999] flex flex-col items-center justify-center gap-2 px-6 py-5 rounded-2xl shadow-2xl text-white transition-all duration-300 animate-in fade-in zoom-in ${toast.type === "error" ? "bg-red-600" : toast.type === "info" ? "bg-cyan-600" : "bg-emerald-600"}`}>
            {toast.type === "error" ? <FiXCircle className="w-8 h-8 mb-1" /> : <FiCheckCircle className="w-8 h-8 mb-1" />}
            <span className="font-bold text-base text-center px-4">{toast.message}</span>
          </div>
        )}

        {/* Mobile Welcome Popup */}
        {showMobileWelcome && (
          <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-[99999] flex items-center justify-center p-4 lg:hidden">
            <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl border border-gray-200 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-4 text-white">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                    <FaUserInjured className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base">Welcome to OP Management</h3>
                    <p className="text-xs text-blue-100">What would you like to do?</p>
                  </div>
                </div>
              </div>
              <div className="p-5 space-y-3">
                <button onClick={() => handleMobileWelcomeChoice("register")} className="w-full flex items-center gap-3 px-4 py-3.5 bg-emerald-50 border-2 border-emerald-200 rounded-xl hover:bg-emerald-100 hover:border-emerald-400 transition-all text-left group">
                  <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center flex-shrink-0 shadow-sm group-hover:scale-110 transition-transform">
                    <FaPlus className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <div className="font-bold text-emerald-800 text-sm">New OP Register</div>
                    <div className="text-[11px] text-emerald-600">Register a new patient & book slot</div>
                  </div>
                  <FiChevronDown className="w-4 h-4 text-emerald-400 -rotate-90" />
                </button>
                <button onClick={() => handleMobileWelcomeChoice("manage")} className="w-full flex items-center gap-3 px-4 py-3.5 bg-blue-50 border-2 border-blue-200 rounded-xl hover:bg-blue-100 hover:border-blue-400 transition-all text-left group">
                  <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center flex-shrink-0 shadow-sm group-hover:scale-110 transition-transform">
                    <FiUsers className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <div className="font-bold text-blue-800 text-sm">Manage OP</div>
                    <div className="text-[11px] text-blue-600">View & manage all patient records</div>
                  </div>
                  <FiChevronDown className="w-4 h-4 text-blue-400 -rotate-90" />
                </button>
              </div>
              <div className="px-5 pb-5">
                <p className="text-[10px] text-gray-400 text-center">You can always access these options from the main screen.</p>
              </div>
            </div>
          </div>
        )}

        {/* ROW 1 */}
        <div className="op-fit-row hidden lg:flex flex-nowrap items-center justify-between gap-x-2 mb-3 relative z-[60]">
          <div className="flex items-center flex-shrink-0">
          </div>
          <div className="flex flex-nowrap items-center justify-start gap-1.5 min-w-0 flex-1">
            <div className="relative flex-shrink-0">
              {/* Icon position thoda adjust kiya hai capsule ke hisaab se */}
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-[11px]" />
              <input
                type="text"
                placeholder="Search Name, Phone..."
                value={searchQuery}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchQuery(val);
                  if (val.length > 0) {
                    // Type karte waqt All dates par jao
                    setTimeFilter("All");
                    setFromDate("");
                    setToDate("");
                    setSelectedMonth("");
                  } else {
                    // 👈 Agar search clear ho jaye (khali ho jaye) toh wapas Today par le aao
                    setTimeFilter("today");
                  }
                }}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                className={`pl-8 pr-3 py-2 text-xs border border-gray-300 bg-white rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 ease-in-out ${isSearchFocused ? "w-[220px]" : "w-[140px]"
                  }`}
              />
            </div>
            <div className="flex items-center gap-0.5 bg-gray-100 p-1 rounded-lg border border-gray-200 flex-shrink-0">
              {(isAdmin ? TIME_FILTER_OPTIONS : TIME_FILTER_OPTIONS.filter(o => !["lastMonth", "thisYear", "All"].includes(o.value))).map((opt) => (
                <button key={opt.value} onClick={() => handleTimeFilterChange(opt.value)} className={`px-2.5 py-1.5 text-[11px] font-bold rounded-md transition-all whitespace-nowrap ${timeFilter === opt.value ? "bg-blue-600 text-white shadow-sm" : "text-gray-600 hover:bg-white hover:text-gray-900"}`} title={opt.label}>{opt.label}</button>
              ))}
            </div>
            <div className="relative flex-shrink-0">
              <button data-btn="reg" onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const popupWidth = 340;
                const left = Math.min(rect.left, window.innerWidth - popupWidth - 20);
                setRegPopupPos({ top: rect.bottom + 6, left });
                setShowRegDatePopup(!showRegDatePopup);
                setShowApptDatePopup(false);
              }} className={`flex items-center gap-1.5 h-9 px-2.5 text-xs font-semibold rounded-lg border transition-all whitespace-nowrap ${(fromDate || toDate) ? "border-blue-500 text-blue-700 bg-blue-50 ring-2 ring-blue-500/10" : "border-gray-300 text-gray-700 bg-white hover:bg-gray-50"}`}>
                <FaCalendarAlt className="w-3 h-3" />
                <span>
                  {!fromDate && !toDate ? "Reg Date" : fromDate && toDate ? `${fromDate.slice(8, 10)}/${fromDate.slice(5, 7)} – ${toDate.slice(8, 10)}/${toDate.slice(5, 7)}` : fromDate ? `From ${fromDate.slice(8, 10)}/${fromDate.slice(5, 7)}` : `To ${toDate.slice(8, 10)}/${toDate.slice(5, 7)}`}
                </span>
                {(fromDate || toDate) && (<span onClick={(e) => { e.stopPropagation(); setFromDate(""); setToDate(""); }} className="ml-0.5 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] flex items-center justify-center hover:bg-red-600 cursor-pointer">✕</span>)}
              </button>
              <DateRangePopup isOpen={showRegDatePopup} position={regPopupPos} fromDate={fromDate} toDate={toDate} onFromChange={setFromDate} onToChange={setToDate} onClear={() => { setFromDate(""); setToDate(""); }} onClose={() => setShowRegDatePopup(false)} dataAttr="reg" />
            </div>

            <div className={`op-fit-month relative flex-shrink-0 h-9 w-[100px] rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 ${selectedMonth ? "border-blue-500 text-blue-700 bg-blue-50" : "border-gray-300 text-gray-700 bg-white"}`} title="Appointment month">
              <FaCalendarAlt className="w-3 h-3" />
              <span>{selectedMonth ? `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(selectedMonth.slice(5, 7)) - 1]} ${selectedMonth.slice(2, 4)}` : "Month"}</span>
              <input type="month" value={selectedMonth} onChange={handleMonthChange} onClick={(e) => { try { e.currentTarget.showPicker && e.currentTarget.showPicker(); } catch (err) { } }} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
            </div>
            {isAdmin && (<>
              <select value={revenueCategoryFilter} onChange={(e) => setRevenueCategoryFilter(e.target.value)} className="h-9 px-2 text-xs border border-gray-300 bg-white rounded-lg flex-shrink-0">
                {REVENUE_CATEGORY_OPTIONS.map((opt) => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}
              </select>
            </>)}
            <button type="button" onClick={() => setShowMoreFilters(!showMoreFilters)} className="flex items-center gap-1.5 h-9 px-2.5 text-xs font-semibold text-indigo-700 bg-white border border-indigo-300 rounded-lg hover:bg-indigo-50 flex-shrink-0 whitespace-nowrap">
              {showMoreFilters ? <FiChevronUp className="w-3.5 h-3.5" /> : <FiChevronDown className="w-3.5 h-3.5" />}
              {showMoreFilters ? "Hide Filters" : "Show Filters"}
            </button>
          </div>
          <div className="flex flex-nowrap items-center gap-1 justify-end min-w-0 flex-shrink">
            <div className="inline-flex items-center h-9 rounded-lg border border-gray-300 bg-white overflow-hidden shadow-sm">
              <button onClick={() => changeViewMode("classic")} className={`h-full px-3 text-xs font-semibold whitespace-nowrap transition-colors ${viewMode === "classic" ? "bg-blue-600 text-white" : "bg-white text-gray-700 hover:bg-gray-50"}`}>Classic View</button>
              <button onClick={() => changeViewMode("latest")} className={`h-full px-3 text-xs font-semibold whitespace-nowrap transition-colors border-l border-gray-300 ${viewMode === "latest" ? "bg-blue-600 text-white" : "bg-white text-gray-700 hover:bg-gray-50"}`}>Latest View</button>
            </div>
            <button style={{ display: "none" }} onClick={handleAddNewPatient} className="flex items-center gap-1.5 h-9 px-3 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-sm whitespace-nowrap"><FiPlus className="w-3.5 h-3.5" /> Add Customer</button>
            <button onClick={downloadCSV} className="flex items-center gap-1.5 h-9 px-3 text-xs font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 shadow-sm whitespace-nowrap"><FiDownload className="w-3.5 h-3.5" /> Export CSV</button>
            <button onClick={() => handleRoleBasedNavigate("/inactive-patients")} className="flex items-center gap-1.5 h-9 px-3 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 shadow-sm whitespace-nowrap"><FiClock className="w-3.5 h-3.5 text-amber-600" /> Inactive Customers</button>
          </div>
        </div>

        {/* ROW 2 - Filters */}
        {isAdmin && showMoreFilters && (
          <div className="op-fit-row hidden lg:flex items-center gap-1 flex-nowrap mb-3 relative z-50">
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-9 px-2 text-xs border border-gray-300 bg-white rounded-lg flex-shrink-0">
              <option value="All">All Payment</option>
              <option value="Partial">Partial</option>
              <option value="Paid">Paid</option>
              <option value="Due">Due</option>
            </select>
            <select value={bookingTypeFilter} onChange={(e) => setBookingTypeFilter(e.target.value)} className="h-9 px-2 text-xs border border-gray-300 bg-white rounded-lg flex-shrink-0">
              {BOOKING_TYPE_OPTIONS.map((opt) => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}
            </select>
            <select value={doctorFilter} onChange={(e) => handleDropdownFilterChange(setDoctorFilter, e.target.value)} className="h-9 px-2 text-xs border border-gray-300 bg-white rounded-lg max-w-[110px] truncate flex-shrink-0">
              <option value="All">All Doctors</option>
              {getUniqueDoctors().map((doc) => (<option key={doc.name} value={doc.name}>{doc.name}</option>))}
            </select>
            <select value={paymentTypeFilter} onChange={(e) => setPaymentTypeFilter(e.target.value)} className="h-9 px-2 text-xs border border-gray-300 bg-white rounded-lg flex-shrink-0">
              {PAYMENT_TYPE_FILTER_OPTIONS.map((opt) => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}
            </select>
            <select value={referredByFilter} onChange={(e) => handleDropdownFilterChange(setReferredByFilter, e.target.value)} className={`h-9 px-2 text-xs border rounded-lg max-w-[140px] truncate flex-shrink-0 ${referredByFilter !== "All" ? "border-indigo-500 text-indigo-700 bg-indigo-50" : "border-gray-300 bg-white"}`} title="Filter by Referred By">
              <option value="All">All Referrers</option>
              {getUniqueReferrers().customers.length > 0 && (
                <optgroup label="Customers">
                  {getUniqueReferrers().customers.map((c) => (<option key={`c-${c}`} value={`customer::${c}`}>{c}</option>))}
                </optgroup>
              )}
              {getUniqueReferrers().doctors.length > 0 && (
                <optgroup label="Doctors">
                  {getUniqueReferrers().doctors.map((d) => (<option key={`d-${d}`} value={`doctor::${d}`}>{d}</option>))}
                </optgroup>
              )}
            </select>





            {/* ✅ ADDED BY FILTER DESKTOP */}
            <select
              value={addedByFilter}
              onChange={(e) => handleDropdownFilterChange(setAddedByFilter, e.target.value)}
              className={`h-9 px-2 text-xs border rounded-lg max-w-[140px] truncate flex-shrink-0 ${addedByFilter !== "All" ? "border-teal-500 text-teal-700 bg-teal-50" : "border-gray-300 bg-white"}`}
              title="Filter by Booked By"
            >
              <option value="All">All Booked By</option>
              {getUniqueAddedBy().map((a) => {
                const val = a.empId ? `${a.name}::${a.empId}` : a.name;
                return (
                  <option key={val} value={val}>
                    {a.name}{a.empId ? ` (${a.empId})` : ""}
                  </option>
                );
              })}
            </select>

            <div className="relative flex-shrink-0">
              <button data-btn="appt" onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const popupWidth = 340;
                const left = Math.min(rect.left, window.innerWidth - popupWidth - 20);
                setApptPopupPos({ top: rect.bottom + 6, left });
                setShowApptDatePopup(!showApptDatePopup);
                setShowRegDatePopup(false);
              }} className={`flex items-center gap-1.5 h-9 px-2.5 text-xs font-semibold rounded-lg border transition-all whitespace-nowrap ${(apptFromDate || apptToDate) ? "border-blue-500 text-blue-700 bg-blue-50 ring-2 ring-blue-500/10" : "border-gray-300 text-gray-700 bg-white hover:bg-gray-50"}`}>
                <FaCalendarAlt className="w-3 h-3" />
                <span>
                  {!apptFromDate && !apptToDate ? "Appt Date" : apptFromDate && apptToDate ? `${apptFromDate.slice(8, 10)}/${apptFromDate.slice(5, 7)} – ${apptToDate.slice(8, 10)}/${apptToDate.slice(5, 7)}` : apptFromDate ? `From ${apptFromDate.slice(8, 10)}/${apptFromDate.slice(5, 7)}` : `To ${apptToDate.slice(8, 10)}/${apptToDate.slice(5, 7)}`}
                </span>
                {(apptFromDate || apptToDate) && (<span onClick={(e) => { e.stopPropagation(); setApptFromDate(""); setApptToDate(""); }} className="ml-0.5 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] flex items-center justify-center hover:bg-red-600 cursor-pointer">✕</span>)}
              </button>
              <DateRangePopup isOpen={showApptDatePopup} position={apptPopupPos} fromDate={apptFromDate} toDate={apptToDate} onFromChange={setApptFromDate} onToChange={setApptToDate} onClear={() => { setApptFromDate(""); setApptToDate(""); }} onClose={() => setShowApptDatePopup(false)} dataAttr="appt" />
            </div>


            {timeFilter !== "All" && revenueCategoryFilter !== "All" && calculationData && (
              <button onClick={() => { setUserClosedCalcPopup(false); setShowCalculationPopup(true); }} className="flex items-center gap-1 h-9 px-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg flex-shrink-0" title="Show Calculation">
                <FaCalculator className="w-3.5 h-3.5" /> Calc
              </button>
            )}

            {hasActiveFilters && (
              <button onClick={clearFilters} className="flex items-center gap-1 h-9 px-2.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 flex-shrink-0">
                <FiTrash2 className="w-3 h-3 text-red-500" /> Clear
              </button>
            )}
          </div>
        )}

        {/* Mobile Header */}
        <div className="lg:hidden flex items-center justify-between gap-2 flex-wrap mb-3">
          <div className="flex items-baseline gap-2">
            <h1 className="text-base font-bold whitespace-nowrap">Online <span className="text-indigo-600">Appointments</span></h1>
            <div className="emp-dash__date-pill text-[10px] px-2 py-1"><FaUserInjured className="w-3 h-3 text-blue-600" /><span>{displayTotal} Patients</span></div>
          </div>
          <div className="flex items-center gap-1 flex-wrap justify-end">
            <button style={{ display: "none" }} onClick={handleAddNewPatient} className="flex items-center gap-1 px-2 py-1 text-xs font-semibold text-white bg-blue-600 rounded-lg"><FiPlus className="w-3 h-3" /> Add</button>
            <button onClick={downloadCSV} className="flex items-center gap-1 px-2 py-1 text-xs font-semibold text-white bg-green-600 rounded-lg"><FiDownload className="w-3 h-3" /> CSV</button>
            <button onClick={() => handleRoleBasedNavigate("/inactive-patients")} className="flex items-center gap-1 px-2 py-1 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg"><FiClock className="w-3 h-3 text-amber-600" /> Inactive</button>
            <button onClick={() => setShowMobileFilters(!showMobileFilters)} className="flex items-center gap-1 px-2 py-1 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg"><FiFilter className="w-3 h-3" /> Filters</button>
          </div>
        </div>

        {/* ✅ Mobile: Search (hamesha dikhe) */}
        <div className="lg:hidden mb-3 relative">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
          <input
            type="text"
            placeholder="Search Name, Phone..."
            value={searchQuery}
            onChange={(e) => {
              const val = e.target.value;
              setSearchQuery(val);
              if (val.length > 0) { setTimeFilter("All"); setFromDate(""); setToDate(""); setSelectedMonth(""); }
              else { setTimeFilter("today"); }
            }}
            className="w-full pl-9 pr-3 py-2.5 text-base sm:text-sm border border-gray-300 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>

        <div className="lg:hidden mb-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {(isAdmin ? TIME_FILTER_OPTIONS : TIME_FILTER_OPTIONS.filter(o => !["lastMonth", "thisYear", "All"].includes(o.value))).map((opt) => (
              <button key={opt.value} onClick={() => handleTimeFilterChange(opt.value)} className={`px-4 py-2.5 text-xs font-bold rounded-lg border transition-all whitespace-nowrap flex-shrink-0 ${timeFilter === opt.value ? "bg-blue-600 text-white border-blue-600 shadow-sm" : "bg-white text-gray-600 border-gray-300"}`}>{opt.label}</button>
            ))}
          </div>
          {timeFilter !== "All" && revenueCategoryFilter !== "All" && calculationData && (
            <button onClick={() => { setUserClosedCalcPopup(false); setShowCalculationPopup(true); }} className="mt-2 flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm"><FaCalculator className="w-3 h-3" /> Show Calculation</button>
          )}
        </div>

        {/* Mobile Filters */}
        <div className="lg:hidden">
          {showMobileFilters && isAdmin && (
            <div className="mb-4 p-4 bg-white rounded-xl border border-gray-200 space-y-3">
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Search</label>
                <div className="relative">
                  <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
                  <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-300 rounded-lg" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg">
                  <option value="All">All Status</option><option value="Partial">Partial</option><option value="Paid">Paid</option><option value="Due">Due</option>
                </select>
                <select value={doctorFilter} onChange={(e) => handleDropdownFilterChange(setDoctorFilter, e.target.value)} className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg">
                  <option value="All">All Doctors</option>
                  {getUniqueDoctors().map((doc) => <option key={doc.name} value={doc.name}>{doc.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Booking Type</label>
                <select value={bookingTypeFilter} onChange={(e) => setBookingTypeFilter(e.target.value)} className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg">
                  {BOOKING_TYPE_OPTIONS.map((opt) => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select value={revenueCategoryFilter} onChange={(e) => setRevenueCategoryFilter(e.target.value)} className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg">
                  {REVENUE_CATEGORY_OPTIONS.map((opt) => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}
                </select>
                <select value={paymentTypeFilter} onChange={(e) => setPaymentTypeFilter(e.target.value)} className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg">
                  {PAYMENT_TYPE_FILTER_OPTIONS.map((opt) => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Referred By</label>
                <select value={referredByFilter} onChange={(e) => handleDropdownFilterChange(setReferredByFilter, e.target.value)} className={`w-full px-3 py-2.5 text-sm border rounded-lg ${referredByFilter !== "All" ? "border-indigo-500 text-indigo-700 bg-indigo-50" : "border-gray-300"}`}>
                  <option value="All">All Referrers</option>
                  {getUniqueReferrers().customers.length > 0 && (<optgroup label="Customers">{getUniqueReferrers().customers.map((c) => (<option key={`c-${c}`} value={`customer::${c}`}>{c}</option>))}</optgroup>)}
                  {getUniqueReferrers().doctors.length > 0 && (<optgroup label="Doctors">{getUniqueReferrers().doctors.map((d) => (<option key={`d-${d}`} value={`doctor::${d}`}>{d}</option>))}</optgroup>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Booked By</label>
                <select
                  value={addedByFilter}
                  onChange={(e) => handleDropdownFilterChange(setAddedByFilter, e.target.value)}
                  className={`w-full px-3 py-2.5 text-sm border rounded-lg ${addedByFilter !== "All" ? "border-teal-500 text-teal-700 bg-teal-50" : "border-gray-300"}`}
                >
                  <option value="All">All Booked By</option>
                  {getUniqueAddedBy().map((a) => {
                    const val = a.empId ? `${a.name}::${a.empId}` : a.name;
                    return (
                      <option key={val} value={val}>
                        {a.name}{a.empId ? ` (${a.empId})` : ""}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Registered Date</label>
                <div className="grid grid-cols-2 gap-2">
                  <input type="date" value={fromDate} onChange={handleFromDateChange} onClick={openNativePicker} className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg" />
                  <input type="date" value={toDate} onChange={handleToDateChange} onClick={openNativePicker} className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Appointment Date</label>
                <div className="grid grid-cols-2 gap-2">
                  <input type="date" value={apptFromDate} onChange={handleApptFromChange} onClick={openNativePicker} className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg" />
                  <input type="date" value={apptToDate} onChange={handleApptToChange} onClick={openNativePicker} className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg" />
                </div>
              </div>
              <div className="flex items-center gap-1.5 h-9 px-2 border border-gray-300 bg-white rounded-lg flex-shrink-0">
                <FaCalendarAlt className="w-3 h-3 text-gray-500" />
                <span className="text-[10px] font-bold text-gray-500 uppercase whitespace-nowrap">Month Wise:</span>
                <input type="month" value={selectedMonth} onChange={handleMonthChange} onClick={openNativePicker} className="text-[11px] border-0 bg-transparent text-gray-900 focus:outline-none w-[110px]" title="Filter by appointment month" />
              </div>
              <div className="pt-3 border-t border-gray-200 flex gap-2">
                <button style={{ display: "none" }} onClick={handleAddNewPatient} className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg"><FiPlus className="w-4 h-4" /> Add Customer</button>
                <button onClick={downloadCSV} disabled={!filteredPatients.length} className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-white bg-green-600 rounded-lg disabled:opacity-50"><FiDownload className="w-4 h-4" /> Export</button>
              </div>
              {hasActiveFilters && (
                <button onClick={clearFilters} className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg"><FiTrash2 className="w-4 h-4 text-red-500" /> Clear All Filters</button>
              )}
            </div>
          )}
        </div>

        {/* Revenue Breakdown */}
        <div className="mb-6 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden relative z-0">
          <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-indigo-50 to-blue-50 border-b border-gray-200 [&:not(:has(button))]:hidden">
            <div className="flex items-center gap-2">
            </div>
            <div className="flex items-center gap-2">
              {timeFilter !== "All" && revenueCategoryFilter !== "All" && calculationData && (
                <button onClick={() => { setUserClosedCalcPopup(false); setShowCalculationPopup(true); }} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-indigo-700 bg-white border border-indigo-300 rounded-lg hover:bg-indigo-50 shadow-sm transition-colors"><FaCalculator className="w-3.5 h-3.5" /> Calculation</button>
              )}
            </div>
          </div>

          {true && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-3">

              <div className="rounded-lg p-3 border border-blue-200 bg-blue-50 min-h-[84px] flex flex-col justify-between">
                <div className="mb-1">
                  <div className="flex items-center justify-between gap-2 text-sm op-bold op-rev-head"><div className="flex items-center gap-2 text-sm font-extrabold text-blue-700 uppercase"><FaClinicMedical className="text-sm w-4 shrink-0" /> Clinic Revenue</div><span className="text-base font-extrabold text-blue-800">{fmt(categoryRevenue.clinic.total)}</span></div>
                  <div className="flex items-center justify-between gap-2 mt-1 text-sm font-extrabold text-blue-600 op-rev-foot"><span className="flex items-center gap-2"><FaUserFriends className="text-sm w-4 shrink-0" /> Footfall</span><span>{categoryRevenue.clinic.footFall}</span></div>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-0.5 mt-auto pt-2 text-xs font-extrabold">
                  <span className="text-emerald-700 whitespace-nowrap">Cash: {fmt(categoryRevenue.clinic.cash)}</span>
                  <span className="text-cyan-700 whitespace-nowrap">Online: {fmt(categoryRevenue.clinic.online)}</span>
                  <span className="text-red-600 whitespace-nowrap">Due: {fmt(categoryRevenue.clinic.due)}</span>
                </div>
              </div>

              {!isDoctorUser && (<>
                <div className="rounded-lg p-3 border border-purple-200 bg-purple-50 min-h-[84px] flex flex-col justify-between">
                  <div className="mb-1">
                    <div className="flex items-center justify-between gap-2 text-sm op-bold op-rev-head"><div className="flex items-center gap-2 text-sm font-extrabold text-purple-700 uppercase"><FaFlask className="text-sm w-4 shrink-0" /> Lab Revenue</div><span className="text-base font-extrabold text-purple-800">{fmt(categoryRevenue.lab.total)}</span></div>
                    <div className="flex items-center justify-between gap-2 mt-1 text-sm font-extrabold text-purple-600 op-rev-foot"><span className="flex items-center gap-2"><FaUserFriends className="text-sm w-4 shrink-0" /> Footfall</span><span>{categoryRevenue.lab.footFall}</span></div>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-0.5 mt-auto pt-2 text-xs font-extrabold">
                    <span className="text-emerald-700 whitespace-nowrap">Cash: {fmt(categoryRevenue.lab.cash)}</span>
                    <span className="text-cyan-700 whitespace-nowrap">Online: {fmt(categoryRevenue.lab.online)}</span>
                    <span className="text-red-600 whitespace-nowrap">Due: {fmt(categoryRevenue.lab.due)}</span>
                  </div>
                </div>

                <div className="rounded-lg p-3 border border-green-200 bg-green-50 min-h-[84px] flex flex-col justify-between">
                  <div className="mb-1">
                    <div className="flex items-center justify-between gap-2 text-sm op-bold op-rev-head"><div className="flex items-center gap-2 text-sm font-extrabold text-green-700 uppercase"><FaPills className="text-sm w-4 shrink-0" /> Pharmacy Revenue</div><span className="text-base font-extrabold text-green-800">{fmt(categoryRevenue.pharmacy.total)}</span></div>
                    <div className="flex items-center justify-between gap-2 mt-1 text-sm font-extrabold text-green-600 op-rev-foot"><span className="flex items-center gap-2"><FaUserFriends className="text-sm w-4 shrink-0" /> Footfall</span><span>{categoryRevenue.pharmacy.footFall}</span></div>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-0.5 mt-auto pt-2 text-xs font-extrabold">
                    <span className="text-emerald-700 whitespace-nowrap">Cash: {fmt(categoryRevenue.pharmacy.cash)}</span>
                    <span className="text-cyan-700 whitespace-nowrap">Online: {fmt(categoryRevenue.pharmacy.online)}</span>
                    <span className="text-red-600 whitespace-nowrap">Due: {fmt(categoryRevenue.pharmacy.due)}</span>
                  </div>
                </div>
              </>)}

              <div className="rounded-lg p-3 border border-slate-300 bg-slate-50 min-h-[84px] flex flex-col justify-between">
                <div className="mb-1">
                  <div className="flex items-center justify-between gap-2 text-sm op-bold op-rev-head"><div className="flex items-center gap-2 text-sm font-extrabold text-slate-700 uppercase"><FaRupeeSign className="text-sm w-4 shrink-0" /> Total Collected</div><span className="text-base font-extrabold text-slate-900">{fmt(isDoctorUser ? categoryRevenue.clinic.total : categoryRevenue.grandTotal)}</span></div>
                  <div className="flex items-center justify-between gap-2 mt-1 text-sm font-extrabold text-slate-600 op-rev-foot"><span className="flex items-center gap-2"><FaUserFriends className="text-sm w-4 shrink-0" /> Footfall</span><span>{isDoctorUser ? categoryRevenue.clinic.footFall : categoryRevenue.grandFootFall}</span></div>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-0.5 mt-auto pt-2 text-xs font-extrabold">
                  <span className="text-emerald-700 whitespace-nowrap">Cash: {fmt(collectedSplit.cash)}</span>
                  <span className="text-cyan-700 whitespace-nowrap">Online: {fmt(collectedSplit.online)}</span>
                  <span className="text-red-600 whitespace-nowrap">Due: {fmt(collectedSplit.due)}</span>
                  {!isDoctorUser && <span className="text-amber-700 whitespace-nowrap">Disc: {fmt(totalDiscountAmt)}</span>}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className={`${showMoreFilters ? "" : "hidden"} grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4 mb-6`}>
          <div className={`emp-dash__stat cursor-pointer hover:scale-105 ${activeCardFilter === "all" ? "ring-2 ring-blue-500/20 border-blue-400" : ""}`} onClick={() => handleCardClick("all")}>
            <div className="emp-dash__stat-top"><span className="emp-dash__stat-label">Total Clinic Patients</span><span className="op-bold">{stats.total}</span><div className="emp-dash__stat-icon emp-dash__stat-icon--rate hidden" style={{ display: "none" }}><FiUsers /></div></div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0 text-[10px] font-bold leading-tight">
            </div>
            {renderSplit("total")}
          </div>
          <div className={`emp-dash__stat cursor-pointer hover:scale-105 ${activeCardFilter === "Paid" ? "ring-2 ring-emerald-500/20 border-emerald-400" : ""}`} onClick={() => handleCardClick("Paid")}>
            <div className="emp-dash__stat-top"><span className="emp-dash__stat-label">Paid</span><span className="op-bold">{stats.paid}</span><div className="emp-dash__stat-icon emp-dash__stat-icon--present hidden" style={{ display: "none" }}><FiUserCheck /></div></div>
            {renderSplit("paid")}
          </div>
          <div className={`emp-dash__stat cursor-pointer hover:scale-105 ${activeCardFilter === "Partial" ? "ring-2 ring-amber-500/20 border-amber-400" : ""}`} onClick={() => handleCardClick("Partial")}>
            <div className="emp-dash__stat-top"><span className="emp-dash__stat-label">Partial</span><span className="op-bold">{stats.partial}</span><div className="emp-dash__stat-icon emp-dash__stat-icon--rate hidden" style={{ display: "none" }}><FaClock /></div></div>
            {renderSplit("partial")}
          </div>
          <div className={`emp-dash__stat cursor-pointer hover:scale-105 ${activeCardFilter === "Due" ? "ring-2 ring-red-500/20 border-red-400" : ""}`} onClick={() => handleCardClick("Due")}>
            <div className="emp-dash__stat-top"><span className="emp-dash__stat-label">Due</span><span className="op-bold">{stats.due}</span><div className="emp-dash__stat-icon emp-dash__stat-icon--late hidden" style={{ display: "none" }}><FiXCircle /></div></div>
            {renderSplit("due")}
          </div>
          <div className="emp-dash__stat">
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label">Total Collected</span>
              <span className="op-bold">{fmt(isDoctorUser ? categoryRevenue.clinic.total : categoryRevenue.grandTotal)}</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--present hidden" style={{ display: "none" }}><FaRupeeSign /></div>
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0 text-[10px] font-bold leading-tight op-bold">
              <span className="text-emerald-700 whitespace-nowrap">Cash: {fmt(collectedSplit.cash)}</span>
              <span className="text-cyan-700 whitespace-nowrap">Online: {fmt(collectedSplit.online)}</span>
              <span className="text-red-600 whitespace-nowrap">Due: {fmt(collectedSplit.due)}</span>
              {!isDoctorUser && <span className="text-amber-700 whitespace-nowrap">Disc: {fmt(totalDiscountAmt)}</span>}
            </div>
          </div>
        </div>


        {/* ✅ CUSTOM DELETE CONFIRMATION MODAL */}
        {deleteConfirm.isOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[999999] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl border border-gray-200 overflow-hidden transform transition-all">

              {/* Header */}
              <div className="flex items-center gap-3 px-5 py-4 border-b bg-red-50">
                <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center flex-shrink-0">
                  <FiAlertCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-sm">Remove Item?</h3>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    Are you sure you want to remove this {deleteConfirm.type} item?
                  </p>
                </div>
              </div>

              {/* Body */}
              <div className="p-5">
                <p className="text-xs text-gray-600 text-center">
                  This action cannot be undone. The item will be permanently removed from the list.
                </p>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-end gap-2 px-5 py-3 border-t bg-gray-50">
                <button
                  type="button"
                  onClick={() => setDeleteConfirm({ isOpen: false, type: "", index: null })}
                  className="px-4 py-2 text-xs font-bold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  No, Keep it
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDeleteItem}
                  className="px-4 py-2 text-xs font-bold text-white bg-red-600 rounded-lg hover:bg-red-700 shadow-sm flex items-center gap-1.5 transition-colors"
                >
                  <FiTrash2 className="w-3.5 h-3.5" /> Yes, Remove
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ADD/EDIT MODAL */}
        {showForm && (
          <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-[9999] flex items-start justify-center pt-12 sm:pt-16 px-2 sm:px-4 pb-4">
            <button
              onClick={cancelForm}
              className="absolute top-4 right-4 sm:top-6 sm:right-72 z-[60] w-10 h-10 rounded-full bg-black text-white hover:bg-black hover:text-white shadow-2xl border-2 border-gray-700 hover:border-black flex items-center justify-center transition-all"
              title="Close"
            >
              <FaTimes className="w-5 h-5" />
            </button>

            <div id="op-form-modal" className="bg-white rounded-2xl w-full max-w-[1200px] p-4 sm:p-6 md:p-8 shadow-2xl border border-gray-200 relative max-h-[calc(100vh-7rem)] sm:max-h-[calc(100vh-8rem)] overflow-y-auto">
              <div className="-mx-4 -mt-4 sm:-mx-6 sm:-mt-6 md:-mx-8 md:-mt-8 mb-4 px-4 sm:px-6 md:px-8 pt-5 pb-4 rounded-t-2xl bg-white border-b border-slate-200">
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center flex-shrink-0">
                    <FaUserInjured className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-base sm:text-lg text-slate-900 truncate">
                      {isEditMode ? "Edit Patient Details" : "Register OPD Patient & Book Slot"}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-slate-500 truncate">
                      {isEditMode ? "Patient info editable — amount/lab/medicine locked" : "Fill in patient and consultation details below"}
                    </p>
                  </div>
                  {/* ✅ Registration Date & Time (sirf naya booking me) */}
                  {!isEditMode && (() => {
                    const pad = (n) => String(n).padStart(2, "0");
                    const d = new Date();
                    const nowLocal = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
                    return (
                      <div className="flex flex-col ml-auto">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Registration Date &amp; Time</label>
                        {(() => {
                          const cur = formData.regDateTime || nowLocal;
                          const [dPart, tPart = "00:00"] = cur.split("T");
                          const [hh = "00", mm = "00"] = tPart.split(":");
                          // ✅ date/time badalte hi future ka na ho, aur appt date (jab tak khud na chuni) reg date wali
                          const apply = (nd, nh, nm) => {
                            let v = `${nd}T${nh}:${nm}`;
                            if (v > nowLocal) v = nowLocal;
                            setFormData((p) => ({ ...p, regDateTime: v, ...(p._apptTouched ? {} : { appointmentDate: v.slice(0, 10) }) }));
                          };
                          const selCls = "h-9 px-1.5 text-xs font-semibold border border-gray-300 rounded-lg bg-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500";
                          return (
                            <div className="flex items-center gap-1">
                              <input
                                type="date"
                                value={dPart}
                                max={nowLocal.slice(0, 10)}
                                onClick={openNativePicker}
                                onChange={(e) => { if (e.target.value) apply(e.target.value, hh, mm); e.target.blur(); }} // ✅ date chunte hi calendar band
                                className="cursor-pointer h-9 px-2 text-xs font-semibold border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                              />
                              <select value={hh} onChange={(e) => apply(dPart, e.target.value, mm)} className={selCls} title="Hour">
                                {Array.from({ length: 24 }, (_, i) => pad(i)).map((x) => <option key={x} value={x}>{x}</option>)}
                              </select>
                              <span className="font-bold text-gray-500">:</span>
                              <select value={mm} onChange={(e) => apply(dPart, hh, e.target.value)} className={selCls} title="Minute">
                                {Array.from({ length: 60 }, (_, i) => pad(i)).map((x) => <option key={x} value={x}>{x}</option>)}
                              </select>
                            </div>
                          );
                        })()}
                      </div>
                    );
                  })()}
                </div>

                {/* STEPPER */}
                <div className="mt-4 flex items-center gap-2 sm:gap-3">
                  {[
                    { n: 1, label: "Customer Details", icon: FaUserInjured },
                    { n: 2, label: "Service & Payment", icon: FaStethoscope },
                  ].map((s) => {
                    const done = formStep > s.n;
                    const active = formStep === s.n;
                    const Icon = s.icon;
                    return (
                      <button
                        key={s.n}
                        type="button"
                        onClick={() => goToStep(s.n)}
                        className={`relative flex items-center gap-2.5 rounded-full border-2 px-3.5 py-2 transition-all ${active ? "after:content-[''] after:absolute after:left-1/2 after:-translate-x-1/2 after:top-full after:w-0.5 after:h-9 after:bg-emerald-500 after:z-10 before:content-[''] before:absolute before:left-1/2 before:-translate-x-1/2 before:top-[calc(100%+30px)] before:w-0 before:h-0 before:border-l-[6px] before:border-r-[6px] before:border-t-[9px] before:border-l-transparent before:border-r-transparent before:border-t-emerald-500 before:z-10 " : ""}${active ? "bg-emerald-600 border-emerald-600 text-white shadow-md ring-4 ring-emerald-100" : "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"}`}
                      >
                        <span className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${active ? "bg-white/20 text-white" : "bg-emerald-100 text-emerald-600"}`}>
                          {done ? <FaCheckCircle className="w-4 h-4" /> : <Icon className="w-3.5 h-3.5" />}
                        </span>
                        <span className="text-left leading-tight">
                          <span className={`block text-[9px] font-bold uppercase tracking-wider ${active ? "text-emerald-100" : "text-emerald-500"}`}>Step {s.n}</span>
                          <span className="block text-xs font-bold">{s.label}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {showExistingPatientPopup && existingPatient && !editingId && formStep === 1 && (() => {
                const lastBooking = getMatchingBooking({ phone: existingPatient.phone, name: existingPatient.name });
                const lastDoctor = existingPatient.lastDoctorName || lastBooking?.doctorName || "";
                const lastDate = existingPatient.lastAppointmentDate || lastBooking?.appointmentDate || lastBooking?.date || "";
                const lastStart = existingPatient.lastStartTime || lastBooking?.startTime || "";
                const lastEnd = existingPatient.lastEndTime || lastBooking?.endTime || "";
                const existingPID = lastBooking?.customPID || existingPatient.customPID || "";
                return (
                  <div className="mt-2 px-2.5 py-1.5 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center gap-2 flex-wrap">
                      <FiAlertCircle className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                      <span className="text-[11px] font-bold text-blue-900 whitespace-nowrap">Existing Patient:</span>

                      {/* ✅ NEW — PID badge with label */}
                      {existingPID && (
                        <span className="text-[11px] font-semibold text-slate-600 bg-white border border-slate-300 px-2 py-0.5 rounded-md whitespace-nowrap inline-flex items-center gap-1">
                          <span className="text-[10px] font-bold text-slate-500 uppercase">Patient ID:</span>
                          <span className="font-mono font-bold text-slate-800">{existingPID}</span>
                        </span>
                      )}

                      <span className="text-[11px] text-blue-800 whitespace-nowrap">
                        {existingPatient.title} {existingPatient.name} • {existingPatient.phone} • {existingPatient.age}y / {existingPatient.gender}
                      </span>

                      {lastDoctor && (
                        <span className="text-[11px] text-purple-800 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-md whitespace-nowrap inline-flex items-center gap-1">
                          <FaUserMdIcon className="text-[9px] text-purple-600" /> {lastDoctor}
                        </span>
                      )}
                      {lastDate && (
                        <span className="text-[11px] text-indigo-800 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-md whitespace-nowrap inline-flex items-center gap-1">
                          <FaCalendarAlt className="text-[9px] text-indigo-600" /> {formatDateToDDMMYYYY(lastDate)}
                        </span>
                      )}
                      {(lastStart || lastEnd) && (
                        <span className="text-[11px] text-blue-800 bg-blue-100 border border-blue-200 px-2 py-0.5 rounded-md whitespace-nowrap inline-flex items-center gap-1">
                          <FaClock className="text-[9px] text-blue-600" /> {lastStart}{lastEnd ? ` – ${lastEnd}` : ""}
                        </span>
                      )}

                      <span className="flex-1 min-w-[20px]"></span>
                      <button type="button" onClick={autoFillPatientDetails} className="px-2.5 py-1 text-[10px] font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-full inline-flex items-center gap-1 flex-shrink-0">
                        <FaCheck className="text-[9px]" /> Auto-Fill
                      </button>
                      <button type="button" onClick={() => setShowExistingPatientPopup(false)} className="text-gray-400 hover:text-gray-600 flex-shrink-0">
                        <FaTimes className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })()}
              <form
                onSubmit={(e) => {
                  if (formStep !== 2) { e.preventDefault(); return; }
                  return isEditMode ? handleUpdateNow(e) : handleBookNow(e);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && formStep === 1 && e.target.tagName !== "TEXTAREA") {
                    e.preventDefault();
                    goToStep(2);
                  }
                }}
                className="mt-4 sm:mt-5 space-y-4"
                noValidate
              >
                {formStep === 1 && (
                  <div className="space-y-4 rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-3 sm:p-5">
                    <div className="flex items-center gap-2 pb-2 border-b border-blue-100">
                      <span className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center"><FaUserInjured className="w-3.5 h-3.5" /></span>
                      <h4 className="text-sm font-bold text-gray-800">Customer Details</h4>
                    </div>
                    <div className="grid grid-cols-8 sm:grid-cols-12 gap-2 sm:gap-3">
                      <div className="col-span-8 sm:col-span-12 sm:flex sm:items-center sm:gap-3">
                        <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wide mb-1.5 sm:mb-0 flex-shrink-0 whitespace-nowrap sm:w-28 flex items-center gap-2">
                          <FaPhoneAlt className="text-blue-600" /> Phone Number
                        </label>
                        <div className="relative sm:flex-1">
                          <FaPhoneAlt className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input ref={phoneInputRef} type="tel" name="phone" value={formData.phone} onChange={handleInputChange} placeholder="+91 9876543210" className="w-full min-w-0 border rounded-xl pl-10 pr-3 py-3 text-base sm:text-sm font-medium bg-white border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none" />
                        </div>
                      </div>
                      <div className="col-span-2 sm:col-span-2 sm:flex sm:items-center sm:gap-2">
                        <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wide mb-1.5 sm:mb-0 flex-shrink-0 whitespace-nowrap ">Title</label>
                        <select name="title" value={formData.title} onChange={handleInputChange} className="w-full min-w-0 border rounded-xl px-1.5 py-3 text-xs sm:text-sm font-medium bg-white border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none">
                          <option value="" disabled>Select title</option>
                          {TITLE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                        </select>
                      </div>
                      <div className="col-span-6 sm:col-span-10 sm:flex sm:items-center sm:gap-3">
                        <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wide mb-1.5 sm:mb-0 flex-shrink-0 whitespace-nowrap sm:w-24">Patient Name</label>
                        <input ref={nameInputRef} type="text" name="name" value={formData.name} onChange={handleInputChange} placeholder="Enter patient full name" className="w-full min-w-0 border rounded-xl px-3 py-3 text-base sm:text-sm font-medium uppercase bg-white border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none" />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
                      <div className="hidden sm:flex sm:items-center sm:gap-3">
                        <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wide mb-1.5 sm:mb-0 flex-shrink-0 whitespace-nowrap sm:w-12">DOB</label>
                        <input type="date" name="dob" value={formData.dob} onChange={handleInputChange} onClick={openNativePicker} className={`w-full min-w-0 border rounded-xl px-3 py-3 text-sm font-medium ${isEditMode ? "bg-gray-100 text-gray-500 cursor-not-allowed border-gray-200" : "bg-white border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none"}`} disabled={isEditMode} />
                      </div>
                      <div className="sm:flex sm:items-center sm:gap-3">
                        <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wide mb-1.5 sm:mb-0 flex-shrink-0 whitespace-nowrap sm:w-10">Age</label>
                        <input type="number" name="age" value={formData.age} onChange={(e) => setFormData((prev) => ({ ...prev, age: e.target.value }))} placeholder="Enter age" min="0" max="120" className={`w-full min-w-0 border rounded-xl px-3 py-3 text-base sm:text-sm font-medium ${isEditMode ? "bg-gray-100 text-gray-500 cursor-not-allowed border-gray-200" : "bg-white border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none"}`} disabled={isEditMode} />
                      </div>
                      <div className="col-span-2 sm:col-span-1 sm:flex sm:items-center sm:gap-3">
                        <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wide mb-1.5 sm:mb-0 flex-shrink-0 whitespace-nowrap sm:w-14">Gender</label>
                        <select name="gender" value={formData.gender} onChange={handleInputChange} className={`w-full min-w-0 border rounded-xl px-3 py-3 text-base sm:text-sm font-medium ${isEditMode ? "bg-gray-100 text-gray-500 cursor-not-allowed border-gray-200" : "bg-white border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none"}`} disabled={isEditMode}>
                          <option value="">Select Gender</option>
                          {GENDER_OPTIONS.map((o) => (<option key={o.value} value={o.value}>{o.label}</option>))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                      <div className="sm:flex sm:items-center sm:gap-3">
                        <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wide mb-1.5 sm:mb-0 flex-shrink-0 whitespace-nowrap sm:w-24 flex items-center gap-2">
                          <FaMapMarkerAlt className="text-blue-600 text-[10px]" /> Address
                        </label>
                        <input type="text" name="address" value={formData.address} onChange={handleInputChange} placeholder="House no, street, area" className={`w-full min-w-0 border rounded-xl px-3 py-3 text-base sm:text-sm font-medium ${isEditMode ? "bg-gray-100 text-gray-500 cursor-not-allowed border-gray-200" : "bg-white border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none"}`} disabled={isEditMode} />
                      </div>
                      <div className="sm:flex sm:items-center sm:gap-3">
                        <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wide mb-1.5 sm:mb-0 flex-shrink-0 whitespace-nowrap sm:w-24">Landmark</label>
                        <input type="text" name="landmark" value={formData.landmark || ""} onChange={handleInputChange} placeholder="Near hospital, temple, school..." className={`w-full min-w-0 border rounded-xl px-3 py-3 text-base sm:text-sm font-medium ${isEditMode ? "bg-gray-100 text-gray-500 cursor-not-allowed border-gray-200" : "bg-white border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none"}`} disabled={isEditMode} />
                      </div>
                    </div>

                    <div className="hidden sm:grid grid-cols-2 gap-3">
                      <div className="sm:flex sm:items-center sm:gap-3">
                        <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wide mb-1.5 sm:mb-0 flex-shrink-0 whitespace-nowrap sm:w-24 flex items-center justify-between">
                          <span>Pincode</span>
                          {fetchingCity && <FiRefreshCw className="w-3 h-3 text-blue-500 animate-spin" />}
                        </label>
                        <input type="text" name="pincode" value={formData.pincode} onChange={handlePincodeChange} onFocus={() => { if (citySuggestions.length > 0) setShowCitySuggestions(true); }} placeholder="Enter 6-digit pincode" maxLength="6" inputMode="numeric" className={`w-full min-w-0 border rounded-xl px-3 py-3 text-sm font-medium ${isEditMode ? "bg-gray-100 text-gray-500 cursor-not-allowed border-gray-200" : "bg-white border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none"}`} disabled={isEditMode} />
                      </div>
                      <div className="relative city-dropdown-add-patient sm:flex sm:items-center sm:gap-3">
                        <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wide mb-1.5 sm:mb-0 flex-shrink-0 whitespace-nowrap sm:w-24 flex items-center gap-1.5">
                          City
                          {formData.city && !isEditMode && (<span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">✓ Auto</span>)}
                        </label>
                        <input type="text" name="city" value={formData.city} onChange={(e) => setFormData((prev) => ({ ...prev, city: e.target.value }))} onFocus={() => { if (!isEditMode && citySuggestions.length > 0) setShowCitySuggestions(true); }} placeholder="Auto-filled from pincode" autoComplete="off" className={`w-full min-w-0 border rounded-xl px-3 py-3 text-sm font-medium ${isEditMode ? "bg-gray-100 text-gray-500 cursor-not-allowed border-gray-200" : "bg-white border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none"}`} disabled={isEditMode} />
                        {!isEditMode && showCitySuggestions && citySuggestions.length > 0 && (
                          <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-xl max-h-52 overflow-y-auto z-50">
                            <div className="px-3 py-1.5 bg-blue-50 border-b border-blue-100 sticky top-0">
                              <p className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">{citySuggestions.length} area{citySuggestions.length > 1 ? "s" : ""} found — select to fill city</p>
                            </div>
                            {citySuggestions.map((sug, i) => (
                              <button key={`${sug.pincode}-${i}`} type="button" onMouseDown={(e) => { e.preventDefault(); handleSelectCity(sug); }} className="w-full px-3 py-2 text-left text-xs hover:bg-blue-50 flex items-center justify-between border-b border-gray-100 last:border-0">
                                <div className="flex flex-col">
                                  <span className="font-semibold text-gray-800">{sug.area}</span>
                                  <span className="text-[10px] text-gray-500">{sug.district}, {sug.state}</span>
                                </div>
                                <span className="font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded text-[11px] border border-blue-200">{sug.pincode}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                  </div>
                )}

                {formStep === 2 && (
                  <div className="space-y-4">

                    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                      <div className="flex items-center gap-3 flex-shrink-0 sm:w-40">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0"><FaServicestack className="w-4 h-4" /></span>
                          <div className="min-w-0">
                            <h4 className="text-sm font-bold text-slate-800 leading-tight">Select</h4>
                          </div>
                        </div>
                      </div>
                      {/* Doctor Consultation / Lab / Pharmacy */}
                      <div className={`grid gap-2 sm:gap-3 flex-1 min-w-0 ${isEditMode ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-2 sm:grid-cols-4"}`}>
                        {(() => {
                          const docObj = doctors.find((x) => (x._id || x.id) === formData.doctorId);
                          const docFee = Number(docObj?.consultationFee) || 0;
                          const docLocked = isEditMode && !!formData.doctorId;
                          const tiles = [
                            ...(isEditMode ? [] : [{
                              key: "clinic", label: "Clinic Service", icon: FaClinicMedical,
                              sub: "Select services",
                              on: clinicMode, disabled: false,
                              onClass: "border-blue-500 bg-blue-50 ring-4 ring-blue-500/10",
                              iconOn: "bg-blue-600 text-white", checkClass: "text-blue-600",
                              onClick: selectClinicMode,
                            }]),
                            {
                              key: "doctor", label: "Doctor Consultation", icon: FaStethoscope,
                              sub: !isEditMode && formData.doctorConsultation && formData.doctorId
                                ? (consultFree && consultFree.free && consultFree.doctorId === formData.doctorId
                                  ? `Free — valid till ${String(consultFree.validUntil || "").split("-").reverse().join("/")}`
                                  : (docFee > 0 ? `Fee ₹${docFee}` : "Fee not set"))
                                : "Choose doctor, date & slot",
                              on: !!formData.doctorConsultation, disabled: docLocked,
                              onClass: "border-indigo-500 bg-indigo-50 ring-4 ring-indigo-500/10",
                              iconOn: "bg-indigo-600 text-white", checkClass: "text-indigo-600",
                              // Doctor select => Lab/Pharmacy unselect
                              onClick: selectDoctorMode,
                            },
                            {
                              key: "lab", label: "Lab", icon: FaFlask, sub: isEditMode ? "Use Lab + from the table" : "bill amount",
                              on: catMode === "lab", disabled: isEditMode,
                              onClass: "border-purple-500 bg-purple-50 ring-4 ring-purple-500/10",
                              iconOn: "bg-purple-600 text-white", checkClass: "text-purple-600",
                              // Lab select => Doctor + Services hide, Lab items table dikhao
                              onClick: () => selectCatMode("lab"),
                            },
                            {
                              key: "pharmacy", label: "Pharmacy", icon: FaPills, sub: isEditMode ? "Use Pharmacy + from the table" : "bill amount",
                              on: catMode === "pharmacy", disabled: isEditMode,
                              onClass: "border-emerald-500 bg-emerald-50 ring-4 ring-emerald-500/10",
                              iconOn: "bg-emerald-600 text-white", checkClass: "text-emerald-600",
                              // Pharmacy select => Doctor + Services hide, Pharmacy items table dikhao
                              onClick: () => selectCatMode("pharmacy"),
                            },
                          ];
                          return tiles.map((t) => {
                            const TIcon = t.icon;
                            return (
                              <button
                                key={t.key}
                                type="button"
                                aria-pressed={t.on}
                                disabled={t.disabled}
                                onClick={t.onClick}
                                className={`relative flex items-center gap-3 rounded-full border-2 px-4 py-3 text-left transition-all ${t.on ? t.onClass : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"} ${t.disabled ? "opacity-70 cursor-not-allowed" : ""}`}
                              >
                                <span className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 transition-all ${t.on ? t.iconOn : "bg-slate-100 text-slate-500"}`}>
                                  <TIcon className="w-4 h-4" />
                                </span>
                                <span className="min-w-0 flex-1 leading-tight">
                                  <span className="block text-sm font-bold text-slate-800 truncate">{t.label}</span>
                                  <span className="block text-[11px] text-slate-500 mt-0.5 truncate">{t.sub}</span>
                                </span>
                                {t.on && <FaCheckCircle className={`w-4 h-4 flex-shrink-0 ${t.checkClass}`} />}
                              </button>
                            );
                          });
                        })()}
                      </div>
                    </div>

                    {showDoctorSection && (
                      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                        <div className="flex items-center gap-3 flex-shrink-0 sm:w-40">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-9 h-9 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center flex-shrink-0"><FaStethoscope className="w-4 h-4" /></span>
                            <div className="min-w-0">
                              <h4 className="text-sm font-bold text-slate-800 leading-tight">Doctor & Appointments</h4>
                            </div>
                          </div>
                        </div>
                        <div className="flex-1 min-w-0 w-full">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="relative pr-[4.25rem]">
                              {/* ✅ Add button field ke BAHAR (right side) */}
                              <button
                                type="button"
                                onClick={() => handleRoleBasedNavigate("/doctor-management")}
                                className="absolute right-0 top-1/2 -translate-y-1/2 z-10 inline-flex items-center gap-0.5 px-2 py-1 rounded-full text-[10px] font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200"
                                title="Add New Doctor"
                              >
                                <FaPlus className="w-2 h-2" /> Add
                              </button>
                              <select
                                name="doctorId"
                                value={formData.doctorId}
                                onChange={handleInputChange}
                                className="w-full border rounded-xl pl-3 pr-3 py-3 text-base sm:text-sm font-medium bg-white border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none"
                              >
                                <option value="">Select Doctor</option>
                                {doctors.map((d) => (
                                  <option key={d._id || d.id} value={d._id || d.id}>
                                    {`${d.name || "Doctor"}${Number(d.consultationFee) > 0 ? ` — ₹${d.consultationFee}` : ""}`}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div className="relative">
                              <input
                                type="date"
                                name="appointmentDate"
                                value={formData.appointmentDate}
                                onChange={handleInputChange}
                                onClick={openNativePicker}
                                className={`cursor-pointer w-full border rounded-xl px-3 py-3 text-base sm:text-sm font-medium bg-white border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none ${formData.appointmentDate ? "" : "text-transparent"}`}
                              />
                              {!formData.appointmentDate && (
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base sm:text-sm font-medium text-slate-400 pointer-events-none">Select appointment date</span>
                              )}
                            </div>

                            <div>
                              {!formData.doctorId || !formData.appointmentDate ? (
                                <div className="w-full border rounded-xl px-3 py-3 text-sm bg-gray-50 text-gray-400 border-gray-200">
                                  Select doctor & date first
                                </div>
                              ) : slotsLoading ? (
                                <div className="w-full border rounded-xl px-3 py-3 text-sm bg-gray-50 text-gray-500 border-gray-200 flex items-center gap-2">
                                  <FiRefreshCw className="w-3.5 h-3.5 animate-spin" /> Loading...
                                </div>
                              ) : availableSlots.length === 0 ? (
                                <div className="w-full border rounded-xl px-3 py-2.5 text-xs bg-amber-50 text-amber-700 border-amber-200 flex items-center justify-between gap-2">
                                  <span className="font-semibold">No slots available</span>
                                  <button
                                    type="button"
                                    onClick={() => handleRoleBasedNavigate("/appointment-slots")}
                                    className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-full"
                                  >
                                    <FaPlus className="w-2.5 h-2.5" /> Add
                                  </button>
                                </div>
                              ) : (
                                <select
                                  value={formData.slotId}
                                  onChange={(e) => handleSlotSelect(e.target.value)}
                                  className="w-full border rounded-xl px-3 py-3 text-base sm:text-sm font-medium bg-white border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none"
                                >
                                  <option value="">-- Select Slot --</option>
                                  {availableSlots.map((slot) => (
                                    <option key={slot._id} value={slot._id}>
                                      {slot.startTime} – {slot.endTime}{slot.consultationFee ? ` (₹${slot.consultationFee})` : ""}
                                      {slot.status === "booked" ? " (Booked)" : ""}
                                    </option>
                                  ))}
                                </select>
                              )}

                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {(isEditMode ? !catMode : clinicMode) && (
                      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                        <div className="flex items-center gap-3 flex-shrink-0 sm:w-40">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0"><FaServicestack className="w-4 h-4" /></span>
                            <div className="min-w-0">
                              <h4 className="text-sm font-bold text-slate-800 leading-tight">Service Details</h4>
                            </div>
                          </div>
                        </div>
                        <div className="flex-1 min-w-0 w-full">
                          {formData.serviceItems.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-3">
                              {formData.serviceItems.map((svc, i) => (
                                <div key={`${svc._id}-${i}`} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                                  <span>{svc.name}</span>
                                  <span className="font-bold text-emerald-600">₹{svc.price}</span>
                                  {svc.isDoctorConsultation ? (
                                    <span className="text-[9px] font-bold uppercase text-indigo-600 bg-indigo-50 border border-indigo-200 px-1.5 py-0.5 rounded">Auto</span>
                                  ) : (isEditMode && !isAdmin) ? null : (
                                    <button type="button" onClick={() => handleRemoveServiceItem(svc._id)} className="text-red-400 hover:text-red-600"><FaMinusCircle className="w-3 h-3" /></button>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                          <div className="flex items-center gap-2 flex-wrap">
                            <div className="flex-1 min-w-[140px] relative service-dropdown-add-patient">
                              <input type="text" disabled={isEditMode && !isAdmin} value={formData.serviceName || ""} onChange={(e) => {
                                const v = e.target.value;
                                setFormData((p) => ({ ...p, serviceName: v }));
                                setSelectedServiceId(""); // 👈 YEH NAYI LINE ADD KAREIN (Type karte hi ID reset)
                                if (v.trim()) { setFilteredServices(services.filter((s) => s.name.toLowerCase().includes(v.toLowerCase()))); setShowServiceSuggestions(true); }
                                else { setFilteredServices([]); setShowServiceSuggestions(false); }
                              }} placeholder="Service name" className="w-full disabled:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60 bg-white border border-gray-300 rounded-xl px-3 py-3 text-base sm:text-sm font-medium focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none" />
                              {showServiceSuggestions && filteredServices.length > 0 && (
                                <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-xl max-h-48 overflow-y-auto z-50">
                                  {filteredServices.map((svc) => (
                                    <button key={svc._id} type="button" onClick={() => {
                                      setFormData((p) => ({ ...p, serviceName: svc.name, servicePrice: svc.price.toString() }));
                                      setSelectedServiceId(svc._id); // 👈 YEH NAYI LINE ADD KAREIN
                                      setFilteredServices([]);
                                      setShowServiceSuggestions(false);
                                    }} className="w-full px-3.5 py-2.5 text-left text-xs hover:bg-gray-50 flex items-center justify-between border-b last:border-0">
                                      <span>{svc.name}</span><span className="font-bold text-emerald-700">₹{svc.price}</span>
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                            <input type="number" disabled={isEditMode && !isAdmin} value={formData.servicePrice || ""} onChange={(e) => setFormData((p) => ({ ...p, servicePrice: e.target.value }))} placeholder="Price" className="w-24 disabled:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60 bg-white border border-gray-300 rounded-xl px-3 py-3 text-base sm:text-sm font-medium focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none" />
                            <button type="button" disabled={isEditMode && !isAdmin} onClick={handleAddCustomServiceItem} className="px-4 py-3 text-xs font-bold text-white bg-emerald-600 rounded-full flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"><FaPlus className="w-3 h-3" /> Add</button>
                          </div>
                          {formData.serviceItems.length > 0 && (
                            <div className="mt-3 p-2.5 bg-white rounded-lg border border-gray-200 flex justify-between">
                              <span className="text-xs font-bold">Subtotal:</span>
                              <span className="text-sm font-extrabold text-blue-700">₹{formData.serviceItems.reduce((s, x) => s + (Number(x.price) || 0), 0)}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {catMode && (() => {
                      const isLab = catMode === "lab";
                      const cc = isLab
                        ? { badge: "bg-purple-100 text-purple-600", focus: "focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10", amt: "text-purple-700", btn: "bg-purple-600 hover:bg-purple-700", row: "hover:bg-purple-50/40", num: "bg-purple-100 text-purple-700", foot: "bg-purple-50 border-purple-300", footText: "text-purple-800" }
                        : { badge: "bg-emerald-100 text-emerald-600", focus: "focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10", amt: "text-emerald-700", btn: "bg-emerald-600 hover:bg-emerald-700", row: "hover:bg-emerald-50/40", num: "bg-emerald-100 text-emerald-700", foot: "bg-emerald-50 border-emerald-300", footText: "text-emerald-800" };
                      const CatIcon = isLab ? FaFlask : FaPills;
                      const sum = getCatSummary();
                      const inp = `px-2 py-1.5 text-xs font-bold border rounded bg-white border-gray-300 focus:outline-none ${cc.focus}`;
                      const sel = `w-full px-2 py-1.5 text-[11px] font-semibold border rounded bg-white border-gray-300 focus:outline-none ${cc.focus}`;
                      const sumOf = (k) => catItems.reduce((s, x) => s + (Number(x[k]) || 0), 0);
                      return (
                        <div
                          className="rounded-2xl border border-slate-200 bg-white shadow-sm p-4 sm:p-5"
                          onKeyDown={(e) => { if (e.key === "Enter" && e.target.tagName === "INPUT") e.preventDefault(); }}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 mb-4">
                            <div className="flex items-center gap-3 flex-shrink-0 sm:w-40">
                              <span className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${cc.badge}`}><CatIcon className="w-4 h-4" /></span>
                              <div className="min-w-0">
                                <h4 className="text-sm font-bold text-slate-800 leading-tight">{isLab ? "Lab Items" : "Pharmacy Items"}</h4>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 flex-wrap flex-1 min-w-0">
                              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                                + Add New {isLab ? "Lab" : "Medicine"} Amount:
                              </span>
                              <input
                                type="number"
                                value={catItemPrice}
                                onChange={(e) => setCatItemPrice(e.target.value)}
                                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCatItem(); } }}
                                placeholder="Enter amount (₹)"
                                min="0"
                                className={`flex-1 min-w-[160px] bg-white border border-gray-300 rounded-xl px-3 py-3 text-base sm:text-sm font-medium focus:outline-none ${cc.focus}`}
                              />
                              <button
                                type="button"
                                onClick={() => addCatItem()}
                                disabled={!String(catItemPrice).trim()}
                                className={`px-4 py-3 text-xs font-bold text-white rounded-full flex items-center gap-1 disabled:opacity-50 whitespace-nowrap ${cc.btn}`}
                              >
                                <FaPlus className="w-3 h-3" /> Add
                              </button>
                              {isLab && (
                                <button
                                  type="button"
                                  onClick={() => setHcPicker("cat")}
                                  title="Home Collection"
                                  className="px-4 py-3 text-xs font-bold text-purple-700 bg-purple-50 border border-purple-300 hover:bg-purple-100 rounded-full flex items-center gap-1 whitespace-nowrap"
                                >
                                  <FaHome className="w-3.5 h-3.5" /> Collection
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="overflow-x-auto rounded-xl border border-slate-200">
                            <table className="w-full text-xs min-w-[920px]">
                              <thead className="bg-gray-100">
                                <tr>
                                  <th className="whitespace-nowrap px-3 py-2.5 text-center font-bold text-gray-600 w-10">#</th>
                                  <th className="whitespace-nowrap px-3 py-2.5 text-left font-bold text-gray-600">{isLab ? "Lab Name" : "Medicine Name"}</th>
                                  <th className="whitespace-nowrap px-3 py-2.5 text-left font-bold text-gray-600">Amount</th>
                                  <th className="whitespace-nowrap px-3 py-2.5 text-left font-bold text-gray-600">Disc.</th>
                                  <th className="whitespace-nowrap px-3 py-2.5 text-left font-bold text-gray-600">Disc Type</th>
                                  <th className="whitespace-nowrap px-3 py-2.5 text-left font-bold text-gray-600">Payment</th>
                                  <th className="whitespace-nowrap px-3 py-2.5 text-left font-bold text-gray-600">Payment Type</th>
                                  <th className="whitespace-nowrap px-3 py-2.5 text-left font-bold text-gray-600">Status</th>
                                  <th className="whitespace-nowrap px-3 py-2.5 text-left font-bold text-gray-600">Transaction ID</th>
                                  <th className="whitespace-nowrap px-3 py-2.5 text-center font-bold text-red-600 bg-red-50">Due</th>
                                  <th className="whitespace-nowrap px-3 py-2.5 text-center font-bold text-gray-600 w-12">Act</th>
                                </tr>
                              </thead>
                              <tbody>
                                {catItems.length === 0 ? (
                                  <tr>
                                    <td colSpan={11} className="px-3 py-8 text-center text-gray-400 bg-gray-50 text-xs italic">
                                      No {isLab ? "lab" : "medicine"} amounts added yet. Enter amount above and click Add.
                                    </td>
                                  </tr>
                                ) : (
                                  catItems.map((item, i) => (
                                    <tr key={i} className={`border-t border-gray-100 ${cc.row}`}>
                                      <td className="px-3 py-2 text-center">
                                        <span className={`w-6 h-6 inline-flex items-center justify-center rounded-full text-[10px] font-bold ${cc.num}`}>{i + 1}</span>
                                      </td>
                                      <td className="px-3 py-2">
                                        <div className="font-semibold text-slate-700 truncate text-[11px]" title={item.name}>{item.name}</div>
                                      </td>
                                      <td className="px-3 py-2">
                                        <input type="number" min="0" value={item.price || ""} onChange={(e) => updateCatItem(i, { price: Number(e.target.value) || 0 })} className={`w-20 ${inp} ${cc.amt}`} />
                                      </td>
                                      <td className="px-3 py-2">
                                        <input type="number" min="0" placeholder="0" value={item.discount || ""} onChange={(e) => updateCatItem(i, { discount: Number(e.target.value) || 0 })} className={`w-16 ${inp} text-rose-700`} />
                                      </td>
                                      <td className="px-3 py-2">
                                        <select value={item.discountType || "₹"} onChange={(e) => updateCatItem(i, { discountType: e.target.value })} className={sel}>
                                          <option value="₹">₹</option>
                                          <option value="%">%</option>
                                        </select>
                                      </td>
                                      <td className="px-3 py-2">
                                        <input type="number" min="0" placeholder="0" value={item.paidAmount || ""} onChange={(e) => updateCatItem(i, { paidAmount: Number(e.target.value) || 0 })} className={`w-20 ${inp} text-emerald-700`} />
                                      </td>
                                      <td className="px-3 py-2">
                                        <select value={item.paymentMode || ""} onChange={(e) => updateCatItem(i, { paymentMode: e.target.value })} className={sel}>
                                          <option value="">Choose Payment Type</option>
                                          {ITEM_PAYMENT_MODE_OPTIONS.filter((o) => o.value !== "N/A").map((o) => (<option key={o.value} value={o.value}>{o.label}</option>))}
                                        </select>
                                      </td>
                                      <td className="px-3 py-2 text-center">
                                        <span className={`inline-flex items-center justify-center w-full px-2 py-1.5 text-[10px] font-bold border rounded ${item.paymentStatus === "Paid" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : item.paymentStatus === "Partial" ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-red-50 text-red-700 border-red-200"}`}>
                                          {item.paymentStatus || "Due"}
                                        </span>
                                      </td>
                                      <td className="px-3 py-2">
                                        {item.paymentMode === "Online" || item.paymentMode === "Credit Card" ? (
                                          <input type="text" placeholder="Txn ID" value={item.transactionId || ""} onChange={(e) => updateCatItem(i, { transactionId: e.target.value })} className={`w-full ${inp} font-semibold`} />
                                        ) : (
                                          <span className="text-[10px] text-gray-400 italic block text-center">—</span>
                                        )}
                                      </td>
                                      <td className="px-3 py-2 text-center bg-red-50/50">
                                        <span className={`font-bold ${item.dueAmount > 0 ? "text-red-600" : "text-gray-400"}`}>₹{item.dueAmount || 0}</span>
                                      </td>
                                      <td className="px-3 py-2 text-center">
                                        <button type="button" onClick={() => removeCatItem(i)} className="p-1.5 rounded-full text-red-400 hover:text-red-600 hover:bg-red-50">
                                          <FaMinusCircle className="w-3.5 h-3.5" />
                                        </button>
                                      </td>
                                    </tr>
                                  ))
                                )}
                              </tbody>
                              {catItems.length > 0 && (
                                <tfoot className={`border-t-2 ${cc.foot}`}>
                                  <tr>
                                    <td colSpan={2} className={`px-3 py-2.5 text-right text-[11px] font-bold uppercase ${cc.footText}`}>Total:</td>
                                    <td className="px-3 py-2.5"><span className={`text-sm font-extrabold ${cc.footText}`}>₹{sumOf("price")}</span></td>
                                    <td className="px-3 py-2.5"><span className="text-sm font-extrabold text-rose-700">₹{Math.round(sumOf("price") - sum.total)}</span></td>
                                    <td className="px-3 py-2.5"></td>
                                    <td className="px-3 py-2.5 text-left"><span className="text-sm font-extrabold text-emerald-700">₹{sum.paidTotal}</span></td>
                                    <td className="px-3 py-2.5 text-left"><span className="text-[11px] font-extrabold text-gray-700 whitespace-nowrap">{catItems.map((x) => x.paymentMode).filter(Boolean).join("/")}</span></td>
                                    <td colSpan={2} className="px-3 py-2.5"></td>
                                    <td className="px-3 py-2.5 text-center bg-red-100/50"><span className="text-sm font-extrabold text-red-600">₹{sumOf("dueAmount")}</span></td>
                                    <td className="px-3 py-2.5"></td>
                                  </tr>
                                </tfoot>
                              )}
                            </table>
                          </div>
                        </div>
                      );
                    })()}

                    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                      <div className="flex flex-col items-start gap-2 flex-shrink-0 sm:w-40">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-9 h-9 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0"><FaShareAlt className="w-4 h-4" /></span>
                          <div className="min-w-0">
                            <h4 className="text-sm font-bold text-slate-800 leading-tight">Referred By</h4>
                          </div>
                        </div>
                        {isEditMode && (formData.referredByCustomer || formData.referredByDoctor || formData.referralCustomerId || formData.referralDoctorId) && (
                          <button type="button" onClick={handleRemoveReferral} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 flex-shrink-0">
                            <FaTimes className="w-2.5 h-2.5" /> Remove Referral
                          </button>
                        )}
                        {isEditMode && formData.removeReferral && !(formData.referredByCustomer || formData.referredByDoctor || formData.referralCustomerId || formData.referralDoctorId) && (
                          <span className="text-[11px] font-semibold text-red-600 flex-shrink-0">Referral will be removed on Update</span>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-2 sm:gap-4 flex-1 min-w-0">
                        <div className="relative pr-[4.25rem]">
                          <button type="button" onClick={handleAddCustomerReferral} className="absolute right-0 top-[22px] -translate-y-1/2 z-10 inline-flex items-center gap-0.5 px-2 py-1 rounded-full text-[10px] font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200">
                            <FaPlus className="w-2 h-2" /> Add
                          </button>
                          <select value={formData.referralCustomerId} onChange={(e) => {
                            const id = e.target.value;
                            if (id) { const c = referralContacts.find((x) => x._id === id && x.referralType === "customer"); if (c) handleReferralCustomerSelect(c); }
                            else {
                              setFormData((p) => ({ ...p, referredByCustomer: "", referralCustomerId: "", offerApplied: null }));
                              setSelectedCustomerOffers([]); setSelectedOfferId(""); setAppliedOffer(null);
                            }
                          }} className="w-full border rounded-xl pl-3 pr-3 py-3 text-base sm:text-sm font-medium bg-white border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none">
                            <option value="">-- Select Customer --</option>
                            {referralContacts.filter((c) => c.referralType === "customer").map((c) => (
                              <option key={c._id} value={c._id}>{c.customerName || "N/A"} {c.customerPhone ? `(${c.customerPhone})` : ""}</option>
                            ))}
                          </select>
                          {formData.referredByCustomer && (
                            <div className="mt-2 text-xs text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200 flex items-center gap-1.5">
                              <FaUserFriends className="text-blue-500 text-[10px]" />
                              <span className="font-medium truncate">{formData.referredByCustomer}</span>
                            </div>
                          )}

                          {formData.referralCustomerId && selectedCustomerOffers.length > 0 && (
                            <div className="mt-3 p-3 bg-amber-50 rounded-lg border border-amber-200">
                              <label className="block text-[10px] font-bold text-amber-700 uppercase mb-1.5 flex items-center gap-1.5">
                                <FaGift className="text-amber-600" /> Apply Offer (Optional)
                              </label>
                              <select value={selectedOfferId} onChange={(e) => {
                                const offerId = e.target.value;
                                setSelectedOfferId(offerId);
                                if (offerId) {
                                  const offer = selectedCustomerOffers.find((o) => o._id === offerId);
                                  if (offer) {
                                    setAppliedOffer(offer);
                                    const offerNameLower = (offer.offerName || "").trim().toLowerCase();
                                    let matchedService = services.find((s) => (s.name || "").trim().toLowerCase() === offerNameLower);
                                    if (!matchedService && offerNameLower) {
                                      matchedService = services.find((s) => {
                                        const svcName = (s.name || "").trim().toLowerCase();
                                        return (svcName.includes(offerNameLower) || offerNameLower.includes(svcName));
                                      });
                                    }
                                    let newServiceItems = formData.serviceItems;
                                    if (matchedService) {
                                      newServiceItems = [...formData.serviceItems, { ...matchedService, custom: false }];
                                      showToast(`✅ Offer applied & service "${matchedService.name}" (₹${matchedService.price}) auto-added!`, "success");
                                    } else {
                                      showToast(`Congratulations! ${offer.offerName} Applied Successfully 🎉`, "success");
                                    }
                                    setFormData((prev) => ({
                                      ...prev, serviceItems: newServiceItems,
                                      offerApplied: {
                                        referralContactId: prev.referralCustomerId,
                                        offerId: offer._id, offerName: offer.offerName,
                                        offerAmount: Number(offer.offerAmount) || 0,
                                      },
                                    }));
                                  }
                                } else { setAppliedOffer(null); setFormData((prev) => ({ ...prev, offerApplied: null })); }
                              }} className="w-full bg-white border border-amber-300 rounded-lg px-3 py-3 text-base sm:text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none">
                                {/* ✅ YAHAN CHANGE HUA HAI */}
                                <option value="">
                                  {selectedCustomerOffers.length > 0 ? "✨ Offers Available - Please Select" : "-- No Offers Available --"}
                                </option>
                                {selectedCustomerOffers.map((o) => (
                                  <option key={o._id} value={o._id}>
                                    {o.offerName} — {o.offerUnit === "₹" ? `₹${o.offerAmount}` : `${o.offerAmount}%`} OFF
                                  </option>
                                ))}
                              </select>
                              {appliedOffer && (
                                <div className="mt-2 flex items-center justify-between bg-white px-3 py-2 rounded border border-amber-300">
                                  <span className="text-xs font-semibold text-amber-800 flex items-center gap-1">
                                    <FaGift className="text-amber-600" /> {appliedOffer.offerName}
                                  </span>
                                  <span className="text-sm font-extrabold text-amber-900">− ₹{appliedOffer.offerAmount}</span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="relative pr-[4.25rem]">
                          <button type="button" onClick={handleAddDoctorReferral} className="absolute right-0 top-[22px] -translate-y-1/2 z-10 inline-flex items-center gap-0.5 px-2 py-1 rounded-full text-[10px] font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200">
                            <FaPlus className="w-2 h-2" /> Add
                          </button>
                          {catMode === "lab" ? (
                            (() => {
                              // Lab: koi na koi doctor refer karta hi hai — default "Self"
                              const refName = (formData.referredByDoctor || "").trim();
                              const matchedDoc = refName ? doctors.find((x) => x.name === refName) : null;
                              const hasCustRef = !!(formData.referredByCustomer || formData.referralCustomerId);
                              const isSelf = (!refName && !hasCustRef) || refName.toLowerCase() === "self";
                              const labDocValue = formData.referralDoctorId
                                ? formData.referralDoctorId
                                : (!refName && hasCustRef) ? "__none__"
                                  : isSelf ? "__self__" : matchedDoc ? `doc:${matchedDoc._id || matchedDoc.id}` : "__current__";
                              const contactDoctors = referralContacts.filter((c) => c.referralType === "doctor");
                              return (
                                <select
                                  value={labDocValue}
                                  onChange={(e) => {
                                    const v = e.target.value;
                                    if (v === "__self__") { setFormData((p) => ({ ...p, referredByDoctor: "", referralDoctorId: "" })); return; }
                                    if (v === "__current__" || v === "__none__") return;
                                    if (v.startsWith("doc:")) {
                                      const d = doctors.find((x) => (x._id || x.id) === v.slice(4));
                                      if (d) {
                                        const dc = findDoctorContactByName(d.name);
                                        if (dc) handleReferralDoctorSelect(dc);
                                        else setFormData((p) => ({ ...p, referredByDoctor: d.name || "", referralDoctorId: "" }));
                                      }
                                      return;
                                    }
                                    const c = referralContacts.find((x) => x._id === v && x.referralType === "doctor");
                                    if (c) handleReferralDoctorSelect(c);
                                  }}
                                  className="w-full border rounded-xl pl-3 pr-3 py-3 text-base sm:text-sm font-medium bg-white border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none"
                                >
                                  {labDocValue === "__none__"
                                    ? <option value="__none__">-- Select Doctor --</option>
                                    : <option value="__self__">Self</option>}
                                  {labDocValue === "__none__" && <option value="__self__">Self</option>}
                                  {labDocValue === "__current__" && <option value="__current__">{refName}</option>}
                                  {contactDoctors.length > 0 && (
                                    <optgroup label="Referral Doctors">
                                      {contactDoctors.map((c) => (
                                        <option key={c._id} value={c._id}>{c.doctorName || "N/A"} {c.doctorSpecialization ? `(${c.doctorSpecialization})` : ""}</option>
                                      ))}
                                    </optgroup>
                                  )}
                                  {doctors.length > 0 && (
                                    <optgroup label="All Doctors">
                                      {doctors.map((d) => (
                                        <option key={`doc-${d._id || d.id}`} value={`doc:${d._id || d.id}`}>{d.name || "Doctor"}{d.specialization ? ` (${d.specialization})` : ""}</option>
                                      ))}
                                    </optgroup>
                                  )}
                                </select>
                              );
                            })()
                          ) : (
                            (() => {
                              const contactDoctors = referralContacts.filter((c) => c.referralType === "doctor");
                              const matchedDoc = formData.referredByDoctor && !formData.referralDoctorId
                                ? doctors.find((x) => (x.name || "").trim().toLowerCase() === (formData.referredByDoctor || "").trim().toLowerCase())
                                : null;
                              const currentVal = formData.referralDoctorId
                                ? formData.referralDoctorId
                                : matchedDoc
                                  ? `doc:${matchedDoc._id || matchedDoc.id}`
                                  : "";

                              return (
                                <select
                                  value={currentVal}
                                  onChange={(e) => {
                                    const v = e.target.value;
                                    if (!v) {
                                      setFormData((p) => ({ ...p, referredByDoctor: "", referralDoctorId: "" }));
                                      return;
                                    }
                                    if (v.startsWith("doc:")) {
                                      const d = doctors.find((x) => String(x._id || x.id) === v.slice(4));
                                      if (d) {
                                        const dc = findDoctorContactByName(d.name);
                                        if (dc) handleReferralDoctorSelect(dc);
                                        else setFormData((p) => ({
                                          ...p,
                                          referredByDoctor: d.name || "",
                                          referralDoctorId: "",
                                          removeReferral: false,
                                        }));
                                      }
                                      return;
                                    }
                                    const c = referralContacts.find((x) => x._id === v && x.referralType === "doctor");
                                    if (c) handleReferralDoctorSelect(c);
                                  }}
                                  className="w-full border rounded-xl pl-3 pr-3 py-3 text-base sm:text-sm font-medium bg-white border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none"
                                >
                                  <option value="">-- Select Doctor --</option>
                                  {contactDoctors.length > 0 && (
                                    <optgroup label="Referral Doctors">
                                      {contactDoctors.map((c) => (
                                        <option key={c._id} value={c._id}>
                                          {c.doctorName || "N/A"} {c.doctorSpecialization ? `(${c.doctorSpecialization})` : ""}
                                        </option>
                                      ))}
                                    </optgroup>
                                  )}
                                  {doctors.length > 0 && (
                                    <optgroup label="All Doctors">
                                      {doctors.map((d) => (
                                        <option key={`doc-${d._id || d.id}`} value={`doc:${d._id || d.id}`}>
                                          {d.name || "Doctor"}{d.specialization ? ` (${d.specialization})` : ""}
                                        </option>
                                      ))}
                                    </optgroup>
                                  )}
                                </select>
                              );
                            })()
                          )}
                          {formData.referredByDoctor && (
                            <div className="mt-2 text-xs text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-200 flex items-center gap-1.5">
                              <FaUserMdIcon className="text-indigo-500 text-[10px]" />
                              <span className="font-medium truncate">{formData.referredByDoctor}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {(isEditMode || formData.doctorConsultation) && (
                      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                        <div className="flex items-center gap-3 flex-shrink-0 sm:w-40">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-9 h-9 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center flex-shrink-0"><FaNotesMedical className="w-4 h-4" /></span>
                            <div className="min-w-0">
                              <h4 className="text-sm font-bold text-slate-800 leading-tight">Symptoms</h4>
                            </div>
                          </div>
                        </div>
                        <textarea name="reason" value={formData.reason} onChange={handleInputChange} rows={2} className="flex-1 min-w-0 w-full border rounded-xl px-3 py-3 text-base sm:text-sm font-medium resize-none bg-white border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none" placeholder="Enter reason or symptoms" />
                      </div>
                    )}

                    {!catMode && !isEditMode && (clinicMode || formData.doctorConsultation) && (() => {
                      const fin = computeFinancials(formData.serviceItems, {
                        labTotal: 0, medicineTotal: 0,
                        referralCommission: formData.referralCommission,
                        discount: formData.discount, discountType: formData.discountType,
                        partialAmount: formData.paymentType ? formData.partialAmount : 0,
                        offerAmount: appliedOffer?.offerAmount || 0,
                      });
                      const baseInp = "w-full h-11 rounded-xl border px-3.5 text-sm font-medium transition-all focus:outline-none";
                      const okInp = "bg-white border-slate-300 text-slate-800 placeholder:text-slate-400";
                      const lblCls = "block text-[11px] font-semibold uppercase tracking-wide mb-1.5";
                      const overPay = Number(formData.partialAmount) > fin.finalPayable && fin.finalPayable > 0;
                      const paid = Math.round(fin.parsedPartial || 0);
                      const statusStyle =
                        fin.paymentStatus === "Paid"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : fin.paymentStatus === "Partial"
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-red-50 text-red-700 border-red-200";
                      return (
                        <div
                          className="rounded-2xl border border-slate-200 bg-white shadow-sm p-4 sm:p-5"
                          onKeyDown={(e) => { if (e.key === "Enter" && e.target.tagName === "INPUT") e.preventDefault(); }}
                        >
                          <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-100">
                            <span className="w-9 h-9 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center flex-shrink-0"><FaMoneyBillWave className="w-4 h-4" /></span>
                            <h4 className="text-sm font-bold text-slate-800 leading-tight">Payment Details</h4>
                          </div>

                          {/* ✅ Validity note: free revisit (consultation validity active) */}
                          {consultFree && consultFree.free && consultFree.doctorId === formData.doctorId && (() => {
                            const fmtD = (v) => String(v || "").split("-").reverse().join("/");
                            return (
                              <div className="mb-4 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                                <span className="mt-0.5 w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0"><FiCheckCircle className="w-4 h-4" /></span>
                                <div className="text-xs leading-relaxed text-emerald-900">
                                  <p className="font-bold text-sm m-0 text-emerald-800">Consultation validity is active</p>
                                  <p className="m-0 mt-0.5">
                                    This patient already has a valid consultation
                                    {consultFree.paidDoctor ? <> with <span className="font-bold">{consultFree.paidDoctor}</span></> : null}
                                    {consultFree.paidOn ? <> (paid on <span className="font-bold">{fmtD(consultFree.paidOn)}</span>)</> : null}, valid until <span className="font-bold">{fmtD(consultFree.validUntil)}</span>.
                                    This visit will be booked as a follow-up review with a consultation fee of <span className="font-bold">₹0</span>.
                                  </p>
                                </div>
                              </div>
                            );
                          })()}

                          <div className="grid grid-cols-1 gap-4">
                            {/* ───── TOP (full row) : PAYMENT FIELDS ───── */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                              <div>
                                <label className={`${lblCls} text-amber-700`}>Enter Amount</label>
                                <div className="relative">
                                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-semibold pointer-events-none">₹</span>
                                  <input
                                    type="number"
                                    name="partialAmount"
                                    value={formData.partialAmount}
                                    onChange={(e) => {
                                      partialTouchedRef.current = true;
                                      handleInputChange(e);
                                      const val = Number(e.target.value);
                                      if (val > fin.finalPayable && fin.finalPayable > 0) {
                                        showToast("Amount received is greater than payable amount. Please cross-check.", "error");
                                      }
                                    }}
                                    placeholder="0 for Due"
                                    min="0"
                                    className={`${baseInp} pl-8 ${overPay ? "bg-red-50 text-red-700 border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-500/10" : `${okInp} focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10`}`}
                                  />
                                </div>
                                {overPay && <p className="text-[10px] text-red-600 font-bold mt-1">Exceeds payable amount!</p>}
                              </div>
                              <div>
                                <label className={`${lblCls} text-slate-600`}>Payment Mode</label>
                                <select
                                  name="paymentType"
                                  value={formData.paymentType || ""}
                                  onChange={handleInputChange}
                                  className={`${baseInp} ${okInp} focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10`}
                                >
                                  <option value="">Select Mode</option>
                                  {PAYMENT_TYPE_OPTIONS.map((o) => (<option key={o.value} value={o.value}>{o.label}</option>))}
                                </select>
                              </div>

                              <div>
                                <label className={`${lblCls} text-purple-700`}>Discount</label>
                                <input
                                  type="number"
                                  name="discount"
                                  value={appliedOffer ? appliedOffer.offerAmount : formData.discount}
                                  onChange={handleInputChange}
                                  disabled={!!appliedOffer}
                                  placeholder={formData.discountType === "%" ? "Enter %" : "Enter amount"}
                                  min="0"
                                  max={formData.discountType === "%" ? "100" : undefined}
                                  className={`${baseInp} ${appliedOffer ? "bg-slate-100 text-slate-500 cursor-not-allowed border-slate-200" : `${okInp} focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10`}`}
                                />
                              </div>
                              <div>
                                <label className={`${lblCls} text-purple-700`}>Discount Type</label>
                                <select
                                  name="discountType"
                                  value={appliedOffer ? (appliedOffer.offerUnit === "%" ? "%" : "₹") : formData.discountType}
                                  onChange={handleInputChange}
                                  disabled={!!appliedOffer}
                                  className={`${baseInp} ${appliedOffer ? "bg-slate-100 text-slate-500 cursor-not-allowed border-slate-200" : `${okInp} focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10`}`}
                                >
                                  {DISCOUNT_TYPE_OPTIONS.map((o) => (<option key={o.value} value={o.value}>{o.label}</option>))}
                                </select>
                              </div>

                              {(formData.paymentType === "online" || formData.paymentType === "card") && (
                                <div className="sm:col-span-2 lg:col-span-4">
                                  <label className={`${lblCls} text-blue-700 flex items-center gap-1`}><FaCreditCard className="w-2.5 h-2.5" /> Transaction ID</label>
                                  <input
                                    type="text"
                                    name="transactionId"
                                    value={formData.transactionId || ""}
                                    onChange={handleInputChange}
                                    placeholder="Enter Transaction ID"
                                    className={`${baseInp} ${okInp} focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10`}
                                  />
                                </div>
                              )}
                            </div>

                            {/* ───── BOTTOM (full row) : BILL SUMMARY ───── */}
                            <div className="rounded-2xl border border-slate-200 bg-white shadow-md overflow-hidden flex flex-col">
                              <div className="px-4 py-2.5 bg-gradient-to-r from-slate-800 to-slate-700 text-white flex items-center justify-between">
                                <span className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-2">
                                  <span className="w-6 h-6 rounded-md bg-white/15 flex items-center justify-center"><FaFileInvoiceDollar className="w-3 h-3" /></span>
                                  Bill Summary
                                </span>
                                <span className={`text-[10px] font-extrabold uppercase tracking-wider border px-2.5 py-0.5 rounded-full ${formData.paymentType ? statusStyle : "bg-slate-100 text-slate-500 border-slate-200"}`}>
                                  {!formData.paymentType ? "Select Mode" : (fin.paymentStatus === "Paid" ? "✓ Paid" : fin.paymentStatus)}
                                </span>
                              </div>

                              <div className="px-4 py-2.5 text-xs flex-1 bg-gradient-to-b from-slate-50 to-white flex flex-col justify-center gap-2">
                                {formData.serviceItems.length === 0 ? (
                                  <div className="text-center text-[11px] font-medium text-slate-400 italic">
                                    {clinicMode ? "No services added yet" : "Select a doctor to add the consultation fee"}
                                  </div>
                                ) : (
                                  <div className="flex flex-wrap gap-1.5">
                                    {formData.serviceItems.map((svc, idx) => (
                                      <span key={`${svc._id || svc.name}-${idx}`} className="inline-flex items-center gap-1.5 pl-2.5 pr-2 py-1 rounded-full bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 text-[11px] font-semibold text-blue-800">
                                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
                                        <span className="truncate max-w-[160px]">{svc.name}</span>
                                        <span className="font-extrabold text-emerald-600">₹{svc.price || 0}</span>
                                        {!svc.isDoctorConsultation && (
                                          <button type="button" onClick={() => handleRemoveServiceItem(svc._id)} className="text-red-400 hover:text-red-600" title="Remove">
                                            <FaMinusCircle className="w-3 h-3" />
                                          </button>
                                        )}
                                      </span>
                                    ))}
                                  </div>
                                )}
                                <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                                  <span className="flex items-center gap-2 text-slate-500 text-[11px] font-semibold uppercase tracking-wide">Subtotal <b className="text-slate-900 text-sm">₹{fin.subtotal}</b></span>
                                  {fin.discountAmount > 0 && (
                                    <span className="flex items-center gap-2 text-red-600 text-[11px] font-semibold"><FaPercent className="w-2.5 h-2.5" /> Discount {formData.discountType === "%" ? `(${formData.discount}%)` : ""} <b className="text-sm">− ₹{Math.round(fin.discountAmount)}</b></span>
                                  )}
                                  {fin.offerDeduction > 0 && (
                                    <span className="flex items-center gap-2 text-amber-700 text-[11px] font-semibold"><FaGift className="w-2.5 h-2.5" /> Offer <b className="text-sm">− ₹{Math.round(fin.offerDeduction)}</b></span>
                                  )}
                                </div>
                              </div>

                              <div className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 via-emerald-600 to-teal-600 text-white flex items-center justify-between">
                                <span className="text-[11px] font-bold uppercase tracking-wider opacity-90">Payable Amount</span>
                                <span className="text-2xl font-extrabold tracking-tight leading-none">{fin.finalPayable > 0 ? `₹${Math.round(fin.finalPayable)}` : "—"}</span>
                              </div>
                              <div className="grid grid-cols-2 gap-2 p-2.5 bg-slate-50 border-t border-slate-200">
                                <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1.5 flex items-center justify-between">
                                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Paid</span>
                                  <span className="text-base font-extrabold text-emerald-700">{formData.paymentType ? `₹${paid}` : "—"}</span>
                                </div>
                                <div className={`rounded-lg border px-3 py-1.5 flex items-center justify-between ${fin.balanceAmount > 0 ? "bg-red-50 border-red-200" : "bg-slate-100 border-slate-200"}`}>
                                  <span className={`text-[10px] font-bold uppercase tracking-wider ${fin.balanceAmount > 0 ? "text-red-600" : "text-slate-400"}`}>Due</span>
                                  <span className={`text-base font-extrabold ${fin.balanceAmount > 0 ? "text-red-700" : "text-slate-400"}`}>{formData.paymentType ? `₹${Math.round(fin.balanceAmount)}` : "—"}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                    {!catMode && isEditMode && (
                      <div className={`rounded-2xl border shadow-sm p-4 sm:p-5 ${isEditMode ? "bg-gray-50 border-gray-300" : "bg-white border-slate-200"}`}>
                        <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-9 h-9 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center flex-shrink-0"><FaMoneyBillWave className="w-4 h-4" /></span>
                            <div className="min-w-0">
                              <h4 className="text-sm font-bold text-slate-800 leading-tight">Payment Details</h4>
                              <p className="text-[11px] text-slate-500 leading-tight mt-0.5">Amount, mode, discount and balance</p>
                            </div>
                          </div>
                          {isEditMode && !isAdmin && <span className="ml-2 inline-flex items-center gap-1 text-[10px] bg-amber-100 text-amber-700 px-2 py-0.5 rounded border border-amber-200"><FaLock /> Amount Locked</span>}
                        </div>

                        {(() => {
                          const matchB = getMatchingBooking({ phone: formData.phone, name: formData.name, _id: formData.bookingId });
                          // 👇 Agar edit mode nahi hai, toh purana labTotal/medicineTotal 0 hi rahega
                          const labTotal = (editingId && matchB) ? Number(matchB.labTotal) || 0 : 0;
                          const medicineTotal = (editingId && matchB) ? Number(matchB.medicineTotal) || 0 : 0;

                          const fin = computeFinancials(formData.serviceItems, {
                            labTotal, medicineTotal,
                            referralCommission: formData.referralCommission,
                            discount: formData.discount, discountType: formData.discountType,
                            partialAmount: formData.partialAmount,
                            offerAmount: appliedOffer?.offerAmount || 0,
                          });

                          const baseInp = "w-full h-11 rounded-xl border px-3.5 text-sm font-medium transition-all focus:outline-none";
                          const okInp = "bg-white border-slate-300 text-slate-800 placeholder:text-slate-400";
                          const offInp = "bg-slate-100 text-slate-500 cursor-not-allowed border-slate-200";
                          const lblCls = "block text-[11px] font-semibold uppercase tracking-wide mb-1.5";
                          const itemCount = formData.serviceItems.length + (labTotal > 0 ? 1 : 0) + (medicineTotal > 0 ? 1 : 0);
                          const overPay = !isEditMode && Number(formData.partialAmount) > fin.finalPayable && fin.finalPayable > 0;
                          const statusStyle =
                            fin.paymentStatus === "Paid"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : fin.paymentStatus === "Partial"
                                ? "bg-amber-50 text-amber-700 border-amber-200"
                                : "bg-red-50 text-red-700 border-red-200";

                          return (
                            <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
                              {/* ───── LEFT : BILL SUMMARY ───── */}
                              <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-slate-50/70 overflow-hidden flex flex-col">
                                <div className="px-4 py-3 bg-slate-100/80 border-b border-slate-200 flex items-center justify-between">
                                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                                    <FaFileInvoiceDollar className="w-3 h-3 text-slate-500" /> Bill Summary
                                  </span>
                                  <span className="text-[10px] font-semibold text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded-full">
                                    {itemCount} item{itemCount !== 1 ? "s" : ""}
                                  </span>
                                </div>

                                <div className="p-4 space-y-2.5 text-xs flex-1">
                                  {itemCount === 0 && (
                                    <div className="py-6 text-center text-[11px] font-medium text-slate-400 italic">
                                      No services added yet
                                    </div>
                                  )}

                                  {formData.serviceItems.length > 0 && (
                                    <div>
                                      <div className="flex items-center gap-1.5 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-blue-700">
                                        <FaClinicMedical className="w-3 h-3" /> Clinic Services
                                      </div>
                                      <div className="space-y-1">
                                        {formData.serviceItems.map((svc, idx) => (
                                          <div key={idx} className="flex justify-between items-center gap-3 px-2.5 py-1.5 rounded-lg bg-white border border-slate-100">
                                            <span className="text-slate-700 text-[11px] font-medium truncate">{svc.name}</span>
                                            <span className="font-bold text-slate-800 text-[11px] whitespace-nowrap">₹{svc.price || 0}</span>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  {labTotal > 0 && (
                                    <div className="flex justify-between items-center px-2.5 py-1.5 rounded-lg bg-purple-50 border border-purple-100">
                                      <span className="text-purple-700 text-[11px] font-semibold flex items-center gap-1.5"><FaFlask className="w-3 h-3" /> Lab Total</span>
                                      <span className="font-bold text-purple-700 text-[11px]">₹{labTotal}</span>
                                    </div>
                                  )}
                                  {medicineTotal > 0 && (
                                    <div className="flex justify-between items-center px-2.5 py-1.5 rounded-lg bg-green-50 border border-green-100">
                                      <span className="text-green-700 text-[11px] font-semibold flex items-center gap-1.5"><FaPills className="w-3 h-3" /> Pharmacy Total</span>
                                      <span className="font-bold text-green-700 text-[11px]">₹{medicineTotal}</span>
                                    </div>
                                  )}

                                  <div className="pt-2.5 mt-1 border-t border-dashed border-slate-300 space-y-1.5">
                                    <div className="flex justify-between items-center">
                                      <span className="text-slate-600 text-[11px] font-semibold uppercase tracking-wide">Subtotal</span>
                                      <span className="font-bold text-slate-900 text-xs">₹{fin.subtotal}</span>
                                    </div>
                                    {fin.discountAmount > 0 && (
                                      <div className="flex justify-between items-center">
                                        <span className="text-red-600 text-[11px] font-semibold flex items-center gap-1"><FaPercent className="w-2.5 h-2.5" /> Discount {formData.discountType === "%" ? `(${formData.discount}%)` : ""}</span>
                                        <span className="font-bold text-red-600 text-xs">− ₹{Math.round(fin.discountAmount)}</span>
                                      </div>
                                    )}
                                    {fin.offerDeduction > 0 && (
                                      <div className="flex justify-between items-center">
                                        <span className="text-amber-700 text-[11px] font-semibold flex items-center gap-1"><FaGift className="w-2.5 h-2.5" /> Offer ({appliedOffer?.offerName})</span>
                                        <span className="font-bold text-amber-700 text-xs">− ₹{Math.round(fin.offerDeduction)}</span>
                                      </div>
                                    )}
                                  </div>
                                </div>

                                <div className="px-4 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white flex items-center justify-between">
                                  <span className="text-[11px] font-bold uppercase tracking-wider">Payable Amount</span>
                                  <span className="text-xl font-extrabold">{fin.finalPayable > 0 ? `₹${Math.round(fin.finalPayable)}` : "—"}</span>
                                </div>
                              </div>

                              {/* ───── RIGHT : PAYMENT FIELDS ───── */}
                              <div className="lg:col-span-3 flex flex-col gap-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                  <div>
                                    <label className={`${lblCls} text-amber-700`}>Amount Received</label>
                                    <div className="relative">
                                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-semibold pointer-events-none">₹</span>
                                      <input
                                        type="number"
                                        name="partialAmount"
                                        value={formData.partialAmount}
                                        onChange={(e) => {
                                          handleInputChange(e);
                                          const val = Number(e.target.value);
                                          if (val > fin.finalPayable && fin.finalPayable > 0 && !isEditMode) {
                                            showToast("Amount received is greater than payable amount. Please cross-check.", "error");
                                          }
                                        }}
                                        disabled={isEditMode}
                                        placeholder="0 for Due"
                                        min="0"
                                        className={`${baseInp} pl-8 ${isEditMode
                                          ? offInp
                                          : overPay
                                            ? "bg-red-50 text-red-700 border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
                                            : `${okInp} focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10`
                                          }`}
                                      />
                                    </div>
                                    {overPay && (
                                      <p className="text-[10px] text-red-600 font-bold mt-1">Exceeds payable amount!</p>
                                    )}
                                  </div>

                                  <div>
                                    <label className={`${lblCls} text-slate-600`}>Payment Mode</label>
                                    <select
                                      name="paymentType"
                                      value={formData.paymentType || ""}
                                      onChange={handleInputChange}
                                      disabled={isEditMode}
                                      className={`${baseInp} ${isEditMode ? offInp : `${okInp} focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10`}`}
                                    >
                                      <option value="">Select Mode</option>
                                      {PAYMENT_TYPE_OPTIONS.map((o) => (
                                        <option key={o.value} value={o.value}>{o.label}</option>
                                      ))}
                                    </select>
                                  </div>

                                  <div>
                                    <label className={`${lblCls} text-purple-700`}>Discount</label>
                                    <input
                                      type="number"
                                      name="discount"
                                      value={appliedOffer ? appliedOffer.offerAmount : formData.discount}
                                      onChange={handleInputChange}
                                      disabled={isEditMode || !!appliedOffer}
                                      placeholder={formData.discountType === "%" ? "Enter %" : "Enter amount"}
                                      min="0"
                                      max={formData.discountType === "%" ? "100" : undefined}
                                      className={`${baseInp} ${(isEditMode || !!appliedOffer) ? offInp : `${okInp} focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10`}`}
                                    />
                                  </div>

                                  <div>
                                    <label className={`${lblCls} text-purple-700`}>Discount Type</label>
                                    <select
                                      name="discountType"
                                      value={appliedOffer ? (appliedOffer.offerUnit === "%" ? "%" : "₹") : formData.discountType}
                                      onChange={handleInputChange}
                                      disabled={isEditMode || !!appliedOffer}
                                      className={`${baseInp} ${(isEditMode || !!appliedOffer) ? offInp : `${okInp} focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10`}`}
                                    >
                                      {DISCOUNT_TYPE_OPTIONS.map((o) => (<option key={o.value} value={o.value}>{o.label}</option>))}
                                    </select>
                                  </div>

                                  <div>
                                    <label className={`${lblCls} text-red-700`}>Due Amount</label>
                                    <input
                                      type="number"
                                      value={Math.round(fin.balanceAmount)}
                                      readOnly
                                      className={`${baseInp} font-bold bg-red-50 text-red-700 border-red-200 cursor-not-allowed`}
                                    />
                                  </div>

                                  {(formData.paymentType === "online" || formData.paymentType === "card") && (
                                    <div>
                                      <label className={`${lblCls} text-blue-700 flex items-center gap-1`}><FaCreditCard className="w-2.5 h-2.5" /> Transaction ID</label>
                                      <input
                                        type="text"
                                        name="transactionId"
                                        value={formData.transactionId || ""}
                                        onChange={handleInputChange}
                                        disabled={isEditMode}
                                        placeholder="Enter Transaction ID"
                                        className={`${baseInp} ${isEditMode ? offInp : `${okInp} focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10`}`}
                                      />
                                    </div>
                                  )}
                                </div>

                                {/* STATUS TILES */}
                                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
                                  <div className="grid grid-cols-3 gap-2.5">
                                    <div className="rounded-xl bg-white border border-slate-200 px-3 py-2.5 text-center">
                                      <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Total Payable</div>
                                      <div className="text-sm font-extrabold text-slate-900 mt-0.5">{fin.finalPayable > 0 ? `₹${Math.round(fin.finalPayable)}` : "—"}</div>
                                    </div>
                                    <div className="rounded-xl bg-white border border-emerald-200 px-3 py-2.5 text-center">
                                      <div className="text-[9px] font-bold uppercase tracking-wider text-emerald-600">Receiving</div>
                                      <div className="text-sm font-extrabold text-emerald-700 mt-0.5">{fin.parsedPartial > 0 ? `₹${Math.round(fin.parsedPartial)}` : "—"}</div>
                                    </div>
                                    <div className={`rounded-xl bg-white border px-3 py-2.5 text-center ${fin.balanceAmount > 0 ? "border-red-200" : "border-emerald-200"}`}>
                                      <div className={`text-[9px] font-bold uppercase tracking-wider ${fin.balanceAmount > 0 ? "text-red-600" : "text-emerald-600"}`}>{fin.balanceAmount > 0 ? "Balance" : "Status"}</div>
                                      <div className={`text-sm font-extrabold mt-0.5 ${fin.balanceAmount > 0 ? "text-red-700" : "text-emerald-700"}`}>{fin.balanceAmount > 0 ? `₹${Math.round(fin.balanceAmount)}` : "✓ Fully Paid"}</div>
                                    </div>
                                  </div>
                                  <div className={`mt-2.5 flex items-center justify-between rounded-xl border px-3.5 py-2 ${statusStyle}`}>
                                    <span className="text-[11px] font-semibold">Payment Status</span>
                                    <span className="text-xs font-extrabold uppercase tracking-wider">{fin.paymentStatus}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    )}

                    {catMode && (() => {
                      const { isLab, total, paidTotal, fin } = getCatSummary();
                      const statusStyle = fin.paymentStatus === "Paid"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : fin.paymentStatus === "Partial"
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : "bg-red-50 text-red-700 border-red-200";
                      return (
                        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                          <div className="flex items-center gap-3 flex-shrink-0 sm:w-40">
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="w-9 h-9 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center flex-shrink-0"><FaMoneyBillWave className="w-4 h-4" /></span>
                              <div className="min-w-0">
                                <h4 className="text-sm font-bold text-slate-800 leading-tight">Payment Summary</h4>
                              </div>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 flex-1 min-w-0 w-full">
                            <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5 text-center">
                              <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500">{isLab ? "Lab" : "Pharmacy"} Total</div>
                              <div className="text-sm font-extrabold text-slate-900 mt-0.5">₹{Math.round(total)}</div>
                            </div>
                            <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5 text-center">
                              <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Payable</div>
                              <div className="text-sm font-extrabold text-slate-900 mt-0.5">₹{Math.round(fin.finalPayable)}</div>
                            </div>
                            <div className="rounded-xl bg-white border border-emerald-200 px-3 py-2.5 text-center">
                              <div className="text-[9px] font-bold uppercase tracking-wider text-emerald-600">Received</div>
                              <div className="text-sm font-extrabold text-emerald-700 mt-0.5">₹{Math.round(paidTotal)}</div>
                            </div>
                            <div className={`rounded-xl bg-white border px-3 py-2.5 text-center ${(fin.finalPayable === 0 || fin.balanceAmount === 0) ? "border-slate-200" : (fin.balanceAmount > 0 ? "border-red-200" : "border-emerald-200")}`}>
                              <div className={`text-[9px] font-bold uppercase tracking-wider ${(fin.finalPayable === 0 || fin.balanceAmount === 0) ? "text-slate-500" : (fin.balanceAmount > 0 ? "text-red-600" : "text-emerald-600")}`}>
                                {(fin.finalPayable === 0 || fin.balanceAmount === 0) ? "Status" : "Balance"}
                              </div>
                              <div className={`text-sm font-extrabold mt-0.5 ${(fin.finalPayable === 0 || fin.balanceAmount === 0) ? "text-slate-700" : (fin.balanceAmount > 0 ? "text-red-700" : "text-emerald-700")}`}>
                                {(fin.finalPayable === 0) ? "—" : (fin.balanceAmount === 0 ? "✓ Fully Paid" : `₹${Math.round(fin.balanceAmount)}`)}
                              </div>
                            </div>
                            <div className={`rounded-xl border px-3 py-2.5 text-center ${statusStyle}`}>
                              <div className="text-[9px] font-bold uppercase tracking-wider">Payment Status</div>
                              <div className="text-sm font-extrabold mt-0.5 uppercase">{fin.paymentStatus}</div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 pt-4 border-t">
                  <button type="button" onClick={cancelForm} className="px-4 py-3 rounded-full text-xs font-bold bg-gray-100 hover:bg-gray-200 text-gray-700">
                    Cancel
                  </button>

                  <div className="flex items-center gap-3">
                    {formStep === 2 && (
                      <button
                        type="button"
                        onClick={() => goToStep(1)}
                        className="px-4 py-3 rounded-full text-xs font-bold bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 flex items-center gap-1.5"
                      >
                        <FaChevronLeft className="w-3 h-3" /> Back
                      </button>
                    )}

                    {formStep === 1 ? (
                      <button
                        key="next-btn"
                        type="button"
                        onClick={() => goToStep(2)}
                        className="px-6 py-3 rounded-full text-xs font-bold text-white shadow-md flex items-center gap-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                      >
                        Next: Service &amp; Payment <FaChevronRight className="w-3 h-3" />
                      </button>
                    ) : (
                      <button key="final-submit-btn" type="submit" className={`px-5 py-3 rounded-full text-xs font-bold text-white shadow-md flex items-center gap-1.5 ${isEditMode ? "bg-blue-600 hover:bg-blue-700" : "bg-emerald-600 hover:bg-emerald-700"}`}>
                        {submitting ? <FiRefreshCw className="w-3.5 h-3.5 animate-spin" /> : isEditMode ? <FiEdit2 className="w-3.5 h-3.5" /> : <FiCalendar className="w-3.5 h-3.5" />}
                        {submitting ? "Saving..." : isEditMode ? "Update Appointment" : "Confirm & Book Slot"}
                      </button>
                    )}
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* TABLE */}
        <div className="emp-dash__card lg:sticky lg:top-[56px] lg:z-30 lg:!bg-white -mx-2 sm:-mx-4 lg:-mx-6 !rounded-none">
          {loading ? (
            <div className="py-12 text-center"><FiRefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-3" /><p className="text-sm text-gray-500">Loading patient records...</p></div>
          ) : filteredPatients.length === 0 ? (
            <div className="py-12 text-center">
              <FaUserInjured className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-gray-700">No Patient Records Found</h3>
              <p className="text-xs text-gray-500 mt-1 mb-4">{patients.length === 0 ? "No online appointments found." : "No records match your filters."}</p>
              {hasActiveFilters ? (
                <button onClick={clearFilters} className="px-4 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg">Clear Filters</button>
              ) : (
                <button style={{ display: "none" }} onClick={handleAddNewPatient} className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg inline-flex items-center gap-1.5"><FiPlus className="w-3.5 h-3.5" /> Add Customer</button>
              )}
            </div>
          ) : (
            <>
              {/* ✅ Table ka apna vertical + horizontal scroll: neeche jaye bina right scroll, header sticky */}
              <div ref={tableScrollRef} style={tableMaxH ? { maxHeight: `${tableMaxH}px` } : undefined} className="hidden lg:block overflow-auto max-h-[calc(100vh-160px)] !p-0">
                {viewMode === "latest" ? (
                  <table className="emp-dash__table op-compact-table op-latest-table !w-full !mt-0 !border-spacing-y-0 [&_thead_th]:relative [&_thead_th]:before:content-[''] [&_thead_th]:before:absolute [&_thead_th]:before:left-0 [&_thead_th]:before:right-0 [&_thead_th]:before:-top-8 [&_thead_th]:before:h-8 [&_thead_th]:before:bg-[#f9fafb] [&_thead_th]:before:pointer-events-none [&_thead]:sticky [&_thead]:top-0 [&_thead]:z-30 [&_thead]:!bg-[#f9fafb] [&_thead_tr]:!bg-[#f9fafb] [&_thead_th]:!bg-[#f9fafb] [&_thead_th]:![background-image:none] [&_thead_th]:!opacity-100 [&_thead]:shadow-[0_1px_0_0_rgb(229,231,235)] [&_tbody_td]:border-b [&_tbody_td]:border-slate-200">
                    <thead>
                      <tr>
                        <th style={{ width: "45px", textAlign: "center", paddingLeft: "16px" }}>#</th>
                        <th style={{ minWidth: "110px", textAlign: "center" }}>PID</th>
                        <th style={{ minWidth: "90px", textAlign: "center" }}>Reg. Time</th>
                        <th style={{ minWidth: "150px" }}>Customer</th>
                        <th style={{ minWidth: "70px", textAlign: "center" }}>Age/Gen</th>
                        <th style={{ minWidth: "110px" }}>Phone</th>
                        <th style={{ minWidth: "150px" }}>Doctor</th>
                        <th style={{ textAlign: "center", minWidth: "100px" }}>B Type / Status</th>
                        <th style={{ textAlign: "center", whiteSpace: "nowrap" }}>P Total</th>
                        <th style={{ textAlign: "center" }}>DUE</th>
                        <th style={{ textAlign: "center" }}>Paid</th>
                        <th style={{ textAlign: "center", minWidth: "90px" }}>Referred By</th>
                        <th style={{ textAlign: "center", minWidth: "150px" }}>Quick</th>
                        <th style={{ textAlign: "center", minWidth: "100px" }}>Booked By</th>
                        <th style={{ textAlign: "right" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentPatients.map((patient, idx) => {
                        const matchingBooking = getMatchingBooking(patient);
                        const consultationPaymentStatus = getConsultationPaymentStatus(patient);
                        const bookingStatus = getBookingStatus(patient);
                        const appointmentDate = getAppointmentDate(patient);
                        const slotTiming = getSlotTiming(patient);
                        const statusColors = getStatusColors(bookingStatus);
                        const referredByCustomer = matchingBooking?.referredByCustomer || patient.referredByCustomer || "";
                        const referredByDoctor = matchingBooking?.referredByDoctor || patient.referredByDoctor || "";
                        const createdAt = matchingBooking?.createdAt || matchingBooking?.bookedAt || patient.createdAt;
                        const paidInfo = isDoctorUser ? getClinicOnlyPaidInfo(matchingBooking) : getBookingPaidInfo(matchingBooking);
                        const amountBreakdown = getAmountBreakdown(matchingBooking);
                        const catStatuses = getCategoryStatuses(matchingBooking);
                        const isActive = getPatientActiveStatus(patient);
                        const isToggling = togglingStatus === patient._id;
                        const discountAmount = (Number(matchingBooking?.discount) || 0) + bookingItemDiscountTotal(matchingBooking);
                        const catDiscounts = getCategoryDiscounts(matchingBooking);
                        const bookingTypeInfo = getBookingType(matchingBooking);
                        const BookingTypeIcon = bookingTypeInfo.icon;

                        const clinicModeDisplay = matchingBooking ? getCategoryPaymentModeDisplay(matchingBooking, "clinic") : "";
                        const labModeDisplay = matchingBooking ? getCategoryPaymentModeDisplay(matchingBooking, "lab") : "";
                        const pharmacyModeDisplay = matchingBooking ? getCategoryPaymentModeDisplay(matchingBooking, "pharmacy") : "";

                        const isRowOpen = !!expandedRows[patient._id];

                        return (
                          <React.Fragment key={patient._id}>
                            <tr className={`cursor-pointer ${isRowOpen ? "[&>td]:!bg-[#e8e8e8] [&>td]:!border-b-0" : "hover:bg-blue-50/40"}`} onClick={() => toggleRowExpand(patient._id)}>
                              <td className="pl-4 pr-2 py-1.5 text-center text-slate-500 text-[11px]">{indexOfFirstItem + idx + 1}</td>

                              {/* ✅ PID */}
                              <td className="px-3 py-1.5 text-center whitespace-nowrap">
                                {matchingBooking?.customPID ? (
                                  <span className="inline-block text-[11px] font-bold font-mono text-slate-700">
                                    {matchingBooking.customPID}
                                  </span>
                                ) : (
                                  <span className="text-[10px] text-gray-400 italic">—</span>
                                )}
                              </td>

                              {/* Reg. Time (date expand karne par dikhti hai) */}
                              <td className="px-3 py-1.5 text-center whitespace-nowrap">
                                <div className="text-[12px] font-semibold text-gray-600">{createdAt ? new Date(createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }) : "N/A"}</div>
                              </td>

                              {/* Customer (name + age/gender) */}
                              <td className="px-3 py-1.5">
                                <div className="font-semibold text-slate-800 text-[12px] truncate w-[130px]" title={`${patient.title || ""} ${patient.name || "N/A"}`.trim()}>
                                  {patient.title || ""} {patient.name || "N/A"}
                                </div>
                              </td>

                              {/* Age / Gender */}
                              <td className="px-2 py-1.5 text-center whitespace-nowrap">
                                <span className="text-[12px] text-gray-600 font-semibold">{patient.age ? `${patient.age}Y` : "N/A"}/{({ male: "M", female: "F", other: "O" })[String(patient.gender || "").trim().toLowerCase()] || "—"}</span>
                              </td>

                              {/* Phone + copy */}
                              <td className="px-3 py-1.5 whitespace-nowrap">
                                <div className="text-[12px] text-gray-600 font-semibold flex items-center gap-1.5">
                                  <span>{patient.phone || "N/A"}</span>
                                  {patient.phone && (
                                    <button
                                      onClick={(e) => { e.stopPropagation(); handleCopyPhone(patient.phone); }}
                                      className="text-[9px] bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold px-1.5 py-0.5 rounded border border-gray-300 transition-colors ml-1"
                                      title="Copy Number"
                                    >
                                      <FiCopy className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              </td>

                              {/* Doctor (appt date + slot expand me) */}
                              <td className="px-3 py-1.5" title={matchingBooking?.doctorName || ""}>
                                <div className="text-[12px] font-semibold text-purple-800 truncate w-[140px]" title={matchingBooking?.doctorName || "N/A"}>{matchingBooking?.doctorName || "N/A"}</div>
                              </td>

                              {/* B Type / Status */}
                              <td className="px-2 py-1.5 text-center" style={{ minWidth: "100px" }}>
                                {matchingBooking ? (
                                  <div className="flex items-center justify-center gap-1 whitespace-nowrap">
                                    <span className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${bookingTypeInfo.color}`}>
                                      {({ "N-Walkin": "N-W", "R-Walkin": "R-W" })[bookingTypeInfo.label] || bookingTypeInfo.label}
                                    </span>
                                    <span className="text-[10px] font-bold text-slate-400">/</span>
                                    {bookingStatus !== "No Booking" ? (
                                      <button type="button" onClick={(e) => { e.stopPropagation(); setStatusModalBooking(matchingBooking); setShowStatusModal(true); }} title="Click to change status" className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${statusColors.bg} ${statusColors.text} ${statusColors.border}` + " cursor-pointer hover:ring-2 hover:ring-blue-300"}>
                                        {STATUS_SHORT[String(bookingStatus).toLowerCase()] || bookingStatus}
                                      </button>
                                    ) : (<span className="text-[10px] text-gray-400 italic">No Booking</span>)}
                                  </div>
                                ) : (<span className="text-[10px] text-gray-400 italic">N/A</span>)}
                              </td>

                              {/* Total */}
                              <td className="px-3 py-1.5 text-center whitespace-nowrap"><span className="text-[12px] font-bold text-slate-800">₹{Math.round(paidInfo.final)}</span></td>

                              {/* DUE */}
                              <td className="px-3 py-1.5 text-center whitespace-nowrap"><span className={`text-[12px] font-bold ${paidInfo.balance > 0 ? "text-red-600" : "text-gray-400"}`}>₹{Math.round(paidInfo.balance)}</span></td>

                              {/* Paid */}
                              <td className="px-3 py-1.5 text-center whitespace-nowrap"><span className="text-[12px] font-bold text-emerald-700">₹{Math.round(paidInfo.paid)}</span></td>

                              {/* Referred By */}
                              <td className="px-3 py-1.5" title={[referredByCustomer && `Customer: ${referredByCustomer}`, referredByDoctor && `Doctor: ${referredByDoctor}`].filter(Boolean).join(" | ")}>
                                <div className="flex flex-col items-center text-center gap-1 min-w-[120px]">
                                  {referredByCustomer ? (
                                    <div onClick={(e) => { e.stopPropagation(); handleRoleBasedNavigate("/referral-management"); }} className="flex items-center gap-1 text-[10px] font-medium text-blue-700  cursor-pointer hover:bg-blue-100 transition-colors" title="Go to Referral Management">
                                      <FaUserFriends className="text-[8px] flex-shrink-0" />
                                      <span className="truncate max-w-[90px]">{referredByCustomer}</span>
                                    </div>
                                  ) : (referredByDoctor ? null : <span className="text-[9px] text-gray-400 italic">No Cus/Doc</span>)}
                                  {(referredByDoctor && !referredByCustomer) ? (
                                    <div onClick={(e) => { e.stopPropagation(); handleRoleBasedNavigate("/referral-management"); }} className="flex items-center gap-1 text-[10px] font-medium text-indigo-700  cursor-pointer hover:bg-indigo-100 transition-colors" title="Go to Referral Management">
                                      <FaUserMdIcon className="text-[8px] flex-shrink-0" />
                                      <span className="truncate max-w-[90px]">{referredByDoctor}</span>
                                    </div>
                                  ) : null}
                                </div>
                              </td>

                              {/* ✅ QUICK — Vitals + Rx (Prescription) + Bill, ek hi column me */}
                              <td className="px-2 py-1.5 text-center whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                <div className="inline-flex flex-row items-center justify-center gap-1">
                                  {/* Vitals */}
                                  <button
                                    onClick={(e) => { e.stopPropagation(); if (matchingBooking) openVitalsModal(matchingBooking); }}
                                    title={
                                      matchingBooking
                                        ? ([
                                          matchingBooking.vitalsTemp && `Temp: ${matchingBooking.vitalsTemp}°F`,
                                          matchingBooking.vitalsBp && `BP: ${matchingBooking.vitalsBp} mmHg`,
                                          matchingBooking.vitalsPr && `Pulse: ${matchingBooking.vitalsPr} bpm`,
                                          matchingBooking.vitalsWeight && `Weight: ${matchingBooking.vitalsWeight} Kg`,
                                          matchingBooking.vitalsGlucose && `Glucose: ${matchingBooking.vitalsGlucose} mg/dl`,
                                        ].filter(Boolean).join(' • ') || 'No vitals recorded — Click to add')
                                        : 'View Vitals'
                                    }
                                    className="inline-flex flex-col items-center justify-center gap-0.5 w-9 h-9 rounded-lg bg-pink-50 hover:bg-pink-100 border border-pink-200 text-pink-700 transition-all"
                                  >
                                    <FaHeartbeat className="w-3.5 h-3.5" />
                                    <div className="flex gap-0.5">
                                      {[
                                        matchingBooking?.vitalsTemp,
                                        matchingBooking?.vitalsBp,
                                        matchingBooking?.vitalsPr,
                                        matchingBooking?.vitalsWeight,
                                        matchingBooking?.vitalsGlucose,
                                      ].map((v, i) => (
                                        <span key={i} className={`w-1 h-1 rounded-full ${v ? 'bg-pink-600' : 'bg-gray-300'}`} />
                                      ))}
                                    </div>
                                  </button>

                                  {/* Rx — sirf Doctor Consultation booking me */}
                                  {hasDoctorConsultation(matchingBooking || patient) && (
                                    <button
                                      type="button"
                                      onClick={(e) => { e.stopPropagation(); if (matchingBooking) openPrescriptionModal(matchingBooking); }}
                                      title="Prescription"
                                      className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-teal-50 text-teal-700 border border-teal-200 hover:bg-teal-100 transition-all"
                                    >
                                      <FaPrescription className="w-4 h-4" />
                                    </button>
                                  )}

                                  {/* Upload Prescription (Rx column se yahan shift) */}
                                  {hasDoctorConsultation(matchingBooking || patient) && (() => {
                                    const prescUrl = getPrescriptionUrl(patient);
                                    return prescUrl ? (
                                      <button
                                        type="button"
                                        onClick={() => openPrescriptionUploadModal(patient)} // ✅ patient pass karo
                                        className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors"
                                        title="View / Re-upload Prescription"
                                      >
                                        <FaCloudUploadAlt className="w-4 h-4" />
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => openPrescriptionUploadModal(patient)} // ✅ patient pass karo
                                        className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100 transition-colors"
                                        title="Upload Prescription"
                                      >
                                        <FaCloudUploadAlt className="w-4 h-4" />
                                      </button>
                                    );
                                  })()}

                                  {/* Bill */}
                                  {!isDoctorUser && (
                                    <button
                                      onClick={(e) => { e.stopPropagation(); if (matchingBooking) openBillingModal(matchingBooking); }}
                                      disabled={invoiceLoading === matchingBooking?._id}
                                      title={matchingBooking?.invoiceUrl ? "View Invoice" : "Generate Bill"}
                                      className={`inline-flex items-center justify-center w-8 h-8 rounded-lg transition-all disabled:opacity-50 ${matchingBooking?.invoiceUrl ? "bg-blue-100 text-blue-700 hover:bg-blue-200" : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"}`}
                                    >
                                      {invoiceLoading === matchingBooking?._id ? (
                                        <FiRefreshCw className="w-4 h-4 animate-spin" />
                                      ) : (
                                        <FaPrint className="w-3.5 h-3.5" />
                                      )}
                                    </button>
                                  )}
                                </div>
                              </td>


                              {/* ✅ NEW — Added By */}
                              <td className="px-3 py-1.5 text-center whitespace-nowrap" title={matchingBooking?.addedBy?.name || ""}>
                                {matchingBooking?.addedBy ? (
                                  <div className="flex flex-col items-center gap-0.5">
                                    <span className="text-[11px] font-bold text-slate-700 truncate max-w-[100px]" title={matchingBooking.addedBy.name}>
                                      {matchingBooking.addedBy.name || "N/A"}
                                    </span>
                                  </div>
                                ) : (
                                  <span className="text-[10px] text-gray-400 italic">—</span>
                                )}
                              </td>

                              {/* Actions */}

                              {/* Actions */}
                              <td className="px-3 py-1.5 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                <div className="relative inline-block action-dropdown">
                                  <button onClick={(e) => toggleActionMenu(e, patient._id)} className="p-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors" title="Actions">
                                    <FiMoreVertical className="w-4 h-4" />
                                  </button>
                                  {openActionDropdown === patient._id && (
                                    <div className="fixed z-[9999] bg-white rounded-xl shadow-2xl border border-gray-200 py-2 min-w-[170px] overflow-y-auto" style={{ top: actionMenuPos.top ?? "auto", bottom: actionMenuPos.bottom ?? "auto", right: actionMenuPos.right, maxHeight: actionMenuPos.maxHeight }} onClick={(e) => e.stopPropagation()}>
                                      <div className="px-3 pb-2 mb-1 border-b border-gray-100">
                                        <div className="text-[11px] font-bold text-slate-800 truncate">{patient.title || ""} {patient.name || "N/A"}</div>
                                        <div className="text-[9px] text-gray-400">{patient.phone || ""}</div>
                                      </div>
                                      <button onClick={(e) => { e.stopPropagation(); setOpenActionDropdown(null); handleRowClick(patient); }} className="w-full flex items-center gap-2 px-3 py-2 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-50 transition-colors"><FiEye className="w-3.5 h-3.5" /> View</button>
                                      <button onClick={(e) => { e.stopPropagation(); setOpenActionDropdown(null); handleEdit(patient, matchingBooking); }} className="w-full flex items-center gap-2 px-3 py-2 text-[11px] font-semibold text-blue-700 hover:bg-blue-50 transition-colors"><FiEdit2 className="w-3.5 h-3.5" /> Edit</button>
                                      {matchingBooking && (
                                        <>
                                          {hasDoctorConsultation(matchingBooking || patient) && <button onClick={(e) => { e.stopPropagation(); setOpenActionDropdown(null); openPrescriptionModal(matchingBooking); }} className="w-full flex items-center gap-2 px-3 py-2 text-[11px] font-semibold text-teal-700 hover:bg-teal-50 transition-colors"><FaPrescription className="w-3.5 h-3.5" /> Prescription</button>}
                                          <button onClick={(e) => { e.stopPropagation(); setOpenActionDropdown(null); openVitalsModal(matchingBooking); }} className="w-full flex items-center gap-2 px-3 py-2 text-[11px] font-semibold text-pink-700 hover:bg-pink-50 transition-colors"><FaHeartbeat className="w-3.5 h-3.5" /> Vitals</button>
                                          {!isDoctorUser && <button onClick={(e) => { e.stopPropagation(); setOpenActionDropdown(null); openBillingModal(matchingBooking); }} disabled={invoiceLoading === matchingBooking._id} className={`w-full flex items-center gap-2 px-3 py-2 text-[11px] font-semibold transition-colors disabled:opacity-50 ${matchingBooking?.invoiceUrl ? "text-blue-700 hover:bg-blue-50" : "text-emerald-700 hover:bg-emerald-50"}`}>
                                            {invoiceLoading === matchingBooking._id ? (<FiRefreshCw className="w-3.5 h-3.5 animate-spin" />) : (<FaFileInvoiceDollar className="w-3.5 h-3.5" />)}
                                            {matchingBooking?.invoiceUrl ? "View Invoice" : "Generate Bill"}
                                          </button>}
                                          {isAdmin && <div className="border-t border-gray-100 mt-1 pt-1">
                                            <button onClick={(e) => { e.stopPropagation(); setOpenActionDropdown(null); handleToggleActiveStatus(patient); }} disabled={isToggling} className={`w-full flex items-center gap-2 px-3 py-2 text-[11px] font-semibold transition-colors disabled:opacity-50 ${isActive ? "text-emerald-700 hover:bg-emerald-50" : "text-gray-600 hover:bg-gray-50"}`}>
                                              {isToggling ? (<FiRefreshCw className="w-3.5 h-3.5 animate-spin" />) : isActive ? (<FaToggleOn className="w-4 h-4 text-emerald-600" />) : (<FaToggleOff className="w-4 h-4 text-gray-500" />)}
                                              {isActive ? "Mark Inactive" : "Mark Active"}
                                            </button>
                                          </div>}
                                        </>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </td>
                            </tr>

                            {/* ✅ Expanded: left = dates/slot, center = Payment / Disc. / P Type / P Status (classic jaisa), right = Booked By / Referred By */}
                            {isRowOpen && (() => {
                              const xCats = isDoctorUser ? ["clinic"] : ["clinic", "lab", "pharmacy"];
                              const META = {
                                clinic: { Icon: FaClinicMedical, label: "Clinic", title: "Add / Edit Services", open: openClinicServicesModal, box: "border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100", plus: "text-blue-600", tint: "border-blue-200 bg-blue-50", mode: clinicModeDisplay },
                                lab: { Icon: FaFlask, label: "Lab", title: "Add / Edit Lab Items", open: openLabItemsModal, box: "border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100", plus: "text-purple-600", tint: "border-purple-200 bg-purple-50", mode: labModeDisplay },
                                pharmacy: { Icon: FaPills, label: "Pharmacy", title: "Add / Edit Pharmacy Items", open: openPharmacyItemsModal, box: "border-green-200 bg-green-50 text-green-700 hover:bg-green-100", plus: "text-green-600", tint: "border-green-200 bg-green-50", mode: pharmacyModeDisplay },
                              };
                              const colHead = "text-center text-[12px] op-semi text-gray-600 mb-1";
                              return (
                                <tr>
                                  {/* # + PID (khali) */}
                                  <td colSpan={2} className="!bg-[#e8e8e8]"></td>

                                  {/* Reg. Time ke neeche: Reg. Date */}
                                  <td className="px-3 pt-0 pb-1.5 text-center whitespace-nowrap !bg-[#e8e8e8] align-middle">
                                    <span className="op-semi text-slate-800 text-[12px]">{formatDateToDDMMYYYY(createdAt) || "N/A"}</span>
                                  </td>

                                  {/* Customer .. B Type: Appt. Date / Slot + Payment / Disc. / P Type / P Status */}
                                  <td colSpan={5} className="px-3 pt-0 pb-1.5 !bg-[#e8e8e8]">
                                    <div className="flex flex-wrap items-center justify-center gap-8">
                                      <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[12px]">
                                        <span className="text-gray-500">Appt. Date</span><span className="op-semi text-slate-800">{formatDateToDDMMYYYY(appointmentDate) || "N/A"}</span>
                                        <span className="text-gray-500">Slot</span><span className="op-semi text-blue-700 whitespace-nowrap">{slotTiming !== "-" ? String(slotTiming).split(/\s*[-–]\s*/)[0] : "N/A"}</span>
                                      </div>
                                      {/* CENTER — classic table jaisa Payment / Disc. / P Type / P Status */}
                                      <div className="px-4 py-2 flex items-start justify-center gap-5">
                                        <div>
                                          <div className={colHead}>Bill Amount</div>
                                          <div className="flex flex-col gap-1">
                                            {xCats.map((cat) => {
                                              const m = META[cat]; const I = m.Icon;
                                              return (
                                                <div key={cat} role="button" tabIndex={0} onClick={(e) => { e.stopPropagation(); if (matchingBooking) m.open(matchingBooking); }} className={`flex items-center justify-between gap-2 px-2 py-0.5 rounded border ${m.box} text-[10px] min-w-[125px] cursor-pointer transition-colors select-none`}>
                                                  <span className="font-semibold whitespace-nowrap flex items-center gap-1"><I className="text-[9px]" /> {m.label}:</span>
                                                  <span className="font-bold whitespace-nowrap flex items-center gap-1">
                                                    ₹{Math.round(Number(amountBreakdown?.[cat]) || 0)}
                                                    <button onClick={(e) => { e.stopPropagation(); if (matchingBooking) m.open(matchingBooking); }} className="p-0.5 rounded" title={m.title}>
                                                      <FaPlus className={`w-2.5 h-2.5 ${m.plus}`} />
                                                    </button>
                                                  </span>
                                                </div>
                                              );
                                            })}
                                          </div>
                                        </div>

                                        <div>
                                          <div className={colHead}>Disc.</div>
                                          <div className="flex flex-col gap-1">
                                            {xCats.map((cat) => {
                                              const d = catDiscounts[cat];
                                              return (
                                                <div key={cat} className={`flex items-center justify-center gap-1 px-2 py-0.5 rounded border text-[10px] min-w-[78px] ${META[cat].tint}`}>
                                                  {d && d.amt > 0 ? (
                                                    <span className="font-bold text-red-600 whitespace-nowrap" title={d.label ? `Discount type: ${d.label}` : "Discount"}>
                                                      ₹{fmtDiscAmt(d.amt)}{d.label ? <span className="ml-1 font-semibold text-red-500/80">({d.label})</span> : null}
                                                    </span>
                                                  ) : (<span className="text-[10px] text-gray-400">—</span>)}
                                                </div>
                                              );
                                            })}
                                          </div>
                                        </div>

                                        <div className="op-semi">
                                          <div className={colHead}>Payment Type</div>
                                          <div className="flex flex-col gap-1">
                                            {xCats.map((cat) => (
                                              <div key={cat} className={`flex items-center justify-center gap-1 px-2 py-0.5 rounded border text-[10px] min-w-[105px] ${META[cat].tint}`}>
                                                {matchingBooking && META[cat].mode ? (
                                                  <span className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-bold uppercase text-slate-700">{META[cat].mode}</span>
                                                ) : (
                                                  <span className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-bold uppercase text-gray-400">— N/A</span>
                                                )}
                                              </div>
                                            ))}
                                          </div>
                                        </div>

                                        <div className="op-semi">
                                          <div className={colHead}>Payment Status</div>
                                          <div className="flex flex-col gap-1">
                                            {xCats.map((cat) => {
                                              const catStatus = catStatuses[cat] || "Due";
                                              const catColors = getPaymentStatusColors(catStatus);
                                              const StatusIcon = catColors.icon;
                                              return (
                                                <div key={cat} className={`flex items-center justify-center gap-1 px-2 py-0.5 rounded border text-[10px] min-w-[78px] ${META[cat].tint}`}>
                                                  {!matchingBooking || catStatus === "Empty" ? (
                                                    <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase text-gray-400 cursor-default">— N/A</span>
                                                  ) : catStatus === "Paid" ? (
                                                    <span className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-bold uppercase text-emerald-700 cursor-default"><FaCheckCircle className="w-2.5 h-2.5 text-emerald-600" /> Paid</span>
                                                  ) : (
                                                    <span onClick={(e) => e.stopPropagation()} className={`inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-bold uppercase cursor-default ${catColors.text}`}><StatusIcon className={`w-2.5 h-2.5 ${catColors.iconColor}`} /> {catStatus}</span>
                                                  )}
                                                </div>
                                              );
                                            })}
                                          </div>
                                        </div>
                                      </div>

                                    </div>
                                  </td>

                                  {/* P Total / DUE / Paid (khali) */}
                                  <td colSpan={3} className="!bg-[#e8e8e8]"></td>

                                  {/* Referred By ke neeche: Customer / Doctor */}
                                  <td className="px-3 pt-0 pb-1.5 text-center !bg-[#e8e8e8] align-middle">
                                    <div className="flex flex-col items-center gap-0.5 text-[12px]">
                                      <span title={referredByCustomer || ""}><span className="text-gray-500">Cus: </span><span className="op-semi text-blue-700">{referredByCustomer || "—"}</span></span>
                                      <span title={referredByDoctor || ""}><span className="text-gray-500">Doc: </span><span className="op-semi text-indigo-700">{referredByDoctor || "—"}</span></span>
                                    </div>
                                  </td>

                                  {/* Quick (khali) */}
                                  <td className="!bg-[#e8e8e8]"></td>

                                  {/* Booked By ke neeche: ID */}
                                  <td className="px-3 pt-0 pb-1.5 text-center whitespace-nowrap !bg-[#e8e8e8] align-middle">
                                    <span className="op-semi text-slate-800 text-[12px]">{matchingBooking?.addedBy?.empId || "—"}</span>
                                  </td>

                                  {/* Actions (khali) */}
                                  <td className="!bg-[#e8e8e8]"></td>
                                </tr>
                              );
                            })()}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                ) : (
                  <table className="emp-dash__table op-compact-table !w-full !mt-0 !border-spacing-y-0 [&_thead_th]:relative [&_thead_th]:before:content-[''] [&_thead_th]:before:absolute [&_thead_th]:before:left-0 [&_thead_th]:before:right-0 [&_thead_th]:before:-top-8 [&_thead_th]:before:h-8 [&_thead_th]:before:bg-[#f9fafb] [&_thead_th]:before:pointer-events-none [&_thead]:sticky [&_thead]:top-0 [&_thead]:z-30 [&_thead]:!bg-[#f9fafb] [&_thead_tr]:!bg-[#f9fafb] [&_thead_th]:!bg-[#f9fafb] [&_thead_th]:![background-image:none] [&_thead_th]:!opacity-100 [&_thead]:shadow-[0_1px_0_0_rgb(229,231,235)] [&_tbody_td]:border-b [&_tbody_td]:border-slate-200">
                    <thead>
                      <tr>
                        <th style={{ width: "35px", textAlign: "center" }}>#</th>
                        <th style={{ minWidth: "110px", textAlign: "center" }}>PID</th>
                        <th style={{ minWidth: "90px", textAlign: "center" }}>Reg. Date</th>
                        <th style={{ minWidth: "170px" }}>Customer</th>
                        <th style={{ minWidth: "80px" }}>Appt. Date</th>
                        <th style={{ textAlign: "center", minWidth: "100px" }}>B Type / Status</th>
                        <th style={{ textAlign: "center", minWidth: "125px" }}>Payment</th>
                        <th style={{ textAlign: "center" }}>Disc.</th>
                        <th style={{ textAlign: "center", whiteSpace: "nowrap" }}>P Total</th>
                        <th style={{ textAlign: "center" }}>DUE</th>
                        <th style={{ textAlign: "center" }}>Paid</th>
                        <th style={{ textAlign: "center", minWidth: "78px", whiteSpace: "nowrap" }}>P Type</th>
                        <th style={{ textAlign: "center", minWidth: "108px", whiteSpace: "nowrap" }}>P Status</th>
                        <th style={{ textAlign: "center", minWidth: "90px" }}>Referred By</th>
                        <th style={{ textAlign: "center", minWidth: "100px" }}>Booked By</th> {/* ✅ NEW */}
                        <th style={{ textAlign: "center", minWidth: "150px" }}>Quick</th>
                        <th style={{ textAlign: "right" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentPatients.map((patient, idx) => {
                        const matchingBooking = getMatchingBooking(patient);
                        const consultationPaymentStatus = getConsultationPaymentStatus(patient);
                        const bookingStatus = getBookingStatus(patient);
                        const appointmentDate = getAppointmentDate(patient);
                        const slotTiming = getSlotTiming(patient);
                        const statusColors = getStatusColors(bookingStatus);
                        const referredByCustomer = matchingBooking?.referredByCustomer || patient.referredByCustomer || "";
                        const referredByDoctor = matchingBooking?.referredByDoctor || patient.referredByDoctor || "";
                        const createdAt = matchingBooking?.createdAt || matchingBooking?.bookedAt || patient.createdAt;
                        const paidInfo = isDoctorUser ? getClinicOnlyPaidInfo(matchingBooking) : getBookingPaidInfo(matchingBooking);
                        const amountBreakdown = getAmountBreakdown(matchingBooking);
                        const catStatuses = getCategoryStatuses(matchingBooking);
                        const isActive = getPatientActiveStatus(patient);
                        const isToggling = togglingStatus === patient._id;
                        const discountAmount = (Number(matchingBooking?.discount) || 0) + bookingItemDiscountTotal(matchingBooking);
                        const catDiscounts = getCategoryDiscounts(matchingBooking);
                        const bookingTypeInfo = getBookingType(matchingBooking);
                        const BookingTypeIcon = bookingTypeInfo.icon;

                        const clinicModeDisplay = matchingBooking ? getCategoryPaymentModeDisplay(matchingBooking, "clinic") : "";
                        const labModeDisplay = matchingBooking ? getCategoryPaymentModeDisplay(matchingBooking, "lab") : "";
                        const pharmacyModeDisplay = matchingBooking ? getCategoryPaymentModeDisplay(matchingBooking, "pharmacy") : "";

                        return (
                          <tr key={patient._id} className="hover:bg-blue-50/40">
                            <td className="px-2 py-1.5 text-center text-slate-500 text-[11px]">{indexOfFirstItem + idx + 1}</td>

                            {/* ✅ PID */}
                            <td className="px-3 py-1.5 text-center whitespace-nowrap">
                              {matchingBooking?.customPID ? (
                                <span className="inline-block text-[11px] font-bold font-mono text-slate-700">
                                  {matchingBooking.customPID}
                                </span>
                              ) : (
                                <span className="text-[10px] text-gray-400 italic">—</span>
                              )}
                            </td>

                            {/* ✅ Created At — PID ke baad */}
                            <td className="px-3 py-1.5 text-center whitespace-nowrap">
                              <div className="text-[12px] font-semibold text-slate-700">{formatDateToDDMMYYYY(createdAt)}</div>
                              <div className="text-[12px] font-semibold text-gray-600 mt-0.5">{createdAt ? new Date(createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }) : "N/A"}</div>
                            </td>

                            {/* ✅ Patient */}
                            <td className="px-3 py-1.5">
                              <div className="flex items-center gap-2.5">
                                <div className="min-w-0 flex-1">
                                  <div className="font-semibold text-slate-800 text-[12px] whitespace-normal break-words leading-tight min-w-[140px]">
                                    {patient.title || ""} {patient.name || "N/A"}
                                  </div>
                                  <div className="text-[12px] text-gray-600 font-semibold">{patient.age ? `${patient.age}y` : "N/A"} · {({ male: "M", female: "F", other: "O" })[String(patient.gender || "").trim().toLowerCase()] || (patient.gender ? String(patient.gender).charAt(0).toUpperCase() : "N/A")}</div>
                                  <div className="text-[12px] text-gray-600 font-semibold flex items-center gap-1.5">
                                    <span>{patient.phone || "N/A"}</span>
                                    {patient.phone && (
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleCopyPhone(patient.phone);
                                        }}
                                        className="text-[9px] bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold px-1.5 py-0.5 rounded border border-gray-300 transition-colors ml-1"
                                        title="Copy Number"
                                      >
                                        <FiCopy className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* Doctor / Date */}
                            <td className="px-3 py-1.5">
                              <div className="flex flex-col gap-0.5 min-w-[80px]">
                                <div className="text-[12px] font-semibold text-purple-800 truncate max-w-[140px]">{matchingBooking?.doctorName || "N/A"}</div>
                                <div className="text-[12px] font-semibold text-slate-700">{formatDateToDDMMYYYY(appointmentDate)}</div>
                                {slotTiming !== "-" && (<div className="text-[11px] text-blue-700 font-semibold">{slotTiming}</div>)}
                              </div>
                            </td>

                            {/* B Type / Status */}
                            <td className="px-2 py-1.5 text-center" style={{ minWidth: "100px" }}>
                              {matchingBooking ? (
                                <div className="flex items-center justify-center gap-1 whitespace-nowrap">
                                  <span className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${bookingTypeInfo.color}`}>
                                    {({ "N-Walkin": "N-W", "R-Walkin": "R-W" })[bookingTypeInfo.label] || bookingTypeInfo.label}
                                  </span>
                                  <span className="text-[10px] font-bold text-slate-400">/</span>
                                  {bookingStatus !== "No Booking" ? (
                                    <button type="button" onClick={(e) => { e.stopPropagation(); setStatusModalBooking(matchingBooking); setShowStatusModal(true); }} title="Click to change status" className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${statusColors.bg} ${statusColors.text} ${statusColors.border}` + " cursor-pointer hover:ring-2 hover:ring-blue-300"}>
                                      {STATUS_SHORT[String(bookingStatus).toLowerCase()] || bookingStatus}
                                    </button>
                                  ) : (<span className="text-[10px] text-gray-400 italic">No Booking</span>)}
                                </div>
                              ) : (<span className="text-[10px] text-gray-400 italic">N/A</span>)}
                            </td>

                            {/* Amount */}
                            <td className="px-3 py-1.5" style={{ minWidth: "125px" }}>
                              <div className="flex flex-col gap-1">
                                <div role="button" tabIndex={0} onClick={(e) => { e.stopPropagation(); if (matchingBooking) openClinicServicesModal(matchingBooking); }} className="flex items-center justify-between gap-1 px-2 py-0.5 rounded border border-blue-200 bg-blue-50 text-blue-700 text-[10px] cursor-pointer hover:bg-blue-100 transition-colors select-none">
                                  <span className="font-semibold whitespace-nowrap flex items-center gap-1"><FaClinicMedical className="text-[9px]" /> Clinic:</span>
                                  <span className="font-bold whitespace-nowrap flex items-center gap-1">
                                    ₹{Math.round(Number(amountBreakdown?.clinic) || 0)}
                                    <button onClick={(e) => { e.stopPropagation(); if (matchingBooking) openClinicServicesModal(matchingBooking); }} className="p-0.5 rounded hover:bg-blue-100" title="Add / Edit Services">
                                      <FaPlus className="w-2.5 h-2.5 text-blue-600" />
                                    </button>
                                  </span>
                                </div>
                                {!isDoctorUser && (<>
                                  <div role="button" tabIndex={0} onClick={(e) => { e.stopPropagation(); if (matchingBooking) openLabItemsModal(matchingBooking); }} className="flex items-center justify-between gap-1 px-2 py-0.5 rounded border border-purple-200 bg-purple-50 text-purple-700 text-[10px] cursor-pointer hover:bg-purple-100 transition-colors select-none">
                                    <span className="font-semibold whitespace-nowrap flex items-center gap-1"><FaFlask className="text-[9px]" /> Lab:</span>
                                    <span className="font-bold whitespace-nowrap flex items-center gap-1">
                                      ₹{Math.round(Number(amountBreakdown?.lab) || 0)}
                                      <button onClick={(e) => { e.stopPropagation(); if (matchingBooking) openLabItemsModal(matchingBooking); }} className="p-0.5 rounded hover:bg-purple-100" title="Add / Edit Lab Items">
                                        <FaPlus className="w-2.5 h-2.5 text-purple-600" />
                                      </button>
                                    </span>
                                  </div>
                                  <div role="button" tabIndex={0} onClick={(e) => { e.stopPropagation(); if (matchingBooking) openPharmacyItemsModal(matchingBooking); }} className="flex items-center justify-between gap-1 px-2 py-0.5 rounded border border-green-200 bg-green-50 text-green-700 text-[10px] cursor-pointer hover:bg-green-100 transition-colors select-none">
                                    <span className="font-semibold whitespace-nowrap flex items-center gap-1"><FaPills className="text-[9px]" /> Pharmacy:</span>
                                    <span className="font-bold whitespace-nowrap flex items-center gap-1">
                                      ₹{Math.round(Number(amountBreakdown?.pharmacy) || 0)}
                                      <button onClick={(e) => { e.stopPropagation(); if (matchingBooking) openPharmacyItemsModal(matchingBooking); }} className="p-0.5 rounded hover:bg-green-100" title="Add / Edit Pharmacy Items">
                                        <FaPlus className="w-2.5 h-2.5 text-green-600" />
                                      </button>
                                    </span>
                                  </div>
                                </>)}
                              </div>
                            </td>

                            {/* Disc */}
                            <td className="px-2 py-1.5" style={{ minWidth: "78px", width: "78px" }}>
                              <div className="flex flex-col gap-1">
                                {[
                                  { key: "clinic", cls: "border-blue-200 bg-blue-50" },
                                  ...(!isDoctorUser ? [{ key: "lab", cls: "border-purple-200 bg-purple-50" }, { key: "pharmacy", cls: "border-green-200 bg-green-50" }] : []),
                                ].map(({ key, cls }) => {
                                  const d = catDiscounts[key];
                                  return (
                                    <div key={key} className={`flex items-center justify-center gap-1 px-2 py-0.5 rounded border text-[10px] ${cls}`}>
                                      {d.amt > 0 ? (
                                        <span className="font-bold text-red-600 whitespace-nowrap" title={d.label ? `Discount type: ${d.label}` : "Discount"}>
                                          ₹{fmtDiscAmt(d.amt)}{d.label ? <span className="ml-1 font-semibold text-red-500/80">({d.label})</span> : null}
                                        </span>
                                      ) : (
                                        <span className="text-[10px] text-gray-400">—</span>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </td>


                            {/* Total */}
                            <td className="px-3 py-1.5 text-center whitespace-nowrap"><span className="text-[12px] font-bold text-slate-800">₹{Math.round(paidInfo.final)}</span></td>

                            {/* DUE */}
                            <td className="px-3 py-1.5 text-center whitespace-nowrap"><span className={`text-[12px] font-bold ${paidInfo.balance > 0 ? "text-red-600" : "text-gray-400"}`}>₹{Math.round(paidInfo.balance)}</span></td>

                            {/* Paid */}
                            <td className="px-3 py-1.5 text-center whitespace-nowrap"><span className="text-[12px] font-bold text-emerald-700">₹{Math.round(paidInfo.paid)}</span></td>

                            {/* P Type (payment mode per category) */}
                            <td className="px-2 py-1.5 op-semi" style={{ minWidth: "105px", width: "105px" }}>
                              {matchingBooking ? (
                                <div className="flex flex-col gap-1">
                                  <div className="flex items-center justify-center gap-1 px-2 py-0.5 rounded border border-blue-200 bg-blue-50 text-[10px]">
                                    {clinicModeDisplay ? (
                                      <span className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-bold uppercase text-slate-700">
                                        {clinicModeDisplay}
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-bold uppercase text-gray-400">
                                        — N/A
                                      </span>
                                    )}
                                  </div>
                                  {!isDoctorUser && (<>
                                    <div className="flex items-center justify-center gap-1 px-2 py-0.5 rounded border border-purple-200 bg-purple-50 text-[10px]">
                                      {labModeDisplay ? (
                                        <span className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-bold uppercase text-slate-700">
                                          {labModeDisplay}
                                        </span>
                                      ) : (
                                        <span className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-bold uppercase text-gray-400">
                                          — N/A
                                        </span>
                                      )}
                                    </div>
                                    <div className="flex items-center justify-center gap-1 px-2 py-0.5 rounded border border-green-200 bg-green-50 text-[10px]">
                                      {pharmacyModeDisplay ? (
                                        <span className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-bold uppercase text-slate-700">
                                          {pharmacyModeDisplay}
                                        </span>
                                      ) : (
                                        <span className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-bold uppercase text-gray-400">
                                          — N/A
                                        </span>
                                      )}
                                    </div>
                                  </>)}
                                </div>
                              ) : (<span className="text-[10px] text-gray-400 italic block text-center">N/A</span>)}
                            </td>

                            {/* P Status (category-wise payment status) */}
                            <td className="px-2 py-1.5 op-semi" style={{ minWidth: "108px", width: "108px" }}>
                              {matchingBooking ? (
                                <div className="flex flex-col gap-1">
                                  {(isDoctorUser ? ["clinic"] : ["clinic", "lab", "pharmacy"]).map((cat) => {
                                    const catStatus = catStatuses[cat] || "Due";
                                    const catColors = getPaymentStatusColors(catStatus);
                                    const CatIcon = catColors.icon;
                                    const borderColor = cat === "clinic" ? "border-blue-200 bg-blue-50" : cat === "lab" ? "border-purple-200 bg-purple-50" : "border-green-200 bg-green-50";
                                    return (
                                      <div key={cat} className={`flex items-center justify-center gap-1 px-2 py-0.5 rounded border ${borderColor} text-[10px]`}>
                                        {catStatus === "Empty" ? (
                                          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase text-gray-400 cursor-default">
                                            — N/A
                                          </span>
                                        ) : catStatus === "Paid" ? (
                                          <span className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-bold uppercase text-emerald-700 cursor-default">
                                            <FaCheckCircle className="w-2.5 h-2.5 text-emerald-600" /> Paid
                                          </span>
                                        ) : (
                                          <span onClick={(e) => e.stopPropagation()} className={`inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-bold uppercase cursor-default ${catColors.text}`}>
                                            <CatIcon className={`w-2.5 h-2.5 ${catColors.iconColor}`} /> {catStatus}
                                          </span>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              ) : (<span className="text-[10px] text-gray-400 italic block text-center">N/A</span>)}
                            </td>

                            {/* Referred By */}
                            <td className="px-3 py-1.5">
                              <div className="flex flex-col items-center text-center gap-1 min-w-[120px]">
                                {referredByCustomer ? (
                                  <div onClick={(e) => { e.stopPropagation(); handleRoleBasedNavigate("/referral-management"); }} className="flex items-center gap-1 text-[10px] font-medium text-blue-700  cursor-pointer hover:bg-blue-100 transition-colors" title="Go to Referral Management">
                                    <FaUserFriends className="text-[8px] flex-shrink-0" />
                                    <span className="truncate max-w-[90px]">{referredByCustomer}</span>
                                  </div>
                                ) : (<span className="text-[9px] text-gray-400 italic">No Customer</span>)}
                                {referredByDoctor ? (
                                  <div onClick={(e) => { e.stopPropagation(); handleRoleBasedNavigate("/referral-management"); }} className="flex items-center gap-1 text-[10px] font-medium text-indigo-700  cursor-pointer hover:bg-indigo-100 transition-colors" title="Go to Referral Management">
                                    <FaUserMdIcon className="text-[8px] flex-shrink-0" />
                                    <span className="truncate max-w-[90px]">{referredByDoctor}</span>
                                  </div>
                                ) : (<span className="text-[9px] text-gray-400 italic">No Doctor</span>)}
                              </div>
                            </td>

                            {/* ✅ NEW — Added By */}
                            <td className="px-3 py-1.5 text-center whitespace-nowrap">
                              {matchingBooking?.addedBy ? (
                                <div className="flex flex-col items-center gap-0.5">
                                  <span className="text-[11px] font-bold text-slate-700 truncate max-w-[100px]" title={matchingBooking.addedBy.name}>
                                    {matchingBooking.addedBy.name || "N/A"}
                                  </span>
                                  {matchingBooking.addedBy.empId && (
                                    <span className="text-[9px] font-bold font-mono text-slate-600">
                                      {matchingBooking.addedBy.empId}
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <span className="text-[10px] text-gray-400 italic">—</span>
                              )}
                            </td>

                            {/* ✅ QUICK — Vitals + Rx (Prescription) + Bill, ek hi column me */}
                            <td className="px-2 py-1.5 text-center whitespace-nowrap">
                              <div className="inline-flex flex-row items-center justify-center gap-1">
                                {/* Vitals */}
                                <button
                                  onClick={(e) => { e.stopPropagation(); if (matchingBooking) openVitalsModal(matchingBooking); }}
                                  title={
                                    matchingBooking
                                      ? ([
                                        matchingBooking.vitalsTemp && `Temp: ${matchingBooking.vitalsTemp}°F`,
                                        matchingBooking.vitalsBp && `BP: ${matchingBooking.vitalsBp} mmHg`,
                                        matchingBooking.vitalsPr && `Pulse: ${matchingBooking.vitalsPr} bpm`,
                                        matchingBooking.vitalsWeight && `Weight: ${matchingBooking.vitalsWeight} Kg`,
                                        matchingBooking.vitalsGlucose && `Glucose: ${matchingBooking.vitalsGlucose} mg/dl`,
                                      ].filter(Boolean).join(' • ') || 'No vitals recorded — Click to add')
                                      : 'View Vitals'
                                  }
                                  className="inline-flex flex-col items-center justify-center gap-0.5 w-9 h-9 rounded-lg bg-pink-50 hover:bg-pink-100 border border-pink-200 text-pink-700 transition-all"
                                >
                                  <FaHeartbeat className="w-3.5 h-3.5" />
                                  <div className="flex gap-0.5">
                                    {[
                                      matchingBooking?.vitalsTemp,
                                      matchingBooking?.vitalsBp,
                                      matchingBooking?.vitalsPr,
                                      matchingBooking?.vitalsWeight,
                                      matchingBooking?.vitalsGlucose,
                                    ].map((v, i) => (
                                      <span key={i} className={`w-1 h-1 rounded-full ${v ? 'bg-pink-600' : 'bg-gray-300'}`} />
                                    ))}
                                  </div>
                                </button>

                                {/* Rx — sirf Doctor Consultation booking me */}
                                {hasDoctorConsultation(matchingBooking || patient) && (
                                  <button
                                    type="button"
                                    onClick={(e) => { e.stopPropagation(); if (matchingBooking) openPrescriptionModal(matchingBooking); }}
                                    title="Prescription"
                                    className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-teal-50 text-teal-700 border border-teal-200 hover:bg-teal-100 transition-all"
                                  >
                                    <FaPrescription className="w-4 h-4" />
                                  </button>
                                )}

                                {/* Upload Prescription (Rx column se yahan shift) */}
                                {hasDoctorConsultation(matchingBooking || patient) && (() => {
                                  const prescUrl = getPrescriptionUrl(patient);
                                  return prescUrl ? (
                                    <button
                                      type="button"
                                      onClick={() => openPrescriptionUploadModal(patient)} // ✅ patient pass karo
                                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors"
                                      title="View / Re-upload Prescription"
                                    >
                                      <FaCloudUploadAlt className="w-4 h-4" />
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => openPrescriptionUploadModal(patient)} // ✅ patient pass karo
                                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100 transition-colors"
                                      title="Upload Prescription"
                                    >
                                      <FaCloudUploadAlt className="w-4 h-4" />
                                    </button>
                                  );
                                })()}

                                {/* Bill */}
                                {!isDoctorUser && (
                                  <button
                                    onClick={(e) => { e.stopPropagation(); if (matchingBooking) openBillingModal(matchingBooking); }}
                                    disabled={invoiceLoading === matchingBooking?._id}
                                    title={matchingBooking?.invoiceUrl ? "View Invoice" : "Generate Bill"}
                                    className={`inline-flex items-center justify-center w-8 h-8 rounded-lg transition-all disabled:opacity-50 ${matchingBooking?.invoiceUrl ? "bg-blue-100 text-blue-700 hover:bg-blue-200" : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"}`}
                                  >
                                    {invoiceLoading === matchingBooking?._id ? (
                                      <FiRefreshCw className="w-4 h-4 animate-spin" />
                                    ) : (
                                      <FaPrint className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                )}
                              </div>
                            </td>


                            {/* Actions */}

                            {/* Actions */}
                            <td className="px-3 py-1.5 text-right whitespace-nowrap">
                              <div className="relative inline-block action-dropdown">
                                <button onClick={(e) => toggleActionMenu(e, patient._id)} className="p-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors" title="Actions">
                                  <FiMoreVertical className="w-4 h-4" />
                                </button>
                                {openActionDropdown === patient._id && (
                                  <div className="fixed z-[9999] bg-white rounded-xl shadow-2xl border border-gray-200 py-2 min-w-[170px] overflow-y-auto" style={{ top: actionMenuPos.top ?? "auto", bottom: actionMenuPos.bottom ?? "auto", right: actionMenuPos.right, maxHeight: actionMenuPos.maxHeight }} onClick={(e) => e.stopPropagation()}>
                                    <div className="px-3 pb-2 mb-1 border-b border-gray-100">
                                      <div className="text-[11px] font-bold text-slate-800 truncate">{patient.title || ""} {patient.name || "N/A"}</div>
                                      <div className="text-[9px] text-gray-400">{patient.phone || ""}</div>
                                    </div>
                                    <button onClick={(e) => { e.stopPropagation(); setOpenActionDropdown(null); handleRowClick(patient); }} className="w-full flex items-center gap-2 px-3 py-2 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-50 transition-colors"><FiEye className="w-3.5 h-3.5" /> View</button>
                                    <button onClick={(e) => { e.stopPropagation(); setOpenActionDropdown(null); handleEdit(patient, matchingBooking); }} className="w-full flex items-center gap-2 px-3 py-2 text-[11px] font-semibold text-blue-700 hover:bg-blue-50 transition-colors"><FiEdit2 className="w-3.5 h-3.5" /> Edit</button>
                                    {matchingBooking && (
                                      <>
                                        {hasDoctorConsultation(matchingBooking || patient) && <button onClick={(e) => { e.stopPropagation(); setOpenActionDropdown(null); openPrescriptionModal(matchingBooking); }} className="w-full flex items-center gap-2 px-3 py-2 text-[11px] font-semibold text-teal-700 hover:bg-teal-50 transition-colors"><FaPrescription className="w-3.5 h-3.5" /> Prescription</button>}
                                        <button onClick={(e) => { e.stopPropagation(); setOpenActionDropdown(null); openVitalsModal(matchingBooking); }} className="w-full flex items-center gap-2 px-3 py-2 text-[11px] font-semibold text-pink-700 hover:bg-pink-50 transition-colors"><FaHeartbeat className="w-3.5 h-3.5" /> Vitals</button>
                                        {!isDoctorUser && <button onClick={(e) => { e.stopPropagation(); setOpenActionDropdown(null); openBillingModal(matchingBooking); }} disabled={invoiceLoading === matchingBooking._id} className={`w-full flex items-center gap-2 px-3 py-2 text-[11px] font-semibold transition-colors disabled:opacity-50 ${matchingBooking?.invoiceUrl ? "text-blue-700 hover:bg-blue-50" : "text-emerald-700 hover:bg-emerald-50"}`}>
                                          {invoiceLoading === matchingBooking._id ? (<FiRefreshCw className="w-3.5 h-3.5 animate-spin" />) : (<FaFileInvoiceDollar className="w-3.5 h-3.5" />)}
                                          {matchingBooking?.invoiceUrl ? "View Invoice" : "Generate Bill"}
                                        </button>}
                                        {isAdmin && <div className="border-t border-gray-100 mt-1 pt-1">
                                          <button onClick={(e) => { e.stopPropagation(); setOpenActionDropdown(null); handleToggleActiveStatus(patient); }} disabled={isToggling} className={`w-full flex items-center gap-2 px-3 py-2 text-[11px] font-semibold transition-colors disabled:opacity-50 ${isActive ? "text-emerald-700 hover:bg-emerald-50" : "text-gray-600 hover:bg-gray-50"}`}>
                                            {isToggling ? (<FiRefreshCw className="w-3.5 h-3.5 animate-spin" />) : isActive ? (<FaToggleOn className="w-4 h-4 text-emerald-600" />) : (<FaToggleOff className="w-4 h-4 text-gray-500" />)}
                                            {isActive ? "Mark Inactive" : "Mark Active"}
                                          </button>
                                        </div>}
                                      </>
                                    )}
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>

              {/* MOBILE CARD VIEW */}
              <div className="lg:hidden p-3 space-y-3 bg-gray-50/50">
                {currentPatients.map((patient, idx) => {
                  const matchingBooking = getMatchingBooking(patient);
                  const bookingStatus = getBookingStatus(patient);
                  const appointmentDate = getAppointmentDate(patient);
                  const slotTiming = getSlotTiming(patient);
                  const paidInfo = isDoctorUser ? getClinicOnlyPaidInfo(matchingBooking) : getBookingPaidInfo(matchingBooking);
                  const amountBreakdown = getAmountBreakdown(matchingBooking);
                  const isActive = getPatientActiveStatus(patient);
                  const isToggling = togglingStatus === patient._id;
                  const discountAmount = (Number(matchingBooking?.discount) || 0) + bookingItemDiscountTotal(matchingBooking);
                  const bookingTypeInfo = getBookingType(matchingBooking);
                  const BookingTypeIcon = bookingTypeInfo.icon;
                  const offerApplied = matchingBooking?.offerApplied;
                  const mStatusColors = getStatusColors(bookingStatus);
                  const mCatStatuses = getCategoryStatuses(matchingBooking);
                  const mReferredByCustomer = matchingBooking?.referredByCustomer || patient.referredByCustomer || "";
                  const mReferredByDoctor = matchingBooking?.referredByDoctor || patient.referredByDoctor || "";
                  const mPrescUrl = getPrescriptionUrl(patient);

                  return (
                    <div key={patient._id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                      <div className="flex items-center justify-between gap-2 p-3 border-b border-gray-100 bg-gradient-to-r from-blue-50/60 to-indigo-50/60">
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-bold flex items-center justify-center text-xs flex-shrink-0">
                            {patient.name ? patient.name.charAt(0).toUpperCase() : "P"}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-bold text-slate-800 text-sm truncate">{patient.title || ""} {patient.name || "N/A"}</div>
                            <div className="text-[11px] text-gray-500 flex items-center gap-1 flex-wrap">
                              <FaPhoneAlt className="text-[9px]" /> {patient.phone || "N/A"}
                              {matchingBooking?.customPID && (
                                <span className="text-[9px] font-bold font-mono text-slate-600 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded ml-1">
                                  {matchingBooking.customPID}
                                </span>
                              )}
                              {matchingBooking?.createdAt && (
                                <span className="text-[9px] text-slate-500 ml-1">
                                  {formatDateToDDMMYYYY(matchingBooking.createdAt)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        {isAdmin ? <button onClick={(e) => { e.stopPropagation(); handleToggleActiveStatus(patient); }} disabled={isToggling} className={`flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full uppercase border-2 flex-shrink-0 ${isActive ? "bg-emerald-50 text-emerald-700 border-emerald-400" : "bg-gray-100 text-gray-600 border-gray-400"} disabled:opacity-50`}>
                          {isToggling ? <FiRefreshCw className="w-3 h-3 animate-spin" /> : isActive ? <FaToggleOn className="w-4 h-4 text-emerald-600" /> : <FaToggleOff className="w-4 h-4 text-gray-500" />}
                          <span>{isActive ? "Active" : "Inactive"}</span>
                        </button> : (<span className={`flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full uppercase border-2 flex-shrink-0 ${isActive ? "bg-emerald-50 text-emerald-700 border-emerald-400" : "bg-gray-100 text-gray-600 border-gray-400"} disabled:opacity-50`}><span>{isActive ? "Active" : "Inactive"}</span></span>)}
                      </div>

                      <div className="p-3 space-y-2.5">
                        <div className="grid grid-cols-2 gap-2 text-[11px]">
                          <div><div className="text-[9px] font-bold uppercase text-gray-400">Doctor</div><div className="font-semibold text-purple-700 truncate">{matchingBooking?.doctorName || "N/A"}</div></div>
                          <div><div className="text-[9px] font-bold uppercase text-gray-400">Age / Gender</div><div className="font-semibold text-slate-700">{patient.age || "N/A"} yrs · {patient.gender || "N/A"}</div></div>
                          <div>
                            <div className="text-[9px] font-bold uppercase text-gray-400">Booking Type</div>
                            <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${bookingTypeInfo.color}`}>
                              <BookingTypeIcon className="w-2.5 h-2.5" /> {bookingTypeInfo.label}
                            </span>
                          </div>
                          <div><div className="text-[9px] font-bold uppercase text-gray-400">Appt. Date</div><div className="font-semibold text-slate-700">{formatDateToDDMMYYYY(appointmentDate)}</div></div>
                          <div><div className="text-[9px] font-bold uppercase text-gray-400">Slot Time</div><div className="font-semibold text-blue-700">{slotTiming !== "-" ? slotTiming : "N/A"}</div></div>
                          {matchingBooking && (
                            <div>
                              <div className="text-[9px] font-bold uppercase text-gray-400">Status</div>
                              <button onClick={(e) => { e.stopPropagation(); setStatusModalBooking(matchingBooking); setShowStatusModal(true); }} className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${mStatusColors.bg} ${mStatusColors.text} ${mStatusColors.border}`} title="Change Booking Status">
                                {bookingStatus || "N/A"}
                              </button>
                            </div>
                          )}
                          <div className="col-span-2">
                            <div className="text-[9px] font-bold uppercase text-gray-400">Booked By</div>
                            {matchingBooking?.addedBy?.name ? (
                              <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                                <span className="font-semibold text-slate-700 text-[11px] truncate max-w-[140px]" title={matchingBooking.addedBy.name}>
                                  {matchingBooking.addedBy.name}
                                </span>
                                {matchingBooking.addedBy.empId && (
                                  <span className="text-[9px] font-bold font-mono text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                                    {matchingBooking.addedBy.empId}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-[10px] text-gray-400 italic">—</span>
                            )}
                          </div>
                        </div>

                        {offerApplied && offerApplied.offerAmount > 0 && (
                          <div className="p-2 bg-amber-50 rounded-lg border border-amber-200 flex items-center justify-between">
                            <span className="text-[10px] font-bold text-amber-700 flex items-center gap-1"><FaGift className="w-3 h-3" /> {offerApplied.offerName}</span>
                            <span className="text-xs font-extrabold text-amber-900">− ₹{offerApplied.offerAmount}</span>
                          </div>
                        )}

                        {(mReferredByCustomer || mReferredByDoctor) && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[9px] font-bold uppercase text-gray-400">Referred By</span>
                            {mReferredByCustomer && (
                              <span className="flex items-center gap-1 text-[10px] font-medium text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded"><FaUserFriends className="text-[8px]" /> {mReferredByCustomer}</span>
                            )}
                            {mReferredByDoctor && (
                              <span className="flex items-center gap-1 text-[10px] font-medium text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded"><FaUserMdIcon className="text-[8px]" /> {mReferredByDoctor}</span>
                            )}
                          </div>
                        )}

                        <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-gray-100">
                          <div className="text-center p-1.5 rounded-lg bg-blue-50 border border-blue-200">
                            <div className="text-[8px] font-bold text-blue-600 uppercase">Clinic</div>
                            <div className="text-xs font-extrabold text-blue-800">₹{Math.round(Number(amountBreakdown?.clinic) || 0)}</div>
                          </div>
                          {!isDoctorUser && (<>
                            <div className="text-center p-1.5 rounded-lg bg-purple-50 border border-purple-200">
                              <div className="text-[8px] font-bold text-purple-600 uppercase">Lab</div>
                              <div className="text-xs font-extrabold text-purple-800">₹{Math.round(Number(amountBreakdown?.lab) || 0)}</div>
                            </div>
                            <div className="text-center p-1.5 rounded-lg bg-green-50 border border-green-200">
                              <div className="text-[8px] font-bold text-green-600 uppercase">Pharmacy</div>
                              <div className="text-xs font-extrabold text-green-800">₹{Math.round(Number(amountBreakdown?.pharmacy) || 0)}</div>
                            </div>
                          </>)}
                        </div>

                        {matchingBooking && (
                          <div className={`grid ${isDoctorUser ? "grid-cols-1" : "grid-cols-3"} gap-1.5`}>
                            {(isDoctorUser ? ["clinic"] : ["clinic", "lab", "pharmacy"]).map((cat) => {
                              const cs = mCatStatuses[cat] || "Due";
                              const cc = getPaymentStatusColors(cs);
                              const mode = getCategoryPaymentModeDisplay(matchingBooking, cat);
                              return (
                                <div key={cat} className="text-center p-1 rounded-lg bg-gray-50 border border-gray-200">
                                  {cs === "Empty" ? (
                                    <span className="text-[9px] font-bold uppercase text-gray-400">— N/A</span>
                                  ) : (
                                    <span className={`inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase border ${cc.bg} ${cc.text} ${cc.border}`}>{cs}</span>
                                  )}
                                  {mode ? <div className="text-[9px] font-bold uppercase text-slate-600 mt-0.5 truncate">{mode}</div> : null}
                                </div>
                              );
                            })}
                          </div>
                        )}

                        <div className="grid grid-cols-4 gap-1.5 pt-2 border-t border-gray-100 text-[10px]">
                          <div className="text-center"><div className="text-[8px] font-bold uppercase text-gray-400">Total</div><div className="font-bold text-slate-800">₹{Math.round(paidInfo.final)}</div></div>
                          <div className="text-center"><div className="text-[8px] font-bold uppercase text-gray-400">Paid</div><div className="font-bold text-emerald-700">₹{Math.round(paidInfo.paid)}</div></div>
                          <div className="text-center"><div className="text-[8px] font-bold uppercase text-gray-400">Due</div><div className={`font-bold ${paidInfo.balance > 0 ? "text-red-600" : "text-gray-400"}`}>₹{Math.round(paidInfo.balance)}</div></div>
                          <div className="text-center"><div className="text-[8px] font-bold uppercase text-gray-400">Disc.</div><div className={`font-bold ${discountAmount > 0 ? "text-red-600" : "text-gray-400"}`}>{discountAmount > 0 ? `−₹${Math.round(discountAmount)}` : "—"}</div></div>
                        </div>

                        <div className="flex items-center justify-center gap-1.5 pt-2 border-t border-gray-100 flex-wrap">
                          <button onClick={(e) => { e.stopPropagation(); handleRowClick(patient); }} className="flex items-center gap-1 px-2.5 py-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg text-[10px] font-bold"><FiEye className="w-3.5 h-3.5" /> View</button>
                          <button onClick={(e) => { e.stopPropagation(); handleEdit(patient, matchingBooking); }} className="flex items-center gap-1 px-2.5 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg text-[10px] font-bold"><FiEdit2 className="w-3.5 h-3.5" /> Edit</button>
                          {hasDoctorConsultation(matchingBooking || patient) && (<button type="button" onClick={(e) => { e.stopPropagation(); openPrescriptionUploadModal(patient); }} className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-bold border ${mPrescUrl ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-600 border-rose-200"}`}>
                            {mPrescUrl ? <FaCheckCircle className="w-3.5 h-3.5" /> : <FaPlus className="w-3.5 h-3.5" />} {mPrescUrl ? "Uploaded" : "Upload"}
                          </button>)}
                          {matchingBooking && (
                            <>
                              {hasDoctorConsultation(matchingBooking) && <button onClick={(e) => { e.stopPropagation(); openPrescriptionModal(matchingBooking); }} className="flex items-center gap-1 px-2.5 py-1.5 bg-teal-50 text-teal-600 hover:bg-teal-100 rounded-lg text-[10px] font-bold"><FaPrescription className="w-3.5 h-3.5" /> Rx</button>}
                              <button onClick={(e) => { e.stopPropagation(); openVitalsModal(matchingBooking); }} className="flex items-center gap-1 px-2.5 py-1.5 bg-pink-50 text-pink-600 hover:bg-pink-100 rounded-lg text-[10px] font-bold"><FaHeartbeat className="w-3.5 h-3.5" /> Vitals</button>
                              {!isDoctorUser && <button onClick={(e) => { e.stopPropagation(); openBillingModal(matchingBooking); }} disabled={invoiceLoading === matchingBooking._id} className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-bold ${matchingBooking?.invoiceUrl ? "bg-blue-100 text-blue-700" : "bg-emerald-50 text-emerald-600"} disabled:opacity-50`}>
                                {invoiceLoading === matchingBooking._id ? <FiRefreshCw className="w-3.5 h-3.5 animate-spin" /> : <FaFileInvoiceDollar className="w-3.5 h-3.5" />} {matchingBooking?.invoiceUrl ? "Invoice" : "Bill"}
                              </button>}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 border-t bg-gray-50/30">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span>Show</span>
                    <select value={itemsPerPage} onChange={handleItemsPerPageChange} className="p-1 border rounded-md bg-white">
                      <option value={5}>5</option><option value={10}>10</option><option value={20}>20</option><option value={50}>50</option>
                    </select>
                    <span>entries</span>
                  </div>
                  <div className="text-xs text-gray-500">Showing <strong>{displayTotal === 0 ? 0 : indexOfFirstItem + 1} - {Math.min(indexOfLastItem, displayTotal)}</strong> of <strong>{displayTotal}</strong></div>
                </div>
                <div className="flex items-center justify-center flex-wrap gap-1.5">
                  <button onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1} className={`px-2.5 py-1 text-xs font-semibold border rounded-lg ${currentPage === 1 ? "text-gray-400 bg-gray-100 cursor-not-allowed" : "text-gray-700 bg-white hover:bg-gray-50"}`}>Prev</button>
                  {getPageNumbers().map((page, i) => (
                    <button key={i} onClick={() => typeof page === "number" && setCurrentPage(page)} disabled={page === "..."} className={`px-3 py-1 text-xs font-semibold border rounded-lg min-w-[32px] ${page === "..." ? "text-gray-400 border-transparent" : currentPage === page ? "text-white bg-blue-600 border-blue-600" : "text-gray-700 bg-white hover:bg-gray-50"}`}>{page}</button>
                  ))}
                  <button onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages || totalPages === 0} className={`px-2.5 py-1 text-xs font-semibold border rounded-lg ${currentPage === totalPages ? "text-gray-400 bg-gray-100 cursor-not-allowed" : "text-gray-700 bg-white hover:bg-gray-50"}`}>Next</button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* INVOICE PDF VIEWER MODAL */}
        {showInvoiceModal && invoiceModalUrl && (
          <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-5xl shadow-2xl border flex flex-col max-h-[95vh]">
              <div className="flex items-center justify-between px-6 py-4 border-b bg-white rounded-t-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center"><FaFileInvoiceDollar /></div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-base">Invoice Preview</h3>
                    <p className="text-xs text-gray-500">{invoiceModalBooking?.patientTitle} {invoiceModalBooking?.patientName} • {invoiceModalBooking?.patientPhone}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => window.open(invoiceModalUrl, "_blank")} className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg"><FaExternalLinkAlt className="w-3 h-3" /> Open</button>
                  <button
                    onClick={async () => {
                      try {
                        // 1. Patient ke naam se file ka naam banao
                        const patientName = `${invoiceModalBooking?.patientTitle || ""}_${invoiceModalBooking?.patientName || "Patient"}`.trim().replace(/\s+/g, '_');
                        const fileName = `Invoice_${patientName}_${invoiceModalBooking?.invoiceNo || invoiceModalBooking?._id}.pdf`;

                        // 2. File ko fetch karo (taaki download force ho sake)
                        const response = await fetch(invoiceModalUrl);
                        const blob = await response.blob();

                        // 3. Blob URL banake direct download trigger karo
                        const blobUrl = window.URL.createObjectURL(blob);
                        const a = document.createElement("a");
                        a.href = blobUrl;
                        a.download = fileName; // Yeh attribute new tab kholne se rokta hai
                        document.body.appendChild(a);
                        a.click();

                        // 4. Cleanup
                        document.body.removeChild(a);
                        window.URL.revokeObjectURL(blobUrl);
                        showToast("📥 Invoice downloaded successfully!", "success");
                      } catch (error) {
                        console.error("Download failed:", error);
                        showToast("Failed to download invoice", "error");
                      }
                    }}
                    className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm"
                  >
                    <FaDownload className="w-3 h-3" /> Download
                  </button>                  <button onClick={() => handleSendInvoice(invoiceModalBooking)} disabled={invoiceSending === invoiceModalBooking?._id} className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-white bg-green-600 hover:bg-green-700 rounded-lg disabled:opacity-50">
                    {invoiceSending === invoiceModalBooking?._id ? (<FiRefreshCw className="w-3 h-3 animate-spin" />) : (<FaWhatsapp className="w-3 h-3" />)}
                    {invoiceSending === invoiceModalBooking?._id ? "Sending..." : "Send Invoice"}
                  </button>
                  <button onClick={handlePrintInvoice} className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"><FaPrint className="w-3 h-3" /> Print</button>
                  <button onClick={() => { setShowInvoiceModal(false); setInvoiceModalUrl(""); setInvoiceModalBooking(null); }} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100"><FaTimes className="w-4 h-4" /></button>
                </div>
              </div>
              <div className="flex-1 overflow-hidden bg-gray-100">
                <iframe id="invoice-pdf-iframe" src={invoiceModalUrl} title="Invoice PDF" className="w-full h-full border-0" style={{ minHeight: "70vh" }} />
              </div>
              <div className="flex justify-end gap-3 px-6 py-3 border-t bg-gray-50/50 rounded-b-2xl">
                <button onClick={() => { setShowInvoiceModal(false); setInvoiceModalUrl(""); setInvoiceModalBooking(null); }} className="px-5 py-2 rounded-lg text-xs font-bold bg-gray-200 hover:bg-gray-300 text-gray-700">Close</button>
              </div>
            </div>
          </div>
        )}


        {/* ✅ PRESCRIPTION UPLOAD MODAL */}
        {showPrescriptionUploadModal && prescriptionUploadBooking && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[99999] p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col">

              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b bg-gradient-to-r from-purple-50 to-indigo-50">
                <div className="flex items-center gap-2">
                  <FaFilePdf className="w-4 h-4 text-purple-600" />
                  <h3 className="text-sm font-bold text-gray-800">
                    {prescriptionUploadMode === "view" ? "Prescription" : "Upload Prescription"}
                  </h3>
                </div>
                <button
                  onClick={() => {
                    setShowPrescriptionUploadModal(false);
                    setPrescriptionUploadBooking(null);
                    setPrescriptionFile(null);
                    setPrescriptionPreview("");
                    setPrescriptionRemarks("");
                  }}
                  className="p-1.5 hover:bg-gray-100 rounded-lg"
                >
                  <FaTimes className="w-4 h-4 text-gray-500" />
                </button>
              </div>

              {/* Patient info */}
              <div className="px-4 py-2 bg-gray-50 border-b text-xs">
                <span className="font-bold text-gray-800">
                  {prescriptionUploadBooking.patientTitle}{" "}
                  {prescriptionUploadBooking.patientName}
                </span>
                <span className="text-gray-500 ml-2">
                  • PID: {prescriptionUploadBooking.customPID || "—"}
                </span>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto p-4">

                {/* ✅ Existing prescription banner (jab upload ho chuka hai) */}
                {prescriptionPreview && prescriptionUploadMode === "view" && (
                  <div className="mb-3">
                    <div className="flex items-center gap-2 mb-2 p-2 bg-emerald-50 border border-emerald-200 rounded-lg">
                      <FaCheckCircle className="w-4 h-4 text-emerald-600" />
                      <span className="text-[11px] font-bold text-emerald-700">
                        Prescription already uploaded
                      </span>
                    </div>

                    {/* ✅ Preview / Download link */}
                    <div className="rounded-lg overflow-hidden border border-gray-200 bg-gray-50">
                      {prescriptionPreview.toLowerCase().endsWith(".pdf") ? (
                        <a
                          href={getPrescriptionFileSrc(prescriptionPreview)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center gap-2 py-8 text-purple-600 font-bold text-xs hover:bg-purple-50"
                        >
                          <FaFilePdf className="w-6 h-6" />
                          Open PDF Prescription
                          <FaExternalLinkAlt className="w-3 h-3" />
                        </a>
                      ) : (
                        <a
                          href={getPrescriptionFileSrc(prescriptionPreview)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block"
                        >
                          <img
                            src={getPrescriptionFileSrc(prescriptionPreview)}
                            alt="Prescription"
                            className="w-full max-h-64 object-contain bg-white"
                          />
                        </a>
                      )}
                    </div>

                    {/* ✅ Upload date */}
                    {prescriptionUploadBooking.prescriptionUploadedAt && (
                      <p className="text-[10px] text-gray-500 mt-1.5 text-center">
                        Uploaded on{" "}
                        {new Date(prescriptionUploadBooking.prescriptionUploadedAt).toLocaleString()}
                      </p>
                    )}

                    {/* ✅ Replace button */}
                    <button
                      type="button"
                      onClick={() => {
                        setPrescriptionUploadMode("upload");
                        setPrescriptionFile(null);
                      }}
                      className="w-full mt-3 flex items-center justify-center gap-2 px-3 py-2 rounded-lg border-2 border-dashed border-purple-300 bg-purple-50 text-purple-700 text-xs font-bold hover:bg-purple-100"
                    >
                      <FaEdit className="w-3.5 h-3.5" />
                      Replace / Re-upload Prescription
                    </button>
                  </div>
                )}

                {prescriptionUploadMode === "upload" && (
                  <>
                    {isScanning && scannedImageBase64 ? (
                      <div className="fixed inset-0 z-[99999] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
                        {/* 🆕 Chhota Centered Modal - Ab ye full screen nahi dikhega */}
                        <div className="bg-gray-900 rounded-2xl shadow-2xl border border-gray-700 w-full max-w-3xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">

                          {/* Header */}
                          <div className="flex justify-between items-center p-4 border-b border-gray-800 bg-gray-950">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                                <FaFilePdf className="text-white text-sm" />
                              </div>
                              <h3 className="font-bold text-white text-lg">Scan Document</h3>
                            </div>
                            <button
                              onClick={() => { setIsScanning(false); setScannedImageBase64(null); setPrescriptionFile(null); setScanApplied(false); setScanEffectApplying(false); }}
                              className="text-gray-400 hover:text-white font-bold text-sm px-3 py-1.5 rounded-lg hover:bg-gray-800 transition-colors"
                            >
                              Cancel
                            </button>
                          </div>

                          {/* Image Area */}
                          <div className="flex-1 relative flex items-center justify-center p-6 bg-black min-h-[400px] max-h-[65vh] overflow-auto">
                            <canvas
                              id="scanCanvas"
                              className="max-w-full max-h-full object-contain shadow-lg border border-blue-500/30 rounded-lg"
                              style={{ maxHeight: '55vh' }}
                            ></canvas>
                          </div>

                          {/* Footer Buttons */}
                          <div className="p-4 bg-gray-950 border-t border-gray-800 flex justify-center gap-4">

                            {/* 🆕 SCAN BUTTON WITH LOADING & APPLIED STATE */}
                            <button
                              onClick={() => {
                                if (scanEffectApplying || scanApplied) return;

                                setScanEffectApplying(true); // Loading start

                                const img = new Image();
                                img.onload = () => {
                                  // Heavy image processing ko next tick me chalao taaki "Processing..." turant dikhe
                                  setTimeout(() => {
                                    // Bade photo ko 1600px tak chhota karo (fast + chhota PDF)
                                    const MAX = 1600;
                                    const ratio = Math.min(1, MAX / Math.max(img.width, img.height));
                                    const w = Math.round(img.width * ratio), h = Math.round(img.height * ratio);
                                    const work = document.createElement("canvas");
                                    work.width = w; work.height = h;
                                    const wctx = work.getContext("2d");
                                    wctx.drawImage(img, 0, 0, w, h);

                                    const imageData = wctx.getImageData(0, 0, w, h);
                                    const data = imageData.data;

                                    // Grayscale + auto-contrast (dark/light 2% clip) => saaf scan look, harsh black-white nahi
                                    const hist = new Array(256).fill(0);
                                    for (let i = 0; i < data.length; i += 4) {
                                      const g = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
                                      data[i] = g; hist[g]++;
                                    }
                                    const total = w * h;
                                    let acc = 0, low = 0, high = 255;
                                    for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= total * 0.02) { low = v; break; } }
                                    acc = 0;
                                    for (let v = 255; v >= 0; v--) { acc += hist[v]; if (acc >= total * 0.02) { high = v; break; } }
                                    const range = Math.max(1, high - low);
                                    for (let i = 0; i < data.length; i += 4) {
                                      const val = Math.max(0, Math.min(255, ((data[i] - low) * 255) / range));
                                      data[i] = val; data[i + 1] = val; data[i + 2] = val;
                                    }
                                    wctx.putImageData(imageData, 0, 0);

                                    // Processed image save (canvas useEffect isse khud redraw karega)
                                    setScannedImageBase64(work.toDataURL("image/jpeg", 0.92));
                                    setScanEffectApplying(false);
                                    setScanApplied(true); // ✅ button "Applied" ban jayega
                                  }, 60);
                                };
                                img.src = scannedImageBase64;
                              }}
                              disabled={scanEffectApplying || scanApplied}
                              className={`px-8 py-3 rounded-xl font-bold flex items-center gap-2 transition-all ${scanApplied
                                  ? "bg-emerald-600 text-white cursor-default"
                                  : scanEffectApplying
                                    ? "bg-blue-600/50 cursor-wait text-blue-200"
                                    : "bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-900/50 hover:scale-105 active:scale-95"
                                }`}
                            >
                              {scanApplied ? (
                                <>
                                  <FaCheckCircle className="w-4 h-4" /> Applied
                                </>
                              ) : scanEffectApplying ? (
                                <>
                                  <FiRefreshCw className="w-4 h-4 animate-spin" /> Processing...
                                </>
                              ) : (
                                <>
                                  <FaMagic className="w-4 h-4" /> Apply Scan Effect
                                </>
                              )}
                            </button>

                            {/* SKIP BUTTON */}
                            <button
                              onClick={() => {
                                setIsScanning(false); // Yahan se hi scanner band hoga
                                showToast(scanApplied ? "Scanned image ready to upload" : "Original image will be used", scanApplied ? "success" : "info");
                              }}
                              disabled={scanEffectApplying}
                              className={`px-8 py-3 text-white font-bold rounded-xl transition-all hover:scale-105 active:scale-95 border disabled:opacity-50 ${scanApplied ? "bg-blue-600 hover:bg-blue-700 border-blue-500" : "bg-gray-800 hover:bg-gray-700 border-gray-700"}`}
                            >
                              {scanApplied ? "Done" : "Skip Scan"}
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      // Normal Upload UI (Jab scan na ho)
                      <div className="grid grid-cols-2 gap-2 mb-3">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border-2 border-dashed border-blue-300 bg-blue-50 text-blue-700 text-xs font-bold hover:bg-blue-100"
                        >
                          <FaDownload className="w-3.5 h-3.5" /> Choose File
                        </button>
                        <button
                          type="button"
                          onClick={() => cameraInputRef.current?.click()}
                          className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border-2 border-dashed border-emerald-300 bg-emerald-50 text-emerald-700 text-xs font-bold hover:bg-emerald-100"
                        >
                          <FaPlus className="w-3.5 h-3.5" /> Take Photo (Scan)
                        </button>
                      </div>
                    )}
                    {/* Hidden Inputs */}
                    <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePrescriptionFileChange} className="hidden" />
                    <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" onChange={handlePrescriptionFileChange} className="hidden" />

                    {/* Remarks Section (Hamesha dikhega) */}
                    <label className="block text-[11px] font-bold text-gray-700 mb-1 mt-4">
                      Remarks (optional)
                    </label>
                    <textarea
                      value={prescriptionRemarks}
                      onChange={(e) => setPrescriptionRemarks(e.target.value)}
                      rows={2}
                      className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400"
                      placeholder="Any notes about prescription..."
                    />
                  </>
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-end gap-2 px-4 py-3 border-t bg-gray-50">
                <button
                  onClick={() => {
                    setShowPrescriptionUploadModal(false);
                    setPrescriptionUploadBooking(null);
                    setPrescriptionFile(null);
                    setPrescriptionPreview("");
                    setPrescriptionRemarks("");
                  }}
                  className="px-3 py-1.5 text-xs font-bold text-gray-600 hover:bg-gray-200 rounded-lg"
                >
                  {prescriptionUploadMode === "view" ? "Close" : "Cancel"}
                </button>

                {prescriptionUploadMode === "upload" && (
                  <button
                    onClick={handleSavePrescription}
                    disabled={uploadingPrescription || !prescriptionFile}
                    className="px-4 py-1.5 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-lg disabled:opacity-50 flex items-center gap-1.5"
                  >
                    {uploadingPrescription ? (
                      <>
                        <FaClock className="w-3 h-3 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <FaCheckCircle className="w-3 h-3" />
                        Save
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
        {/* FILTER CALCULATION POPUP */}
        {showCalculationPopup && calculationData && !userClosedCalcPopup && (
          <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-[99999] flex items-center justify-center p-2 sm:p-4">
            <div className="bg-white rounded-2xl w-full max-w-5xl shadow-2xl border border-gray-200 max-h-[92vh] overflow-hidden flex flex-col">
              <div className="flex items-center justify-between px-5 py-4 border-b bg-gradient-to-r from-indigo-50 to-blue-50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center"><FaRupeeSign className="w-5 h-5" /></div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-base flex items-center gap-2 flex-wrap">
                      Filter Calculation Details
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 border border-indigo-200 uppercase">{timeFilter}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase ${revenueCategoryFilter === "clinic" ? "bg-blue-100 text-blue-700 border-blue-200" : revenueCategoryFilter === "lab" ? "bg-purple-100 text-purple-700 border-purple-200" : "bg-green-100 text-green-700 border-green-200"}`}>
                        {revenueCategoryFilter} Only
                      </span>
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">{calculationData.bookings.length} bookings with {revenueCategoryFilter} revenue — verification purposes</p>
                  </div>
                </div>
                <button onClick={() => { setShowCalculationPopup(false); setUserClosedCalcPopup(true); }} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100"><FaTimes className="w-4 h-4" /></button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 border-b bg-gray-50">
                <div className={`rounded-lg p-2.5 border ${revenueCategoryFilter === "clinic" ? "border-blue-200 bg-blue-50" : revenueCategoryFilter === "lab" ? "border-purple-200 bg-purple-50" : "border-green-200 bg-green-50"}`}>
                  <div className={`text-[9px] font-bold uppercase ${revenueCategoryFilter === "clinic" ? "text-blue-700" : revenueCategoryFilter === "lab" ? "text-purple-700" : "text-green-700"}`}>Cash</div>
                  <div className={`text-sm font-extrabold ${revenueCategoryFilter === "clinic" ? "text-blue-800" : revenueCategoryFilter === "lab" ? "text-purple-800" : "text-green-800"}`}>{fmt(calculationData.cash)}</div>
                </div>
                <div className={`rounded-lg p-2.5 border ${revenueCategoryFilter === "clinic" ? "border-blue-200 bg-blue-50" : revenueCategoryFilter === "lab" ? "border-purple-200 bg-purple-50" : "border-green-200 bg-green-50"}`}>
                  <div className={`text-[9px] font-bold uppercase ${revenueCategoryFilter === "clinic" ? "text-blue-700" : revenueCategoryFilter === "lab" ? "text-purple-700" : "text-green-700"}`}>Online</div>
                  <div className={`text-sm font-extrabold ${revenueCategoryFilter === "clinic" ? "text-blue-800" : revenueCategoryFilter === "lab" ? "text-purple-800" : "text-green-800"}`}>{fmt(calculationData.online)}</div>
                </div>
                <div className="rounded-lg p-2.5 border border-red-200 bg-red-50">
                  <div className="text-[9px] font-bold text-red-700 uppercase">Due</div>
                  <div className="text-sm font-extrabold text-red-800">{fmt(calculationData.totalDue)}</div>
                </div>
                <div className={`rounded-lg p-2.5 border-2 ${revenueCategoryFilter === "clinic" ? "border-blue-400 bg-blue-100" : revenueCategoryFilter === "lab" ? "border-purple-400 bg-purple-100" : "border-green-400 bg-green-100"}`}>
                  <div className={`text-[9px] font-bold uppercase ${revenueCategoryFilter === "clinic" ? "text-blue-800" : revenueCategoryFilter === "lab" ? "text-purple-800" : "text-green-800"}`}>Total ({revenueCategoryFilter})</div>
                  <div className={`text-sm font-extrabold ${revenueCategoryFilter === "clinic" ? "text-blue-900" : revenueCategoryFilter === "lab" ? "text-purple-900" : "text-green-900"}`}>{fmt(calculationData.total)}</div>
                </div>
              </div>

              <div className="flex-1 overflow-auto">
                <table className="w-full text-xs min-w-[600px]">
                  <thead className="bg-gray-100 sticky top-0 z-10">
                    <tr>
                      <th className="px-3 py-2 text-left font-bold text-gray-600" style={{ width: "40px" }}>#</th>
                      <th className="px-3 py-2 text-left font-bold text-gray-600">Patient</th>
                      <th className="px-3 py-2 text-left font-bold text-gray-600">Doctor</th>
                      <th className="px-3 py-2 text-left font-bold text-gray-600">Date</th>
                      <th className="px-3 py-2 text-right font-bold text-blue-700">Clinic</th>
                      <th className="px-3 py-2 text-right font-bold text-purple-700">Lab</th>
                      <th className="px-3 py-2 text-right font-bold text-green-700">Pharmacy</th>
                      <th className="px-3 py-2 text-right font-bold text-indigo-700 bg-indigo-50">{revenueCategoryFilter.toUpperCase()}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {calculationData.bookings.map((d, i) => (
                      <tr key={d.bookingId || i} className="border-b border-gray-100 hover:bg-blue-50/30">
                        <td className="px-3 py-2 text-gray-500 font-semibold">{i + 1}</td>
                        <td className="px-3 py-2">
                          <div className="font-semibold text-gray-800 truncate max-w-[140px]">{d.patientName}</div>
                          <div className="text-[10px] text-gray-400">{d.patientPhone}</div>
                        </td>
                        <td className="px-3 py-2 text-gray-600 truncate max-w-[120px]">{d.doctorName || "N/A"}</td>
                        <td className="px-3 py-2 text-gray-500">{formatDateToDDMMYYYY(d.date)}</td>
                        <td className={`px-3 py-2 text-right font-bold ${revenueCategoryFilter === "clinic" ? "text-blue-700 bg-blue-50/50" : "text-gray-400"}`}>₹{Math.round(d.clinic)}</td>
                        <td className={`px-3 py-2 text-right font-bold ${revenueCategoryFilter === "lab" ? "text-purple-700 bg-purple-50/50" : "text-gray-400"}`}>₹{Math.round(d.lab)}</td>
                        <td className={`px-3 py-2 text-right font-bold ${revenueCategoryFilter === "pharmacy" ? "text-green-700 bg-green-50/50" : "text-gray-400"}`}>₹{Math.round(d.pharmacy)}</td>
                        <td className="px-3 py-2 text-right font-extrabold text-indigo-800 bg-indigo-50/50">₹{Math.round(d.categoryAmount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-between items-center gap-3 px-5 py-3 border-t bg-gray-50">
                <div className="text-[11px] text-gray-500">💡 This popup shows the manual calculation breakdown. Use it to verify against backend response.</div>
                <button onClick={() => { setShowCalculationPopup(false); setUserClosedCalcPopup(true); }} className="px-4 py-2 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white">Got it, Close</button>
              </div>
            </div>
          </div>
        )}

        {/* PATIENT MODAL */}
        {showPatientModal && selectedPatient && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[70] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border">
              <div className="sticky top-0 bg-white z-10 flex items-center justify-between px-6 py-4 border-b">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center"><FaUserInjured /></div>
                  <div><h3 className="font-bold text-gray-900 text-base">Patient Profile & Appointments</h3><p className="text-xs text-gray-500">{selectedPatient.title} {selectedPatient.name} • {selectedPatient.phone}</p></div>
                </div>
                <button onClick={() => { setShowPatientModal(false); setPatientBookings([]); setSelectedPatient(null); }} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100"><FaTimes /></button>
              </div>
              <div className="p-6 space-y-6">
                {historyLoading ? (
                  <div className="py-12 text-center"><FiRefreshCw className="w-8 h-8 text-purple-600 animate-spin mx-auto mb-3" /><p className="text-sm text-gray-500">Loading...</p></div>
                ) : (
                  <>
                    <div className="bg-gradient-to-br from-purple-50 to-indigo-50 p-5 rounded-xl border border-purple-100">
                      <div className="flex items-center gap-4 mb-4 pb-4 border-b border-purple-200">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 text-white font-bold flex items-center justify-center text-2xl">
                          {selectedPatient.name ? selectedPatient.name.charAt(0).toUpperCase() : "P"}
                        </div>
                        <div className="flex-1">
                          <div className="font-bold text-gray-900 text-lg">{selectedPatient.title} {selectedPatient.name}</div>
                          <div className="text-sm text-gray-600 flex items-center gap-1 mt-0.5"><FaPhoneAlt className="text-[10px]" /> {selectedPatient.phone}</div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                        <div><div className="text-[10px] font-bold uppercase text-gray-400">Age</div><div className="font-semibold mt-0.5">{selectedPatient.age || "N/A"} Yrs</div></div>
                        <div><div className="text-[10px] font-bold uppercase text-gray-400">Gender</div><div className="font-semibold mt-0.5">{selectedPatient.gender || "N/A"}</div></div>
                        <div><div className="text-[10px] font-bold uppercase text-gray-400">City</div><div className="font-semibold mt-0.5">{selectedPatient.city || "N/A"}</div></div>
                        <div><div className="text-[10px] font-bold uppercase text-gray-400">Pincode</div><div className="font-semibold mt-0.5">{selectedPatient.pincode || "N/A"}</div></div>
                        <div className="col-span-2"><div className="text-[10px] font-bold uppercase text-gray-400">Address</div><div className="font-semibold mt-0.5">{selectedPatient.address || "N/A"}</div></div>
                        <div className="col-span-2"><div className="text-[10px] font-bold uppercase text-gray-400">Landmark</div><div className="font-semibold mt-0.5">{selectedPatient.landmark || "N/A"}</div></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-3"><FaCalendarAlt className="text-purple-600" /><h4 className="font-bold text-gray-900 text-sm">Appointment Records ({patientBookings.length})</h4></div>
                      {patientBookings.length === 0 ? (
                        <div className="text-center py-8 text-gray-400 text-sm bg-gray-50 rounded-xl border">No appointments booked yet.</div>
                      ) : (
                        <div className="space-y-4">
                          {patientBookings.map((booking, bIdx) => {
                            const paidInfo = getBookingPaidInfo(booking);
                            const statusColors = getStatusColors(booking.status);
                            return (
                              <div key={booking._id} className="bg-white border rounded-xl overflow-hidden shadow-sm">
                                <div className={`px-4 py-2.5 ${statusColors.bg} border-b ${statusColors.border} flex items-center justify-between`}>
                                  <div className="flex items-center gap-2.5 flex-wrap">
                                    <span className="font-bold text-gray-500 text-xs">#{bIdx + 1}</span>
                                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase border ${statusColors.text} ${statusColors.bg} ${statusColors.border}`}>{booking.status || "N/A"}</span>
                                    <span className="text-xs text-gray-600">{formatDateToDDMMYYYY(booking.appointmentDate || booking.date)}</span>
                                  </div>
                                </div>
                                <div className="p-4 space-y-2 text-xs">
                                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                    <div><div className="text-[10px] font-bold uppercase text-gray-400">Doctor</div><div className="font-bold">{booking.doctorName || "N/A"}</div></div>
                                    <div><div className="text-[10px] font-bold uppercase text-gray-400">Purpose</div><div className="font-bold">{booking.purpose || "N/A"}</div></div>
                                    <div><div className="text-[10px] font-bold uppercase text-gray-400">Total Fee</div><div className="font-extrabold text-slate-800">₹{Math.round(paidInfo.final)}</div></div>
                                    <div><div className="text-[10px] font-bold uppercase text-gray-400">Paid</div><div className="font-extrabold text-emerald-700">₹{Math.round(paidInfo.paid)}</div></div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
              <div className="flex justify-end px-6 py-4 border-t bg-gray-50/50 sticky bottom-0">
                <button onClick={() => { setShowPatientModal(false); setPatientBookings([]); setSelectedPatient(null); }} className="px-4 py-2 rounded-lg text-xs font-bold bg-gray-200 hover:bg-gray-300">Close</button>
              </div>
            </div>
          </div>
        )}

        {/* PARTIAL PAYMENT MODAL — Category-specific */}
        {showPartialModal && partialBooking && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[80] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border relative">
              <div className="flex items-center justify-between px-6 py-4 border-b">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl text-white flex items-center justify-center ${partialCategory === "clinic" ? "bg-blue-500" : partialCategory === "lab" ? "bg-purple-500" : partialCategory === "pharmacy" ? "bg-green-500" : "bg-amber-500"}`}>
                    {partialCategory === "clinic" ? <FaClinicMedical className="w-5 h-5" /> : partialCategory === "lab" ? <FaFlask className="w-5 h-5" /> : partialCategory === "pharmacy" ? <FaPills className="w-5 h-5" /> : <FaClock className="w-5 h-5" />}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-base">
                      {partialCategory ? `${partialCategory.charAt(0).toUpperCase() + partialCategory.slice(1)} Payment` : "Update Payment"}
                    </h3>
                    <p className="text-xs text-gray-500">{partialBooking.patientName} • {partialBooking.patientPhone}</p>
                  </div>
                </div>
                <button onClick={() => { setShowPartialModal(false); setPartialBooking(null); setPartialCategory(null); }} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100"><FaTimes className="w-4 h-4" /></button>
              </div>

              {(() => {
                const bd = getAmountBreakdown(partialBooking);
                const existing = partialBooking.categoryPayment || {};
                const wasPaid = partialBooking.paymentStatus === "Paid";

                if (partialCategory) {
                  const catAmt = Number(bd[partialCategory]) || 0;
                  const catPaid = existing?.[partialCategory]?.paidAmount !== undefined
                    ? Number(existing[partialCategory].paidAmount) || 0
                    : wasPaid ? catAmt : 0;
                  const catDue = Math.max(0, catAmt - catPaid);
                  return (
                    <div className="p-6 space-y-4">
                      <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                        <div className="text-[10px] font-bold uppercase text-gray-400 mb-3">{partialCategory} Summary</div>
                        <div className="space-y-2 text-xs">
                          <div className="flex justify-between items-center"><span className="text-gray-600">Category Amount</span><span className="font-bold text-gray-900 text-sm">₹{Math.round(catAmt)}</span></div>
                          <div className="flex justify-between items-center"><span className="text-gray-600">Already Paid</span><span className="font-bold text-emerald-700">₹{Math.round(catPaid)}</span></div>
                          <div className="flex justify-between items-center pt-2 border-t-2 border-gray-800"><span className="font-bold text-gray-800">Due Amount</span><span className="font-bold text-red-600 text-lg">₹{Math.round(catDue)}</span></div>
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><FaMoneyBillWave className="text-purple-600" /> Payment Type</label>
                        <select value={partialPaymentType} onChange={(e) => setPartialPaymentType(e.target.value)} className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2.5 text-sm font-semibold text-gray-800">
                          {PAYMENT_TYPE_OPTIONS.map((o) => (<option key={o.value} value={o.value}>{o.label}</option>))}
                        </select>
                      </div>
                      <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-[11px] text-blue-800">
                          <b>{partialCategory.charAt(0).toUpperCase() + partialCategory.slice(1)}</b> will be marked as Fully Paid (<b>₹{Math.round(catDue)}</b>).
                          <br />
                          <span className="text-emerald-700 font-semibold">✅ Other categories will remain UNCHANGED.</span>
                        </p>
                      </div>
                    </div>
                  );
                }

                const finalPayable = getBookingFinalPayable(partialBooking);
                const paidInfo = getBookingPaidInfo(partialBooking);
                return (
                  <div className="p-6 space-y-4">
                    <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                      <div className="text-[10px] font-bold uppercase text-gray-400 mb-3">Payment Summary</div>
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between items-center"><span className="text-gray-600">Total Payable</span><span className="font-bold text-gray-900 text-sm">₹{Math.round(finalPayable)}</span></div>
                        <div className="flex justify-between items-center"><span className="text-gray-600">Already Paid</span><span className="font-bold text-emerald-700">₹{Math.round(paidInfo.paid)}</span></div>
                        <div className="flex justify-between items-center pt-2 border-t-2 border-gray-800"><span className="font-bold text-gray-800">Due Amount</span><span className="font-bold text-red-600 text-lg">₹{Math.round(paidInfo.balance)}</span></div>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><FaMoneyBillWave className="text-purple-600" /> Payment Type</label>
                      <select value={partialPaymentType} onChange={(e) => setPartialPaymentType(e.target.value)} className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2.5 text-sm font-semibold text-gray-800">
                        {PAYMENT_TYPE_OPTIONS.map((o) => (<option key={o.value} value={o.value}>{o.label}</option>))}
                      </select>
                    </div>
                  </div>
                );
              })()}

              <div className="flex justify-end gap-3 px-6 py-4 border-t bg-gray-50/50">
                <button onClick={() => { setShowPartialModal(false); setPartialBooking(null); setPartialCategory(null); }} className="px-4 py-2 rounded-lg text-xs font-bold bg-gray-200 hover:bg-gray-300 text-gray-700">Cancel</button>
                <button onClick={handleMarkFullPaid} disabled={savingPartial} className="px-5 py-2 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm flex items-center gap-1.5 disabled:opacity-50">
                  {savingPartial ? <FiRefreshCw className="w-3.5 h-3.5 animate-spin" /> : <FaCheckCircle className="w-3.5 h-3.5" />}
                  {savingPartial ? "Saving..." : partialCategory ? `Mark ${partialCategory.charAt(0).toUpperCase() + partialCategory.slice(1)} Paid` : "Mark as Fully Paid"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* PAYMENT TYPE EDIT MODAL */}
        {showPaymentTypeEditModal && paymentTypeEditBooking && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[95] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl border relative">
              <div className="flex items-center justify-between px-5 py-4 border-b">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-slate-700 text-white flex items-center justify-center"><FaMoneyBillWave className="w-4 h-4" /></div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm">Change Payment Type</h3>
                    <p className="text-[10px] text-gray-500 truncate">{paymentTypeEditBooking.patientName}</p>
                  </div>
                </div>
                <button onClick={() => { setShowPaymentTypeEditModal(false); setPaymentTypeEditBooking(null); }} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100"><FaTimes className="w-4 h-4" /></button>
              </div>
              <div className="p-5 space-y-3">
                <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider">Select Payment Type</label>
                <select value={paymentTypeEditValue} onChange={(e) => setPaymentTypeEditValue(e.target.value)} className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2.5 text-sm font-semibold text-gray-800">
                  {PAYMENT_TYPE_OPTIONS.map((o) => (<option key={o.value} value={o.value}>{o.label}</option>))}
                </select>
              </div>
              <div className="flex justify-end gap-3 px-5 py-3 border-t bg-gray-50/50 rounded-b-2xl">
                <button onClick={() => { setShowPaymentTypeEditModal(false); setPaymentTypeEditBooking(null); }} className="px-4 py-2 rounded-lg text-xs font-bold bg-gray-200 hover:bg-gray-300 text-gray-700">Cancel</button>
                <button onClick={handleSavePaymentTypeEdit} disabled={savingPaymentTypeEdit} className="px-4 py-2 rounded-lg text-xs font-bold bg-slate-700 hover:bg-slate-800 text-white shadow-sm flex items-center gap-1.5 disabled:opacity-50">
                  {savingPaymentTypeEdit ? <FiRefreshCw className="w-3.5 h-3.5 animate-spin" /> : <FiCheckCircle className="w-3.5 h-3.5" />}
                  {savingPaymentTypeEdit ? "Saving..." : "Update"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MEDICINE TOTAL MODAL */}
        {showMedicineTotalModal && medicineTotalBooking && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[80] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl border">
              <div className="flex items-center justify-between px-5 py-4 border-b">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-green-500 text-white flex items-center justify-center"><FaPills className="w-4 h-4" /></div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm">Medicine Total</h3>
                    <p className="text-[10px] text-gray-500">{medicineTotalBooking.patientName}</p>
                  </div>
                </div>
                <button onClick={() => { setShowMedicineTotalModal(false); setMedicineTotalBooking(null); }} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100"><FaTimes className="w-4 h-4" /></button>
              </div>
              <div className="p-5 space-y-3">
                <label className="block text-[11px] font-bold text-green-700 uppercase tracking-wider">Total Medicine Amount (₹)</label>
                <input type="number" value={editingMedicineTotal} onChange={(e) => setEditingMedicineTotal(e.target.value)} placeholder="0" min="0" className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2.5 text-sm" />
              </div>
              <div className="flex justify-end gap-3 px-5 py-3 border-t bg-gray-50/50 rounded-b-2xl">
                <button onClick={() => { setShowMedicineTotalModal(false); setMedicineTotalBooking(null); }} className="px-4 py-2 rounded-lg text-xs font-bold bg-gray-200 hover:bg-gray-300 text-gray-700">Cancel</button>
                <button onClick={handleSaveMedicineTotal} disabled={savingMedicineTotal} className="px-5 py-2 rounded-lg text-xs font-bold bg-green-600 hover:bg-green-700 text-white shadow-sm flex items-center gap-1.5 disabled:opacity-50">
                  {savingMedicineTotal ? <FiRefreshCw className="w-3.5 h-3.5 animate-spin" /> : <FiCheckCircle className="w-3.5 h-3.5" />}
                  {savingMedicineTotal ? "Saving..." : "Update"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* LAB TOTAL MODAL (legacy) */}
        {showLabTotalModal && labTotalBooking && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[80] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl border">
              <div className="flex items-center justify-between px-5 py-4 border-b">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-purple-500 text-white flex items-center justify-center"><FaMicroscope className="w-4 h-4" /></div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm">Lab Total</h3>
                    <p className="text-[10px] text-gray-500">{labTotalBooking.patientName}</p>
                  </div>
                </div>
                <button onClick={() => { setShowLabTotalModal(false); setLabTotalBooking(null); }} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100"><FaTimes className="w-4 h-4" /></button>
              </div>
              <div className="p-5 space-y-3">
                <label className="block text-[11px] font-bold text-purple-700 uppercase tracking-wider">Total Lab Amount (₹)</label>
                <input type="number" value={editingLabTotal} onChange={(e) => setEditingLabTotal(e.target.value)} placeholder="0" min="0" className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2.5 text-sm" />
              </div>
              <div className="flex justify-end gap-3 px-5 py-3 border-t bg-gray-50/50 rounded-b-2xl">
                <button onClick={() => { setShowLabTotalModal(false); setLabTotalBooking(null); }} className="px-4 py-2 rounded-lg text-xs font-bold bg-gray-200 hover:bg-gray-300 text-gray-700">Cancel</button>
                <button onClick={handleSaveLabTotal} disabled={savingLabTotal} className="px-5 py-2 rounded-lg text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white shadow-sm flex items-center gap-1.5 disabled:opacity-50">
                  {savingLabTotal ? <FiRefreshCw className="w-3.5 h-3.5 animate-spin" /> : <FiCheckCircle className="w-3.5 h-3.5" />}
                  {savingLabTotal ? "Saving..." : "Update"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* LAB ITEMS MODAL — TABLE FORMAT */}
        {showLabItemsModal && labItemsBooking && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[90] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-7xl w-full shadow-2xl border relative max-h-[90vh] overflow-hidden flex flex-col">

              {/* Header with Patient Details */}
              <div className="flex items-start justify-between px-5 py-4 border-b bg-gradient-to-r from-purple-50 to-indigo-50">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-500 text-white flex items-center justify-center flex-shrink-0 mt-1">
                    <FaFlask className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg">Lab Items</h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-sm font-bold text-purple-900">
                      <span className="bg-white/60 px-2 py-0.5 rounded shadow-sm border border-purple-200">
                        {labItemsBooking.patientTitle} {labItemsBooking.patientName}
                      </span>
                      <span className="bg-white/60 px-2 py-0.5 rounded shadow-sm border border-purple-200 flex items-center gap-1">
                        <FaPhoneAlt className="text-[10px]" /> {labItemsBooking.patientPhone}
                      </span>
                      <span className="bg-white/60 px-2 py-0.5 rounded shadow-sm border border-purple-200">
                        {labItemsBooking.patientAge} Yrs / {labItemsBooking.patientGender}
                      </span>
                    </div>
                    {labItemsBooking.patientAddress && (
                      <p className="text-xs font-semibold text-purple-700 mt-1.5 max-w-2xl truncate">
                        📍 {labItemsBooking.patientAddress}{labItemsBooking.patientLandmark ? ` (${labItemsBooking.patientLandmark})` : ""} {labItemsBooking.patientCity ? `, ${labItemsBooking.patientCity}` : ""} {labItemsBooking.patientPincode ? `- ${labItemsBooking.patientPincode}` : ""}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowLabItemsModal(false);
                    setLabItemsBooking(null);
                    setLabItemsList([]);
                  }}
                  className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-white/60"
                >
                  <FaTimes className="w-5 h-5" />
                </button>
              </div>

              {/* Add New Row */}
              <div className="px-5 py-3 border-b bg-gray-50">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    + Add New Lab Amount:
                  </span>
                  <input
                    type="number"
                    value={labItemPrice}
                    onChange={(e) => setLabItemPrice(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddLabItem();
                      }
                    }}
                    placeholder="Enter amount (₹)"
                    className="flex-1 min-w-[160px] bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 focus:outline-none"
                    min="0"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddLabItem()}
                    disabled={!labItemPrice.trim()}
                    className="px-4 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-lg flex items-center gap-1 disabled:opacity-50 whitespace-nowrap"
                  >
                    <FaPlus className="w-3 h-3" /> Add
                  </button>
                  <button
                    type="button"
                    onClick={() => setHcPicker("lab")}
                    className="px-4 py-2 text-xs font-bold text-purple-700 bg-purple-50 border border-purple-300 hover:bg-purple-100 rounded-lg flex items-center gap-1 whitespace-nowrap"
                  >
                    <FaHome className="w-3 h-3" /> Home Collection
                  </button>
                </div>
              </div>

              {/* TABLE AREA */}
              <div className="flex-1 overflow-auto">
                <table className="w-full text-xs min-w-[600px]">
                  <thead className="bg-gray-100 sticky top-0 z-10">
                    <tr>
                      <th className="px-3 py-2.5 text-center font-bold text-gray-600 w-10">#</th>
                      <th className="px-3 py-2.5 text-left font-bold text-gray-600 w-32">Lab Name</th>
                      <th className="px-3 py-2.5 text-left font-bold text-gray-600 w-20">Amount</th>
                      <th className="px-3 py-2.5 text-left font-bold text-gray-600 w-20">Disc.</th>
                      <th className="px-3 py-2.5 text-left font-bold text-gray-600 w-24">Disc Type</th> {/* 👈 NAYA */}
                      <th className="px-3 py-2.5 text-left font-bold text-gray-600 w-24">Payment</th>
                      <th className="px-3 py-2.5 text-left font-bold text-gray-600 w-28">Payment Type</th>
                      <th className="px-3 py-2.5 text-left font-bold text-gray-600 w-24">Status</th>
                      <th className="px-3 py-2.5 text-left font-bold text-gray-600 w-28">Transaction ID</th>
                      <th className="px-3 py-2.5 text-center font-bold text-red-600 w-20 bg-red-50">Due</th>
                      <th className="px-3 py-2.5 text-center font-bold text-gray-600 w-12">Act</th>
                    </tr>
                  </thead>
                  <tbody>
                    {labItemsList.length === 0 ? (
                      <tr>
                        <td colSpan={10} className="px-3 py-8 text-center text-gray-400 bg-gray-50 text-xs italic">
                          No lab amounts added yet. Enter amount above and click Add.
                        </td>
                      </tr>
                    ) : (
                      labItemsList.map((item, i) => {
                        const isPaid = item._wasPaid === true && !isAdmin;
                        return (
                          <tr key={`${item.serviceId}-${i}`} className={`border-b border-gray-100 ${isPaid ? "bg-gray-50" : "hover:bg-purple-50/40"}`}>
                            <td className="px-3 py-2 text-center">
                              <span className="w-6 h-6 inline-flex items-center justify-center rounded-full bg-purple-100 text-purple-700 text-[10px] font-bold">{i + 1}</span>
                            </td>
                            <td className="px-3 py-2">
                              <div className="font-semibold text-slate-700 truncate text-[11px]" title={item.name}>{item.name || `Lab Test ${i + 1}`}</div>
                            </td>
                            <td className="px-3 py-2">
                              <input
                                type="number"
                                value={item.price || ""}
                                onChange={(e) => handleUpdateLabItemPrice(i, e.target.value)}
                                disabled={isPaid}
                                className={`w-16 px-2 py-1.5 text-xs font-bold border rounded ${isPaid ? "bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200" : "text-purple-700 border-gray-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 focus:outline-none"}`}
                                min="0"
                              />
                            </td>
                            {/* ✅ Discount Amount Input */}
                            <td className="px-3 py-2">
                              <input
                                type="number"
                                value={item.discount || ""}
                                onChange={(e) => handleUpdateLabItemDiscount(i, e.target.value)}
                                disabled={isPaid}
                                placeholder="0"
                                className={`w-16 px-2 py-1.5 text-xs font-bold border rounded ${isPaid ? "bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200" : "text-rose-700 border-gray-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 focus:outline-none"}`}
                                min="0"
                                max={item.discountType === "%" ? "100" : undefined}
                              />
                            </td>

                            {/* ✅ Disc Type Dropdown (₹ / %) */}
                            <td className="px-3 py-2">
                              <select
                                value={item.discountType || "₹"}
                                onChange={(e) => handleUpdateLabItemDiscountType(i, e.target.value)}
                                disabled={isPaid}
                                className={`w-full px-2 py-1.5 text-[11px] font-semibold border rounded ${isPaid ? "bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200" : "bg-white border-gray-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 focus:outline-none"}`}
                              >
                                <option value="₹">₹</option>
                                <option value="%">%</option>
                              </select>
                            </td>
                            <td className="px-3 py-2">
                              <input
                                type="number"
                                value={item.paidAmount || ""}
                                onChange={(e) => handleUpdateLabItemPaidAmount(i, e.target.value)}
                                disabled={isPaid}
                                placeholder="0"
                                className={`w-16 px-2 py-1.5 text-xs font-bold border rounded ${isPaid ? "bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200" : "text-emerald-700 border-gray-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 focus:outline-none"}`}
                                min="0"
                              />
                            </td>
                            <td className="px-3 py-2">
                              <select
                                value={item.paymentMode || ""}
                                onChange={(e) => handleUpdateLabItemPaymentMode(i, e.target.value)}
                                disabled={isPaid}
                                className={`w-full px-2 py-1.5 text-[11px] font-semibold border rounded ${isPaid ? "bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200" : "bg-white border-gray-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 focus:outline-none"}`}
                              >
                                <option value="">Choose Payment Type</option>
                                {ITEM_PAYMENT_MODE_OPTIONS.filter(o => o.value !== "N/A").map((o) => (<option key={o.value} value={o.value}>{o.label}</option>))}
                              </select>
                              {item.payments?.length > 1 && (
                                <div className="mt-1 text-[10px] font-semibold text-gray-500 whitespace-nowrap">
                                  {item.payments.map((p, k) => <div key={k}>₹{p.amount} {p.mode || "-"}</div>)}
                                </div>
                              )}
                            </td>
                            <td className="px-3 py-2 text-center">
                              <span
                                className={`inline-flex items-center justify-center w-full px-2 py-1.5 text-[10px] font-bold border rounded ${item.paymentStatus === "Paid"
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : item.paymentStatus === "Partial"
                                    ? "bg-amber-50 text-amber-700 border-amber-200"
                                    : "bg-red-50 text-red-700 border-red-200"
                                  }`}
                              >
                                {item.paymentStatus || "Due"}
                              </span>
                            </td>
                            <td className="px-3 py-2">
                              {item.paymentMode === "Online" || item.paymentMode === "Credit Card" ? (
                                <input
                                  type="text"
                                  value={item.transactionId || ""}
                                  onChange={(e) => handleUpdateLabItemTransactionId(i, e.target.value)}
                                  disabled={isPaid}
                                  placeholder="Txn ID"
                                  className={`w-full px-2 py-1.5 text-[11px] font-semibold border rounded ${isPaid ? "bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200" : "bg-white border-gray-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 focus:outline-none"}`}
                                />
                              ) : (
                                <span className="text-[10px] text-gray-400 italic block text-center">—</span>
                              )}
                            </td>
                            {/* ✅ DUE COLUMN (Only ONE, moved here) */}
                            <td className="px-3 py-2 text-center bg-red-50/50">
                              <span className={`font-bold ${item.dueAmount > 0 ? "text-red-600" : "text-gray-400"}`}>
                                ₹{item.dueAmount || 0}
                              </span>
                            </td>
                            <td className="px-3 py-2 text-center">
                              <button
                                type="button"
                                onClick={() => handleRemoveLabItem(i)}
                                disabled={isPaid}
                                className={`p-1.5 rounded-md ${isPaid ? "text-gray-300 cursor-not-allowed" : "text-red-400 hover:text-red-600 hover:bg-red-50"}`}
                              >
                                {isPaid ? <FaLock className="w-3.5 h-3.5" /> : <FaMinusCircle className="w-3.5 h-3.5" />}
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>

                  {/* Footer Totals */}
                  {labItemsList.length > 0 && (
                    <tfoot className="bg-purple-50 border-t-2 border-purple-300 sticky bottom-0">
                      <tr>
                        <td colSpan={2} className="px-3 py-2.5 text-right text-[11px] font-bold text-purple-800 uppercase">Total:</td>
                        <td className="px-3 py-2.5"><span className="text-sm font-extrabold text-purple-800">₹{labItemsList.reduce((s, x) => s + (Number(x.price) || 0), 0)}</span></td>
                        <td className="px-3 py-2.5"><span className="text-sm font-extrabold text-rose-700">₹{r2(labItemsList.reduce((s, x) => s + itemDiscAmt(x.price, x.discount, x.discountType), 0))}</span></td>
                        <td className="px-3 py-2.5"></td>
                        <td className="px-3 py-2.5 text-left"><span className="text-sm font-extrabold text-emerald-700">₹{labItemsList.reduce((s, x) => s + (Number(x.paidAmount) || 0), 0)}</span></td>
                        <td className="px-3 py-2.5 text-left"><span className="text-[11px] font-extrabold text-gray-700 whitespace-nowrap">{labItemsList.map((x) => x.paymentMode).filter(Boolean).join("/")}</span></td>
                        <td colSpan={2} className="px-3 py-2.5"></td>
                        <td className="px-3 py-2.5 text-center bg-red-100/50"><span className="text-sm font-extrabold text-red-600">₹{labItemsList.reduce((s, x) => s + (Number(x.dueAmount) || 0), 0)}</span></td>
                        <td className="px-3 py-2.5 text-center">
                          {labItemsList.reduce((s, x) => s + (Number(x.dueAmount) || 0), 0) > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setClearDueCategory("lab");        // ya "pharmacy" / "clinic"
                                setClearDuePaymentType("Cash");
                                setClearDuePaidDate(new Date().toISOString().split("T")[0]);   // ✅ NAYA — default aaj ki date
                                setShowClearDueModal(true);
                              }}
                              className="px-3 py-1 text-[10px] font-bold text-white bg-red-600 hover:bg-red-700 rounded shadow-sm whitespace-nowrap"
                            >
                              Clear Due
                            </button>
                          )}
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>

              {/* Footer Buttons */}
              <div className="flex justify-end gap-3 px-5 py-3 border-t bg-gray-50/80 backdrop-blur">
                <button
                  onClick={() => {
                    setShowLabItemsModal(false);
                    setLabItemsBooking(null);
                    setLabItemsList([]);
                  }}
                  className="px-4 py-2 rounded-lg text-xs font-bold bg-gray-200 hover:bg-gray-300 text-gray-700"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveLabItems}
                  disabled={savingLabItems}
                  className="px-5 py-2 rounded-lg text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white shadow-sm flex items-center gap-1.5 disabled:opacity-50"
                >
                  {savingLabItems ? <FiRefreshCw className="w-3.5 h-3.5 animate-spin" /> : <FiCheckCircle className="w-3.5 h-3.5" />}
                  {savingLabItems ? "Saving..." : `Save Lab (${labItemsList.length})`}
                </button>
              </div>
            </div>
          </div>
        )}


        {/* PHARMACY ITEMS MODAL — TABLE FORMAT (with Discount Type ₹/%) */}
        {showPharmacyItemsModal && pharmacyItemsBooking && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[90] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-7xl w-full shadow-2xl border relative max-h-[90vh] overflow-hidden flex flex-col">

              {/* ─── Header with Patient Details ─── */}
              <div className="flex items-start justify-between px-5 py-4 border-b bg-gradient-to-r from-green-50 to-emerald-50">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-green-500 text-white flex items-center justify-center flex-shrink-0 mt-1">
                    <FaPills className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg">Pharmacy Items</h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-sm font-bold text-green-900">
                      <span className="bg-white/60 px-2 py-0.5 rounded shadow-sm border border-green-200">
                        {pharmacyItemsBooking.patientTitle} {pharmacyItemsBooking.patientName}
                      </span>
                      <span className="bg-white/60 px-2 py-0.5 rounded shadow-sm border border-green-200 flex items-center gap-1">
                        <FaPhoneAlt className="text-[10px]" /> {pharmacyItemsBooking.patientPhone}
                      </span>
                      <span className="bg-white/60 px-2 py-0.5 rounded shadow-sm border border-green-200">
                        {pharmacyItemsBooking.patientAge} Yrs / {pharmacyItemsBooking.patientGender}
                      </span>
                    </div>
                    {pharmacyItemsBooking.patientAddress && (
                      <p className="text-xs font-semibold text-green-700 mt-1.5 max-w-2xl truncate">
                        📍 {pharmacyItemsBooking.patientAddress}{pharmacyItemsBooking.patientLandmark ? ` (${pharmacyItemsBooking.patientLandmark})` : ""}{" "}
                        {pharmacyItemsBooking.patientCity ? `, ${pharmacyItemsBooking.patientCity}` : ""}{" "}
                        {pharmacyItemsBooking.patientPincode ? `- ${pharmacyItemsBooking.patientPincode}` : ""}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowPharmacyItemsModal(false);
                    setPharmacyItemsBooking(null);
                    setPharmacyItemsList([]);
                  }}
                  className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-white/60"
                >
                  <FaTimes className="w-5 h-5" />
                </button>
              </div>

              {/* ─── Add New Row ─── */}
              <div className="px-5 py-3 border-b bg-gray-50">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    + Add New Medicine Amount:
                  </span>
                  <input
                    type="number"
                    value={pharmacyItemPrice}
                    onChange={(e) => setPharmacyItemPrice(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddPharmacyItem();
                      }
                    }}
                    placeholder="Enter amount (₹)"
                    className="flex-1 min-w-[160px] bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-green-500 focus:ring-2 focus:ring-green-500/20 focus:outline-none"
                    min="0"
                  />
                  <button
                    type="button"
                    onClick={handleAddPharmacyItem}
                    disabled={!pharmacyItemPrice.trim()}
                    className="px-4 py-2 text-xs font-bold text-white bg-green-600 hover:bg-green-700 rounded-lg flex items-center gap-1 disabled:opacity-50 whitespace-nowrap"
                  >
                    <FaPlus className="w-3 h-3" /> Add
                  </button>
                </div>
              </div>

              {/* ─── TABLE AREA ─── */}
              <div className="flex-1 overflow-auto">
                <table className="w-full text-xs min-w-[600px]">
                  <thead className="bg-gray-100 sticky top-0 z-10">
                    <tr>
                      <th className="px-3 py-2.5 text-center font-bold text-gray-600 w-10">#</th>
                      <th className="px-3 py-2.5 text-left font-bold text-gray-600 w-32">Medicine Name</th>
                      <th className="px-3 py-2.5 text-left font-bold text-gray-600 w-20">Amount</th>
                      <th className="px-3 py-2.5 text-left font-bold text-gray-600 w-20">Disc.</th>
                      <th className="px-3 py-2.5 text-left font-bold text-gray-600 w-24">Disc Type</th>{/* 👈 NAYA */}
                      <th className="px-3 py-2.5 text-left font-bold text-gray-600 w-24">Payment</th>
                      <th className="px-3 py-2.5 text-left font-bold text-gray-600 w-28">Payment Type</th>
                      <th className="px-3 py-2.5 text-left font-bold text-gray-600 w-24">Status</th>
                      <th className="px-3 py-2.5 text-left font-bold text-gray-600 w-28">Transaction ID</th>
                      <th className="px-3 py-2.5 text-center font-bold text-red-600 w-20 bg-red-50">Due</th>
                      <th className="px-3 py-2.5 text-center font-bold text-gray-600 w-12">Act</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pharmacyItemsList.length === 0 ? (
                      <tr>
                        <td colSpan={11} className="px-3 py-8 text-center text-gray-400 bg-gray-50 text-xs italic">
                          No medicine amounts added yet. Enter amount above and click Add.
                        </td>
                      </tr>
                    ) : (
                      pharmacyItemsList.map((item, i) => {
                        const isPaid = item._wasPaid === true && !isAdmin;
                        return (
                          <tr
                            key={`${item.serviceId}-${i}`}
                            className={`border-b border-gray-100 ${isPaid ? "bg-gray-50" : "hover:bg-green-50/40"}`}
                          >
                            <td className="px-3 py-2 text-center">
                              <span className="w-6 h-6 inline-flex items-center justify-center rounded-full bg-green-100 text-green-700 text-[10px] font-bold">
                                {i + 1}
                              </span>
                            </td>
                            <td className="px-3 py-2">
                              <div
                                className="font-semibold text-slate-700 truncate text-[11px]"
                                title={item.name}
                              >
                                {item.name || `Medicine ${i + 1}`}
                              </div>
                            </td>
                            <td className="px-3 py-2">
                              <input
                                type="number"
                                value={item.price || ""}
                                onChange={(e) => handleUpdatePharmacyItemPrice(i, e.target.value)}
                                disabled={isPaid}
                                className={`w-16 px-2 py-1.5 text-xs font-bold border rounded ${isPaid
                                  ? "bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200"
                                  : "text-green-700 border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 focus:outline-none"
                                  }`}
                                min="0"
                              />
                            </td>
                            {/* ✅ Discount Amount Input */}
                            <td className="px-3 py-2">
                              <input
                                type="number"
                                value={item.discount || ""}
                                onChange={(e) => handleUpdatePharmacyItemDiscount(i, e.target.value)}
                                disabled={isPaid}
                                placeholder="0"
                                className={`w-16 px-2 py-1.5 text-xs font-bold border rounded ${isPaid
                                  ? "bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200"
                                  : "text-rose-700 border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 focus:outline-none"
                                  }`}
                                min="0"
                              />
                            </td>
                            {/* ✅ Disc Type Dropdown (₹ / %) */}
                            <td className="px-3 py-2">
                              <select
                                value={item.discountType || "₹"}
                                onChange={(e) => handleUpdatePharmacyItemDiscountType(i, e.target.value)}
                                disabled={isPaid}
                                className={`w-full px-2 py-1.5 text-[11px] font-semibold border rounded ${isPaid
                                  ? "bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200"
                                  : "bg-white border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 focus:outline-none"
                                  }`}
                              >
                                <option value="₹">₹</option>
                                <option value="%">%</option>
                              </select>
                            </td>
                            <td className="px-3 py-2">
                              <input
                                type="number"
                                value={item.paidAmount || ""}
                                onChange={(e) => handleUpdatePharmacyItemPaidAmount(i, e.target.value)}
                                disabled={isPaid}
                                placeholder="0"
                                className={`w-16 px-2 py-1.5 text-xs font-bold border rounded ${isPaid
                                  ? "bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200"
                                  : "text-emerald-700 border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 focus:outline-none"
                                  }`}
                                min="0"
                              />
                            </td>
                            <td className="px-3 py-2">
                              <select
                                value={item.paymentMode || ""}
                                onChange={(e) => handleUpdatePharmacyItemPaymentMode(i, e.target.value)}
                                disabled={isPaid}
                                className={`w-full px-2 py-1.5 text-[11px] font-semibold border rounded ${isPaid
                                  ? "bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200"
                                  : "bg-white border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 focus:outline-none"
                                  }`}
                              >
                                <option value="">Choose Payment Type</option>
                                {ITEM_PAYMENT_MODE_OPTIONS.filter((o) => o.value !== "N/A").map((o) => (
                                  <option key={o.value} value={o.value}>{o.label}</option>
                                ))}
                              </select>
                              {item.payments?.length > 1 && (
                                <div className="mt-1 text-[10px] font-semibold text-gray-500 whitespace-nowrap">
                                  {item.payments.map((p, k) => <div key={k}>₹{p.amount} {p.mode || "-"}</div>)}
                                </div>
                              )}
                            </td>
                            <td className="px-3 py-2 text-center">
                              <span
                                className={`inline-flex items-center justify-center w-full px-2 py-1.5 text-[10px] font-bold border rounded ${item.paymentStatus === "Paid"
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : item.paymentStatus === "Partial"
                                    ? "bg-amber-50 text-amber-700 border-amber-200"
                                    : "bg-red-50 text-red-700 border-red-200"
                                  }`}
                              >
                                {item.paymentStatus || "Due"}
                              </span>
                            </td>
                            <td className="px-3 py-2">
                              {item.paymentMode === "Online" || item.paymentMode === "Credit Card" ? (
                                <input
                                  type="text"
                                  value={item.transactionId || ""}
                                  onChange={(e) => handleUpdatePharmacyItemTransactionId(i, e.target.value)}
                                  disabled={isPaid}
                                  placeholder="Txn ID"
                                  className={`w-full px-2 py-1.5 text-[11px] font-semibold border rounded ${isPaid
                                    ? "bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200"
                                    : "bg-white border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 focus:outline-none"
                                    }`}
                                />
                              ) : (
                                <span className="text-[10px] text-gray-400 italic block text-center">—</span>
                              )}
                            </td>
                            {/* ✅ DUE COLUMN */}
                            <td className="px-3 py-2 text-center bg-red-50/50">
                              <span className={`font-bold ${item.dueAmount > 0 ? "text-red-600" : "text-gray-400"}`}>
                                ₹{Math.round(Number(item.dueAmount) || 0)}
                              </span>
                            </td>
                            <td className="px-3 py-2 text-center">
                              <button
                                type="button"
                                onClick={() => handleRemovePharmacyItem(i)}
                                disabled={isPaid}
                                className={`p-1.5 rounded-md ${isPaid
                                  ? "text-gray-300 cursor-not-allowed"
                                  : "text-red-400 hover:text-red-600 hover:bg-red-50"
                                  }`}
                              >
                                {isPaid ? <FaLock className="w-3.5 h-3.5" /> : <FaMinusCircle className="w-3.5 h-3.5" />}
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>

                  {/* ─── Footer Totals ─── */}
                  {pharmacyItemsList.length > 0 && (
                    <tfoot className="bg-green-50 border-t-2 border-green-300 sticky bottom-0">
                      <tr>
                        <td colSpan={2} className="px-3 py-2.5 text-right text-[11px] font-bold text-green-800 uppercase">
                          Total:
                        </td>
                        <td className="px-3 py-2.5">
                          <span className="text-sm font-extrabold text-green-800">
                            ₹{pharmacyItemsList.reduce((s, x) => s + (Number(x.price) || 0), 0)}
                          </span>
                        </td>
                        {/* ✅ Discount Total — ₹/% dono handle */}
                        <td className="px-3 py-2.5">
                          <span className="text-sm font-extrabold text-rose-700">
                            ₹{pharmacyItemsList.reduce((s, x) => {
                              const p = Number(x.price) || 0;
                              const d = Number(x.discount) || 0;
                              const t = x.discountType || "₹";
                              return s + (t === "%" ? (p * d) / 100 : d);
                            }, 0)}
                          </span>
                        </td>
                        <td className="px-3 py-2.5"></td>
                        <td className="px-3 py-2.5 text-left">
                          <span className="text-sm font-extrabold text-emerald-700">
                            ₹{pharmacyItemsList.reduce((s, x) => s + (Number(x.paidAmount) || 0), 0)}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-left"><span className="text-[11px] font-extrabold text-gray-700 whitespace-nowrap">{pharmacyItemsList.map((x) => x.paymentMode).filter(Boolean).join("/")}</span></td>
                        <td colSpan={2} className="px-3 py-2.5"></td>
                        <td className="px-3 py-2.5 text-center bg-red-100/50">
                          <span className="text-sm font-extrabold text-red-600">
                            ₹{pharmacyItemsList.reduce((s, x) => s + (Number(x.dueAmount) || 0), 0)}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          {pharmacyItemsList.reduce((s, x) => s + (Number(x.dueAmount) || 0), 0) > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setClearDueCategory("pharmacy");
                                setClearDuePaymentType("Cash");
                                setClearDuePaidDate(new Date().toISOString().split("T")[0]); // 👈 NAYA
                                setShowClearDueModal(true);
                              }}
                              className="px-3 py-1 text-[10px] font-bold text-white bg-red-600 hover:bg-red-700 rounded shadow-sm whitespace-nowrap"
                            >
                              Clear Due
                            </button>
                          )}
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>

              {/* ─── Footer Buttons ─── */}
              <div className="flex justify-end gap-3 px-5 py-3 border-t bg-gray-50/80 backdrop-blur">
                <button
                  onClick={() => {
                    setShowPharmacyItemsModal(false);
                    setPharmacyItemsBooking(null);
                    setPharmacyItemsList([]);
                  }}
                  className="px-4 py-2 rounded-lg text-xs font-bold bg-gray-200 hover:bg-gray-300 text-gray-700"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSavePharmacyItems}
                  disabled={savingPharmacyItems}
                  className="px-5 py-2 rounded-lg text-xs font-bold bg-green-600 hover:bg-green-700 text-white shadow-sm flex items-center gap-1.5 disabled:opacity-50"
                >
                  {savingPharmacyItems ? <FiRefreshCw className="w-3.5 h-3.5 animate-spin" /> : <FiCheckCircle className="w-3.5 h-3.5" />}
                  {savingPharmacyItems ? "Saving..." : `Save Pharmacy (${pharmacyItemsList.length})`}
                </button>
              </div>
            </div>
          </div>
        )}
        {/* ✅ CLEAR DUE PAYMENT TYPE MODAL — Lab / Pharmacy / Clinic */}
        {showClearDueModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[999] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl border relative">

              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl text-white flex items-center justify-center ${clearDueCategory === "lab"
                      ? "bg-purple-500"
                      : clearDueCategory === "pharmacy"
                        ? "bg-green-500"
                        : "bg-blue-500"
                      }`}
                  >
                    <FaMoneyBillWave className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm">Clear Due Payment</h3>
                    <p className="text-[10px] text-gray-500 capitalize">{clearDueCategory} Items</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowClearDueModal(false);
                    setClearDueTransactionId("");
                    setClearDuePaidDate("");   // ✅ NAYA
                  }}
                  className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100"
                >
                  <FaTimes className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="p-5 space-y-4">

                {/* Total Due Display */}
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex justify-between items-center">
                  <span className="text-xs font-bold text-red-800">Total Due Amount:</span>
                  <span className="text-lg font-extrabold text-red-600">
                    ₹{clearDueCategory === "lab"
                      ? labItemsList.reduce((s, x) => s + (Number(x.dueAmount) || 0), 0)
                      : clearDueCategory === "pharmacy"
                        ? pharmacyItemsList.reduce((s, x) => s + (Number(x.dueAmount) || 0), 0)
                        : clinicServicesList.reduce((s, x) => s + (Number(x.dueAmount) || 0), 0)}
                  </span>
                </div>

                {/* Payment Type Select */}
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Select Payment Type
                  </label>
                  <select
                    value={clearDuePaymentType}
                    onChange={(e) => setClearDuePaymentType(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2.5 text-sm font-semibold text-gray-800 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                  >
                    <option value="Cash">Cash</option>
                    <option value="Online">Online</option>
                    <option value="Card">Card</option>
                    <option value="UPI">UPI</option>
                  </select>
                </div>

                {/* Transaction ID — Only for Online / Card / UPI */}
                {(clearDuePaymentType === "Online" ||
                  clearDuePaymentType === "Card" ||
                  clearDuePaymentType === "UPI") && (
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-2">
                        Transaction ID
                      </label>
                      <input
                        type="text"
                        value={clearDueTransactionId}
                        onChange={(e) => setClearDueTransactionId(e.target.value)}
                        placeholder="Enter Transaction ID"
                        className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2.5 text-sm font-semibold text-gray-800 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                      />
                    </div>
                  )}
              </div>

              {/* Footer Buttons */}
              <div className="flex justify-end gap-3 px-5 py-3 border-t bg-gray-50/50 rounded-b-2xl">
                <button
                  onClick={() => {
                    setShowClearDueModal(false);
                    setClearDueTransactionId("");
                  }}
                  className="px-4 py-2 rounded-lg text-xs font-bold bg-gray-200 hover:bg-gray-300 text-gray-700"
                >
                  Cancel
                </button>

                <button
                  onClick={() => {
                    const updateItems = (list) =>
                      list.flatMap((item) => {
                        const netAmount = itemNetOf(item);
                        const paidAmount = Number(item.paidAmount) || 0;
                        const dueAmount = Number(item.dueAmount) || 0;

                        if (dueAmount <= 0) return [item];

                        // ✅ Pehle se kuch paid hai => do alag row: purana paid (apne mode me) + naya due (naye mode me)
                        if (paidAmount > 0) {
                          const paidRow = {
                            ...item,
                            price: paidAmount, discount: 0, discountType: "₹",
                            paidAmount, dueAmount: 0, paymentStatus: "Paid",
                          };
                          const dueRow = {
                            ...item,
                            price: dueAmount, discount: 0, discountType: "₹",
                            paidAmount: dueAmount, dueAmount: 0, paymentStatus: "Paid",
                            paymentMode: clearDuePaymentType,
                            transactionId: clearDueTransactionId,
                            payments: [], _wasPaid: false,
                          };
                          return [paidRow, dueRow];
                        }

                        const newPaidAmount = paidAmount + dueAmount;
                        let newStatus = "Due";
                        if (newPaidAmount >= netAmount) newStatus = "Paid";
                        else if (newPaidAmount > 0) newStatus = "Partial";

                        return [{
                          ...item,
                          paidAmount: newPaidAmount,
                          dueAmount: 0,
                          paymentStatus: newStatus,
                          paymentMode: clearDuePaymentType,
                          transactionId: clearDueTransactionId, // ✅ Txn ID save
                        }];
                      });

                    // ✅ Route to correct category list
                    if (clearDueCategory === "lab") {
                      setLabItemsList(updateItems);
                    } else if (clearDueCategory === "pharmacy") {
                      setPharmacyItemsList(updateItems);
                    } else if (clearDueCategory === "clinic") {
                      setClinicServicesList(updateItems);
                    }

                    showToast(
                      `✅ Due cleared via ${clearDuePaymentType}! Please click Save.`,
                      "success"
                    );
                    setShowClearDueModal(false);
                    setClearDueTransactionId("");
                  }}
                  className="px-5 py-2 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm flex items-center gap-1.5"
                >
                  <FaCheckCircle className="w-3.5 h-3.5" /> Confirm & Clear
                </button>
              </div>
            </div>
          </div>
        )}

        {/* CLINIC SERVICES MODAL — TABLE FORMAT */}
        {showClinicServicesModal && clinicServicesBooking && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[90] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-7xl w-full shadow-2xl border relative max-h-[90vh] overflow-hidden flex flex-col">

              {/* Header with Patient Details */}
              <div className="flex items-start justify-between px-5 py-4 border-b bg-gradient-to-r from-blue-50 to-indigo-50">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-500 text-white flex items-center justify-center flex-shrink-0 mt-1">
                    <FaClinicMedical className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg">Clinic Services</h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-sm font-bold text-blue-800">
                      <span className="bg-white/60 px-2 py-0.5 rounded shadow-sm border border-blue-200">
                        {clinicServicesBooking.patientTitle} {clinicServicesBooking.patientName}
                      </span>
                      <span className="bg-white/60 px-2 py-0.5 rounded shadow-sm border border-blue-200 flex items-center gap-1">
                        <FaPhoneAlt className="text-[10px]" /> {clinicServicesBooking.patientPhone}
                      </span>
                      <span className="bg-white/60 px-2 py-0.5 rounded shadow-sm border border-blue-200">
                        {clinicServicesBooking.patientAge} Yrs / {clinicServicesBooking.patientGender}
                      </span>
                    </div>
                    {clinicServicesBooking.patientAddress && (
                      <p className="text-xs font-semibold text-blue-700 mt-1.5 max-w-2xl truncate">
                        📍 {clinicServicesBooking.patientAddress}{clinicServicesBooking.patientLandmark ? ` (${clinicServicesBooking.patientLandmark})` : ""} {clinicServicesBooking.patientCity ? `, ${clinicServicesBooking.patientCity}` : ""} {clinicServicesBooking.patientPincode ? `- ${clinicServicesBooking.patientPincode}` : ""}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowClinicServicesModal(false);
                    setClinicServicesBooking(null);
                    setClinicServicesList([]);
                  }}
                  className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-white/60"
                >
                  <FaTimes className="w-5 h-5" />
                </button>
              </div>

              {/* Add New Row */}
              <div className="px-5 py-3 border-b bg-gray-50">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    + Add New Service:
                  </span>
                  <div className="flex-1 min-w-[180px] relative">
                    <input
                      type="text"
                      value={clinicServiceInput}
                      onChange={(e) => {
                        const v = e.target.value;
                        setClinicServiceInput(v);
                        if (v.trim()) {
                          const filtered = services.filter((s) => s.name.toLowerCase().includes(v.toLowerCase()));
                          setClinicServiceSuggestions(filtered);
                          setShowClinicServiceSuggestions(true);
                        } else {
                          setClinicServiceSuggestions([]);
                          setShowClinicServiceSuggestions(false);
                        }
                      }}
                      onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddCustomClinicService(); } }}
                      placeholder="Search or type service name..."
                      className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                    />
                    {showClinicServiceSuggestions && clinicServiceSuggestions.length > 0 && (
                      <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-xl max-h-40 overflow-y-auto z-50">
                        {clinicServiceSuggestions.map((svc) => (
                          <button
                            key={svc._id}
                            type="button"
                            onMouseDown={(e) => { e.preventDefault(); handleAddClinicServiceItem(svc); }}
                            className="w-full px-3 py-2 text-left text-xs hover:bg-blue-50 flex items-center justify-between border-b border-gray-100 last:border-0"
                          >
                            <span className="font-semibold text-gray-800">{svc.name}</span>
                            <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">₹{svc.price}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <input
                    type="number"
                    value={clinicServicePrice}
                    onChange={(e) => setClinicServicePrice(e.target.value)}
                    placeholder="Price (₹)"
                    className="w-28 bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                    min="0"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomClinicService}
                    disabled={!clinicServiceInput.trim()}
                    className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center gap-1 disabled:opacity-50 whitespace-nowrap"
                  >
                    <FaPlus className="w-3 h-3" /> Add
                  </button>
                </div>
              </div>

              {/* TABLE AREA */}
              <div className="flex-1 overflow-auto">
                <table className="w-full text-xs min-w-[600px]">
                  <thead className="bg-gray-100 sticky top-0 z-10">
                    <tr>
                      <th className="px-3 py-2.5 text-center font-bold text-gray-600 w-10">#</th>
                      <th className="px-3 py-2.5 text-left font-bold text-gray-600 w-32">Service Name</th>
                      <th className="px-3 py-2.5 text-left font-bold text-gray-600 w-20">Amount</th>
                      <th className="px-3 py-2.5 text-left font-bold text-gray-600 w-20">Disc.</th>
                      <th className="px-3 py-2.5 text-left font-bold text-gray-600 w-24">Disc Type</th>
                      <th className="px-3 py-2.5 text-left font-bold text-gray-600 w-24">Payment</th>
                      <th className="px-3 py-2.5 text-left font-bold text-gray-600 w-28">Payment Type</th>
                      <th className="px-3 py-2.5 text-left font-bold text-gray-600 w-24">Status</th>
                      <th className="px-3 py-2.5 text-left font-bold text-gray-600 w-28">Transaction ID</th>
                      <th className="px-3 py-2.5 text-center font-bold text-red-600 w-20 bg-red-50">Due</th>
                      <th className="px-3 py-2.5 text-center font-bold text-gray-600 w-12">Act</th>
                    </tr>
                  </thead>
                  <tbody>
                    {clinicServicesList.length === 0 ? (
                      <tr>
                        <td colSpan={11} className="px-3 py-8 text-center text-gray-400 bg-gray-50 text-xs italic">
                          No clinic services added yet. Search above and click Add.
                        </td>
                      </tr>
                    ) : (
                      clinicServicesList.map((svc, i) => {
                        const isPaid = svc._wasPaid === true && !isAdmin;
                        return (
                          <tr key={`${svc.serviceId}-${i}`} className={`border-b border-gray-100 ${isPaid ? "bg-gray-50" : "hover:bg-blue-50/40"}`}>
                            <td className="px-3 py-2 text-center">
                              <span className="w-6 h-6 inline-flex items-center justify-center rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold">{i + 1}</span>
                            </td>
                            <td className="px-3 py-2">
                              <div className="font-semibold text-slate-700 truncate text-[11px]" title={svc.name}>{svc.name || `Service ${i + 1}`}</div>
                            </td>
                            <td className="px-3 py-2">
                              <input
                                type="number"
                                value={svc.price}
                                onChange={(e) => handleUpdateClinicServicePrice(i, e.target.value)}
                                disabled={isPaid}
                                className={`w-16 px-2 py-1.5 text-xs font-bold border rounded ${isPaid ? "bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200" : "text-blue-700 border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"}`}
                                min="0"
                              />
                            </td>
                            <td className="px-3 py-2">
                              <input
                                type="number"
                                value={svc.discount || ""}
                                onChange={(e) => handleUpdateClinicServiceDiscount(i, e.target.value)}
                                disabled={isPaid}
                                placeholder="0"
                                className={`w-16 px-2 py-1.5 text-xs font-bold border rounded ${isPaid ? "bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200" : "text-rose-700 border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"}`}
                                min="0"
                                max={svc.discountType === "%" ? "100" : undefined}
                              />
                            </td>
                            {/* ✅ Disc Type Dropdown (₹ / %) */}
                            <td className="px-3 py-2">
                              <select
                                value={svc.discountType || "₹"}
                                onChange={(e) => handleUpdateClinicServiceDiscountType(i, e.target.value)}
                                disabled={isPaid}
                                className={`w-full px-2 py-1.5 text-[11px] font-semibold border rounded ${isPaid ? "bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200" : "bg-white border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"}`}
                              >
                                <option value="₹">₹</option>
                                <option value="%">%</option>
                              </select>
                            </td>
                            <td className="px-3 py-2">
                              <input
                                type="number"
                                value={svc.paidAmount || ""}
                                onChange={(e) => handleUpdateClinicServicePaidAmount(i, e.target.value)}
                                disabled={isPaid}
                                placeholder="0"
                                className={`w-16 px-2 py-1.5 text-xs font-bold border rounded ${isPaid ? "bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200" : "text-emerald-700 border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"}`}
                                min="0"
                              />
                            </td>
                            <td className="px-3 py-2">
                              <select
                                value={svc.paymentMode || ""}
                                onChange={(e) => handleUpdateClinicServicePaymentMode(i, e.target.value)}
                                disabled={isPaid}
                                className={`w-full px-2 py-1.5 text-[11px] font-semibold border rounded ${isPaid ? "bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200" : "bg-white border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"}`}
                              >
                                <option value="">Choose Payment Type</option>
                                {ITEM_PAYMENT_MODE_OPTIONS.filter(o => o.value !== "N/A").map((o) => (<option key={o.value} value={o.value}>{o.label}</option>))}
                              </select>
                              {svc.payments?.length > 1 && (
                                <div className="mt-1 text-[10px] font-semibold text-gray-500 whitespace-nowrap">
                                  {svc.payments.map((p, k) => <div key={k}>₹{p.amount} {p.mode || "-"}</div>)}
                                </div>
                              )}
                            </td>
                            <td className="px-3 py-2 text-center">
                              <span
                                className={`inline-flex items-center justify-center w-full px-2 py-1.5 text-[10px] font-bold border rounded ${svc.paymentStatus === "Paid"
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : svc.paymentStatus === "Partial"
                                    ? "bg-amber-50 text-amber-700 border-amber-200"
                                    : "bg-red-50 text-red-700 border-red-200"
                                  }`}
                              >
                                {svc.paymentStatus || "Due"}
                              </span>
                            </td>
                            <td className="px-3 py-2">
                              {svc.paymentMode === "Online" || svc.paymentMode === "Credit Card" ? (
                                <input
                                  type="text"
                                  value={svc.transactionId || ""}
                                  onChange={(e) => handleUpdateClinicServiceTransactionId(i, e.target.value)}
                                  disabled={isPaid}
                                  placeholder="Txn ID"
                                  className={`w-full px-2 py-1.5 text-[11px] font-semibold border rounded ${isPaid ? "bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200" : "bg-white border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"}`}
                                />
                              ) : (
                                <span className="text-[10px] text-gray-400 italic block text-center">—</span>
                              )}
                            </td>
                            {/* ✅ DUE COLUMN (Only ONE, moved here) */}
                            <td className="px-3 py-2 text-center bg-red-50/50">
                              <span className={`font-bold ${svc.dueAmount > 0 ? "text-red-600" : "text-gray-400"}`}>
                                ₹{svc.dueAmount || 0}
                              </span>
                            </td>
                            <td className="px-3 py-2 text-center">
                              <button
                                type="button"
                                onClick={() => handleRemoveClinicServiceItem(i)}
                                disabled={isPaid}
                                className={`p-1.5 rounded-md ${isPaid ? "text-gray-300 cursor-not-allowed" : "text-red-400 hover:text-red-600 hover:bg-red-50"}`}
                              >
                                {isPaid ? <FaLock className="w-3.5 h-3.5" /> : <FaMinusCircle className="w-3.5 h-3.5" />}
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>

                  {/* Footer Totals */}
                  {clinicServicesList.length > 0 && (
                    <tfoot className="bg-blue-50 border-t-2 border-blue-300 sticky bottom-0">
                      <tr>
                        <td colSpan={2} className="px-3 py-2.5 text-right text-[11px] font-bold text-blue-800 uppercase">Total:</td>
                        <td className="px-3 py-2.5"><span className="text-sm font-extrabold text-blue-800">₹{clinicServicesList.reduce((s, x) => s + (Number(x.price) || 0), 0)}</span></td>
                        <td className="px-3 py-2.5"><span className="text-sm font-extrabold text-rose-700">₹{r2(clinicServicesList.reduce((s, x) => s + itemDiscAmt(x.price, x.discount, x.discountType), 0))}</span></td>
                        <td className="px-3 py-2.5"></td>
                        <td className="px-3 py-2.5 text-left"><span className="text-sm font-extrabold text-emerald-700">₹{clinicServicesList.reduce((s, x) => s + (Number(x.paidAmount) || 0), 0)}</span></td>
                        <td className="px-3 py-2.5 text-left"><span className="text-[11px] font-extrabold text-gray-700 whitespace-nowrap">{clinicServicesList.map((x) => x.paymentMode).filter(Boolean).join("/")}</span></td>
                        <td colSpan={2} className="px-3 py-2.5"></td>
                        <td className="px-3 py-2.5 text-center bg-red-100/50"><span className="text-sm font-extrabold text-red-600">₹{clinicServicesList.reduce((s, x) => s + (Number(x.dueAmount) || 0), 0)}</span></td>
                        <td className="px-3 py-2.5 text-center">
                          {clinicServicesList.reduce((s, x) => s + (Number(x.dueAmount) || 0), 0) > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setClearDueCategory("clinic");
                                setClearDuePaymentType("Cash");
                                setShowClearDueModal(true);
                              }}
                              className="px-3 py-1 text-[10px] font-bold text-white bg-red-600 hover:bg-red-700 rounded shadow-sm whitespace-nowrap"
                            >
                              Clear Due
                            </button>
                          )}
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>

              {/* Footer Buttons */}
              <div className="flex justify-end gap-3 px-5 py-3 border-t bg-gray-50/80 backdrop-blur">
                <button
                  onClick={() => {
                    setShowClinicServicesModal(false);
                    setClinicServicesBooking(null);
                    setClinicServicesList([]);
                  }}
                  className="px-4 py-2 rounded-lg text-xs font-bold bg-gray-200 hover:bg-gray-300 text-gray-700"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveClinicServices}
                  disabled={savingClinicServices}
                  className="px-5 py-2 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm flex items-center gap-1.5 disabled:opacity-50"
                >
                  {savingClinicServices ? <FiRefreshCw className="w-3.5 h-3.5 animate-spin" /> : <FiCheckCircle className="w-3.5 h-3.5" />}
                  {savingClinicServices ? "Saving..." : `Save Services (${clinicServicesList.length})`}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* VITALS MODAL */}
        {showVitalsModal && vitalsBooking && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[80] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl border">
              <div className="flex items-center justify-between px-5 py-4 border-b">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-pink-500 text-white flex items-center justify-center"><FaHeartbeat className="w-4 h-4" /></div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm">Vitals</h3>
                    <p className="text-[10px] text-gray-500">{vitalsBooking.patientName}</p>
                  </div>
                </div>
                <button onClick={() => { setShowVitalsModal(false); setVitalsBooking(null); setVitalsData({ temp: "", bp: "", pr: "", weight: "", glucose: "" }); }} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100"><FaTimes className="w-4 h-4" /></button>
              </div>
              <div className="p-5 space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-pink-700 uppercase tracking-wider mb-1">
                    Temp <span className="text-[9px] font-semibold text-gray-500 normal-case">(°F)</span>
                  </label>
                  <input type="text" value={vitalsData.temp} onChange={(e) => setVitalsData((prev) => ({ ...prev, temp: e.target.value }))} className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-pink-700 uppercase tracking-wider mb-1">
                    BP <span className="text-[9px] font-semibold text-gray-500 normal-case">(mmHg)</span>
                  </label>
                  {/* ✅ BP: "/" fixed rahega, left (systolic) aur right (diastolic) dono taraf koi bhi digits */}
                  {(() => {
                    const [sys = "", dia = ""] = String(vitalsData.bp || "").split("/");
                    const setBp = (ns, nd) => setVitalsData((prev) => ({ ...prev, bp: (ns || nd) ? (nd ? `${ns}/${nd}` : ns) : "" }));
                    return (
                      <div data-bp style={{ justifyContent: "flex-start", textAlign: "left" }} className="w-full flex items-end justify-start text-left bg-white border border-gray-300 rounded-lg px-3 pt-1 pb-1.5 text-sm focus-within:border-pink-500 focus-within:ring-2 focus-within:ring-pink-500/20">
                        <div className="flex flex-col items-start">
                          <span className="text-[9px] font-semibold text-gray-400 leading-none mb-0.5" title="Systolic (upper)">Upper</span>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={sys}
                            onChange={(e) => setBp(e.target.value.replace(/\D/g, ""), dia)}
                            onKeyDown={(e) => {
                              if (e.key === "/") { e.preventDefault(); e.currentTarget.closest("[data-bp]")?.querySelectorAll("input")[1]?.focus(); }
                            }}
                            style={{ width: `${Math.max(sys.length, 3)}ch`, textAlign: "left" }}
                            className="min-w-0 text-left bg-transparent outline-none"
                          />
                        </div>
                        <span className="px-2 text-lg leading-none font-black text-gray-900 select-none pb-0.5">/</span>
                        <div className="flex flex-col items-start flex-1 min-w-0">
                          <span className="text-[9px] font-semibold text-gray-400 leading-none mb-0.5" title="Diastolic (lower)">Lower</span>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={dia}
                            onChange={(e) => setBp(sys, e.target.value.replace(/\D/g, ""))}
                            onKeyDown={(e) => {
                              if (e.key === "Backspace" && !dia) { e.preventDefault(); e.currentTarget.closest("[data-bp]")?.querySelectorAll("input")[0]?.focus(); }
                            }}
                            style={{ textAlign: "left" }}
                            className="w-full min-w-0 text-left bg-transparent outline-none"
                          />
                        </div>
                      </div>
                    );
                  })()}
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-pink-700 uppercase tracking-wider mb-1">
                    Pulse <span className="text-[9px] font-semibold text-gray-500 normal-case">(beats/min)</span>
                  </label>
                  <input type="text" value={vitalsData.pr} onChange={(e) => setVitalsData((prev) => ({ ...prev, pr: e.target.value }))} className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-pink-700 uppercase tracking-wider mb-1">
                    Weight <span className="text-[9px] font-semibold text-gray-500 normal-case">(Kg)</span>
                  </label>
                  <input type="text" value={vitalsData.weight} onChange={(e) => setVitalsData((prev) => ({ ...prev, weight: e.target.value }))} className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-pink-700 uppercase tracking-wider mb-1">
                    Glucose <span className="text-[9px] font-semibold text-gray-500 normal-case">(mg/dl)</span>
                  </label>
                  <input
                    type="text"
                    value={vitalsData.glucose}
                    onChange={(e) => {
                      const v = e.target.value.replace(/\D/g, "").slice(0, 3);
                      setVitalsData((prev) => ({ ...prev, glucose: v }));
                    }}
                    maxLength={3}
                    inputMode="numeric"
                    placeholder="e.g. 100"
                    className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 px-5 py-3 border-t bg-gray-50/50 rounded-b-2xl">
                <button onClick={() => { setShowVitalsModal(false); setVitalsBooking(null); setVitalsData({ temp: "", bp: "", pr: "", weight: "", glucose: "" }); }} className="px-4 py-2 rounded-lg text-xs font-bold bg-gray-200 hover:bg-gray-300 text-gray-700">Cancel</button>
                <button onClick={handleSaveVitals} disabled={savingVitals} className="px-5 py-2 rounded-lg text-xs font-bold bg-pink-600 hover:bg-pink-700 text-white shadow-sm flex items-center gap-1.5 disabled:opacity-50">
                  {savingVitals ? <FiRefreshCw className="w-3.5 h-3.5 animate-spin" /> : <FiCheckCircle className="w-3.5 h-3.5" />}
                  {savingVitals ? "Saving..." : "Save Vitals"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* BOOKING STATUS UPDATE MODAL */}
        {showStatusModal && statusModalBooking && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[99999] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl border relative overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b bg-gradient-to-r from-blue-50 to-indigo-50">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                    <FaCheckCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm">Update Booking Status</h3>
                    <p className="text-[10px] text-gray-500 truncate max-w-[180px]">
                      {statusModalBooking.patientTitle} {statusModalBooking.patientName}
                    </p>
                  </div>
                </div>
                <button onClick={() => { setShowStatusModal(false); setStatusModalBooking(null); }} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-white/50 transition-colors">
                  <FaTimes className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 space-y-2 max-h-[60vh] overflow-y-auto">
                <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-2">Select New Status</label>
                {BOOKING_STATUS_CHANGE_OPTIONS.map((st) => {
                  const isActive_ = st.value === statusModalBooking.status;
                  const colors = getStatusColors(st.value);
                  return (
                    <button key={st.value} onClick={async (e) => {
                      e.stopPropagation();
                      await handleStatusSelect(statusModalBooking, st.value, e);
                      setShowStatusModal(false);
                      setStatusModalBooking(null);
                    }} className={`w-full px-4 py-3 rounded-xl text-left text-sm font-bold flex items-center justify-between border transition-all ${isActive_ ? `${colors.bg} ${colors.text} ${colors.border} ring-2 ring-blue-500/20` : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100 hover:border-gray-300"}`}>
                      <div className="flex items-center gap-2.5">
                        <span className={`w-2.5 h-2.5 rounded-full ${colors.bg} border ${colors.border}`}></span>
                        {st.label}
                      </div>
                      {isActive_ && <FaCheck className="w-4 h-4 text-emerald-500" />}
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-end px-5 py-3 border-t bg-gray-50/50">
                <button onClick={() => { setShowStatusModal(false); setStatusModalBooking(null); }} className="px-4 py-2 rounded-lg text-xs font-bold bg-gray-200 hover:bg-gray-300 text-gray-700 transition-colors">Cancel</button>
              </div>
            </div>
          </div>
        )}

        {/* ✅ Home Collection amount picker */}
        {hcPicker && (
          <div className="fixed inset-0 z-[1000001] flex items-center justify-center bg-black/40 p-4" onClick={() => setHcPicker(null)}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xs p-4" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-extrabold text-purple-700 flex items-center gap-2"><FaHome className="w-4 h-4" /> Home Collection</h3>
                <button type="button" onClick={() => setHcPicker(null)} className="text-gray-400 hover:text-gray-600"><FaTimes className="w-4 h-4" /></button>
              </div>
              <p className="text-[11px] text-gray-500 mb-3">Amount select karo (table me aane ke baad edit kar sakte ho)</p>
              <div className="grid grid-cols-2 gap-2">
                {[150, 200, 300, 400].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => {
                      if (hcPicker === "lab") handleAddLabItem(true, amt);
                      else addCatItem(true, amt);
                      setHcPicker(null);
                    }}
                    className="py-3 rounded-xl text-base font-extrabold text-purple-700 bg-purple-50 border border-purple-300 hover:bg-purple-600 hover:text-white transition-colors"
                  >
                    ₹{amt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}