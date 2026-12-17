// // import React, { useState, useEffect, useMemo, useRef } from "react";
// // import axios from "axios";
// // import { API_BASE_URL } from "../config";
// // import {
// //   Clock,
// //   Calendar,
// //   Plus,
// //   Trash2,
// //   CheckCircle2,
// //   XCircle,
// //   Coffee,
// //   Sparkles,
// //   RefreshCw,
// //   Search,
// //   Filter,
// //   Users,
// //   Sun,
// //   Moon,
// //   User,
// //   Stethoscope,
// //   ChevronDown,
// //   Eye,
// //   Phone,
// //   MapPin,
// //   FileText,
// //   CreditCard,
// //   Activity,
// //   PieChart,
// //   Check,
// //   CalendarDays,
// //   ChevronLeft,
// //   ChevronRight,
// //   X,
// //   Lock,
// //   Unlock,
// //   IndianRupee,
// //   Repeat,
// //   RotateCcw
// // } from "lucide-react";
// // import {
// //   FaUserMd,
// //   FaCalendarCheck,
// //   FaClock,
// //   FaTimes,
// //   FaRupeeSign,
// //   FaCheckCircle,
// //   FaRegCalendarAlt,
// //   FaPlus,
// //   FaTrashAlt,
// //   FaEye,
// //   FaUserInjured,
// //   FaSort,
// //   FaSortAmountDown,
// //   FaSortAmountUp
// // } from "react-icons/fa";
// // import {
// //   FiUsers,
// //   FiUserCheck,
// //   FiClock,
// //   FiFilter,
// //   FiTrash2,
// //   FiPlus,
// //   FiRefreshCw,
// //   FiCheckCircle,
// //   FiXCircle,
// //   FiCalendar,
// //   FiSun,
// //   FiMoon,
// //   FiCoffee,
// //   FiAlertCircle,
// //   FiChevronDown,
// //   FiChevronUp,
// //   FiDownload,
// //   FiEdit2
// // } from "react-icons/fi";
// // import "./EmployeeDashboard.css";
// // import "./EmployeeLeaves.css";

// // // Time Helper Utilities
// // const timeToMinutes = (timeStr) => {
// //   if (!timeStr) return 0;
// //   const parts = timeStr.trim().split(":");
// //   const h = parseInt(parts[0], 10) || 0;
// //   const m = parseInt(parts[1], 10) || 0;
// //   return h * 60 + m;
// // };

// // const minutesTo12Hour = (mins) => {
// //   let h = Math.floor(mins / 60);
// //   const m = mins % 60;
// //   const ampm = h >= 12 ? "PM" : "AM";
// //   h = h % 12;
// //   h = h ? h : 12;
// //   const strH = String(h).padStart(2, "0");
// //   const strM = String(m).padStart(2, "0");
// //   return `${strH}:${strM} ${ampm}`;
// // };

// // const minutesTo24Hour = (mins) => {
// //   const h = Math.floor(mins / 60);
// //   const m = mins % 60;
// //   return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
// // };

// // const DAYS_OF_WEEK = [
// //   "All",
// //   "Monday",
// //   "Tuesday",
// //   "Wednesday",
// //   "Thursday",
// //   "Friday",
// //   "Saturday",
// //   "Sunday"
// // ];

// // const formatDateToDDMMYYYY = (dateString) => {
// //   if (!dateString) return "N/A";
// //   try {
// //     const date = new Date(dateString);
// //     if (isNaN(date.getTime())) return "N/A";
// //     const day = String(date.getDate()).padStart(2, "0");
// //     const month = String(date.getMonth() + 1).padStart(2, "0");
// //     const year = date.getFullYear();
// //     return `${day}/${month}/${year}`;
// //   } catch (error) {
// //     return "N/A";
// //   }
// // };

// // const getDayNameFromDate = (dateStr) => {
// //   if (!dateStr) return "";
// //   const d = new Date(dateStr + "T00:00:00");
// //   if (isNaN(d.getTime())) return "";
// //   return d.toLocaleDateString("en-US", { weekday: "long" });
// // };

// // // ✅ Helper: aaj ki local date (YYYY-MM-DD) — UTC nahi, IST/local hi
// // const getTodayStr = () => {
// //   const n = new Date();
// //   return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(
// //     n.getDate()
// //   ).padStart(2, "0")}`;
// // };

// // // ✅ Helper: enumerate date strings (YYYY-MM-DD) between two dates inclusive
// // const enumerateDateRange = (startStr, endStr) => {
// //   if (!startStr || !endStr) return [];
// //   const start = new Date(startStr + "T00:00:00");
// //   const end = new Date(endStr + "T00:00:00");
// //   if (isNaN(start.getTime()) || isNaN(end.getTime())) return [];
// //   if (end < start) return [];
// //   const out = [];
// //   for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
// //     const yyyy = d.getFullYear();
// //     const mm = String(d.getMonth() + 1).padStart(2, "0");
// //     const dd = String(d.getDate()).padStart(2, "0");
// //     out.push(`${yyyy}-${mm}-${dd}`);
// //   }
// //   return out;
// // };

// // const AppointmentSlots = () => {
// //   const todayStr = getTodayStr();

// //   // 🩺 DOCTOR LOGIN: role "Doctor" ho to sirf usi doctor ke slots dikhenge
// //   const userRole = localStorage.getItem("userRole");
// //   const doctorLoginData = (() => {
// //     try {
// //       return JSON.parse(localStorage.getItem("employeeData") || localStorage.getItem("userData") || "{}") || {};
// //     } catch (e) { return {}; }
// //   })();
// //   const isDoctorUser =
// //     userRole === "employee" &&
// //     String(doctorLoginData.role || "").toLowerCase().includes("doctor");
// //   const loggedInDoctorName = doctorLoginData.name || localStorage.getItem("employeeName") || "";
// //   // spelling ka thoda fark (Vamsi / Vamshi, Dr / DR.) ignore karne ke liye naam ko "sound" form me badalta hai
// //   const normalizeDoctorName = (n) =>
// //     String(n || "")
// //       .toLowerCase()
// //       .replace(/\bdr\b\.?/g, " ")
// //       .replace(/[^a-z\s]/g, " ")
// //       .split(/\s+/)
// //       .filter(Boolean)
// //       .map((w) => w.replace(/h/g, "").replace(/y/g, "i").replace(/(.)\1+/g, "$1"))
// //       .sort()
// //       .join(" ");
// //   const isOwnDoctorSlot = (slot) => {
// //     const slotDoctorName =
// //       (slot.doctorId && typeof slot.doctorId === "object" && slot.doctorId.name) ||
// //       slot.doctorName ||
// //       "";
// //     const a = normalizeDoctorName(slotDoctorName);
// //     return a !== "" && a === normalizeDoctorName(loggedInDoctorName);
// //   };
// //   const keepOwnSlots = (list) => (isDoctorUser ? list.filter(isOwnDoctorSlot) : list);
// //   // 🩺 DOCTOR LOGIC END

// //   const slotsReqId = useRef(0); // purane (stale) API response ko ignore karne ke liye
// // const deletingSlotIdsRef = useRef(new Set()); // double-click delete protection
// //   const [slots, setSlots] = useState([]);
// //   const [selectedDoctorId, setSelectedDoctorId] = useState(null);
// //   const [loading, setLoading] = useState(false);

// //   const [shiftFilter, setShiftFilter] = useState("All");
// //   const [statusFilter, setStatusFilter] = useState("All");
// //   const [searchQuery, setSearchQuery] = useState("");
// //   const [selectedDay, setSelectedDay] = useState(getDayNameFromDate(todayStr) || "Monday");
// //   const [selectedDate, setSelectedDate] = useState(todayStr); // ✅ default = aaj ki date

// //   const [showShiftDropdown, setShowShiftDropdown] = useState(false);
// //   const [showStatusDropdown, setShowStatusDropdown] = useState(false);
// //   const shiftFilterRef = useRef(null);
// //   const statusFilterRef = useRef(null);

// //   const [showAddModal, setShowAddModal] = useState(false);
// //   const [showBookModal, setShowBookModal] = useState(false);
// //   const [selectedSlotForBook, setSelectedSlotForBook] = useState(null);
// //   const [patientNameInput, setPatientNameInput] = useState("");
// //   const [patientPhoneInput, setPatientPhoneInput] = useState("");

// //   const [showBookingDetailsModal, setShowBookingDetailsModal] = useState(false);
// //   const [selectedBookingDetails, setSelectedBookingDetails] = useState(null);
// //   const [bookingDetailsLoading, setBookingDetailsLoading] = useState(false);

// //   const [doctors, setDoctors] = useState([]);
// //   const [doctorsLoading, setDoctorsLoading] = useState(false);

// //   const [newSlotDoctor, setNewSlotDoctor] = useState("");
// //   const [newSlotDays, setNewSlotDays] = useState([]);
// //   // ✅ Bulk date range
// //   const [newSlotStartDate, setNewSlotStartDate] = useState("");
// //   const [newSlotEndDate, setNewSlotEndDate] = useState("");
// //   const [newSlotStartTime, setNewSlotStartTime] = useState("09:00");
// //   const [newSlotEndTime, setNewSlotEndTime] = useState("09:20");
// //   const [newSlotGap, setNewSlotGap] = useState(5);
// //   const [newSlotShift, setNewSlotShift] = useState("Morning Shift");
// //   const [newSlotConsultationFee, setNewSlotConsultationFee] = useState(300);
// //   const [newSlotDuration, setNewSlotDuration] = useState(20);
// //   const [generatingSlots, setGeneratingSlots] = useState(false);

// //   const [toast, setToast] = useState(null);

// //   const showToast = (message, type = "success") => {
// //     setToast({ message, type });
// //     setTimeout(() => setToast(null), 4000);
// //   };

// //   useEffect(() => {
// //     const handleClickOutside = (e) => {
// //       if (shiftFilterRef.current && !shiftFilterRef.current.contains(e.target)) {
// //         setShowShiftDropdown(false);
// //       }
// //       if (statusFilterRef.current && !statusFilterRef.current.contains(e.target)) {
// //         setShowStatusDropdown(false);
// //       }
// //     };
// //     document.addEventListener("mousedown", handleClickOutside);
// //     return () => document.removeEventListener("mousedown", handleClickOutside);
// //   }, []);

// //   useEffect(() => {
// //     fetchDoctors();
// //   }, []);

// //   // ✅ Date change hote hi us date ke slots API se laao (default: aaj)
// //   useEffect(() => {
// //     fetchSlots(selectedDate);
// //     // eslint-disable-next-line react-hooks/exhaustive-deps
// //   }, [selectedDate]);

// //   const fetchDoctors = async () => {
// //     setDoctorsLoading(true);
// //     try {
// //       const res = await axios.get(`${API_BASE_URL}/doctors/getalldoctors`);
// //       if (res.data && res.data.success) {
// //         setDoctors(res.data.data || []);
// //       } else {
// //         setDoctors([]);
// //       }
// //     } catch (err) {
// //       console.error("Error fetching doctors:", err);
// //       setDoctors([]);
// //     } finally {
// //       setDoctorsLoading(false);
// //     }
// //   };

// //   // dateParam ho to sirf us date ke slots, warna (date clear) sabhi slots
// //   const fetchSlots = async (dateParam = selectedDate) => {
// //     const reqId = ++slotsReqId.current;
// //     setLoading(true);
// //     try {
// //       const params = {};

// //       // ✅ DEFAULT TODAY: agar date aaj ki hai (ya blank) to backend hi today filter kare
// //       if (!dateParam) {
// //         params.today = "true";
// //       } else if (dateParam === todayStr) {
// //         params.today = "true";
// //       } else {
// //         params.date = dateParam;
// //       }

// //       const slotsRes = await axios.get(`${API_BASE_URL}/appointment-slots`, { params });
// //       if (reqId !== slotsReqId.current) return; // naya request aa chuka hai
// //       if (slotsRes && slotsRes.data && slotsRes.data.success) {
// //         const slotsData = keepOwnSlots(slotsRes.data.slots || []);
// //         setSlots(slotsData);
// //       } else {
// //         setSlots([]);
// //       }
// //     } catch (error) {
// //       if (reqId !== slotsReqId.current) return;
// //       console.error("Error fetching slots:", error);
// //       setSlots([]);
// //     } finally {
// //       if (reqId === slotsReqId.current) setLoading(false);
// //     }
// //   };

// //  const fetchBookingDetails = async (slot) => {
// //   if (!slot) return;

// //   const buildFromSlot = () => ({
// //     patientName: slot.patientName || "N/A",
// //     patientPhone: slot.patientPhone || "N/A",
// //     patientAge: slot.patientAge || "N/A",
// //     patientGender: slot.patientGender || "Male",
// //     patientAddress: slot.patientAddress || "N/A",
// //     dayOfWeek: slot.dayOfWeek || "N/A",
// //     appointmentDate: slot.date || "N/A",
// //     startTime: slot.startTime || "N/A",
// //     endTime: slot.endTime || "N/A",
// //     doctorName:
// //       (slot.doctorId && typeof slot.doctorId === "object" && slot.doctorId.name) ||
// //       slot.doctorName ||
// //       "N/A",
// //     doctorSpecialization:
// //       (slot.doctorId && typeof slot.doctorId === "object" && slot.doctorId.specialization) ||
// //       slot.doctorSpecialization ||
// //       "",
// //     purpose: slot.purpose || "General Consultation",
// //     consultationFee: slot.consultationFee || 300,
// //     paymentStatus: slot.paymentStatus || "Pending",
// //     status: slot.status || "booked",
// //     bookingData: null,
// //     slotData: slot
// //   });

// //   // ✅ Popup TURANT kholo slot data ke saath — API fail ho to bhi popup dikhega
// //   setSelectedBookingDetails(buildFromSlot());
// //   setShowBookingDetailsModal(true);

// //   if (!slot._id) {
// //     setBookingDetailsLoading(false);
// //     return;
// //   }

// //   setBookingDetailsLoading(true);
// //   try {
// //     const res = await axios.get(`${API_BASE_URL}/appointment-slots/getallbookings`);

// //     if (res && res.data && res.data.success) {
// //       const bookings = res.data.bookings || [];
// //       const booking = bookings.find((b) => {
// //         if (b.slotId === slot._id || b.slotId === slot.slotId) return true;
// //         if (b.slotDetails) {
// //           const sd = b.slotDetails;
// //           if (sd.startTime === slot.startTime && sd.dayOfWeek === slot.dayOfWeek) return true;
// //           if (sd.date === slot.date && sd.startTime === slot.startTime) return true;
// //         }
// //         return false;
// //       });

// //       if (booking) {
// //         const slotDetails = booking.slotDetails || {};
// //         setSelectedBookingDetails({
// //           patientName: booking.patientName || slot.patientName || "N/A",
// //           patientPhone: booking.patientPhone || slot.patientPhone || "N/A",
// //           patientAge: booking.patientAge || slot.patientAge || "N/A",
// //           patientGender: booking.patientGender || slot.patientGender || "N/A",
// //           patientAddress: booking.patientAddress || slot.patientAddress || "N/A",
// //           dayOfWeek: slotDetails.dayOfWeek || booking.dayOfWeek || slot.dayOfWeek || "N/A",
// //           appointmentDate: slotDetails.date || booking.date || slot.date || "N/A",
// //           startTime: slotDetails.startTime || booking.startTime || slot.startTime || "N/A",
// //           endTime: slotDetails.endTime || booking.endTime || slot.endTime || "N/A",
// //           doctorName: slotDetails.doctorName || booking.doctorName || slot.doctorName || "N/A",
// //           doctorSpecialization:
// //             slotDetails.doctorSpecialization ||
// //             booking.doctorSpecialization ||
// //             slot.doctorSpecialization ||
// //             "",
// //           purpose: booking.purpose || slot.purpose || "General Consultation",
// //           consultationFee: booking.consultationFee || slot.consultationFee || 300,
// //           paymentStatus: booking.paymentStatus || slot.paymentStatus || "Pending",
// //           status: booking.status || slot.status || "booked",
// //           bookingData: booking,
// //           slotData: slot
// //         });
// //       }
// //       // else: slot data hi rehne do (already shown) — koi error toast nahi
// //     }
// //     // else: success=false → slot data hi rehne do
// //   } catch (error) {
// //     console.error("Error fetching booking details:", error);
// //     // slot data hi rehne do — popup already khula hai
// //   } finally {
// //     setBookingDetailsLoading(false);
// //   }
// // };
// //   const handleToggleStatus = async (slot) => {
// //     if (slot.type === "break") return;

// //     let newStatus = "available";
// //     if (slot.status === "available") newStatus = "blocked";
// //     else if (slot.status === "blocked") newStatus = "available";
// //     else if (slot.status === "booked") {
// //       await fetchBookingDetails(slot);
// //       return;
// //     }

// //     setSlots((prev) =>
// //       prev.map((s) => (s.slotId === slot.slotId ? { ...s, status: newStatus, patientName: "" } : s))
// //     );

// //     try {
// //       if (slot._id && !slot._id.startsWith("local_")) {
// //         await axios
// //           .put(`${API_BASE_URL}/appointment-slots/${slot._id}`, {
// //             status: newStatus
// //           })
// //           .catch(() => null);
// //       }
// //       showToast(`Slot status changed to '${newStatus}'`, "info");
// //     } catch (e) {
// //       console.error("Error updating slot status:", e);
// //       fetchSlots();
// //     }
// //   };

// //   const handleConfirmBooking = async () => {
// //     if (!patientNameInput.trim()) {
// //       showToast("Please enter patient name", "error");
// //       return;
// //     }

// //     if (!selectedSlotForBook) return;

// //     const updated = {
// //       status: "booked",
// //       patientName: patientNameInput,
// //       patientPhone: patientPhoneInput
// //     };

// //     setSlots((prev) =>
// //       prev.map((s) => (s.slotId === selectedSlotForBook.slotId ? { ...s, ...updated } : s))
// //     );

// //     try {
// //       if (selectedSlotForBook._id && !selectedSlotForBook._id.startsWith("local_")) {
// //         await axios
// //           .put(`${API_BASE_URL}/appointment-slots/${selectedSlotForBook._id}`, updated)
// //           .catch(() => null);
// //       }
// //       showToast(`Booked appointment for ${patientNameInput}!`, "success");
// //     } catch (e) {
// //       console.error("Error booking slot:", e);
// //       fetchSlots();
// //     } finally {
// //       setShowBookModal(false);
// //       setPatientNameInput("");
// //       setPatientPhoneInput("");
// //       setSelectedSlotForBook(null);
// //     }
// //   };

// //  const handleDeleteSlot = async (slotId, _id) => {
// //   if (deletingSlotIdsRef.current.has(slotId)) return;
// //   if (!window.confirm("Are you sure you want to delete this appointment slot?")) return;

// //   const cleanId = _id ? String(_id).trim() : "";

// //   // 🔍 Debug — F12 console me check karo
// //   console.log("🗑️ Delete →", {
// //     slotIdInUI: slotId,
// //     _idFromUI: _id,
// //     sendingToAPI: cleanId
// //   });

// //   if (!cleanId || cleanId.startsWith("local_")) {
// //     setSlots((prev) => prev.filter((s) => s.slotId !== slotId));
// //     showToast("Slot removed", "info");
// //     return;
// //   }

// //   deletingSlotIdsRef.current.add(slotId);

// //   try {
// //     const res = await axios.delete(`${API_BASE_URL}/appointment-slots/${cleanId}`);

// //     if (res?.data?.success) {
// //       setSlots((prev) => prev.filter((s) => s.slotId !== slotId));
// //       showToast("Slot deleted successfully", "success");
// //     } else {
// //       showToast(res?.data?.message || "Failed to delete slot", "error");
// //       fetchSlots();
// //     }
// //   } catch (e) {
// //     const status = e?.response?.status;
// //     const data = e?.response?.data;
// //     console.error("❌ Delete failed:", data || e.message);

// //     if (status === 404) {
// //       // DB me slot hai hi nahi → UI se hatao + refetch karo accurate state ke liye
// //       setSlots((prev) => prev.filter((s) => s.slotId !== slotId));
// //       showToast("Ye slot DB me nahi hai — list refresh ho rahi hai", "info");

// //       if (data?.debug?.sampleIds?.length) {
// //         console.warn("Backend me available IDs:", data.debug.sampleIds);
// //       }
// //       fetchSlots();
// //     } else {
// //       showToast(data?.message || e.message || "Delete failed", "error");
// //       fetchSlots();
// //     }
// //   } finally {
// //     deletingSlotIdsRef.current.delete(slotId);
// //   }
// // };
// //   const toggleDaySelection = (day) => {
// //     setNewSlotDays((prev) =>
// //       prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
// //     );
// //   };

// //   // ✅ UPDATED: Bulk slot creation — single POST call to `/appointment-slots` with `{ slots: [...] }`
// //   const handleAddCustomSlot = async () => {
// //     if (!newSlotDoctor) {
// //       showToast("Please select a doctor", "error");
// //       return;
// //     }

// //     // Determine list of dates (bulk) OR list of recurring days
// //     let datesToUse = [];
// //     let daysToUse = [];

// //     if (newSlotStartDate && newSlotEndDate) {
// //       const range = enumerateDateRange(newSlotStartDate, newSlotEndDate);
// //       if (range.length === 0) {
// //         showToast("Invalid date range (end must be ≥ start)", "error");
// //         return;
// //       }
// //       if (range.length > 90) {
// //         showToast("Date range too large. Max 90 days allowed.", "error");
// //         return;
// //       }
// //       datesToUse = range;
// //     } else if (newSlotStartDate && !newSlotEndDate) {
// //       datesToUse = [newSlotStartDate];
// //     } else if (!newSlotStartDate && newSlotEndDate) {
// //       showToast("Please select a Start Date first", "error");
// //       return;
// //     } else {
// //       daysToUse = newSlotDays;
// //     }

// //     if (datesToUse.length === 0 && daysToUse.length === 0) {
// //       showToast("Please select a date range or at least one day", "error");
// //       return;
// //     }

// //     const sStartMins = timeToMinutes(newSlotStartTime);
// //     const sEndMins = timeToMinutes(newSlotEndTime);

// //     if (sEndMins <= sStartMins) {
// //       showToast("End time must be after start time", "error");
// //       return;
// //     }

// //     const selectedDoctor = doctors.find((d) => d._id === newSlotDoctor);
// //     if (!selectedDoctor) {
// //       showToast("Selected doctor not found", "error");
// //       return;
// //     }

// //     const allNewSlots = [];

// //     // ✅ Bulk generation across each date
// //     if (datesToUse.length > 0) {
// //       for (const dateStr of datesToUse) {
// //         const dayName = getDayNameFromDate(dateStr);
// //         let curr = sStartMins;
// //         let slotIdx = 1;

// //         while (curr + newSlotDuration <= sEndMins) {
// //           const sStart = curr;
// //           const sEnd = curr + newSlotDuration;

// //           allNewSlots.push({
// //             dayOfWeek: dayName,
// //             date: dateStr,
// //             startTime: minutesTo12Hour(sStart),
// //             endTime: minutesTo12Hour(sEnd),
// //             startTime24: minutesTo24Hour(sStart),
// //             endTime24: minutesTo24Hour(sEnd),
// //             duration: newSlotDuration,
// //             gap: newSlotGap || 0,
// //             shift: newSlotShift,
// //             type: "op",
// //             status: "available",
// //             consultationFee: newSlotConsultationFee,
// //             doctorId: selectedDoctor._id,
// //             doctorName: selectedDoctor.name,
// //             doctorSpecialization: selectedDoctor.specialization,
// //             slotNumber: slotIdx++
// //           });

// //           curr = sEnd + (newSlotGap || 0);
// //         }
// //       }
// //     } else {
// //       // Recurring-day mode
// //       for (const day of daysToUse) {
// //         let curr = sStartMins;
// //         let slotIdx = 1;

// //         while (curr + newSlotDuration <= sEndMins) {
// //           const sStart = curr;
// //           const sEnd = curr + newSlotDuration;

// //           allNewSlots.push({
// //             dayOfWeek: day,
// //             startTime: minutesTo12Hour(sStart),
// //             endTime: minutesTo12Hour(sEnd),
// //             startTime24: minutesTo24Hour(sStart),
// //             endTime24: minutesTo24Hour(sEnd),
// //             duration: newSlotDuration,
// //             gap: newSlotGap || 0,
// //             shift: newSlotShift,
// //             type: "op",
// //             status: "available",
// //             consultationFee: newSlotConsultationFee,
// //             doctorId: selectedDoctor._id,
// //             doctorName: selectedDoctor.name,
// //             doctorSpecialization: selectedDoctor.specialization,
// //             slotNumber: slotIdx++
// //           });

// //           curr = sEnd + (newSlotGap || 0);
// //         }
// //       }
// //     }

// //     if (allNewSlots.length === 0) {
// //       showToast("No slots could be generated in the given time range", "error");
// //       return;
// //     }

// //     setGeneratingSlots(true);
// //     try {
// //       // ✅ SINGLE bulk request — same endpoint `/appointment-slots`
// //       const res = await axios.post(`${API_BASE_URL}/appointment-slots`, {
// //         slots: allNewSlots
// //       });

// //       const data = res?.data || {};
// //       const created = data.created || [];
// //       const skipped = data.skipped || [];
// //       const createdCount = data.createdCount ?? created.length;
// //       const skippedCount = data.skippedCount ?? skipped.length;

// //       if (createdCount > 0) {
// //         setSlots((prev) => [...prev, ...keepOwnSlots(created)]);

// //         let rangeInfo = "";
// //         if (datesToUse.length > 0) {
// //           if (datesToUse.length === 1) {
// //             rangeInfo = `on ${formatDateToDDMMYYYY(datesToUse[0])}`;
// //           } else {
// //             rangeInfo = `from ${formatDateToDDMMYYYY(datesToUse[0])} to ${formatDateToDDMMYYYY(
// //               datesToUse[datesToUse.length - 1]
// //             )} (${datesToUse.length} days)`;
// //           }
// //         } else {
// //           rangeInfo = `on ${daysToUse.length} day(s)`;
// //         }

// //         const skipMsg =
// //           skippedCount > 0 ? ` • ${skippedCount} skipped (duplicate/invalid)` : "";

// //         showToast(
// //           `Added ${createdCount} slots for ${selectedDoctor.name} ${rangeInfo}${skipMsg}`,
// //           skippedCount > 0 && createdCount === 0 ? "error" : "success"
// //         );
// //       } else {
// //         showToast(
// //           skippedCount > 0
// //             ? `No slots created — ${skippedCount} skipped (all duplicates)`
// //             : "Failed to create slots. Please try again.",
// //           "error"
// //         );
// //       }

// //       // Reset form & close modal
// //       setShowAddModal(false);
// //       setNewSlotDoctor("");
// //       setNewSlotDays([]);
// //       setNewSlotStartDate("");
// //       setNewSlotEndDate("");
// //       setNewSlotStartTime("09:00");
// //       setNewSlotEndTime("09:20");
// //       setNewSlotGap(5);
// //       setNewSlotShift("Morning Shift");
// //       setNewSlotConsultationFee(300);
// //       setNewSlotDuration(20);
// //     } catch (e) {
// //       console.error("Error adding slots:", e);
// //       showToast(
// //         e?.response?.data?.message || "Error adding slots. Please try again.",
// //         "error"
// //       );
// //     } finally {
// //       setGeneratingSlots(false);
// //     }
// //   };

// //   const uniqueDoctors = useMemo(() => {
// //     const doctorMap = new Map();
// //     slots.forEach((slot) => {
// //       if (slot.doctorId && typeof slot.doctorId === "object") {
// //         const doc = slot.doctorId;
// //         if (!doctorMap.has(doc._id)) {
// //           doctorMap.set(doc._id, doc);
// //         }
// //       } else if (slot.doctorId && typeof slot.doctorId === "string") {
// //         if (!doctorMap.has(slot.doctorId)) {
// //           doctorMap.set(slot.doctorId, {
// //             _id: slot.doctorId,
// //             name: slot.doctorName || "Unknown Doctor"
// //           });
// //         }
// //       }
// //     });
// //     return Array.from(doctorMap.values());
// //   }, [slots]);

// //   // 🩺 Doctor login: apna doctor chip auto-select karo taaki wo active dikhe
// //   useEffect(() => {
// //     if (isDoctorUser && uniqueDoctors.length === 1 && selectedDoctorId !== uniqueDoctors[0]._id) {
// //       setSelectedDoctorId(uniqueDoctors[0]._id);
// //     }
// //   }, [isDoctorUser, uniqueDoctors, selectedDoctorId]);

// //   const selectedDoctorSlots = useMemo(() => {
// //     if (!selectedDoctorId) return [];
// //     return slots.filter((s) => {
// //       const slotDoctorId = typeof s.doctorId === "object" ? s.doctorId?._id : s.doctorId;
// //       return slotDoctorId === selectedDoctorId && s.type !== "break";
// //     });
// //   }, [slots, selectedDoctorId]);

// //   const doctorStatusStats = useMemo(() => {
// //     const total = selectedDoctorSlots.length;
// //     const booked = selectedDoctorSlots.filter((s) => s.status === "booked").length;
// //     const available = selectedDoctorSlots.filter((s) => s.status === "available").length;
// //     const blocked = selectedDoctorSlots.filter((s) => s.status === "blocked").length;
// //     return { total, booked, available, blocked };
// //   }, [selectedDoctorSlots]);

// //   const filteredByDoctor = useMemo(() => {
// //     if (selectedDoctorId) {
// //       return slots.filter((s) => {
// //         const slotDoctorId = typeof s.doctorId === "object" ? s.doctorId?._id : s.doctorId;
// //         return slotDoctorId === selectedDoctorId;
// //       });
// //     }
// //     return slots;
// //   }, [slots, selectedDoctorId]);

// //   const currentDaySlots = useMemo(() => {
// //     let base = filteredByDoctor;

// //     if (selectedDate) {
// //       base = base.filter((s) => s.date === selectedDate);
// //     } else if (selectedDay !== "All") {
// //       base = base.filter(
// //         (s) =>
// //           (!s.date || s.date === "") &&
// //           s.dayOfWeek?.toLowerCase() === selectedDay.toLowerCase()
// //       );
// //     }
// //     return base;
// //   }, [filteredByDoctor, selectedDay, selectedDate]);

// //   const filteredSlots = useMemo(() => {
// //     return currentDaySlots.filter((slot) => {
// //       if (shiftFilter !== "All") {
// //         if (shiftFilter === "Morning" && !slot.shift?.toLowerCase().includes("morning"))
// //           return false;
// //         if (shiftFilter === "Evening" && !slot.shift?.toLowerCase().includes("evening"))
// //           return false;
// //         if (shiftFilter === "Break" && slot.type !== "break") return false;
// //       }
// //       if (statusFilter !== "All" && slot.status !== statusFilter) return false;
// //       if (searchQuery.trim()) {
// //         const query = searchQuery.toLowerCase();
// //         const matchTime =
// //           (slot.startTime || "").toLowerCase().includes(query) ||
// //           (slot.endTime || "").toLowerCase().includes(query);
// //         const matchPatient = (slot.patientName || "").toLowerCase().includes(query);
// //         const matchStatus = (slot.status || "").toLowerCase().includes(query);
// //         const doctorName = slot.doctorId?.name || slot.doctorName || "";
// //         const matchDoctor = doctorName.toLowerCase().includes(query);
// //         if (!matchTime && !matchPatient && !matchStatus && !matchDoctor) return false;
// //       }
// //       return true;
// //     });
// //   }, [currentDaySlots, shiftFilter, statusFilter, searchQuery]);

// //   const stats = useMemo(() => {
// //     const totalSlotsCount = slots.filter((s) => s.type !== "break").length;
// //     const dayTotalSlots = currentDaySlots.filter((s) => s.type !== "break").length;
// //     const dayAvailableSlots = currentDaySlots.filter(
// //       (s) => s.status === "available" && s.type !== "break"
// //     ).length;
// //     const dayBookedSlots = currentDaySlots.filter((s) => s.status === "booked").length;
// //     const dayBlockedSlots = currentDaySlots.filter((s) => s.status === "blocked").length;

// //     const opTotalMins = currentDaySlots
// //       .filter((s) => s.type !== "break")
// //       .reduce((acc, curr) => acc + (curr.duration || 20), 0);
// //     const opHoursStr = (opTotalMins / 60).toFixed(1);

// //     let dateTotal = 0,
// //       dateBooked = 0,
// //       dateAvailable = 0,
// //       dateBlocked = 0;
// //     if (selectedDate) {
// //       const dateSlots = filteredByDoctor.filter(
// //         (s) => s.type !== "break" && s.date === selectedDate
// //       );
// //       dateTotal = dateSlots.length;
// //       dateBooked = dateSlots.filter((s) => s.status === "booked").length;
// //       dateAvailable = dateSlots.filter((s) => s.status === "available").length;
// //       dateBlocked = dateSlots.filter((s) => s.status === "blocked").length;
// //     }

// //     return {
// //       totalSlotsCount,
// //       dayTotalSlots,
// //       dayAvailableSlots,
// //       dayBookedSlots,
// //       dayBlockedSlots,
// //       opHoursStr,
// //       dateTotal,
// //       dateBooked,
// //       dateAvailable,
// //       dateBlocked
// //     };
// //   }, [slots, currentDaySlots, filteredByDoctor, selectedDate]);

// //   const morningShiftSlots = filteredSlots.filter((s) =>
// //     s.shift?.toLowerCase().includes("morning")
// //   );
// //   const eveningShiftSlots = filteredSlots.filter((s) =>
// //     s.shift?.toLowerCase().includes("evening")
// //   );

// //   const getDoctorDisplayName = (slot) => {
// //     if (slot.doctorId && typeof slot.doctorId === "object" && slot.doctorId.name) {
// //       return slot.doctorId.name;
// //     }
// //     if (slot.doctorName) {
// //       return slot.doctorName;
// //     }
// //     return "General OP Doctor";
// //   };

// //   const getDoctorSpecialization = (slot) => {
// //     if (slot.doctorId && typeof slot.doctorId === "object" && slot.doctorId.specialization) {
// //       return slot.doctorId.specialization;
// //     }
// //     if (slot.doctorSpecialization) {
// //       return slot.doctorSpecialization;
// //     }
// //     return "";
// //   };

// //   const getSelectedDoctorName = () => {
// //     if (!selectedDoctorId) return "All Doctors";
// //     const doc = uniqueDoctors.find((d) => d._id === selectedDoctorId);
// //     return doc?.name || "Unknown Doctor";
// //   };

// //   const getSelectedDoctor = () => {
// //     if (!selectedDoctorId) return null;
// //     return doctors.find((d) => d._id === selectedDoctorId);
// //   };

// //   const getShiftLabel = () => {
// //     if (shiftFilter === "All") return "Shift";
// //     return shiftFilter;
// //   };

// //   const getStatusLabel = () => {
// //     if (statusFilter === "All") return "Status";
// //     return statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1);
// //   };

// //   const handleCardClick = (filterType) => {
// //     if (filterType === "all") {
// //       setStatusFilter("All");
// //     } else if (filterType === "available") {
// //       setStatusFilter("available");
// //     } else if (filterType === "booked") {
// //       setStatusFilter("booked");
// //     }
// //   };

// //   const handleClearFilters = () => {
// //     setStatusFilter("All");
// //     setShiftFilter("All");
// //     setSearchQuery("");
// //     setSelectedDoctorId(null);
// //     setSelectedDay(getDayNameFromDate(todayStr) || "Monday");
// //     setSelectedDate(todayStr);
// //   };

// //   const isFilterActive =
// //     statusFilter !== "All" ||
// //     shiftFilter !== "All" ||
// //     searchQuery !== "" ||
// //     selectedDoctorId !== null ||
// //     selectedDate !== todayStr;

// //   const openAddModal = () => {
// //     setNewSlotDoctor("");
// //     setNewSlotDays([]);
// //     setNewSlotStartDate("");
// //     setNewSlotEndDate("");
// //     setNewSlotStartTime("09:00");
// //     setNewSlotEndTime("09:20");
// //     setNewSlotGap(5);
// //     setNewSlotShift("Morning Shift");
// //     setNewSlotConsultationFee(300);
// //     setNewSlotDuration(20);
// //     setShowAddModal(true);
// //   };

// //   // ✅ Live preview helpers
// //   const previewDatesCount = useMemo(() => {
// //     if (newSlotStartDate && newSlotEndDate) {
// //       return enumerateDateRange(newSlotStartDate, newSlotEndDate).length;
// //     }
// //     if (newSlotStartDate) return 1;
// //     return 0;
// //   }, [newSlotStartDate, newSlotEndDate]);

// //   const slotsPerDay = useMemo(() => {
// //     if (!newSlotStartTime || !newSlotEndTime) return 0;
// //     const diff = timeToMinutes(newSlotEndTime) - timeToMinutes(newSlotStartTime);
// //     if (diff <= 0) return 0;
// //     const step = newSlotDuration + (newSlotGap || 0);
// //     if (step <= 0) return 0;
// //     return Math.floor(diff / step);
// //   }, [newSlotStartTime, newSlotEndTime, newSlotDuration, newSlotGap]);

// //   // ✅ UI: date ribbon (10 din), prev/next se hafte-hafte shift
// //   const [stripOffset, setStripOffset] = useState(0);

// //   const dateStrip = useMemo(() => {
// //     const base = new Date();
// //     base.setHours(0, 0, 0, 0);
// //     return Array.from({ length: 10 }, (_, i) => {
// //       const d = new Date(base);
// //       d.setDate(base.getDate() + stripOffset + i);
// //       const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
// //         d.getDate()
// //       ).padStart(2, "0")}`;
// //       return {
// //         value,
// //         weekday: d.toLocaleDateString("en-US", { weekday: "short" }),
// //         day: d.getDate(),
// //         month: d.toLocaleDateString("en-US", { month: "short" }),
// //         isToday: value === todayStr
// //       };
// //     });
// //   }, [stripOffset, todayStr]);

// //   // Date chunne par: date + din set karo, aur ribbon ko us date par le aao
// //   const handlePickDate = (val) => {
// //     setSelectedDate(val);
// //     if (!val) return;
// //     const dayName = getDayNameFromDate(val);
// //     if (dayName) setSelectedDay(dayName);
// //     const diff = Math.round(
// //       (new Date(`${val}T00:00:00`) - new Date(`${todayStr}T00:00:00`)) / 86400000
// //     );
// //     if (diff < stripOffset || diff > stripOffset + 9) setStripOffset(diff - 2);
// //   };

// //   const selDateObj = selectedDate ? new Date(`${selectedDate}T00:00:00`) : null;
// //   const weekdayLong = selDateObj
// //     ? selDateObj.toLocaleDateString("en-US", { weekday: "long" })
// //     : selectedDay === "All"
// //     ? "All days"
// //     : selectedDay;
// //   const monthYear = selDateObj
// //     ? selDateObj.toLocaleDateString("en-US", { month: "long", year: "numeric" })
// //     : "Repeats every week";

// //   const totalForBar = stats.dayTotalSlots;
// //   const pct = (n) => (totalForBar > 0 ? (n / totalForBar) * 100 : 0);
// //   const utilisation = Math.round(pct(stats.dayBookedSlots));

// //   const toggleStatus = (key) => setStatusFilter((cur) => (cur === key ? "All" : key));

// //   const emptyDescription =
// //     slots.length === 0
// //       ? "Nothing has been scheduled yet. Add slots to open this day for bookings."
// //       : selectedDate
// //       ? `No slots match your filters on ${formatDateToDDMMYYYY(selectedDate)}.`
// //       : `No slots match your filters for ${selectedDay === "All" ? "any day" : selectedDay}.`;

// //   return (
// //     <div className="emp-dash">
// //       <style>{`
// //         @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700&family=Figtree:wght@400;500;600;700&display=swap');
// //         .slots-ui { font-family: 'Figtree', system-ui, -apple-system, 'Segoe UI', sans-serif; }
// //         .slots-ui .disp { font-family: 'Bricolage Grotesque', 'Figtree', system-ui, sans-serif; font-variant-numeric: tabular-nums; letter-spacing: -0.02em; }
// //         .slots-ui .noscroll { scrollbar-width: none; }
// //         .slots-ui .noscroll::-webkit-scrollbar { display: none; }
// //         .slots-ui button:focus-visible, .slots-ui input:focus-visible, .slots-ui select:focus-visible { outline: 2px solid #0F8B8D; outline-offset: 2px; }
// //         @keyframes slotsToast { from { transform: translateY(-8px); opacity: 0; } to { transform: none; opacity: 1; } }
// //         @keyframes slotsModal { from { transform: translateY(10px) scale(.985); opacity: 0; } to { transform: none; opacity: 1; } }
// //         .slots-toast { animation: slotsToast .22s ease-out; }
// //         .slots-modal { animation: slotsModal .2s ease-out; }
// //         @media (prefers-reduced-motion: reduce) { .slots-toast, .slots-modal { animation: none; } }
// //       `}</style>

// //       <main className="slots-ui p-2 sm:p-4 lg:p-6 max-w-[1600px] mx-auto text-[#12263A]">
// //         {/* ============ TOAST ============ */}
// //         {toast && (
// //           <div
// //             role="status"
// //             className={`slots-toast fixed top-5 right-5 z-[70] flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lg ${
// //               toast.type === "error"
// //                 ? "bg-[#C23B3B]"
// //                 : toast.type === "info"
// //                 ? "bg-[#12263A]"
// //                 : "bg-[#0F8B8D]"
// //             }`}
// //           >
// //             {toast.type === "error" ? (
// //               <FiXCircle className="w-4 h-4 shrink-0" />
// //             ) : (
// //               <FiCheckCircle className="w-4 h-4 shrink-0" />
// //             )}
// //             <span>{toast.message}</span>
// //           </div>
// //         )}

// //         {/* ============ DAY HEADER ============ */}
// //         <header className="rounded-2xl bg-[#12263A] px-5 sm:px-7 pt-5 pb-5 text-white">
// //           <div className="flex flex-wrap items-end justify-between gap-4">
// //             <div className="flex items-end gap-4 min-w-0">
// //               {selDateObj ? (
// //                 <div className="disp text-6xl sm:text-7xl font-bold leading-[0.85]">
// //                   {selDateObj.getDate()}
// //                 </div>
// //               ) : (
// //                 <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/10 flex items-center justify-center">
// //                   <Repeat className="w-7 h-7 text-white/80" />
// //                 </div>
// //               )}
// //               <div className="pb-0.5 min-w-0">
// //                 <div className="flex items-center gap-2 flex-wrap">
// //                   <h1 className="disp text-xl sm:text-2xl font-bold leading-tight">{weekdayLong}</h1>
// //                   {selectedDate === todayStr && (
// //                     <span className="rounded-full bg-[#0F8B8D] px-2.5 py-0.5 text-[11px] font-semibold">
// //                       Today
// //                     </span>
// //                   )}
// //                 </div>
// //                 <p className="text-sm text-white/60">{monthYear}</p>
// //               </div>
// //             </div>

// //             <div className="flex items-center gap-2">
// //               <button
// //                 type="button"
// //                 onClick={openAddModal}
// //                 className="inline-flex items-center gap-2 rounded-lg bg-[#0F8B8D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0C7274] transition-colors"
// //               >
// //                 <Plus className="w-4 h-4" />
// //                 Add slots
// //               </button>
// //             </div>
// //           </div>

// //           {/* mode switch + ribbon */}
// //           <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
// //             <div className="inline-flex rounded-lg bg-white/10 p-0.5 text-xs font-semibold">
// //               <button
// //                 type="button"
// //                 onClick={() => {
// //                   if (!selectedDate) handlePickDate(todayStr);
// //                 }}
// //                 className={`rounded-md px-3 py-1.5 transition-colors ${
// //                   selectedDate ? "bg-white text-[#12263A]" : "text-white/70 hover:text-white"
// //                 }`}
// //               >
// //                 By date
// //               </button>
// //               <button
// //                 type="button"
// //                 onClick={() => setSelectedDate("")}
// //                 className={`rounded-md px-3 py-1.5 transition-colors ${
// //                   !selectedDate ? "bg-white text-[#12263A]" : "text-white/70 hover:text-white"
// //                 }`}
// //               >
// //                 Weekly template
// //               </button>
// //             </div>

// //             {selectedDate ? (
// //               <div className="flex flex-1 min-w-0 items-center gap-2">
// //                 <button
// //                   type="button"
// //                   aria-label="Earlier dates"
// //                   onClick={() => setStripOffset((o) => o - 7)}
// //                   className="shrink-0 rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
// //                 >
// //                   <ChevronLeft className="w-5 h-5" />
// //                 </button>
// //                 <div className="noscroll flex flex-1 min-w-0 gap-1.5 overflow-x-auto">
// //                   {dateStrip.map((d) => {
// //                     const active = d.value === selectedDate;
// //                     return (
// //                       <button
// //                         key={d.value}
// //                         type="button"
// //                         onClick={() => handlePickDate(d.value)}
// //                         aria-pressed={active}
// //                         className={`relative flex w-[54px] shrink-0 flex-col items-center rounded-lg py-1.5 transition-colors ${
// //                           active ? "bg-white text-[#12263A]" : "text-white/75 hover:bg-white/10"
// //                         }`}
// //                       >
// //                         <span className="text-[11px] font-medium">{d.weekday}</span>
// //                         <span className="disp text-lg font-bold leading-tight">{d.day}</span>
// //                         <span className="text-[10px] opacity-70">{d.month}</span>
// //                         {d.isToday && (
// //                           <span
// //                             className={`absolute top-1 right-1.5 h-1.5 w-1.5 rounded-full ${
// //                               active ? "bg-[#0F8B8D]" : "bg-[#3CC4C6]"
// //                             }`}
// //                           />
// //                         )}
// //                       </button>
// //                     );
// //                   })}
// //                 </div>
// //                 <button
// //                   type="button"
// //                   aria-label="Later dates"
// //                   onClick={() => setStripOffset((o) => o + 7)}
// //                   className="shrink-0 rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
// //                 >
// //                   <ChevronRight className="w-5 h-5" />
// //                 </button>
// //                 <label className="shrink-0 flex items-center gap-2 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-semibold">
// //                   <Calendar className="w-4 h-4 text-white/70" />
// //                   <input
// //                     type="date"
// //                     value={selectedDate}
// //                     onChange={(e) => handlePickDate(e.target.value)}
// //                     className="bg-transparent text-white text-xs font-semibold [color-scheme:dark] focus:outline-none w-[118px]"
// //                     aria-label="Pick a date"
// //                   />
// //                 </label>
// //               </div>
// //             ) : (
// //               <div className="noscroll flex flex-1 min-w-0 gap-1.5 overflow-x-auto">
// //                 {DAYS_OF_WEEK.map((day) => {
// //                   const active = selectedDay === day;
// //                   const count =
// //                     day === "All"
// //                       ? filteredByDoctor.filter((s) => s.type !== "break").length
// //                       : filteredByDoctor.filter((s) => {
// //                           if (s.type === "break") return false;
// //                           if (s.date && s.date !== "") return false;
// //                           return s.dayOfWeek?.toLowerCase() === day.toLowerCase();
// //                         }).length;
// //                   return (
// //                     <button
// //                       key={day}
// //                       type="button"
// //                       onClick={() => setSelectedDay(day)}
// //                       aria-pressed={active}
// //                       className={`shrink-0 rounded-lg px-3.5 py-1.5 text-left transition-colors ${
// //                         active ? "bg-white text-[#12263A]" : "text-white/75 hover:bg-white/10"
// //                       }`}
// //                     >
// //                       <div className="text-xs font-semibold">{day === "All" ? "All days" : day}</div>
// //                       <div className="text-[11px] opacity-70">{count} slots</div>
// //                     </button>
// //                   );
// //                 })}
// //               </div>
// //             )}
// //           </div>
// //         </header>

// //         {/* ============ CAPACITY SUMMARY ============ */}
// //         <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
// //           <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
// //             <div className="flex items-baseline gap-2">
// //               <span className="disp text-4xl font-bold">{stats.dayTotalSlots}</span>
// //               <span className="text-sm text-slate-500">
// //                 {selectedDate ? "slots on this day" : `slots in the ${weekdayLong} template`}
// //               </span>
// //             </div>
// //             <div className="flex items-center gap-5 text-sm text-slate-500">
// //               <span>
// //                 <b className="text-[#12263A]">{utilisation}%</b> booked
// //               </span>
// //               <span>
// //                 <b className="text-[#12263A]">{stats.opHoursStr}</b> OP hours
// //               </span>
// //             </div>
// //           </div>

// //           <div
// //             className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-slate-100"
// //             role="img"
// //             aria-label={`${stats.dayBookedSlots} booked, ${stats.dayAvailableSlots} available, ${stats.dayBlockedSlots} blocked`}
// //           >
// //             <div className="bg-[#D98E04] transition-all" style={{ width: `${pct(stats.dayBookedSlots)}%` }} />
// //             <div className="bg-[#0F8B8D] transition-all" style={{ width: `${pct(stats.dayAvailableSlots)}%` }} />
// //             <div className="bg-[#9AA5B1] transition-all" style={{ width: `${pct(stats.dayBlockedSlots)}%` }} />
// //           </div>

// //           <div className="mt-3 flex flex-wrap gap-2">
// //             {[
// //               { key: "All", label: "All", n: stats.dayTotalSlots, dot: "bg-[#12263A]" },
// //               { key: "available", label: "Available", n: stats.dayAvailableSlots, dot: "bg-[#0F8B8D]" },
// //               { key: "booked", label: "Booked", n: stats.dayBookedSlots, dot: "bg-[#D98E04]" },
// //               { key: "blocked", label: "Blocked", n: stats.dayBlockedSlots, dot: "bg-[#9AA5B1]" }
// //             ].map((item) => {
// //               const active = statusFilter === item.key;
// //               return (
// //                 <button
// //                   key={item.key}
// //                   type="button"
// //                   aria-pressed={active}
// //                   onClick={() => (item.key === "All" ? setStatusFilter("All") : toggleStatus(item.key))}
// //                   className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors ${
// //                     active
// //                       ? "border-[#12263A] bg-[#12263A] text-white"
// //                       : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
// //                   }`}
// //                 >
// //                   <span className={`h-2.5 w-2.5 rounded-sm ${item.dot} ${active ? "ring-1 ring-white/60" : ""}`} />
// //                   {item.label}
// //                   <span className={`tabular-nums ${active ? "text-white/80" : "text-slate-400"}`}>{item.n}</span>
// //                 </button>
// //               );
// //             })}
// //           </div>
// //         </section>

// //         {/* ============ FILTERS ============ */}
// //         <section className="mt-4 flex flex-wrap items-center gap-2">
// //           <div className="relative min-w-[220px] flex-1">
// //             <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
// //             <input
// //               type="text"
// //               placeholder="Search by time, patient or doctor"
// //               value={searchQuery}
// //               onChange={(e) => setSearchQuery(e.target.value)}
// //               className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm placeholder:text-slate-400 focus:border-[#0F8B8D]"
// //             />
// //           </div>

// //           <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5 text-sm font-semibold">
// //             {[
// //               { key: "All", label: "All shifts" },
// //               { key: "Morning", label: "Morning" },
// //               { key: "Evening", label: "Evening" },
// //               { key: "Break", label: "Break" }
// //             ].map((opt) => (
// //               <button
// //                 key={opt.key}
// //                 type="button"
// //                 aria-pressed={shiftFilter === opt.key}
// //                 onClick={() => setShiftFilter(opt.key)}
// //                 className={`rounded-[10px] px-3.5 py-2 transition-colors ${
// //                   shiftFilter === opt.key
// //                     ? "bg-[#12263A] text-white"
// //                     : "text-slate-600 hover:bg-slate-50"
// //                 }`}
// //               >
// //                 {opt.label}
// //               </button>
// //             ))}
// //           </div>

// //           {isFilterActive && (
// //             <button
// //               type="button"
// //               onClick={handleClearFilters}
// //               className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
// //             >
// //               <X className="h-4 w-4" />
// //               Reset filters
// //             </button>
// //           )}
// //         </section>

// //         {/* ============ DOCTORS ============ */}
// //         {uniqueDoctors.length > 0 && (
// //           <section className="mt-3">
// //             <div className="noscroll flex gap-2 overflow-x-auto pb-1">
// //               {/* 🩺 Doctor login → "All doctors" chip hide, sirf apna doctor dikhega */}
// //               {!isDoctorUser && (
// //                 <button
// //                   type="button"
// //                   aria-pressed={!selectedDoctorId}
// //                   onClick={() => {
// //                     setSelectedDoctorId(null);
// //                     setStatusFilter("All");
// //                   }}
// //                   className={`flex shrink-0 items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors ${
// //                     !selectedDoctorId
// //                       ? "border-[#12263A] bg-[#12263A] text-white"
// //                       : "border-slate-200 bg-white hover:bg-slate-50"
// //                   }`}
// //                 >
// //                   <span
// //                     className={`flex h-8 w-8 items-center justify-center rounded-lg ${
// //                       !selectedDoctorId ? "bg-white/15" : "bg-slate-100 text-slate-500"
// //                     }`}
// //                   >
// //                     <Users className="h-4 w-4" />
// //                   </span>
// //                   <span>
// //                     <span className="block text-sm font-semibold leading-tight">All doctors</span>
// //                     <span className={`block text-xs ${!selectedDoctorId ? "text-white/60" : "text-slate-400"}`}>
// //                       {
// //                         slots.filter((s) => {
// //                           if (s.type === "break") return false;
// //                           if (selectedDate) return s.date === selectedDate;
// //                           return true;
// //                         }).length
// //                       }{" "}
// //                       slots
// //                     </span>
// //                   </span>
// //                 </button>
// //               )}

// //               {uniqueDoctors.map((doc) => {
// //                 const isSelected = selectedDoctorId === doc._id;
// //                 const doctorSlots = slots.filter((s) => {
// //                   if (s.type === "break") return false;
// //                   const slotDoctorId = typeof s.doctorId === "object" ? s.doctorId?._id : s.doctorId;
// //                   if (slotDoctorId !== doc._id) return false;
// //                   if (selectedDate) return s.date === selectedDate;
// //                   return true;
// //                 });
// //                 return (
// //                   <button
// //                     key={doc._id}
// //                     type="button"
// //                     aria-pressed={isSelected}
// //                     onClick={() => {
// //                       setSelectedDoctorId(doc._id);
// //                       setStatusFilter("All");
// //                     }}
// //                     className={`flex max-w-[230px] shrink-0 items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors ${
// //                       isSelected
// //                         ? "border-[#0F8B8D] bg-[#0F8B8D] text-white"
// //                         : "border-slate-200 bg-white hover:bg-slate-50"
// //                     }`}
// //                   >
// //                     <span
// //                       className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
// //                         isSelected ? "bg-white/20" : "bg-[#E3F3F3] text-[#0F8B8D]"
// //                       }`}
// //                     >
// //                       {doc.name ? doc.name.charAt(0).toUpperCase() : "D"}
// //                     </span>
// //                     <span className="min-w-0">
// //                       <span className="block truncate text-sm font-semibold leading-tight" title={doc.name}>
// //                         {doc.name || "Doctor"}
// //                       </span>
// //                       <span className={`block text-xs ${isSelected ? "text-white/75" : "text-slate-400"}`}>
// //                         {doctorSlots.length} slots
// //                       </span>
// //                     </span>
// //                   </button>
// //                 );
// //               })}
// //             </div>

// //             {selectedDoctorId && (
// //               <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#BFE3E3] bg-[#EEF8F8] px-4 py-2.5 text-sm">
// //                 <div className="flex items-center gap-2 text-[#0B5E60]">
// //                   <Stethoscope className="h-4 w-4" />
// //                   <span className="font-semibold">{getSelectedDoctorName()}</span>
// //                   <span className="text-[#0B5E60]/70">
// //                     {getSelectedDoctor()?.specialization || "General Physician"}
// //                   </span>
// //                 </div>
// //                 <div className="flex items-center gap-4 text-[#0B5E60]/80">
// //                   <span>{doctorStatusStats.total} scheduled</span>
// //                   <span>{doctorStatusStats.booked} booked</span>
// //                   {/* 🩺 Doctor login → "Show all doctors" link hide */}
// //                   {!isDoctorUser && (
// //                     <button
// //                       type="button"
// //                       onClick={() => {
// //                         setSelectedDoctorId(null);
// //                         setStatusFilter("All");
// //                       }}
// //                       className="font-semibold text-[#0B5E60] underline underline-offset-2"
// //                     >
// //                       Show all doctors
// //                     </button>
// //                   )}
// //                 </div>
// //               </div>
// //             )}
// //           </section>
// //         )}

// //         {/* ============ SLOTS ============ */}
// //         <section className="mt-6">
// //           {loading ? (
// //             <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8" aria-busy="true">
// //               {Array.from({ length: 16 }).map((_, i) => (
// //                 <div key={i} className="h-[104px] animate-pulse rounded-2xl border border-slate-200 bg-white p-3">
// //                   <div className="h-5 w-24 rounded bg-slate-100" />
// //                   <div className="mt-2 h-3 w-32 rounded bg-slate-100" />
// //                   <div className="mt-6 h-8 w-full rounded-lg bg-slate-100" />
// //                 </div>
// //               ))}
// //             </div>
// //           ) : filteredSlots.length === 0 ? (
// //             <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
// //               <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E3F3F3] text-[#0F8B8D]">
// //                 <Calendar className="h-7 w-7" />
// //               </div>
// //               <h3 className="disp mt-4 text-xl font-bold">No slots to show</h3>
// //               <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">{emptyDescription}</p>
// //               <div className="mt-5 flex items-center justify-center gap-2">
// //                 {isFilterActive && (
// //                   <button
// //                     type="button"
// //                     onClick={handleClearFilters}
// //                     className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
// //                   >
// //                     Reset filters
// //                   </button>
// //                 )}
// //                 <button
// //                   type="button"
// //                   onClick={openAddModal}
// //                   className="inline-flex items-center gap-2 rounded-lg bg-[#0F8B8D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0C7274]"
// //                 >
// //                   <Plus className="h-4 w-4" />
// //                   Add slots
// //                 </button>
// //               </div>
// //             </div>
// //           ) : (
// //             <div className="space-y-8">
// //               {(shiftFilter === "All" || shiftFilter === "Morning") && morningShiftSlots.length > 0 && (
// //                 <ShiftSection
// //                   icon={<Sun className="h-4 w-4" />}
// //                   iconTone="bg-[#FFF1D0] text-[#A86B00]"
// //                   title="Morning"
// //                   range="09:00 AM to 02:00 PM"
// //                   count={morningShiftSlots.length}
// //                 >
// //                   {morningShiftSlots.map((slot) => (
// //                     <SlotCard
// //                       key={slot._id || slot.slotId}
// //                       slot={slot}
// //                       showDate={!selectedDate}
// //                       getDoctorName={getDoctorDisplayName}
// //                       getDoctorSpecialization={getDoctorSpecialization}
// //                       onToggleStatus={() => handleToggleStatus(slot)}
// //                       onDelete={() => handleDeleteSlot(slot.slotId, slot._id)}
// //                       onViewBooking={() => fetchBookingDetails(slot)}
// //                     />
// //                   ))}
// //                 </ShiftSection>
// //               )}

// //               {(shiftFilter === "All" || shiftFilter === "Break") && (
// //                 <div className="flex items-center gap-3 rounded-xl bg-[#F1EDFB] px-4 py-3 text-sm text-[#4F3A91]">
// //                   <Coffee className="h-4 w-4 shrink-0" />
// //                   <span className="font-semibold">Break</span>
// //                   <span className="text-[#4F3A91]/80">02:00 PM to 03:00 PM, no OP slots</span>
// //                 </div>
// //               )}

// //               {(shiftFilter === "All" || shiftFilter === "Evening") && eveningShiftSlots.length > 0 && (
// //                 <ShiftSection
// //                   icon={<Moon className="h-4 w-4" />}
// //                   iconTone="bg-[#E4E9F7] text-[#3A4BA3]"
// //                   title="Evening"
// //                   range="03:00 PM to 09:00 PM"
// //                   count={eveningShiftSlots.length}
// //                 >
// //                   {eveningShiftSlots.map((slot) => (
// //                     <SlotCard
// //                       key={slot._id || slot.slotId}
// //                       slot={slot}
// //                       showDate={!selectedDate}
// //                       getDoctorName={getDoctorDisplayName}
// //                       getDoctorSpecialization={getDoctorSpecialization}
// //                       onToggleStatus={() => handleToggleStatus(slot)}
// //                       onDelete={() => handleDeleteSlot(slot.slotId, slot._id)}
// //                       onViewBooking={() => fetchBookingDetails(slot)}
// //                     />
// //                   ))}
// //                 </ShiftSection>
// //               )}
// //             </div>
// //           )}
// //         </section>

// //         {/* ============ ADD SLOTS MODAL ============ */}
// //         {showAddModal && (
// //           <ModalShell
// //             title="Add slots"
// //             subtitle="Create slots for a date range, or repeat them on chosen weekdays."
// //             icon={<Plus className="h-5 w-5" />}
// //             onClose={() => setShowAddModal(false)}
// //             footer={
// //               <>
// //                 <button
// //                   type="button"
// //                   onClick={() => setShowAddModal(false)}
// //                   className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
// //                 >
// //                   Cancel
// //                 </button>
// //                 <button
// //                   type="button"
// //                   onClick={handleAddCustomSlot}
// //                   disabled={
// //                     generatingSlots ||
// //                     !newSlotDoctor ||
// //                     (!newSlotStartDate && newSlotDays.length === 0) ||
// //                     !newSlotStartTime ||
// //                     !newSlotEndTime
// //                   }
// //                   className="inline-flex items-center gap-2 rounded-lg bg-[#0F8B8D] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0C7274] disabled:cursor-not-allowed disabled:opacity-50"
// //                 >
// //                   {generatingSlots ? (
// //                     <FiRefreshCw className="h-4 w-4 animate-spin" />
// //                   ) : (
// //                     <Plus className="h-4 w-4" />
// //                   )}
// //                   {generatingSlots ? "Adding slots" : "Add slots"}
// //                 </button>
// //               </>
// //             }
// //           >
// //             <div className="space-y-5">
// //               <Field label="Doctor" required>
// //                 <div className="relative">
// //                   <Stethoscope className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
// //                   <select
// //                     value={newSlotDoctor}
// //                     onChange={(e) => setNewSlotDoctor(e.target.value)}
// //                     className={`${INPUT_CLS} appearance-none pl-9 pr-8`}
// //                   >
// //                     <option value="">Select a doctor</option>
// //                     {doctorsLoading ? (
// //                       <option value="" disabled>
// //                         Loading doctors
// //                       </option>
// //                     ) : doctors.length === 0 ? (
// //                       <option value="" disabled>
// //                         No doctors available
// //                       </option>
// //                     ) : (
// //                       doctors.map((doc) => (
// //                         <option key={doc._id} value={doc._id}>
// //                           {doc.name} ({doc.specialization})
// //                         </option>
// //                       ))
// //                     )}
// //                   </select>
// //                   <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-slate-400" />
// //                 </div>
// //               </Field>

// //               <div className="rounded-xl border border-slate-200 p-4">
// //                 <div className="mb-3 text-sm font-semibold">When</div>
// //                 <div className="grid grid-cols-2 gap-3">
// //                   <Field label="From date">
// //                     <input
// //                       type="date"
// //                       value={newSlotStartDate}
// //                       onChange={(e) => {
// //                         setNewSlotStartDate(e.target.value);
// //                         if (newSlotEndDate && e.target.value > newSlotEndDate) {
// //                           setNewSlotEndDate(e.target.value);
// //                         }
// //                       }}
// //                       className={INPUT_CLS}
// //                     />
// //                   </Field>
// //                   <Field label="To date">
// //                     <input
// //                       type="date"
// //                       value={newSlotEndDate}
// //                       min={newSlotStartDate || undefined}
// //                       onChange={(e) => setNewSlotEndDate(e.target.value)}
// //                       disabled={!newSlotStartDate}
// //                       className={`${INPUT_CLS} disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400`}
// //                     />
// //                   </Field>
// //                 </div>

// //                 {newSlotStartDate && (
// //                   <div className="mt-3 inline-flex flex-wrap items-center gap-2 rounded-lg bg-[#EEF8F8] px-3 py-1.5 text-xs font-semibold text-[#0B5E60]">
// //                     {newSlotEndDate ? (
// //                       <span>
// //                         {formatDateToDDMMYYYY(newSlotStartDate)} to {formatDateToDDMMYYYY(newSlotEndDate)},{" "}
// //                         {previewDatesCount} days
// //                       </span>
// //                     ) : (
// //                       <span>
// //                         {getDayNameFromDate(newSlotStartDate)}, {formatDateToDDMMYYYY(newSlotStartDate)}
// //                       </span>
// //                     )}
// //                     <button
// //                       type="button"
// //                       onClick={() => {
// //                         setNewSlotStartDate("");
// //                         setNewSlotEndDate("");
// //                       }}
// //                       aria-label="Clear dates"
// //                       className="text-[#0B5E60]/70 hover:text-[#0B5E60]"
// //                     >
// //                       <X className="h-3.5 w-3.5" />
// //                     </button>
// //                   </div>
// //                 )}

// //                 <div className="mt-4">
// //                   <div className="mb-1.5 text-xs font-semibold text-slate-600">
// //                     Or repeat on weekdays
// //                   </div>
// //                   <div
// //                     className={`flex flex-wrap gap-1.5 ${
// //                       newSlotStartDate ? "pointer-events-none opacity-40" : ""
// //                     }`}
// //                   >
// //                     {DAYS_OF_WEEK.filter((d) => d !== "All").map((day) => {
// //                       const isSelected = newSlotDays.includes(day);
// //                       return (
// //                         <button
// //                           key={day}
// //                           type="button"
// //                           aria-pressed={isSelected}
// //                           onClick={() => toggleDaySelection(day)}
// //                           className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
// //                             isSelected
// //                               ? "border-[#0F8B8D] bg-[#0F8B8D] text-white"
// //                               : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
// //                           }`}
// //                         >
// //                           {day.substring(0, 3)}
// //                         </button>
// //                       );
// //                     })}
// //                   </div>
// //                   {newSlotStartDate && (
// //                     <p className="mt-1.5 text-xs text-slate-500">
// //                       Weekdays are off while a date range is set.
// //                     </p>
// //                   )}
// //                 </div>
// //               </div>

// //               <div className="grid grid-cols-2 gap-3">
// //                 <Field label="Start time" required>
// //                   <input
// //                     type="time"
// //                     value={newSlotStartTime}
// //                     onChange={(e) => setNewSlotStartTime(e.target.value)}
// //                     className={INPUT_CLS}
// //                   />
// //                 </Field>
// //                 <Field label="End time" required>
// //                   <input
// //                     type="time"
// //                     value={newSlotEndTime}
// //                     onChange={(e) => setNewSlotEndTime(e.target.value)}
// //                     className={INPUT_CLS}
// //                   />
// //                 </Field>
// //               </div>

// //               <Field label="Slot length (minutes)">
// //                 <div className="flex items-center gap-2">
// //                   <input
// //                     type="number"
// //                     min="5"
// //                     max="120"
// //                     step="5"
// //                     value={newSlotDuration}
// //                     onChange={(e) => setNewSlotDuration(Math.max(5, parseInt(e.target.value) || 20))}
// //                     className={`${INPUT_CLS} w-24`}
// //                   />
// //                   <div className="ml-auto flex gap-1">
// //                     {[15, 20, 25, 30].map((dur) => (
// //                       <button
// //                         key={dur}
// //                         type="button"
// //                         onClick={() => setNewSlotDuration(dur)}
// //                         className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
// //                           newSlotDuration === dur
// //                             ? "border-[#12263A] bg-[#12263A] text-white"
// //                             : "border-slate-200 text-slate-600 hover:bg-slate-50"
// //                         }`}
// //                       >
// //                         {dur}
// //                       </button>
// //                     ))}
// //                   </div>
// //                 </div>
// //               </Field>

// //               <Field label="Gap between slots (minutes)">
// //                 <div className="flex items-center gap-2">
// //                   <input
// //                     type="number"
// //                     min="0"
// //                     max="30"
// //                     value={newSlotGap}
// //                     onChange={(e) => setNewSlotGap(Math.max(0, parseInt(e.target.value) || 0))}
// //                     className={`${INPUT_CLS} w-24`}
// //                   />
// //                   <div className="ml-auto flex gap-1">
// //                     {[0, 5, 10, 15].map((gap) => (
// //                       <button
// //                         key={gap}
// //                         type="button"
// //                         onClick={() => setNewSlotGap(gap)}
// //                         className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
// //                           newSlotGap === gap
// //                             ? "border-[#12263A] bg-[#12263A] text-white"
// //                             : "border-slate-200 text-slate-600 hover:bg-slate-50"
// //                         }`}
// //                       >
// //                         {gap}
// //                       </button>
// //                     ))}
// //                   </div>
// //                 </div>
// //               </Field>

// //               <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
// //                 <Field label="Consultation fee (₹)">
// //                   <input
// //                     type="number"
// //                     min="0"
// //                     step="50"
// //                     value={newSlotConsultationFee}
// //                     onChange={(e) =>
// //                       setNewSlotConsultationFee(Math.max(0, parseInt(e.target.value) || 0))
// //                     }
// //                     className={INPUT_CLS}
// //                   />
// //                 </Field>
// //                 <Field label="Shift" required>
// //                   <div className="relative">
// //                     <select
// //                       value={newSlotShift}
// //                       onChange={(e) => setNewSlotShift(e.target.value)}
// //                       className={`${INPUT_CLS} appearance-none pr-8`}
// //                     >
// //                       <option value="Morning Shift">Morning Shift</option>
// //                       <option value="Evening Shift">Evening Shift</option>
// //                     </select>
// //                     <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-slate-400" />
// //                   </div>
// //                 </Field>
// //               </div>

// //               {newSlotDoctor &&
// //                 (newSlotStartDate || newSlotDays.length > 0) &&
// //                 newSlotStartTime &&
// //                 newSlotEndTime && (
// //                   <div className="rounded-xl bg-[#12263A] p-4 text-sm text-white">
// //                     <div className="font-semibold">
// //                       {doctors.find((d) => d._id === newSlotDoctor)?.name}
// //                     </div>
// //                     <div className="mt-1 text-white/70">
// //                       {newSlotStartDate
// //                         ? newSlotEndDate
// //                           ? `${formatDateToDDMMYYYY(newSlotStartDate)} to ${formatDateToDDMMYYYY(
// //                               newSlotEndDate
// //                             )} (${previewDatesCount} days)`
// //                           : `${formatDateToDDMMYYYY(newSlotStartDate)} (${getDayNameFromDate(
// //                               newSlotStartDate
// //                             )})`
// //                         : `Every ${newSlotDays.join(", ")}`}
// //                     </div>
// //                     <div className="text-white/70">
// //                       {newSlotStartTime} to {newSlotEndTime}, {newSlotDuration} min slots,{" "}
// //                       {newSlotGap} min gap, {newSlotShift}
// //                     </div>
// //                     <div className="mt-2 font-semibold text-[#6FD6D8]">
// //                       {slotsPerDay} slots per {newSlotStartDate ? "date" : "day"}
// //                       {previewDatesCount > 1 && `, about ${slotsPerDay * previewDatesCount} in total`}
// //                       , ₹{newSlotConsultationFee} each
// //                     </div>
// //                   </div>
// //                 )}
// //             </div>
// //           </ModalShell>
// //         )}

// //         {/* ============ BOOK SLOT MODAL ============ */}
// //         {showBookModal && selectedSlotForBook && (
// //           <ModalShell
// //             title="Book this slot"
// //             subtitle="Add the patient's details to confirm the appointment."
// //             icon={<Users className="h-5 w-5" />}
// //             size="sm"
// //             onClose={() => setShowBookModal(false)}
// //             footer={
// //               <>
// //                 <button
// //                   type="button"
// //                   onClick={() => setShowBookModal(false)}
// //                   className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
// //                 >
// //                   Cancel
// //                 </button>
// //                 <button
// //                   type="button"
// //                   onClick={handleConfirmBooking}
// //                   className="rounded-lg bg-[#0F8B8D] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0C7274]"
// //                 >
// //                   Confirm booking
// //                 </button>
// //               </>
// //             }
// //           >
// //             <div className="mb-5 rounded-xl bg-[#12263A] p-4 text-white">
// //               <div className="disp text-2xl font-bold">
// //                 {selectedSlotForBook.startTime}
// //                 <span className="ml-2 text-base font-medium text-white/60">
// //                   to {selectedSlotForBook.endTime}
// //                 </span>
// //               </div>
// //               <div className="mt-1 text-sm text-white/70">
// //                 {selectedSlotForBook.dayOfWeek}
// //                 {selectedSlotForBook.date && `, ${formatDateToDDMMYYYY(selectedSlotForBook.date)}`}, {selectedSlotForBook.duration} min
// //               </div>
// //               {getDoctorDisplayName(selectedSlotForBook) && (
// //                 <div className="mt-2 text-sm font-semibold text-[#6FD6D8]">
// //                   {getDoctorDisplayName(selectedSlotForBook)}
// //                   {getDoctorSpecialization(selectedSlotForBook) &&
// //                     `, ${getDoctorSpecialization(selectedSlotForBook)}`}
// //                 </div>
// //               )}
// //             </div>

// //             <div className="space-y-4">
// //               <Field label="Patient name" required>
// //                 <input
// //                   type="text"
// //                   placeholder="Full name"
// //                   value={patientNameInput}
// //                   onChange={(e) => setPatientNameInput(e.target.value)}
// //                   className={INPUT_CLS}
// //                 />
// //               </Field>
// //               <Field label="Phone number">
// //                 <input
// //                   type="text"
// //                   placeholder="+91 98765 43210"
// //                   value={patientPhoneInput}
// //                   onChange={(e) => setPatientPhoneInput(e.target.value)}
// //                   className={INPUT_CLS}
// //                 />
// //               </Field>
// //             </div>
// //           </ModalShell>
// //         )}

// //         {/* ============ BOOKING DETAILS MODAL ============ */}
// //         {showBookingDetailsModal && selectedBookingDetails && (
// //           <ModalShell
// //             title="Booking details"
// //             subtitle="Patient and appointment information."
// //             icon={<User className="h-5 w-5" />}
// //             size="sm"
// //             onClose={() => {
// //               setShowBookingDetailsModal(false);
// //               setSelectedBookingDetails(null);
// //             }}
// //             footer={
// //               <button
// //                 type="button"
// //                 onClick={() => {
// //                   setShowBookingDetailsModal(false);
// //                   setSelectedBookingDetails(null);
// //                 }}
// //                 className="rounded-lg bg-[#12263A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1B3550]"
// //               >
// //                 Close
// //               </button>
// //             }
// //           >
// //             {bookingDetailsLoading ? (
// //               <div className="py-10 text-center text-sm text-slate-500">
// //                 <RefreshCw className="mx-auto mb-2 h-5 w-5 animate-spin text-[#0F8B8D]" />
// //                 Loading booking details
// //               </div>
// //             ) : (
// //               <div className="space-y-5">
// //                 <div className="rounded-xl bg-[#12263A] p-4 text-white">
// //                   <div className="disp text-2xl font-bold">
// //                     {selectedBookingDetails.startTime && selectedBookingDetails.startTime !== "N/A"
// //                       ? selectedBookingDetails.startTime
// //                       : "N/A"}
// //                     {selectedBookingDetails.endTime && selectedBookingDetails.endTime !== "N/A" && (
// //                       <span className="ml-2 text-base font-medium text-white/60">
// //                         to {selectedBookingDetails.endTime}
// //                       </span>
// //                     )}
// //                   </div>
// //                   <div className="mt-1 text-sm text-white/70">
// //                     {selectedBookingDetails.dayOfWeek || "N/A"}
// //                     {selectedBookingDetails.appointmentDate &&
// //                       selectedBookingDetails.appointmentDate !== "N/A" &&
// //                       `, ${formatDateToDDMMYYYY(selectedBookingDetails.appointmentDate)}`}
// //                   </div>
// //                   <div className="mt-2 text-sm font-semibold text-[#6FD6D8]">
// //                     {selectedBookingDetails.doctorName || "N/A"}
// //                     {selectedBookingDetails.doctorSpecialization &&
// //                       `, ${selectedBookingDetails.doctorSpecialization}`}
// //                   </div>
// //                 </div>

// //                 <dl className="grid grid-cols-2 gap-x-4 gap-y-4 text-sm">
// //                   <div>
// //                     <dt className="text-xs text-slate-500">Patient</dt>
// //                     <dd className="font-semibold">{selectedBookingDetails.patientName || "N/A"}</dd>
// //                   </div>
// //                   <div>
// //                     <dt className="text-xs text-slate-500">Phone</dt>
// //                     <dd className="font-semibold">{selectedBookingDetails.patientPhone || "N/A"}</dd>
// //                   </div>
// //                   <div>
// //                     <dt className="text-xs text-slate-500">Age</dt>
// //                     <dd className="font-semibold">{selectedBookingDetails.patientAge || "N/A"} yrs</dd>
// //                   </div>
// //                   <div>
// //                     <dt className="text-xs text-slate-500">Gender</dt>
// //                     <dd className="font-semibold capitalize">
// //                       {selectedBookingDetails.patientGender || "N/A"}
// //                     </dd>
// //                   </div>
// //                   <div className="col-span-2">
// //                     <dt className="text-xs text-slate-500">Reason for visit</dt>
// //                     <dd className="font-semibold">
// //                       {selectedBookingDetails.purpose || "General Consultation"}
// //                     </dd>
// //                   </div>
// //                   {selectedBookingDetails.patientAddress &&
// //                     selectedBookingDetails.patientAddress !== "N/A" && (
// //                       <div className="col-span-2">
// //                         <dt className="text-xs text-slate-500">Address</dt>
// //                         <dd className="font-semibold">{selectedBookingDetails.patientAddress}</dd>
// //                       </div>
// //                     )}
// //                 </dl>

// //                 <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4">
// //                   <div>
// //                     <div className="text-xs text-slate-500">Fee</div>
// //                     <div className="disp text-xl font-bold">
// //                       ₹{selectedBookingDetails.consultationFee || 300}
// //                     </div>
// //                   </div>
// //                   <div>
// //                     <div className="mb-1 text-xs text-slate-500">Payment</div>
// //                     <span
// //                       className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
// //                         selectedBookingDetails.paymentStatus === "Paid"
// //                           ? "bg-[#DDF3EA] text-[#1B6B4B]"
// //                           : "bg-[#FFF1D0] text-[#8A5A00]"
// //                       }`}
// //                     >
// //                       {selectedBookingDetails.paymentStatus || "Pending"}
// //                     </span>
// //                   </div>
// //                   <div>
// //                     <div className="mb-1 text-xs text-slate-500">Status</div>
// //                     <span
// //                       className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
// //                         selectedBookingDetails.status === "completed"
// //                           ? "bg-[#DDF3EA] text-[#1B6B4B]"
// //                           : selectedBookingDetails.status === "cancelled"
// //                           ? "bg-[#FBE0E0] text-[#9B2C2C]"
// //                           : "bg-[#E3EDFB] text-[#1F4E8C]"
// //                       }`}
// //                     >
// //                       {selectedBookingDetails.status || "booked"}
// //                     </span>
// //                   </div>
// //                 </div>
// //               </div>
// //             )}
// //           </ModalShell>
// //         )}
// //       </main>
// //     </div>
// //   );
// // };

// // /* ===================== SHARED UI PIECES ===================== */

// // const INPUT_CLS =
// //   "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#12263A] placeholder:text-slate-400 focus:border-[#0F8B8D]";

// // const Field = ({ label, required, children }) => (
// //   <label className="block">
// //     <span className="mb-1.5 block text-xs font-semibold text-slate-600">
// //       {label}
// //       {required && <span className="ml-0.5 text-[#C23B3B]">*</span>}
// //     </span>
// //     {children}
// //   </label>
// // );

// // const ModalShell = ({ title, subtitle, icon, onClose, footer, children, size = "lg" }) => (
// //   <div
// //     className="slots-ui fixed inset-0 z-[60] flex items-center justify-center bg-[#0B1A2A]/60 p-4 backdrop-blur-[2px]"
// //     onMouseDown={(e) => {
// //       if (e.target === e.currentTarget) onClose();
// //     }}
// //     role="dialog"
// //     aria-modal="true"
// //     aria-label={title}
// //   >
// //     <div
// //       className={`slots-modal flex max-h-[92vh] w-full flex-col overflow-hidden rounded-2xl bg-white text-[#12263A] shadow-2xl ${
// //         size === "sm" ? "max-w-md" : "max-w-xl"
// //       }`}
// //     >
// //       <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
// //         <div className="flex items-start gap-3">
// //           <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E3F3F3] text-[#0F8B8D]">
// //             {icon}
// //           </div>
// //           <div>
// //             <h3 className="disp text-lg font-bold leading-tight">{title}</h3>
// //             {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
// //           </div>
// //         </div>
// //         <button
// //           type="button"
// //           onClick={onClose}
// //           aria-label="Close"
// //           className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
// //         >
// //           <X className="h-5 w-5" />
// //         </button>
// //       </div>
// //       <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
// //       <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3">
// //         {footer}
// //       </div>
// //     </div>
// //   </div>
// // );

// // const ShiftSection = ({ icon, iconTone, title, range, count, children }) => (
// //   <div>
// //     <div className="mb-3 flex items-center gap-3">
// //       <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${iconTone}`}>{icon}</div>
// //       <h3 className="disp text-lg font-bold">{title}</h3>
// //       <span className="hidden text-sm text-slate-500 sm:inline">{range}</span>
// //       <div className="h-px flex-1 bg-slate-200" />
// //       <span className="text-sm font-semibold text-slate-500">{count} slots</span>
// //     </div>
// //     <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8">
// //       {children}
// //     </div>
// //   </div>
// // );

// // /* ===================== SLOT CARD ===================== */

// // const SlotCard = ({
// //   slot,
// //   showDate,
// //   getDoctorName,
// //   getDoctorSpecialization,
// //   onToggleStatus,
// //   onDelete,
// //   onViewBooking
// // }) => {
// //   const isAvailable = slot.status === "available";
// //   const isBooked = slot.status === "booked";
// //   const isBlocked = slot.status === "blocked";
// //   const isBreak = slot.type === "break";

// //   const doctorName = getDoctorName(slot);
// //   const doctorSpecialization = getDoctorSpecialization(slot);

// //   // 12-hour time ko "09:00" + "AM" me todo, taaki bada time + chhota AM/PM dikhe
// //   const [timeMain, timeSuffix] = String(slot.startTime || "").split(" ");

// //   const tone = isBooked
// //     ? {
// //         border: "border-[#EBCB85]",
// //         bg: "bg-gradient-to-br from-[#FFF8E6] to-white",
// //         time: "text-[#7A4F00]",
// //         dot: "bg-[#D98E04]",
// //         label: "Booked",
// //         labelCls: "text-[#8A5A00]"
// //       }
// //     : isBlocked
// //     ? {
// //         border: "border-slate-200",
// //         bg: "bg-slate-50",
// //         time: "text-slate-400",
// //         dot: "bg-[#9AA5B1]",
// //         label: "Blocked",
// //         labelCls: "text-slate-500"
// //       }
// //     : isBreak
// //     ? {
// //         border: "border-[#D9CFF3]",
// //         bg: "bg-[#F6F3FD]",
// //         time: "text-[#4F3A91]",
// //         dot: "bg-[#7A5AC8]",
// //         label: "Break",
// //         labelCls: "text-[#4F3A91]"
// //       }
// //     : {
// //         border: "border-[#CDE9E9]",
// //         bg: "bg-gradient-to-br from-[#F0FAFA] to-white",
// //         time: "text-[#0B5E60]",
// //         dot: "bg-[#0F8B8D]",
// //         label: "Open",
// //         labelCls: "text-[#0B6B6D]"
// //       };

// //   return (
// //     <div
// //       onClick={() => {
// //         if (isBooked) onViewBooking();
// //       }}
// //       style={
// //         isBlocked
// //           ? {
// //               backgroundImage:
// //                 "repeating-linear-gradient(135deg, transparent 0 7px, rgba(154,165,177,.13) 7px 8px)"
// //             }
// //           : undefined
// //       }
// //       className={`group relative overflow-hidden rounded-2xl border ${tone.border} ${tone.bg} px-3 pb-2.5 pt-2.5 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md ${
// //         isBooked ? "cursor-pointer" : ""
// //       }`}
// //     >
// //       {/* status + fee */}
// //       <div className="flex items-center justify-between gap-1">
// //         <span className={`inline-flex items-center gap-1 text-[10px] font-bold ${tone.labelCls}`}>
// //           <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} />
// //           {tone.label}
// //         </span>
// //         {!isBreak && (
// //           <span className="inline-flex items-center rounded-md bg-white/80 px-1.5 py-px text-[10px] font-bold text-[#12263A] ring-1 ring-slate-200/70">
// //             <IndianRupee className="h-2.5 w-2.5" />
// //             {slot.consultationFee !== undefined ? slot.consultationFee : 300}
// //           </span>
// //         )}
// //       </div>

// //       {/* time */}
// //       <div className="mt-1.5 flex items-baseline gap-1">
// //         <span className={`disp text-[22px] font-bold leading-none ${tone.time}`}>{timeMain}</span>
// //         <span className={`text-[10px] font-bold ${tone.time} opacity-70`}>{timeSuffix}</span>
// //       </div>
// //       <div className="mt-0.5 text-[10px] tabular-nums text-slate-500">
// //         to {slot.endTime}
// //         {slot.duration ? ` · ${slot.duration}m` : ""}
// //         {showDate && slot.date ? ` · ${formatDateToDDMMYYYY(slot.date)}` : ""}
// //       </div>

// //       {/* doctor / patient */}
// //       {isBooked && slot.patientName ? (
// //         <div className="mt-1.5 flex items-center gap-1 truncate rounded-md bg-white/80 px-1.5 py-1 text-[10px] font-semibold text-[#6E4700] ring-1 ring-[#EBCB85]/60">
// //           <User className="h-3 w-3 shrink-0" />
// //           <span className="truncate">{slot.patientName}</span>
// //         </div>
// //       ) : (
// //         doctorName && (
// //           <div className="mt-1.5 truncate text-[10px] text-slate-500" title={`${doctorName}${doctorSpecialization ? `, ${doctorSpecialization}` : ""}`}>
// //             <span className="font-semibold text-slate-600">{doctorName}</span>
// //           </div>
// //         )
// //       )}

// //       {/* actions */}
// //       {!isBreak && (
// //         <div className="mt-2 flex items-center gap-1">
// //           {isBooked && (
// //             <button
// //               type="button"
// //               onClick={(e) => {
// //                 e.stopPropagation();
// //                 onViewBooking();
// //               }}
// //               className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#12263A] py-1 text-[10px] font-semibold text-white hover:bg-[#1B3550]"
// //             >
// //               <Eye className="h-3 w-3" />
// //               View
// //             </button>
// //           )}
// //           {isBlocked && (
// //             <button
// //               type="button"
// //               onClick={(e) => {
// //                 e.stopPropagation();
// //                 onToggleStatus();
// //               }}
// //               className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white py-1 text-[10px] font-semibold text-slate-700 hover:bg-slate-50"
// //             >
// //               <Unlock className="h-3 w-3" />
// //               Unblock
// //             </button>
// //           )}
// //           {isAvailable && (
// //             <button
// //               type="button"
// //               title="Block this slot"
// //               aria-label="Block this slot"
// //               onClick={(e) => {
// //                 e.stopPropagation();
// //                 onToggleStatus();
// //               }}
// //               className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-white py-1 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 hover:text-slate-800"
// //             >
// //               <Lock className="h-3 w-3" />
// //               Block
// //             </button>
// //           )}
// //           <button
// //             type="button"
// //             title="Delete slot"
// //             aria-label="Delete slot"
// //             onClick={(e) => {
// //               e.stopPropagation();
// //               onDelete();
// //             }}
// //             className="rounded-lg bg-white p-1 text-slate-400 ring-1 ring-slate-200 hover:bg-[#FDF2F2] hover:text-[#C23B3B] hover:ring-[#F0C4C4]"
// //           >
// //             <Trash2 className="h-3 w-3" />
// //           </button>
// //         </div>
// //       )}
// //     </div>
// //   );
// // };

// // export default AppointmentSlots;





// import React, { useState, useEffect, useMemo, useRef } from "react";
// import api from "../utils/api";   // ✅ axios instance with ?clientId auto-added
// import {
//   Clock,
//   Calendar,
//   Plus,
//   Trash2,
//   CheckCircle2,
//   XCircle,
//   Coffee,
//   Sparkles,
//   RefreshCw,
//   Search,
//   Filter,
//   Users,
//   Sun,
//   Moon,
//   User,
//   Stethoscope,
//   ChevronDown,
//   Eye,
//   Phone,
//   MapPin,
//   FileText,
//   CreditCard,
//   Activity,
//   PieChart,
//   Check,
//   CalendarDays,
//   ChevronLeft,
//   ChevronRight,
//   X,
//   Lock,
//   Unlock,
//   IndianRupee,
//   Repeat,
//   RotateCcw
// } from "lucide-react";
// import {
//   FaUserMd,
//   FaCalendarCheck,
//   FaClock,
//   FaTimes,
//   FaRupeeSign,
//   FaCheckCircle,
//   FaRegCalendarAlt,
//   FaPlus,
//   FaTrashAlt,
//   FaEye,
//   FaUserInjured,
//   FaSort,
//   FaSortAmountDown,
//   FaSortAmountUp
// } from "react-icons/fa";
// import {
//   FiUsers,
//   FiUserCheck,
//   FiClock,
//   FiFilter,
//   FiTrash2,
//   FiPlus,
//   FiRefreshCw,
//   FiCheckCircle,
//   FiXCircle,
//   FiCalendar,
//   FiSun,
//   FiMoon,
//   FiCoffee,
//   FiAlertCircle,
//   FiChevronDown,
//   FiChevronUp,
//   FiDownload,
//   FiEdit2
// } from "react-icons/fi";
// import "./EmployeeDashboard.css";
// import "./EmployeeLeaves.css";

// // Time Helper Utilities
// const timeToMinutes = (timeStr) => {
//   if (!timeStr) return 0;
//   const parts = timeStr.trim().split(":");
//   const h = parseInt(parts[0], 10) || 0;
//   const m = parseInt(parts[1], 10) || 0;
//   return h * 60 + m;
// };

// const minutesTo12Hour = (mins) => {
//   let h = Math.floor(mins / 60);
//   const m = mins % 60;
//   const ampm = h >= 12 ? "PM" : "AM";
//   h = h % 12;
//   h = h ? h : 12;
//   const strH = String(h).padStart(2, "0");
//   const strM = String(m).padStart(2, "0");
//   return `${strH}:${strM} ${ampm}`;
// };

// const minutesTo24Hour = (mins) => {
//   const h = Math.floor(mins / 60);
//   const m = mins % 60;
//   return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
// };

// const DAYS_OF_WEEK = [
//   "All",
//   "Monday",
//   "Tuesday",
//   "Wednesday",
//   "Thursday",
//   "Friday",
//   "Saturday",
//   "Sunday"
// ];

// const formatDateToDDMMYYYY = (dateString) => {
//   if (!dateString) return "N/A";
//   try {
//     const date = new Date(dateString);
//     if (isNaN(date.getTime())) return "N/A";
//     const day = String(date.getDate()).padStart(2, "0");
//     const month = String(date.getMonth() + 1).padStart(2, "0");
//     const year = date.getFullYear();
//     return `${day}/${month}/${year}`;
//   } catch (error) {
//     return "N/A";
//   }
// };

// const getDayNameFromDate = (dateStr) => {
//   if (!dateStr) return "";
//   const d = new Date(dateStr + "T00:00:00");
//   if (isNaN(d.getTime())) return "";
//   return d.toLocaleDateString("en-US", { weekday: "long" });
// };

// const getTodayStr = () => {
//   const n = new Date();
//   return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(
//     n.getDate()
//   ).padStart(2, "0")}`;
// };

// const enumerateDateRange = (startStr, endStr) => {
//   if (!startStr || !endStr) return [];
//   const start = new Date(startStr + "T00:00:00");
//   const end = new Date(endStr + "T00:00:00");
//   if (isNaN(start.getTime()) || isNaN(end.getTime())) return [];
//   if (end < start) return [];
//   const out = [];
//   for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
//     const yyyy = d.getFullYear();
//     const mm = String(d.getMonth() + 1).padStart(2, "0");
//     const dd = String(d.getDate()).padStart(2, "0");
//     out.push(`${yyyy}-${mm}-${dd}`);
//   }
//   return out;
// };

// const AppointmentSlots = () => {
//   const todayStr = getTodayStr();

//   const userRole = localStorage.getItem("userRole");
//   const doctorLoginData = (() => {
//     try {
//       return JSON.parse(localStorage.getItem("employeeData") || localStorage.getItem("userData") || "{}") || {};
//     } catch (e) { return {}; }
//   })();
//   const isDoctorUser =
//     userRole === "employee" &&
//     String(doctorLoginData.role || "").toLowerCase().includes("doctor");
//   const loggedInDoctorName = doctorLoginData.name || localStorage.getItem("employeeName") || "";
//   const normalizeDoctorName = (n) =>
//     String(n || "")
//       .toLowerCase()
//       .replace(/\bdr\b\.?/g, " ")
//       .replace(/[^a-z\s]/g, " ")
//       .split(/\s+/)
//       .filter(Boolean)
//       .map((w) => w.replace(/h/g, "").replace(/y/g, "i").replace(/(.)\1+/g, "$1"))
//       .sort()
//       .join(" ");
//   const isOwnDoctorSlot = (slot) => {
//     const slotDoctorName =
//       (slot.doctorId && typeof slot.doctorId === "object" && slot.doctorId.name) ||
//       slot.doctorName ||
//       "";
//     const a = normalizeDoctorName(slotDoctorName);
//     return a !== "" && a === normalizeDoctorName(loggedInDoctorName);
//   };
//   const keepOwnSlots = (list) => (isDoctorUser ? list.filter(isOwnDoctorSlot) : list);

//   const slotsReqId = useRef(0);
//   const deletingSlotIdsRef = useRef(new Set());
//   const [slots, setSlots] = useState([]);
//   const [selectedDoctorId, setSelectedDoctorId] = useState(null);
//   const [loading, setLoading] = useState(false);

//   const [shiftFilter, setShiftFilter] = useState("All");
//   const [statusFilter, setStatusFilter] = useState("All");
//   const [searchQuery, setSearchQuery] = useState("");
//   const [selectedDay, setSelectedDay] = useState(getDayNameFromDate(todayStr) || "Monday");
//   const [selectedDate, setSelectedDate] = useState(todayStr);

//   const [showShiftDropdown, setShowShiftDropdown] = useState(false);
//   const [showStatusDropdown, setShowStatusDropdown] = useState(false);
//   const shiftFilterRef = useRef(null);
//   const statusFilterRef = useRef(null);

//   const [showAddModal, setShowAddModal] = useState(false);
//   const [showBookModal, setShowBookModal] = useState(false);
//   const [selectedSlotForBook, setSelectedSlotForBook] = useState(null);
//   const [patientNameInput, setPatientNameInput] = useState("");
//   const [patientPhoneInput, setPatientPhoneInput] = useState("");

//   const [showBookingDetailsModal, setShowBookingDetailsModal] = useState(false);
//   const [selectedBookingDetails, setSelectedBookingDetails] = useState(null);
//   const [bookingDetailsLoading, setBookingDetailsLoading] = useState(false);

//   const [doctors, setDoctors] = useState([]);
//   const [doctorsLoading, setDoctorsLoading] = useState(false);

//   const [newSlotDoctor, setNewSlotDoctor] = useState("");
//   const [newSlotDays, setNewSlotDays] = useState([]);
//   const [newSlotStartDate, setNewSlotStartDate] = useState("");
//   const [newSlotEndDate, setNewSlotEndDate] = useState("");
//   const [newSlotStartTime, setNewSlotStartTime] = useState("09:00");
//   const [newSlotEndTime, setNewSlotEndTime] = useState("09:20");
//   const [newSlotGap, setNewSlotGap] = useState(5);
//   const [newSlotShift, setNewSlotShift] = useState("Morning Shift");
//   const [newSlotConsultationFee, setNewSlotConsultationFee] = useState(300);
//   const [newSlotDuration, setNewSlotDuration] = useState(20);
//   const [generatingSlots, setGeneratingSlots] = useState(false);

//   const [toast, setToast] = useState(null);

//   const showToast = (message, type = "success") => {
//     setToast({ message, type });
//     setTimeout(() => setToast(null), 4000);
//   };

//   useEffect(() => {
//     const handleClickOutside = (e) => {
//       if (shiftFilterRef.current && !shiftFilterRef.current.contains(e.target)) {
//         setShowShiftDropdown(false);
//       }
//       if (statusFilterRef.current && !statusFilterRef.current.contains(e.target)) {
//         setShowStatusDropdown(false);
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   useEffect(() => {
//     fetchDoctors();
//   }, []);

//   useEffect(() => {
//     fetchSlots(selectedDate);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [selectedDate]);

//   const getStoredClientId = () => {
//     const direct = localStorage.getItem("clientId");
//     if (direct && direct.trim()) return direct.trim();
//     const custom = localStorage.getItem("clientCustomId");
//     if (custom && custom.trim()) return custom.trim();
//     for (const key of ["userData", "doctorData", "employeeData", "adminData"]) {
//       try {
//         const raw = localStorage.getItem(key);
//         if (raw) {
//           const parsed = JSON.parse(raw);
//           if (parsed?.clientId) return String(parsed.clientId).trim();
//         }
//       } catch {
//         // ignore parse errors
//       }
//     }
//     return "";
//   };

//   const fetchDoctors = async () => {
//     setDoctorsLoading(true);
//     try {
//       const clientId = getStoredClientId();
//       const res = await api.get("/doctors/getalldoctors", {
//         params: clientId ? { clientId } : {},
//       });
//       if (res.data && res.data.success) {
//         const list = res.data.data || [];
//         const filtered = clientId
//           ? list.filter(
//               (doc) =>
//                 !doc.clientId ||
//                 String(doc.clientId).trim().toUpperCase() === clientId.toUpperCase()
//             )
//           : list;
//         setDoctors(filtered);
//       } else {
//         setDoctors([]);
//       }
//     } catch (err) {
//       console.error("Error fetching doctors:", err);
//       setDoctors([]);
//     } finally {
//       setDoctorsLoading(false);
//     }
//   };

//   const fetchSlots = async (dateParam = selectedDate) => {
//     const reqId = ++slotsReqId.current;
//     setLoading(true);
//     try {
//       const params = {};

//       if (!dateParam || dateParam === todayStr) {
//         params.today = "true";
//       } else {
//         params.date = dateParam;
//       }

//       const clientId = getStoredClientId();
//       if (clientId) {
//         params.clientId = clientId;
//       }

//       const slotsRes = await api.get("/appointment-slots", { params });   // ✅ changed
//       if (reqId !== slotsReqId.current) return;
//       if (slotsRes && slotsRes.data && slotsRes.data.success) {
//         const rawSlots = keepOwnSlots(slotsRes.data.slots || []);
//         const slotsData = clientId
//           ? rawSlots.filter(
//               (s) =>
//                 !s.clientId ||
//                 String(s.clientId).trim().toUpperCase() === clientId.toUpperCase()
//             )
//           : rawSlots;
//         setSlots(slotsData);
//       } else {
//         setSlots([]);
//       }
//     } catch (error) {
//       if (reqId !== slotsReqId.current) return;
//       console.error("Error fetching slots:", error);
//       setSlots([]);
//     } finally {
//       if (reqId === slotsReqId.current) setLoading(false);
//     }
//   };

//   const fetchBookingDetails = async (slot) => {
//     if (!slot) return;

//     const buildFromSlot = () => ({
//       patientName: slot.patientName || "N/A",
//       patientPhone: slot.patientPhone || "N/A",
//       patientAge: slot.patientAge || "N/A",
//       patientGender: slot.patientGender || "Male",
//       patientAddress: slot.patientAddress || "N/A",
//       dayOfWeek: slot.dayOfWeek || "N/A",
//       appointmentDate: slot.date || "N/A",
//       startTime: slot.startTime || "N/A",
//       endTime: slot.endTime || "N/A",
//       doctorName:
//         (slot.doctorId && typeof slot.doctorId === "object" && slot.doctorId.name) ||
//         slot.doctorName ||
//         "N/A",
//       doctorSpecialization:
//         (slot.doctorId && typeof slot.doctorId === "object" && slot.doctorId.specialization) ||
//         slot.doctorSpecialization ||
//         "",
//       purpose: slot.purpose || "General Consultation",
//       consultationFee: slot.consultationFee || 300,
//       paymentStatus: slot.paymentStatus || "Pending",
//       status: slot.status || "booked",
//       bookingData: null,
//       slotData: slot,
//     });

//     setSelectedBookingDetails(buildFromSlot());
//     setShowBookingDetailsModal(true);

//     if (!slot._id) {
//       setBookingDetailsLoading(false);
//       return;
//     }

//     setBookingDetailsLoading(true);
//     try {
//       const res = await api.get("/appointment-slots/getallbookings");   // ✅ changed

//       if (res && res.data && res.data.success) {
//         const bookings = res.data.bookings || [];
//         const booking = bookings.find((b) => {
//           if (b.slotId === slot._id || b.slotId === slot.slotId) return true;
//           if (b.slotDetails) {
//             const sd = b.slotDetails;
//             if (sd.startTime === slot.startTime && sd.dayOfWeek === slot.dayOfWeek) return true;
//             if (sd.date === slot.date && sd.startTime === slot.startTime) return true;
//           }
//           return false;
//         });

//         if (booking) {
//           const slotDetails = booking.slotDetails || {};
//           setSelectedBookingDetails({
//             patientName: booking.patientName || slot.patientName || "N/A",
//             patientPhone: booking.patientPhone || slot.patientPhone || "N/A",
//             patientAge: booking.patientAge || slot.patientAge || "N/A",
//             patientGender: booking.patientGender || slot.patientGender || "N/A",
//             patientAddress: booking.patientAddress || slot.patientAddress || "N/A",
//             dayOfWeek: slotDetails.dayOfWeek || booking.dayOfWeek || slot.dayOfWeek || "N/A",
//             appointmentDate: slotDetails.date || booking.date || slot.date || "N/A",
//             startTime: slotDetails.startTime || booking.startTime || slot.startTime || "N/A",
//             endTime: slotDetails.endTime || booking.endTime || slot.endTime || "N/A",
//             doctorName: slotDetails.doctorName || booking.doctorName || slot.doctorName || "N/A",
//             doctorSpecialization:
//               slotDetails.doctorSpecialization ||
//               booking.doctorSpecialization ||
//               slot.doctorSpecialization ||
//               "",
//             purpose: booking.purpose || slot.purpose || "General Consultation",
//             consultationFee: booking.consultationFee || slot.consultationFee || 300,
//             paymentStatus: booking.paymentStatus || slot.paymentStatus || "Pending",
//             status: booking.status || slot.status || "booked",
//             bookingData: booking,
//             slotData: slot,
//           });
//         }
//       }
//     } catch (error) {
//       console.error("Error fetching booking details:", error);
//     } finally {
//       setBookingDetailsLoading(false);
//     }
//   };

//   const handleToggleStatus = async (slot) => {
//     if (slot.type === "break") return;

//     let newStatus = "available";
//     if (slot.status === "available") newStatus = "blocked";
//     else if (slot.status === "blocked") newStatus = "available";
//     else if (slot.status === "booked") {
//       await fetchBookingDetails(slot);
//       return;
//     }

//     setSlots((prev) =>
//       prev.map((s) => (s.slotId === slot.slotId ? { ...s, status: newStatus, patientName: "" } : s))
//     );

//     try {
//       if (slot._id && !slot._id.startsWith("local_")) {
//         await api.put(`/appointment-slots/${slot._id}`, {   // ✅ changed
//           status: newStatus
//         }).catch(() => null);
//       }
//       showToast(`Slot status changed to '${newStatus}'`, "info");
//     } catch (e) {
//       console.error("Error updating slot status:", e);
//       fetchSlots();
//     }
//   };

//   const handleConfirmBooking = async () => {
//     if (!patientNameInput.trim()) {
//       showToast("Please enter patient name", "error");
//       return;
//     }

//     if (!selectedSlotForBook) return;

//     const updated = {
//       status: "booked",
//       patientName: patientNameInput,
//       patientPhone: patientPhoneInput
//     };

//     setSlots((prev) =>
//       prev.map((s) => (s.slotId === selectedSlotForBook.slotId ? { ...s, ...updated } : s))
//     );

//     try {
//       if (selectedSlotForBook._id && !selectedSlotForBook._id.startsWith("local_")) {
//         await api.put(`/appointment-slots/${selectedSlotForBook._id}`, updated)   // ✅ changed
//           .catch(() => null);
//       }
//       showToast(`Booked appointment for ${patientNameInput}!`, "success");
//     } catch (e) {
//       console.error("Error booking slot:", e);
//       fetchSlots();
//     } finally {
//       setShowBookModal(false);
//       setPatientNameInput("");
//       setPatientPhoneInput("");
//       setSelectedSlotForBook(null);
//     }
//   };

//   const handleDeleteSlot = async (slotId, _id) => {
//     if (deletingSlotIdsRef.current.has(slotId)) return;
//     if (!window.confirm("Are you sure you want to delete this appointment slot?")) return;

//     const cleanId = _id ? String(_id).trim() : "";

//     if (!cleanId || cleanId.startsWith("local_")) {
//       setSlots((prev) => prev.filter((s) => s.slotId !== slotId));
//       showToast("Slot removed", "info");
//       return;
//     }

//     deletingSlotIdsRef.current.add(slotId);

//     try {
//       const res = await api.delete(`/appointment-slots/${cleanId}`);   // ✅ changed

//       if (res?.data?.success) {
//         setSlots((prev) => prev.filter((s) => s.slotId !== slotId));
//         showToast("Slot deleted successfully", "success");
//       } else {
//         showToast(res?.data?.message || "Failed to delete slot", "error");
//         fetchSlots();
//       }
//     } catch (e) {
//       const status = e?.response?.status;
//       const data = e?.response?.data;
//       console.error("❌ Delete failed:", data || e.message);

//       if (status === 404) {
//         setSlots((prev) => prev.filter((s) => s.slotId !== slotId));
//         showToast("Slot not found in DB — refreshing list", "info");
//         fetchSlots();
//       } else {
//         showToast(data?.message || e.message || "Delete failed", "error");
//         fetchSlots();
//       }
//     } finally {
//       deletingSlotIdsRef.current.delete(slotId);
//     }
//   };

//   const toggleDaySelection = (day) => {
//     setNewSlotDays((prev) =>
//       prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
//     );
//   };

//   const handleAddCustomSlot = async () => {
//     if (!newSlotDoctor) {
//       showToast("Please select a doctor", "error");
//       return;
//     }

//     let datesToUse = [];
//     let daysToUse = [];

//     if (newSlotStartDate && newSlotEndDate) {
//       const range = enumerateDateRange(newSlotStartDate, newSlotEndDate);
//       if (range.length === 0) {
//         showToast("Invalid date range (end must be ≥ start)", "error");
//         return;
//       }
//       if (range.length > 90) {
//         showToast("Date range too large. Max 90 days allowed.", "error");
//         return;
//       }
//       datesToUse = range;
//     } else if (newSlotStartDate && !newSlotEndDate) {
//       datesToUse = [newSlotStartDate];
//     } else if (!newSlotStartDate && newSlotEndDate) {
//       showToast("Please select a Start Date first", "error");
//       return;
//     } else {
//       daysToUse = newSlotDays;
//     }

//     if (datesToUse.length === 0 && daysToUse.length === 0) {
//       showToast("Please select a date range or at least one day", "error");
//       return;
//     }

//     const sStartMins = timeToMinutes(newSlotStartTime);
//     const sEndMins = timeToMinutes(newSlotEndTime);

//     if (sEndMins <= sStartMins) {
//       showToast("End time must be after start time", "error");
//       return;
//     }

//     const selectedDoctor = doctors.find((d) => d._id === newSlotDoctor);
//     if (!selectedDoctor) {
//       showToast("Selected doctor not found", "error");
//       return;
//     }

//     const allNewSlots = [];

//     if (datesToUse.length > 0) {
//       for (const dateStr of datesToUse) {
//         const dayName = getDayNameFromDate(dateStr);
//         let curr = sStartMins;
//         let slotIdx = 1;

//         while (curr + newSlotDuration <= sEndMins) {
//           const sStart = curr;
//           const sEnd = curr + newSlotDuration;

//           allNewSlots.push({
//             dayOfWeek: dayName,
//             date: dateStr,
//             startTime: minutesTo12Hour(sStart),
//             endTime: minutesTo12Hour(sEnd),
//             startTime24: minutesTo24Hour(sStart),
//             endTime24: minutesTo24Hour(sEnd),
//             duration: newSlotDuration,
//             gap: newSlotGap || 0,
//             shift: newSlotShift,
//             type: "op",
//             status: "available",
//             consultationFee: newSlotConsultationFee,
//             doctorId: selectedDoctor._id,
//             doctorName: selectedDoctor.name,
//             doctorSpecialization: selectedDoctor.specialization,
//             slotNumber: slotIdx++
//           });

//           curr = sEnd + (newSlotGap || 0);
//         }
//       }
//     } else {
//       for (const day of daysToUse) {
//         let curr = sStartMins;
//         let slotIdx = 1;

//         while (curr + newSlotDuration <= sEndMins) {
//           const sStart = curr;
//           const sEnd = curr + newSlotDuration;

//           allNewSlots.push({
//             dayOfWeek: day,
//             startTime: minutesTo12Hour(sStart),
//             endTime: minutesTo12Hour(sEnd),
//             startTime24: minutesTo24Hour(sStart),
//             endTime24: minutesTo24Hour(sEnd),
//             duration: newSlotDuration,
//             gap: newSlotGap || 0,
//             shift: newSlotShift,
//             type: "op",
//             status: "available",
//             consultationFee: newSlotConsultationFee,
//             doctorId: selectedDoctor._id,
//             doctorName: selectedDoctor.name,
//             doctorSpecialization: selectedDoctor.specialization,
//             slotNumber: slotIdx++
//           });

//           curr = sEnd + (newSlotGap || 0);
//         }
//       }
//     }

//     if (allNewSlots.length === 0) {
//       showToast("No slots could be generated in the given time range", "error");
//       return;
//     }

//     setGeneratingSlots(true);
//     try {
//       const res = await api.post("/appointment-slots", {   // ✅ changed
//         slots: allNewSlots
//       });

//       const data = res?.data || {};
//       const created = data.created || [];
//       const skipped = data.skipped || [];
//       const createdCount = data.createdCount ?? created.length;
//       const skippedCount = data.skippedCount ?? skipped.length;

//       if (createdCount > 0) {
//         setSlots((prev) => [...prev, ...keepOwnSlots(created)]);

//         let rangeInfo = "";
//         if (datesToUse.length > 0) {
//           if (datesToUse.length === 1) {
//             rangeInfo = `on ${formatDateToDDMMYYYY(datesToUse[0])}`;
//           } else {
//             rangeInfo = `from ${formatDateToDDMMYYYY(datesToUse[0])} to ${formatDateToDDMMYYYY(
//               datesToUse[datesToUse.length - 1]
//             )} (${datesToUse.length} days)`;
//           }
//         } else {
//           rangeInfo = `on ${daysToUse.length} day(s)`;
//         }

//         const skipMsg =
//           skippedCount > 0 ? ` • ${skippedCount} skipped (duplicate/invalid)` : "";

//         showToast(
//           `Added ${createdCount} slots for ${selectedDoctor.name} ${rangeInfo}${skipMsg}`,
//           skippedCount > 0 && createdCount === 0 ? "error" : "success"
//         );
//       } else {
//         showToast(
//           skippedCount > 0
//             ? `No slots created — ${skippedCount} skipped (all duplicates)`
//             : "Failed to create slots. Please try again.",
//           "error"
//         );
//       }

//       setShowAddModal(false);
//       setNewSlotDoctor("");
//       setNewSlotDays([]);
//       setNewSlotStartDate("");
//       setNewSlotEndDate("");
//       setNewSlotStartTime("09:00");
//       setNewSlotEndTime("09:20");
//       setNewSlotGap(5);
//       setNewSlotShift("Morning Shift");
//       setNewSlotConsultationFee(300);
//       setNewSlotDuration(20);
//     } catch (e) {
//       console.error("Error adding slots:", e);
//       showToast(
//         e?.response?.data?.message || "Error adding slots. Please try again.",
//         "error"
//       );
//     } finally {
//       setGeneratingSlots(false);
//     }
//   };

//   const clientDoctorIds = useMemo(
//     () => new Set(doctors.map((d) => String(d._id))),
//     [doctors]
//   );

//   const uniqueDoctors = useMemo(() => {
//     const doctorMap = new Map();
//     slots.forEach((slot) => {
//       const slotDocId =
//         slot.doctorId && typeof slot.doctorId === "object"
//           ? slot.doctorId._id
//           : slot.doctorId;
//       if (doctors.length > 0 && slotDocId && !clientDoctorIds.has(String(slotDocId))) {
//         return;
//       }
//       if (slot.doctorId && typeof slot.doctorId === "object") {
//         const doc = slot.doctorId;
//         if (!doctorMap.has(doc._id)) {
//           doctorMap.set(doc._id, doc);
//         }
//       } else if (slot.doctorId && typeof slot.doctorId === "string") {
//         if (!doctorMap.has(slot.doctorId)) {
//           doctorMap.set(slot.doctorId, {
//             _id: slot.doctorId,
//             name: slot.doctorName || "Unknown Doctor"
//           });
//         }
//       }
//     });
//     return Array.from(doctorMap.values());
//   }, [slots, doctors.length, clientDoctorIds]);

//   useEffect(() => {
//     if (isDoctorUser && uniqueDoctors.length === 1 && selectedDoctorId !== uniqueDoctors[0]._id) {
//       setSelectedDoctorId(uniqueDoctors[0]._id);
//     }
//   }, [isDoctorUser, uniqueDoctors, selectedDoctorId]);

//   const selectedDoctorSlots = useMemo(() => {
//     if (!selectedDoctorId) return [];
//     return slots.filter((s) => {
//       const slotDoctorId = typeof s.doctorId === "object" ? s.doctorId?._id : s.doctorId;
//       return slotDoctorId === selectedDoctorId && s.type !== "break";
//     });
//   }, [slots, selectedDoctorId]);

//   const doctorStatusStats = useMemo(() => {
//     const total = selectedDoctorSlots.length;
//     const booked = selectedDoctorSlots.filter((s) => s.status === "booked").length;
//     const available = selectedDoctorSlots.filter((s) => s.status === "available").length;
//     const blocked = selectedDoctorSlots.filter((s) => s.status === "blocked").length;
//     return { total, booked, available, blocked };
//   }, [selectedDoctorSlots]);

//   const filteredByDoctor = useMemo(() => {
//     if (selectedDoctorId) {
//       return slots.filter((s) => {
//         const slotDoctorId = typeof s.doctorId === "object" ? s.doctorId?._id : s.doctorId;
//         return slotDoctorId === selectedDoctorId;
//       });
//     }
//     return slots;
//   }, [slots, selectedDoctorId]);

//   const currentDaySlots = useMemo(() => {
//     let base = filteredByDoctor;

//     if (selectedDate) {
//       base = base.filter((s) => s.date === selectedDate);
//     } else if (selectedDay !== "All") {
//       base = base.filter(
//         (s) =>
//           (!s.date || s.date === "") &&
//           s.dayOfWeek?.toLowerCase() === selectedDay.toLowerCase()
//       );
//     }
//     return base;
//   }, [filteredByDoctor, selectedDay, selectedDate]);

//   const filteredSlots = useMemo(() => {
//     return currentDaySlots.filter((slot) => {
//       if (shiftFilter !== "All") {
//         if (shiftFilter === "Morning" && !slot.shift?.toLowerCase().includes("morning"))
//           return false;
//         if (shiftFilter === "Evening" && !slot.shift?.toLowerCase().includes("evening"))
//           return false;
//         if (shiftFilter === "Break" && slot.type !== "break") return false;
//       }
//       if (statusFilter !== "All" && slot.status !== statusFilter) return false;
//       if (searchQuery.trim()) {
//         const query = searchQuery.toLowerCase();
//         const matchTime =
//           (slot.startTime || "").toLowerCase().includes(query) ||
//           (slot.endTime || "").toLowerCase().includes(query);
//         const matchPatient = (slot.patientName || "").toLowerCase().includes(query);
//         const matchStatus = (slot.status || "").toLowerCase().includes(query);
//         const doctorName = slot.doctorId?.name || slot.doctorName || "";
//         const matchDoctor = doctorName.toLowerCase().includes(query);
//         if (!matchTime && !matchPatient && !matchStatus && !matchDoctor) return false;
//       }
//       return true;
//     });
//   }, [currentDaySlots, shiftFilter, statusFilter, searchQuery]);

//   const stats = useMemo(() => {
//     const totalSlotsCount = slots.filter((s) => s.type !== "break").length;
//     const dayTotalSlots = currentDaySlots.filter((s) => s.type !== "break").length;
//     const dayAvailableSlots = currentDaySlots.filter(
//       (s) => s.status === "available" && s.type !== "break"
//     ).length;
//     const dayBookedSlots = currentDaySlots.filter((s) => s.status === "booked").length;
//     const dayBlockedSlots = currentDaySlots.filter((s) => s.status === "blocked").length;

//     const opTotalMins = currentDaySlots
//       .filter((s) => s.type !== "break")
//       .reduce((acc, curr) => acc + (curr.duration || 20), 0);
//     const opHoursStr = (opTotalMins / 60).toFixed(1);

//     let dateTotal = 0,
//       dateBooked = 0,
//       dateAvailable = 0,
//       dateBlocked = 0;
//     if (selectedDate) {
//       const dateSlots = filteredByDoctor.filter(
//         (s) => s.type !== "break" && s.date === selectedDate
//       );
//       dateTotal = dateSlots.length;
//       dateBooked = dateSlots.filter((s) => s.status === "booked").length;
//       dateAvailable = dateSlots.filter((s) => s.status === "available").length;
//       dateBlocked = dateSlots.filter((s) => s.status === "blocked").length;
//     }

//     return {
//       totalSlotsCount,
//       dayTotalSlots,
//       dayAvailableSlots,
//       dayBookedSlots,
//       dayBlockedSlots,
//       opHoursStr,
//       dateTotal,
//       dateBooked,
//       dateAvailable,
//       dateBlocked
//     };
//   }, [slots, currentDaySlots, filteredByDoctor, selectedDate]);

//   const morningShiftSlots = filteredSlots.filter((s) =>
//     s.shift?.toLowerCase().includes("morning")
//   );
//   const eveningShiftSlots = filteredSlots.filter((s) =>
//     s.shift?.toLowerCase().includes("evening")
//   );

//   const getDoctorDisplayName = (slot) => {
//     if (slot.doctorId && typeof slot.doctorId === "object" && slot.doctorId.name) {
//       return slot.doctorId.name;
//     }
//     if (slot.doctorName) {
//       return slot.doctorName;
//     }
//     return "General OP Doctor";
//   };

//   const getDoctorSpecialization = (slot) => {
//     if (slot.doctorId && typeof slot.doctorId === "object" && slot.doctorId.specialization) {
//       return slot.doctorId.specialization;
//     }
//     if (slot.doctorSpecialization) {
//       return slot.doctorSpecialization;
//     }
//     return "";
//   };

//   const getSelectedDoctorName = () => {
//     if (!selectedDoctorId) return "All Doctors";
//     const doc = uniqueDoctors.find((d) => d._id === selectedDoctorId);
//     return doc?.name || "Unknown Doctor";
//   };

//   const getSelectedDoctor = () => {
//     if (!selectedDoctorId) return null;
//     return doctors.find((d) => d._id === selectedDoctorId);
//   };

//   const getShiftLabel = () => {
//     if (shiftFilter === "All") return "Shift";
//     return shiftFilter;
//   };

//   const getStatusLabel = () => {
//     if (statusFilter === "All") return "Status";
//     return statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1);
//   };

//   const handleCardClick = (filterType) => {
//     if (filterType === "all") {
//       setStatusFilter("All");
//     } else if (filterType === "available") {
//       setStatusFilter("available");
//     } else if (filterType === "booked") {
//       setStatusFilter("booked");
//     }
//   };

//   const handleClearFilters = () => {
//     setStatusFilter("All");
//     setShiftFilter("All");
//     setSearchQuery("");
//     setSelectedDoctorId(null);
//     setSelectedDay(getDayNameFromDate(todayStr) || "Monday");
//     setSelectedDate(todayStr);
//   };

//   const isFilterActive =
//     statusFilter !== "All" ||
//     shiftFilter !== "All" ||
//     searchQuery !== "" ||
//     selectedDoctorId !== null ||
//     selectedDate !== todayStr;

//   const openAddModal = () => {
//     setNewSlotDoctor("");
//     setNewSlotDays([]);
//     setNewSlotStartDate("");
//     setNewSlotEndDate("");
//     setNewSlotStartTime("09:00");
//     setNewSlotEndTime("09:20");
//     setNewSlotGap(5);
//     setNewSlotShift("Morning Shift");
//     setNewSlotConsultationFee(300);
//     setNewSlotDuration(20);
//     setShowAddModal(true);
//   };

//   const previewDatesCount = useMemo(() => {
//     if (newSlotStartDate && newSlotEndDate) {
//       return enumerateDateRange(newSlotStartDate, newSlotEndDate).length;
//     }
//     if (newSlotStartDate) return 1;
//     return 0;
//   }, [newSlotStartDate, newSlotEndDate]);

//   const slotsPerDay = useMemo(() => {
//     if (!newSlotStartTime || !newSlotEndTime) return 0;
//     const diff = timeToMinutes(newSlotEndTime) - timeToMinutes(newSlotStartTime);
//     if (diff <= 0) return 0;
//     const step = newSlotDuration + (newSlotGap || 0);
//     if (step <= 0) return 0;
//     return Math.floor(diff / step);
//   }, [newSlotStartTime, newSlotEndTime, newSlotDuration, newSlotGap]);

//   const [stripOffset, setStripOffset] = useState(0);

//   const dateStrip = useMemo(() => {
//     const base = new Date();
//     base.setHours(0, 0, 0, 0);
//     return Array.from({ length: 10 }, (_, i) => {
//       const d = new Date(base);
//       d.setDate(base.getDate() + stripOffset + i);
//       const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
//         d.getDate()
//       ).padStart(2, "0")}`;
//       return {
//         value,
//         weekday: d.toLocaleDateString("en-US", { weekday: "short" }),
//         day: d.getDate(),
//         month: d.toLocaleDateString("en-US", { month: "short" }),
//         isToday: value === todayStr
//       };
//     });
//   }, [stripOffset, todayStr]);

//   const handlePickDate = (val) => {
//     setSelectedDate(val);
//     if (!val) return;
//     const dayName = getDayNameFromDate(val);
//     if (dayName) setSelectedDay(dayName);
//     const diff = Math.round(
//       (new Date(`${val}T00:00:00`) - new Date(`${todayStr}T00:00:00`)) / 86400000
//     );
//     if (diff < stripOffset || diff > stripOffset + 9) setStripOffset(diff - 2);
//   };

//   const selDateObj = selectedDate ? new Date(`${selectedDate}T00:00:00`) : null;
//   const weekdayLong = selDateObj
//     ? selDateObj.toLocaleDateString("en-US", { weekday: "long" })
//     : selectedDay === "All"
//     ? "All days"
//     : selectedDay;
//   const monthYear = selDateObj
//     ? selDateObj.toLocaleDateString("en-US", { month: "long", year: "numeric" })
//     : "Repeats every week";

//   const totalForBar = stats.dayTotalSlots;
//   const pct = (n) => (totalForBar > 0 ? (n / totalForBar) * 100 : 0);
//   const utilisation = Math.round(pct(stats.dayBookedSlots));

//   const toggleStatus = (key) => setStatusFilter((cur) => (cur === key ? "All" : key));

//   const emptyDescription =
//     slots.length === 0
//       ? "Nothing has been scheduled yet. Add slots to open this day for bookings."
//       : selectedDate
//       ? `No slots match your filters on ${formatDateToDDMMYYYY(selectedDate)}.`
//       : `No slots match your filters for ${selectedDay === "All" ? "any day" : selectedDay}.`;

//   return (
//     <div className="emp-dash">
//       <style>{`
//         @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700&family=Figtree:wght@400;500;600;700&display=swap');
//         .slots-ui { font-family: 'Figtree', system-ui, -apple-system, 'Segoe UI', sans-serif; }
//         .slots-ui .disp { font-family: 'Bricolage Grotesque', 'Figtree', system-ui, sans-serif; font-variant-numeric: tabular-nums; letter-spacing: -0.02em; }
//         .slots-ui .noscroll { scrollbar-width: none; }
//         .slots-ui .noscroll::-webkit-scrollbar { display: none; }
//         .slots-ui button:focus-visible, .slots-ui input:focus-visible, .slots-ui select:focus-visible { outline: 2px solid #0F8B8D; outline-offset: 2px; }
//         @keyframes slotsToast { from { transform: translateY(-8px); opacity: 0; } to { transform: none; opacity: 1; } }
//         @keyframes slotsModal { from { transform: translateY(10px) scale(.985); opacity: 0; } to { transform: none; opacity: 1; } }
//         .slots-toast { animation: slotsToast .22s ease-out; }
//         .slots-modal { animation: slotsModal .2s ease-out; }
//         @media (prefers-reduced-motion: reduce) { .slots-toast, .slots-modal { animation: none; } }
//       `}</style>

//       <main className="slots-ui p-2 sm:p-4 lg:p-6 max-w-[1600px] mx-auto text-[#12263A]">
//         {toast && (
//           <div
//             role="status"
//             className={`slots-toast fixed top-5 right-5 z-[70] flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lg ${
//               toast.type === "error"
//                 ? "bg-[#C23B3B]"
//                 : toast.type === "info"
//                 ? "bg-[#12263A]"
//                 : "bg-[#0F8B8D]"
//             }`}
//           >
//             {toast.type === "error" ? (
//               <FiXCircle className="w-4 h-4 shrink-0" />
//             ) : (
//               <FiCheckCircle className="w-4 h-4 shrink-0" />
//             )}
//             <span>{toast.message}</span>
//           </div>
//         )}

//         <header className="rounded-2xl bg-[#12263A] px-5 sm:px-7 pt-5 pb-5 text-white">
//           <div className="flex flex-wrap items-end justify-between gap-4">
//             <div className="flex items-end gap-4 min-w-0">
//               {selDateObj ? (
//                 <div className="disp text-6xl sm:text-7xl font-bold leading-[0.85]">
//                   {selDateObj.getDate()}
//                 </div>
//               ) : (
//                 <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/10 flex items-center justify-center">
//                   <Repeat className="w-7 h-7 text-white/80" />
//                 </div>
//               )}
//               <div className="pb-0.5 min-w-0">
//                 <div className="flex items-center gap-2 flex-wrap">
//                   <h1 className="disp text-xl sm:text-2xl font-bold leading-tight">{weekdayLong}</h1>
//                   {selectedDate === todayStr && (
//                     <span className="rounded-full bg-[#0F8B8D] px-2.5 py-0.5 text-[11px] font-semibold">
//                       Today
//                     </span>
//                   )}
//                 </div>
//                 <p className="text-sm text-white/60">{monthYear}</p>
//               </div>
//             </div>

//             <div className="flex items-center gap-2">
//               <button
//                 type="button"
//                 onClick={openAddModal}
//                 className="inline-flex items-center gap-2 rounded-lg bg-[#0F8B8D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0C7274] transition-colors"
//               >
//                 <Plus className="w-4 h-4" />
//                 Add slots
//               </button>
//             </div>
//           </div>

//           <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
//             <div className="inline-flex rounded-lg bg-white/10 p-0.5 text-xs font-semibold">
//               <button
//                 type="button"
//                 onClick={() => {
//                   if (!selectedDate) handlePickDate(todayStr);
//                 }}
//                 className={`rounded-md px-3 py-1.5 transition-colors ${
//                   selectedDate ? "bg-white text-[#12263A]" : "text-white/70 hover:text-white"
//                 }`}
//               >
//                 By date
//               </button>
//               <button
//                 type="button"
//                 onClick={() => setSelectedDate("")}
//                 className={`rounded-md px-3 py-1.5 transition-colors ${
//                   !selectedDate ? "bg-white text-[#12263A]" : "text-white/70 hover:text-white"
//                 }`}
//               >
//                 Weekly template
//               </button>
//             </div>

//             {selectedDate ? (
//               <div className="flex flex-1 min-w-0 items-center gap-2">
//                 <button
//                   type="button"
//                   aria-label="Earlier dates"
//                   onClick={() => setStripOffset((o) => o - 7)}
//                   className="shrink-0 rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
//                 >
//                   <ChevronLeft className="w-5 h-5" />
//                 </button>
//                 <div className="noscroll flex flex-1 min-w-0 gap-1.5 overflow-x-auto">
//                   {dateStrip.map((d) => {
//                     const active = d.value === selectedDate;
//                     return (
//                       <button
//                         key={d.value}
//                         type="button"
//                         onClick={() => handlePickDate(d.value)}
//                         aria-pressed={active}
//                         className={`relative flex w-[54px] shrink-0 flex-col items-center rounded-lg py-1.5 transition-colors ${
//                           active ? "bg-white text-[#12263A]" : "text-white/75 hover:bg-white/10"
//                         }`}
//                       >
//                         <span className="text-[11px] font-medium">{d.weekday}</span>
//                         <span className="disp text-lg font-bold leading-tight">{d.day}</span>
//                         <span className="text-[10px] opacity-70">{d.month}</span>
//                         {d.isToday && (
//                           <span
//                             className={`absolute top-1 right-1.5 h-1.5 w-1.5 rounded-full ${
//                               active ? "bg-[#0F8B8D]" : "bg-[#3CC4C6]"
//                             }`}
//                           />
//                         )}
//                       </button>
//                     );
//                   })}
//                 </div>
//                 <button
//                   type="button"
//                   aria-label="Later dates"
//                   onClick={() => setStripOffset((o) => o + 7)}
//                   className="shrink-0 rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
//                 >
//                   <ChevronRight className="w-5 h-5" />
//                 </button>
//                 <label className="shrink-0 flex items-center gap-2 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-semibold">
//                   <Calendar className="w-4 h-4 text-white/70" />
//                   <input
//                     type="date"
//                     value={selectedDate}
//                     onChange={(e) => handlePickDate(e.target.value)}
//                     className="bg-transparent text-white text-xs font-semibold [color-scheme:dark] focus:outline-none w-[118px]"
//                     aria-label="Pick a date"
//                   />
//                 </label>
//               </div>
//             ) : (
//               <div className="noscroll flex flex-1 min-w-0 gap-1.5 overflow-x-auto">
//                 {DAYS_OF_WEEK.map((day) => {
//                   const active = selectedDay === day;
//                   const count =
//                     day === "All"
//                       ? filteredByDoctor.filter((s) => s.type !== "break").length
//                       : filteredByDoctor.filter((s) => {
//                           if (s.type === "break") return false;
//                           if (s.date && s.date !== "") return false;
//                           return s.dayOfWeek?.toLowerCase() === day.toLowerCase();
//                         }).length;
//                   return (
//                     <button
//                       key={day}
//                       type="button"
//                       onClick={() => setSelectedDay(day)}
//                       aria-pressed={active}
//                       className={`shrink-0 rounded-lg px-3.5 py-1.5 text-left transition-colors ${
//                         active ? "bg-white text-[#12263A]" : "text-white/75 hover:bg-white/10"
//                       }`}
//                     >
//                       <div className="text-xs font-semibold">{day === "All" ? "All days" : day}</div>
//                       <div className="text-[11px] opacity-70">{count} slots</div>
//                     </button>
//                   );
//                 })}
//               </div>
//             )}
//           </div>
//         </header>

//         <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
//           <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
//             <div className="flex items-baseline gap-2">
//               <span className="disp text-4xl font-bold">{stats.dayTotalSlots}</span>
//               <span className="text-sm text-slate-500">
//                 {selectedDate ? "slots on this day" : `slots in the ${weekdayLong} template`}
//               </span>
//             </div>
//             <div className="flex items-center gap-5 text-sm text-slate-500">
//               <span>
//                 <b className="text-[#12263A]">{utilisation}%</b> booked
//               </span>
//               <span>
//                 <b className="text-[#12263A]">{stats.opHoursStr}</b> OP hours
//               </span>
//             </div>
//           </div>

//           <div
//             className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-slate-100"
//             role="img"
//             aria-label={`${stats.dayBookedSlots} booked, ${stats.dayAvailableSlots} available, ${stats.dayBlockedSlots} blocked`}
//           >
//             <div className="bg-[#D98E04] transition-all" style={{ width: `${pct(stats.dayBookedSlots)}%` }} />
//             <div className="bg-[#0F8B8D] transition-all" style={{ width: `${pct(stats.dayAvailableSlots)}%` }} />
//             <div className="bg-[#9AA5B1] transition-all" style={{ width: `${pct(stats.dayBlockedSlots)}%` }} />
//           </div>

//           <div className="mt-3 flex flex-wrap gap-2">
//             {[
//               { key: "All", label: "All", n: stats.dayTotalSlots, dot: "bg-[#12263A]" },
//               { key: "available", label: "Available", n: stats.dayAvailableSlots, dot: "bg-[#0F8B8D]" },
//               { key: "booked", label: "Booked", n: stats.dayBookedSlots, dot: "bg-[#D98E04]" },
//               { key: "blocked", label: "Blocked", n: stats.dayBlockedSlots, dot: "bg-[#9AA5B1]" }
//             ].map((item) => {
//               const active = statusFilter === item.key;
//               return (
//                 <button
//                   key={item.key}
//                   type="button"
//                   aria-pressed={active}
//                   onClick={() => (item.key === "All" ? setStatusFilter("All") : toggleStatus(item.key))}
//                   className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors ${
//                     active
//                       ? "border-[#12263A] bg-[#12263A] text-white"
//                       : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
//                   }`}
//                 >
//                   <span className={`h-2.5 w-2.5 rounded-sm ${item.dot} ${active ? "ring-1 ring-white/60" : ""}`} />
//                   {item.label}
//                   <span className={`tabular-nums ${active ? "text-white/80" : "text-slate-400"}`}>{item.n}</span>
//                 </button>
//               );
//             })}
//           </div>
//         </section>

//         <section className="mt-4 flex flex-wrap items-center gap-2">
//           <div className="relative min-w-[220px] flex-1">
//             <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
//             <input
//               type="text"
//               placeholder="Search by time, patient or doctor"
//               value={searchQuery}
//               onChange={(e) => setSearchQuery(e.target.value)}
//               className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm placeholder:text-slate-400 focus:border-[#0F8B8D]"
//             />
//           </div>

//           <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5 text-sm font-semibold">
//             {[
//               { key: "All", label: "All shifts" },
//               { key: "Morning", label: "Morning" },
//               { key: "Evening", label: "Evening" },
//               { key: "Break", label: "Break" }
//             ].map((opt) => (
//               <button
//                 key={opt.key}
//                 type="button"
//                 aria-pressed={shiftFilter === opt.key}
//                 onClick={() => setShiftFilter(opt.key)}
//                 className={`rounded-[10px] px-3.5 py-2 transition-colors ${
//                   shiftFilter === opt.key
//                     ? "bg-[#12263A] text-white"
//                     : "text-slate-600 hover:bg-slate-50"
//                 }`}
//               >
//                 {opt.label}
//               </button>
//             ))}
//           </div>

//           {isFilterActive && (
//             <button
//               type="button"
//               onClick={handleClearFilters}
//               className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
//             >
//               <X className="h-4 w-4" />
//               Reset filters
//             </button>
//           )}
//         </section>

//         {uniqueDoctors.length > 0 && (
//           <section className="mt-3">
//             <div className="noscroll flex gap-2 overflow-x-auto pb-1">
//               {!isDoctorUser && (
//                 <button
//                   type="button"
//                   aria-pressed={!selectedDoctorId}
//                   onClick={() => {
//                     setSelectedDoctorId(null);
//                     setStatusFilter("All");
//                   }}
//                   className={`flex shrink-0 items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors ${
//                     !selectedDoctorId
//                       ? "border-[#12263A] bg-[#12263A] text-white"
//                       : "border-slate-200 bg-white hover:bg-slate-50"
//                   }`}
//                 >
//                   <span
//                     className={`flex h-8 w-8 items-center justify-center rounded-lg ${
//                       !selectedDoctorId ? "bg-white/15" : "bg-slate-100 text-slate-500"
//                     }`}
//                   >
//                     <Users className="h-4 w-4" />
//                   </span>
//                   <span>
//                     <span className="block text-sm font-semibold leading-tight">All doctors</span>
//                     <span className={`block text-xs ${!selectedDoctorId ? "text-white/60" : "text-slate-400"}`}>
//                       {
//                         slots.filter((s) => {
//                           if (s.type === "break") return false;
//                           if (selectedDate) return s.date === selectedDate;
//                           return true;
//                         }).length
//                       }{" "}
//                       slots
//                     </span>
//                   </span>
//                 </button>
//               )}

//               {uniqueDoctors.map((doc) => {
//                 const isSelected = selectedDoctorId === doc._id;
//                 const doctorSlots = slots.filter((s) => {
//                   if (s.type === "break") return false;
//                   const slotDoctorId = typeof s.doctorId === "object" ? s.doctorId?._id : s.doctorId;
//                   if (slotDoctorId !== doc._id) return false;
//                   if (selectedDate) return s.date === selectedDate;
//                   return true;
//                 });
//                 return (
//                   <button
//                     key={doc._id}
//                     type="button"
//                     aria-pressed={isSelected}
//                     onClick={() => {
//                       setSelectedDoctorId(doc._id);
//                       setStatusFilter("All");
//                     }}
//                     className={`flex max-w-[230px] shrink-0 items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors ${
//                       isSelected
//                         ? "border-[#0F8B8D] bg-[#0F8B8D] text-white"
//                         : "border-slate-200 bg-white hover:bg-slate-50"
//                     }`}
//                   >
//                     <span
//                       className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
//                         isSelected ? "bg-white/20" : "bg-[#E3F3F3] text-[#0F8B8D]"
//                       }`}
//                     >
//                       {doc.name ? doc.name.charAt(0).toUpperCase() : "D"}
//                     </span>
//                     <span className="min-w-0">
//                       <span className="block truncate text-sm font-semibold leading-tight" title={doc.name}>
//                         {doc.name || "Doctor"}
//                       </span>
//                       <span className={`block text-xs ${isSelected ? "text-white/75" : "text-slate-400"}`}>
//                         {doctorSlots.length} slots
//                       </span>
//                     </span>
//                   </button>
//                 );
//               })}
//             </div>

//             {selectedDoctorId && (
//               <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#BFE3E3] bg-[#EEF8F8] px-4 py-2.5 text-sm">
//                 <div className="flex items-center gap-2 text-[#0B5E60]">
//                   <Stethoscope className="h-4 w-4" />
//                   <span className="font-semibold">{getSelectedDoctorName()}</span>
//                   <span className="text-[#0B5E60]/70">
//                     {getSelectedDoctor()?.specialization || "General Physician"}
//                   </span>
//                 </div>
//                 <div className="flex items-center gap-4 text-[#0B5E60]/80">
//                   <span>{doctorStatusStats.total} scheduled</span>
//                   <span>{doctorStatusStats.booked} booked</span>
//                   {!isDoctorUser && (
//                     <button
//                       type="button"
//                       onClick={() => {
//                         setSelectedDoctorId(null);
//                         setStatusFilter("All");
//                       }}
//                       className="font-semibold text-[#0B5E60] underline underline-offset-2"
//                     >
//                       Show all doctors
//                     </button>
//                   )}
//                 </div>
//               </div>
//             )}
//           </section>
//         )}

//         <section className="mt-6">
//           {loading ? (
//             <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8" aria-busy="true">
//               {Array.from({ length: 16 }).map((_, i) => (
//                 <div key={i} className="h-[104px] animate-pulse rounded-2xl border border-slate-200 bg-white p-3">
//                   <div className="h-5 w-24 rounded bg-slate-100" />
//                   <div className="mt-2 h-3 w-32 rounded bg-slate-100" />
//                   <div className="mt-6 h-8 w-full rounded-lg bg-slate-100" />
//                 </div>
//               ))}
//             </div>
//           ) : filteredSlots.length === 0 ? (
//             <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
//               <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E3F3F3] text-[#0F8B8D]">
//                 <Calendar className="h-7 w-7" />
//               </div>
//               <h3 className="disp mt-4 text-xl font-bold">No slots to show</h3>
//               <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">{emptyDescription}</p>
//               <div className="mt-5 flex items-center justify-center gap-2">
//                 {isFilterActive && (
//                   <button
//                     type="button"
//                     onClick={handleClearFilters}
//                     className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
//                   >
//                     Reset filters
//                   </button>
//                 )}
//                 <button
//                   type="button"
//                   onClick={openAddModal}
//                   className="inline-flex items-center gap-2 rounded-lg bg-[#0F8B8D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0C7274]"
//                 >
//                   <Plus className="h-4 w-4" />
//                   Add slots
//                 </button>
//               </div>
//             </div>
//           ) : (
//             <div className="space-y-8">
//               {(shiftFilter === "All" || shiftFilter === "Morning") && morningShiftSlots.length > 0 && (
//                 <ShiftSection
//                   icon={<Sun className="h-4 w-4" />}
//                   iconTone="bg-[#FFF1D0] text-[#A86B00]"
//                   title="Morning"
//                   range="09:00 AM to 02:00 PM"
//                   count={morningShiftSlots.length}
//                 >
//                   {morningShiftSlots.map((slot) => (
//                     <SlotCard
//                       key={slot._id || slot.slotId}
//                       slot={slot}
//                       showDate={!selectedDate}
//                       getDoctorName={getDoctorDisplayName}
//                       getDoctorSpecialization={getDoctorSpecialization}
//                       onToggleStatus={() => handleToggleStatus(slot)}
//                       onDelete={() => handleDeleteSlot(slot.slotId, slot._id)}
//                       onViewBooking={() => fetchBookingDetails(slot)}
//                     />
//                   ))}
//                 </ShiftSection>
//               )}

//               {(shiftFilter === "All" || shiftFilter === "Break") && (
//                 <div className="flex items-center gap-3 rounded-xl bg-[#F1EDFB] px-4 py-3 text-sm text-[#4F3A91]">
//                   <Coffee className="h-4 w-4 shrink-0" />
//                   <span className="font-semibold">Break</span>
//                   <span className="text-[#4F3A91]/80">02:00 PM to 03:00 PM, no OP slots</span>
//                 </div>
//               )}

//               {(shiftFilter === "All" || shiftFilter === "Evening") && eveningShiftSlots.length > 0 && (
//                 <ShiftSection
//                   icon={<Moon className="h-4 w-4" />}
//                   iconTone="bg-[#E4E9F7] text-[#3A4BA3]"
//                   title="Evening"
//                   range="03:00 PM to 09:00 PM"
//                   count={eveningShiftSlots.length}
//                 >
//                   {eveningShiftSlots.map((slot) => (
//                     <SlotCard
//                       key={slot._id || slot.slotId}
//                       slot={slot}
//                       showDate={!selectedDate}
//                       getDoctorName={getDoctorDisplayName}
//                       getDoctorSpecialization={getDoctorSpecialization}
//                       onToggleStatus={() => handleToggleStatus(slot)}
//                       onDelete={() => handleDeleteSlot(slot.slotId, slot._id)}
//                       onViewBooking={() => fetchBookingDetails(slot)}
//                     />
//                   ))}
//                 </ShiftSection>
//               )}
//             </div>
//           )}
//         </section>

//         {showAddModal && (
//           <ModalShell
//             title="Add slots"
//             subtitle="Create slots for a date range, or repeat them on chosen weekdays."
//             icon={<Plus className="h-5 w-5" />}
//             onClose={() => setShowAddModal(false)}
//             footer={
//               <>
//                 <button
//                   type="button"
//                   onClick={() => setShowAddModal(false)}
//                   className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="button"
//                   onClick={handleAddCustomSlot}
//                   disabled={
//                     generatingSlots ||
//                     !newSlotDoctor ||
//                     (!newSlotStartDate && newSlotDays.length === 0) ||
//                     !newSlotStartTime ||
//                     !newSlotEndTime
//                   }
//                   className="inline-flex items-center gap-2 rounded-lg bg-[#0F8B8D] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0C7274] disabled:cursor-not-allowed disabled:opacity-50"
//                 >
//                   {generatingSlots ? (
//                     <FiRefreshCw className="h-4 w-4 animate-spin" />
//                   ) : (
//                     <Plus className="h-4 w-4" />
//                   )}
//                   {generatingSlots ? "Adding slots" : "Add slots"}
//                 </button>
//               </>
//             }
//           >
//             <div className="space-y-5">
//               <Field label="Doctor" required>
//                 <div className="relative">
//                   <Stethoscope className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
//                   <select
//                     value={newSlotDoctor}
//                     onChange={(e) => setNewSlotDoctor(e.target.value)}
//                     className={`${INPUT_CLS} appearance-none pl-9 pr-8`}
//                   >
//                     <option value="">Select a doctor</option>
//                     {doctorsLoading ? (
//                       <option value="" disabled>
//                         Loading doctors
//                       </option>
//                     ) : doctors.length === 0 ? (
//                       <option value="" disabled>
//                         No doctors available
//                       </option>
//                     ) : (
//                       doctors.map((doc) => (
//                         <option key={doc._id} value={doc._id}>
//                           {doc.name} ({doc.specialization})
//                         </option>
//                       ))
//                     )}
//                   </select>
//                   <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-slate-400" />
//                 </div>
//               </Field>

//               <div className="rounded-xl border border-slate-200 p-4">
//                 <div className="mb-3 text-sm font-semibold">When</div>
//                 <div className="grid grid-cols-2 gap-3">
//                   <Field label="From date">
//                     <input
//                       type="date"
//                       value={newSlotStartDate}
//                       onChange={(e) => {
//                         setNewSlotStartDate(e.target.value);
//                         if (newSlotEndDate && e.target.value > newSlotEndDate) {
//                           setNewSlotEndDate(e.target.value);
//                         }
//                       }}
//                       className={INPUT_CLS}
//                     />
//                   </Field>
//                   <Field label="To date">
//                     <input
//                       type="date"
//                       value={newSlotEndDate}
//                       min={newSlotStartDate || undefined}
//                       onChange={(e) => setNewSlotEndDate(e.target.value)}
//                       disabled={!newSlotStartDate}
//                       className={`${INPUT_CLS} disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400`}
//                     />
//                   </Field>
//                 </div>

//                 {newSlotStartDate && (
//                   <div className="mt-3 inline-flex flex-wrap items-center gap-2 rounded-lg bg-[#EEF8F8] px-3 py-1.5 text-xs font-semibold text-[#0B5E60]">
//                     {newSlotEndDate ? (
//                       <span>
//                         {formatDateToDDMMYYYY(newSlotStartDate)} to {formatDateToDDMMYYYY(newSlotEndDate)},{" "}
//                         {previewDatesCount} days
//                       </span>
//                     ) : (
//                       <span>
//                         {getDayNameFromDate(newSlotStartDate)}, {formatDateToDDMMYYYY(newSlotStartDate)}
//                       </span>
//                     )}
//                     <button
//                       type="button"
//                       onClick={() => {
//                         setNewSlotStartDate("");
//                         setNewSlotEndDate("");
//                       }}
//                       aria-label="Clear dates"
//                       className="text-[#0B5E60]/70 hover:text-[#0B5E60]"
//                     >
//                       <X className="h-3.5 w-3.5" />
//                     </button>
//                   </div>
//                 )}

//                 <div className="mt-4">
//                   <div className="mb-1.5 text-xs font-semibold text-slate-600">
//                     Or repeat on weekdays
//                   </div>
//                   <div
//                     className={`flex flex-wrap gap-1.5 ${
//                       newSlotStartDate ? "pointer-events-none opacity-40" : ""
//                     }`}
//                   >
//                     {DAYS_OF_WEEK.filter((d) => d !== "All").map((day) => {
//                       const isSelected = newSlotDays.includes(day);
//                       return (
//                         <button
//                           key={day}
//                           type="button"
//                           aria-pressed={isSelected}
//                           onClick={() => toggleDaySelection(day)}
//                           className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
//                             isSelected
//                               ? "border-[#0F8B8D] bg-[#0F8B8D] text-white"
//                               : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
//                           }`}
//                         >
//                           {day.substring(0, 3)}
//                         </button>
//                       );
//                     })}
//                   </div>
//                   {newSlotStartDate && (
//                     <p className="mt-1.5 text-xs text-slate-500">
//                       Weekdays are off while a date range is set.
//                     </p>
//                   )}
//                 </div>
//               </div>

//               <div className="grid grid-cols-2 gap-3">
//                 <Field label="Start time" required>
//                   <input
//                     type="time"
//                     value={newSlotStartTime}
//                     onChange={(e) => setNewSlotStartTime(e.target.value)}
//                     className={INPUT_CLS}
//                   />
//                 </Field>
//                 <Field label="End time" required>
//                   <input
//                     type="time"
//                     value={newSlotEndTime}
//                     onChange={(e) => setNewSlotEndTime(e.target.value)}
//                     className={INPUT_CLS}
//                   />
//                 </Field>
//               </div>

//               <Field label="Slot length (minutes)">
//                 <div className="flex items-center gap-2">
//                   <input
//                     type="number"
//                     min="5"
//                     max="120"
//                     step="5"
//                     value={newSlotDuration}
//                     onChange={(e) => setNewSlotDuration(Math.max(5, parseInt(e.target.value) || 20))}
//                     className={`${INPUT_CLS} w-24`}
//                   />
//                   <div className="ml-auto flex gap-1">
//                     {[15, 20, 25, 30].map((dur) => (
//                       <button
//                         key={dur}
//                         type="button"
//                         onClick={() => setNewSlotDuration(dur)}
//                         className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
//                           newSlotDuration === dur
//                             ? "border-[#12263A] bg-[#12263A] text-white"
//                             : "border-slate-200 text-slate-600 hover:bg-slate-50"
//                         }`}
//                       >
//                         {dur}
//                       </button>
//                     ))}
//                   </div>
//                 </div>
//               </Field>

//               <Field label="Gap between slots (minutes)">
//                 <div className="flex items-center gap-2">
//                   <input
//                     type="number"
//                     min="0"
//                     max="30"
//                     value={newSlotGap}
//                     onChange={(e) => setNewSlotGap(Math.max(0, parseInt(e.target.value) || 0))}
//                     className={`${INPUT_CLS} w-24`}
//                   />
//                   <div className="ml-auto flex gap-1">
//                     {[0, 5, 10, 15].map((gap) => (
//                       <button
//                         key={gap}
//                         type="button"
//                         onClick={() => setNewSlotGap(gap)}
//                         className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
//                           newSlotGap === gap
//                             ? "border-[#12263A] bg-[#12263A] text-white"
//                             : "border-slate-200 text-slate-600 hover:bg-slate-50"
//                         }`}
//                       >
//                         {gap}
//                       </button>
//                     ))}
//                   </div>
//                 </div>
//               </Field>

//               <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
//                 <Field label="Consultation fee (₹)">
//                   <input
//                     type="number"
//                     min="0"
//                     step="50"
//                     value={newSlotConsultationFee}
//                     onChange={(e) =>
//                       setNewSlotConsultationFee(Math.max(0, parseInt(e.target.value) || 0))
//                     }
//                     className={INPUT_CLS}
//                   />
//                 </Field>
//                 <Field label="Shift" required>
//                   <div className="relative">
//                     <select
//                       value={newSlotShift}
//                       onChange={(e) => setNewSlotShift(e.target.value)}
//                       className={`${INPUT_CLS} appearance-none pr-8`}
//                     >
//                       <option value="Morning Shift">Morning Shift</option>
//                       <option value="Evening Shift">Evening Shift</option>
//                     </select>
//                     <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-slate-400" />
//                   </div>
//                 </Field>
//               </div>

//               {newSlotDoctor &&
//                 (newSlotStartDate || newSlotDays.length > 0) &&
//                 newSlotStartTime &&
//                 newSlotEndTime && (
//                   <div className="rounded-xl bg-[#12263A] p-4 text-sm text-white">
//                     <div className="font-semibold">
//                       {doctors.find((d) => d._id === newSlotDoctor)?.name}
//                     </div>
//                     <div className="mt-1 text-white/70">
//                       {newSlotStartDate
//                         ? newSlotEndDate
//                           ? `${formatDateToDDMMYYYY(newSlotStartDate)} to ${formatDateToDDMMYYYY(
//                               newSlotEndDate
//                             )} (${previewDatesCount} days)`
//                           : `${formatDateToDDMMYYYY(newSlotStartDate)} (${getDayNameFromDate(
//                               newSlotStartDate
//                             )})`
//                         : `Every ${newSlotDays.join(", ")}`}
//                     </div>
//                     <div className="text-white/70">
//                       {newSlotStartTime} to {newSlotEndTime}, {newSlotDuration} min slots,{" "}
//                       {newSlotGap} min gap, {newSlotShift}
//                     </div>
//                     <div className="mt-2 font-semibold text-[#6FD6D8]">
//                       {slotsPerDay} slots per {newSlotStartDate ? "date" : "day"}
//                       {previewDatesCount > 1 && `, about ${slotsPerDay * previewDatesCount} in total`}
//                       , ₹{newSlotConsultationFee} each
//                     </div>
//                   </div>
//                 )}
//             </div>
//           </ModalShell>
//         )}

//         {showBookModal && selectedSlotForBook && (
//           <ModalShell
//             title="Book this slot"
//             subtitle="Add the patient's details to confirm the appointment."
//             icon={<Users className="h-5 w-5" />}
//             size="sm"
//             onClose={() => setShowBookModal(false)}
//             footer={
//               <>
//                 <button
//                   type="button"
//                   onClick={() => setShowBookModal(false)}
//                   className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="button"
//                   onClick={handleConfirmBooking}
//                   className="rounded-lg bg-[#0F8B8D] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0C7274]"
//                 >
//                   Confirm booking
//                 </button>
//               </>
//             }
//           >
//             <div className="mb-5 rounded-xl bg-[#12263A] p-4 text-white">
//               <div className="disp text-2xl font-bold">
//                 {selectedSlotForBook.startTime}
//                 <span className="ml-2 text-base font-medium text-white/60">
//                   to {selectedSlotForBook.endTime}
//                 </span>
//               </div>
//               <div className="mt-1 text-sm text-white/70">
//                 {selectedSlotForBook.dayOfWeek}
//                 {selectedSlotForBook.date && `, ${formatDateToDDMMYYYY(selectedSlotForBook.date)}`}, {selectedSlotForBook.duration} min
//               </div>
//               {getDoctorDisplayName(selectedSlotForBook) && (
//                 <div className="mt-2 text-sm font-semibold text-[#6FD6D8]">
//                   {getDoctorDisplayName(selectedSlotForBook)}
//                   {getDoctorSpecialization(selectedSlotForBook) &&
//                     `, ${getDoctorSpecialization(selectedSlotForBook)}`}
//                 </div>
//               )}
//             </div>

//             <div className="space-y-4">
//               <Field label="Patient name" required>
//                 <input
//                   type="text"
//                   placeholder="Full name"
//                   value={patientNameInput}
//                   onChange={(e) => setPatientNameInput(e.target.value)}
//                   className={INPUT_CLS}
//                 />
//               </Field>
//               <Field label="Phone number">
//                 <input
//                   type="text"
//                   placeholder="+91 98765 43210"
//                   value={patientPhoneInput}
//                   onChange={(e) => setPatientPhoneInput(e.target.value)}
//                   className={INPUT_CLS}
//                 />
//               </Field>
//             </div>
//           </ModalShell>
//         )}

//         {showBookingDetailsModal && selectedBookingDetails && (
//           <ModalShell
//             title="Booking details"
//             subtitle="Patient and appointment information."
//             icon={<User className="h-5 w-5" />}
//             size="sm"
//             onClose={() => {
//               setShowBookingDetailsModal(false);
//               setSelectedBookingDetails(null);
//             }}
//             footer={
//               <button
//                 type="button"
//                 onClick={() => {
//                   setShowBookingDetailsModal(false);
//                   setSelectedBookingDetails(null);
//                 }}
//                 className="rounded-lg bg-[#12263A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1B3550]"
//               >
//                 Close
//               </button>
//             }
//           >
//             {bookingDetailsLoading ? (
//               <div className="py-10 text-center text-sm text-slate-500">
//                 <RefreshCw className="mx-auto mb-2 h-5 w-5 animate-spin text-[#0F8B8D]" />
//                 Loading booking details
//               </div>
//             ) : (
//               <div className="space-y-5">
//                 <div className="rounded-xl bg-[#12263A] p-4 text-white">
//                   <div className="disp text-2xl font-bold">
//                     {selectedBookingDetails.startTime && selectedBookingDetails.startTime !== "N/A"
//                       ? selectedBookingDetails.startTime
//                       : "N/A"}
//                     {selectedBookingDetails.endTime && selectedBookingDetails.endTime !== "N/A" && (
//                       <span className="ml-2 text-base font-medium text-white/60">
//                         to {selectedBookingDetails.endTime}
//                       </span>
//                     )}
//                   </div>
//                   <div className="mt-1 text-sm text-white/70">
//                     {selectedBookingDetails.dayOfWeek || "N/A"}
//                     {selectedBookingDetails.appointmentDate &&
//                       selectedBookingDetails.appointmentDate !== "N/A" &&
//                       `, ${formatDateToDDMMYYYY(selectedBookingDetails.appointmentDate)}`}
//                   </div>
//                   <div className="mt-2 text-sm font-semibold text-[#6FD6D8]">
//                     {selectedBookingDetails.doctorName || "N/A"}
//                     {selectedBookingDetails.doctorSpecialization &&
//                       `, ${selectedBookingDetails.doctorSpecialization}`}
//                   </div>
//                 </div>

//                 <dl className="grid grid-cols-2 gap-x-4 gap-y-4 text-sm">
//                   <div>
//                     <dt className="text-xs text-slate-500">Patient</dt>
//                     <dd className="font-semibold">{selectedBookingDetails.patientName || "N/A"}</dd>
//                   </div>
//                   <div>
//                     <dt className="text-xs text-slate-500">Phone</dt>
//                     <dd className="font-semibold">{selectedBookingDetails.patientPhone || "N/A"}</dd>
//                   </div>
//                   <div>
//                     <dt className="text-xs text-slate-500">Age</dt>
//                     <dd className="font-semibold">{selectedBookingDetails.patientAge || "N/A"} yrs</dd>
//                   </div>
//                   <div>
//                     <dt className="text-xs text-slate-500">Gender</dt>
//                     <dd className="font-semibold capitalize">
//                       {selectedBookingDetails.patientGender || "N/A"}
//                     </dd>
//                   </div>
//                   <div className="col-span-2">
//                     <dt className="text-xs text-slate-500">Reason for visit</dt>
//                     <dd className="font-semibold">
//                       {selectedBookingDetails.purpose || "General Consultation"}
//                     </dd>
//                   </div>
//                   {selectedBookingDetails.patientAddress &&
//                     selectedBookingDetails.patientAddress !== "N/A" && (
//                       <div className="col-span-2">
//                         <dt className="text-xs text-slate-500">Address</dt>
//                         <dd className="font-semibold">{selectedBookingDetails.patientAddress}</dd>
//                       </div>
//                     )}
//                 </dl>

//                 <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4">
//                   <div>
//                     <div className="text-xs text-slate-500">Fee</div>
//                     <div className="disp text-xl font-bold">
//                       ₹{selectedBookingDetails.consultationFee || 300}
//                     </div>
//                   </div>
//                   <div>
//                     <div className="mb-1 text-xs text-slate-500">Payment</div>
//                     <span
//                       className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
//                         selectedBookingDetails.paymentStatus === "Paid"
//                           ? "bg-[#DDF3EA] text-[#1B6B4B]"
//                           : "bg-[#FFF1D0] text-[#8A5A00]"
//                       }`}
//                     >
//                       {selectedBookingDetails.paymentStatus || "Pending"}
//                     </span>
//                   </div>
//                   <div>
//                     <div className="mb-1 text-xs text-slate-500">Status</div>
//                     <span
//                       className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
//                         selectedBookingDetails.status === "completed"
//                           ? "bg-[#DDF3EA] text-[#1B6B4B]"
//                           : selectedBookingDetails.status === "cancelled"
//                           ? "bg-[#FBE0E0] text-[#9B2C2C]"
//                           : "bg-[#E3EDFB] text-[#1F4E8C]"
//                       }`}
//                     >
//                       {selectedBookingDetails.status || "booked"}
//                     </span>
//                   </div>
//                 </div>
//               </div>
//             )}
//           </ModalShell>
//         )}
//       </main>
//     </div>
//   );
// };

// const INPUT_CLS =
//   "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#12263A] placeholder:text-slate-400 focus:border-[#0F8B8D]";

// const Field = ({ label, required, children }) => (
//   <label className="block">
//     <span className="mb-1.5 block text-xs font-semibold text-slate-600">
//       {label}
//       {required && <span className="ml-0.5 text-[#C23B3B]">*</span>}
//     </span>
//     {children}
//   </label>
// );

// const ModalShell = ({ title, subtitle, icon, onClose, footer, children, size = "lg" }) => (
//   <div
//     className="slots-ui fixed inset-0 z-[60] flex items-center justify-center bg-[#0B1A2A]/60 p-4 backdrop-blur-[2px]"
//     onMouseDown={(e) => {
//       if (e.target === e.currentTarget) onClose();
//     }}
//     role="dialog"
//     aria-modal="true"
//     aria-label={title}
//   >
//     <div
//       className={`slots-modal flex max-h-[92vh] w-full flex-col overflow-hidden rounded-2xl bg-white text-[#12263A] shadow-2xl ${
//         size === "sm" ? "max-w-md" : "max-w-xl"
//       }`}
//     >
//       <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
//         <div className="flex items-start gap-3">
//           <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E3F3F3] text-[#0F8B8D]">
//             {icon}
//           </div>
//           <div>
//             <h3 className="disp text-lg font-bold leading-tight">{title}</h3>
//             {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
//           </div>
//         </div>
//         <button
//           type="button"
//           onClick={onClose}
//           aria-label="Close"
//           className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
//         >
//           <X className="h-5 w-5" />
//         </button>
//       </div>
//       <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
//       <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3">
//         {footer}
//       </div>
//     </div>
//   </div>
// );

// const ShiftSection = ({ icon, iconTone, title, range, count, children }) => (
//   <div>
//     <div className="mb-3 flex items-center gap-3">
//       <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${iconTone}`}>{icon}</div>
//       <h3 className="disp text-lg font-bold">{title}</h3>
//       <span className="hidden text-sm text-slate-500 sm:inline">{range}</span>
//       <div className="h-px flex-1 bg-slate-200" />
//       <span className="text-sm font-semibold text-slate-500">{count} slots</span>
//     </div>
//     <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8">
//       {children}
//     </div>
//   </div>
// );

// const SlotCard = ({
//   slot,
//   showDate,
//   getDoctorName,
//   getDoctorSpecialization,
//   onToggleStatus,
//   onDelete,
//   onViewBooking
// }) => {
//   const isAvailable = slot.status === "available";
//   const isBooked = slot.status === "booked";
//   const isBlocked = slot.status === "blocked";
//   const isBreak = slot.type === "break";

//   const doctorName = getDoctorName(slot);
//   const doctorSpecialization = getDoctorSpecialization(slot);

//   const [timeMain, timeSuffix] = String(slot.startTime || "").split(" ");

//   const tone = isBooked
//     ? {
//         border: "border-[#EBCB85]",
//         bg: "bg-gradient-to-br from-[#FFF8E6] to-white",
//         time: "text-[#7A4F00]",
//         dot: "bg-[#D98E04]",
//         label: "Booked",
//         labelCls: "text-[#8A5A00]"
//       }
//     : isBlocked
//     ? {
//         border: "border-slate-200",
//         bg: "bg-slate-50",
//         time: "text-slate-400",
//         dot: "bg-[#9AA5B1]",
//         label: "Blocked",
//         labelCls: "text-slate-500"
//       }
//     : isBreak
//     ? {
//         border: "border-[#D9CFF3]",
//         bg: "bg-[#F6F3FD]",
//         time: "text-[#4F3A91]",
//         dot: "bg-[#7A5AC8]",
//         label: "Break",
//         labelCls: "text-[#4F3A91]"
//       }
//     : {
//         border: "border-[#CDE9E9]",
//         bg: "bg-gradient-to-br from-[#F0FAFA] to-white",
//         time: "text-[#0B5E60]",
//         dot: "bg-[#0F8B8D]",
//         label: "Open",
//         labelCls: "text-[#0B6B6D]"
//       };

//   return (
//     <div
//       onClick={() => {
//         if (isBooked) onViewBooking();
//       }}
//       style={
//         isBlocked
//           ? {
//               backgroundImage:
//                 "repeating-linear-gradient(135deg, transparent 0 7px, rgba(154,165,177,.13) 7px 8px)"
//             }
//           : undefined
//       }
//       className={`group relative overflow-hidden rounded-2xl border ${tone.border} ${tone.bg} px-3 pb-2.5 pt-2.5 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md ${
//         isBooked ? "cursor-pointer" : ""
//       }`}
//     >
//       <div className="flex items-center justify-between gap-1">
//         <span className={`inline-flex items-center gap-1 text-[10px] font-bold ${tone.labelCls}`}>
//           <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} />
//           {tone.label}
//         </span>
//         {!isBreak && (
//           <span className="inline-flex items-center rounded-md bg-white/80 px-1.5 py-px text-[10px] font-bold text-[#12263A] ring-1 ring-slate-200/70">
//             <IndianRupee className="h-2.5 w-2.5" />
//             {slot.consultationFee !== undefined ? slot.consultationFee : 300}
//           </span>
//         )}
//       </div>

//       <div className="mt-1.5 flex items-baseline gap-1">
//         <span className={`disp text-[22px] font-bold leading-none ${tone.time}`}>{timeMain}</span>
//         <span className={`text-[10px] font-bold ${tone.time} opacity-70`}>{timeSuffix}</span>
//       </div>
//       <div className="mt-0.5 text-[10px] tabular-nums text-slate-500">
//         to {slot.endTime}
//         {slot.duration ? ` · ${slot.duration}m` : ""}
//         {showDate && slot.date ? ` · ${formatDateToDDMMYYYY(slot.date)}` : ""}
//       </div>

//       {isBooked && slot.patientName ? (
//         <div className="mt-1.5 flex items-center gap-1 truncate rounded-md bg-white/80 px-1.5 py-1 text-[10px] font-semibold text-[#6E4700] ring-1 ring-[#EBCB85]/60">
//           <User className="h-3 w-3 shrink-0" />
//           <span className="truncate">{slot.patientName}</span>
//         </div>
//       ) : (
//         doctorName && (
//           <div className="mt-1.5 truncate text-[10px] text-slate-500" title={`${doctorName}${doctorSpecialization ? `, ${doctorSpecialization}` : ""}`}>
//             <span className="font-semibold text-slate-600">{doctorName}</span>
//           </div>
//         )
//       )}

//       {!isBreak && (
//         <div className="mt-2 flex items-center gap-1">
//           {isBooked && (
//             <button
//               type="button"
//               onClick={(e) => {
//                 e.stopPropagation();
//                 onViewBooking();
//               }}
//               className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#12263A] py-1 text-[10px] font-semibold text-white hover:bg-[#1B3550]"
//             >
//               <Eye className="h-3 w-3" />
//               View
//             </button>
//           )}
//           {isBlocked && (
//             <button
//               type="button"
//               onClick={(e) => {
//                 e.stopPropagation();
//                 onToggleStatus();
//               }}
//               className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white py-1 text-[10px] font-semibold text-slate-700 hover:bg-slate-50"
//             >
//               <Unlock className="h-3 w-3" />
//               Unblock
//             </button>
//           )}
//           {isAvailable && (
//             <button
//               type="button"
//               title="Block this slot"
//               aria-label="Block this slot"
//               onClick={(e) => {
//                 e.stopPropagation();
//                 onToggleStatus();
//               }}
//               className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-white py-1 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 hover:text-slate-800"
//             >
//               <Lock className="h-3 w-3" />
//               Block
//             </button>
//           )}
//           <button
//             type="button"
//             title="Delete slot"
//             aria-label="Delete slot"
//             onClick={(e) => {
//               e.stopPropagation();
//               onDelete();
//             }}
//             className="rounded-lg bg-white p-1 text-slate-400 ring-1 ring-slate-200 hover:bg-[#FDF2F2] hover:text-[#C23B3B] hover:ring-[#F0C4C4]"
//           >
//             <Trash2 className="h-3 w-3" />
//           </button>
//         </div>
//       )}
//     </div>
//   );
// };

// export default AppointmentSlots;










// import React, { useState, useEffect, useMemo, useRef } from "react";
// import axios from "axios";
// import { API_BASE_URL } from "../config";
// import {
//   Clock,
//   Calendar,
//   Plus,
//   Trash2,
//   CheckCircle2,
//   XCircle,
//   Coffee,
//   Sparkles,
//   RefreshCw,
//   Search,
//   Filter,
//   Users,
//   Sun,
//   Moon,
//   User,
//   Stethoscope,
//   ChevronDown,
//   Eye,
//   Phone,
//   MapPin,
//   FileText,
//   CreditCard,
//   Activity,
//   PieChart,
//   Check,
//   CalendarDays,
//   ChevronLeft,
//   ChevronRight,
//   X,
//   Lock,
//   Unlock,
//   IndianRupee,
//   Repeat,
//   RotateCcw
// } from "lucide-react";
// import {
//   FaUserMd,
//   FaCalendarCheck,
//   FaClock,
//   FaTimes,
//   FaRupeeSign,
//   FaCheckCircle,
//   FaRegCalendarAlt,
//   FaPlus,
//   FaTrashAlt,
//   FaEye,
//   FaUserInjured,
//   FaSort,
//   FaSortAmountDown,
//   FaSortAmountUp
// } from "react-icons/fa";
// import {
//   FiUsers,
//   FiUserCheck,
//   FiClock,
//   FiFilter,
//   FiTrash2,
//   FiPlus,
//   FiRefreshCw,
//   FiCheckCircle,
//   FiXCircle,
//   FiCalendar,
//   FiSun,
//   FiMoon,
//   FiCoffee,
//   FiAlertCircle,
//   FiChevronDown,
//   FiChevronUp,
//   FiDownload,
//   FiEdit2
// } from "react-icons/fi";
// import "./EmployeeDashboard.css";
// import "./EmployeeLeaves.css";

// // Time Helper Utilities
// const timeToMinutes = (timeStr) => {
//   if (!timeStr) return 0;
//   const parts = timeStr.trim().split(":");
//   const h = parseInt(parts[0], 10) || 0;
//   const m = parseInt(parts[1], 10) || 0;
//   return h * 60 + m;
// };

// const minutesTo12Hour = (mins) => {
//   let h = Math.floor(mins / 60);
//   const m = mins % 60;
//   const ampm = h >= 12 ? "PM" : "AM";
//   h = h % 12;
//   h = h ? h : 12;
//   const strH = String(h).padStart(2, "0");
//   const strM = String(m).padStart(2, "0");
//   return `${strH}:${strM} ${ampm}`;
// };

// const minutesTo24Hour = (mins) => {
//   const h = Math.floor(mins / 60);
//   const m = mins % 60;
//   return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
// };

// const DAYS_OF_WEEK = [
//   "All",
//   "Monday",
//   "Tuesday",
//   "Wednesday",
//   "Thursday",
//   "Friday",
//   "Saturday",
//   "Sunday"
// ];

// const formatDateToDDMMYYYY = (dateString) => {
//   if (!dateString) return "N/A";
//   try {
//     const date = new Date(dateString);
//     if (isNaN(date.getTime())) return "N/A";
//     const day = String(date.getDate()).padStart(2, "0");
//     const month = String(date.getMonth() + 1).padStart(2, "0");
//     const year = date.getFullYear();
//     return `${day}/${month}/${year}`;
//   } catch (error) {
//     return "N/A";
//   }
// };

// const getDayNameFromDate = (dateStr) => {
//   if (!dateStr) return "";
//   const d = new Date(dateStr + "T00:00:00");
//   if (isNaN(d.getTime())) return "";
//   return d.toLocaleDateString("en-US", { weekday: "long" });
// };

// // ✅ Helper: aaj ki local date (YYYY-MM-DD) — UTC nahi, IST/local hi
// const getTodayStr = () => {
//   const n = new Date();
//   return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(
//     n.getDate()
//   ).padStart(2, "0")}`;
// };

// // ✅ Helper: enumerate date strings (YYYY-MM-DD) between two dates inclusive
// const enumerateDateRange = (startStr, endStr) => {
//   if (!startStr || !endStr) return [];
//   const start = new Date(startStr + "T00:00:00");
//   const end = new Date(endStr + "T00:00:00");
//   if (isNaN(start.getTime()) || isNaN(end.getTime())) return [];
//   if (end < start) return [];
//   const out = [];
//   for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
//     const yyyy = d.getFullYear();
//     const mm = String(d.getMonth() + 1).padStart(2, "0");
//     const dd = String(d.getDate()).padStart(2, "0");
//     out.push(`${yyyy}-${mm}-${dd}`);
//   }
//   return out;
// };

// const AppointmentSlots = () => {
//   const todayStr = getTodayStr();

//   // 🩺 DOCTOR LOGIN: role "Doctor" ho to sirf usi doctor ke slots dikhenge
//   const userRole = localStorage.getItem("userRole");
//   const doctorLoginData = (() => {
//     try {
//       return JSON.parse(localStorage.getItem("employeeData") || localStorage.getItem("userData") || "{}") || {};
//     } catch (e) { return {}; }
//   })();
//   const isDoctorUser =
//     userRole === "employee" &&
//     String(doctorLoginData.role || "").toLowerCase().includes("doctor");
//   const loggedInDoctorName = doctorLoginData.name || localStorage.getItem("employeeName") || "";
//   // spelling ka thoda fark (Vamsi / Vamshi, Dr / DR.) ignore karne ke liye naam ko "sound" form me badalta hai
//   const normalizeDoctorName = (n) =>
//     String(n || "")
//       .toLowerCase()
//       .replace(/\bdr\b\.?/g, " ")
//       .replace(/[^a-z\s]/g, " ")
//       .split(/\s+/)
//       .filter(Boolean)
//       .map((w) => w.replace(/h/g, "").replace(/y/g, "i").replace(/(.)\1+/g, "$1"))
//       .sort()
//       .join(" ");
//   const isOwnDoctorSlot = (slot) => {
//     const slotDoctorName =
//       (slot.doctorId && typeof slot.doctorId === "object" && slot.doctorId.name) ||
//       slot.doctorName ||
//       "";
//     const a = normalizeDoctorName(slotDoctorName);
//     return a !== "" && a === normalizeDoctorName(loggedInDoctorName);
//   };
//   const keepOwnSlots = (list) => (isDoctorUser ? list.filter(isOwnDoctorSlot) : list);
//   // 🩺 DOCTOR LOGIC END

//   const slotsReqId = useRef(0); // purane (stale) API response ko ignore karne ke liye
// const deletingSlotIdsRef = useRef(new Set()); // double-click delete protection
//   const [slots, setSlots] = useState([]);
//   const [selectedDoctorId, setSelectedDoctorId] = useState(null);
//   const [loading, setLoading] = useState(false);

//   const [shiftFilter, setShiftFilter] = useState("All");
//   const [statusFilter, setStatusFilter] = useState("All");
//   const [searchQuery, setSearchQuery] = useState("");
//   const [selectedDay, setSelectedDay] = useState(getDayNameFromDate(todayStr) || "Monday");
//   const [selectedDate, setSelectedDate] = useState(todayStr); // ✅ default = aaj ki date

//   const [showShiftDropdown, setShowShiftDropdown] = useState(false);
//   const [showStatusDropdown, setShowStatusDropdown] = useState(false);
//   const shiftFilterRef = useRef(null);
//   const statusFilterRef = useRef(null);

//   const [showAddModal, setShowAddModal] = useState(false);
//   const [showBookModal, setShowBookModal] = useState(false);
//   const [selectedSlotForBook, setSelectedSlotForBook] = useState(null);
//   const [patientNameInput, setPatientNameInput] = useState("");
//   const [patientPhoneInput, setPatientPhoneInput] = useState("");

//   const [showBookingDetailsModal, setShowBookingDetailsModal] = useState(false);
//   const [selectedBookingDetails, setSelectedBookingDetails] = useState(null);
//   const [bookingDetailsLoading, setBookingDetailsLoading] = useState(false);

//   const [doctors, setDoctors] = useState([]);
//   const [doctorsLoading, setDoctorsLoading] = useState(false);

//   const [newSlotDoctor, setNewSlotDoctor] = useState("");
//   const [newSlotDays, setNewSlotDays] = useState([]);
//   // ✅ Bulk date range
//   const [newSlotStartDate, setNewSlotStartDate] = useState("");
//   const [newSlotEndDate, setNewSlotEndDate] = useState("");
//   const [newSlotStartTime, setNewSlotStartTime] = useState("09:00");
//   const [newSlotEndTime, setNewSlotEndTime] = useState("09:20");
//   const [newSlotGap, setNewSlotGap] = useState(5);
//   const [newSlotShift, setNewSlotShift] = useState("Morning Shift");
//   const [newSlotConsultationFee, setNewSlotConsultationFee] = useState(300);
//   const [newSlotDuration, setNewSlotDuration] = useState(20);
//   const [generatingSlots, setGeneratingSlots] = useState(false);

//   const [toast, setToast] = useState(null);

//   const showToast = (message, type = "success") => {
//     setToast({ message, type });
//     setTimeout(() => setToast(null), 4000);
//   };

//   useEffect(() => {
//     const handleClickOutside = (e) => {
//       if (shiftFilterRef.current && !shiftFilterRef.current.contains(e.target)) {
//         setShowShiftDropdown(false);
//       }
//       if (statusFilterRef.current && !statusFilterRef.current.contains(e.target)) {
//         setShowStatusDropdown(false);
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   useEffect(() => {
//     fetchDoctors();
//   }, []);

//   // ✅ Date change hote hi us date ke slots API se laao (default: aaj)
//   useEffect(() => {
//     fetchSlots(selectedDate);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [selectedDate]);

//   const fetchDoctors = async () => {
//     setDoctorsLoading(true);
//     try {
//       const res = await axios.get(`${API_BASE_URL}/doctors/getalldoctors`);
//       if (res.data && res.data.success) {
//         setDoctors(res.data.data || []);
//       } else {
//         setDoctors([]);
//       }
//     } catch (err) {
//       console.error("Error fetching doctors:", err);
//       setDoctors([]);
//     } finally {
//       setDoctorsLoading(false);
//     }
//   };

//   // dateParam ho to sirf us date ke slots, warna (date clear) sabhi slots
//   const fetchSlots = async (dateParam = selectedDate) => {
//     const reqId = ++slotsReqId.current;
//     setLoading(true);
//     try {
//       const params = {};

//       // ✅ DEFAULT TODAY: agar date aaj ki hai (ya blank) to backend hi today filter kare
//       if (!dateParam) {
//         params.today = "true";
//       } else if (dateParam === todayStr) {
//         params.today = "true";
//       } else {
//         params.date = dateParam;
//       }

//       const slotsRes = await axios.get(`${API_BASE_URL}/appointment-slots`, { params });
//       if (reqId !== slotsReqId.current) return; // naya request aa chuka hai
//       if (slotsRes && slotsRes.data && slotsRes.data.success) {
//         const slotsData = keepOwnSlots(slotsRes.data.slots || []);
//         setSlots(slotsData);
//       } else {
//         setSlots([]);
//       }
//     } catch (error) {
//       if (reqId !== slotsReqId.current) return;
//       console.error("Error fetching slots:", error);
//       setSlots([]);
//     } finally {
//       if (reqId === slotsReqId.current) setLoading(false);
//     }
//   };

//  const fetchBookingDetails = async (slot) => {
//   if (!slot) return;

//   const buildFromSlot = () => ({
//     patientName: slot.patientName || "N/A",
//     patientPhone: slot.patientPhone || "N/A",
//     patientAge: slot.patientAge || "N/A",
//     patientGender: slot.patientGender || "Male",
//     patientAddress: slot.patientAddress || "N/A",
//     dayOfWeek: slot.dayOfWeek || "N/A",
//     appointmentDate: slot.date || "N/A",
//     startTime: slot.startTime || "N/A",
//     endTime: slot.endTime || "N/A",
//     doctorName:
//       (slot.doctorId && typeof slot.doctorId === "object" && slot.doctorId.name) ||
//       slot.doctorName ||
//       "N/A",
//     doctorSpecialization:
//       (slot.doctorId && typeof slot.doctorId === "object" && slot.doctorId.specialization) ||
//       slot.doctorSpecialization ||
//       "",
//     purpose: slot.purpose || "General Consultation",
//     consultationFee: slot.consultationFee || 300,
//     paymentStatus: slot.paymentStatus || "Pending",
//     status: slot.status || "booked",
//     bookingData: null,
//     slotData: slot
//   });

//   // ✅ Popup TURANT kholo slot data ke saath — API fail ho to bhi popup dikhega
//   setSelectedBookingDetails(buildFromSlot());
//   setShowBookingDetailsModal(true);

//   if (!slot._id) {
//     setBookingDetailsLoading(false);
//     return;
//   }

//   setBookingDetailsLoading(true);
//   try {
//     const res = await axios.get(`${API_BASE_URL}/appointment-slots/getallbookings`);

//     if (res && res.data && res.data.success) {
//       const bookings = res.data.bookings || [];
//       const booking = bookings.find((b) => {
//         if (b.slotId === slot._id || b.slotId === slot.slotId) return true;
//         if (b.slotDetails) {
//           const sd = b.slotDetails;
//           if (sd.startTime === slot.startTime && sd.dayOfWeek === slot.dayOfWeek) return true;
//           if (sd.date === slot.date && sd.startTime === slot.startTime) return true;
//         }
//         return false;
//       });

//       if (booking) {
//         const slotDetails = booking.slotDetails || {};
//         setSelectedBookingDetails({
//           patientName: booking.patientName || slot.patientName || "N/A",
//           patientPhone: booking.patientPhone || slot.patientPhone || "N/A",
//           patientAge: booking.patientAge || slot.patientAge || "N/A",
//           patientGender: booking.patientGender || slot.patientGender || "N/A",
//           patientAddress: booking.patientAddress || slot.patientAddress || "N/A",
//           dayOfWeek: slotDetails.dayOfWeek || booking.dayOfWeek || slot.dayOfWeek || "N/A",
//           appointmentDate: slotDetails.date || booking.date || slot.date || "N/A",
//           startTime: slotDetails.startTime || booking.startTime || slot.startTime || "N/A",
//           endTime: slotDetails.endTime || booking.endTime || slot.endTime || "N/A",
//           doctorName: slotDetails.doctorName || booking.doctorName || slot.doctorName || "N/A",
//           doctorSpecialization:
//             slotDetails.doctorSpecialization ||
//             booking.doctorSpecialization ||
//             slot.doctorSpecialization ||
//             "",
//           purpose: booking.purpose || slot.purpose || "General Consultation",
//           consultationFee: booking.consultationFee || slot.consultationFee || 300,
//           paymentStatus: booking.paymentStatus || slot.paymentStatus || "Pending",
//           status: booking.status || slot.status || "booked",
//           bookingData: booking,
//           slotData: slot
//         });
//       }
//       // else: slot data hi rehne do (already shown) — koi error toast nahi
//     }
//     // else: success=false → slot data hi rehne do
//   } catch (error) {
//     console.error("Error fetching booking details:", error);
//     // slot data hi rehne do — popup already khula hai
//   } finally {
//     setBookingDetailsLoading(false);
//   }
// };
//   const handleToggleStatus = async (slot) => {
//     if (slot.type === "break") return;

//     let newStatus = "available";
//     if (slot.status === "available") newStatus = "blocked";
//     else if (slot.status === "blocked") newStatus = "available";
//     else if (slot.status === "booked") {
//       await fetchBookingDetails(slot);
//       return;
//     }

//     setSlots((prev) =>
//       prev.map((s) => (s.slotId === slot.slotId ? { ...s, status: newStatus, patientName: "" } : s))
//     );

//     try {
//       if (slot._id && !slot._id.startsWith("local_")) {
//         await axios
//           .put(`${API_BASE_URL}/appointment-slots/${slot._id}`, {
//             status: newStatus
//           })
//           .catch(() => null);
//       }
//       showToast(`Slot status changed to '${newStatus}'`, "info");
//     } catch (e) {
//       console.error("Error updating slot status:", e);
//       fetchSlots();
//     }
//   };

//   const handleConfirmBooking = async () => {
//     if (!patientNameInput.trim()) {
//       showToast("Please enter patient name", "error");
//       return;
//     }

//     if (!selectedSlotForBook) return;

//     const updated = {
//       status: "booked",
//       patientName: patientNameInput,
//       patientPhone: patientPhoneInput
//     };

//     setSlots((prev) =>
//       prev.map((s) => (s.slotId === selectedSlotForBook.slotId ? { ...s, ...updated } : s))
//     );

//     try {
//       if (selectedSlotForBook._id && !selectedSlotForBook._id.startsWith("local_")) {
//         await axios
//           .put(`${API_BASE_URL}/appointment-slots/${selectedSlotForBook._id}`, updated)
//           .catch(() => null);
//       }
//       showToast(`Booked appointment for ${patientNameInput}!`, "success");
//     } catch (e) {
//       console.error("Error booking slot:", e);
//       fetchSlots();
//     } finally {
//       setShowBookModal(false);
//       setPatientNameInput("");
//       setPatientPhoneInput("");
//       setSelectedSlotForBook(null);
//     }
//   };

//  const handleDeleteSlot = async (slotId, _id) => {
//   if (deletingSlotIdsRef.current.has(slotId)) return;
//   if (!window.confirm("Are you sure you want to delete this appointment slot?")) return;

//   const cleanId = _id ? String(_id).trim() : "";

//   // 🔍 Debug — F12 console me check karo
//   console.log("🗑️ Delete →", {
//     slotIdInUI: slotId,
//     _idFromUI: _id,
//     sendingToAPI: cleanId
//   });

//   if (!cleanId || cleanId.startsWith("local_")) {
//     setSlots((prev) => prev.filter((s) => s.slotId !== slotId));
//     showToast("Slot removed", "info");
//     return;
//   }

//   deletingSlotIdsRef.current.add(slotId);

//   try {
//     const res = await axios.delete(`${API_BASE_URL}/appointment-slots/${cleanId}`);

//     if (res?.data?.success) {
//       setSlots((prev) => prev.filter((s) => s.slotId !== slotId));
//       showToast("Slot deleted successfully", "success");
//     } else {
//       showToast(res?.data?.message || "Failed to delete slot", "error");
//       fetchSlots();
//     }
//   } catch (e) {
//     const status = e?.response?.status;
//     const data = e?.response?.data;
//     console.error("❌ Delete failed:", data || e.message);

//     if (status === 404) {
//       // DB me slot hai hi nahi → UI se hatao + refetch karo accurate state ke liye
//       setSlots((prev) => prev.filter((s) => s.slotId !== slotId));
//       showToast("Ye slot DB me nahi hai — list refresh ho rahi hai", "info");

//       if (data?.debug?.sampleIds?.length) {
//         console.warn("Backend me available IDs:", data.debug.sampleIds);
//       }
//       fetchSlots();
//     } else {
//       showToast(data?.message || e.message || "Delete failed", "error");
//       fetchSlots();
//     }
//   } finally {
//     deletingSlotIdsRef.current.delete(slotId);
//   }
// };
//   const toggleDaySelection = (day) => {
//     setNewSlotDays((prev) =>
//       prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
//     );
//   };

//   // ✅ UPDATED: Bulk slot creation — single POST call to `/appointment-slots` with `{ slots: [...] }`
//   const handleAddCustomSlot = async () => {
//     if (!newSlotDoctor) {
//       showToast("Please select a doctor", "error");
//       return;
//     }

//     // Determine list of dates (bulk) OR list of recurring days
//     let datesToUse = [];
//     let daysToUse = [];

//     if (newSlotStartDate && newSlotEndDate) {
//       const range = enumerateDateRange(newSlotStartDate, newSlotEndDate);
//       if (range.length === 0) {
//         showToast("Invalid date range (end must be ≥ start)", "error");
//         return;
//       }
//       if (range.length > 90) {
//         showToast("Date range too large. Max 90 days allowed.", "error");
//         return;
//       }
//       datesToUse = range;
//     } else if (newSlotStartDate && !newSlotEndDate) {
//       datesToUse = [newSlotStartDate];
//     } else if (!newSlotStartDate && newSlotEndDate) {
//       showToast("Please select a Start Date first", "error");
//       return;
//     } else {
//       daysToUse = newSlotDays;
//     }

//     if (datesToUse.length === 0 && daysToUse.length === 0) {
//       showToast("Please select a date range or at least one day", "error");
//       return;
//     }

//     const sStartMins = timeToMinutes(newSlotStartTime);
//     const sEndMins = timeToMinutes(newSlotEndTime);

//     if (sEndMins <= sStartMins) {
//       showToast("End time must be after start time", "error");
//       return;
//     }

//     const selectedDoctor = doctors.find((d) => d._id === newSlotDoctor);
//     if (!selectedDoctor) {
//       showToast("Selected doctor not found", "error");
//       return;
//     }

//     const allNewSlots = [];

//     // ✅ Bulk generation across each date
//     if (datesToUse.length > 0) {
//       for (const dateStr of datesToUse) {
//         const dayName = getDayNameFromDate(dateStr);
//         let curr = sStartMins;
//         let slotIdx = 1;

//         while (curr + newSlotDuration <= sEndMins) {
//           const sStart = curr;
//           const sEnd = curr + newSlotDuration;

//           allNewSlots.push({
//             dayOfWeek: dayName,
//             date: dateStr,
//             startTime: minutesTo12Hour(sStart),
//             endTime: minutesTo12Hour(sEnd),
//             startTime24: minutesTo24Hour(sStart),
//             endTime24: minutesTo24Hour(sEnd),
//             duration: newSlotDuration,
//             gap: newSlotGap || 0,
//             shift: newSlotShift,
//             type: "op",
//             status: "available",
//             consultationFee: newSlotConsultationFee,
//             doctorId: selectedDoctor._id,
//             doctorName: selectedDoctor.name,
//             doctorSpecialization: selectedDoctor.specialization,
//             slotNumber: slotIdx++
//           });

//           curr = sEnd + (newSlotGap || 0);
//         }
//       }
//     } else {
//       // Recurring-day mode
//       for (const day of daysToUse) {
//         let curr = sStartMins;
//         let slotIdx = 1;

//         while (curr + newSlotDuration <= sEndMins) {
//           const sStart = curr;
//           const sEnd = curr + newSlotDuration;

//           allNewSlots.push({
//             dayOfWeek: day,
//             startTime: minutesTo12Hour(sStart),
//             endTime: minutesTo12Hour(sEnd),
//             startTime24: minutesTo24Hour(sStart),
//             endTime24: minutesTo24Hour(sEnd),
//             duration: newSlotDuration,
//             gap: newSlotGap || 0,
//             shift: newSlotShift,
//             type: "op",
//             status: "available",
//             consultationFee: newSlotConsultationFee,
//             doctorId: selectedDoctor._id,
//             doctorName: selectedDoctor.name,
//             doctorSpecialization: selectedDoctor.specialization,
//             slotNumber: slotIdx++
//           });

//           curr = sEnd + (newSlotGap || 0);
//         }
//       }
//     }

//     if (allNewSlots.length === 0) {
//       showToast("No slots could be generated in the given time range", "error");
//       return;
//     }

//     setGeneratingSlots(true);
//     try {
//       // ✅ SINGLE bulk request — same endpoint `/appointment-slots`
//       const res = await axios.post(`${API_BASE_URL}/appointment-slots`, {
//         slots: allNewSlots
//       });

//       const data = res?.data || {};
//       const created = data.created || [];
//       const skipped = data.skipped || [];
//       const createdCount = data.createdCount ?? created.length;
//       const skippedCount = data.skippedCount ?? skipped.length;

//       if (createdCount > 0) {
//         setSlots((prev) => [...prev, ...keepOwnSlots(created)]);

//         let rangeInfo = "";
//         if (datesToUse.length > 0) {
//           if (datesToUse.length === 1) {
//             rangeInfo = `on ${formatDateToDDMMYYYY(datesToUse[0])}`;
//           } else {
//             rangeInfo = `from ${formatDateToDDMMYYYY(datesToUse[0])} to ${formatDateToDDMMYYYY(
//               datesToUse[datesToUse.length - 1]
//             )} (${datesToUse.length} days)`;
//           }
//         } else {
//           rangeInfo = `on ${daysToUse.length} day(s)`;
//         }

//         const skipMsg =
//           skippedCount > 0 ? ` • ${skippedCount} skipped (duplicate/invalid)` : "";

//         showToast(
//           `Added ${createdCount} slots for ${selectedDoctor.name} ${rangeInfo}${skipMsg}`,
//           skippedCount > 0 && createdCount === 0 ? "error" : "success"
//         );
//       } else {
//         showToast(
//           skippedCount > 0
//             ? `No slots created — ${skippedCount} skipped (all duplicates)`
//             : "Failed to create slots. Please try again.",
//           "error"
//         );
//       }

//       // Reset form & close modal
//       setShowAddModal(false);
//       setNewSlotDoctor("");
//       setNewSlotDays([]);
//       setNewSlotStartDate("");
//       setNewSlotEndDate("");
//       setNewSlotStartTime("09:00");
//       setNewSlotEndTime("09:20");
//       setNewSlotGap(5);
//       setNewSlotShift("Morning Shift");
//       setNewSlotConsultationFee(300);
//       setNewSlotDuration(20);
//     } catch (e) {
//       console.error("Error adding slots:", e);
//       showToast(
//         e?.response?.data?.message || "Error adding slots. Please try again.",
//         "error"
//       );
//     } finally {
//       setGeneratingSlots(false);
//     }
//   };

//   const uniqueDoctors = useMemo(() => {
//     const doctorMap = new Map();
//     slots.forEach((slot) => {
//       if (slot.doctorId && typeof slot.doctorId === "object") {
//         const doc = slot.doctorId;
//         if (!doctorMap.has(doc._id)) {
//           doctorMap.set(doc._id, doc);
//         }
//       } else if (slot.doctorId && typeof slot.doctorId === "string") {
//         if (!doctorMap.has(slot.doctorId)) {
//           doctorMap.set(slot.doctorId, {
//             _id: slot.doctorId,
//             name: slot.doctorName || "Unknown Doctor"
//           });
//         }
//       }
//     });
//     return Array.from(doctorMap.values());
//   }, [slots]);

//   // 🩺 Doctor login: apna doctor chip auto-select karo taaki wo active dikhe
//   useEffect(() => {
//     if (isDoctorUser && uniqueDoctors.length === 1 && selectedDoctorId !== uniqueDoctors[0]._id) {
//       setSelectedDoctorId(uniqueDoctors[0]._id);
//     }
//   }, [isDoctorUser, uniqueDoctors, selectedDoctorId]);

//   const selectedDoctorSlots = useMemo(() => {
//     if (!selectedDoctorId) return [];
//     return slots.filter((s) => {
//       const slotDoctorId = typeof s.doctorId === "object" ? s.doctorId?._id : s.doctorId;
//       return slotDoctorId === selectedDoctorId && s.type !== "break";
//     });
//   }, [slots, selectedDoctorId]);

//   const doctorStatusStats = useMemo(() => {
//     const total = selectedDoctorSlots.length;
//     const booked = selectedDoctorSlots.filter((s) => s.status === "booked").length;
//     const available = selectedDoctorSlots.filter((s) => s.status === "available").length;
//     const blocked = selectedDoctorSlots.filter((s) => s.status === "blocked").length;
//     return { total, booked, available, blocked };
//   }, [selectedDoctorSlots]);

//   const filteredByDoctor = useMemo(() => {
//     if (selectedDoctorId) {
//       return slots.filter((s) => {
//         const slotDoctorId = typeof s.doctorId === "object" ? s.doctorId?._id : s.doctorId;
//         return slotDoctorId === selectedDoctorId;
//       });
//     }
//     return slots;
//   }, [slots, selectedDoctorId]);

//   const currentDaySlots = useMemo(() => {
//     let base = filteredByDoctor;

//     if (selectedDate) {
//       base = base.filter((s) => s.date === selectedDate);
//     } else if (selectedDay !== "All") {
//       base = base.filter(
//         (s) =>
//           (!s.date || s.date === "") &&
//           s.dayOfWeek?.toLowerCase() === selectedDay.toLowerCase()
//       );
//     }
//     return base;
//   }, [filteredByDoctor, selectedDay, selectedDate]);

//   const filteredSlots = useMemo(() => {
//     return currentDaySlots.filter((slot) => {
//       if (shiftFilter !== "All") {
//         if (shiftFilter === "Morning" && !slot.shift?.toLowerCase().includes("morning"))
//           return false;
//         if (shiftFilter === "Evening" && !slot.shift?.toLowerCase().includes("evening"))
//           return false;
//         if (shiftFilter === "Break" && slot.type !== "break") return false;
//       }
//       if (statusFilter !== "All" && slot.status !== statusFilter) return false;
//       if (searchQuery.trim()) {
//         const query = searchQuery.toLowerCase();
//         const matchTime =
//           (slot.startTime || "").toLowerCase().includes(query) ||
//           (slot.endTime || "").toLowerCase().includes(query);
//         const matchPatient = (slot.patientName || "").toLowerCase().includes(query);
//         const matchStatus = (slot.status || "").toLowerCase().includes(query);
//         const doctorName = slot.doctorId?.name || slot.doctorName || "";
//         const matchDoctor = doctorName.toLowerCase().includes(query);
//         if (!matchTime && !matchPatient && !matchStatus && !matchDoctor) return false;
//       }
//       return true;
//     });
//   }, [currentDaySlots, shiftFilter, statusFilter, searchQuery]);

//   const stats = useMemo(() => {
//     const totalSlotsCount = slots.filter((s) => s.type !== "break").length;
//     const dayTotalSlots = currentDaySlots.filter((s) => s.type !== "break").length;
//     const dayAvailableSlots = currentDaySlots.filter(
//       (s) => s.status === "available" && s.type !== "break"
//     ).length;
//     const dayBookedSlots = currentDaySlots.filter((s) => s.status === "booked").length;
//     const dayBlockedSlots = currentDaySlots.filter((s) => s.status === "blocked").length;

//     const opTotalMins = currentDaySlots
//       .filter((s) => s.type !== "break")
//       .reduce((acc, curr) => acc + (curr.duration || 20), 0);
//     const opHoursStr = (opTotalMins / 60).toFixed(1);

//     let dateTotal = 0,
//       dateBooked = 0,
//       dateAvailable = 0,
//       dateBlocked = 0;
//     if (selectedDate) {
//       const dateSlots = filteredByDoctor.filter(
//         (s) => s.type !== "break" && s.date === selectedDate
//       );
//       dateTotal = dateSlots.length;
//       dateBooked = dateSlots.filter((s) => s.status === "booked").length;
//       dateAvailable = dateSlots.filter((s) => s.status === "available").length;
//       dateBlocked = dateSlots.filter((s) => s.status === "blocked").length;
//     }

//     return {
//       totalSlotsCount,
//       dayTotalSlots,
//       dayAvailableSlots,
//       dayBookedSlots,
//       dayBlockedSlots,
//       opHoursStr,
//       dateTotal,
//       dateBooked,
//       dateAvailable,
//       dateBlocked
//     };
//   }, [slots, currentDaySlots, filteredByDoctor, selectedDate]);

//   const morningShiftSlots = filteredSlots.filter((s) =>
//     s.shift?.toLowerCase().includes("morning")
//   );
//   const eveningShiftSlots = filteredSlots.filter((s) =>
//     s.shift?.toLowerCase().includes("evening")
//   );

//   const getDoctorDisplayName = (slot) => {
//     if (slot.doctorId && typeof slot.doctorId === "object" && slot.doctorId.name) {
//       return slot.doctorId.name;
//     }
//     if (slot.doctorName) {
//       return slot.doctorName;
//     }
//     return "General OP Doctor";
//   };

//   const getDoctorSpecialization = (slot) => {
//     if (slot.doctorId && typeof slot.doctorId === "object" && slot.doctorId.specialization) {
//       return slot.doctorId.specialization;
//     }
//     if (slot.doctorSpecialization) {
//       return slot.doctorSpecialization;
//     }
//     return "";
//   };

//   const getSelectedDoctorName = () => {
//     if (!selectedDoctorId) return "All Doctors";
//     const doc = uniqueDoctors.find((d) => d._id === selectedDoctorId);
//     return doc?.name || "Unknown Doctor";
//   };

//   const getSelectedDoctor = () => {
//     if (!selectedDoctorId) return null;
//     return doctors.find((d) => d._id === selectedDoctorId);
//   };

//   const getShiftLabel = () => {
//     if (shiftFilter === "All") return "Shift";
//     return shiftFilter;
//   };

//   const getStatusLabel = () => {
//     if (statusFilter === "All") return "Status";
//     return statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1);
//   };

//   const handleCardClick = (filterType) => {
//     if (filterType === "all") {
//       setStatusFilter("All");
//     } else if (filterType === "available") {
//       setStatusFilter("available");
//     } else if (filterType === "booked") {
//       setStatusFilter("booked");
//     }
//   };

//   const handleClearFilters = () => {
//     setStatusFilter("All");
//     setShiftFilter("All");
//     setSearchQuery("");
//     setSelectedDoctorId(null);
//     setSelectedDay(getDayNameFromDate(todayStr) || "Monday");
//     setSelectedDate(todayStr);
//   };

//   const isFilterActive =
//     statusFilter !== "All" ||
//     shiftFilter !== "All" ||
//     searchQuery !== "" ||
//     selectedDoctorId !== null ||
//     selectedDate !== todayStr;

//   const openAddModal = () => {
//     setNewSlotDoctor("");
//     setNewSlotDays([]);
//     setNewSlotStartDate("");
//     setNewSlotEndDate("");
//     setNewSlotStartTime("09:00");
//     setNewSlotEndTime("09:20");
//     setNewSlotGap(5);
//     setNewSlotShift("Morning Shift");
//     setNewSlotConsultationFee(300);
//     setNewSlotDuration(20);
//     setShowAddModal(true);
//   };

//   // ✅ Live preview helpers
//   const previewDatesCount = useMemo(() => {
//     if (newSlotStartDate && newSlotEndDate) {
//       return enumerateDateRange(newSlotStartDate, newSlotEndDate).length;
//     }
//     if (newSlotStartDate) return 1;
//     return 0;
//   }, [newSlotStartDate, newSlotEndDate]);

//   const slotsPerDay = useMemo(() => {
//     if (!newSlotStartTime || !newSlotEndTime) return 0;
//     const diff = timeToMinutes(newSlotEndTime) - timeToMinutes(newSlotStartTime);
//     if (diff <= 0) return 0;
//     const step = newSlotDuration + (newSlotGap || 0);
//     if (step <= 0) return 0;
//     return Math.floor(diff / step);
//   }, [newSlotStartTime, newSlotEndTime, newSlotDuration, newSlotGap]);

//   // ✅ UI: date ribbon (10 din), prev/next se hafte-hafte shift
//   const [stripOffset, setStripOffset] = useState(0);

//   const dateStrip = useMemo(() => {
//     const base = new Date();
//     base.setHours(0, 0, 0, 0);
//     return Array.from({ length: 10 }, (_, i) => {
//       const d = new Date(base);
//       d.setDate(base.getDate() + stripOffset + i);
//       const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
//         d.getDate()
//       ).padStart(2, "0")}`;
//       return {
//         value,
//         weekday: d.toLocaleDateString("en-US", { weekday: "short" }),
//         day: d.getDate(),
//         month: d.toLocaleDateString("en-US", { month: "short" }),
//         isToday: value === todayStr
//       };
//     });
//   }, [stripOffset, todayStr]);

//   // Date chunne par: date + din set karo, aur ribbon ko us date par le aao
//   const handlePickDate = (val) => {
//     setSelectedDate(val);
//     if (!val) return;
//     const dayName = getDayNameFromDate(val);
//     if (dayName) setSelectedDay(dayName);
//     const diff = Math.round(
//       (new Date(`${val}T00:00:00`) - new Date(`${todayStr}T00:00:00`)) / 86400000
//     );
//     if (diff < stripOffset || diff > stripOffset + 9) setStripOffset(diff - 2);
//   };

//   const selDateObj = selectedDate ? new Date(`${selectedDate}T00:00:00`) : null;
//   const weekdayLong = selDateObj
//     ? selDateObj.toLocaleDateString("en-US", { weekday: "long" })
//     : selectedDay === "All"
//     ? "All days"
//     : selectedDay;
//   const monthYear = selDateObj
//     ? selDateObj.toLocaleDateString("en-US", { month: "long", year: "numeric" })
//     : "Repeats every week";

//   const totalForBar = stats.dayTotalSlots;
//   const pct = (n) => (totalForBar > 0 ? (n / totalForBar) * 100 : 0);
//   const utilisation = Math.round(pct(stats.dayBookedSlots));

//   const toggleStatus = (key) => setStatusFilter((cur) => (cur === key ? "All" : key));

//   const emptyDescription =
//     slots.length === 0
//       ? "Nothing has been scheduled yet. Add slots to open this day for bookings."
//       : selectedDate
//       ? `No slots match your filters on ${formatDateToDDMMYYYY(selectedDate)}.`
//       : `No slots match your filters for ${selectedDay === "All" ? "any day" : selectedDay}.`;

//   return (
//     <div className="emp-dash">
//       <style>{`
//         @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700&family=Figtree:wght@400;500;600;700&display=swap');
//         .slots-ui { font-family: 'Figtree', system-ui, -apple-system, 'Segoe UI', sans-serif; }
//         .slots-ui .disp { font-family: 'Bricolage Grotesque', 'Figtree', system-ui, sans-serif; font-variant-numeric: tabular-nums; letter-spacing: -0.02em; }
//         .slots-ui .noscroll { scrollbar-width: none; }
//         .slots-ui .noscroll::-webkit-scrollbar { display: none; }
//         .slots-ui button:focus-visible, .slots-ui input:focus-visible, .slots-ui select:focus-visible { outline: 2px solid #0F8B8D; outline-offset: 2px; }
//         @keyframes slotsToast { from { transform: translateY(-8px); opacity: 0; } to { transform: none; opacity: 1; } }
//         @keyframes slotsModal { from { transform: translateY(10px) scale(.985); opacity: 0; } to { transform: none; opacity: 1; } }
//         .slots-toast { animation: slotsToast .22s ease-out; }
//         .slots-modal { animation: slotsModal .2s ease-out; }
//         @media (prefers-reduced-motion: reduce) { .slots-toast, .slots-modal { animation: none; } }
//       `}</style>

//       <main className="slots-ui p-2 sm:p-4 lg:p-6 max-w-[1600px] mx-auto text-[#12263A]">
//         {/* ============ TOAST ============ */}
//         {toast && (
//           <div
//             role="status"
//             className={`slots-toast fixed top-5 right-5 z-[70] flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lg ${
//               toast.type === "error"
//                 ? "bg-[#C23B3B]"
//                 : toast.type === "info"
//                 ? "bg-[#12263A]"
//                 : "bg-[#0F8B8D]"
//             }`}
//           >
//             {toast.type === "error" ? (
//               <FiXCircle className="w-4 h-4 shrink-0" />
//             ) : (
//               <FiCheckCircle className="w-4 h-4 shrink-0" />
//             )}
//             <span>{toast.message}</span>
//           </div>
//         )}

//         {/* ============ DAY HEADER ============ */}
//         <header className="rounded-2xl bg-[#12263A] px-5 sm:px-7 pt-5 pb-5 text-white">
//           <div className="flex flex-wrap items-end justify-between gap-4">
//             <div className="flex items-end gap-4 min-w-0">
//               {selDateObj ? (
//                 <div className="disp text-6xl sm:text-7xl font-bold leading-[0.85]">
//                   {selDateObj.getDate()}
//                 </div>
//               ) : (
//                 <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/10 flex items-center justify-center">
//                   <Repeat className="w-7 h-7 text-white/80" />
//                 </div>
//               )}
//               <div className="pb-0.5 min-w-0">
//                 <div className="flex items-center gap-2 flex-wrap">
//                   <h1 className="disp text-xl sm:text-2xl font-bold leading-tight">{weekdayLong}</h1>
//                   {selectedDate === todayStr && (
//                     <span className="rounded-full bg-[#0F8B8D] px-2.5 py-0.5 text-[11px] font-semibold">
//                       Today
//                     </span>
//                   )}
//                 </div>
//                 <p className="text-sm text-white/60">{monthYear}</p>
//               </div>
//             </div>

//             <div className="flex items-center gap-2">
//               <button
//                 type="button"
//                 onClick={openAddModal}
//                 className="inline-flex items-center gap-2 rounded-lg bg-[#0F8B8D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0C7274] transition-colors"
//               >
//                 <Plus className="w-4 h-4" />
//                 Add slots
//               </button>
//             </div>
//           </div>

//           {/* mode switch + ribbon */}
//           <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
//             <div className="inline-flex rounded-lg bg-white/10 p-0.5 text-xs font-semibold">
//               <button
//                 type="button"
//                 onClick={() => {
//                   if (!selectedDate) handlePickDate(todayStr);
//                 }}
//                 className={`rounded-md px-3 py-1.5 transition-colors ${
//                   selectedDate ? "bg-white text-[#12263A]" : "text-white/70 hover:text-white"
//                 }`}
//               >
//                 By date
//               </button>
//               <button
//                 type="button"
//                 onClick={() => setSelectedDate("")}
//                 className={`rounded-md px-3 py-1.5 transition-colors ${
//                   !selectedDate ? "bg-white text-[#12263A]" : "text-white/70 hover:text-white"
//                 }`}
//               >
//                 Weekly template
//               </button>
//             </div>

//             {selectedDate ? (
//               <div className="flex flex-1 min-w-0 items-center gap-2">
//                 <button
//                   type="button"
//                   aria-label="Earlier dates"
//                   onClick={() => setStripOffset((o) => o - 7)}
//                   className="shrink-0 rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
//                 >
//                   <ChevronLeft className="w-5 h-5" />
//                 </button>
//                 <div className="noscroll flex flex-1 min-w-0 gap-1.5 overflow-x-auto">
//                   {dateStrip.map((d) => {
//                     const active = d.value === selectedDate;
//                     return (
//                       <button
//                         key={d.value}
//                         type="button"
//                         onClick={() => handlePickDate(d.value)}
//                         aria-pressed={active}
//                         className={`relative flex w-[54px] shrink-0 flex-col items-center rounded-lg py-1.5 transition-colors ${
//                           active ? "bg-white text-[#12263A]" : "text-white/75 hover:bg-white/10"
//                         }`}
//                       >
//                         <span className="text-[11px] font-medium">{d.weekday}</span>
//                         <span className="disp text-lg font-bold leading-tight">{d.day}</span>
//                         <span className="text-[10px] opacity-70">{d.month}</span>
//                         {d.isToday && (
//                           <span
//                             className={`absolute top-1 right-1.5 h-1.5 w-1.5 rounded-full ${
//                               active ? "bg-[#0F8B8D]" : "bg-[#3CC4C6]"
//                             }`}
//                           />
//                         )}
//                       </button>
//                     );
//                   })}
//                 </div>
//                 <button
//                   type="button"
//                   aria-label="Later dates"
//                   onClick={() => setStripOffset((o) => o + 7)}
//                   className="shrink-0 rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
//                 >
//                   <ChevronRight className="w-5 h-5" />
//                 </button>
//                 <label className="shrink-0 flex items-center gap-2 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-semibold">
//                   <Calendar className="w-4 h-4 text-white/70" />
//                   <input
//                     type="date"
//                     value={selectedDate}
//                     onChange={(e) => handlePickDate(e.target.value)}
//                     className="bg-transparent text-white text-xs font-semibold [color-scheme:dark] focus:outline-none w-[118px]"
//                     aria-label="Pick a date"
//                   />
//                 </label>
//               </div>
//             ) : (
//               <div className="noscroll flex flex-1 min-w-0 gap-1.5 overflow-x-auto">
//                 {DAYS_OF_WEEK.map((day) => {
//                   const active = selectedDay === day;
//                   const count =
//                     day === "All"
//                       ? filteredByDoctor.filter((s) => s.type !== "break").length
//                       : filteredByDoctor.filter((s) => {
//                           if (s.type === "break") return false;
//                           if (s.date && s.date !== "") return false;
//                           return s.dayOfWeek?.toLowerCase() === day.toLowerCase();
//                         }).length;
//                   return (
//                     <button
//                       key={day}
//                       type="button"
//                       onClick={() => setSelectedDay(day)}
//                       aria-pressed={active}
//                       className={`shrink-0 rounded-lg px-3.5 py-1.5 text-left transition-colors ${
//                         active ? "bg-white text-[#12263A]" : "text-white/75 hover:bg-white/10"
//                       }`}
//                     >
//                       <div className="text-xs font-semibold">{day === "All" ? "All days" : day}</div>
//                       <div className="text-[11px] opacity-70">{count} slots</div>
//                     </button>
//                   );
//                 })}
//               </div>
//             )}
//           </div>
//         </header>

//         {/* ============ CAPACITY SUMMARY ============ */}
//         <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
//           <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
//             <div className="flex items-baseline gap-2">
//               <span className="disp text-4xl font-bold">{stats.dayTotalSlots}</span>
//               <span className="text-sm text-slate-500">
//                 {selectedDate ? "slots on this day" : `slots in the ${weekdayLong} template`}
//               </span>
//             </div>
//             <div className="flex items-center gap-5 text-sm text-slate-500">
//               <span>
//                 <b className="text-[#12263A]">{utilisation}%</b> booked
//               </span>
//               <span>
//                 <b className="text-[#12263A]">{stats.opHoursStr}</b> OP hours
//               </span>
//             </div>
//           </div>

//           <div
//             className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-slate-100"
//             role="img"
//             aria-label={`${stats.dayBookedSlots} booked, ${stats.dayAvailableSlots} available, ${stats.dayBlockedSlots} blocked`}
//           >
//             <div className="bg-[#D98E04] transition-all" style={{ width: `${pct(stats.dayBookedSlots)}%` }} />
//             <div className="bg-[#0F8B8D] transition-all" style={{ width: `${pct(stats.dayAvailableSlots)}%` }} />
//             <div className="bg-[#9AA5B1] transition-all" style={{ width: `${pct(stats.dayBlockedSlots)}%` }} />
//           </div>

//           <div className="mt-3 flex flex-wrap gap-2">
//             {[
//               { key: "All", label: "All", n: stats.dayTotalSlots, dot: "bg-[#12263A]" },
//               { key: "available", label: "Available", n: stats.dayAvailableSlots, dot: "bg-[#0F8B8D]" },
//               { key: "booked", label: "Booked", n: stats.dayBookedSlots, dot: "bg-[#D98E04]" },
//               { key: "blocked", label: "Blocked", n: stats.dayBlockedSlots, dot: "bg-[#9AA5B1]" }
//             ].map((item) => {
//               const active = statusFilter === item.key;
//               return (
//                 <button
//                   key={item.key}
//                   type="button"
//                   aria-pressed={active}
//                   onClick={() => (item.key === "All" ? setStatusFilter("All") : toggleStatus(item.key))}
//                   className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors ${
//                     active
//                       ? "border-[#12263A] bg-[#12263A] text-white"
//                       : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
//                   }`}
//                 >
//                   <span className={`h-2.5 w-2.5 rounded-sm ${item.dot} ${active ? "ring-1 ring-white/60" : ""}`} />
//                   {item.label}
//                   <span className={`tabular-nums ${active ? "text-white/80" : "text-slate-400"}`}>{item.n}</span>
//                 </button>
//               );
//             })}
//           </div>
//         </section>

//         {/* ============ FILTERS ============ */}
//         <section className="mt-4 flex flex-wrap items-center gap-2">
//           <div className="relative min-w-[220px] flex-1">
//             <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
//             <input
//               type="text"
//               placeholder="Search by time, patient or doctor"
//               value={searchQuery}
//               onChange={(e) => setSearchQuery(e.target.value)}
//               className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm placeholder:text-slate-400 focus:border-[#0F8B8D]"
//             />
//           </div>

//           <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5 text-sm font-semibold">
//             {[
//               { key: "All", label: "All shifts" },
//               { key: "Morning", label: "Morning" },
//               { key: "Evening", label: "Evening" },
//               { key: "Break", label: "Break" }
//             ].map((opt) => (
//               <button
//                 key={opt.key}
//                 type="button"
//                 aria-pressed={shiftFilter === opt.key}
//                 onClick={() => setShiftFilter(opt.key)}
//                 className={`rounded-[10px] px-3.5 py-2 transition-colors ${
//                   shiftFilter === opt.key
//                     ? "bg-[#12263A] text-white"
//                     : "text-slate-600 hover:bg-slate-50"
//                 }`}
//               >
//                 {opt.label}
//               </button>
//             ))}
//           </div>

//           {isFilterActive && (
//             <button
//               type="button"
//               onClick={handleClearFilters}
//               className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
//             >
//               <X className="h-4 w-4" />
//               Reset filters
//             </button>
//           )}
//         </section>

//         {/* ============ DOCTORS ============ */}
//         {uniqueDoctors.length > 0 && (
//           <section className="mt-3">
//             <div className="noscroll flex gap-2 overflow-x-auto pb-1">
//               {/* 🩺 Doctor login → "All doctors" chip hide, sirf apna doctor dikhega */}
//               {!isDoctorUser && (
//                 <button
//                   type="button"
//                   aria-pressed={!selectedDoctorId}
//                   onClick={() => {
//                     setSelectedDoctorId(null);
//                     setStatusFilter("All");
//                   }}
//                   className={`flex shrink-0 items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors ${
//                     !selectedDoctorId
//                       ? "border-[#12263A] bg-[#12263A] text-white"
//                       : "border-slate-200 bg-white hover:bg-slate-50"
//                   }`}
//                 >
//                   <span
//                     className={`flex h-8 w-8 items-center justify-center rounded-lg ${
//                       !selectedDoctorId ? "bg-white/15" : "bg-slate-100 text-slate-500"
//                     }`}
//                   >
//                     <Users className="h-4 w-4" />
//                   </span>
//                   <span>
//                     <span className="block text-sm font-semibold leading-tight">All doctors</span>
//                     <span className={`block text-xs ${!selectedDoctorId ? "text-white/60" : "text-slate-400"}`}>
//                       {
//                         slots.filter((s) => {
//                           if (s.type === "break") return false;
//                           if (selectedDate) return s.date === selectedDate;
//                           return true;
//                         }).length
//                       }{" "}
//                       slots
//                     </span>
//                   </span>
//                 </button>
//               )}

//               {uniqueDoctors.map((doc) => {
//                 const isSelected = selectedDoctorId === doc._id;
//                 const doctorSlots = slots.filter((s) => {
//                   if (s.type === "break") return false;
//                   const slotDoctorId = typeof s.doctorId === "object" ? s.doctorId?._id : s.doctorId;
//                   if (slotDoctorId !== doc._id) return false;
//                   if (selectedDate) return s.date === selectedDate;
//                   return true;
//                 });
//                 return (
//                   <button
//                     key={doc._id}
//                     type="button"
//                     aria-pressed={isSelected}
//                     onClick={() => {
//                       setSelectedDoctorId(doc._id);
//                       setStatusFilter("All");
//                     }}
//                     className={`flex max-w-[230px] shrink-0 items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors ${
//                       isSelected
//                         ? "border-[#0F8B8D] bg-[#0F8B8D] text-white"
//                         : "border-slate-200 bg-white hover:bg-slate-50"
//                     }`}
//                   >
//                     <span
//                       className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
//                         isSelected ? "bg-white/20" : "bg-[#E3F3F3] text-[#0F8B8D]"
//                       }`}
//                     >
//                       {doc.name ? doc.name.charAt(0).toUpperCase() : "D"}
//                     </span>
//                     <span className="min-w-0">
//                       <span className="block truncate text-sm font-semibold leading-tight" title={doc.name}>
//                         {doc.name || "Doctor"}
//                       </span>
//                       <span className={`block text-xs ${isSelected ? "text-white/75" : "text-slate-400"}`}>
//                         {doctorSlots.length} slots
//                       </span>
//                     </span>
//                   </button>
//                 );
//               })}
//             </div>

//             {selectedDoctorId && (
//               <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#BFE3E3] bg-[#EEF8F8] px-4 py-2.5 text-sm">
//                 <div className="flex items-center gap-2 text-[#0B5E60]">
//                   <Stethoscope className="h-4 w-4" />
//                   <span className="font-semibold">{getSelectedDoctorName()}</span>
//                   <span className="text-[#0B5E60]/70">
//                     {getSelectedDoctor()?.specialization || "General Physician"}
//                   </span>
//                 </div>
//                 <div className="flex items-center gap-4 text-[#0B5E60]/80">
//                   <span>{doctorStatusStats.total} scheduled</span>
//                   <span>{doctorStatusStats.booked} booked</span>
//                   {/* 🩺 Doctor login → "Show all doctors" link hide */}
//                   {!isDoctorUser && (
//                     <button
//                       type="button"
//                       onClick={() => {
//                         setSelectedDoctorId(null);
//                         setStatusFilter("All");
//                       }}
//                       className="font-semibold text-[#0B5E60] underline underline-offset-2"
//                     >
//                       Show all doctors
//                     </button>
//                   )}
//                 </div>
//               </div>
//             )}
//           </section>
//         )}

//         {/* ============ SLOTS ============ */}
//         <section className="mt-6">
//           {loading ? (
//             <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8" aria-busy="true">
//               {Array.from({ length: 16 }).map((_, i) => (
//                 <div key={i} className="h-[104px] animate-pulse rounded-2xl border border-slate-200 bg-white p-3">
//                   <div className="h-5 w-24 rounded bg-slate-100" />
//                   <div className="mt-2 h-3 w-32 rounded bg-slate-100" />
//                   <div className="mt-6 h-8 w-full rounded-lg bg-slate-100" />
//                 </div>
//               ))}
//             </div>
//           ) : filteredSlots.length === 0 ? (
//             <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
//               <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E3F3F3] text-[#0F8B8D]">
//                 <Calendar className="h-7 w-7" />
//               </div>
//               <h3 className="disp mt-4 text-xl font-bold">No slots to show</h3>
//               <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">{emptyDescription}</p>
//               <div className="mt-5 flex items-center justify-center gap-2">
//                 {isFilterActive && (
//                   <button
//                     type="button"
//                     onClick={handleClearFilters}
//                     className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
//                   >
//                     Reset filters
//                   </button>
//                 )}
//                 <button
//                   type="button"
//                   onClick={openAddModal}
//                   className="inline-flex items-center gap-2 rounded-lg bg-[#0F8B8D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0C7274]"
//                 >
//                   <Plus className="h-4 w-4" />
//                   Add slots
//                 </button>
//               </div>
//             </div>
//           ) : (
//             <div className="space-y-8">
//               {(shiftFilter === "All" || shiftFilter === "Morning") && morningShiftSlots.length > 0 && (
//                 <ShiftSection
//                   icon={<Sun className="h-4 w-4" />}
//                   iconTone="bg-[#FFF1D0] text-[#A86B00]"
//                   title="Morning"
//                   range="09:00 AM to 02:00 PM"
//                   count={morningShiftSlots.length}
//                 >
//                   {morningShiftSlots.map((slot) => (
//                     <SlotCard
//                       key={slot._id || slot.slotId}
//                       slot={slot}
//                       showDate={!selectedDate}
//                       getDoctorName={getDoctorDisplayName}
//                       getDoctorSpecialization={getDoctorSpecialization}
//                       onToggleStatus={() => handleToggleStatus(slot)}
//                       onDelete={() => handleDeleteSlot(slot.slotId, slot._id)}
//                       onViewBooking={() => fetchBookingDetails(slot)}
//                     />
//                   ))}
//                 </ShiftSection>
//               )}

//               {(shiftFilter === "All" || shiftFilter === "Break") && (
//                 <div className="flex items-center gap-3 rounded-xl bg-[#F1EDFB] px-4 py-3 text-sm text-[#4F3A91]">
//                   <Coffee className="h-4 w-4 shrink-0" />
//                   <span className="font-semibold">Break</span>
//                   <span className="text-[#4F3A91]/80">02:00 PM to 03:00 PM, no OP slots</span>
//                 </div>
//               )}

//               {(shiftFilter === "All" || shiftFilter === "Evening") && eveningShiftSlots.length > 0 && (
//                 <ShiftSection
//                   icon={<Moon className="h-4 w-4" />}
//                   iconTone="bg-[#E4E9F7] text-[#3A4BA3]"
//                   title="Evening"
//                   range="03:00 PM to 09:00 PM"
//                   count={eveningShiftSlots.length}
//                 >
//                   {eveningShiftSlots.map((slot) => (
//                     <SlotCard
//                       key={slot._id || slot.slotId}
//                       slot={slot}
//                       showDate={!selectedDate}
//                       getDoctorName={getDoctorDisplayName}
//                       getDoctorSpecialization={getDoctorSpecialization}
//                       onToggleStatus={() => handleToggleStatus(slot)}
//                       onDelete={() => handleDeleteSlot(slot.slotId, slot._id)}
//                       onViewBooking={() => fetchBookingDetails(slot)}
//                     />
//                   ))}
//                 </ShiftSection>
//               )}
//             </div>
//           )}
//         </section>

//         {/* ============ ADD SLOTS MODAL ============ */}
//         {showAddModal && (
//           <ModalShell
//             title="Add slots"
//             subtitle="Create slots for a date range, or repeat them on chosen weekdays."
//             icon={<Plus className="h-5 w-5" />}
//             onClose={() => setShowAddModal(false)}
//             footer={
//               <>
//                 <button
//                   type="button"
//                   onClick={() => setShowAddModal(false)}
//                   className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="button"
//                   onClick={handleAddCustomSlot}
//                   disabled={
//                     generatingSlots ||
//                     !newSlotDoctor ||
//                     (!newSlotStartDate && newSlotDays.length === 0) ||
//                     !newSlotStartTime ||
//                     !newSlotEndTime
//                   }
//                   className="inline-flex items-center gap-2 rounded-lg bg-[#0F8B8D] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0C7274] disabled:cursor-not-allowed disabled:opacity-50"
//                 >
//                   {generatingSlots ? (
//                     <FiRefreshCw className="h-4 w-4 animate-spin" />
//                   ) : (
//                     <Plus className="h-4 w-4" />
//                   )}
//                   {generatingSlots ? "Adding slots" : "Add slots"}
//                 </button>
//               </>
//             }
//           >
//             <div className="space-y-5">
//               <Field label="Doctor" required>
//                 <div className="relative">
//                   <Stethoscope className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
//                   <select
//                     value={newSlotDoctor}
//                     onChange={(e) => setNewSlotDoctor(e.target.value)}
//                     className={`${INPUT_CLS} appearance-none pl-9 pr-8`}
//                   >
//                     <option value="">Select a doctor</option>
//                     {doctorsLoading ? (
//                       <option value="" disabled>
//                         Loading doctors
//                       </option>
//                     ) : doctors.length === 0 ? (
//                       <option value="" disabled>
//                         No doctors available
//                       </option>
//                     ) : (
//                       doctors.map((doc) => (
//                         <option key={doc._id} value={doc._id}>
//                           {doc.name} ({doc.specialization})
//                         </option>
//                       ))
//                     )}
//                   </select>
//                   <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-slate-400" />
//                 </div>
//               </Field>

//               <div className="rounded-xl border border-slate-200 p-4">
//                 <div className="mb-3 text-sm font-semibold">When</div>
//                 <div className="grid grid-cols-2 gap-3">
//                   <Field label="From date">
//                     <input
//                       type="date"
//                       value={newSlotStartDate}
//                       onChange={(e) => {
//                         setNewSlotStartDate(e.target.value);
//                         if (newSlotEndDate && e.target.value > newSlotEndDate) {
//                           setNewSlotEndDate(e.target.value);
//                         }
//                       }}
//                       className={INPUT_CLS}
//                     />
//                   </Field>
//                   <Field label="To date">
//                     <input
//                       type="date"
//                       value={newSlotEndDate}
//                       min={newSlotStartDate || undefined}
//                       onChange={(e) => setNewSlotEndDate(e.target.value)}
//                       disabled={!newSlotStartDate}
//                       className={`${INPUT_CLS} disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400`}
//                     />
//                   </Field>
//                 </div>

//                 {newSlotStartDate && (
//                   <div className="mt-3 inline-flex flex-wrap items-center gap-2 rounded-lg bg-[#EEF8F8] px-3 py-1.5 text-xs font-semibold text-[#0B5E60]">
//                     {newSlotEndDate ? (
//                       <span>
//                         {formatDateToDDMMYYYY(newSlotStartDate)} to {formatDateToDDMMYYYY(newSlotEndDate)},{" "}
//                         {previewDatesCount} days
//                       </span>
//                     ) : (
//                       <span>
//                         {getDayNameFromDate(newSlotStartDate)}, {formatDateToDDMMYYYY(newSlotStartDate)}
//                       </span>
//                     )}
//                     <button
//                       type="button"
//                       onClick={() => {
//                         setNewSlotStartDate("");
//                         setNewSlotEndDate("");
//                       }}
//                       aria-label="Clear dates"
//                       className="text-[#0B5E60]/70 hover:text-[#0B5E60]"
//                     >
//                       <X className="h-3.5 w-3.5" />
//                     </button>
//                   </div>
//                 )}

//                 <div className="mt-4">
//                   <div className="mb-1.5 text-xs font-semibold text-slate-600">
//                     Or repeat on weekdays
//                   </div>
//                   <div
//                     className={`flex flex-wrap gap-1.5 ${
//                       newSlotStartDate ? "pointer-events-none opacity-40" : ""
//                     }`}
//                   >
//                     {DAYS_OF_WEEK.filter((d) => d !== "All").map((day) => {
//                       const isSelected = newSlotDays.includes(day);
//                       return (
//                         <button
//                           key={day}
//                           type="button"
//                           aria-pressed={isSelected}
//                           onClick={() => toggleDaySelection(day)}
//                           className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
//                             isSelected
//                               ? "border-[#0F8B8D] bg-[#0F8B8D] text-white"
//                               : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
//                           }`}
//                         >
//                           {day.substring(0, 3)}
//                         </button>
//                       );
//                     })}
//                   </div>
//                   {newSlotStartDate && (
//                     <p className="mt-1.5 text-xs text-slate-500">
//                       Weekdays are off while a date range is set.
//                     </p>
//                   )}
//                 </div>
//               </div>

//               <div className="grid grid-cols-2 gap-3">
//                 <Field label="Start time" required>
//                   <input
//                     type="time"
//                     value={newSlotStartTime}
//                     onChange={(e) => setNewSlotStartTime(e.target.value)}
//                     className={INPUT_CLS}
//                   />
//                 </Field>
//                 <Field label="End time" required>
//                   <input
//                     type="time"
//                     value={newSlotEndTime}
//                     onChange={(e) => setNewSlotEndTime(e.target.value)}
//                     className={INPUT_CLS}
//                   />
//                 </Field>
//               </div>

//               <Field label="Slot length (minutes)">
//                 <div className="flex items-center gap-2">
//                   <input
//                     type="number"
//                     min="5"
//                     max="120"
//                     step="5"
//                     value={newSlotDuration}
//                     onChange={(e) => setNewSlotDuration(Math.max(5, parseInt(e.target.value) || 20))}
//                     className={`${INPUT_CLS} w-24`}
//                   />
//                   <div className="ml-auto flex gap-1">
//                     {[15, 20, 25, 30].map((dur) => (
//                       <button
//                         key={dur}
//                         type="button"
//                         onClick={() => setNewSlotDuration(dur)}
//                         className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
//                           newSlotDuration === dur
//                             ? "border-[#12263A] bg-[#12263A] text-white"
//                             : "border-slate-200 text-slate-600 hover:bg-slate-50"
//                         }`}
//                       >
//                         {dur}
//                       </button>
//                     ))}
//                   </div>
//                 </div>
//               </Field>

//               <Field label="Gap between slots (minutes)">
//                 <div className="flex items-center gap-2">
//                   <input
//                     type="number"
//                     min="0"
//                     max="30"
//                     value={newSlotGap}
//                     onChange={(e) => setNewSlotGap(Math.max(0, parseInt(e.target.value) || 0))}
//                     className={`${INPUT_CLS} w-24`}
//                   />
//                   <div className="ml-auto flex gap-1">
//                     {[0, 5, 10, 15].map((gap) => (
//                       <button
//                         key={gap}
//                         type="button"
//                         onClick={() => setNewSlotGap(gap)}
//                         className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
//                           newSlotGap === gap
//                             ? "border-[#12263A] bg-[#12263A] text-white"
//                             : "border-slate-200 text-slate-600 hover:bg-slate-50"
//                         }`}
//                       >
//                         {gap}
//                       </button>
//                     ))}
//                   </div>
//                 </div>
//               </Field>

//               <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
//                 <Field label="Consultation fee (₹)">
//                   <input
//                     type="number"
//                     min="0"
//                     step="50"
//                     value={newSlotConsultationFee}
//                     onChange={(e) =>
//                       setNewSlotConsultationFee(Math.max(0, parseInt(e.target.value) || 0))
//                     }
//                     className={INPUT_CLS}
//                   />
//                 </Field>
//                 <Field label="Shift" required>
//                   <div className="relative">
//                     <select
//                       value={newSlotShift}
//                       onChange={(e) => setNewSlotShift(e.target.value)}
//                       className={`${INPUT_CLS} appearance-none pr-8`}
//                     >
//                       <option value="Morning Shift">Morning Shift</option>
//                       <option value="Evening Shift">Evening Shift</option>
//                     </select>
//                     <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-slate-400" />
//                   </div>
//                 </Field>
//               </div>

//               {newSlotDoctor &&
//                 (newSlotStartDate || newSlotDays.length > 0) &&
//                 newSlotStartTime &&
//                 newSlotEndTime && (
//                   <div className="rounded-xl bg-[#12263A] p-4 text-sm text-white">
//                     <div className="font-semibold">
//                       {doctors.find((d) => d._id === newSlotDoctor)?.name}
//                     </div>
//                     <div className="mt-1 text-white/70">
//                       {newSlotStartDate
//                         ? newSlotEndDate
//                           ? `${formatDateToDDMMYYYY(newSlotStartDate)} to ${formatDateToDDMMYYYY(
//                               newSlotEndDate
//                             )} (${previewDatesCount} days)`
//                           : `${formatDateToDDMMYYYY(newSlotStartDate)} (${getDayNameFromDate(
//                               newSlotStartDate
//                             )})`
//                         : `Every ${newSlotDays.join(", ")}`}
//                     </div>
//                     <div className="text-white/70">
//                       {newSlotStartTime} to {newSlotEndTime}, {newSlotDuration} min slots,{" "}
//                       {newSlotGap} min gap, {newSlotShift}
//                     </div>
//                     <div className="mt-2 font-semibold text-[#6FD6D8]">
//                       {slotsPerDay} slots per {newSlotStartDate ? "date" : "day"}
//                       {previewDatesCount > 1 && `, about ${slotsPerDay * previewDatesCount} in total`}
//                       , ₹{newSlotConsultationFee} each
//                     </div>
//                   </div>
//                 )}
//             </div>
//           </ModalShell>
//         )}

//         {/* ============ BOOK SLOT MODAL ============ */}
//         {showBookModal && selectedSlotForBook && (
//           <ModalShell
//             title="Book this slot"
//             subtitle="Add the patient's details to confirm the appointment."
//             icon={<Users className="h-5 w-5" />}
//             size="sm"
//             onClose={() => setShowBookModal(false)}
//             footer={
//               <>
//                 <button
//                   type="button"
//                   onClick={() => setShowBookModal(false)}
//                   className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="button"
//                   onClick={handleConfirmBooking}
//                   className="rounded-lg bg-[#0F8B8D] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0C7274]"
//                 >
//                   Confirm booking
//                 </button>
//               </>
//             }
//           >
//             <div className="mb-5 rounded-xl bg-[#12263A] p-4 text-white">
//               <div className="disp text-2xl font-bold">
//                 {selectedSlotForBook.startTime}
//                 <span className="ml-2 text-base font-medium text-white/60">
//                   to {selectedSlotForBook.endTime}
//                 </span>
//               </div>
//               <div className="mt-1 text-sm text-white/70">
//                 {selectedSlotForBook.dayOfWeek}
//                 {selectedSlotForBook.date && `, ${formatDateToDDMMYYYY(selectedSlotForBook.date)}`}, {selectedSlotForBook.duration} min
//               </div>
//               {getDoctorDisplayName(selectedSlotForBook) && (
//                 <div className="mt-2 text-sm font-semibold text-[#6FD6D8]">
//                   {getDoctorDisplayName(selectedSlotForBook)}
//                   {getDoctorSpecialization(selectedSlotForBook) &&
//                     `, ${getDoctorSpecialization(selectedSlotForBook)}`}
//                 </div>
//               )}
//             </div>

//             <div className="space-y-4">
//               <Field label="Patient name" required>
//                 <input
//                   type="text"
//                   placeholder="Full name"
//                   value={patientNameInput}
//                   onChange={(e) => setPatientNameInput(e.target.value)}
//                   className={INPUT_CLS}
//                 />
//               </Field>
//               <Field label="Phone number">
//                 <input
//                   type="text"
//                   placeholder="+91 98765 43210"
//                   value={patientPhoneInput}
//                   onChange={(e) => setPatientPhoneInput(e.target.value)}
//                   className={INPUT_CLS}
//                 />
//               </Field>
//             </div>
//           </ModalShell>
//         )}

//         {/* ============ BOOKING DETAILS MODAL ============ */}
//         {showBookingDetailsModal && selectedBookingDetails && (
//           <ModalShell
//             title="Booking details"
//             subtitle="Patient and appointment information."
//             icon={<User className="h-5 w-5" />}
//             size="sm"
//             onClose={() => {
//               setShowBookingDetailsModal(false);
//               setSelectedBookingDetails(null);
//             }}
//             footer={
//               <button
//                 type="button"
//                 onClick={() => {
//                   setShowBookingDetailsModal(false);
//                   setSelectedBookingDetails(null);
//                 }}
//                 className="rounded-lg bg-[#12263A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1B3550]"
//               >
//                 Close
//               </button>
//             }
//           >
//             {bookingDetailsLoading ? (
//               <div className="py-10 text-center text-sm text-slate-500">
//                 <RefreshCw className="mx-auto mb-2 h-5 w-5 animate-spin text-[#0F8B8D]" />
//                 Loading booking details
//               </div>
//             ) : (
//               <div className="space-y-5">
//                 <div className="rounded-xl bg-[#12263A] p-4 text-white">
//                   <div className="disp text-2xl font-bold">
//                     {selectedBookingDetails.startTime && selectedBookingDetails.startTime !== "N/A"
//                       ? selectedBookingDetails.startTime
//                       : "N/A"}
//                     {selectedBookingDetails.endTime && selectedBookingDetails.endTime !== "N/A" && (
//                       <span className="ml-2 text-base font-medium text-white/60">
//                         to {selectedBookingDetails.endTime}
//                       </span>
//                     )}
//                   </div>
//                   <div className="mt-1 text-sm text-white/70">
//                     {selectedBookingDetails.dayOfWeek || "N/A"}
//                     {selectedBookingDetails.appointmentDate &&
//                       selectedBookingDetails.appointmentDate !== "N/A" &&
//                       `, ${formatDateToDDMMYYYY(selectedBookingDetails.appointmentDate)}`}
//                   </div>
//                   <div className="mt-2 text-sm font-semibold text-[#6FD6D8]">
//                     {selectedBookingDetails.doctorName || "N/A"}
//                     {selectedBookingDetails.doctorSpecialization &&
//                       `, ${selectedBookingDetails.doctorSpecialization}`}
//                   </div>
//                 </div>

//                 <dl className="grid grid-cols-2 gap-x-4 gap-y-4 text-sm">
//                   <div>
//                     <dt className="text-xs text-slate-500">Patient</dt>
//                     <dd className="font-semibold">{selectedBookingDetails.patientName || "N/A"}</dd>
//                   </div>
//                   <div>
//                     <dt className="text-xs text-slate-500">Phone</dt>
//                     <dd className="font-semibold">{selectedBookingDetails.patientPhone || "N/A"}</dd>
//                   </div>
//                   <div>
//                     <dt className="text-xs text-slate-500">Age</dt>
//                     <dd className="font-semibold">{selectedBookingDetails.patientAge || "N/A"} yrs</dd>
//                   </div>
//                   <div>
//                     <dt className="text-xs text-slate-500">Gender</dt>
//                     <dd className="font-semibold capitalize">
//                       {selectedBookingDetails.patientGender || "N/A"}
//                     </dd>
//                   </div>
//                   <div className="col-span-2">
//                     <dt className="text-xs text-slate-500">Reason for visit</dt>
//                     <dd className="font-semibold">
//                       {selectedBookingDetails.purpose || "General Consultation"}
//                     </dd>
//                   </div>
//                   {selectedBookingDetails.patientAddress &&
//                     selectedBookingDetails.patientAddress !== "N/A" && (
//                       <div className="col-span-2">
//                         <dt className="text-xs text-slate-500">Address</dt>
//                         <dd className="font-semibold">{selectedBookingDetails.patientAddress}</dd>
//                       </div>
//                     )}
//                 </dl>

//                 <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4">
//                   <div>
//                     <div className="text-xs text-slate-500">Fee</div>
//                     <div className="disp text-xl font-bold">
//                       ₹{selectedBookingDetails.consultationFee || 300}
//                     </div>
//                   </div>
//                   <div>
//                     <div className="mb-1 text-xs text-slate-500">Payment</div>
//                     <span
//                       className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
//                         selectedBookingDetails.paymentStatus === "Paid"
//                           ? "bg-[#DDF3EA] text-[#1B6B4B]"
//                           : "bg-[#FFF1D0] text-[#8A5A00]"
//                       }`}
//                     >
//                       {selectedBookingDetails.paymentStatus || "Pending"}
//                     </span>
//                   </div>
//                   <div>
//                     <div className="mb-1 text-xs text-slate-500">Status</div>
//                     <span
//                       className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
//                         selectedBookingDetails.status === "completed"
//                           ? "bg-[#DDF3EA] text-[#1B6B4B]"
//                           : selectedBookingDetails.status === "cancelled"
//                           ? "bg-[#FBE0E0] text-[#9B2C2C]"
//                           : "bg-[#E3EDFB] text-[#1F4E8C]"
//                       }`}
//                     >
//                       {selectedBookingDetails.status || "booked"}
//                     </span>
//                   </div>
//                 </div>
//               </div>
//             )}
//           </ModalShell>
//         )}
//       </main>
//     </div>
//   );
// };

// /* ===================== SHARED UI PIECES ===================== */

// const INPUT_CLS =
//   "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#12263A] placeholder:text-slate-400 focus:border-[#0F8B8D]";

// const Field = ({ label, required, children }) => (
//   <label className="block">
//     <span className="mb-1.5 block text-xs font-semibold text-slate-600">
//       {label}
//       {required && <span className="ml-0.5 text-[#C23B3B]">*</span>}
//     </span>
//     {children}
//   </label>
// );

// const ModalShell = ({ title, subtitle, icon, onClose, footer, children, size = "lg" }) => (
//   <div
//     className="slots-ui fixed inset-0 z-[60] flex items-center justify-center bg-[#0B1A2A]/60 p-4 backdrop-blur-[2px]"
//     onMouseDown={(e) => {
//       if (e.target === e.currentTarget) onClose();
//     }}
//     role="dialog"
//     aria-modal="true"
//     aria-label={title}
//   >
//     <div
//       className={`slots-modal flex max-h-[92vh] w-full flex-col overflow-hidden rounded-2xl bg-white text-[#12263A] shadow-2xl ${
//         size === "sm" ? "max-w-md" : "max-w-xl"
//       }`}
//     >
//       <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
//         <div className="flex items-start gap-3">
//           <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E3F3F3] text-[#0F8B8D]">
//             {icon}
//           </div>
//           <div>
//             <h3 className="disp text-lg font-bold leading-tight">{title}</h3>
//             {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
//           </div>
//         </div>
//         <button
//           type="button"
//           onClick={onClose}
//           aria-label="Close"
//           className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
//         >
//           <X className="h-5 w-5" />
//         </button>
//       </div>
//       <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
//       <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3">
//         {footer}
//       </div>
//     </div>
//   </div>
// );

// const ShiftSection = ({ icon, iconTone, title, range, count, children }) => (
//   <div>
//     <div className="mb-3 flex items-center gap-3">
//       <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${iconTone}`}>{icon}</div>
//       <h3 className="disp text-lg font-bold">{title}</h3>
//       <span className="hidden text-sm text-slate-500 sm:inline">{range}</span>
//       <div className="h-px flex-1 bg-slate-200" />
//       <span className="text-sm font-semibold text-slate-500">{count} slots</span>
//     </div>
//     <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8">
//       {children}
//     </div>
//   </div>
// );

// /* ===================== SLOT CARD ===================== */

// const SlotCard = ({
//   slot,
//   showDate,
//   getDoctorName,
//   getDoctorSpecialization,
//   onToggleStatus,
//   onDelete,
//   onViewBooking
// }) => {
//   const isAvailable = slot.status === "available";
//   const isBooked = slot.status === "booked";
//   const isBlocked = slot.status === "blocked";
//   const isBreak = slot.type === "break";

//   const doctorName = getDoctorName(slot);
//   const doctorSpecialization = getDoctorSpecialization(slot);

//   // 12-hour time ko "09:00" + "AM" me todo, taaki bada time + chhota AM/PM dikhe
//   const [timeMain, timeSuffix] = String(slot.startTime || "").split(" ");

//   const tone = isBooked
//     ? {
//         border: "border-[#EBCB85]",
//         bg: "bg-gradient-to-br from-[#FFF8E6] to-white",
//         time: "text-[#7A4F00]",
//         dot: "bg-[#D98E04]",
//         label: "Booked",
//         labelCls: "text-[#8A5A00]"
//       }
//     : isBlocked
//     ? {
//         border: "border-slate-200",
//         bg: "bg-slate-50",
//         time: "text-slate-400",
//         dot: "bg-[#9AA5B1]",
//         label: "Blocked",
//         labelCls: "text-slate-500"
//       }
//     : isBreak
//     ? {
//         border: "border-[#D9CFF3]",
//         bg: "bg-[#F6F3FD]",
//         time: "text-[#4F3A91]",
//         dot: "bg-[#7A5AC8]",
//         label: "Break",
//         labelCls: "text-[#4F3A91]"
//       }
//     : {
//         border: "border-[#CDE9E9]",
//         bg: "bg-gradient-to-br from-[#F0FAFA] to-white",
//         time: "text-[#0B5E60]",
//         dot: "bg-[#0F8B8D]",
//         label: "Open",
//         labelCls: "text-[#0B6B6D]"
//       };

//   return (
//     <div
//       onClick={() => {
//         if (isBooked) onViewBooking();
//       }}
//       style={
//         isBlocked
//           ? {
//               backgroundImage:
//                 "repeating-linear-gradient(135deg, transparent 0 7px, rgba(154,165,177,.13) 7px 8px)"
//             }
//           : undefined
//       }
//       className={`group relative overflow-hidden rounded-2xl border ${tone.border} ${tone.bg} px-3 pb-2.5 pt-2.5 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md ${
//         isBooked ? "cursor-pointer" : ""
//       }`}
//     >
//       {/* status + fee */}
//       <div className="flex items-center justify-between gap-1">
//         <span className={`inline-flex items-center gap-1 text-[10px] font-bold ${tone.labelCls}`}>
//           <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} />
//           {tone.label}
//         </span>
//         {!isBreak && (
//           <span className="inline-flex items-center rounded-md bg-white/80 px-1.5 py-px text-[10px] font-bold text-[#12263A] ring-1 ring-slate-200/70">
//             <IndianRupee className="h-2.5 w-2.5" />
//             {slot.consultationFee !== undefined ? slot.consultationFee : 300}
//           </span>
//         )}
//       </div>

//       {/* time */}
//       <div className="mt-1.5 flex items-baseline gap-1">
//         <span className={`disp text-[22px] font-bold leading-none ${tone.time}`}>{timeMain}</span>
//         <span className={`text-[10px] font-bold ${tone.time} opacity-70`}>{timeSuffix}</span>
//       </div>
//       <div className="mt-0.5 text-[10px] tabular-nums text-slate-500">
//         to {slot.endTime}
//         {slot.duration ? ` · ${slot.duration}m` : ""}
//         {showDate && slot.date ? ` · ${formatDateToDDMMYYYY(slot.date)}` : ""}
//       </div>

//       {/* doctor / patient */}
//       {isBooked && slot.patientName ? (
//         <div className="mt-1.5 flex items-center gap-1 truncate rounded-md bg-white/80 px-1.5 py-1 text-[10px] font-semibold text-[#6E4700] ring-1 ring-[#EBCB85]/60">
//           <User className="h-3 w-3 shrink-0" />
//           <span className="truncate">{slot.patientName}</span>
//         </div>
//       ) : (
//         doctorName && (
//           <div className="mt-1.5 truncate text-[10px] text-slate-500" title={`${doctorName}${doctorSpecialization ? `, ${doctorSpecialization}` : ""}`}>
//             <span className="font-semibold text-slate-600">{doctorName}</span>
//           </div>
//         )
//       )}

//       {/* actions */}
//       {!isBreak && (
//         <div className="mt-2 flex items-center gap-1">
//           {isBooked && (
//             <button
//               type="button"
//               onClick={(e) => {
//                 e.stopPropagation();
//                 onViewBooking();
//               }}
//               className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#12263A] py-1 text-[10px] font-semibold text-white hover:bg-[#1B3550]"
//             >
//               <Eye className="h-3 w-3" />
//               View
//             </button>
//           )}
//           {isBlocked && (
//             <button
//               type="button"
//               onClick={(e) => {
//                 e.stopPropagation();
//                 onToggleStatus();
//               }}
//               className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white py-1 text-[10px] font-semibold text-slate-700 hover:bg-slate-50"
//             >
//               <Unlock className="h-3 w-3" />
//               Unblock
//             </button>
//           )}
//           {isAvailable && (
//             <button
//               type="button"
//               title="Block this slot"
//               aria-label="Block this slot"
//               onClick={(e) => {
//                 e.stopPropagation();
//                 onToggleStatus();
//               }}
//               className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-white py-1 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 hover:text-slate-800"
//             >
//               <Lock className="h-3 w-3" />
//               Block
//             </button>
//           )}
//           <button
//             type="button"
//             title="Delete slot"
//             aria-label="Delete slot"
//             onClick={(e) => {
//               e.stopPropagation();
//               onDelete();
//             }}
//             className="rounded-lg bg-white p-1 text-slate-400 ring-1 ring-slate-200 hover:bg-[#FDF2F2] hover:text-[#C23B3B] hover:ring-[#F0C4C4]"
//           >
//             <Trash2 className="h-3 w-3" />
//           </button>
//         </div>
//       )}
//     </div>
//   );
// };

// export default AppointmentSlots;





import React, { useState, useEffect, useMemo, useRef } from "react";
import api from "../utils/api";   // ✅ axios instance with ?clientId auto-added
import {
  Clock,
  Calendar,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  Coffee,
  Sparkles,
  RefreshCw,
  Search,
  Filter,
  Users,
  Sun,
  Moon,
  User,
  Stethoscope,
  ChevronDown,
  Eye,
  Phone,
  MapPin,
  FileText,
  CreditCard,
  Activity,
  PieChart,
  Check,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  X,
  Lock,
  Unlock,
  IndianRupee,
  Repeat,
  RotateCcw
} from "lucide-react";
import {
  FaUserMd,
  FaCalendarCheck,
  FaClock,
  FaTimes,
  FaRupeeSign,
  FaCheckCircle,
  FaRegCalendarAlt,
  FaPlus,
  FaTrashAlt,
  FaEye,
  FaUserInjured,
  FaSort,
  FaSortAmountDown,
  FaSortAmountUp
} from "react-icons/fa";
import {
  FiUsers,
  FiUserCheck,
  FiClock,
  FiFilter,
  FiTrash2,
  FiPlus,
  FiRefreshCw,
  FiCheckCircle,
  FiXCircle,
  FiCalendar,
  FiSun,
  FiMoon,
  FiCoffee,
  FiAlertCircle,
  FiChevronDown,
  FiChevronUp,
  FiDownload,
  FiEdit2
} from "react-icons/fi";
import "./EmployeeDashboard.css";
import "./EmployeeLeaves.css";

// Time Helper Utilities
const timeToMinutes = (timeStr) => {
  if (!timeStr) return 0;
  const parts = timeStr.trim().split(":");
  const h = parseInt(parts[0], 10) || 0;
  const m = parseInt(parts[1], 10) || 0;
  return h * 60 + m;
};

const minutesTo12Hour = (mins) => {
  let h = Math.floor(mins / 60);
  const m = mins % 60;
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12;
  h = h ? h : 12;
  const strH = String(h).padStart(2, "0");
  const strM = String(m).padStart(2, "0");
  return `${strH}:${strM} ${ampm}`;
};

const minutesTo24Hour = (mins) => {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

const DAYS_OF_WEEK = [
  "All",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday"
];

const formatDateToDDMMYYYY = (dateString) => {
  if (!dateString) return "N/A";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "N/A";
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  } catch (error) {
    return "N/A";
  }
};

const getDayNameFromDate = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00");
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", { weekday: "long" });
};

const getTodayStr = () => {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(
    n.getDate()
  ).padStart(2, "0")}`;
};

const enumerateDateRange = (startStr, endStr) => {
  if (!startStr || !endStr) return [];
  const start = new Date(startStr + "T00:00:00");
  const end = new Date(endStr + "T00:00:00");
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return [];
  if (end < start) return [];
  const out = [];
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    out.push(`${yyyy}-${mm}-${dd}`);
  }
  return out;
};

const AppointmentSlots = () => {
  const todayStr = getTodayStr();

  const userRole = localStorage.getItem("userRole");
  const doctorLoginData = (() => {
    try {
      return JSON.parse(localStorage.getItem("employeeData") || localStorage.getItem("userData") || "{}") || {};
    } catch (e) { return {}; }
  })();
  const isDoctorUser =
    userRole === "employee" &&
    String(doctorLoginData.role || "").toLowerCase().includes("doctor");
  const loggedInDoctorName = doctorLoginData.name || localStorage.getItem("employeeName") || "";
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
  const isOwnDoctorSlot = (slot) => {
    const slotDoctorName =
      (slot.doctorId && typeof slot.doctorId === "object" && slot.doctorId.name) ||
      slot.doctorName ||
      "";
    const a = normalizeDoctorName(slotDoctorName);
    return a !== "" && a === normalizeDoctorName(loggedInDoctorName);
  };
  const keepOwnSlots = (list) => (isDoctorUser ? list.filter(isOwnDoctorSlot) : list);

  const slotsReqId = useRef(0);
  const deletingSlotIdsRef = useRef(new Set());
  const [slots, setSlots] = useState([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState(null);
  const [loading, setLoading] = useState(false);

  const [shiftFilter, setShiftFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDay, setSelectedDay] = useState(getDayNameFromDate(todayStr) || "Monday");
  const [selectedDate, setSelectedDate] = useState(todayStr);

  const [showShiftDropdown, setShowShiftDropdown] = useState(false);
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const shiftFilterRef = useRef(null);
  const statusFilterRef = useRef(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showBookModal, setShowBookModal] = useState(false);
  const [selectedSlotForBook, setSelectedSlotForBook] = useState(null);
  const [patientNameInput, setPatientNameInput] = useState("");
  const [patientPhoneInput, setPatientPhoneInput] = useState("");

  const [showBookingDetailsModal, setShowBookingDetailsModal] = useState(false);
  const [selectedBookingDetails, setSelectedBookingDetails] = useState(null);
  const [bookingDetailsLoading, setBookingDetailsLoading] = useState(false);

  const [doctors, setDoctors] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(false);

  const [newSlotDoctor, setNewSlotDoctor] = useState("");
  const [newSlotDays, setNewSlotDays] = useState([]);
  const [newSlotStartDate, setNewSlotStartDate] = useState("");
  const [newSlotEndDate, setNewSlotEndDate] = useState("");
  const [newSlotStartTime, setNewSlotStartTime] = useState("09:00");
  const [newSlotEndTime, setNewSlotEndTime] = useState("09:20");
  const [newSlotGap, setNewSlotGap] = useState(5);
  const [newSlotShift, setNewSlotShift] = useState("Morning Shift");
  const [newSlotConsultationFee, setNewSlotConsultationFee] = useState(300);
  const [newSlotDuration, setNewSlotDuration] = useState(20);
  const [generatingSlots, setGeneratingSlots] = useState(false);

  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (shiftFilterRef.current && !shiftFilterRef.current.contains(e.target)) {
        setShowShiftDropdown(false);
      }
      if (statusFilterRef.current && !statusFilterRef.current.contains(e.target)) {
        setShowStatusDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    fetchDoctors();
  }, []);

  useEffect(() => {
    fetchSlots(selectedDate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate]);

  const getStoredClientId = () => {
    const direct = localStorage.getItem("clientId");
    if (direct && direct.trim()) return direct.trim();
    const custom = localStorage.getItem("clientCustomId");
    if (custom && custom.trim()) return custom.trim();
    for (const key of ["userData", "doctorData", "employeeData", "adminData"]) {
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.clientId) return String(parsed.clientId).trim();
        }
      } catch {
        // ignore parse errors
      }
    }
    return "";
  };

  const fetchDoctors = async () => {
    setDoctorsLoading(true);
    try {
      const clientId = getStoredClientId();
      const res = await api.get("/doctors/getalldoctors", {
        params: clientId ? { clientId } : {},
      });
      let doctorsData = [];
      if (res.data && res.data.success) {
        if (res.data.data && Array.isArray(res.data.data)) doctorsData = res.data.data;
        else if (Array.isArray(res.data)) doctorsData = res.data;
        else doctorsData = res.data.data || [];
      } else if (Array.isArray(res.data)) {
        doctorsData = res.data;
      }
      const filtered = clientId
        ? doctorsData.filter(
            (doc) =>
              String(doc.clientId || "").trim().toUpperCase() === clientId.toUpperCase()
          )
        : doctorsData;
      setDoctors(filtered);
    } catch (err) {
      console.error("Error fetching doctors:", err);
      setDoctors([]);
    } finally {
      setDoctorsLoading(false);
    }
  };

  const fetchSlots = async (dateParam = selectedDate) => {
    const reqId = ++slotsReqId.current;
    setLoading(true);
    try {
      const params = {};

      if (!dateParam || dateParam === todayStr) {
        params.today = "true";
      } else {
        params.date = dateParam;
      }

      const clientId = getStoredClientId();
      if (clientId) {
        params.clientId = clientId;
      }

      const slotsRes = await api.get("/appointment-slots", { params });   // ✅ changed
      if (reqId !== slotsReqId.current) return;
      if (slotsRes && slotsRes.data && slotsRes.data.success) {
        const rawSlots = keepOwnSlots(slotsRes.data.slots || []);
        const slotsData = clientId
          ? rawSlots.filter(
              (s) =>
                String(s.clientId || "").trim().toUpperCase() === clientId.toUpperCase()
            )
          : rawSlots;
        setSlots(slotsData);
      } else {
        setSlots([]);
      }
    } catch (error) {
      if (reqId !== slotsReqId.current) return;
      console.error("Error fetching slots:", error);
      setSlots([]);
    } finally {
      if (reqId === slotsReqId.current) setLoading(false);
    }
  };

  const fetchBookingDetails = async (slot) => {
    if (!slot) return;

    const buildFromSlot = () => ({
      patientName: slot.patientName || "N/A",
      patientPhone: slot.patientPhone || "N/A",
      patientAge: slot.patientAge || "N/A",
      patientGender: slot.patientGender || "Male",
      patientAddress: slot.patientAddress || "N/A",
      dayOfWeek: slot.dayOfWeek || "N/A",
      appointmentDate: slot.date || "N/A",
      startTime: slot.startTime || "N/A",
      endTime: slot.endTime || "N/A",
      doctorName:
        (slot.doctorId && typeof slot.doctorId === "object" && slot.doctorId.name) ||
        slot.doctorName ||
        "N/A",
      doctorSpecialization:
        (slot.doctorId && typeof slot.doctorId === "object" && slot.doctorId.specialization) ||
        slot.doctorSpecialization ||
        "",
      purpose: slot.purpose || "General Consultation",
      consultationFee: slot.consultationFee || 300,
      paymentStatus: slot.paymentStatus || "Pending",
      status: slot.status || "booked",
      bookingData: null,
      slotData: slot,
    });

    setSelectedBookingDetails(buildFromSlot());
    setShowBookingDetailsModal(true);

    if (!slot._id) {
      setBookingDetailsLoading(false);
      return;
    }

    setBookingDetailsLoading(true);
    try {
      const res = await api.get("/appointment-slots/getallbookings");   // ✅ changed

      if (res && res.data && res.data.success) {
        const bookings = res.data.bookings || [];
        const booking = bookings.find((b) => {
          if (b.slotId === slot._id || b.slotId === slot.slotId) return true;
          if (b.slotDetails) {
            const sd = b.slotDetails;
            if (sd.startTime === slot.startTime && sd.dayOfWeek === slot.dayOfWeek) return true;
            if (sd.date === slot.date && sd.startTime === slot.startTime) return true;
          }
          return false;
        });

        if (booking) {
          const slotDetails = booking.slotDetails || {};
          setSelectedBookingDetails({
            patientName: booking.patientName || slot.patientName || "N/A",
            patientPhone: booking.patientPhone || slot.patientPhone || "N/A",
            patientAge: booking.patientAge || slot.patientAge || "N/A",
            patientGender: booking.patientGender || slot.patientGender || "N/A",
            patientAddress: booking.patientAddress || slot.patientAddress || "N/A",
            dayOfWeek: slotDetails.dayOfWeek || booking.dayOfWeek || slot.dayOfWeek || "N/A",
            appointmentDate: slotDetails.date || booking.date || slot.date || "N/A",
            startTime: slotDetails.startTime || booking.startTime || slot.startTime || "N/A",
            endTime: slotDetails.endTime || booking.endTime || slot.endTime || "N/A",
            doctorName: slotDetails.doctorName || booking.doctorName || slot.doctorName || "N/A",
            doctorSpecialization:
              slotDetails.doctorSpecialization ||
              booking.doctorSpecialization ||
              slot.doctorSpecialization ||
              "",
            purpose: booking.purpose || slot.purpose || "General Consultation",
            consultationFee: booking.consultationFee || slot.consultationFee || 300,
            paymentStatus: booking.paymentStatus || slot.paymentStatus || "Pending",
            status: booking.status || slot.status || "booked",
            bookingData: booking,
            slotData: slot,
          });
        }
      }
    } catch (error) {
      console.error("Error fetching booking details:", error);
    } finally {
      setBookingDetailsLoading(false);
    }
  };

  const handleToggleStatus = async (slot) => {
    if (slot.type === "break") return;

    let newStatus = "available";
    if (slot.status === "available") newStatus = "blocked";
    else if (slot.status === "blocked") newStatus = "available";
    else if (slot.status === "booked") {
      await fetchBookingDetails(slot);
      return;
    }

    setSlots((prev) =>
      prev.map((s) => (s.slotId === slot.slotId ? { ...s, status: newStatus, patientName: "" } : s))
    );

    try {
      if (slot._id && !slot._id.startsWith("local_")) {
        await api.put(`/appointment-slots/${slot._id}`, {   // ✅ changed
          status: newStatus
        }).catch(() => null);
      }
      showToast(`Slot status changed to '${newStatus}'`, "info");
    } catch (e) {
      console.error("Error updating slot status:", e);
      fetchSlots();
    }
  };

  const handleConfirmBooking = async () => {
    if (!patientNameInput.trim()) {
      showToast("Please enter patient name", "error");
      return;
    }

    if (!selectedSlotForBook) return;

    const updated = {
      status: "booked",
      patientName: patientNameInput,
      patientPhone: patientPhoneInput
    };

    setSlots((prev) =>
      prev.map((s) => (s.slotId === selectedSlotForBook.slotId ? { ...s, ...updated } : s))
    );

    try {
      if (selectedSlotForBook._id && !selectedSlotForBook._id.startsWith("local_")) {
        await api.put(`/appointment-slots/${selectedSlotForBook._id}`, updated)   // ✅ changed
          .catch(() => null);
      }
      showToast(`Booked appointment for ${patientNameInput}!`, "success");
    } catch (e) {
      console.error("Error booking slot:", e);
      fetchSlots();
    } finally {
      setShowBookModal(false);
      setPatientNameInput("");
      setPatientPhoneInput("");
      setSelectedSlotForBook(null);
    }
  };

  const handleDeleteSlot = async (slotId, _id) => {
    if (deletingSlotIdsRef.current.has(slotId)) return;
    if (!window.confirm("Are you sure you want to delete this appointment slot?")) return;

    const cleanId = _id ? String(_id).trim() : "";

    if (!cleanId || cleanId.startsWith("local_")) {
      setSlots((prev) => prev.filter((s) => s.slotId !== slotId));
      showToast("Slot removed", "info");
      return;
    }

    deletingSlotIdsRef.current.add(slotId);

    try {
      const res = await api.delete(`/appointment-slots/${cleanId}`);   // ✅ changed

      if (res?.data?.success) {
        setSlots((prev) => prev.filter((s) => s.slotId !== slotId));
        showToast("Slot deleted successfully", "success");
      } else {
        showToast(res?.data?.message || "Failed to delete slot", "error");
        fetchSlots();
      }
    } catch (e) {
      const status = e?.response?.status;
      const data = e?.response?.data;
      console.error("❌ Delete failed:", data || e.message);

      if (status === 404) {
        setSlots((prev) => prev.filter((s) => s.slotId !== slotId));
        showToast("Slot not found in DB — refreshing list", "info");
        fetchSlots();
      } else {
        showToast(data?.message || e.message || "Delete failed", "error");
        fetchSlots();
      }
    } finally {
      deletingSlotIdsRef.current.delete(slotId);
    }
  };

  const toggleDaySelection = (day) => {
    setNewSlotDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleAddCustomSlot = async () => {
    if (!newSlotDoctor) {
      showToast("Please select a doctor", "error");
      return;
    }

    let datesToUse = [];
    let daysToUse = [];

    if (newSlotStartDate && newSlotEndDate) {
      const range = enumerateDateRange(newSlotStartDate, newSlotEndDate);
      if (range.length === 0) {
        showToast("Invalid date range (end must be ≥ start)", "error");
        return;
      }
      if (range.length > 90) {
        showToast("Date range too large. Max 90 days allowed.", "error");
        return;
      }
      datesToUse = range;
    } else if (newSlotStartDate && !newSlotEndDate) {
      datesToUse = [newSlotStartDate];
    } else if (!newSlotStartDate && newSlotEndDate) {
      showToast("Please select a Start Date first", "error");
      return;
    } else {
      daysToUse = newSlotDays;
    }

    if (datesToUse.length === 0 && daysToUse.length === 0) {
      showToast("Please select a date range or at least one day", "error");
      return;
    }

    const sStartMins = timeToMinutes(newSlotStartTime);
    const sEndMins = timeToMinutes(newSlotEndTime);

    if (sEndMins <= sStartMins) {
      showToast("End time must be after start time", "error");
      return;
    }

    const selectedDoctor = doctors.find((d) => d._id === newSlotDoctor);
    if (!selectedDoctor) {
      showToast("Selected doctor not found", "error");
      return;
    }

    const allNewSlots = [];

    if (datesToUse.length > 0) {
      for (const dateStr of datesToUse) {
        const dayName = getDayNameFromDate(dateStr);
        let curr = sStartMins;
        let slotIdx = 1;

        while (curr + newSlotDuration <= sEndMins) {
          const sStart = curr;
          const sEnd = curr + newSlotDuration;

          allNewSlots.push({
            dayOfWeek: dayName,
            date: dateStr,
            startTime: minutesTo12Hour(sStart),
            endTime: minutesTo12Hour(sEnd),
            startTime24: minutesTo24Hour(sStart),
            endTime24: minutesTo24Hour(sEnd),
            duration: newSlotDuration,
            gap: newSlotGap || 0,
            shift: newSlotShift,
            type: "op",
            status: "available",
            consultationFee: newSlotConsultationFee,
            doctorId: selectedDoctor._id,
            doctorName: selectedDoctor.name,
            doctorSpecialization: selectedDoctor.specialization,
            slotNumber: slotIdx++
          });

          curr = sEnd + (newSlotGap || 0);
        }
      }
    } else {
      for (const day of daysToUse) {
        let curr = sStartMins;
        let slotIdx = 1;

        while (curr + newSlotDuration <= sEndMins) {
          const sStart = curr;
          const sEnd = curr + newSlotDuration;

          allNewSlots.push({
            dayOfWeek: day,
            startTime: minutesTo12Hour(sStart),
            endTime: minutesTo12Hour(sEnd),
            startTime24: minutesTo24Hour(sStart),
            endTime24: minutesTo24Hour(sEnd),
            duration: newSlotDuration,
            gap: newSlotGap || 0,
            shift: newSlotShift,
            type: "op",
            status: "available",
            consultationFee: newSlotConsultationFee,
            doctorId: selectedDoctor._id,
            doctorName: selectedDoctor.name,
            doctorSpecialization: selectedDoctor.specialization,
            slotNumber: slotIdx++
          });

          curr = sEnd + (newSlotGap || 0);
        }
      }
    }

    if (allNewSlots.length === 0) {
      showToast("No slots could be generated in the given time range", "error");
      return;
    }

    setGeneratingSlots(true);
    try {
      const res = await api.post("/appointment-slots", {   // ✅ changed
        slots: allNewSlots
      });

      const data = res?.data || {};
      const created = data.created || [];
      const skipped = data.skipped || [];
      const createdCount = data.createdCount ?? created.length;
      const skippedCount = data.skippedCount ?? skipped.length;

      if (createdCount > 0) {
        setSlots((prev) => [...prev, ...keepOwnSlots(created)]);

        let rangeInfo = "";
        if (datesToUse.length > 0) {
          if (datesToUse.length === 1) {
            rangeInfo = `on ${formatDateToDDMMYYYY(datesToUse[0])}`;
          } else {
            rangeInfo = `from ${formatDateToDDMMYYYY(datesToUse[0])} to ${formatDateToDDMMYYYY(
              datesToUse[datesToUse.length - 1]
            )} (${datesToUse.length} days)`;
          }
        } else {
          rangeInfo = `on ${daysToUse.length} day(s)`;
        }

        const skipMsg =
          skippedCount > 0 ? ` • ${skippedCount} skipped (duplicate/invalid)` : "";

        showToast(
          `Added ${createdCount} slots for ${selectedDoctor.name} ${rangeInfo}${skipMsg}`,
          skippedCount > 0 && createdCount === 0 ? "error" : "success"
        );
      } else {
        showToast(
          skippedCount > 0
            ? `No slots created — ${skippedCount} skipped (all duplicates)`
            : "Failed to create slots. Please try again.",
          "error"
        );
      }

      setShowAddModal(false);
      setNewSlotDoctor("");
      setNewSlotDays([]);
      setNewSlotStartDate("");
      setNewSlotEndDate("");
      setNewSlotStartTime("09:00");
      setNewSlotEndTime("09:20");
      setNewSlotGap(5);
      setNewSlotShift("Morning Shift");
      setNewSlotConsultationFee(300);
      setNewSlotDuration(20);
    } catch (e) {
      console.error("Error adding slots:", e);
      showToast(
        e?.response?.data?.message || "Error adding slots. Please try again.",
        "error"
      );
    } finally {
      setGeneratingSlots(false);
    }
  };

  const clientDoctorIds = useMemo(
    () => new Set(doctors.map((d) => String(d._id))),
    [doctors]
  );

  const uniqueDoctors = useMemo(() => {
    const doctorMap = new Map();
    slots.forEach((slot) => {
      const slotDocId =
        slot.doctorId && typeof slot.doctorId === "object"
          ? slot.doctorId._id
          : slot.doctorId;
      if (doctors.length > 0 && slotDocId && !clientDoctorIds.has(String(slotDocId))) {
        return;
      }
      if (slot.doctorId && typeof slot.doctorId === "object") {
        const doc = slot.doctorId;
        if (!doctorMap.has(doc._id)) {
          doctorMap.set(doc._id, doc);
        }
      } else if (slot.doctorId && typeof slot.doctorId === "string") {
        if (!doctorMap.has(slot.doctorId)) {
          doctorMap.set(slot.doctorId, {
            _id: slot.doctorId,
            name: slot.doctorName || "Unknown Doctor"
          });
        }
      }
    });
    return Array.from(doctorMap.values());
  }, [slots, doctors.length, clientDoctorIds]);

  useEffect(() => {
    if (isDoctorUser && uniqueDoctors.length === 1 && selectedDoctorId !== uniqueDoctors[0]._id) {
      setSelectedDoctorId(uniqueDoctors[0]._id);
    }
  }, [isDoctorUser, uniqueDoctors, selectedDoctorId]);

  const selectedDoctorSlots = useMemo(() => {
    if (!selectedDoctorId) return [];
    return slots.filter((s) => {
      const slotDoctorId = typeof s.doctorId === "object" ? s.doctorId?._id : s.doctorId;
      return slotDoctorId === selectedDoctorId && s.type !== "break";
    });
  }, [slots, selectedDoctorId]);

  const doctorStatusStats = useMemo(() => {
    const total = selectedDoctorSlots.length;
    const booked = selectedDoctorSlots.filter((s) => s.status === "booked").length;
    const available = selectedDoctorSlots.filter((s) => s.status === "available").length;
    const blocked = selectedDoctorSlots.filter((s) => s.status === "blocked").length;
    return { total, booked, available, blocked };
  }, [selectedDoctorSlots]);

  const filteredByDoctor = useMemo(() => {
    if (selectedDoctorId) {
      return slots.filter((s) => {
        const slotDoctorId = typeof s.doctorId === "object" ? s.doctorId?._id : s.doctorId;
        return slotDoctorId === selectedDoctorId;
      });
    }
    return slots;
  }, [slots, selectedDoctorId]);

  const currentDaySlots = useMemo(() => {
    let base = filteredByDoctor;

    if (selectedDate) {
      base = base.filter((s) => s.date === selectedDate);
    } else if (selectedDay !== "All") {
      base = base.filter(
        (s) =>
          (!s.date || s.date === "") &&
          s.dayOfWeek?.toLowerCase() === selectedDay.toLowerCase()
      );
    }
    return base;
  }, [filteredByDoctor, selectedDay, selectedDate]);

  const filteredSlots = useMemo(() => {
    return currentDaySlots.filter((slot) => {
      if (shiftFilter !== "All") {
        if (shiftFilter === "Morning" && !slot.shift?.toLowerCase().includes("morning"))
          return false;
        if (shiftFilter === "Evening" && !slot.shift?.toLowerCase().includes("evening"))
          return false;
        if (shiftFilter === "Break" && slot.type !== "break") return false;
      }
      if (statusFilter !== "All" && slot.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchTime =
          (slot.startTime || "").toLowerCase().includes(query) ||
          (slot.endTime || "").toLowerCase().includes(query);
        const matchPatient = (slot.patientName || "").toLowerCase().includes(query);
        const matchStatus = (slot.status || "").toLowerCase().includes(query);
        const doctorName = slot.doctorId?.name || slot.doctorName || "";
        const matchDoctor = doctorName.toLowerCase().includes(query);
        if (!matchTime && !matchPatient && !matchStatus && !matchDoctor) return false;
      }
      return true;
    });
  }, [currentDaySlots, shiftFilter, statusFilter, searchQuery]);

  const stats = useMemo(() => {
    const totalSlotsCount = slots.filter((s) => s.type !== "break").length;
    const dayTotalSlots = currentDaySlots.filter((s) => s.type !== "break").length;
    const dayAvailableSlots = currentDaySlots.filter(
      (s) => s.status === "available" && s.type !== "break"
    ).length;
    const dayBookedSlots = currentDaySlots.filter((s) => s.status === "booked").length;
    const dayBlockedSlots = currentDaySlots.filter((s) => s.status === "blocked").length;

    const opTotalMins = currentDaySlots
      .filter((s) => s.type !== "break")
      .reduce((acc, curr) => acc + (curr.duration || 20), 0);
    const opHoursStr = (opTotalMins / 60).toFixed(1);

    let dateTotal = 0,
      dateBooked = 0,
      dateAvailable = 0,
      dateBlocked = 0;
    if (selectedDate) {
      const dateSlots = filteredByDoctor.filter(
        (s) => s.type !== "break" && s.date === selectedDate
      );
      dateTotal = dateSlots.length;
      dateBooked = dateSlots.filter((s) => s.status === "booked").length;
      dateAvailable = dateSlots.filter((s) => s.status === "available").length;
      dateBlocked = dateSlots.filter((s) => s.status === "blocked").length;
    }

    return {
      totalSlotsCount,
      dayTotalSlots,
      dayAvailableSlots,
      dayBookedSlots,
      dayBlockedSlots,
      opHoursStr,
      dateTotal,
      dateBooked,
      dateAvailable,
      dateBlocked
    };
  }, [slots, currentDaySlots, filteredByDoctor, selectedDate]);

  const morningShiftSlots = filteredSlots.filter((s) =>
    s.shift?.toLowerCase().includes("morning")
  );
  const eveningShiftSlots = filteredSlots.filter((s) =>
    s.shift?.toLowerCase().includes("evening")
  );

  const getDoctorDisplayName = (slot) => {
    if (slot.doctorId && typeof slot.doctorId === "object" && slot.doctorId.name) {
      return slot.doctorId.name;
    }
    if (slot.doctorName) {
      return slot.doctorName;
    }
    return "General OP Doctor";
  };

  const getDoctorSpecialization = (slot) => {
    if (slot.doctorId && typeof slot.doctorId === "object" && slot.doctorId.specialization) {
      return slot.doctorId.specialization;
    }
    if (slot.doctorSpecialization) {
      return slot.doctorSpecialization;
    }
    return "";
  };

  const getSelectedDoctorName = () => {
    if (!selectedDoctorId) return "All Doctors";
    const doc = uniqueDoctors.find((d) => d._id === selectedDoctorId);
    return doc?.name || "Unknown Doctor";
  };

  const getSelectedDoctor = () => {
    if (!selectedDoctorId) return null;
    return doctors.find((d) => d._id === selectedDoctorId);
  };

  const getShiftLabel = () => {
    if (shiftFilter === "All") return "Shift";
    return shiftFilter;
  };

  const getStatusLabel = () => {
    if (statusFilter === "All") return "Status";
    return statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1);
  };

  const handleCardClick = (filterType) => {
    if (filterType === "all") {
      setStatusFilter("All");
    } else if (filterType === "available") {
      setStatusFilter("available");
    } else if (filterType === "booked") {
      setStatusFilter("booked");
    }
  };

  const handleClearFilters = () => {
    setStatusFilter("All");
    setShiftFilter("All");
    setSearchQuery("");
    setSelectedDoctorId(null);
    setSelectedDay(getDayNameFromDate(todayStr) || "Monday");
    setSelectedDate(todayStr);
  };

  const isFilterActive =
    statusFilter !== "All" ||
    shiftFilter !== "All" ||
    searchQuery !== "" ||
    selectedDoctorId !== null ||
    selectedDate !== todayStr;

  const openAddModal = () => {
    setNewSlotDoctor("");
    setNewSlotDays([]);
    setNewSlotStartDate("");
    setNewSlotEndDate("");
    setNewSlotStartTime("09:00");
    setNewSlotEndTime("09:20");
    setNewSlotGap(5);
    setNewSlotShift("Morning Shift");
    setNewSlotConsultationFee(300);
    setNewSlotDuration(20);
    setShowAddModal(true);
  };

  const previewDatesCount = useMemo(() => {
    if (newSlotStartDate && newSlotEndDate) {
      return enumerateDateRange(newSlotStartDate, newSlotEndDate).length;
    }
    if (newSlotStartDate) return 1;
    return 0;
  }, [newSlotStartDate, newSlotEndDate]);

  const slotsPerDay = useMemo(() => {
    if (!newSlotStartTime || !newSlotEndTime) return 0;
    const diff = timeToMinutes(newSlotEndTime) - timeToMinutes(newSlotStartTime);
    if (diff <= 0) return 0;
    const step = newSlotDuration + (newSlotGap || 0);
    if (step <= 0) return 0;
    return Math.floor(diff / step);
  }, [newSlotStartTime, newSlotEndTime, newSlotDuration, newSlotGap]);

  const [stripOffset, setStripOffset] = useState(0);

  const dateStrip = useMemo(() => {
    const base = new Date();
    base.setHours(0, 0, 0, 0);
    return Array.from({ length: 10 }, (_, i) => {
      const d = new Date(base);
      d.setDate(base.getDate() + stripOffset + i);
      const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
        d.getDate()
      ).padStart(2, "0")}`;
      return {
        value,
        weekday: d.toLocaleDateString("en-US", { weekday: "short" }),
        day: d.getDate(),
        month: d.toLocaleDateString("en-US", { month: "short" }),
        isToday: value === todayStr
      };
    });
  }, [stripOffset, todayStr]);

  const handlePickDate = (val) => {
    setSelectedDate(val);
    if (!val) return;
    const dayName = getDayNameFromDate(val);
    if (dayName) setSelectedDay(dayName);
    const diff = Math.round(
      (new Date(`${val}T00:00:00`) - new Date(`${todayStr}T00:00:00`)) / 86400000
    );
    if (diff < stripOffset || diff > stripOffset + 9) setStripOffset(diff - 2);
  };

  const selDateObj = selectedDate ? new Date(`${selectedDate}T00:00:00`) : null;
  const weekdayLong = selDateObj
    ? selDateObj.toLocaleDateString("en-US", { weekday: "long" })
    : selectedDay === "All"
    ? "All days"
    : selectedDay;
  const monthYear = selDateObj
    ? selDateObj.toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : "Repeats every week";

  const totalForBar = stats.dayTotalSlots;
  const pct = (n) => (totalForBar > 0 ? (n / totalForBar) * 100 : 0);
  const utilisation = Math.round(pct(stats.dayBookedSlots));

  const toggleStatus = (key) => setStatusFilter((cur) => (cur === key ? "All" : key));

  const emptyDescription =
    slots.length === 0
      ? "Nothing has been scheduled yet. Add slots to open this day for bookings."
      : selectedDate
      ? `No slots match your filters on ${formatDateToDDMMYYYY(selectedDate)}.`
      : `No slots match your filters for ${selectedDay === "All" ? "any day" : selectedDay}.`;

  return (
    <div className="emp-dash">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700&family=Figtree:wght@400;500;600;700&display=swap');
        .slots-ui { font-family: 'Figtree', system-ui, -apple-system, 'Segoe UI', sans-serif; }
        .slots-ui .disp { font-family: 'Bricolage Grotesque', 'Figtree', system-ui, sans-serif; font-variant-numeric: tabular-nums; letter-spacing: -0.02em; }
        .slots-ui .noscroll { scrollbar-width: none; }
        .slots-ui .noscroll::-webkit-scrollbar { display: none; }
        .slots-ui button:focus-visible, .slots-ui input:focus-visible, .slots-ui select:focus-visible { outline: 2px solid #0F8B8D; outline-offset: 2px; }
        @keyframes slotsToast { from { transform: translateY(-8px); opacity: 0; } to { transform: none; opacity: 1; } }
        @keyframes slotsModal { from { transform: translateY(10px) scale(.985); opacity: 0; } to { transform: none; opacity: 1; } }
        .slots-toast { animation: slotsToast .22s ease-out; }
        .slots-modal { animation: slotsModal .2s ease-out; }
        @media (prefers-reduced-motion: reduce) { .slots-toast, .slots-modal { animation: none; } }
      `}</style>

      <main className="slots-ui p-2 sm:p-4 lg:p-6 max-w-[1600px] mx-auto text-[#12263A]">
        {toast && (
          <div
            role="status"
            className={`slots-toast fixed top-5 right-5 z-[70] flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lg ${
              toast.type === "error"
                ? "bg-[#C23B3B]"
                : toast.type === "info"
                ? "bg-[#12263A]"
                : "bg-[#0F8B8D]"
            }`}
          >
            {toast.type === "error" ? (
              <FiXCircle className="w-4 h-4 shrink-0" />
            ) : (
              <FiCheckCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        )}

        <header className="rounded-2xl bg-[#12263A] px-5 sm:px-7 pt-5 pb-5 text-white">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-end gap-4 min-w-0">
              {selDateObj ? (
                <div className="disp text-6xl sm:text-7xl font-bold leading-[0.85]">
                  {selDateObj.getDate()}
                </div>
              ) : (
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/10 flex items-center justify-center">
                  <Repeat className="w-7 h-7 text-white/80" />
                </div>
              )}
              <div className="pb-0.5 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="disp text-xl sm:text-2xl font-bold leading-tight">{weekdayLong}</h1>
                  {selectedDate === todayStr && (
                    <span className="rounded-full bg-[#0F8B8D] px-2.5 py-0.5 text-[11px] font-semibold">
                      Today
                    </span>
                  )}
                </div>
                <p className="text-sm text-white/60">{monthYear}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0F8B8D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0C7274] transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add slots
              </button>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
            <div className="inline-flex rounded-lg bg-white/10 p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  if (!selectedDate) handlePickDate(todayStr);
                }}
                className={`rounded-md px-3 py-1.5 transition-colors ${
                  selectedDate ? "bg-white text-[#12263A]" : "text-white/70 hover:text-white"
                }`}
              >
                By date
              </button>
              <button
                type="button"
                onClick={() => setSelectedDate("")}
                className={`rounded-md px-3 py-1.5 transition-colors ${
                  !selectedDate ? "bg-white text-[#12263A]" : "text-white/70 hover:text-white"
                }`}
              >
                Weekly template
              </button>
            </div>

            {selectedDate ? (
              <div className="flex flex-1 min-w-0 items-center gap-2">
                <button
                  type="button"
                  aria-label="Earlier dates"
                  onClick={() => setStripOffset((o) => o - 7)}
                  className="shrink-0 rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="noscroll flex flex-1 min-w-0 gap-1.5 overflow-x-auto">
                  {dateStrip.map((d) => {
                    const active = d.value === selectedDate;
                    return (
                      <button
                        key={d.value}
                        type="button"
                        onClick={() => handlePickDate(d.value)}
                        aria-pressed={active}
                        className={`relative flex w-[54px] shrink-0 flex-col items-center rounded-lg py-1.5 transition-colors ${
                          active ? "bg-white text-[#12263A]" : "text-white/75 hover:bg-white/10"
                        }`}
                      >
                        <span className="text-[11px] font-medium">{d.weekday}</span>
                        <span className="disp text-lg font-bold leading-tight">{d.day}</span>
                        <span className="text-[10px] opacity-70">{d.month}</span>
                        {d.isToday && (
                          <span
                            className={`absolute top-1 right-1.5 h-1.5 w-1.5 rounded-full ${
                              active ? "bg-[#0F8B8D]" : "bg-[#3CC4C6]"
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  aria-label="Later dates"
                  onClick={() => setStripOffset((o) => o + 7)}
                  className="shrink-0 rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <label className="shrink-0 flex items-center gap-2 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-semibold">
                  <Calendar className="w-4 h-4 text-white/70" />
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => handlePickDate(e.target.value)}
                    className="bg-transparent text-white text-xs font-semibold [color-scheme:dark] focus:outline-none w-[118px]"
                    aria-label="Pick a date"
                  />
                </label>
              </div>
            ) : (
              <div className="noscroll flex flex-1 min-w-0 gap-1.5 overflow-x-auto">
                {DAYS_OF_WEEK.map((day) => {
                  const active = selectedDay === day;
                  const count =
                    day === "All"
                      ? filteredByDoctor.filter((s) => s.type !== "break").length
                      : filteredByDoctor.filter((s) => {
                          if (s.type === "break") return false;
                          if (s.date && s.date !== "") return false;
                          return s.dayOfWeek?.toLowerCase() === day.toLowerCase();
                        }).length;
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setSelectedDay(day)}
                      aria-pressed={active}
                      className={`shrink-0 rounded-lg px-3.5 py-1.5 text-left transition-colors ${
                        active ? "bg-white text-[#12263A]" : "text-white/75 hover:bg-white/10"
                      }`}
                    >
                      <div className="text-xs font-semibold">{day === "All" ? "All days" : day}</div>
                      <div className="text-[11px] opacity-70">{count} slots</div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </header>

        <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <div className="flex items-baseline gap-2">
              <span className="disp text-4xl font-bold">{stats.dayTotalSlots}</span>
              <span className="text-sm text-slate-500">
                {selectedDate ? "slots on this day" : `slots in the ${weekdayLong} template`}
              </span>
            </div>
            <div className="flex items-center gap-5 text-sm text-slate-500">
              <span>
                <b className="text-[#12263A]">{utilisation}%</b> booked
              </span>
              <span>
                <b className="text-[#12263A]">{stats.opHoursStr}</b> OP hours
              </span>
            </div>
          </div>

          <div
            className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-slate-100"
            role="img"
            aria-label={`${stats.dayBookedSlots} booked, ${stats.dayAvailableSlots} available, ${stats.dayBlockedSlots} blocked`}
          >
            <div className="bg-[#D98E04] transition-all" style={{ width: `${pct(stats.dayBookedSlots)}%` }} />
            <div className="bg-[#0F8B8D] transition-all" style={{ width: `${pct(stats.dayAvailableSlots)}%` }} />
            <div className="bg-[#9AA5B1] transition-all" style={{ width: `${pct(stats.dayBlockedSlots)}%` }} />
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {[
              { key: "All", label: "All", n: stats.dayTotalSlots, dot: "bg-[#12263A]" },
              { key: "available", label: "Available", n: stats.dayAvailableSlots, dot: "bg-[#0F8B8D]" },
              { key: "booked", label: "Booked", n: stats.dayBookedSlots, dot: "bg-[#D98E04]" },
              { key: "blocked", label: "Blocked", n: stats.dayBlockedSlots, dot: "bg-[#9AA5B1]" }
            ].map((item) => {
              const active = statusFilter === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => (item.key === "All" ? setStatusFilter("All") : toggleStatus(item.key))}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors ${
                    active
                      ? "border-[#12263A] bg-[#12263A] text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <span className={`h-2.5 w-2.5 rounded-sm ${item.dot} ${active ? "ring-1 ring-white/60" : ""}`} />
                  {item.label}
                  <span className={`tabular-nums ${active ? "text-white/80" : "text-slate-400"}`}>{item.n}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="mt-4 flex flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by time, patient or doctor"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm placeholder:text-slate-400 focus:border-[#0F8B8D]"
            />
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5 text-sm font-semibold">
            {[
              { key: "All", label: "All shifts" },
              { key: "Morning", label: "Morning" },
              { key: "Evening", label: "Evening" },
              { key: "Break", label: "Break" }
            ].map((opt) => (
              <button
                key={opt.key}
                type="button"
                aria-pressed={shiftFilter === opt.key}
                onClick={() => setShiftFilter(opt.key)}
                className={`rounded-[10px] px-3.5 py-2 transition-colors ${
                  shiftFilter === opt.key
                    ? "bg-[#12263A] text-white"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {isFilterActive && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              <X className="h-4 w-4" />
              Reset filters
            </button>
          )}
        </section>

        {uniqueDoctors.length > 0 && (
          <section className="mt-3">
            <div className="noscroll flex gap-2 overflow-x-auto pb-1">
              {!isDoctorUser && (
                <button
                  type="button"
                  aria-pressed={!selectedDoctorId}
                  onClick={() => {
                    setSelectedDoctorId(null);
                    setStatusFilter("All");
                  }}
                  className={`flex shrink-0 items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors ${
                    !selectedDoctorId
                      ? "border-[#12263A] bg-[#12263A] text-white"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                      !selectedDoctorId ? "bg-white/15" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <Users className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold leading-tight">All doctors</span>
                    <span className={`block text-xs ${!selectedDoctorId ? "text-white/60" : "text-slate-400"}`}>
                      {
                        slots.filter((s) => {
                          if (s.type === "break") return false;
                          if (selectedDate) return s.date === selectedDate;
                          return true;
                        }).length
                      }{" "}
                      slots
                    </span>
                  </span>
                </button>
              )}

              {uniqueDoctors.map((doc) => {
                const isSelected = selectedDoctorId === doc._id;
                const doctorSlots = slots.filter((s) => {
                  if (s.type === "break") return false;
                  const slotDoctorId = typeof s.doctorId === "object" ? s.doctorId?._id : s.doctorId;
                  if (slotDoctorId !== doc._id) return false;
                  if (selectedDate) return s.date === selectedDate;
                  return true;
                });
                return (
                  <button
                    key={doc._id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedDoctorId(doc._id);
                      setStatusFilter("All");
                    }}
                    className={`flex max-w-[230px] shrink-0 items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors ${
                      isSelected
                        ? "border-[#0F8B8D] bg-[#0F8B8D] text-white"
                        : "border-slate-200 bg-white hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
                        isSelected ? "bg-white/20" : "bg-[#E3F3F3] text-[#0F8B8D]"
                      }`}
                    >
                      {doc.name ? doc.name.charAt(0).toUpperCase() : "D"}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold leading-tight" title={doc.name}>
                        {doc.name || "Doctor"}
                      </span>
                      <span className={`block text-xs ${isSelected ? "text-white/75" : "text-slate-400"}`}>
                        {doctorSlots.length} slots
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedDoctorId && (
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#BFE3E3] bg-[#EEF8F8] px-4 py-2.5 text-sm">
                <div className="flex items-center gap-2 text-[#0B5E60]">
                  <Stethoscope className="h-4 w-4" />
                  <span className="font-semibold">{getSelectedDoctorName()}</span>
                  <span className="text-[#0B5E60]/70">
                    {getSelectedDoctor()?.specialization || "General Physician"}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-[#0B5E60]/80">
                  <span>{doctorStatusStats.total} scheduled</span>
                  <span>{doctorStatusStats.booked} booked</span>
                  {!isDoctorUser && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDoctorId(null);
                        setStatusFilter("All");
                      }}
                      className="font-semibold text-[#0B5E60] underline underline-offset-2"
                    >
                      Show all doctors
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        <section className="mt-6">
          {loading ? (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8" aria-busy="true">
              {Array.from({ length: 16 }).map((_, i) => (
                <div key={i} className="h-[104px] animate-pulse rounded-2xl border border-slate-200 bg-white p-3">
                  <div className="h-5 w-24 rounded bg-slate-100" />
                  <div className="mt-2 h-3 w-32 rounded bg-slate-100" />
                  <div className="mt-6 h-8 w-full rounded-lg bg-slate-100" />
                </div>
              ))}
            </div>
          ) : filteredSlots.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E3F3F3] text-[#0F8B8D]">
                <Calendar className="h-7 w-7" />
              </div>
              <h3 className="disp mt-4 text-xl font-bold">No slots to show</h3>
              <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">{emptyDescription}</p>
              <div className="mt-5 flex items-center justify-center gap-2">
                {isFilterActive && (
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Reset filters
                  </button>
                )}
                <button
                  type="button"
                  onClick={openAddModal}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0F8B8D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0C7274]"
                >
                  <Plus className="h-4 w-4" />
                  Add slots
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {(shiftFilter === "All" || shiftFilter === "Morning") && morningShiftSlots.length > 0 && (
                <ShiftSection
                  icon={<Sun className="h-4 w-4" />}
                  iconTone="bg-[#FFF1D0] text-[#A86B00]"
                  title="Morning"
                  range="09:00 AM to 02:00 PM"
                  count={morningShiftSlots.length}
                >
                  {morningShiftSlots.map((slot) => (
                    <SlotCard
                      key={slot._id || slot.slotId}
                      slot={slot}
                      showDate={!selectedDate}
                      getDoctorName={getDoctorDisplayName}
                      getDoctorSpecialization={getDoctorSpecialization}
                      onToggleStatus={() => handleToggleStatus(slot)}
                      onDelete={() => handleDeleteSlot(slot.slotId, slot._id)}
                      onViewBooking={() => fetchBookingDetails(slot)}
                    />
                  ))}
                </ShiftSection>
              )}

              {(shiftFilter === "All" || shiftFilter === "Break") && (
                <div className="flex items-center gap-3 rounded-xl bg-[#F1EDFB] px-4 py-3 text-sm text-[#4F3A91]">
                  <Coffee className="h-4 w-4 shrink-0" />
                  <span className="font-semibold">Break</span>
                  <span className="text-[#4F3A91]/80">02:00 PM to 03:00 PM, no OP slots</span>
                </div>
              )}

              {(shiftFilter === "All" || shiftFilter === "Evening") && eveningShiftSlots.length > 0 && (
                <ShiftSection
                  icon={<Moon className="h-4 w-4" />}
                  iconTone="bg-[#E4E9F7] text-[#3A4BA3]"
                  title="Evening"
                  range="03:00 PM to 09:00 PM"
                  count={eveningShiftSlots.length}
                >
                  {eveningShiftSlots.map((slot) => (
                    <SlotCard
                      key={slot._id || slot.slotId}
                      slot={slot}
                      showDate={!selectedDate}
                      getDoctorName={getDoctorDisplayName}
                      getDoctorSpecialization={getDoctorSpecialization}
                      onToggleStatus={() => handleToggleStatus(slot)}
                      onDelete={() => handleDeleteSlot(slot.slotId, slot._id)}
                      onViewBooking={() => fetchBookingDetails(slot)}
                    />
                  ))}
                </ShiftSection>
              )}
            </div>
          )}
        </section>

        {showAddModal && (
          <ModalShell
            title="Add slots"
            subtitle="Create slots for a date range, or repeat them on chosen weekdays."
            icon={<Plus className="h-5 w-5" />}
            onClose={() => setShowAddModal(false)}
            footer={
              <>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddCustomSlot}
                  disabled={
                    generatingSlots ||
                    !newSlotDoctor ||
                    (!newSlotStartDate && newSlotDays.length === 0) ||
                    !newSlotStartTime ||
                    !newSlotEndTime
                  }
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0F8B8D] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0C7274] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {generatingSlots ? (
                    <FiRefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                  {generatingSlots ? "Adding slots" : "Add slots"}
                </button>
              </>
            }
          >
            <div className="space-y-5">
              <Field label="Doctor" required>
                <div className="relative">
                  <Stethoscope className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <select
                    value={newSlotDoctor}
                    onChange={(e) => setNewSlotDoctor(e.target.value)}
                    className={`${INPUT_CLS} appearance-none pl-9 pr-8`}
                  >
                    <option value="">Select a doctor</option>
                    {doctorsLoading ? (
                      <option value="" disabled>
                        Loading doctors
                      </option>
                    ) : doctors.length === 0 ? (
                      <option value="" disabled>
                        No doctors available
                      </option>
                    ) : (
                      doctors.map((doc) => (
                        <option key={doc._id} value={doc._id}>
                          {doc.name} ({doc.specialization})
                        </option>
                      ))
                    )}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-slate-400" />
                </div>
              </Field>

              <div className="rounded-xl border border-slate-200 p-4">
                <div className="mb-3 text-sm font-semibold">When</div>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="From date">
                    <input
                      type="date"
                      value={newSlotStartDate}
                      onChange={(e) => {
                        setNewSlotStartDate(e.target.value);
                        if (newSlotEndDate && e.target.value > newSlotEndDate) {
                          setNewSlotEndDate(e.target.value);
                        }
                      }}
                      className={INPUT_CLS}
                    />
                  </Field>
                  <Field label="To date">
                    <input
                      type="date"
                      value={newSlotEndDate}
                      min={newSlotStartDate || undefined}
                      onChange={(e) => setNewSlotEndDate(e.target.value)}
                      disabled={!newSlotStartDate}
                      className={`${INPUT_CLS} disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400`}
                    />
                  </Field>
                </div>

                {newSlotStartDate && (
                  <div className="mt-3 inline-flex flex-wrap items-center gap-2 rounded-lg bg-[#EEF8F8] px-3 py-1.5 text-xs font-semibold text-[#0B5E60]">
                    {newSlotEndDate ? (
                      <span>
                        {formatDateToDDMMYYYY(newSlotStartDate)} to {formatDateToDDMMYYYY(newSlotEndDate)},{" "}
                        {previewDatesCount} days
                      </span>
                    ) : (
                      <span>
                        {getDayNameFromDate(newSlotStartDate)}, {formatDateToDDMMYYYY(newSlotStartDate)}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setNewSlotStartDate("");
                        setNewSlotEndDate("");
                      }}
                      aria-label="Clear dates"
                      className="text-[#0B5E60]/70 hover:text-[#0B5E60]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                <div className="mt-4">
                  <div className="mb-1.5 text-xs font-semibold text-slate-600">
                    Or repeat on weekdays
                  </div>
                  <div
                    className={`flex flex-wrap gap-1.5 ${
                      newSlotStartDate ? "pointer-events-none opacity-40" : ""
                    }`}
                  >
                    {DAYS_OF_WEEK.filter((d) => d !== "All").map((day) => {
                      const isSelected = newSlotDays.includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => toggleDaySelection(day)}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                            isSelected
                              ? "border-[#0F8B8D] bg-[#0F8B8D] text-white"
                              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          {day.substring(0, 3)}
                        </button>
                      );
                    })}
                  </div>
                  {newSlotStartDate && (
                    <p className="mt-1.5 text-xs text-slate-500">
                      Weekdays are off while a date range is set.
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Start time" required>
                  <input
                    type="time"
                    value={newSlotStartTime}
                    onChange={(e) => setNewSlotStartTime(e.target.value)}
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="End time" required>
                  <input
                    type="time"
                    value={newSlotEndTime}
                    onChange={(e) => setNewSlotEndTime(e.target.value)}
                    className={INPUT_CLS}
                  />
                </Field>
              </div>

              <Field label="Slot length (minutes)">
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="5"
                    max="120"
                    step="5"
                    value={newSlotDuration}
                    onChange={(e) => setNewSlotDuration(Math.max(5, parseInt(e.target.value) || 20))}
                    className={`${INPUT_CLS} w-24`}
                  />
                  <div className="ml-auto flex gap-1">
                    {[15, 20, 25, 30].map((dur) => (
                      <button
                        key={dur}
                        type="button"
                        onClick={() => setNewSlotDuration(dur)}
                        className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
                          newSlotDuration === dur
                            ? "border-[#12263A] bg-[#12263A] text-white"
                            : "border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {dur}
                      </button>
                    ))}
                  </div>
                </div>
              </Field>

              <Field label="Gap between slots (minutes)">
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    max="30"
                    value={newSlotGap}
                    onChange={(e) => setNewSlotGap(Math.max(0, parseInt(e.target.value) || 0))}
                    className={`${INPUT_CLS} w-24`}
                  />
                  <div className="ml-auto flex gap-1">
                    {[0, 5, 10, 15].map((gap) => (
                      <button
                        key={gap}
                        type="button"
                        onClick={() => setNewSlotGap(gap)}
                        className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
                          newSlotGap === gap
                            ? "border-[#12263A] bg-[#12263A] text-white"
                            : "border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {gap}
                      </button>
                    ))}
                  </div>
                </div>
              </Field>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label="Consultation fee (₹)">
                  <input
                    type="number"
                    min="0"
                    step="50"
                    value={newSlotConsultationFee}
                    onChange={(e) =>
                      setNewSlotConsultationFee(Math.max(0, parseInt(e.target.value) || 0))
                    }
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="Shift" required>
                  <div className="relative">
                    <select
                      value={newSlotShift}
                      onChange={(e) => setNewSlotShift(e.target.value)}
                      className={`${INPUT_CLS} appearance-none pr-8`}
                    >
                      <option value="Morning Shift">Morning Shift</option>
                      <option value="Evening Shift">Evening Shift</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-slate-400" />
                  </div>
                </Field>
              </div>

              {newSlotDoctor &&
                (newSlotStartDate || newSlotDays.length > 0) &&
                newSlotStartTime &&
                newSlotEndTime && (
                  <div className="rounded-xl bg-[#12263A] p-4 text-sm text-white">
                    <div className="font-semibold">
                      {doctors.find((d) => d._id === newSlotDoctor)?.name}
                    </div>
                    <div className="mt-1 text-white/70">
                      {newSlotStartDate
                        ? newSlotEndDate
                          ? `${formatDateToDDMMYYYY(newSlotStartDate)} to ${formatDateToDDMMYYYY(
                              newSlotEndDate
                            )} (${previewDatesCount} days)`
                          : `${formatDateToDDMMYYYY(newSlotStartDate)} (${getDayNameFromDate(
                              newSlotStartDate
                            )})`
                        : `Every ${newSlotDays.join(", ")}`}
                    </div>
                    <div className="text-white/70">
                      {newSlotStartTime} to {newSlotEndTime}, {newSlotDuration} min slots,{" "}
                      {newSlotGap} min gap, {newSlotShift}
                    </div>
                    <div className="mt-2 font-semibold text-[#6FD6D8]">
                      {slotsPerDay} slots per {newSlotStartDate ? "date" : "day"}
                      {previewDatesCount > 1 && `, about ${slotsPerDay * previewDatesCount} in total`}
                      , ₹{newSlotConsultationFee} each
                    </div>
                  </div>
                )}
            </div>
          </ModalShell>
        )}

        {showBookModal && selectedSlotForBook && (
          <ModalShell
            title="Book this slot"
            subtitle="Add the patient's details to confirm the appointment."
            icon={<Users className="h-5 w-5" />}
            size="sm"
            onClose={() => setShowBookModal(false)}
            footer={
              <>
                <button
                  type="button"
                  onClick={() => setShowBookModal(false)}
                  className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmBooking}
                  className="rounded-lg bg-[#0F8B8D] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0C7274]"
                >
                  Confirm booking
                </button>
              </>
            }
          >
            <div className="mb-5 rounded-xl bg-[#12263A] p-4 text-white">
              <div className="disp text-2xl font-bold">
                {selectedSlotForBook.startTime}
                <span className="ml-2 text-base font-medium text-white/60">
                  to {selectedSlotForBook.endTime}
                </span>
              </div>
              <div className="mt-1 text-sm text-white/70">
                {selectedSlotForBook.dayOfWeek}
                {selectedSlotForBook.date && `, ${formatDateToDDMMYYYY(selectedSlotForBook.date)}`}, {selectedSlotForBook.duration} min
              </div>
              {getDoctorDisplayName(selectedSlotForBook) && (
                <div className="mt-2 text-sm font-semibold text-[#6FD6D8]">
                  {getDoctorDisplayName(selectedSlotForBook)}
                  {getDoctorSpecialization(selectedSlotForBook) &&
                    `, ${getDoctorSpecialization(selectedSlotForBook)}`}
                </div>
              )}
            </div>

            <div className="space-y-4">
              <Field label="Patient name" required>
                <input
                  type="text"
                  placeholder="Full name"
                  value={patientNameInput}
                  onChange={(e) => setPatientNameInput(e.target.value)}
                  className={INPUT_CLS}
                />
              </Field>
              <Field label="Phone number">
                <input
                  type="text"
                  placeholder="+91 98765 43210"
                  value={patientPhoneInput}
                  onChange={(e) => setPatientPhoneInput(e.target.value)}
                  className={INPUT_CLS}
                />
              </Field>
            </div>
          </ModalShell>
        )}

        {showBookingDetailsModal && selectedBookingDetails && (
          <ModalShell
            title="Booking details"
            subtitle="Patient and appointment information."
            icon={<User className="h-5 w-5" />}
            size="sm"
            onClose={() => {
              setShowBookingDetailsModal(false);
              setSelectedBookingDetails(null);
            }}
            footer={
              <button
                type="button"
                onClick={() => {
                  setShowBookingDetailsModal(false);
                  setSelectedBookingDetails(null);
                }}
                className="rounded-lg bg-[#12263A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1B3550]"
              >
                Close
              </button>
            }
          >
            {bookingDetailsLoading ? (
              <div className="py-10 text-center text-sm text-slate-500">
                <RefreshCw className="mx-auto mb-2 h-5 w-5 animate-spin text-[#0F8B8D]" />
                Loading booking details
              </div>
            ) : (
              <div className="space-y-5">
                <div className="rounded-xl bg-[#12263A] p-4 text-white">
                  <div className="disp text-2xl font-bold">
                    {selectedBookingDetails.startTime && selectedBookingDetails.startTime !== "N/A"
                      ? selectedBookingDetails.startTime
                      : "N/A"}
                    {selectedBookingDetails.endTime && selectedBookingDetails.endTime !== "N/A" && (
                      <span className="ml-2 text-base font-medium text-white/60">
                        to {selectedBookingDetails.endTime}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-sm text-white/70">
                    {selectedBookingDetails.dayOfWeek || "N/A"}
                    {selectedBookingDetails.appointmentDate &&
                      selectedBookingDetails.appointmentDate !== "N/A" &&
                      `, ${formatDateToDDMMYYYY(selectedBookingDetails.appointmentDate)}`}
                  </div>
                  <div className="mt-2 text-sm font-semibold text-[#6FD6D8]">
                    {selectedBookingDetails.doctorName || "N/A"}
                    {selectedBookingDetails.doctorSpecialization &&
                      `, ${selectedBookingDetails.doctorSpecialization}`}
                  </div>
                </div>

                <dl className="grid grid-cols-2 gap-x-4 gap-y-4 text-sm">
                  <div>
                    <dt className="text-xs text-slate-500">Patient</dt>
                    <dd className="font-semibold">{selectedBookingDetails.patientName || "N/A"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Phone</dt>
                    <dd className="font-semibold">{selectedBookingDetails.patientPhone || "N/A"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Age</dt>
                    <dd className="font-semibold">{selectedBookingDetails.patientAge || "N/A"} yrs</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Gender</dt>
                    <dd className="font-semibold capitalize">
                      {selectedBookingDetails.patientGender || "N/A"}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-xs text-slate-500">Reason for visit</dt>
                    <dd className="font-semibold">
                      {selectedBookingDetails.purpose || "General Consultation"}
                    </dd>
                  </div>
                  {selectedBookingDetails.patientAddress &&
                    selectedBookingDetails.patientAddress !== "N/A" && (
                      <div className="col-span-2">
                        <dt className="text-xs text-slate-500">Address</dt>
                        <dd className="font-semibold">{selectedBookingDetails.patientAddress}</dd>
                      </div>
                    )}
                </dl>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4">
                  <div>
                    <div className="text-xs text-slate-500">Fee</div>
                    <div className="disp text-xl font-bold">
                      ₹{selectedBookingDetails.consultationFee || 300}
                    </div>
                  </div>
                  <div>
                    <div className="mb-1 text-xs text-slate-500">Payment</div>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        selectedBookingDetails.paymentStatus === "Paid"
                          ? "bg-[#DDF3EA] text-[#1B6B4B]"
                          : "bg-[#FFF1D0] text-[#8A5A00]"
                      }`}
                    >
                      {selectedBookingDetails.paymentStatus || "Pending"}
                    </span>
                  </div>
                  <div>
                    <div className="mb-1 text-xs text-slate-500">Status</div>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        selectedBookingDetails.status === "completed"
                          ? "bg-[#DDF3EA] text-[#1B6B4B]"
                          : selectedBookingDetails.status === "cancelled"
                          ? "bg-[#FBE0E0] text-[#9B2C2C]"
                          : "bg-[#E3EDFB] text-[#1F4E8C]"
                      }`}
                    >
                      {selectedBookingDetails.status || "booked"}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </ModalShell>
        )}
      </main>
    </div>
  );
};

const INPUT_CLS =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#12263A] placeholder:text-slate-400 focus:border-[#0F8B8D]";

const Field = ({ label, required, children }) => (
  <label className="block">
    <span className="mb-1.5 block text-xs font-semibold text-slate-600">
      {label}
      {required && <span className="ml-0.5 text-[#C23B3B]">*</span>}
    </span>
    {children}
  </label>
);

const ModalShell = ({ title, subtitle, icon, onClose, footer, children, size = "lg" }) => (
  <div
    className="slots-ui fixed inset-0 z-[60] flex items-center justify-center bg-[#0B1A2A]/60 p-4 backdrop-blur-[2px]"
    onMouseDown={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}
    role="dialog"
    aria-modal="true"
    aria-label={title}
  >
    <div
      className={`slots-modal flex max-h-[92vh] w-full flex-col overflow-hidden rounded-2xl bg-white text-[#12263A] shadow-2xl ${
        size === "sm" ? "max-w-md" : "max-w-xl"
      }`}
    >
      <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E3F3F3] text-[#0F8B8D]">
            {icon}
          </div>
          <div>
            <h3 className="disp text-lg font-bold leading-tight">{title}</h3>
            {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
      <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3">
        {footer}
      </div>
    </div>
  </div>
);

const ShiftSection = ({ icon, iconTone, title, range, count, children }) => (
  <div>
    <div className="mb-3 flex items-center gap-3">
      <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${iconTone}`}>{icon}</div>
      <h3 className="disp text-lg font-bold">{title}</h3>
      <span className="hidden text-sm text-slate-500 sm:inline">{range}</span>
      <div className="h-px flex-1 bg-slate-200" />
      <span className="text-sm font-semibold text-slate-500">{count} slots</span>
    </div>
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8">
      {children}
    </div>
  </div>
);

const SlotCard = ({
  slot,
  showDate,
  getDoctorName,
  getDoctorSpecialization,
  onToggleStatus,
  onDelete,
  onViewBooking
}) => {
  const isAvailable = slot.status === "available";
  const isBooked = slot.status === "booked";
  const isBlocked = slot.status === "blocked";
  const isBreak = slot.type === "break";

  const doctorName = getDoctorName(slot);
  const doctorSpecialization = getDoctorSpecialization(slot);

  const [timeMain, timeSuffix] = String(slot.startTime || "").split(" ");

  const tone = isBooked
    ? {
        border: "border-[#EBCB85]",
        bg: "bg-gradient-to-br from-[#FFF8E6] to-white",
        time: "text-[#7A4F00]",
        dot: "bg-[#D98E04]",
        label: "Booked",
        labelCls: "text-[#8A5A00]"
      }
    : isBlocked
    ? {
        border: "border-slate-200",
        bg: "bg-slate-50",
        time: "text-slate-400",
        dot: "bg-[#9AA5B1]",
        label: "Blocked",
        labelCls: "text-slate-500"
      }
    : isBreak
    ? {
        border: "border-[#D9CFF3]",
        bg: "bg-[#F6F3FD]",
        time: "text-[#4F3A91]",
        dot: "bg-[#7A5AC8]",
        label: "Break",
        labelCls: "text-[#4F3A91]"
      }
    : {
        border: "border-[#CDE9E9]",
        bg: "bg-gradient-to-br from-[#F0FAFA] to-white",
        time: "text-[#0B5E60]",
        dot: "bg-[#0F8B8D]",
        label: "Open",
        labelCls: "text-[#0B6B6D]"
      };

  return (
    <div
      onClick={() => {
        if (isBooked) onViewBooking();
      }}
      style={
        isBlocked
          ? {
              backgroundImage:
                "repeating-linear-gradient(135deg, transparent 0 7px, rgba(154,165,177,.13) 7px 8px)"
            }
          : undefined
      }
      className={`group relative overflow-hidden rounded-2xl border ${tone.border} ${tone.bg} px-3 pb-2.5 pt-2.5 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md ${
        isBooked ? "cursor-pointer" : ""
      }`}
    >
      <div className="flex items-center justify-between gap-1">
        <span className={`inline-flex items-center gap-1 text-[10px] font-bold ${tone.labelCls}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} />
          {tone.label}
        </span>
        {!isBreak && (
          <span className="inline-flex items-center rounded-md bg-white/80 px-1.5 py-px text-[10px] font-bold text-[#12263A] ring-1 ring-slate-200/70">
            <IndianRupee className="h-2.5 w-2.5" />
            {slot.consultationFee !== undefined ? slot.consultationFee : 300}
          </span>
        )}
      </div>

      <div className="mt-1.5 flex items-baseline gap-1">
        <span className={`disp text-[22px] font-bold leading-none ${tone.time}`}>{timeMain}</span>
        <span className={`text-[10px] font-bold ${tone.time} opacity-70`}>{timeSuffix}</span>
      </div>
      <div className="mt-0.5 text-[10px] tabular-nums text-slate-500">
        to {slot.endTime}
        {slot.duration ? ` · ${slot.duration}m` : ""}
        {showDate && slot.date ? ` · ${formatDateToDDMMYYYY(slot.date)}` : ""}
      </div>

      {isBooked && slot.patientName ? (
        <div className="mt-1.5 flex items-center gap-1 truncate rounded-md bg-white/80 px-1.5 py-1 text-[10px] font-semibold text-[#6E4700] ring-1 ring-[#EBCB85]/60">
          <User className="h-3 w-3 shrink-0" />
          <span className="truncate">{slot.patientName}</span>
        </div>
      ) : (
        doctorName && (
          <div className="mt-1.5 truncate text-[10px] text-slate-500" title={`${doctorName}${doctorSpecialization ? `, ${doctorSpecialization}` : ""}`}>
            <span className="font-semibold text-slate-600">{doctorName}</span>
          </div>
        )
      )}

      {!isBreak && (
        <div className="mt-2 flex items-center gap-1">
          {isBooked && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onViewBooking();
              }}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#12263A] py-1 text-[10px] font-semibold text-white hover:bg-[#1B3550]"
            >
              <Eye className="h-3 w-3" />
              View
            </button>
          )}
          {isBlocked && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleStatus();
              }}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white py-1 text-[10px] font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Unlock className="h-3 w-3" />
              Unblock
            </button>
          )}
          {isAvailable && (
            <button
              type="button"
              title="Block this slot"
              aria-label="Block this slot"
              onClick={(e) => {
                e.stopPropagation();
                onToggleStatus();
              }}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-white py-1 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 hover:text-slate-800"
            >
              <Lock className="h-3 w-3" />
              Block
            </button>
          )}
          <button
            type="button"
            title="Delete slot"
            aria-label="Delete slot"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="rounded-lg bg-white p-1 text-slate-400 ring-1 ring-slate-200 hover:bg-[#FDF2F2] hover:text-[#C23B3B] hover:ring-[#F0C4C4]"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  );
};

export default AppointmentSlots;