// // DoctorManagement.js - Complete with Premium Modal UI

// import React, { useState, useEffect, useMemo, useRef } from "react";
// import axios from "axios";
// import { API_BASE_URL } from "../config";
// import { useNavigate } from "react-router-dom";
// import {
//   FaSearch, FaCalendarAlt, FaClock, FaUserMd, FaStethoscope, FaTimes,
//   FaPhoneAlt, FaEnvelope, FaMapMarkerAlt, FaGraduationCap, FaBriefcase,
//   FaRupeeSign, FaLock, FaEye, FaEyeSlash, FaKey, FaPrint, FaCheckCircle,
//   FaTimesCircle, FaTrashAlt, FaAward
// } from "react-icons/fa";
// import {
//   FiUsers, FiUserCheck, FiUserX, FiAward, FiFilter, FiDownload, FiTrash2,
//   FiPlus, FiEdit2, FiEye, FiRefreshCw, FiCheckCircle, FiXCircle, FiClock,
//   FiCalendar, FiChevronDown, FiChevronUp, FiCheck
// } from "react-icons/fi";
// import "./EmployeeDashboard.css";
// import "./EmployeeLeaves.css";

// const DEFAULT_SPECIALIZATIONS = [
//   "General Physician", "Cardiologist", "Dermatologist", "Endocrinologist",
//   "Gastroenterologist", "Gynecologist", "Neurologist", "Ophthalmologist",
//   "Orthopedic", "Pediatrician", "Psychiatrist", "Pulmonologist", "Radiologist",
//   "Surgeon", "Urologist", "General Medicine", "Family Physician"
// ];

// const TIME_OPTIONS = [
//   "05:00 AM", "05:30 AM", "06:00 AM", "06:30 AM", "07:00 AM", "07:30 AM",
//   "08:00 AM", "08:30 AM", "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM",
//   "11:00 AM", "11:30 AM", "12:00 PM", "12:30 PM", "01:00 PM", "01:30 PM",
//   "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM",
//   "05:00 PM", "05:30 PM", "06:00 PM", "06:30 PM", "07:00 PM", "07:30 PM",
//   "08:00 PM", "08:30 PM", "09:00 PM", "09:30 PM", "10:00 PM", "10:30 PM",
//   "11:00 PM", "11:30 PM", "12:00 AM"
// ];

// const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

// const VALIDITY_OPTIONS = [
//   "1 day", "2 days", "3 days", "4 days", "5 days", "6 days", "7 days",
//   "10 days", "15 days", "30 days"
// ];

// const EMPTY_FORM = {
//   name: "",
//   email: "",
//   phone: "",
//   password: "",
//   specialization: "",
//   qualification: "",
//   experience: "",
//   address: "",
//   consultationFee: "",
//   validity: "",
//   availableDays: [],
//   availableTimeStart: "",
//   availableTimeEnd: "",
//   status: "active"
// };

// export default function DoctorManagement() {
//   const navigate = useNavigate();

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
//   const loggedInDoctorEmail = String(doctorLoginData.email || "").trim().toLowerCase();
//   const normalizeDoctorName = (n) =>
//     String(n || "").toLowerCase().replace(/\bdr\b\.?/g, " ")
//       .replace(/[^a-z\s]/g, " ").split(/\s+/).filter(Boolean)
//       .map((w) => w.replace(/h/g, "").replace(/y/g, "i").replace(/(.)\1+/g, "$1"))
//       .sort().join(" ");
//   const isOwnDoctorRecord = (d) => {
//     const a = normalizeDoctorName(d.name);
//     if (a !== "" && a === normalizeDoctorName(loggedInDoctorName)) return true;
//     return loggedInDoctorEmail !== "" && String(d.email || "").trim().toLowerCase() === loggedInDoctorEmail;
//   };

//   const [doctors, setDoctors] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [formData, setFormData] = useState({ ...EMPTY_FORM });
//   const [editingId, setEditingId] = useState(null);
//   const [showForm, setShowForm] = useState(false);
//   const [showMobileFilters, setShowMobileFilters] = useState(false);

//   const [searchQuery, setSearchQuery] = useState("");
//   const [specializationFilter, setSpecializationFilter] = useState("All");
//   const [statusFilter, setStatusFilter] = useState("All");

//   const [showSpecDropdown, setShowSpecDropdown] = useState(false);
//   const [showStatusDropdown, setShowStatusDropdown] = useState(false);
//   const specDropdownRef = useRef(null);
//   const statusDropdownRef = useRef(null);

//   const [activeCardFilter, setActiveCardFilter] = useState("all");
//   const [selectedMonth, setSelectedMonth] = useState("");
//   const [toast, setToast] = useState(null);
//   const [selectedDoctor, setSelectedDoctor] = useState(null);
//   const [showDetailModal, setShowDetailModal] = useState(false);
//   const [submitting, setSubmitting] = useState(false);
//   const [showPassword, setShowPassword] = useState(false);
//   const [showPasswordInModal, setShowPasswordInModal] = useState(false);

//   const [currentPage, setCurrentPage] = useState(1);
//   const [itemsPerPage, setItemsPerPage] = useState(() => {
//     const saved = localStorage.getItem("doctorMgmt_itemsPerPage");
//     return saved ? parseInt(saved, 10) : 10;
//   });

//   useEffect(() => {
//     const handleClickOutside = (e) => {
//       if (specDropdownRef.current && !specDropdownRef.current.contains(e.target)) setShowSpecDropdown(false);
//       if (statusDropdownRef.current && !statusDropdownRef.current.contains(e.target)) setShowStatusDropdown(false);
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   const showToast = (message, type = "success") => {
//     setToast({ message, type });
//     setTimeout(() => setToast(null), 4000);
//   };

//   const handleRoleBasedNavigate = (path) => {
//     const userRole = localStorage.getItem("userRole");
//     if (userRole === "employee") {
//       const cleanPath = path.startsWith("/") ? path.substring(1) : path;
//       navigate(`/employee/${cleanPath}`);
//     } else {
//       navigate(path);
//     }
//   };

//   useEffect(() => { fetchDoctors(); }, []);

//   const fetchDoctors = async () => {
//     setLoading(true);
//     setError("");
//     try {
//       const res = await axios.get(`${API_BASE_URL}/doctors/getalldoctors`);
//       let doctorsData = [];
//       if (res.data && res.data.success) {
//         if (res.data.data && Array.isArray(res.data.data)) doctorsData = res.data.data;
//         else if (Array.isArray(res.data)) doctorsData = res.data;
//         else doctorsData = res.data.data || [];
//       } else if (Array.isArray(res.data)) {
//         doctorsData = res.data;
//       }
//       if (isDoctorUser) doctorsData = doctorsData.filter(isOwnDoctorRecord);
//       setDoctors(doctorsData);
//       if (doctorsData.length > 0 && !isDoctorUser) {
//         showToast(`Loaded ${doctorsData.length} doctors successfully!`);
//       }
//     } catch (err) {
//       setDoctors([]);
//       setError(err.response?.data?.message || "Failed to fetch doctor records");
//       showToast(err.response?.data?.message || "Failed to fetch doctor records", "error");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const addDoctor = async (payload) => await axios.post(`${API_BASE_URL}/doctors/adddoctor`, payload);
//   const updateDoctor = async (id, payload) => await axios.put(`${API_BASE_URL}/doctors/updatedoctor/${id}`, payload);
//   const deleteDoctor = async (id) => await axios.delete(`${API_BASE_URL}/doctors/deletedoctor/${id}`);

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({ 
//       ...prev, 
//       [name]: name === "name" ? value.toUpperCase() : value 
//     }));
//   };

//   const handleDayToggle = (day) => {
//     setFormData((prev) => ({
//       ...prev,
//       availableDays: prev.availableDays.includes(day)
//         ? prev.availableDays.filter((d) => d !== day)
//         : [...prev.availableDays, day]
//     }));
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!formData.name || !formData.phone || !formData.specialization) {
//       showToast("Please fill in Name, Phone, and Specialization", "error"); return;
//     }
//     if (!editingId && !formData.password) {
//       showToast("Please set a password for the new doctor", "error"); return;
//     }
//     if (!editingId && formData.password.length < 6) {
//       showToast("Password must be at least 6 characters long", "error"); return;
//     }
//     setSubmitting(true);
//     try {
//       const payload = { ...formData, name: formData.name.toUpperCase() };

//       if (payload.availableTimeStart && payload.availableTimeEnd) {
//         payload.availableTime = `${payload.availableTimeStart} - ${payload.availableTimeEnd}`;
//       } else if (payload.availableTimeStart) {
//         payload.availableTime = payload.availableTimeStart;
//       } else {
//         payload.availableTime = "";
//       }

//       delete payload.availableTimeStart;
//       delete payload.availableTimeEnd;

//       if (editingId && !payload.password) delete payload.password;

//       if (editingId) {
//         const res = await updateDoctor(editingId, payload);
//         if (res.data.success) {
//           setDoctors((prev) => prev.map((d) => (d._id === editingId ? res.data.data : d)));
//           showToast("Doctor record updated successfully!");
//         }
//       } else {
//         const res = await addDoctor(payload);
//         if (res.data.success) {
//           setDoctors((prev) => [res.data.data, ...prev]);
//           showToast("Doctor added successfully!");
//         }
//       }
//       setFormData({ ...EMPTY_FORM });
//       setEditingId(null);
//       setShowForm(false);
//     } catch (err) {
//       console.error("Error saving doctor:", err);
//       showToast(err.response?.data?.message || "Failed to save doctor", "error");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleEdit = (doctor) => {
//     let startTime = "";
//     let endTime = "";
//     if (doctor.availableTime) {
//       const parts = doctor.availableTime.split(" - ");
//       if (parts.length === 2) {
//         startTime = parts[0].trim();
//         endTime = parts[1].trim();
//       } else {
//         startTime = doctor.availableTime;
//       }
//     }

//     setFormData({
//       name: doctor.name || "",
//       email: doctor.email || "",
//       phone: doctor.phone || "",
//       password: "",
//       specialization: doctor.specialization || "",
//       qualification: doctor.qualification || "",
//       experience: doctor.experience || "",
//       address: doctor.address || "",
//       consultationFee: doctor.consultationFee || "",
//       validity: doctor.validity || "",
//       availableDays: doctor.availableDays || [],
//       availableTimeStart: startTime,
//       availableTimeEnd: endTime,
//       status: doctor.status || "active"
//     });
//     setEditingId(doctor._id);
//     setShowForm(true);
//   };

//   const handleDelete = async (id) => {
//     if (!window.confirm("Are you sure you want to delete this doctor record?")) return;
//     try {
//       await deleteDoctor(id);
//       setDoctors((prev) => prev.filter((d) => d._id !== id));
//       showToast("Doctor record deleted successfully", "info");
//     } catch (err) {
//       showToast(err.response?.data?.message || "Failed to delete doctor record", "error");
//     }
//   };

//   const handleStatusToggle = async (doctor) => {
//     const newStatus = doctor.status === "active" ? "inactive" : "active";
//     try {
//       const res = await updateDoctor(doctor._id, { status: newStatus });
//       if (res.data.success) {
//         setDoctors((prev) =>
//           prev.map((d) => (d._id === doctor._id ? { ...d, status: newStatus } : d))
//         );
//         if (selectedDoctor && selectedDoctor._id === doctor._id) {
//           setSelectedDoctor((prev) => ({ ...prev, status: newStatus }));
//         }
//         showToast(`Doctor status updated to '${newStatus}'`);
//       }
//     } catch (err) {
//       showToast(err.response?.data?.message || "Failed to update status", "error");
//     }
//   };

//   const cancelForm = () => {
//     setFormData({ ...EMPTY_FORM });
//     setEditingId(null);
//     setShowForm(false);
//     setShowPassword(false);
//   };

//   const hasActiveFilters = searchQuery || specializationFilter !== "All" || statusFilter !== "All";

//   const clearFilters = () => {
//     setSearchQuery("");
//     setSpecializationFilter("All");
//     setStatusFilter("All");
//     setSelectedMonth("");
//     setActiveCardFilter("all");
//     setCurrentPage(1);
//     if (window.innerWidth < 1024) setShowMobileFilters(false);
//   };

//   const getSpecLabel = () => specializationFilter === "All" ? "Specialization" : specializationFilter;
//   const getStatusLabel = () => statusFilter === "All" ? "Status" : (statusFilter === "active" ? "Active" : "Inactive");

//   const uniqueSpecializations = useMemo(() => {
//     const fromData = doctors.map((d) => d.specialization).filter(Boolean);
//     return Array.from(new Set([...DEFAULT_SPECIALIZATIONS, ...fromData])).sort();
//   }, [doctors]);

//   const handleCardClick = (type) => {
//     setActiveCardFilter(type);
//     setCurrentPage(1);
//     if (type === "all") setStatusFilter("All");
//     else if (type === "active") setStatusFilter("active");
//     else if (type === "inactive") setStatusFilter("inactive");
//   };

//   const filteredDoctors = useMemo(() => {
//     return doctors.filter((d) => {
//       if (specializationFilter !== "All" && d.specialization !== specializationFilter) return false;
//       if (statusFilter !== "All" && d.status !== statusFilter) return false;
//       if (searchQuery.trim()) {
//         const q = searchQuery.toLowerCase();
//         return (
//           (d.name || "").toLowerCase().includes(q) ||
//           (d.phone || "").toLowerCase().includes(q) ||
//           (d.email || "").toLowerCase().includes(q) ||
//           (d.specialization || "").toLowerCase().includes(q) ||
//           (d.qualification || "").toLowerCase().includes(q) ||
//           (d.validity || "").toLowerCase().includes(q)
//         );
//       }
//       return true;
//     });
//   }, [doctors, specializationFilter, statusFilter, searchQuery]);

//   useEffect(() => { setCurrentPage(1); }, [searchQuery, specializationFilter, statusFilter]);

//   const stats = useMemo(() => {
//     const total = doctors.length;
//     const active = doctors.filter((d) => d.status === "active").length;
//     const inactive = doctors.filter((d) => d.status === "inactive").length;
//     const totalSpecializations = new Set(doctors.map((d) => d.specialization).filter(Boolean)).size;
//     return { total, active, inactive, totalSpecializations };
//   }, [doctors]);

//   const formatDate = (dateStr) => {
//     if (!dateStr) return "-";
//     return new Date(dateStr).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
//   };

//   const formatTime = (dateStr) => {
//     if (!dateStr) return "";
//     return new Date(dateStr).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
//   };

//   const downloadCSV = () => {
//     if (filteredDoctors.length === 0) {
//       alert("No doctor records available to download!"); return;
//     }
//     const headers = [
//       "Sl No", "Doctor ID", "Doctor Name", "Specialization", "Qualification",
//       "Experience (Years)", "Phone", "Email", "Consultation Fee (INR)",
//       "Validity", "Available Days", "Available Time", "Status", "Joined Date"
//     ];
//     const csvRows = [
//       headers.join(","),
//       ...filteredDoctors.map((d, idx) => {
//         const days = (d.availableDays || []).join("; ");
//         return [
//           idx + 1,
//           `"${d._id}"`,
//           `"${(d.name || "").replace(/"/g, '""')}"`,
//           `"${d.specialization || ""}"`,
//           `"${(d.qualification || "").replace(/"/g, '""')}"`,
//           `"${d.experience || "0"}"`,
//           `"${d.phone || ""}"`,
//           `"${d.email || ""}"`,
//           d.consultationFee || 0,
//           `"${(d.validity || "").replace(/"/g, '""')}"`,
//           `"${days}"`,
//           `"${d.availableTime || ""}"`,
//           `"${d.status || "active"}"`,
//           `"${formatDate(d.createdAt)}"`
//         ].join(",");
//       })
//     ];
//     const csvData = csvRows.join("\n");
//     const blob = new Blob([csvData], { type: "text/csv;charset=utf-8;" });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = `doctor_records_${new Date().toLocaleDateString().replace(/\//g, "-")}.csv`;
//     a.click();
//     URL.revokeObjectURL(url);
//     showToast(`Exported ${filteredDoctors.length} doctor records to CSV!`);
//   };

//   const totalPages = Math.ceil(filteredDoctors.length / itemsPerPage);
//   const indexOfLastItem = currentPage * itemsPerPage;
//   const indexOfFirstItem = indexOfLastItem - itemsPerPage;
//   const currentDoctors = filteredDoctors.slice(indexOfFirstItem, indexOfLastItem);

//   const handleItemsPerPageChange = (e) => {
//     const newValue = Number(e.target.value);
//     setItemsPerPage(newValue);
//     localStorage.setItem("doctorMgmt_itemsPerPage", String(newValue));
//     setCurrentPage(1);
//   };

//   const handlePrevPage = () => { if (currentPage > 1) setCurrentPage(currentPage - 1); };
//   const handleNextPage = () => { if (currentPage < totalPages) setCurrentPage(currentPage + 1); };
//   const handlePageClick = (page) => setCurrentPage(page);

//   const getPageNumbers = () => {
//     const pageNumbers = [];
//     for (let i = 1; i <= totalPages; i++) {
//       if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) pageNumbers.push(i);
//       else if (i === currentPage - 3 || i === currentPage + 3) pageNumbers.push("...");
//     }
//     return pageNumbers;
//   };

//   const getSpecializationBadgeStyle = (spec) => {
//     const colorMap = {
//       "Cardiologist": "bg-rose-50 text-rose-700 border-rose-200",
//       "Dermatologist": "bg-amber-50 text-amber-700 border-amber-200",
//       "General Physician": "bg-blue-50 text-blue-700 border-blue-200",
//       "General Medicine": "bg-cyan-50 text-cyan-700 border-cyan-200",
//       "Gynecologist": "bg-pink-50 text-pink-700 border-pink-200",
//       "Neurologist": "bg-purple-50 text-purple-700 border-purple-200",
//       "Orthopedic": "bg-teal-50 text-teal-700 border-teal-200",
//       "Pediatrician": "bg-emerald-50 text-emerald-700 border-emerald-200",
//       "Psychiatrist": "bg-indigo-50 text-indigo-700 border-indigo-200",
//       "Surgeon": "bg-red-50 text-red-700 border-red-200",
//       "Family Physician": "bg-orange-50 text-orange-700 border-orange-200"
//     };
//     return colorMap[spec] || "bg-violet-50 text-violet-700 border-violet-200";
//   };

//   if (loading) {
//     return (
//       <div className="emp-dash">
//         <div className="emp-dash__loading">
//           <div className="emp-dash__spinner" />
//           <p className="emp-dash__loading-text">Loading doctor records...</p>
//         </div>
//       </div>
//     );
//   }

//   if (error && doctors.length === 0) {
//     return (
//       <div className="emp-dash">
//         <main className="grid place-items-center min-h-[60vh] p-4">
//           <div className="emp-dash__card max-w-[520px] w-full">
//             <div className="emp-dash__card-header">
//               <div>
//                 <h3 className="emp-dash__card-title">Couldn't load doctor records</h3>
//                 <p className="emp-dash__card-desc text-red-600 mt-1">{error}</p>
//               </div>
//               <button type="button" className="emp-dash__card-link" onClick={fetchDoctors}>Retry</button>
//             </div>
//           </div>
//         </main>
//       </div>
//     );
//   }

//   return (
//     <div className="emp-dash op-font">
//       {/* ✅ OP Management jaisa SAME font/size: Segoe UI stack, 14px, weight 400, color rgb(50,49,48); table header 14px/600 */}
//       <style>{`
//         .op-font, .op-font *:not(svg):not(svg *) {
//           font-family: "Segoe UI WestEuropean", "Segoe UI", Quicksand, -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", sans-serif !important;
//           -webkit-font-smoothing: antialiased !important;
//           font-size: var(--op-fs, 14px) !important;
//           font-weight: 400 !important;
//           letter-spacing: normal !important;
//         }
//         .op-font { color: rgb(50, 49, 48); --op-fs: 14px; /* ← poore page ka font size yahin se badlo */ }
//         .op-font .op-ref-table td { color: rgb(50, 49, 48); word-break: break-word; }
//         .op-font .op-ref-table thead th, .op-font .op-ref-table thead th * {
//           font-size: var(--op-fs, 14px) !important;
//           font-weight: 600 !important;
//           text-transform: none !important;
//           color: rgb(50, 49, 48) !important;
//         }
//       `}</style>
//       <main className="p-2 sm:p-4 lg:p-6 space-y-4">

//         {toast && (
//           <div
//             className={`fixed top-5 right-5 z-[99999] flex items-center gap-3 px-5 py-1 rounded-xl shadow-xl text-white transition-all transform animate-bounce ${
//               toast.type === "error" ? "bg-red-600" : toast.type === "info" ? "bg-cyan-600" : "bg-emerald-600"
//             }`}
//           >
//             {toast.type === "error" ? <FiXCircle className="w-5 h-5" /> : <FiCheckCircle className="w-5 h-5" />}
//             <span className="font-medium text-sm">{toast.message}</span>
//           </div>
//         )}

//         {isDoctorUser && (() => {
//           const me = doctors[0];
//           if (!me) {
//             return (
//               <div className="emp-dash__card">
//                 <div className="emp-dash__card-body py-12 text-center text-gray-500">
//                   <FaStethoscope className="w-12 h-12 text-gray-300 mx-auto mb-3" />
//                   <p className="mb-1 text-sm font-semibold text-gray-800">Your doctor profile was not found</p>
//                   <p className="text-xs text-gray-500 max-w-xs mx-auto">
//                     No doctor record matches "{loggedInDoctorName || "this login"}". Please ask the admin to check your name in Doctor Management.
//                   </p>
//                 </div>
//               </div>
//             );
//           }
//           const meActive = me.status === "active";
//           const initial = me.name ? me.name.replace(/^Dr\.?\s*/i, "").charAt(0).toUpperCase() : "D";
//           const specBadge = getSpecializationBadgeStyle(me.specialization);
//           return (
//             <div className="w-full space-y-4">
//               <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-700 via-indigo-600 to-violet-600 text-white shadow-lg">
//                 <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full bg-white/10" />
//                 <div className="absolute right-20 -bottom-16 w-40 h-40 rounded-full bg-white/10" />
//                 <div className="relative p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center gap-4">
//                   <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur border border-white/30 flex items-center justify-center text-3xl font-black shadow-inner flex-shrink-0">
//                     {initial}
//                   </div>
//                   <div className="min-w-0 flex-1">
//                     <div className="text-[11px] font-bold uppercase tracking-widest text-white/70">My Profile</div>
//                     <h1 className="text-2xl sm:text-3xl font-black leading-tight truncate">{me.name}</h1>
//                     <div className="mt-2 flex flex-wrap items-center gap-2">
//                       <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/20 border border-white/30">
//                         <FiAward /> {me.specialization || "General Physician"}
//                       </span>
//                       <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full uppercase ${meActive ? "bg-emerald-400/90 text-emerald-950" : "bg-red-400/90 text-red-950"}`}>
//                         <span className="w-1.5 h-1.5 rounded-full bg-current" />
//                         {me.status || "active"}
//                       </span>
//                     </div>
//                   </div>
//                   <div className="flex flex-wrap gap-2">
//                     <button
//                       onClick={() => handleRoleBasedNavigate("/appointment-slots")}
//                       className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-indigo-700 bg-white rounded-lg hover:bg-indigo-50 transition-all shadow-sm"
//                     >
//                       <FaCalendarAlt className="w-3.5 h-3.5" /> My Slots
//                     </button>
//                   </div>
//                 </div>
//               </div>

//               <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
//                 {[
//                   { label: "Experience", value: me.experience ? `${me.experience} ${Number(me.experience) === 1 ? "year" : "years"}` : "-", icon: <FaBriefcase />, tone: "bg-blue-50 text-blue-600" },
//                   { label: "Consultation Fee", value: `₹${me.consultationFee || 0}`, icon: <FaRupeeSign />, tone: "bg-emerald-50 text-emerald-600" },
//                   { label: "Validity", value: me.validity || "-", icon: <FaCalendarAlt />, tone: "bg-amber-50 text-amber-600" },
//                   { label: "Joined", value: formatDate(me.createdAt), icon: <FiCalendar />, tone: "bg-violet-50 text-violet-600" }
//                 ].map((t) => (
//                   <div key={t.label} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex items-center gap-3">
//                     <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-base flex-shrink-0 ${t.tone}`}>{t.icon}</div>
//                     <div className="min-w-0">
//                       <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">{t.label}</div>
//                       <div className="text-sm font-extrabold text-slate-800 truncate" title={String(t.value)}>{t.value}</div>
//                     </div>
//                   </div>
//                 ))}
//               </div>

//               <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
//                 <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
//                   <h3 className="text-xs font-black uppercase tracking-wider text-gray-500 mb-3">Contact</h3>
//                   <div className="space-y-3 text-sm">
//                     <div className="flex items-center gap-3">
//                       <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center"><FaPhoneAlt className="text-xs" /></span>
//                       <span className="font-semibold text-slate-800">{me.phone || "N/A"}</span>
//                     </div>
//                     <div className="flex items-center gap-3">
//                       <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center"><FaEnvelope className="text-xs" /></span>
//                       <span className="font-semibold text-slate-800 break-all">{me.email || "N/A"}</span>
//                     </div>
//                     <div className="flex items-start gap-3">
//                       <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0"><FaMapMarkerAlt className="text-xs" /></span>
//                       <span className="font-semibold text-slate-800">{me.address || "N/A"}</span>
//                     </div>
//                   </div>
//                 </div>

//                 <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
//                   <h3 className="text-xs font-black uppercase tracking-wider text-gray-500 mb-3">Availability</h3>
//                   <div className="flex flex-wrap gap-1.5">
//                     {DAYS_OF_WEEK.map((day) => {
//                       const on = (me.availableDays || []).includes(day);
//                       return (
//                         <span key={day} className={`px-3 py-1.5 text-xs font-bold rounded-lg border ${on ? "bg-blue-600 text-white border-blue-600 shadow-sm" : "bg-gray-50 text-gray-400 border-gray-200"}`}>
//                           {day.slice(0, 3)}
//                         </span>
//                       );
//                     })}
//                   </div>
//                   <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-slate-700">
//                     <FiClock className="text-gray-400" />
//                     {me.availableTime || "Timing not set"}
//                   </div>
//                   <div className="mt-3">
//                     <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${specBadge}`}>
//                       <FiAward className="text-[10px]" /> {me.specialization || "General"}
//                     </span>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           );
//         })()}

//         {!isDoctorUser && (
//         <>
//         <div className="hidden lg:flex items-center justify-between gap-3 flex-wrap mb-4">
//           <div className="flex items-center gap-3 flex-1 min-w-0">
//             <h1 className="emp-dash__greeting text-lg sm:text-xl font-bold whitespace-nowrap">
//               Doctor <span>Management</span>
//             </h1>
//           </div>

//           <div className="flex items-center gap-2 flex-wrap">
//             <div className="emp-dash__date-pill flex-shrink-0">
//               <FaUserMd />
//               <span>{doctors.length} Registered Doctors</span>
//             </div>

//             {/* Capsule Search Bar */}
//             <div className="relative min-w-[160px] flex-shrink-0">
//               <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
//               <input
//                 type="text"
//                 placeholder="Search..."
//                 value={searchQuery}
//                 onChange={(e) => setSearchQuery(e.target.value)}
//                 className="w-[160px] hover:w-[280px] focus:w-[280px] pl-9 pr-3 py-1.5 text-xs border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white transition-all duration-300 ease-in-out"
//               />
//             </div>

//             <div className="relative" ref={specDropdownRef}>
//               <button
//                 onClick={() => { setShowSpecDropdown(!showSpecDropdown); setShowStatusDropdown(false); }}
//                 className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-all bg-white whitespace-nowrap ${
//                   specializationFilter !== "All"
//                     ? "border-blue-500 text-blue-700 ring-2 ring-blue-500/10 bg-blue-50"
//                     : "border-gray-300 text-gray-700 hover:bg-gray-50"
//                 }`}
//               >
//                 <FaAward className="text-gray-400 text-[10px]" />
//                 <span className="truncate max-w-[80px]">{getSpecLabel()}</span>
//                 <span className="text-gray-400 text-[10px]">▾</span>
//               </button>
//               {showSpecDropdown && (
//                 <div
//                   className="fixed bg-white border border-gray-200 rounded-lg shadow-2xl min-w-[180px] max-h-60 overflow-y-auto"
//                   style={{
//                     zIndex: 99999,
//                     top: specDropdownRef.current ? specDropdownRef.current.getBoundingClientRect().bottom + 4 : "auto",
//                     left: specDropdownRef.current ? specDropdownRef.current.getBoundingClientRect().left : "auto"
//                   }}
//                 >
//                   <div
//                     onClick={() => { setSpecializationFilter("All"); setShowSpecDropdown(false); }}
//                     className={`px-3 py-2 text-xs font-medium border-b border-gray-100 cursor-pointer hover:bg-blue-50 ${
//                       specializationFilter === "All" ? "bg-blue-50 text-blue-700 font-semibold" : "text-gray-500"
//                     }`}
//                   >
//                     All Specializations
//                   </div>
//                   {uniqueSpecializations.map((spec) => (
//                     <div
//                       key={spec}
//                       onClick={() => { setSpecializationFilter(spec); setShowSpecDropdown(false); }}
//                       className={`px-3 py-2 text-xs cursor-pointer hover:bg-blue-50 flex items-center justify-between ${
//                         specializationFilter === spec ? "bg-blue-50 text-blue-700 font-semibold" : "text-gray-700"
//                       }`}
//                     >
//                       <span>{spec}</span>
//                       {specializationFilter === spec && <FiCheck className="w-3 h-3 text-blue-600" />}
//                     </div>
//                   ))}
//                 </div>
//               )}
//             </div>

//             <div className="relative" ref={statusDropdownRef}>
//               <button
//                 onClick={() => { setShowStatusDropdown(!showStatusDropdown); setShowSpecDropdown(false); }}
//                 className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-all bg-white whitespace-nowrap ${
//                   statusFilter !== "All"
//                     ? "border-blue-500 text-blue-700 ring-2 ring-blue-500/10 bg-blue-50"
//                     : "border-gray-300 text-gray-700 hover:bg-gray-50"
//                 }`}
//               >
//                 <FiUserCheck className="text-gray-400 text-[10px]" />
//                 <span className="truncate max-w-[60px]">{getStatusLabel()}</span>
//                 <span className="text-gray-400 text-[10px]">▾</span>
//               </button>
//               {showStatusDropdown && (
//                 <div
//                   className="fixed bg-white border border-gray-200 rounded-lg shadow-2xl min-w-[150px]"
//                   style={{
//                     zIndex: 99999,
//                     top: statusDropdownRef.current ? statusDropdownRef.current.getBoundingClientRect().bottom + 4 : "auto",
//                     left: statusDropdownRef.current ? statusDropdownRef.current.getBoundingClientRect().left : "auto"
//                   }}
//                 >
//                   {[
//                     { val: "All", label: "All Status" },
//                     { val: "active", label: "Active" },
//                     { val: "inactive", label: "Inactive" }
//                   ].map((opt) => (
//                     <div
//                       key={opt.val}
//                       onClick={() => { setStatusFilter(opt.val); setShowStatusDropdown(false); }}
//                       className={`px-3 py-2 text-xs cursor-pointer hover:bg-blue-50 flex items-center justify-between ${
//                         statusFilter === opt.val ? "bg-blue-50 text-blue-700 font-semibold" : "text-gray-700"
//                       }`}
//                     >
//                       <span>{opt.label}</span>
//                       {statusFilter === opt.val && <FiCheck className="w-3 h-3 text-blue-600" />}
//                     </div>
//                   ))}
//                 </div>
//               )}
//             </div>

//             {hasActiveFilters && (
//               <button
//                 onClick={clearFilters}
//                 className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all shadow-sm whitespace-nowrap"
//               >
//                 <FiTrash2 className="w-3 h-3 text-red-500" />
//                 Clear
//               </button>
//             )}

//             <button
//               onClick={downloadCSV}
//               className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 transition-all shadow-sm"
//               title="Export CSV"
//             >
//               <FiDownload className="w-3.5 h-3.5" />
//               <span className="hidden sm:inline">Export CSV</span>
//             </button>

//             <button
//               onClick={() => handleRoleBasedNavigate("/appointment-slots")}
//               className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-all shadow-sm"
//               title="Manage Appointment Slots"
//             >
//               <FaCalendarAlt className="w-3.5 h-3.5" />
//               <span>Appointment Slots</span>
//             </button>

//             <button
//               onClick={() => { setFormData({ ...EMPTY_FORM }); setEditingId(null); setShowForm(true); }}
//               className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all shadow-sm"
//             >
//               <FiPlus className="w-3.5 h-3.5" />
//               <span>Add Doctor</span>
//             </button>
//           </div>
//         </div>

//         <div className="lg:hidden flex flex-col gap-2 mb-3">
//           <div className="flex items-center justify-between gap-2 flex-wrap">
//             <h1 className="text-base font-bold whitespace-nowrap">
//               Doctor <span className="text-indigo-600">Management</span>
//             </h1>
//             <div className="emp-dash__date-pill text-[10px] px-2 py-1">
//               <FaUserMd className="text-[10px]" />
//               <span>{doctors.length} Doctors</span>
//             </div>
//           </div>

//           <div className="relative flex-1">
//             <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
//             <input
//               type="text"
//               placeholder="Search doctor..."
//               value={searchQuery}
//               onChange={(e) => setSearchQuery(e.target.value)}
//               className="w-full pl-9 pr-3 py-2 text-xs border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white transition-all duration-300 ease-in-out"
//             />
//           </div>

//           <div className="flex items-center gap-2 flex-wrap">
//             <button
//               onClick={() => setShowMobileFilters(!showMobileFilters)}
//               className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all"
//             >
//               <FiFilter className="text-blue-600 text-sm" />
//               <span>Filter</span>
//               {showMobileFilters ? <FiChevronUp className="text-gray-400 text-xs" /> : <FiChevronDown className="text-gray-400 text-xs" />}
//             </button>

//             {hasActiveFilters && (
//               <button
//                 onClick={clearFilters}
//                 className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all"
//               >
//                 <FiTrash2 className="w-3 h-3 text-red-500" />
//                 Clear
//               </button>
//             )}

//             <button
//               onClick={() => handleRoleBasedNavigate("/appointment-slots")}
//               className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-all shadow-sm"
//               title="Manage Appointment Slots"
//             >
//               <FaCalendarAlt className="w-3.5 h-3.5" />
//               <span>Slots</span>
//             </button>

//             <button
//               onClick={() => { setFormData({ ...EMPTY_FORM }); setEditingId(null); setShowForm(true); }}
//               className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all shadow-sm ml-auto"
//             >
//               <FiPlus className="w-3.5 h-3.5" />
//               <span>Add</span>
//             </button>
//           </div>

//           {showMobileFilters && (
//             <div className="p-4 bg-white rounded-xl border border-gray-200 space-y-3">
//               <div>
//                 <label className="block text-xs font-medium text-gray-600 mb-1">Specialization</label>
//                 <select
//                   value={specializationFilter}
//                   onChange={(e) => setSpecializationFilter(e.target.value)}
//                   className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
//                 >
//                   <option value="All">All Specializations</option>
//                   {uniqueSpecializations.map((spec) => (
//                     <option key={spec} value={spec}>{spec}</option>
//                   ))}
//                 </select>
//               </div>

//               <div>
//                 <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
//                 <select
//                   value={statusFilter}
//                   onChange={(e) => setStatusFilter(e.target.value)}
//                   className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
//                 >
//                   <option value="All">All Status</option>
//                   <option value="active">Active</option>
//                   <option value="inactive">Inactive</option>
//                 </select>
//               </div>

//               <div className="pt-3 border-t border-gray-200 space-y-2">
//                 <div className="grid grid-cols-1 gap-2">
//                   <button
//                     onClick={downloadCSV}
//                     className="flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 transition-all shadow-sm"
//                   >
//                     <FiDownload className="w-4 h-4" />
//                     Export CSV
//                   </button>
//                 </div>
//               </div>
//             </div>
//           )}
//         </div>

//         <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
//           <div
//             className={`emp-dash__stat cursor-pointer hover:scale-105 transition-transform duration-200 ${activeCardFilter === "all" ? "ring-2 ring-blue-500/20 border-blue-400" : ""}`}
//             onClick={() => handleCardClick("all")}
//           >
//             <div className="emp-dash__stat-top">
//               <span className="emp-dash__stat-label">Total Doctors</span>
//               <div className="emp-dash__stat-icon emp-dash__stat-icon--rate"><FiUsers /></div>
//             </div>
//             <div className="emp-dash__stat-value">{stats.total}</div>
//             <div className="emp-dash__stat-meta">all registered</div>
//           </div>

//           <div
//             className={`emp-dash__stat cursor-pointer hover:scale-105 transition-transform duration-200 ${activeCardFilter === "active" ? "ring-2 ring-emerald-500/20 border-emerald-400" : ""}`}
//             onClick={() => handleCardClick("active")}
//           >
//             <div className="emp-dash__stat-top">
//               <span className="emp-dash__stat-label">Active Doctors</span>
//               <div className="emp-dash__stat-icon emp-dash__stat-icon--present"><FiUserCheck /></div>
//             </div>
//             <div className="emp-dash__stat-value text-emerald-600">{stats.active}</div>
//             <div className="emp-dash__stat-meta">available for booking</div>
//           </div>

//           <div
//             className={`emp-dash__stat cursor-pointer hover:scale-105 transition-transform duration-200 ${activeCardFilter === "inactive" ? "ring-2 ring-red-500/20 border-red-400" : ""}`}
//             onClick={() => handleCardClick("inactive")}
//           >
//             <div className="emp-dash__stat-top">
//               <span className="emp-dash__stat-label">Inactive</span>
//               <div className="emp-dash__stat-icon emp-dash__stat-icon--late"><FiUserX /></div>
//             </div>
//             <div className="emp-dash__stat-value text-red-500">{stats.inactive}</div>
//             <div className="emp-dash__stat-meta">temporarily paused</div>
//           </div>

//           <div className="emp-dash__stat">
//             <div className="emp-dash__stat-top">
//               <span className="emp-dash__stat-label">Specializations</span>
//               <div className="emp-dash__stat-icon emp-dash__stat-icon--rate"><FiAward /></div>
//             </div>
//             <div className="emp-dash__stat-value text-indigo-600">{stats.totalSpecializations}</div>
//             <div className="emp-dash__stat-meta">medical specialties</div>
//           </div>
//         </div>

//         <div className="emp-dash__card -mx-2 sm:-mx-4 lg:-mx-6 !rounded-none">
//           {filteredDoctors.length === 0 ? (
//             <div className="emp-dash__card-body py-12 text-center text-gray-500">
//               <div className="mb-3 text-4xl text-gray-300">
//                 <FaStethoscope className="w-12 h-12 text-gray-300 mx-auto" />
//               </div>
//               <p className="mb-1 text-sm font-semibold text-gray-800">No doctor records found</p>
//               <p className="text-xs text-gray-500 mb-5 max-w-xs mx-auto">
//                 {doctors.length === 0
//                   ? "Click 'Add Doctor' to register a new doctor."
//                   : "There are no doctor records matching your current filter criteria."}
//               </p>
//               {hasActiveFilters ? (
//                 <button
//                   onClick={clearFilters}
//                   className="px-4 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all shadow-sm"
//                 >
//                   Clear Filters
//                 </button>
//               ) : (
//                 <button
//                   onClick={() => { setFormData({ ...EMPTY_FORM }); setEditingId(null); setShowForm(true); }}
//                   className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all shadow-sm inline-flex items-center gap-1.5"
//                 >
//                   <FiPlus className="w-3.5 h-3.5" /> Add Doctor
//                 </button>
//               )}
//             </div>
//           ) : (
//             <>
//               {/* ===== DESKTOP TABLE VIEW ===== */}
//               <div className="hidden lg:block overflow-x-auto">
//                 <table className="emp-dash__table op-ref-table [&_tbody_td]:border-b [&_tbody_td]:border-slate-200">
//                   <thead>
//                     <tr>
//                       <th style={{ width: "40px", textAlign: "center" }}>S.No</th>
//                       <th>Doctor</th>
//                       <th>Specialization</th>
//                       <th>Qualification</th>
//                       <th style={{ textAlign: "center" }}>Experience</th>
//                       <th style={{ textAlign: "center" }}>Fee</th>
//                       <th style={{ textAlign: "center" }}>Validity</th>
//                       <th style={{ textAlign: "center" }}>Status</th>
//                       <th style={{ textAlign: "center" }}>Joined</th>
//                       <th style={{ textAlign: "right" }}>Actions</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {currentDoctors.map((doctor, idx) => {
//                       const isActive = doctor.status === "active";
//                       const specBadgeClass = getSpecializationBadgeStyle(doctor.specialization);

//                       return (
//                         <tr key={doctor._id} className="transition-colors hover:bg-slate-50/50">
//                           <td className="px-3 py-1 font-semibold text-center text-slate-500 text-[11px]">
//                             {indexOfFirstItem + idx + 1}
//                           </td>

//                           <td className="px-3 py-1">
                            
//                               <div className="min-w-0">
//                                 <div className="font-semibold text-slate-800 text-xs truncate">
//                                   {doctor.name || "N/A"}
//                                 </div>
//                             </div>
//                           </td>

//                           <td className="px-3 py-1 whitespace-nowrap">
//                             <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${specBadgeClass}`}>
//                               <FiAward className="text-[10px]" />
//                               {doctor.specialization || "General"}
//                             </span>
//                           </td>

//                           <td className="px-3 py-1 whitespace-nowrap text-slate-700 text-xs font-medium">
//                             {doctor.qualification ? (
//                               <div className="flex items-center gap-1">
//                                 <span>{doctor.qualification}</span>
//                               </div>
//                             ) : (
//                               <span className="text-gray-400 text-[11px]">-</span>
//                             )}
//                           </td>

//                           <td className="px-3 py-1 text-center whitespace-nowrap">
//                             {doctor.experience ? (
//                               <span className="px-2 py-0.5 text-[10px] font-bold text-slate-700 bg-slate-100 rounded border border-slate-200">
//                                 {doctor.experience} {Number(doctor.experience) === 1 ? "yr" : "yrs"}
//                               </span>
//                             ) : (
//                               <span className="text-gray-400 text-[11px]">-</span>
//                             )}
//                           </td>

//                           <td className="px-3 py-1 text-center whitespace-nowrap">
//                             <span className="text-xs font-bold text-slate-800">
//                               ₹{doctor.consultationFee || 0}
//                             </span>
//                           </td>

//                           <td className="px-3 py-1 text-center whitespace-nowrap">
//                             {doctor.validity ? (
//                               <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold text-amber-700 bg-amber-50 rounded border border-amber-200">
//                                 <FaCalendarAlt className="text-[9px]" />
//                                 {doctor.validity}
//                               </span>
//                             ) : (
//                               <span className="text-gray-400 text-[11px]">-</span>
//                             )}
//                           </td>

                       

//                           {/* Status Toggle Switch */}
//                           <td className="px-3 py-1 text-center whitespace-nowrap">
//                             <div className="flex flex-col items-center justify-center gap-1.5">
//                               <button
//                                 onClick={() => handleStatusToggle(doctor)}
//                                 className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${
//                                   isActive ? "bg-emerald-500" : "bg-gray-300"
//                                 }`}
//                                 title={isActive ? "Click to set Inactive" : "Click to set Active"}
//                               >
//                                 <span
//                                   className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-sm ring-0 transition-transform ${
//                                     isActive ? "translate-x-[18px]" : "translate-x-[3px]"
//                                   }`}
//                                 />
//                               </button>
//                               <span className={`text-[9px] font-bold uppercase tracking-wider ${isActive ? "text-emerald-600" : "text-gray-500"}`}>
//                               </span>
//                             </div>
//                           </td>

//                           <td className="px-3 py-1 text-center whitespace-nowrap">
//                             <div className="font-semibold text-slate-700 text-[11px]">
//                               {formatDate(doctor.createdAt)}
//                             </div>
//                             <div className="text-[10px] text-gray-400">{formatTime(doctor.createdAt)}</div>
//                           </td>

//                           <td className="px-3 py-1 text-right whitespace-nowrap">
//                             <div className="flex items-center justify-end gap-1">
//                               <button
//                                 onClick={() => { setSelectedDoctor(doctor); setShowDetailModal(true); setShowPasswordInModal(false); }}
//                                 className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors border border-transparent hover:border-indigo-100"
//                                 title="View Details"
//                               >
//                                 <FiEye className="w-4 h-4" />
//                               </button>
//                               <button
//                                 onClick={() => handleEdit(doctor)}
//                                 className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-100"
//                                 title="Edit Doctor"
//                               >
//                                 <FiEdit2 className="w-4 h-4" />
//                               </button>
//                               <button
//                                 onClick={() => handleDelete(doctor._id)}
//                                 className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
//                                 title="Delete Record"
//                               >
//                                 <FiTrash2 className="w-4 h-4" />
//                               </button>
//                             </div>
//                           </td>
//                         </tr>
//                       );
//                     })}
//                   </tbody>
//                 </table>
//               </div>

//               {/* ===== MOBILE CARD VIEW ===== */}
//               <div className="lg:hidden p-3 space-y-3 bg-gray-50/50">
//                 {currentDoctors.map((doctor, idx) => {
//                   const isActive = doctor.status === "active";
//                   const specBadgeClass = getSpecializationBadgeStyle(doctor.specialization);

//                   return (
//                     <div key={doctor._id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
//                       <div className="flex items-center justify-between gap-2 p-3 border-b border-gray-100 bg-gradient-to-r from-blue-50/60 to-indigo-50/60">
//                         <div className="flex items-center gap-2.5 min-w-0 flex-1">
//                           <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold flex items-center justify-center text-xs flex-shrink-0">
//                             {doctor.name ? doctor.name.replace(/^Dr\.\s*/i, "").charAt(0).toUpperCase() : "D"}
//                           </div>
//                           <div className="min-w-0 flex-1">
//                             <div className="font-bold text-slate-800 text-sm truncate">{doctor.name || "N/A"}</div>
//                             <div className="text-[10px] text-gray-500 flex items-center gap-1">
//                               <FaPhoneAlt className="text-[8px]" /> {doctor.phone || "N/A"}
//                             </div>
//                           </div>
//                         </div>
//                         {/* Mobile Toggle Switch */}
//                         <div className="flex items-center gap-1.5 flex-shrink-0">
//                           <button
//                             onClick={() => handleStatusToggle(doctor)}
//                             className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${
//                               isActive ? "bg-emerald-500" : "bg-gray-300"
//                             }`}
//                           >
//                             <span
//                               className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-sm ring-0 transition-transform ${
//                                 isActive ? "translate-x-[18px]" : "translate-x-[3px]"
//                               }`}
//                             />
//                           </button>
//                         </div>
//                       </div>

//                       <div className="p-3 space-y-2.5">
//                         <div className="grid grid-cols-2 gap-2 text-[11px]">
//                           <div>
//                             <div className="text-[9px] font-bold uppercase text-gray-400">Specialization</div>
//                             <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${specBadgeClass}`}>
//                               <FiAward className="text-[10px]" />
//                               {doctor.specialization || "General"}
//                             </span>
//                           </div>
//                           <div>
//                             <div className="text-[9px] font-bold uppercase text-gray-400">Experience</div>
//                             <div className="font-semibold text-slate-700">{doctor.experience ? `${doctor.experience} yrs` : "-"}</div>
//                           </div>
//                           <div>
//                             <div className="text-[9px] font-bold uppercase text-gray-400">Qualification</div>
//                             <div className="font-semibold text-slate-700 truncate">{doctor.qualification || "-"}</div>
//                           </div>
//                           <div>
//                             <div className="text-[9px] font-bold uppercase text-gray-400">Consultation Fee</div>
//                             <div className="font-bold text-blue-900">₹{doctor.consultationFee || 0}</div>
//                           </div>
//                           <div>
//                             <div className="text-[9px] font-bold uppercase text-gray-400">Validity</div>
//                             <div className="font-semibold text-amber-700 flex items-center gap-1">
//                               <FaCalendarAlt className="text-[9px]" />
//                               {doctor.validity || "-"}
//                             </div>
//                           </div>
//                         </div>

//                         <div className="pt-2 border-t border-gray-100">
//                           <div className="text-[9px] font-bold uppercase text-gray-400 mb-1">Available Schedule</div>
//                           <div className="flex flex-wrap gap-1">
//                             {doctor.availableDays && doctor.availableDays.length > 0 ? (
//                               doctor.availableDays.map((day, i) => (
//                                 <span key={i} className="text-[9px] font-semibold bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded border border-blue-100">
//                                   {day.slice(0, 3)}
//                                 </span>
//                               ))
//                             ) : (
//                               <span className="text-[10px] text-gray-400 italic">No days set</span>
//                             )}
//                           </div>
//                           {doctor.availableTime && (
//                             <div className="text-[10px] font-medium text-slate-600 flex items-center gap-1 mt-1">
//                               <FiClock className="text-gray-400 text-[10px]" />
//                               <span>{doctor.availableTime}</span>
//                             </div>
//                           )}
//                         </div>

//                         <div className="flex items-center justify-between pt-2 border-t border-gray-100">
//                           <div className={`text-[10px] font-bold uppercase ${isActive ? "text-emerald-600" : "text-gray-500"}`}>
//                             Status: {isActive ? "Active" : "Inactive"}
//                           </div>
//                           <div className="text-[10px] text-slate-600 font-medium">
//                             Joined: {formatDate(doctor.createdAt)}
//                           </div>
//                         </div>

//                         <div className="flex items-center justify-center gap-1.5 pt-2 border-t border-gray-100 flex-wrap">
//                           <button
//                             onClick={() => { setSelectedDoctor(doctor); setShowDetailModal(true); setShowPasswordInModal(false); }}
//                             className="flex items-center gap-1 px-2.5 py-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg text-[10px] font-bold"
//                             title="View Details"
//                           >
//                             <FiEye className="w-3.5 h-3.5" /> View
//                           </button>
//                           <button
//                             onClick={() => handleEdit(doctor)}
//                             className="flex items-center gap-1 px-2.5 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg text-[10px] font-bold"
//                             title="Edit Doctor"
//                           >
//                             <FiEdit2 className="w-3.5 h-3.5" /> Edit
//                           </button>
//                           <button
//                             onClick={() => handleDelete(doctor._id)}
//                             className="flex items-center gap-1 px-2.5 py-1.5 bg-red-50 text-red-500 hover:bg-red-100 rounded-lg text-[10px] font-bold"
//                             title="Delete Record"
//                           >
//                             <FiTrash2 className="w-3.5 h-3.5" /> Delete
//                           </button>
//                         </div>
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>

//               <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 border-t border-gray-200/50 bg-gray-50/30">
//                 <div className="flex flex-wrap items-center gap-3">
//                   <div className="flex items-center gap-2 text-xs text-gray-500">
//                     <span>Show</span>
//                     <select
//                       value={itemsPerPage}
//                       onChange={handleItemsPerPageChange}
//                       className="p-1 border border-gray-300 rounded-md bg-white text-gray-700 focus:outline-none"
//                     >
//                       <option value={5}>5</option>
//                       <option value={10}>10</option>
//                       <option value={20}>20</option>
//                       <option value={50}>50</option>
//                     </select>
//                     <span>entries</span>
//                   </div>
//                   <div className="text-xs text-gray-500 font-medium">
//                     Showing{" "}
//                     <strong className="text-gray-800">
//                       {filteredDoctors.length === 0 ? 0 : indexOfFirstItem + 1} -{" "}
//                       {Math.min(indexOfLastItem, filteredDoctors.length)}
//                     </strong>{" "}
//                     of <strong className="text-gray-800">{filteredDoctors.length}</strong> records
//                   </div>
//                 </div>

//                 <div className="flex items-center gap-1.5">
//                   <button
//                     onClick={handlePrevPage}
//                     disabled={currentPage === 1}
//                     className={`px-2.5 py-1 text-xs font-semibold border rounded-lg transition-all ${
//                       currentPage === 1
//                         ? "text-gray-400 bg-gray-100 border-gray-200 cursor-not-allowed"
//                         : "text-gray-700 bg-white hover:bg-gray-50 border-gray-300 shadow-sm"
//                     }`}
//                   >
//                     Prev
//                   </button>

//                   {getPageNumbers().map((page, index) => (
//                     <button
//                       key={index}
//                       onClick={() => (typeof page === "number" ? handlePageClick(page) : null)}
//                       disabled={page === "..."}
//                       className={`px-3 py-1 text-xs font-semibold border rounded-lg transition-all min-w-[32px] ${
//                         page === "..."
//                           ? "text-gray-400 bg-transparent border-transparent cursor-default"
//                           : currentPage === page
//                             ? "text-white bg-blue-600 border-blue-600 shadow-sm"
//                             : "text-gray-700 bg-white hover:bg-gray-50 border-gray-300"
//                       }`}
//                     >
//                       {page}
//                     </button>
//                   ))}

//                   <button
//                     onClick={handleNextPage}
//                     disabled={currentPage === totalPages || totalPages === 0}
//                     className={`px-2.5 py-1 text-xs font-semibold border rounded-lg transition-all ${
//                       currentPage === totalPages || totalPages === 0
//                         ? "text-gray-400 bg-gray-100 border-gray-200 cursor-not-allowed"
//                         : "text-gray-700 bg-white hover:bg-gray-50 border-gray-300 shadow-sm"
//                     }`}
//                   >
//                     Next
//                   </button>
//                 </div>
//               </div>
//             </>
//           )}
//         </div>
//         </>
//         )}

//         {/* ================= EDIT / ADD MODAL (PREMIUM DESIGN) ================= */}
//         {showForm && (
//           <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[999] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
//             <div className="bg-white rounded-3xl w-full max-w-3xl shadow-2xl border border-gray-100 flex flex-col relative my-auto max-h-[92vh] animate-in fade-in zoom-in-95 duration-200">
              
//               {/* Header */}
//               <div className="flex items-center justify-between px-6 sm:px-8 py-5 border-b border-gray-100 sticky top-0 bg-white/95 backdrop-blur-md z-10 rounded-t-3xl">
//                 <div className="flex items-center gap-4">
//                   <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-sm border border-blue-100">
//                     <FaStethoscope className="w-6 h-6" />
//                   </div>
//                   <div>
//                     <h3 className="font-extrabold text-gray-900 text-lg sm:text-xl tracking-tight">
//                       {editingId ? "Edit Doctor Details" : "Add New Doctor"}
//                     </h3>
//                     <p className="text-xs sm:text-sm text-gray-500 font-medium mt-0.5">Fill in the required doctor profile information</p>
//                   </div>
//                 </div>
//                 <button
//                   onClick={cancelForm}
//                   className="text-gray-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-red-100"
//                 >
//                   <FaTimes className="w-5 h-5" />
//                 </button>
//               </div>

//               {/* Body */}
//               <div className="p-6 sm:p-8 overflow-y-auto custom-scrollbar flex-1 space-y-8">
                
//                 {/* Section 1: Basic Info */}
//                 <div className="space-y-5">
//                   <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100 pb-2">Basic Information</h4>
//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//                     <div>
//                       <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Doctor Name <span className="text-red-500">*</span></label>
//                       <div className="relative group">
//                         <FaUserMd className="w-4 h-4 text-gray-400 group-focus-within:text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
//                         <input
//                           type="text"
//                           name="name"
//                           value={formData.name}
//                           onChange={handleInputChange}
//                           placeholder="DR. JOHN DOE"
//                           autoComplete="off"
//                           className="w-full bg-gray-50/50 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-800 font-semibold placeholder:font-normal focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
//                           required
//                         />
//                       </div>
//                     </div>
//                     <div>
//                       <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Email Address</label>
//                       <div className="relative group">
//                         <FaEnvelope className="w-4 h-4 text-gray-400 group-focus-within:text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
//                         <input
//                           type="email"
//                           name="email"
//                           value={formData.email}
//                           onChange={handleInputChange}
//                           placeholder="doctor@example.com"
//                           autoComplete="off"
//                           className="w-full bg-gray-50/50 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-800 font-medium placeholder:font-normal focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
//                         />
//                       </div>
//                     </div>
//                     <div>
//                       <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Phone Number <span className="text-red-500">*</span></label>
//                       <div className="relative group">
//                         <FaPhoneAlt className="w-4 h-4 text-gray-400 group-focus-within:text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
//                         <input
//                           type="tel"
//                           name="phone"
//                           value={formData.phone}
//                           onChange={handleInputChange}
//                           placeholder="+91 9876543210"
//                           className="w-full bg-gray-50/50 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-800 font-semibold placeholder:font-normal focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
//                           required
//                         />
//                       </div>
//                     </div>
//                     <div>
//                       <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Specialization <span className="text-red-500">*</span></label>
//                       <div className="relative group">
//                         <FiAward className="w-4 h-4 text-gray-400 group-focus-within:text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
//                         <select
//                           name="specialization"
//                           value={formData.specialization}
//                           onChange={handleInputChange}
//                           className="w-full bg-gray-50/50 border border-gray-200 rounded-xl pl-10 pr-10 py-2.5 text-sm text-gray-800 font-semibold focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all appearance-none cursor-pointer"
//                           required
//                         >
//                           <option value="">Select Specialization</option>
//                           {uniqueSpecializations.map((spec) => (
//                             <option key={spec} value={spec}>{spec}</option>
//                           ))}
//                         </select>
//                         <span className="text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-xs">▼</span>
//                       </div>
//                     </div>
//                   </div>
//                 </div>

//                 {/* Section 2: Professional Details */}
//                 <div className="space-y-5">
//                   <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100 pb-2">Professional Details</h4>
//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//                     <div>
//                       <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Qualification</label>
//                       <div className="relative group">
//                         <FaGraduationCap className="w-4 h-4 text-gray-400 group-focus-within:text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
//                         <input
//                           type="text"
//                           name="qualification"
//                           value={formData.qualification}
//                           onChange={handleInputChange}
//                           placeholder="MBBS, MD (Cardiology)"
//                           className="w-full bg-gray-50/50 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-800 font-medium placeholder:font-normal focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
//                         />
//                       </div>
//                     </div>
//                     <div>
//                       <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Experience (Years)</label>
//                       <div className="relative group">
//                         <FaBriefcase className="w-4 h-4 text-gray-400 group-focus-within:text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
//                         <input
//                           type="number"
//                           name="experience"
//                           value={formData.experience}
//                           onChange={handleInputChange}
//                           placeholder="5"
//                           min="0"
//                           className="w-full bg-gray-50/50 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-800 font-medium placeholder:font-normal focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
//                         />
//                       </div>
//                     </div>
//                     <div>
//                       <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Consultation Fee (₹)</label>
//                       <div className="relative group">
//                         <FaRupeeSign className="w-4 h-4 text-gray-400 group-focus-within:text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
//                         <input
//                           type="number"
//                           name="consultationFee"
//                           value={formData.consultationFee}
//                           onChange={handleInputChange}
//                           placeholder="500"
//                           min="0"
//                           className="w-full bg-gray-50/50 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-800 font-medium placeholder:font-normal focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
//                         />
//                       </div>
//                     </div>
//                     <div>
//                       <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Validity</label>
//                       <div className="relative group">
//                         <FaCalendarAlt className="w-4 h-4 text-gray-400 group-focus-within:text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
//                         <input
//                           type="text"
//                           name="validity"
//                           list="validity-options"
//                           value={formData.validity}
//                           onChange={handleInputChange}
//                           placeholder="e.g. 3 days"
//                           className="w-full bg-gray-50/50 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-800 font-medium placeholder:font-normal focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
//                         />
//                         <datalist id="validity-options">
//                           {VALIDITY_OPTIONS.map((v) => (
//                             <option key={v} value={v} />
//                           ))}
//                         </datalist>
//                       </div>
//                     </div>
//                   </div>
//                 </div>

//                 {/* Section 3: Account Security */}
//                 <div className="space-y-5">
//                   <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100 pb-2">Account Security</h4>
//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//                     <div className="md:col-span-2">
//                       <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">
//                         Password {!editingId && <span className="text-red-500">*</span>}
//                         {editingId && <span className="text-gray-400 font-medium normal-case ml-2">(Leave blank to keep current)</span>}
//                       </label>
//                       <div className="relative group">
//                         <FaLock className="w-4 h-4 text-gray-400 group-focus-within:text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
//                         <input
//                           type={showPassword ? "text" : "password"}
//                           name="password"
//                           value={formData.password}
//                           onChange={handleInputChange}
//                           placeholder={editingId ? "Enter new password (optional)" : "Set a strong password (min 6 chars)"}
//                           autoComplete="new-password"
//                           className="w-full bg-gray-50/50 border border-gray-200 rounded-xl pl-10 pr-12 py-2.5 text-sm text-gray-800 font-medium placeholder:font-normal focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
//                           required={!editingId}
//                           minLength="6"
//                         />
//                         <button
//                           type="button"
//                           onClick={() => setShowPassword(!showPassword)}
//                           className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600 transition-colors p-1.5 rounded-lg hover:bg-blue-50"
//                         >
//                           {showPassword ? <FaEye className="w-4 h-4" /> : <FaEyeSlash className="w-4 h-4" />}
//                         </button>
//                       </div>
//                     </div>
//                   </div>
//                 </div>

//                 {/* Section 4: Availability & Status */}
//                 <div className="space-y-5">
//                   <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100 pb-2">Availability & Status</h4>
                  
//                   {/* Status Segmented Control */}
//                   <div>
//                     <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Account Status</label>
//                     <div className="flex bg-gray-100 p-1.5 rounded-xl w-full sm:w-[300px] border border-gray-200/60">
//                       <button
//                         type="button"
//                         onClick={() => setFormData((prev) => ({ ...prev, status: "active" }))}
//                         className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
//                           formData.status === "active"
//                             ? "bg-white text-emerald-600 shadow-sm border border-gray-200/50"
//                             : "text-gray-500 hover:text-gray-700"
//                         }`}
//                       >
//                         <FaCheckCircle className="w-3.5 h-3.5" /> Active
//                       </button>
//                       <button
//                         type="button"
//                         onClick={() => setFormData((prev) => ({ ...prev, status: "inactive" }))}
//                         className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
//                           formData.status === "inactive"
//                             ? "bg-white text-red-600 shadow-sm border border-gray-200/50"
//                             : "text-gray-500 hover:text-gray-700"
//                         }`}
//                       >
//                         <FaTimesCircle className="w-3.5 h-3.5" /> Inactive
//                       </button>
//                     </div>
//                   </div>

//                   {/* Days of Week */}
//                   <div>
//                     <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-2">Available Days</label>
//                     <div className="flex flex-wrap gap-2">
//                       {DAYS_OF_WEEK.map((day) => {
//                         const isSelected = formData.availableDays.includes(day);
//                         return (
//                           <button
//                             key={day}
//                             type="button"
//                             onClick={() => handleDayToggle(day)}
//                             className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all ${
//                               isSelected
//                                 ? "border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-500/20"
//                                 : "border-gray-200 bg-white text-gray-600 hover:border-blue-300 hover:bg-blue-50"
//                             }`}
//                           >
//                             {day.slice(0, 3)}
//                           </button>
//                         );
//                       })}
//                     </div>
//                   </div>

//                   {/* Time Schedule */}
//                   <div>
//                     <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-2">Available Time Schedule</label>
//                     <div className="flex flex-col sm:flex-row items-center gap-3">
//                       <div className="relative group w-full">
//                         <FaClock className="w-4 h-4 text-gray-400 group-focus-within:text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
//                         <select
//                           name="availableTimeStart"
//                           value={formData.availableTimeStart}
//                           onChange={handleInputChange}
//                           className="w-full bg-gray-50/50 border border-gray-200 rounded-xl pl-10 pr-10 py-2.5 text-sm text-gray-800 font-semibold focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all appearance-none cursor-pointer"
//                         >
//                           <option value="">Start Time</option>
//                           {TIME_OPTIONS.map((time) => (
//                             <option key={`start-${time}`} value={time}>{time}</option>
//                           ))}
//                         </select>
//                         <span className="text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-xs">▼</span>
//                       </div>
//                       <span className="text-gray-400 font-bold text-xs uppercase hidden sm:block">to</span>
//                       <div className="relative group w-full">
//                         <FaClock className="w-4 h-4 text-gray-400 group-focus-within:text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
//                         <select
//                           name="availableTimeEnd"
//                           value={formData.availableTimeEnd}
//                           onChange={handleInputChange}
//                           className="w-full bg-gray-50/50 border border-gray-200 rounded-xl pl-10 pr-10 py-2.5 text-sm text-gray-800 font-semibold focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all appearance-none cursor-pointer"
//                         >
//                           <option value="">End Time</option>
//                           {TIME_OPTIONS.map((time) => (
//                             <option key={`end-${time}`} value={time}>{time}</option>
//                           ))}
//                         </select>
//                         <span className="text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-xs">▼</span>
//                       </div>
//                     </div>
//                     {formData.availableTimeStart && formData.availableTimeEnd && (
//                       <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg font-bold border border-blue-100">
//                         <FiClock className="w-3.5 h-3.5" /> Slot: {formData.availableTimeStart} - {formData.availableTimeEnd}
//                       </div>
//                     )}
//                   </div>

//                   {/* Address */}
//                   <div>
//                     <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Clinic / Hospital Address</label>
//                     <div className="relative group">
//                       <FaMapMarkerAlt className="w-4 h-4 text-gray-400 group-focus-within:text-blue-500 absolute left-3.5 top-3 transition-colors" />
//                       <textarea
//                         name="address"
//                         value={formData.address}
//                         onChange={handleInputChange}
//                         placeholder="Enter clinic address or hospital room details..."
//                         rows={2}
//                         className="w-full bg-gray-50/50 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-800 font-medium placeholder:font-normal focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all resize-none"
//                       />
//                     </div>
//                   </div>

//                 </div>
//               </div>

//               {/* Footer */}
//               <div className="px-6 sm:px-8 py-5 border-t border-gray-100 bg-gray-50/50 rounded-b-3xl flex items-center justify-end gap-3 sticky bottom-0 z-10">
//                 <button
//                   type="button"
//                   onClick={cancelForm}
//                   className="px-5 py-2.5 rounded-xl text-sm font-bold bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 transition-all shadow-sm"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="submit"
//                   onClick={handleSubmit}
//                   disabled={submitting}
//                   className="px-6 py-2.5 rounded-xl text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 transition-all flex items-center gap-2 disabled:opacity-50"
//                 >
//                   {submitting ? (
//                     <FiRefreshCw className="w-4 h-4 animate-spin" />
//                   ) : editingId ? (
//                     <FiCheckCircle className="w-4 h-4" />
//                   ) : (
//                     <FiPlus className="w-4 h-4" />
//                   )}
//                   {editingId ? "Update Doctor" : "Add Doctor"}
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* ================= DETAIL MODAL ================= */}
//         {showDetailModal && selectedDoctor && (
//           <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
//             <div className="bg-white rounded-2xl max-w-lg w-full p-6 md:p-8 shadow-2xl border border-gray-200 relative max-h-[90vh] overflow-y-auto">
//               <div className="flex items-center justify-between pb-4 border-b border-gray-100">
//                 <div className="flex items-center gap-3">
//                   <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold shadow-md shadow-blue-500/20">
//                     <FaStethoscope className="w-5 h-5" />
//                   </div>
//                   <div>
//                     <h3 className="font-bold text-gray-900 text-base">Doctor Profile</h3>
//                   </div>
//                 </div>
//                 <button
//                   onClick={() => { setShowDetailModal(false); setSelectedDoctor(null); setShowPasswordInModal(false); }}
//                   className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
//                 >
//                   <FaTimes className="w-4 h-4" />
//                 </button>
//               </div>

//               <div className="my-5 bg-gray-50 p-5 rounded-xl border border-gray-200 space-y-4">
//                 <div className="flex items-center gap-3.5 pb-3 border-b border-gray-200">
//                   <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold text-lg flex items-center justify-center flex-shrink-0 shadow-inner">
//                     {selectedDoctor.name ? selectedDoctor.name.replace(/^Dr\.\s*/i, "").charAt(0).toUpperCase() : "D"}
//                   </div>
//                   <div className="min-w-0 flex-1">
//                     <div className="text-base font-bold text-gray-900 truncate">
//                       {selectedDoctor.name}
//                     </div>
//                     <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
//                       <FiAward className="text-purple-600" />
//                       <span>{selectedDoctor.specialization || "General Physician"}</span>
//                     </div>
//                   </div>
//                   <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase border ${
//                     selectedDoctor.status === "active"
//                       ? "bg-emerald-50 text-emerald-700 border-emerald-200"
//                       : "bg-red-50 text-red-700 border-red-200"
//                   }`}>
//                     {selectedDoctor.status}
//                   </span>
//                 </div>

//                 <div className="grid grid-cols-2 gap-3">
//                   <div>
//                     <div className="text-[10px] font-bold uppercase text-gray-400">Phone</div>
//                     <div className="text-xs font-bold text-slate-800 flex items-center gap-1 mt-0.5">
//                       <FaPhoneAlt className="text-gray-400 text-[10px]" />
//                       {selectedDoctor.phone || "N/A"}
//                     </div>
//                   </div>
//                   <div>
//                     <div className="text-[10px] font-bold uppercase text-gray-400">Email</div>
//                     <div className="text-xs font-bold text-slate-800 flex items-center gap-1 mt-0.5 truncate">
//                       <FaEnvelope className="text-gray-400 text-[10px]" />
//                       {selectedDoctor.email || "N/A"}
//                     </div>
//                   </div>
//                 </div>

//                 <div className="grid grid-cols-2 gap-3">
//                   <div>
//                     <div className="text-[10px] font-bold uppercase text-gray-400">Qualification</div>
//                     <div className="text-xs font-medium text-gray-700 mt-0.5">{selectedDoctor.qualification || "N/A"}</div>
//                   </div>
//                   <div>
//                     <div className="text-[10px] font-bold uppercase text-gray-400">Experience</div>
//                     <div className="text-xs font-medium text-gray-700 mt-0.5">
//                       {selectedDoctor.experience ? `${selectedDoctor.experience} years` : "N/A"}
//                     </div>
//                   </div>
//                 </div>

//                 <div className="pt-2 border-t border-gray-200">
//                   <div className="text-[10px] font-bold uppercase text-gray-400">Address</div>
//                   <div className="text-xs font-medium text-gray-700 mt-0.5 flex items-start gap-1">
//                     <FaMapMarkerAlt className="text-gray-400 text-[11px] mt-0.5 flex-shrink-0" />
//                     <span>{selectedDoctor.address || "N/A"}</span>
//                   </div>
//                 </div>

//                 <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gray-200">
//                   <div>
//                     <div className="text-[10px] font-bold uppercase text-gray-400">Consultation Fee</div>
//                     <div className="text-sm font-extrabold text-blue-900 mt-0.5">₹{selectedDoctor.consultationFee || 0}</div>
//                   </div>
//                   <div>
//                     <div className="text-[10px] font-bold uppercase text-gray-400">Validity</div>
//                     <div className="text-xs font-bold text-amber-700 mt-0.5 flex items-center gap-1">
//                       <FaCalendarAlt className="text-[10px]" />
//                       {selectedDoctor.validity || "N/A"}
//                     </div>
//                   </div>
//                   <div>
//                     <div className="text-[10px] font-bold uppercase text-gray-400">Joined Date</div>
//                     <div className="text-xs font-medium text-gray-700 mt-0.5">{formatDate(selectedDoctor.createdAt)}</div>
//                   </div>
//                 </div>

//                 <div className="pt-2 border-t border-gray-200">
//                   <div className="text-[10px] font-bold uppercase text-gray-400">Available Days</div>
//                   <div className="flex flex-wrap gap-1 mt-1">
//                     {selectedDoctor.availableDays && selectedDoctor.availableDays.length > 0 ? (
//                       selectedDoctor.availableDays.map((day, i) => (
//                         <span key={i} className="text-xs font-medium bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-200">
//                           {day}
//                         </span>
//                       ))
//                     ) : (
//                       <span className="text-xs text-gray-400">Not set</span>
//                     )}
//                   </div>
//                 </div>

//                 <div>
//                   <div className="text-[10px] font-bold uppercase text-gray-400">Available Time Slot</div>
//                   <div className="text-xs font-medium text-gray-700 mt-0.5 flex items-center gap-1">
//                     <FiClock className="text-gray-400" />
//                     <span>{selectedDoctor.availableTime || "Not set"}</span>
//                   </div>
//                 </div>

//                 <div className="pt-3 border-t border-blue-200 bg-blue-50/50 -mx-5 px-5 py-1 rounded-b-xl">
//                   <div className="flex items-center justify-between">
//                     <div className="flex items-center gap-1.5">
//                       <FaKey className="text-blue-600 text-xs" />
//                       <div className="text-[10px] font-bold uppercase text-gray-600">Login Password</div>
//                     </div>
//                     <div className="flex items-center gap-2">
//                       <div className="text-xs font-mono font-bold text-gray-800 bg-white px-2.5 py-1 rounded-md border border-gray-300 min-w-[100px] text-center">
//                         {showPasswordInModal ? selectedDoctor.password || "********" : "••••••••"}
//                       </div>
//                       <button
//                         onClick={() => setShowPasswordInModal(!showPasswordInModal)}
//                         className="p-1 text-blue-600 hover:bg-blue-100 rounded transition-colors"
//                         title={showPasswordInModal ? "Hide Password" : "Show Password"}
//                       >
//                         {showPasswordInModal ? <FaEyeSlash className="w-3.5 h-3.5" /> : <FaEye className="w-3.5 h-3.5" />}
//                       </button>
//                     </div>
//                   </div>
//                 </div>
//               </div>

//               <div className="flex items-center justify-end gap-2.5 mt-4">
                
//                 <button
//                   onClick={() => { setShowDetailModal(false); setSelectedDoctor(null); setShowPasswordInModal(false); }}
//                   className="px-4 py-2 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all"
//                 >
//                   Close
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}
//       </main>
//     </div>
//   );
// }





// DoctorManagement.js - Complete with Premium Modal UI

import React, { useState, useEffect, useMemo, useRef } from "react";
import api from "../utils/api";   // ✅ NEW — axios instance that auto-adds ?clientId=...
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaSearch, FaCalendarAlt, FaClock, FaUserMd, FaStethoscope, FaTimes,
  FaPhoneAlt, FaEnvelope, FaMapMarkerAlt, FaGraduationCap, FaBriefcase,
  FaRupeeSign, FaLock, FaEye, FaEyeSlash, FaKey, FaPrint, FaCheckCircle,
  FaTimesCircle, FaTrashAlt, FaAward
} from "react-icons/fa";
import {
  FiUsers, FiUserCheck, FiUserX, FiAward, FiFilter, FiDownload, FiTrash2,
  FiPlus, FiEdit2, FiEye, FiRefreshCw, FiCheckCircle, FiXCircle, FiClock,
  FiCalendar, FiChevronDown, FiChevronUp, FiCheck
} from "react-icons/fi";
import "./EmployeeDashboard.css";
import "./EmployeeLeaves.css";

const DEFAULT_SPECIALIZATIONS = [
  "General Physician", "Cardiologist", "Dermatologist", "Endocrinologist",
  "Gastroenterologist", "Gynecologist", "Neurologist", "Ophthalmologist",
  "Orthopedic", "Pediatrician", "Psychiatrist", "Pulmonologist", "Radiologist",
  "Surgeon", "Urologist", "General Medicine", "Family Physician"
];

const TIME_OPTIONS = [
  "05:00 AM", "05:30 AM", "06:00 AM", "06:30 AM", "07:00 AM", "07:30 AM",
  "08:00 AM", "08:30 AM", "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM",
  "11:00 AM", "11:30 AM", "12:00 PM", "12:30 PM", "01:00 PM", "01:30 PM",
  "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM",
  "05:00 PM", "05:30 PM", "06:00 PM", "06:30 PM", "07:00 PM", "07:30 PM",
  "08:00 PM", "08:30 PM", "09:00 PM", "09:30 PM", "10:00 PM", "10:30 PM",
  "11:00 PM", "11:30 PM", "12:00 AM"
];

const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const VALIDITY_OPTIONS = [
  "1 day", "2 days", "3 days", "4 days", "5 days", "6 days", "7 days",
  "10 days", "15 days", "30 days"
];

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  password: "",
  specialization: "",
  qualification: "",
  experience: "",
  address: "",
  consultationFee: "",
  validity: "",
  availableDays: [],
  availableTimeStart: "",
  availableTimeEnd: "",
  status: "active"
};

export default function DoctorManagement() {
  const navigate = useNavigate();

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
  const loggedInDoctorEmail = String(doctorLoginData.email || "").trim().toLowerCase();
  const normalizeDoctorName = (n) =>
    String(n || "").toLowerCase().replace(/\bdr\b\.?/g, " ")
      .replace(/[^a-z\s]/g, " ").split(/\s+/).filter(Boolean)
      .map((w) => w.replace(/h/g, "").replace(/y/g, "i").replace(/(.)\1+/g, "$1"))
      .sort().join(" ");
  const isOwnDoctorRecord = (d) => {
    const a = normalizeDoctorName(d.name);
    if (a !== "" && a === normalizeDoctorName(loggedInDoctorName)) return true;
    return loggedInDoctorEmail !== "" && String(d.email || "").trim().toLowerCase() === loggedInDoctorEmail;
  };

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({ ...EMPTY_FORM });
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [specializationFilter, setSpecializationFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showSpecDropdown, setShowSpecDropdown] = useState(false);
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const specDropdownRef = useRef(null);
  const statusDropdownRef = useRef(null);

  const [activeCardFilter, setActiveCardFilter] = useState("all");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [toast, setToast] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordInModal, setShowPasswordInModal] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(() => {
    const saved = localStorage.getItem("doctorMgmt_itemsPerPage");
    return saved ? parseInt(saved, 10) : 10;
  });

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (specDropdownRef.current && !specDropdownRef.current.contains(e.target)) setShowSpecDropdown(false);
      if (statusDropdownRef.current && !statusDropdownRef.current.contains(e.target)) setShowStatusDropdown(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleRoleBasedNavigate = (path) => {
    const userRole = localStorage.getItem("userRole");
    if (userRole === "employee") {
      const cleanPath = path.startsWith("/") ? path.substring(1) : path;
      navigate(`/employee/${cleanPath}`);
    } else {
      navigate(path);
    }
  };

  useEffect(() => { fetchDoctors(); }, []);

  const fetchDoctors = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/doctors/getalldoctors");   // ✅ changed
      let doctorsData = [];
      if (res.data && res.data.success) {
        if (res.data.data && Array.isArray(res.data.data)) doctorsData = res.data.data;
        else if (Array.isArray(res.data)) doctorsData = res.data;
        else doctorsData = res.data.data || [];
      } else if (Array.isArray(res.data)) {
        doctorsData = res.data;
      }
      if (isDoctorUser) doctorsData = doctorsData.filter(isOwnDoctorRecord);
      setDoctors(doctorsData);
      if (doctorsData.length > 0 && !isDoctorUser) {
        showToast(`Loaded ${doctorsData.length} doctors successfully!`);
      }
    } catch (err) {
      setDoctors([]);
      setError(err.response?.data?.message || "Failed to fetch doctor records");
      showToast(err.response?.data?.message || "Failed to fetch doctor records", "error");
    } finally {
      setLoading(false);
    }
  };

  const addDoctor = async (payload) => await api.post("/doctors/adddoctor", payload);                    // ✅
  const updateDoctor = async (id, payload) => await api.put(`/doctors/updatedoctor/${id}`, payload);    // ✅
  const deleteDoctor = async (id) => await api.delete(`/doctors/deletedoctor/${id}`);                   // ✅

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ 
      ...prev, 
      [name]: name === "name" ? value.toUpperCase() : value 
    }));
  };

  const handleDayToggle = (day) => {
    setFormData((prev) => ({
      ...prev,
      availableDays: prev.availableDays.includes(day)
        ? prev.availableDays.filter((d) => d !== day)
        : [...prev.availableDays, day]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.specialization) {
      showToast("Please fill in Name, Phone, and Specialization", "error"); return;
    }
    if (!editingId && !formData.password) {
      showToast("Please set a password for the new doctor", "error"); return;
    }
    if (!editingId && formData.password.length < 6) {
      showToast("Password must be at least 6 characters long", "error"); return;
    }
    setSubmitting(true);
    try {
      const payload = { ...formData, name: formData.name.toUpperCase() };

      if (payload.availableTimeStart && payload.availableTimeEnd) {
        payload.availableTime = `${payload.availableTimeStart} - ${payload.availableTimeEnd}`;
      } else if (payload.availableTimeStart) {
        payload.availableTime = payload.availableTimeStart;
      } else {
        payload.availableTime = "";
      }

      delete payload.availableTimeStart;
      delete payload.availableTimeEnd;

      if (editingId && !payload.password) delete payload.password;

      if (editingId) {
        const res = await updateDoctor(editingId, payload);
        if (res.data.success) {
          setDoctors((prev) => prev.map((d) => (d._id === editingId ? res.data.data : d)));
          showToast("Doctor record updated successfully!");
        }
      } else {
        const res = await addDoctor(payload);
        if (res.data.success) {
          setDoctors((prev) => [res.data.data, ...prev]);
          showToast("Doctor added successfully!");
        }
      }
      setFormData({ ...EMPTY_FORM });
      setEditingId(null);
      setShowForm(false);
    } catch (err) {
      console.error("Error saving doctor:", err);
      showToast(err.response?.data?.message || "Failed to save doctor", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (doctor) => {
    let startTime = "";
    let endTime = "";
    if (doctor.availableTime) {
      const parts = doctor.availableTime.split(" - ");
      if (parts.length === 2) {
        startTime = parts[0].trim();
        endTime = parts[1].trim();
      } else {
        startTime = doctor.availableTime;
      }
    }

    setFormData({
      name: doctor.name || "",
      email: doctor.email || "",
      phone: doctor.phone || "",
      password: "",
      specialization: doctor.specialization || "",
      qualification: doctor.qualification || "",
      experience: doctor.experience || "",
      address: doctor.address || "",
      consultationFee: doctor.consultationFee || "",
      validity: doctor.validity || "",
      availableDays: doctor.availableDays || [],
      availableTimeStart: startTime,
      availableTimeEnd: endTime,
      status: doctor.status || "active"
    });
    setEditingId(doctor._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this doctor record?")) return;
    try {
      await deleteDoctor(id);
      setDoctors((prev) => prev.filter((d) => d._id !== id));
      showToast("Doctor record deleted successfully", "info");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to delete doctor record", "error");
    }
  };

  const handleStatusToggle = async (doctor) => {
    const newStatus = doctor.status === "active" ? "inactive" : "active";
    try {
      const res = await updateDoctor(doctor._id, { status: newStatus });
      if (res.data.success) {
        setDoctors((prev) =>
          prev.map((d) => (d._id === doctor._id ? { ...d, status: newStatus } : d))
        );
        if (selectedDoctor && selectedDoctor._id === doctor._id) {
          setSelectedDoctor((prev) => ({ ...prev, status: newStatus }));
        }
        showToast(`Doctor status updated to '${newStatus}'`);
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to update status", "error");
    }
  };

  const cancelForm = () => {
    setFormData({ ...EMPTY_FORM });
    setEditingId(null);
    setShowForm(false);
    setShowPassword(false);
  };

  const hasActiveFilters = searchQuery || specializationFilter !== "All" || statusFilter !== "All";

  const clearFilters = () => {
    setSearchQuery("");
    setSpecializationFilter("All");
    setStatusFilter("All");
    setSelectedMonth("");
    setActiveCardFilter("all");
    setCurrentPage(1);
    if (window.innerWidth < 1024) setShowMobileFilters(false);
  };

  const getSpecLabel = () => specializationFilter === "All" ? "Specialization" : specializationFilter;
  const getStatusLabel = () => statusFilter === "All" ? "Status" : (statusFilter === "active" ? "Active" : "Inactive");

  const uniqueSpecializations = useMemo(() => {
    const fromData = doctors.map((d) => d.specialization).filter(Boolean);
    return Array.from(new Set([...DEFAULT_SPECIALIZATIONS, ...fromData])).sort();
  }, [doctors]);

  const handleCardClick = (type) => {
    setActiveCardFilter(type);
    setCurrentPage(1);
    if (type === "all") setStatusFilter("All");
    else if (type === "active") setStatusFilter("active");
    else if (type === "inactive") setStatusFilter("inactive");
  };

  const filteredDoctors = useMemo(() => {
    return doctors.filter((d) => {
      if (specializationFilter !== "All" && d.specialization !== specializationFilter) return false;
      if (statusFilter !== "All" && d.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          (d.name || "").toLowerCase().includes(q) ||
          (d.phone || "").toLowerCase().includes(q) ||
          (d.email || "").toLowerCase().includes(q) ||
          (d.specialization || "").toLowerCase().includes(q) ||
          (d.qualification || "").toLowerCase().includes(q) ||
          (d.validity || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [doctors, specializationFilter, statusFilter, searchQuery]);

  useEffect(() => { setCurrentPage(1); }, [searchQuery, specializationFilter, statusFilter]);

  const stats = useMemo(() => {
    const total = doctors.length;
    const active = doctors.filter((d) => d.status === "active").length;
    const inactive = doctors.filter((d) => d.status === "inactive").length;
    const totalSpecializations = new Set(doctors.map((d) => d.specialization).filter(Boolean)).size;
    return { total, active, inactive, totalSpecializations };
  }, [doctors]);

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
  };

  const downloadCSV = () => {
    if (filteredDoctors.length === 0) {
      alert("No doctor records available to download!"); return;
    }
    const headers = [
      "Sl No", "Doctor ID", "Doctor Name", "Specialization", "Qualification",
      "Experience (Years)", "Phone", "Email", "Consultation Fee (INR)",
      "Validity", "Available Days", "Available Time", "Status", "Joined Date"
    ];
    const csvRows = [
      headers.join(","),
      ...filteredDoctors.map((d, idx) => {
        const days = (d.availableDays || []).join("; ");
        return [
          idx + 1,
          `"${d._id}"`,
          `"${(d.name || "").replace(/"/g, '""')}"`,
          `"${d.specialization || ""}"`,
          `"${(d.qualification || "").replace(/"/g, '""')}"`,
          `"${d.experience || "0"}"`,
          `"${d.phone || ""}"`,
          `"${d.email || ""}"`,
          d.consultationFee || 0,
          `"${(d.validity || "").replace(/"/g, '""')}"`,
          `"${days}"`,
          `"${d.availableTime || ""}"`,
          `"${d.status || "active"}"`,
          `"${formatDate(d.createdAt)}"`
        ].join(",");
      })
    ];
    const csvData = csvRows.join("\n");
    const blob = new Blob([csvData], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `doctor_records_${new Date().toLocaleDateString().replace(/\//g, "-")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredDoctors.length} doctor records to CSV!`);
  };

  const totalPages = Math.ceil(filteredDoctors.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentDoctors = filteredDoctors.slice(indexOfFirstItem, indexOfLastItem);

  const handleItemsPerPageChange = (e) => {
    const newValue = Number(e.target.value);
    setItemsPerPage(newValue);
    localStorage.setItem("doctorMgmt_itemsPerPage", String(newValue));
    setCurrentPage(1);
  };

  const handlePrevPage = () => { if (currentPage > 1) setCurrentPage(currentPage - 1); };
  const handleNextPage = () => { if (currentPage < totalPages) setCurrentPage(currentPage + 1); };
  const handlePageClick = (page) => setCurrentPage(page);

  const getPageNumbers = () => {
    const pageNumbers = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) pageNumbers.push(i);
      else if (i === currentPage - 3 || i === currentPage + 3) pageNumbers.push("...");
    }
    return pageNumbers;
  };

  const getSpecializationBadgeStyle = (spec) => {
    const colorMap = {
      "Cardiologist": "bg-rose-50 text-rose-700 border-rose-200",
      "Dermatologist": "bg-amber-50 text-amber-700 border-amber-200",
      "General Physician": "bg-blue-50 text-blue-700 border-blue-200",
      "General Medicine": "bg-cyan-50 text-cyan-700 border-cyan-200",
      "Gynecologist": "bg-pink-50 text-pink-700 border-pink-200",
      "Neurologist": "bg-purple-50 text-purple-700 border-purple-200",
      "Orthopedic": "bg-teal-50 text-teal-700 border-teal-200",
      "Pediatrician": "bg-emerald-50 text-emerald-700 border-emerald-200",
      "Psychiatrist": "bg-indigo-50 text-indigo-700 border-indigo-200",
      "Surgeon": "bg-red-50 text-red-700 border-red-200",
      "Family Physician": "bg-orange-50 text-orange-700 border-orange-200"
    };
    return colorMap[spec] || "bg-violet-50 text-violet-700 border-violet-200";
  };

  if (loading) {
    return (
      <div className="emp-dash">
        <div className="emp-dash__loading">
          <div className="emp-dash__spinner" />
          <p className="emp-dash__loading-text">Loading doctor records...</p>
        </div>
      </div>
    );
  }

  if (error && doctors.length === 0) {
    return (
      <div className="emp-dash">
        <main className="grid place-items-center min-h-[60vh] p-4">
          <div className="emp-dash__card max-w-[520px] w-full">
            <div className="emp-dash__card-header">
              <div>
                <h3 className="emp-dash__card-title">Couldn't load doctor records</h3>
                <p className="emp-dash__card-desc text-red-600 mt-1">{error}</p>
              </div>
              <button type="button" className="emp-dash__card-link" onClick={fetchDoctors}>Retry</button>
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
              toast.type === "error" ? "bg-red-600" : toast.type === "info" ? "bg-cyan-600" : "bg-emerald-600"
            }`}
          >
            {toast.type === "error" ? <FiXCircle className="w-5 h-5" /> : <FiCheckCircle className="w-5 h-5" />}
            <span className="font-medium text-sm">{toast.message}</span>
          </div>
        )}

        {isDoctorUser && (() => {
          const me = doctors[0];
          if (!me) {
            return (
              <div className="emp-dash__card">
                <div className="emp-dash__card-body py-12 text-center text-gray-500">
                  <FaStethoscope className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="mb-1 text-sm font-semibold text-gray-800">Your doctor profile was not found</p>
                  <p className="text-xs text-gray-500 max-w-xs mx-auto">
                    No doctor record matches "{loggedInDoctorName || "this login"}". Please ask the admin to check your name in Doctor Management.
                  </p>
                </div>
              </div>
            );
          }
          const meActive = me.status === "active";
          const initial = me.name ? me.name.replace(/^Dr\.?\s*/i, "").charAt(0).toUpperCase() : "D";
          const specBadge = getSpecializationBadgeStyle(me.specialization);
          return (
            <div className="w-full space-y-4">
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-700 via-indigo-600 to-violet-600 text-white shadow-lg">
                <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full bg-white/10" />
                <div className="absolute right-20 -bottom-16 w-40 h-40 rounded-full bg-white/10" />
                <div className="relative p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur border border-white/30 flex items-center justify-center text-3xl font-black shadow-inner flex-shrink-0">
                    {initial}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold uppercase tracking-widest text-white/70">My Profile</div>
                    <h1 className="text-2xl sm:text-3xl font-black leading-tight truncate">{me.name}</h1>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/20 border border-white/30">
                        <FiAward /> {me.specialization || "General Physician"}
                      </span>
                      <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full uppercase ${meActive ? "bg-emerald-400/90 text-emerald-950" : "bg-red-400/90 text-red-950"}`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        {me.status || "active"}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => handleRoleBasedNavigate("/appointment-slots")}
                      className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-indigo-700 bg-white rounded-lg hover:bg-indigo-50 transition-all shadow-sm"
                    >
                      <FaCalendarAlt className="w-3.5 h-3.5" /> My Slots
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { label: "Experience", value: me.experience ? `${me.experience} ${Number(me.experience) === 1 ? "year" : "years"}` : "-", icon: <FaBriefcase />, tone: "bg-blue-50 text-blue-600" },
                  { label: "Consultation Fee", value: `₹${me.consultationFee || 0}`, icon: <FaRupeeSign />, tone: "bg-emerald-50 text-emerald-600" },
                  { label: "Validity", value: me.validity || "-", icon: <FaCalendarAlt />, tone: "bg-amber-50 text-amber-600" },
                  { label: "Joined", value: formatDate(me.createdAt), icon: <FiCalendar />, tone: "bg-violet-50 text-violet-600" }
                ].map((t) => (
                  <div key={t.label} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-base flex-shrink-0 ${t.tone}`}>{t.icon}</div>
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">{t.label}</div>
                      <div className="text-sm font-extrabold text-slate-800 truncate" title={String(t.value)}>{t.value}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
                  <h3 className="text-xs font-black uppercase tracking-wider text-gray-500 mb-3">Contact</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center"><FaPhoneAlt className="text-xs" /></span>
                      <span className="font-semibold text-slate-800">{me.phone || "N/A"}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center"><FaEnvelope className="text-xs" /></span>
                      <span className="font-semibold text-slate-800 break-all">{me.email || "N/A"}</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0"><FaMapMarkerAlt className="text-xs" /></span>
                      <span className="font-semibold text-slate-800">{me.address || "N/A"}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
                  <h3 className="text-xs font-black uppercase tracking-wider text-gray-500 mb-3">Availability</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {DAYS_OF_WEEK.map((day) => {
                      const on = (me.availableDays || []).includes(day);
                      return (
                        <span key={day} className={`px-3 py-1.5 text-xs font-bold rounded-lg border ${on ? "bg-blue-600 text-white border-blue-600 shadow-sm" : "bg-gray-50 text-gray-400 border-gray-200"}`}>
                          {day.slice(0, 3)}
                        </span>
                      );
                    })}
                  </div>
                  <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <FiClock className="text-gray-400" />
                    {me.availableTime || "Timing not set"}
                  </div>
                  <div className="mt-3">
                    <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${specBadge}`}>
                      <FiAward className="text-[10px]" /> {me.specialization || "General"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {!isDoctorUser && (
        <>
        <div className="hidden lg:flex items-center justify-between gap-3 flex-wrap mb-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <h1 className="emp-dash__greeting text-lg sm:text-xl font-bold whitespace-nowrap">
              Doctor <span>Management</span>
            </h1>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="emp-dash__date-pill flex-shrink-0">
              <FaUserMd />
              <span>{doctors.length} Registered Doctors</span>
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

            <div className="relative" ref={specDropdownRef}>
              <button
                onClick={() => { setShowSpecDropdown(!showSpecDropdown); setShowStatusDropdown(false); }}
                className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-all bg-white whitespace-nowrap ${
                  specializationFilter !== "All"
                    ? "border-blue-500 text-blue-700 ring-2 ring-blue-500/10 bg-blue-50"
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
              >
                <FaAward className="text-gray-400 text-[10px]" />
                <span className="truncate max-w-[80px]">{getSpecLabel()}</span>
                <span className="text-gray-400 text-[10px]">▾</span>
              </button>
              {showSpecDropdown && (
                <div
                  className="fixed bg-white border border-gray-200 rounded-lg shadow-2xl min-w-[180px] max-h-60 overflow-y-auto"
                  style={{
                    zIndex: 99999,
                    top: specDropdownRef.current ? specDropdownRef.current.getBoundingClientRect().bottom + 4 : "auto",
                    left: specDropdownRef.current ? specDropdownRef.current.getBoundingClientRect().left : "auto"
                  }}
                >
                  <div
                    onClick={() => { setSpecializationFilter("All"); setShowSpecDropdown(false); }}
                    className={`px-3 py-2 text-xs font-medium border-b border-gray-100 cursor-pointer hover:bg-blue-50 ${
                      specializationFilter === "All" ? "bg-blue-50 text-blue-700 font-semibold" : "text-gray-500"
                    }`}
                  >
                    All Specializations
                  </div>
                  {uniqueSpecializations.map((spec) => (
                    <div
                      key={spec}
                      onClick={() => { setSpecializationFilter(spec); setShowSpecDropdown(false); }}
                      className={`px-3 py-2 text-xs cursor-pointer hover:bg-blue-50 flex items-center justify-between ${
                        specializationFilter === spec ? "bg-blue-50 text-blue-700 font-semibold" : "text-gray-700"
                      }`}
                    >
                      <span>{spec}</span>
                      {specializationFilter === spec && <FiCheck className="w-3 h-3 text-blue-600" />}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="relative" ref={statusDropdownRef}>
              <button
                onClick={() => { setShowStatusDropdown(!showStatusDropdown); setShowSpecDropdown(false); }}
                className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-all bg-white whitespace-nowrap ${
                  statusFilter !== "All"
                    ? "border-blue-500 text-blue-700 ring-2 ring-blue-500/10 bg-blue-50"
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
              >
                <FiUserCheck className="text-gray-400 text-[10px]" />
                <span className="truncate max-w-[60px]">{getStatusLabel()}</span>
                <span className="text-gray-400 text-[10px]">▾</span>
              </button>
              {showStatusDropdown && (
                <div
                  className="fixed bg-white border border-gray-200 rounded-lg shadow-2xl min-w-[150px]"
                  style={{
                    zIndex: 99999,
                    top: statusDropdownRef.current ? statusDropdownRef.current.getBoundingClientRect().bottom + 4 : "auto",
                    left: statusDropdownRef.current ? statusDropdownRef.current.getBoundingClientRect().left : "auto"
                  }}
                >
                  {[
                    { val: "All", label: "All Status" },
                    { val: "active", label: "Active" },
                    { val: "inactive", label: "Inactive" }
                  ].map((opt) => (
                    <div
                      key={opt.val}
                      onClick={() => { setStatusFilter(opt.val); setShowStatusDropdown(false); }}
                      className={`px-3 py-2 text-xs cursor-pointer hover:bg-blue-50 flex items-center justify-between ${
                        statusFilter === opt.val ? "bg-blue-50 text-blue-700 font-semibold" : "text-gray-700"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {statusFilter === opt.val && <FiCheck className="w-3 h-3 text-blue-600" />}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all shadow-sm whitespace-nowrap"
              >
                <FiTrash2 className="w-3 h-3 text-red-500" />
                Clear
              </button>
            )}

            <button
              onClick={downloadCSV}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 transition-all shadow-sm"
              title="Export CSV"
            >
              <FiDownload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>

            <button
              onClick={() => handleRoleBasedNavigate("/appointment-slots")}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-all shadow-sm"
              title="Manage Appointment Slots"
            >
              <FaCalendarAlt className="w-3.5 h-3.5" />
              <span>Appointment Slots</span>
            </button>

            <button
              onClick={() => { setFormData({ ...EMPTY_FORM }); setEditingId(null); setShowForm(true); }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all shadow-sm"
            >
              <FiPlus className="w-3.5 h-3.5" />
              <span>Add Doctor</span>
            </button>
          </div>
        </div>

        <div className="lg:hidden flex flex-col gap-2 mb-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h1 className="text-base font-bold whitespace-nowrap">
              Doctor <span className="text-indigo-600">Management</span>
            </h1>
            <div className="emp-dash__date-pill text-[10px] px-2 py-1">
              <FaUserMd className="text-[10px]" />
              <span>{doctors.length} Doctors</span>
            </div>
          </div>

          <div className="relative flex-1">
            <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
            <input
              type="text"
              placeholder="Search doctor..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white transition-all duration-300 ease-in-out"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all"
            >
              <FiFilter className="text-blue-600 text-sm" />
              <span>Filter</span>
              {showMobileFilters ? <FiChevronUp className="text-gray-400 text-xs" /> : <FiChevronDown className="text-gray-400 text-xs" />}
            </button>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all"
              >
                <FiTrash2 className="w-3 h-3 text-red-500" />
                Clear
              </button>
            )}

            <button
              onClick={() => handleRoleBasedNavigate("/appointment-slots")}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-all shadow-sm"
              title="Manage Appointment Slots"
            >
              <FaCalendarAlt className="w-3.5 h-3.5" />
              <span>Slots</span>
            </button>

            <button
              onClick={() => { setFormData({ ...EMPTY_FORM }); setEditingId(null); setShowForm(true); }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all shadow-sm ml-auto"
            >
              <FiPlus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>

          {showMobileFilters && (
            <div className="p-4 bg-white rounded-xl border border-gray-200 space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Specialization</label>
                <select
                  value={specializationFilter}
                  onChange={(e) => setSpecializationFilter(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                >
                  <option value="All">All Specializations</option>
                  {uniqueSpecializations.map((spec) => (
                    <option key={spec} value={spec}>{spec}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                >
                  <option value="All">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div className="pt-3 border-t border-gray-200 space-y-2">
                <div className="grid grid-cols-1 gap-2">
                  <button
                    onClick={downloadCSV}
                    className="flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 transition-all shadow-sm"
                  >
                    <FiDownload className="w-4 h-4" />
                    Export CSV
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
          <div
            className={`emp-dash__stat cursor-pointer hover:scale-105 transition-transform duration-200 ${activeCardFilter === "all" ? "ring-2 ring-blue-500/20 border-blue-400" : ""}`}
            onClick={() => handleCardClick("all")}
          >
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label">Total Doctors</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--rate"><FiUsers /></div>
            </div>
            <div className="emp-dash__stat-value">{stats.total}</div>
            <div className="emp-dash__stat-meta">all registered</div>
          </div>

          <div
            className={`emp-dash__stat cursor-pointer hover:scale-105 transition-transform duration-200 ${activeCardFilter === "active" ? "ring-2 ring-emerald-500/20 border-emerald-400" : ""}`}
            onClick={() => handleCardClick("active")}
          >
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label">Active Doctors</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--present"><FiUserCheck /></div>
            </div>
            <div className="emp-dash__stat-value text-emerald-600">{stats.active}</div>
            <div className="emp-dash__stat-meta">available for booking</div>
          </div>

          <div
            className={`emp-dash__stat cursor-pointer hover:scale-105 transition-transform duration-200 ${activeCardFilter === "inactive" ? "ring-2 ring-red-500/20 border-red-400" : ""}`}
            onClick={() => handleCardClick("inactive")}
          >
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label">Inactive</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--late"><FiUserX /></div>
            </div>
            <div className="emp-dash__stat-value text-red-500">{stats.inactive}</div>
            <div className="emp-dash__stat-meta">temporarily paused</div>
          </div>

          <div className="emp-dash__stat">
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label">Specializations</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--rate"><FiAward /></div>
            </div>
            <div className="emp-dash__stat-value text-indigo-600">{stats.totalSpecializations}</div>
            <div className="emp-dash__stat-meta">medical specialties</div>
          </div>
        </div>

        <div className="emp-dash__card -mx-2 sm:-mx-4 lg:-mx-6 !rounded-none">
          {filteredDoctors.length === 0 ? (
            <div className="emp-dash__card-body py-12 text-center text-gray-500">
              <div className="mb-3 text-4xl text-gray-300">
                <FaStethoscope className="w-12 h-12 text-gray-300 mx-auto" />
              </div>
              <p className="mb-1 text-sm font-semibold text-gray-800">No doctor records found</p>
              <p className="text-xs text-gray-500 mb-5 max-w-xs mx-auto">
                {doctors.length === 0
                  ? "Click 'Add Doctor' to register a new doctor."
                  : "There are no doctor records matching your current filter criteria."}
              </p>
              {hasActiveFilters ? (
                <button
                  onClick={clearFilters}
                  className="px-4 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all shadow-sm"
                >
                  Clear Filters
                </button>
              ) : (
                <button
                  onClick={() => { setFormData({ ...EMPTY_FORM }); setEditingId(null); setShowForm(true); }}
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all shadow-sm inline-flex items-center gap-1.5"
                >
                  <FiPlus className="w-3.5 h-3.5" /> Add Doctor
                </button>
              )}
            </div>
          ) : (
            <>
              {/* ===== DESKTOP TABLE VIEW ===== */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="emp-dash__table op-ref-table [&_tbody_td]:border-b [&_tbody_td]:border-slate-200">
                  <thead>
                    <tr>
                      <th style={{ width: "40px", textAlign: "center" }}>S.No</th>
                      <th>Doctor</th>
                      <th>Specialization</th>
                      <th>Qualification</th>
                      <th style={{ textAlign: "center" }}>Experience</th>
                      <th style={{ textAlign: "center" }}>Fee</th>
                      <th style={{ textAlign: "center" }}>Validity</th>
                      <th style={{ textAlign: "center" }}>Status</th>
                      <th style={{ textAlign: "center" }}>Joined</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentDoctors.map((doctor, idx) => {
                      const isActive = doctor.status === "active";
                      const specBadgeClass = getSpecializationBadgeStyle(doctor.specialization);

                      return (
                        <tr key={doctor._id} className="transition-colors hover:bg-slate-50/50">
                          <td className="px-3 py-1 font-semibold text-center text-slate-500 text-[11px]">
                            {indexOfFirstItem + idx + 1}
                          </td>

                          <td className="px-3 py-1">
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-800 text-xs truncate">
                                {doctor.name || "N/A"}
                              </div>
                            </div>
                          </td>

                          <td className="px-3 py-1 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${specBadgeClass}`}>
                              <FiAward className="text-[10px]" />
                              {doctor.specialization || "General"}
                            </span>
                          </td>

                          <td className="px-3 py-1 whitespace-nowrap text-slate-700 text-xs font-medium">
                            {doctor.qualification ? (
                              <div className="flex items-center gap-1">
                                <span>{doctor.qualification}</span>
                              </div>
                            ) : (
                              <span className="text-gray-400 text-[11px]">-</span>
                            )}
                          </td>

                          <td className="px-3 py-1 text-center whitespace-nowrap">
                            {doctor.experience ? (
                              <span className="px-2 py-0.5 text-[10px] font-bold text-slate-700 bg-slate-100 rounded border border-slate-200">
                                {doctor.experience} {Number(doctor.experience) === 1 ? "yr" : "yrs"}
                              </span>
                            ) : (
                              <span className="text-gray-400 text-[11px]">-</span>
                            )}
                          </td>

                          <td className="px-3 py-1 text-center whitespace-nowrap">
                            <span className="text-xs font-bold text-slate-800">
                              ₹{doctor.consultationFee || 0}
                            </span>
                          </td>

                          <td className="px-3 py-1 text-center whitespace-nowrap">
                            {doctor.validity ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold text-amber-700 bg-amber-50 rounded border border-amber-200">
                                <FaCalendarAlt className="text-[9px]" />
                                {doctor.validity}
                              </span>
                            ) : (
                              <span className="text-gray-400 text-[11px]">-</span>
                            )}
                          </td>

                          <td className="px-3 py-1 text-center whitespace-nowrap">
                            <div className="flex flex-col items-center justify-center gap-1.5">
                              <button
                                onClick={() => handleStatusToggle(doctor)}
                                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${
                                  isActive ? "bg-emerald-500" : "bg-gray-300"
                                }`}
                                title={isActive ? "Click to set Inactive" : "Click to set Active"}
                              >
                                <span
                                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-sm ring-0 transition-transform ${
                                    isActive ? "translate-x-[18px]" : "translate-x-[3px]"
                                  }`}
                                />
                              </button>
                              <span className={`text-[9px] font-bold uppercase tracking-wider ${isActive ? "text-emerald-600" : "text-gray-500"}`}>
                              </span>
                            </div>
                          </td>

                          <td className="px-3 py-1 text-center whitespace-nowrap">
                            <div className="font-semibold text-slate-700 text-[11px]">
                              {formatDate(doctor.createdAt)}
                            </div>
                            <div className="text-[10px] text-gray-400">{formatTime(doctor.createdAt)}</div>
                          </td>

                          <td className="px-3 py-1 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => { setSelectedDoctor(doctor); setShowDetailModal(true); setShowPasswordInModal(false); }}
                                className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors border border-transparent hover:border-indigo-100"
                                title="View Details"
                              >
                                <FiEye className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleEdit(doctor)}
                                className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-100"
                                title="Edit Doctor"
                              >
                                <FiEdit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(doctor._id)}
                                className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
                                title="Delete Record"
                              >
                                <FiTrash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* ===== MOBILE CARD VIEW ===== */}
              <div className="lg:hidden p-3 space-y-3 bg-gray-50/50">
                {currentDoctors.map((doctor, idx) => {
                  const isActive = doctor.status === "active";
                  const specBadgeClass = getSpecializationBadgeStyle(doctor.specialization);

                  return (
                    <div key={doctor._id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                      <div className="flex items-center justify-between gap-2 p-3 border-b border-gray-100 bg-gradient-to-r from-blue-50/60 to-indigo-50/60">
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold flex items-center justify-center text-xs flex-shrink-0">
                            {doctor.name ? doctor.name.replace(/^Dr\.\s*/i, "").charAt(0).toUpperCase() : "D"}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-bold text-slate-800 text-sm truncate">{doctor.name || "N/A"}</div>
                            <div className="text-[10px] text-gray-500 flex items-center gap-1">
                              <FaPhoneAlt className="text-[8px]" /> {doctor.phone || "N/A"}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <button
                            onClick={() => handleStatusToggle(doctor)}
                            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${
                              isActive ? "bg-emerald-500" : "bg-gray-300"
                            }`}
                          >
                            <span
                              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-sm ring-0 transition-transform ${
                                isActive ? "translate-x-[18px]" : "translate-x-[3px]"
                              }`}
                            />
                          </button>
                        </div>
                      </div>

                      <div className="p-3 space-y-2.5">
                        <div className="grid grid-cols-2 gap-2 text-[11px]">
                          <div>
                            <div className="text-[9px] font-bold uppercase text-gray-400">Specialization</div>
                            <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${specBadgeClass}`}>
                              <FiAward className="text-[10px]" />
                              {doctor.specialization || "General"}
                            </span>
                          </div>
                          <div>
                            <div className="text-[9px] font-bold uppercase text-gray-400">Experience</div>
                            <div className="font-semibold text-slate-700">{doctor.experience ? `${doctor.experience} yrs` : "-"}</div>
                          </div>
                          <div>
                            <div className="text-[9px] font-bold uppercase text-gray-400">Qualification</div>
                            <div className="font-semibold text-slate-700 truncate">{doctor.qualification || "-"}</div>
                          </div>
                          <div>
                            <div className="text-[9px] font-bold uppercase text-gray-400">Consultation Fee</div>
                            <div className="font-bold text-blue-900">₹{doctor.consultationFee || 0}</div>
                          </div>
                          <div>
                            <div className="text-[9px] font-bold uppercase text-gray-400">Validity</div>
                            <div className="font-semibold text-amber-700 flex items-center gap-1">
                              <FaCalendarAlt className="text-[9px]" />
                              {doctor.validity || "-"}
                            </div>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-gray-100">
                          <div className="text-[9px] font-bold uppercase text-gray-400 mb-1">Available Schedule</div>
                          <div className="flex flex-wrap gap-1">
                            {doctor.availableDays && doctor.availableDays.length > 0 ? (
                              doctor.availableDays.map((day, i) => (
                                <span key={i} className="text-[9px] font-semibold bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded border border-blue-100">
                                  {day.slice(0, 3)}
                                </span>
                              ))
                            ) : (
                              <span className="text-[10px] text-gray-400 italic">No days set</span>
                            )}
                          </div>
                          {doctor.availableTime && (
                            <div className="text-[10px] font-medium text-slate-600 flex items-center gap-1 mt-1">
                              <FiClock className="text-gray-400 text-[10px]" />
                              <span>{doctor.availableTime}</span>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                          <div className={`text-[10px] font-bold uppercase ${isActive ? "text-emerald-600" : "text-gray-500"}`}>
                            Status: {isActive ? "Active" : "Inactive"}
                          </div>
                          <div className="text-[10px] text-slate-600 font-medium">
                            Joined: {formatDate(doctor.createdAt)}
                          </div>
                        </div>

                        <div className="flex items-center justify-center gap-1.5 pt-2 border-t border-gray-100 flex-wrap">
                          <button
                            onClick={() => { setSelectedDoctor(doctor); setShowDetailModal(true); setShowPasswordInModal(false); }}
                            className="flex items-center gap-1 px-2.5 py-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg text-[10px] font-bold"
                            title="View Details"
                          >
                            <FiEye className="w-3.5 h-3.5" /> View
                          </button>
                          <button
                            onClick={() => handleEdit(doctor)}
                            className="flex items-center gap-1 px-2.5 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg text-[10px] font-bold"
                            title="Edit Doctor"
                          >
                            <FiEdit2 className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button
                            onClick={() => handleDelete(doctor._id)}
                            className="flex items-center gap-1 px-2.5 py-1.5 bg-red-50 text-red-500 hover:bg-red-100 rounded-lg text-[10px] font-bold"
                            title="Delete Record"
                          >
                            <FiTrash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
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
                    Showing{" "}
                    <strong className="text-gray-800">
                      {filteredDoctors.length === 0 ? 0 : indexOfFirstItem + 1} -{" "}
                      {Math.min(indexOfLastItem, filteredDoctors.length)}
                    </strong>{" "}
                    of <strong className="text-gray-800">{filteredDoctors.length}</strong> records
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
        </>
        )}

        {/* ================= EDIT / ADD MODAL ================= */}
        <AnimatePresence>
          {showForm && (
            <>
              <motion.div
                key="doctor-form-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={cancelForm}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[200]"
              />
              <motion.div
                key="doctor-form-panel"
                initial={{ opacity: 0, scale: 0.95, y: 24 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 24 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="fixed inset-0 z-[201] flex items-center justify-center p-4"
                onClick={cancelForm}
              >
                <div
                  className="bg-white rounded-2xl shadow-2xl w-full flex flex-col overflow-hidden"
                  style={{ maxWidth: "760px", maxHeight: "90vh" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Modal Header */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "1.1rem 1.4rem",
                      background: "linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                      <div
                        style={{
                          width: "2rem",
                          height: "2rem",
                          borderRadius: "8px",
                          background: "rgba(255,255,255,0.18)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <FaStethoscope style={{ color: "#fff", fontSize: "1rem" }} />
                      </div>
                      <div>
                        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "1rem", margin: 0 }}>
                          {editingId ? "Edit Doctor Details" : "Add New Doctor"}
                        </h2>
                        <p style={{ color: "rgba(255,255,255,0.75)", fontSize: "0.72rem", margin: 0 }}>
                          Fill in the required doctor profile information
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={cancelForm}
                      style={{
                        width: "2rem",
                        height: "2rem",
                        borderRadius: "50%",
                        background: "rgba(255,255,255,0.18)",
                        border: "none",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#fff",
                        fontSize: "0.85rem",
                        transition: "background 0.15s",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.3)")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.18)")}
                    >
                      <FaTimes />
                    </button>
                  </div>

                  <div style={{ overflowY: "auto", flex: 1 }} className="p-5 sm:p-6 custom-scrollbar space-y-6">

                {/* Section 1: Basic Info */}
                <div className="space-y-5">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100 pb-2">Basic Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Doctor Name <span className="text-red-500">*</span></label>
                      <div className="relative group">
                        <FaUserMd className="w-4 h-4 text-gray-400 group-focus-within:text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          placeholder="DR. JOHN DOE"
                          autoComplete="off"
                          className="w-full bg-gray-50/50 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-800 font-semibold placeholder:font-normal focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Email Address</label>
                      <div className="relative group">
                        <FaEnvelope className="w-4 h-4 text-gray-400 group-focus-within:text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          placeholder="doctor@example.com"
                          autoComplete="off"
                          className="w-full bg-gray-50/50 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-800 font-medium placeholder:font-normal focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Phone Number <span className="text-red-500">*</span></label>
                      <div className="relative group">
                        <FaPhoneAlt className="w-4 h-4 text-gray-400 group-focus-within:text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          placeholder="+91 9876543210"
                          className="w-full bg-gray-50/50 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-800 font-semibold placeholder:font-normal focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Specialization <span className="text-red-500">*</span></label>
                      <div className="relative group">
                        <FiAward className="w-4 h-4 text-gray-400 group-focus-within:text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
                        <select
                          name="specialization"
                          value={formData.specialization}
                          onChange={handleInputChange}
                          className="w-full bg-gray-50/50 border border-gray-200 rounded-xl pl-10 pr-10 py-2.5 text-sm text-gray-800 font-semibold focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all appearance-none cursor-pointer"
                          required
                        >
                          <option value="">Select Specialization</option>
                          {uniqueSpecializations.map((spec) => (
                            <option key={spec} value={spec}>{spec}</option>
                          ))}
                        </select>
                        <span className="text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-xs">▼</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 2: Professional Details */}
                <div className="space-y-5">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100 pb-2">Professional Details</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Qualification</label>
                      <div className="relative group">
                        <FaGraduationCap className="w-4 h-4 text-gray-400 group-focus-within:text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
                        <input
                          type="text"
                          name="qualification"
                          value={formData.qualification}
                          onChange={handleInputChange}
                          placeholder="MBBS, MD (Cardiology)"
                          className="w-full bg-gray-50/50 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-800 font-medium placeholder:font-normal focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Experience (Years)</label>
                      <div className="relative group">
                        <FaBriefcase className="w-4 h-4 text-gray-400 group-focus-within:text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
                        <input
                          type="number"
                          name="experience"
                          value={formData.experience}
                          onChange={handleInputChange}
                          placeholder="5"
                          min="0"
                          className="w-full bg-gray-50/50 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-800 font-medium placeholder:font-normal focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Consultation Fee (₹)</label>
                      <div className="relative group">
                        <FaRupeeSign className="w-4 h-4 text-gray-400 group-focus-within:text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
                        <input
                          type="number"
                          name="consultationFee"
                          value={formData.consultationFee}
                          onChange={handleInputChange}
                          placeholder="500"
                          min="0"
                          className="w-full bg-gray-50/50 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-800 font-medium placeholder:font-normal focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Validity</label>
                      <div className="relative group">
                        <FaCalendarAlt className="w-4 h-4 text-gray-400 group-focus-within:text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
                        <input
                          type="text"
                          name="validity"
                          list="validity-options"
                          value={formData.validity}
                          onChange={handleInputChange}
                          placeholder="e.g. 3 days"
                          className="w-full bg-gray-50/50 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-800 font-medium placeholder:font-normal focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                        />
                        <datalist id="validity-options">
                          {VALIDITY_OPTIONS.map((v) => (
                            <option key={v} value={v} />
                          ))}
                        </datalist>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 3: Account Security */}
                <div className="space-y-5">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100 pb-2">Account Security</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                        Password {!editingId && <span className="text-red-500">*</span>}
                        {editingId && <span className="text-gray-400 font-medium normal-case ml-2">(Leave blank to keep current)</span>}
                      </label>
                      <div className="relative group">
                        <FaLock className="w-4 h-4 text-gray-400 group-focus-within:text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
                        <input
                          type={showPassword ? "text" : "password"}
                          name="password"
                          value={formData.password}
                          onChange={handleInputChange}
                          placeholder={editingId ? "Enter new password (optional)" : "Set a strong password (min 6 chars)"}
                          autoComplete="new-password"
                          className="w-full bg-gray-50/50 border border-gray-200 rounded-xl pl-10 pr-12 py-2.5 text-sm text-gray-800 font-medium placeholder:font-normal focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                          required={!editingId}
                          minLength="6"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600 transition-colors p-1.5 rounded-lg hover:bg-blue-50"
                        >
                          {showPassword ? <FaEye className="w-4 h-4" /> : <FaEyeSlash className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 4: Availability & Status */}
                <div className="space-y-5">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100 pb-2">Availability & Status</h4>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Account Status</label>
                    <div className="flex bg-gray-100 p-1.5 rounded-xl w-full sm:w-[300px] border border-gray-200/60">
                      <button
                        type="button"
                        onClick={() => setFormData((prev) => ({ ...prev, status: "active" }))}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
                          formData.status === "active"
                            ? "bg-white text-emerald-600 shadow-sm border border-gray-200/50"
                            : "text-gray-500 hover:text-gray-700"
                        }`}
                      >
                        <FaCheckCircle className="w-3.5 h-3.5" /> Active
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormData((prev) => ({ ...prev, status: "inactive" }))}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
                          formData.status === "inactive"
                            ? "bg-white text-red-600 shadow-sm border border-gray-200/50"
                            : "text-gray-500 hover:text-gray-700"
                        }`}
                      >
                        <FaTimesCircle className="w-3.5 h-3.5" /> Inactive
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-2">Available Days</label>
                    <div className="flex flex-wrap gap-2">
                      {DAYS_OF_WEEK.map((day) => {
                        const isSelected = formData.availableDays.includes(day);
                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() => handleDayToggle(day)}
                            className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all ${
                              isSelected
                                ? "border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-500/20"
                                : "border-gray-200 bg-white text-gray-600 hover:border-blue-300 hover:bg-blue-50"
                            }`}
                          >
                            {day.slice(0, 3)}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-2">Available Time Schedule</label>
                    <div className="flex flex-col sm:flex-row items-center gap-3">
                      <div className="relative group w-full">
                        <FaClock className="w-4 h-4 text-gray-400 group-focus-within:text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
                        <select
                          name="availableTimeStart"
                          value={formData.availableTimeStart}
                          onChange={handleInputChange}
                          className="w-full bg-gray-50/50 border border-gray-200 rounded-xl pl-10 pr-10 py-2.5 text-sm text-gray-800 font-semibold focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all appearance-none cursor-pointer"
                        >
                          <option value="">Start Time</option>
                          {TIME_OPTIONS.map((time) => (
                            <option key={`start-${time}`} value={time}>{time}</option>
                          ))}
                        </select>
                        <span className="text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-xs">▼</span>
                      </div>
                      <span className="text-gray-400 font-bold text-xs uppercase hidden sm:block">to</span>
                      <div className="relative group w-full">
                        <FaClock className="w-4 h-4 text-gray-400 group-focus-within:text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
                        <select
                          name="availableTimeEnd"
                          value={formData.availableTimeEnd}
                          onChange={handleInputChange}
                          className="w-full bg-gray-50/50 border border-gray-200 rounded-xl pl-10 pr-10 py-2.5 text-sm text-gray-800 font-semibold focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all appearance-none cursor-pointer"
                        >
                          <option value="">End Time</option>
                          {TIME_OPTIONS.map((time) => (
                            <option key={`end-${time}`} value={time}>{time}</option>
                          ))}
                        </select>
                        <span className="text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-xs">▼</span>
                      </div>
                    </div>
                    {formData.availableTimeStart && formData.availableTimeEnd && (
                      <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg font-bold border border-blue-100">
                        <FiClock className="w-3.5 h-3.5" /> Slot: {formData.availableTimeStart} - {formData.availableTimeEnd}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5">Clinic / Hospital Address</label>
                    <div className="relative group">
                      <FaMapMarkerAlt className="w-4 h-4 text-gray-400 group-focus-within:text-blue-500 absolute left-3.5 top-3 transition-colors" />
                      <textarea
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        placeholder="Enter clinic address or hospital room details..."
                        rows={2}
                        className="w-full bg-gray-50/50 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-800 font-medium placeholder:font-normal focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all resize-none"
                      />
                    </div>
                  </div>

                </div>
              </div>

              <div className="px-6 sm:px-8 py-5 border-t border-gray-100 bg-gray-50/50 rounded-b-3xl flex items-center justify-end gap-3 sticky bottom-0 z-10">
                <button
                  type="button"
                  onClick={cancelForm}
                  className="px-5 py-2.5 rounded-xl text-sm font-bold bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 transition-all shadow-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {submitting ? (
                    <FiRefreshCw className="w-4 h-4 animate-spin" />
                  ) : editingId ? (
                    <FiCheckCircle className="w-4 h-4" />
                  ) : (
                    <FiPlus className="w-4 h-4" />
                  )}
                  {editingId ? "Update Doctor" : "Add Doctor"}
                </button>
              </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* ================= DETAIL MODAL ================= */}
        <AnimatePresence>
          {showDetailModal && selectedDoctor && (
            <>
              <motion.div
                key="doctor-detail-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => { setShowDetailModal(false); setSelectedDoctor(null); setShowPasswordInModal(false); }}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[200]"
              />
              <motion.div
                key="doctor-detail-panel"
                initial={{ opacity: 0, scale: 0.95, y: 24 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 24 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="fixed inset-0 z-[201] flex items-center justify-center p-4"
                onClick={() => { setShowDetailModal(false); setSelectedDoctor(null); setShowPasswordInModal(false); }}
              >
                <div
                  className="bg-white rounded-2xl shadow-2xl w-full flex flex-col overflow-hidden"
                  style={{ maxWidth: "560px", maxHeight: "90vh" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Modal Header */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "1.1rem 1.4rem",
                      background: "linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                      <div
                        style={{
                          width: "2rem",
                          height: "2rem",
                          borderRadius: "8px",
                          background: "rgba(255,255,255,0.18)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <FaStethoscope style={{ color: "#fff", fontSize: "1rem" }} />
                      </div>
                      <div>
                        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "1rem", margin: 0 }}>
                          Doctor Profile
                        </h2>
                        <p style={{ color: "rgba(255,255,255,0.75)", fontSize: "0.72rem", margin: 0 }}>
                          {selectedDoctor.name} • {selectedDoctor.specialization || "General Physician"}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => { setShowDetailModal(false); setSelectedDoctor(null); setShowPasswordInModal(false); }}
                      style={{
                        width: "2rem",
                        height: "2rem",
                        borderRadius: "50%",
                        background: "rgba(255,255,255,0.18)",
                        border: "none",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#fff",
                        fontSize: "0.85rem",
                        transition: "background 0.15s",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.3)")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.18)")}
                    >
                      <FaTimes />
                    </button>
                  </div>

                  {/* Modal Body */}
                  <div style={{ overflowY: "auto", flex: 1 }} className="p-5 sm:p-6">
                    <div className="bg-gray-50 p-5 rounded-xl border border-gray-200 space-y-4">
                <div className="flex items-center gap-3.5 pb-3 border-b border-gray-200">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold text-lg flex items-center justify-center flex-shrink-0 shadow-inner">
                    {selectedDoctor.name ? selectedDoctor.name.replace(/^Dr\.\s*/i, "").charAt(0).toUpperCase() : "D"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-base font-bold text-gray-900 truncate">
                      {selectedDoctor.name}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                      <FiAward className="text-purple-600" />
                      <span>{selectedDoctor.specialization || "General Physician"}</span>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase border ${
                    selectedDoctor.status === "active"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-red-50 text-red-700 border-red-200"
                  }`}>
                    {selectedDoctor.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-[10px] font-bold uppercase text-gray-400">Phone</div>
                    <div className="text-xs font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                      <FaPhoneAlt className="text-gray-400 text-[10px]" />
                      {selectedDoctor.phone || "N/A"}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-gray-400">Email</div>
                    <div className="text-xs font-bold text-slate-800 flex items-center gap-1 mt-0.5 truncate">
                      <FaEnvelope className="text-gray-400 text-[10px]" />
                      {selectedDoctor.email || "N/A"}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-[10px] font-bold uppercase text-gray-400">Qualification</div>
                    <div className="text-xs font-medium text-gray-700 mt-0.5">{selectedDoctor.qualification || "N/A"}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-gray-400">Experience</div>
                    <div className="text-xs font-medium text-gray-700 mt-0.5">
                      {selectedDoctor.experience ? `${selectedDoctor.experience} years` : "N/A"}
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-gray-200">
                  <div className="text-[10px] font-bold uppercase text-gray-400">Address</div>
                  <div className="text-xs font-medium text-gray-700 mt-0.5 flex items-start gap-1">
                    <FaMapMarkerAlt className="text-gray-400 text-[11px] mt-0.5 flex-shrink-0" />
                    <span>{selectedDoctor.address || "N/A"}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gray-200">
                  <div>
                    <div className="text-[10px] font-bold uppercase text-gray-400">Consultation Fee</div>
                    <div className="text-sm font-extrabold text-blue-900 mt-0.5">₹{selectedDoctor.consultationFee || 0}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-gray-400">Validity</div>
                    <div className="text-xs font-bold text-amber-700 mt-0.5 flex items-center gap-1">
                      <FaCalendarAlt className="text-[10px]" />
                      {selectedDoctor.validity || "N/A"}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-gray-400">Joined Date</div>
                    <div className="text-xs font-medium text-gray-700 mt-0.5">{formatDate(selectedDoctor.createdAt)}</div>
                  </div>
                </div>

                <div className="pt-2 border-t border-gray-200">
                  <div className="text-[10px] font-bold uppercase text-gray-400">Available Days</div>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedDoctor.availableDays && selectedDoctor.availableDays.length > 0 ? (
                      selectedDoctor.availableDays.map((day, i) => (
                        <span key={i} className="text-xs font-medium bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-200">
                          {day}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-gray-400">Not set</span>
                    )}
                  </div>
                </div>

                <div>
                  <div className="text-[10px] font-bold uppercase text-gray-400">Available Time Slot</div>
                  <div className="text-xs font-medium text-gray-700 mt-0.5 flex items-center gap-1">
                    <FiClock className="text-gray-400" />
                    <span>{selectedDoctor.availableTime || "Not set"}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-blue-200 bg-blue-50/50 -mx-5 px-5 py-1 rounded-b-xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <FaKey className="text-blue-600 text-xs" />
                      <div className="text-[10px] font-bold uppercase text-gray-600">Login Password</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-xs font-mono font-bold text-gray-800 bg-white px-2.5 py-1 rounded-md border border-gray-300 min-w-[100px] text-center">
                        {showPasswordInModal ? selectedDoctor.password || "********" : "••••••••"}
                      </div>
                      <button
                        onClick={() => setShowPasswordInModal(!showPasswordInModal)}
                        className="p-1 text-blue-600 hover:bg-blue-100 rounded transition-colors"
                        title={showPasswordInModal ? "Hide Password" : "Show Password"}
                      >
                        {showPasswordInModal ? <FaEyeSlash className="w-3.5 h-3.5" /> : <FaEye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
                  </div>

                  {/* Modal Footer */}
                  <div className="flex items-center justify-end gap-2.5 px-6 py-4 border-t bg-gray-50">
                    <button
                      onClick={() => { setShowDetailModal(false); setSelectedDoctor(null); setShowPasswordInModal(false); }}
                      className="px-4 py-2 rounded-lg text-xs font-bold bg-gray-200 hover:bg-gray-300 text-gray-700 transition-all"
                    >
                      Close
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