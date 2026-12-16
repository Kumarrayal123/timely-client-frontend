// import React, { useState, useEffect, useMemo, useRef } from "react";
// import api from "../utils/api";
// import { useNavigate } from "react-router-dom";
// import {
//   FaSearch, FaCalendarAlt, FaUserMd, FaTimes,
//   FaPhoneAlt, FaMapMarkerAlt, FaRupeeSign, FaPrint, FaCheckCircle,
//   FaTimesCircle, FaTrashAlt, FaAward, FaUser, FaHospital, FaBuilding,
//   FaFlask, FaPills, FaClinicMedical, FaShareAlt, FaUsers, FaDatabase,
//   FaUserPlus, FaUserCheck, FaGift, FaMoneyBillWave, FaServicestack,
//   FaPlusCircle, FaMinusCircle, FaQrcode, FaUpload
// } from "react-icons/fa";
// import {
//   FiUsers, FiUserCheck, FiUserX, FiFilter, FiDownload,
//   FiTrash2, FiPlus, FiEdit2, FiEye, FiRefreshCw, FiCheckCircle,
//   FiXCircle, FiChevronDown, FiChevronUp, FiCheck,
//   FiPercent, FiActivity, FiGift
// } from "react-icons/fi";
// import "./EmployeeDashboard.css";
// import "./EmployeeLeaves.css";

// const API_BASE_URL = "https://api.timelyhealth.in/api/referralcontacts";
// const BASE_API = "https://api.timelyhealth.in/api";

// const STATUS_OPTIONS = ["active", "inactive"];
// const DISCOUNT_UNIT_OPTIONS = [
//   { value: "%", label: "%" },
//   { value: "₹", label: "₹" }
// ];

// const COMMISSION_TYPE_OPTIONS = [
//   { value: "%", label: "%" },
//   { value: "₹", label: "₹" }
// ];

// const EMPTY_DOCTOR_FORM = {
//   referralType: "doctor",
//   doctorName: "",
//   doctorOrganization: "",
//   doctorPhone: "",
//   doctorSpecialization: "",
//   doctorAddress: "",
//   serviceCommission: "",
//   serviceCommissionType: "%",
//   pharmacyCommission: "",
//   pharmacyCommissionType: "%",
//   labCommission: "",
//   labCommissionType: "%",
//   feesCommission: "",
//   feesCommissionType: "%",
//   totalCommission: "",
//   services: [],
//   onboardDate: "",
//   referralNotes: "",
//   status: "active",
//   discountFees: "",
//   discountFeesType: "%",
//   discountLab: "",
//   discountLabType: "%",
//   discountPharmacy: "",
//   discountPharmacyType: "%",
//   paymentQrImage: ""
// };

// const EMPTY_CUSTOMER_FORM = {
//   referralType: "customer",
//   customerName: "",
//   customerOrganization: "",
//   customerPhone: "",
//   customerAddress: "",
//   serviceCommission: "",
//   serviceCommissionType: "%",
//   pharmacyCommission: "",
//   pharmacyCommissionType: "%",
//   labCommission: "",
//   labCommissionType: "%",
//   feesCommission: "",
//   feesCommissionType: "%",
//   totalCommission: "",
//   services: [],
//   onboardDate: "",
//   referralNotes: "",
//   status: "active",
//   discountFees: "",
//   discountFeesType: "%",
//   discountLab: "",
//   discountLabType: "%",
//   discountPharmacy: "",
//   discountPharmacyType: "%",
//   paymentQrImage: ""
// };

// const COMMISSION_FIELDS = [
//   { key: "serviceCommission", typeKey: "serviceCommissionType", label: "Service", icon: FaServicestack, color: "blue" },
//   { key: "pharmacyCommission", typeKey: "pharmacyCommissionType", label: "Pharmacy", icon: FaPills, color: "green" },
//   { key: "labCommission", typeKey: "labCommissionType", label: "Lab", icon: FaFlask, color: "purple" },
//   { key: "feesCommission", typeKey: "feesCommissionType", label: "Fees", icon: FaMoneyBillWave, color: "amber" }
// ];

// const DISCOUNT_FIELDS = [
//   { key: "discountFees", typeKey: "discountFeesType", label: "Fees", icon: FaMoneyBillWave, color: "amber" },
//   { key: "discountLab", typeKey: "discountLabType", label: "Lab", icon: FaFlask, color: "purple" },
//   { key: "discountPharmacy", typeKey: "discountPharmacyType", label: "Pharmacy", icon: FaPills, color: "green" }
// ];

// // ==================== HELPERS ====================
// const extractId = (val) => {
//   if (!val) return "";
//   if (typeof val === "string") return val;
//   if (typeof val === "object" && val._id) return String(val._id);
//   return "";
// };

// const extractName = (val) => {
//   if (!val) return "";
//   if (typeof val === "string") return val;
//   if (typeof val === "object") {
//     return val.doctorName || val.customerName || val.name || "";
//   }
//   return "";
// };

// const detectCategory = (svc) => {
//   if (!svc) return "service";
//   const raw = (
//     svc.category || svc.serviceCategory || svc.type || svc.serviceType ||
//     svc.department || ""
//   ).toString().toLowerCase();
//   if (raw.includes("pharm") || raw.includes("medic")) return "pharmacy";
//   if (raw.includes("lab") || raw.includes("test") || raw.includes("diagnos")) return "lab";
//   return "service";
// };

// const getCommissionValue = (referrer, category) => {
//   if (!referrer) return { value: 0, type: "%" };
//   if (category === "pharmacy") {
//     return {
//       value: parseFloat(referrer.pharmacyCommission) || 0,
//       type: referrer.pharmacyCommissionType || "%"
//     };
//   }
//   if (category === "lab") {
//     return {
//       value: parseFloat(referrer.labCommission) || 0,
//       type: referrer.labCommissionType || "%"
//     };
//   }
//   return {
//     value: parseFloat(referrer.serviceCommission) || 0,
//     type: referrer.serviceCommissionType || "%"
//   };
// };

// const getServiceReferrerPayable = (referrer, booking) => {
//   if (!referrer || !booking) return 0;
//   const rawServices =
//     (Array.isArray(booking.services) && booking.services.length > 0 && booking.services) ||
//     (Array.isArray(booking.serviceItems) && booking.serviceItems.length > 0 && booking.serviceItems) ||
//     (Array.isArray(booking.selectedServices) && booking.selectedServices.length > 0 && booking.selectedServices) ||
//     [];

//   if (rawServices.length > 0) {
//     let total = 0;
//     rawServices.forEach((svc) => {
//       const price = Number(svc.price) || Number(svc.amount) || Number(svc.fee) || Number(svc.rate) || 0;
//       const category = detectCategory(svc);
//       const { value, type } = getCommissionValue(referrer, category);
//       const commission = type === "₹" ? value : (price * value) / 100;
//       total += commission;
//     });
//     return Math.round(total);
//   }

//   const totalAmount = Number(booking.finalPayable) || Number(booking.totalAmount) || 0;
//   if (totalAmount > 0) {
//     const { value, type } = getCommissionValue(referrer, "service");
//     return Math.round(type === "₹" ? value : (totalAmount * value) / 100);
//   }
//   return 0;
// };

// // 🖼️ Payment QR / Card image: file -> compressed JPEG File (max 900px). Server par file ban ke save hogi
// const FILE_BASE = "https://api.timelyhealth.in";
// const qrSrc = (v) => {
//   if (!v) return "";
//   if (/^(data:|blob:|https?:)/i.test(v)) return v; // preview / purane base64 records
//   return `${FILE_BASE}${v.startsWith("/") ? "" : "/"}${v}`;
// };

// const compressImageToFile = (file, maxSize = 900, quality = 0.82) =>
//   new Promise((resolve, reject) => {
//     const url = URL.createObjectURL(file);
//     const img = new Image();
//     img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Invalid image file")); };
//     img.onload = () => {
//       URL.revokeObjectURL(url);
//       const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
//       const canvas = document.createElement("canvas");
//       canvas.width = Math.round(img.width * scale);
//       canvas.height = Math.round(img.height * scale);
//       const ctx = canvas.getContext("2d");
//       ctx.fillStyle = "#ffffff";
//       ctx.fillRect(0, 0, canvas.width, canvas.height);
//       ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
//       canvas.toBlob(
//         (blob) => (blob ? resolve(new File([blob], "payment-qr.jpg", { type: "image/jpeg" })) : reject(new Error("Could not process image"))),
//         "image/jpeg",
//         quality
//       );
//     };
//     img.src = url;
//   });

// const formatDiscount = (value, type) => {
//   if (!value) return "";
//   const t = type || "%";
//   return t === "₹" ? `₹${value}` : `${value}%`;
// };

// const formatCommission = (value, type) => {
//   if (!value && value !== 0) return "0%";
//   const t = type || "%";
//   return t === "₹" ? `₹${value}` : `${value}%`;
// };

// // ==================== CROP MODAL COMPONENT ====================
// function CropModal({ imageSrc, onCrop, onCancel }) {
//   const containerRef = useRef(null);
//   const [imgEl, setImgEl] = useState(null);
//   const [containerSize, setContainerSize] = useState({ w: 500, h: 400 });
//   const [displayScale, setDisplayScale] = useState(1);
//   const [crop, setCrop] = useState({ x: 0, y: 0, w: 200, h: 200 });
//   const [dragging, setDragging] = useState(false);
//   const [dragStart, setDragStart] = useState({ mx: 0, my: 0, x: 0, y: 0, w: 0, h: 0 });
//   const [dragType, setDragType] = useState("move");
//   const [lockAspect, setLockAspect] = useState(true);
//   const [loaded, setLoaded] = useState(false);
//   const [cropProcessing, setCropProcessing] = useState(false);

//   // Load image, compute display size, set initial square crop
//   useEffect(() => {
//     if (!imageSrc) return;
//     const img = new Image();
//     img.onload = () => {
//       setImgEl(img);
//       const maxW = Math.min(520, window.innerWidth - 96);
//       const maxH = Math.min(400, window.innerHeight - 260);
//       const scaleW = maxW / img.naturalWidth;
//       const scaleH = maxH / img.naturalHeight;
//       const scale = Math.min(scaleW, scaleH, 1);
//       const dw = Math.round(img.naturalWidth * scale);
//       const dh = Math.round(img.naturalHeight * scale);
//       setDisplayScale(scale);
//       setContainerSize({ w: dw, h: dh });
//       // Initial: centered square crop (80% of shorter side)
//       const size = Math.round(Math.min(dw, dh) * 0.82);
//       setCrop({
//         x: Math.round((dw - size) / 2),
//         y: Math.round((dh - size) / 2),
//         w: size,
//         h: size
//       });
//       setLoaded(true);
//     };
//     img.src = imageSrc;
//   }, [imageSrc]);

//   // Detect which handle / area is under pointer
//   const getHandle = (pos, c) => {
//     const hs = 10; // half hit-size
//     if (Math.abs(pos.x - c.x) <= hs && Math.abs(pos.y - c.y) <= hs) return "nw";
//     if (Math.abs(pos.x - (c.x + c.w)) <= hs && Math.abs(pos.y - c.y) <= hs) return "ne";
//     if (Math.abs(pos.x - c.x) <= hs && Math.abs(pos.y - (c.y + c.h)) <= hs) return "sw";
//     if (Math.abs(pos.x - (c.x + c.w)) <= hs && Math.abs(pos.y - (c.y + c.h)) <= hs) return "se";
//     if (pos.x > c.x + hs && pos.x < c.x + c.w - hs && pos.y > c.y + hs && pos.y < c.y + c.h - hs) return "move";
//     return null;
//   };

//   const getEventPos = (e) => {
//     const el = containerRef.current;
//     if (!el) return { x: 0, y: 0 };
//     const rect = el.getBoundingClientRect();
//     const clientX = e.touches ? e.touches[0].clientX : e.clientX;
//     const clientY = e.touches ? e.touches[0].clientY : e.clientY;
//     return { x: clientX - rect.left, y: clientY - rect.top };
//   };

//   const getCursorForHandle = (type) => {
//     if (!type) return "default";
//     if (type === "move") return "grab";
//     if (type === "nw" || type === "se") return "nwse-resize";
//     if (type === "ne" || type === "sw") return "nesw-resize";
//     return "default";
//   };

//   const handleMouseDown = (e) => {
//     e.preventDefault();
//     const pos = getEventPos(e);
//     const type = getHandle(pos, crop);
//     if (!type) return;
//     setDragType(type);
//     setDragStart({ mx: pos.x, my: pos.y, ...crop });
//     setDragging(true);
//   };

//   useEffect(() => {
//     if (!dragging) return;
//     const { w: dw, h: dh } = containerSize;

//     const handleMove = (e) => {
//       if (e.cancelable) e.preventDefault();
//       const pos = getEventPos(e);
//       const dx = pos.x - dragStart.mx;
//       const dy = pos.y - dragStart.my;
//       const { x: ox, y: oy, w: ow, h: oh } = dragStart;

//       setCrop(() => {
//         let nx = ox, ny = oy, nw = ow, nh = oh;

//         if (dragType === "move") {
//           nx = Math.max(0, Math.min(dw - ow, ox + dx));
//           ny = Math.max(0, Math.min(dh - oh, oy + dy));
//         } else if (dragType === "se") {
//           nw = Math.max(20, Math.min(dw - ox, ow + dx));
//           nh = lockAspect ? nw : Math.max(20, Math.min(dh - oy, oh + dy));
//         } else if (dragType === "sw") {
//           nw = Math.max(20, ow - dx);
//           nh = lockAspect ? nw : Math.max(20, Math.min(dh - oy, oh + dy));
//           nx = Math.max(0, ox + ow - nw);
//         } else if (dragType === "ne") {
//           nw = Math.max(20, Math.min(dw - ox, ow + dx));
//           nh = lockAspect ? nw : Math.max(20, oh - dy);
//           ny = lockAspect ? Math.max(0, oy + oh - nw) : Math.max(0, oy + oh - nh);
//         } else if (dragType === "nw") {
//           nw = Math.max(20, ow - dx);
//           nh = lockAspect ? nw : Math.max(20, oh - dy);
//           nx = Math.max(0, ox + ow - nw);
//           ny = Math.max(0, oy + oh - nh);
//         }

//         // Clamp to container bounds
//         if (nx + nw > dw) nw = dw - nx;
//         if (ny + nh > dh) nh = dh - ny;
//         if (nx < 0) { nw += nx; nx = 0; }
//         if (ny < 0) { nh += ny; ny = 0; }

//         return { x: Math.round(nx), y: Math.round(ny), w: Math.max(20, Math.round(nw)), h: Math.max(20, Math.round(nh)) };
//       });
//     };

//     const handleUp = () => setDragging(false);

//     window.addEventListener("mousemove", handleMove);
//     window.addEventListener("mouseup", handleUp);
//     window.addEventListener("touchmove", handleMove, { passive: false });
//     window.addEventListener("touchend", handleUp);
//     return () => {
//       window.removeEventListener("mousemove", handleMove);
//       window.removeEventListener("mouseup", handleUp);
//       window.removeEventListener("touchmove", handleMove);
//       window.removeEventListener("touchend", handleUp);
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [dragging, dragStart, dragType, lockAspect, containerSize]);

//   const handleAutoCrop = () => {
//     const size = Math.round(Math.min(containerSize.w, containerSize.h));
//     setCrop({
//       x: Math.round((containerSize.w - size) / 2),
//       y: Math.round((containerSize.h - size) / 2),
//       w: size,
//       h: size
//     });
//   };

//   const handleFullCrop = () => {
//     setCrop({ x: 0, y: 0, w: containerSize.w, h: containerSize.h });
//   };

//   const handleCrop = () => {
//     if (!imgEl || cropProcessing) return;
//     setCropProcessing(true);
//     const sx = Math.round(crop.x / displayScale);
//     const sy = Math.round(crop.y / displayScale);
//     const sw = Math.round(crop.w / displayScale);
//     const sh = Math.round(crop.h / displayScale);
//     const canvas = document.createElement("canvas");
//     canvas.width = sw;
//     canvas.height = sh;
//     const ctx = canvas.getContext("2d");
//     ctx.fillStyle = "#ffffff";
//     ctx.fillRect(0, 0, sw, sh);
//     ctx.drawImage(imgEl, sx, sy, sw, sh, 0, 0, sw, sh);
//     canvas.toBlob(
//       (blob) => {
//         setCropProcessing(false);
//         if (blob) {
//           const file = new File([blob], "payment-qr.jpg", { type: "image/jpeg" });
//           onCrop(file);
//         }
//       },
//       "image/jpeg",
//       0.92
//     );
//   };

//   // Cursor: based on what handle is under mouse (not dragging)
//   const [hoverHandle, setHoverHandle] = useState(null);
//   const handleMouseMove = (e) => {
//     if (dragging) return;
//     const pos = getEventPos(e);
//     setHoverHandle(getHandle(pos, crop));
//   };

//   const cursor = dragging
//     ? (dragType === "move" ? "grabbing" : getCursorForHandle(dragType))
//     : getCursorForHandle(hoverHandle);

//   const naturalW = imgEl ? Math.round(crop.w / displayScale) : 0;
//   const naturalH = imgEl ? Math.round(crop.h / displayScale) : 0;

//   return (
//     <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[200000] flex items-center justify-center p-4">
//       <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[95vh]">

//         {/* ── Header ── */}
//         <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
//           <h3 className="font-bold text-gray-900 flex items-center gap-2 text-sm">
//             <FaQrcode className="text-indigo-600 w-4 h-4" />
//             Crop QR / Card Image
//             <span className="text-[10px] font-normal text-gray-400 ml-1">(drag corners to resize · drag inside to move)</span>
//           </h3>
//           <button onClick={onCancel} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100 flex-shrink-0">
//             <FaTimes className="w-4 h-4" />
//           </button>
//         </div>

//         {/* ── Crop Canvas Area ── */}
//         <div className="flex-1 overflow-auto p-5 flex flex-col items-center gap-3">
//           {!loaded ? (
//             <div className="flex items-center justify-center h-48">
//               <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
//             </div>
//           ) : (
//             <>
//               <div
//                 ref={containerRef}
//                 className="relative select-none overflow-hidden rounded-xl border border-gray-200 shadow-inner bg-gray-100 flex-shrink-0"
//                 style={{ width: containerSize.w, height: containerSize.h, cursor, touchAction: "none" }}
//                 onMouseDown={handleMouseDown}
//                 onMouseMove={handleMouseMove}
//                 onTouchStart={handleMouseDown}
//               >
//                 {/* Background image */}
//                 <img
//                   src={imageSrc}
//                   alt="Crop source"
//                   style={{ width: containerSize.w, height: containerSize.h, display: "block", userSelect: "none", pointerEvents: "none" }}
//                   draggable={false}
//                 />

//                 {/* Overlay + crop hole via SVG */}
//                 <svg
//                   className="absolute inset-0 pointer-events-none"
//                   width={containerSize.w}
//                   height={containerSize.h}
//                   style={{ position: "absolute", top: 0, left: 0 }}
//                 >
//                   <defs>
//                     <mask id="cropHoleMask">
//                       <rect width="100%" height="100%" fill="white" />
//                       <rect x={crop.x} y={crop.y} width={crop.w} height={crop.h} fill="black" rx="2" />
//                     </mask>
//                   </defs>
//                   {/* Dark overlay outside crop */}
//                   <rect width="100%" height="100%" fill="rgba(0,0,0,0.52)" mask="url(#cropHoleMask)" />
//                   {/* Crop border */}
//                   <rect x={crop.x} y={crop.y} width={crop.w} height={crop.h} fill="none" stroke="white" strokeWidth="1.5" />
//                   {/* Rule-of-thirds grid */}
//                   <line x1={crop.x + crop.w / 3} y1={crop.y} x2={crop.x + crop.w / 3} y2={crop.y + crop.h} stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
//                   <line x1={crop.x + (2 * crop.w) / 3} y1={crop.y} x2={crop.x + (2 * crop.w) / 3} y2={crop.y + crop.h} stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
//                   <line x1={crop.x} y1={crop.y + crop.h / 3} x2={crop.x + crop.w} y2={crop.y + crop.h / 3} stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
//                   <line x1={crop.x} y1={crop.y + (2 * crop.h) / 3} x2={crop.x + crop.w} y2={crop.y + (2 * crop.h) / 3} stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
//                   {/* Corner accent lines (L-shaped) */}
//                   {[
//                     [crop.x, crop.y, 1, 0, 14],
//                     [crop.x, crop.y, 0, 1, 14],
//                     [crop.x + crop.w, crop.y, -1, 0, 14],
//                     [crop.x + crop.w, crop.y, 0, 1, 14],
//                     [crop.x, crop.y + crop.h, 1, 0, 14],
//                     [crop.x, crop.y + crop.h, 0, -1, 14],
//                     [crop.x + crop.w, crop.y + crop.h, -1, 0, 14],
//                     [crop.x + crop.w, crop.y + crop.h, 0, -1, 14],
//                   ].map(([x1, y1, dx, dy, len], i) => (
//                     <line key={i} x1={x1} y1={y1} x2={x1 + dx * len} y2={y1 + dy * len} stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" />
//                   ))}
//                 </svg>

//                 {/* Corner drag handles */}
//                 {[
//                   { key: "nw", left: crop.x - 6, top: crop.y - 6, cursor: "nwse-resize" },
//                   { key: "ne", left: crop.x + crop.w - 6, top: crop.y - 6, cursor: "nesw-resize" },
//                   { key: "sw", left: crop.x - 6, top: crop.y + crop.h - 6, cursor: "nesw-resize" },
//                   { key: "se", left: crop.x + crop.w - 6, top: crop.y + crop.h - 6, cursor: "nwse-resize" },
//                 ].map((h) => (
//                   <div
//                     key={h.key}
//                     className="absolute w-[12px] h-[12px] bg-white border-2 border-indigo-600 rounded-sm shadow-md"
//                     style={{ left: h.left, top: h.top, cursor: h.cursor, pointerEvents: "none" }}
//                   />
//                 ))}
//               </div>

//               {/* Info row */}
//               <div className="flex items-center justify-between w-full flex-wrap gap-2 text-xs text-gray-500 px-1">
//                 <span className="font-medium tabular-nums">
//                   Output: <span className="text-indigo-600 font-bold">{naturalW} × {naturalH} px</span>
//                 </span>
//                 <label className="flex items-center gap-1.5 cursor-pointer select-none font-medium text-gray-600">
//                   <input
//                     type="checkbox"
//                     checked={lockAspect}
//                     onChange={(e) => setLockAspect(e.target.checked)}
//                     className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
//                   />
//                   Lock 1:1 aspect ratio
//                 </label>
//               </div>
//             </>
//           )}
//         </div>

//         {/* ── Footer ── */}
//         <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 flex-shrink-0 flex-wrap">
//           <div className="flex items-center gap-2 flex-wrap">
//             <button
//               type="button"
//               onClick={handleAutoCrop}
//               disabled={!loaded}
//               className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-full hover:bg-indigo-100 disabled:opacity-40"
//             >
//               <FaQrcode className="w-3 h-3" /> Auto Square
//             </button>
//             <button
//               type="button"
//               onClick={handleFullCrop}
//               disabled={!loaded}
//               className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-full hover:bg-gray-50 disabled:opacity-40"
//             >
//               Full Image
//             </button>
//           </div>
//           <div className="flex items-center gap-2">
//             <button
//               type="button"
//               onClick={onCancel}
//               className="px-4 py-2 text-xs font-bold text-gray-700 bg-white border border-gray-300 rounded-full hover:bg-gray-50"
//             >
//               Cancel
//             </button>
//             <button
//               type="button"
//               onClick={handleCrop}
//               disabled={!loaded || cropProcessing}
//               className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-full flex items-center gap-1.5 disabled:opacity-50"
//             >
//               {cropProcessing
//                 ? <><FiRefreshCw className="w-3.5 h-3.5 animate-spin" /> Processing…</>
//                 : <><FiCheckCircle className="w-3.5 h-3.5" /> Crop &amp; Use</>
//               }
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
// // ==================== END CROP MODAL ====================

// // ==================== STATUS TOGGLE (iOS style) ====================
// function StatusToggle({ isActive, onToggle, size = "md", disabled = false }) {
//   const isOn = isActive === true || isActive === "active";
//   const sizes = {
//     sm: { track: "h-5 w-9", knob: "h-4 w-4", on: "translate-x-4", off: "translate-x-0.5" },
//     md: { track: "h-6 w-11", knob: "h-5 w-5", on: "translate-x-5", off: "translate-x-0.5" },
//     lg: { track: "h-7 w-14", knob: "h-6 w-6", on: "translate-x-7", off: "translate-x-0.5" },
//   };
//   const s = sizes[size] || sizes.md;

//   return (
//     <button
//       type="button"
//       role="switch"
//       aria-checked={isOn}
//       disabled={disabled}
//       onClick={(e) => {
//         e.stopPropagation();
//         if (!disabled) onToggle(!isOn);
//       }}
//       className={`relative inline-flex ${s.track} flex-shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed ${
//         isOn
//           ? "bg-blue-600 focus:ring-blue-500"
//           : "bg-gray-300 focus:ring-gray-400"
//       }`}
//       title={isOn ? "Active — click to deactivate" : "Inactive — click to activate"}
//     >
//       <span
//         aria-hidden="true"
//         className={`pointer-events-none inline-block ${s.knob} transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
//           isOn ? s.on : s.off
//         }`}
//       />
//     </button>
//   );
// }
// // ==================== END STATUS TOGGLE ====================

// export default function ReferralManagement() {
//   const navigate = useNavigate();

//   const [activeTab, setActiveTab] = useState("customer");
//   const isDoctorTab = activeTab === "doctor";

//   // ===== Server-side data: sirf current page ke rows =====
//   const [referrals, setReferrals] = useState([]);
//   const [serverStats, setServerStats] = useState({ total: 0, active: 0, inactive: 0 });
//   const [tabCounts, setTabCounts] = useState({ customer: 0, doctor: 0 });
//   const [totalRecords, setTotalRecords] = useState(0);
//   const [serverTotalPages, setServerTotalPages] = useState(1);
//   const [bookings, setBookings] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [tableLoading, setTableLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [debouncedSearch, setDebouncedSearch] = useState("");
//   const requestIdRef = useRef(0);
// const prevFilterKeyRef = useRef(null);

// const pageCacheRef = useRef({});
// const CACHE_TTL = 5 * 60 * 1000;
// const makeCacheKey = (fk, page) => `${fk}|${page}`;
// const getCachedPage = (fk, page) => {
//   const entry = pageCacheRef.current[makeCacheKey(fk, page)];
//   if (entry && Date.now() - entry.ts < CACHE_TTL) return entry;
//   return null;
// };
// const setCachedPage = (fk, page, payload) => {
//   pageCacheRef.current[makeCacheKey(fk, page)] = { ...payload, ts: Date.now() };
// };
// const invalidatePageCache = () => {
//   pageCacheRef.current = {};
// };

//   const [formData, setFormData] = useState({ ...EMPTY_CUSTOMER_FORM });
//   const [editingId, setEditingId] = useState(null);
//   const [editingType, setEditingType] = useState(null);
//   const [showForm, setShowForm] = useState(false);
//   const [submitting, setSubmitting] = useState(false);

//   const [showMobileFilters, setShowMobileFilters] = useState(false);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [statusFilter, setStatusFilter] = useState("active");
//   const [monthFilter, setMonthFilter] = useState("");
//   const [showStatusDropdown, setShowStatusDropdown] = useState(false);
//   const statusDropdownRef = useRef(null);
//   const [activeCardFilter, setActiveCardFilter] = useState("all");

//   const [toast, setToast] = useState(null);
//   const [selectedReferral, setSelectedReferral] = useState(null);
//   const [showDetailModal, setShowDetailModal] = useState(false);
//   const [qrPreview, setQrPreview] = useState(null);
//   const [qrUploading, setQrUploading] = useState(false);
//   const [qrFile, setQrFile] = useState(null);

//   // ── NEW: Crop modal state ──
//   const [showCropModal, setShowCropModal] = useState(false);
//   const [cropImageSrc, setCropImageSrc] = useState(null);

//   // ── NEW: Inactive referrals modal state ──
//   const [showInactiveModal, setShowInactiveModal] = useState(false);
//   const [inactiveReferrals, setInactiveReferrals] = useState([]);
//   const [inactiveLoading, setInactiveLoading] = useState(false);

//   const [currentPage, setCurrentPage] = useState(1);
//   const [itemsPerPage, setItemsPerPage] = useState(() => {
//     const saved = localStorage.getItem("referralManagement_itemsPerPage");
//     return saved ? parseInt(saved, 10) : 10;
//   });

//   // ===== In-house doctor (getalldoctors) =====
//   const [inHouseMode, setInHouseMode] = useState(false);
//   const [inHouseDoctors, setInHouseDoctors] = useState([]);
//   const [inHouseLoading, setInHouseLoading] = useState(false);
//   const [inHouseId, setInHouseId] = useState("");

//   useEffect(() => {
//     setQrFile(null);
//     setInHouseMode(false);
//     setInHouseId("");
//   }, [showForm]);

//   const fetchInHouseDoctors = async () => {
//     setInHouseLoading(true);
//     try {
//       const res = await axios.get(`${BASE_API}/doctors/getalldoctors`);
//       const list = res.data?.success ? (res.data.data || []) : (Array.isArray(res.data) ? res.data : []);
//       setInHouseDoctors(list);
//     } catch (err) {
//       console.error("Error fetching in-house doctors:", err);
//       setInHouseDoctors([]);
//       showToast("Failed to load in-house doctors", "error");
//     } finally {
//       setInHouseLoading(false);
//     }
//   };

//   const handleInHouseToggle = (yes) => {
//     setInHouseMode(yes);
//     setInHouseId("");
//     if (yes && inHouseDoctors.length === 0) fetchInHouseDoctors();
//   };

//   // Select karne par sirf basic details auto-fill; commission/discount manual rahenge
//   const handleInHouseSelect = (id) => {
//     setInHouseId(id);
//     const d = inHouseDoctors.find((x) => String(x._id || x.id) === String(id));
//     if (!d) return;
//     setFormData((prev) => ({
//       ...prev,
//       doctorName: d.name || d.doctorName || prev.doctorName || "",
//       doctorSpecialization: d.specialization || d.speciality || d.doctorSpecialization || prev.doctorSpecialization || "",
//       doctorPhone: d.phone || d.mobile || d.contact || d.phoneNumber || prev.doctorPhone || "",
//       doctorAddress: d.address || d.clinicAddress || prev.doctorAddress || "",
//       doctorOrganization: d.organization || d.organisation || d.clinic || d.hospital || prev.doctorOrganization || "",
//     }));
//   };

//   // Cleanup blob URL when crop modal closes
//   useEffect(() => {
//     if (!showCropModal && cropImageSrc && /^blob:/.test(cropImageSrc)) {
//       URL.revokeObjectURL(cropImageSrc);
//       setCropImageSrc(null);
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [showCropModal]);

//   useEffect(() => {
//     const handleClickOutside = (e) => {
//       if (statusDropdownRef.current && !statusDropdownRef.current.contains(e.target)) {
//         setShowStatusDropdown(false);
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   const showToast = (message, type = "success") => {
//     setToast({ message, type });
//     setTimeout(() => setToast(null), 4000);
//   };

//   const fetchBookingsData = async () => {
//     try {
//       const res = await axios.get(`${BASE_API}/appointment-slots/getallreferralbookings`);
//       if (res.data && res.data.success) {
//         const bookingsData = res.data.bookings || [];
//         setBookings(bookingsData);
//         return bookingsData;
//       }
//       const res2 = await axios.get(`${BASE_API}/appointment-slots/getallbookings`);
//       if (res2.data && res2.data.success) {
//         const bookingsData = res2.data.bookings || res2.data.data || [];
//         const transformed = bookingsData.map((b) => {
//           const slotDetails = b.slotDetails || {};
//           return {
//             _id: b._id || b.id,
//             referralContactId: b.referralContactId || "",
//             referralDoctorId: b.referralDoctorId || "",
//             referralCustomerId: b.referralCustomerId || "",
//             referredByDoctor: b.referredByDoctor || "",
//             referredBy: b.referredBy || "",
//             patientName: b.patientName || "",
//             patientPhone: b.patientPhone || "",
//             date: slotDetails.date || b.appointmentDate || b.date || "",
//             doctorName: slotDetails.doctorName || b.doctorName || "",
//             consultationFee: b.consultationFee || 0,
//             commissionAmount: b.commissionAmount || 0,
//             finalPayable: b.finalPayable || b.totalAmount || 0,
//             paymentStatus: b.paymentStatus || "Pending",
//             status: b.status || "confirmed",
//             services: b.services || [],
//             serviceItems: b.serviceItems || [],
//             isOP: b.isOP === true,
//             createdAt: b.createdAt || b.bookedAt || new Date().toISOString()
//           };
//         });
//         setBookings(transformed);
//         return transformed;
//       }
//       setBookings([]);
//       return [];
//     } catch (err) {
//       console.error("Error fetching bookings:", err);
//       setBookings([]);
//       return [];
//     }
//   };

//   const normalizeReferral = (r) => {
//     let discountFees = 0, discountFeesType = "%";
//     let discountLab = 0, discountLabType = "%";
//     let discountPharmacy = 0, discountPharmacyType = "%";

//     if (Array.isArray(r.offers)) {
//       r.offers.forEach((o) => {
//         if (o.offerName === "Fees Discount") { discountFees = o.offerAmount; discountFeesType = o.offerUnit || "%"; }
//         else if (o.offerName === "Lab Discount") { discountLab = o.offerAmount; discountLabType = o.offerUnit || "%"; }
//         else if (o.offerName === "Pharmacy Discount") { discountPharmacy = o.offerAmount; discountPharmacyType = o.offerUnit || "%"; }
//       });
//     }
//     if (r.discountFees > 0) { discountFees = r.discountFees; discountFeesType = r.discountFeesType || "%"; }
//     if (r.discountLab > 0) { discountLab = r.discountLab; discountLabType = r.discountLabType || "%"; }
//     if (r.discountPharmacy > 0) { discountPharmacy = r.discountPharmacy; discountPharmacyType = r.discountPharmacyType || "%"; }

//     return {
//       ...r,
//       discountFees, discountFeesType,
//       discountLab, discountLabType,
//       discountPharmacy, discountPharmacyType,
//       services: Array.isArray(r.services) ? r.services : []
//     };
//   };

//   const buildListParams = (pageNum, limitNum, extra = {}) => ({
//     type: activeTab,
//     page: pageNum,
//     limit: limitNum,
//     search: debouncedSearch.trim(),
//     // Main table: only active (inactive only in Inactive popup)
//     status: statusFilter === "inactive" ? "active" : (statusFilter === "All" ? "active" : statusFilter),
//     month: monthFilter,
//     tzOffset: new Date().getTimezoneOffset(),
//     ...extra
//   });

//  const fetchReferrals = async (pageArg, opts = {}) => {
//   const page = typeof pageArg === "number" ? pageArg : currentPage;
//   const { forceRefresh = false } = opts;
//   const reqId = ++requestIdRef.current;

//   if (!forceRefresh) {
//     const cached = getCachedPage(filterKey, page);
//     if (cached) {
//       setReferrals(cached.rows.map(normalizeReferral));
//       if (cached.stats) setServerStats(cached.stats);
//       if (cached.counts) setTabCounts(cached.counts);
//       setTotalRecords(cached.total);
//       setServerTotalPages(cached.totalPages);
//       setTableLoading(false);
//       setError("");
//       setLoading(false);
//       prefetchPage(page + 1, cached.totalPages, filterKey);
//       return;
//     }
//   }

//   setTableLoading(true);
//   setError("");
//   try {
//     const res = await axios.get(`${API_BASE_URL}/getallreferralcontacts`, {
//       params: buildListParams(page, itemsPerPage)
//     });
//     if (reqId !== requestIdRef.current) return;

//     const body = res.data || {};
//     const rows = Array.isArray(body.data) ? body.data : [];
//     const pg = body.pagination || {};

//     if (rows.length === 0 && (pg.total || 0) > 0 && page > 1) {
//       setCurrentPage(pg.totalPages || 1);
//       return;
//     }

//     const payload = {
//       rows,
//       stats: body.stats,
//       counts: body.counts,
//       total: pg.total ?? rows.length,
//       totalPages: pg.totalPages || 1,
//     };
//     setCachedPage(filterKey, page, payload);

//     setReferrals(rows.map(normalizeReferral));
//     if (body.stats) setServerStats(body.stats);
//     if (body.counts) setTabCounts(body.counts);
//     setTotalRecords(payload.total);
//     setServerTotalPages(payload.totalPages);

//     prefetchPage(page + 1, payload.totalPages, filterKey);
//   } catch (err) {
//     if (reqId !== requestIdRef.current) return;
//     console.error("=== ERROR FETCHING REFERRALS ===", err);
//     const msg = err.response?.data?.message || "Failed to fetch referral records";
//     setError(msg);
//     showToast(msg, "error");
//   } finally {
//     if (reqId === requestIdRef.current) {
//       setLoading(false);
//       setTableLoading(false);
//     }
//   }
// };

// const prefetchPage = async (page, totalPages, fk) => {
//   if (page < 1) return;
//   if (totalPages && page > totalPages) return;
//   if (getCachedPage(fk, page)) return;
//   try {
//     const res = await axios.get(`${API_BASE_URL}/getallreferralcontacts`, {
//       params: buildListParams(page, itemsPerPage)
//     });
//     const body = res.data || {};
//     const rows = Array.isArray(body.data) ? body.data : [];
//     const pg = body.pagination || {};
//     setCachedPage(fk, page, {
//       rows,
//       stats: body.stats,
//       counts: body.counts,
//       total: pg.total ?? rows.length,
//       totalPages: pg.totalPages || 1,
//     });
//   } catch {}
// };

//   // Fetch inactive referrals for modal
//   const fetchInactiveReferrals = async () => {
//     setInactiveLoading(true);
//     try {
//       const res = await api.get("/referralcontacts/getallreferralcontacts", {
//         params: {
//           type: activeTab,
//           status: "inactive",
//           limit: 100,
//           page: 1
//         }
//       });
//       const body = res.data || {};
//       const rows = Array.isArray(body.data) ? body.data : [];
//       setInactiveReferrals(rows.map(normalizeReferral));
//     } catch (err) {
//       console.error("Error fetching inactive referrals:", err);
//       showToast("Failed to load inactive referrals", "error");
//     } finally {
//       setInactiveLoading(false);
//     }
//   };

//   useEffect(() => { fetchBookingsData(); }, []);

//   useEffect(() => {
//     const t = setTimeout(() => setDebouncedSearch(searchQuery), 350);
//     return () => clearTimeout(t);
//   }, [searchQuery]);

//   const filterKey = `${activeTab}|${debouncedSearch}|${statusFilter}|${monthFilter}|${itemsPerPage}`;
//   useEffect(() => {
//     if (prevFilterKeyRef.current !== null && prevFilterKeyRef.current !== filterKey && currentPage !== 1) {
//       prevFilterKeyRef.current = filterKey;
//       setCurrentPage(1);
//       return;
//     }
//     prevFilterKeyRef.current = filterKey;
//     fetchReferrals(currentPage);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [filterKey, currentPage]);

//   const activeReferrals = referrals;
//   const setActiveReferrals = setReferrals;
//   const referrerLabel = isDoctorTab ? "Doctor" : "Customer";
//   const referrerLabelPlural = isDoctorTab ? "Doctors" : "Customers";
//   const headerAccent = isDoctorTab ? "text-purple-600" : "text-indigo-600";
//   const avatarBg = isDoctorTab ? "bg-purple-500" : "bg-indigo-500";
//   const addButtonBg = isDoctorTab ? "bg-purple-600 hover:bg-purple-700" : "bg-indigo-600 hover:bg-indigo-700";

//   const getReferralMetrics = (referral) => {
//     if (!referral) {
//       return { opCount: 0, revenue: 0, patientCount: 0, lastVisit: null, bookingIds: [], bookings: [] };
//     }
//     const refId = String(referral._id || "");
//     const refName = (isDoctorTab ? (referral.doctorName || "") : (referral.customerName || "")).trim().toLowerCase();

//     const matchedBookings = bookings.filter((b) => {
//       const cId = extractId(b.referralContactId);
//       const cuId = extractId(b.referralCustomerId);
//       const dId = extractId(b.referralDoctorId);

//       if (cId && cId === refId) return true;
//       if (cuId && cuId === refId) return true;
//       if (dId && dId === refId) return true;

//       const refCustomerName = (extractName(b.referralCustomerId) || "").trim().toLowerCase();
//       const refDoctorName = (extractName(b.referralDoctorId) || b.referredByDoctor || "").trim().toLowerCase();
//       const referredBy = (b.referredBy || "").trim().toLowerCase();

//       if (refName && (refCustomerName === refName || refDoctorName === refName || referredBy === refName)) return true;
//       return false;
//     });

//     const opCount = matchedBookings.filter((b) => b.isOP === true).length;
//     const revenue = matchedBookings.reduce((sum, b) => sum + getServiceReferrerPayable(referral, b), 0);
//     const patientCount = new Set(matchedBookings.map((b) => b.patientName)).size;

//     return {
//       opCount, revenue, patientCount,
//       lastVisit: matchedBookings.length > 0
//         ? matchedBookings.reduce((latest, b) => {
//             const d = new Date(b.createdAt || b.bookedAt);
//             return d > latest ? d : latest;
//           }, new Date(0))
//         : null,
//       bookingIds: matchedBookings.map((b) => b._id),
//       bookings: matchedBookings
//     };
//   };

//   const addReferral = async (payload) => axios.post(`${API_BASE_URL}/addreferralcontact`, payload);
//   const updateReferral = async (id, payload) => axios.put(`${API_BASE_URL}/updatereferralcontact/${id}`, payload);
//   const deleteReferral = async (id) => axios.delete(`${API_BASE_URL}/deletereferralcontact/${id}`);

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;

//     setFormData((prev) => {
//       const newData = { ...prev, [name]: value };

//       const valNum = parseFloat(value) || 0;
//       const oldVal = parseFloat(prev[name]) || 0;
//       const delta = valNum - oldVal;

//       const discountToCommission = {
//         discountFees: "feesCommission",
//         discountLab: "labCommission",
//         discountPharmacy: "pharmacyCommission"
//       };

//       if (discountToCommission[name] && delta !== 0) {
//         const commissionKey = discountToCommission[name];
//         const oldCommission = parseFloat(prev[commissionKey]) || 0;
//         const newCommission = Math.max(0, oldCommission - delta);
//         newData[commissionKey] = newCommission === 0 ? "" : newCommission.toString();
//       }

//       if (
//         name === "serviceCommission" || name === "pharmacyCommission" ||
//         name === "labCommission" || name === "feesCommission" ||
//         name === "serviceCommissionType" || name === "pharmacyCommissionType" ||
//         name === "labCommissionType" || name === "feesCommissionType" ||
//         discountToCommission[name]
//       ) {
//         const serviceVal = parseFloat(newData.serviceCommission) || 0;
//         const pharmacyVal = parseFloat(newData.pharmacyCommission) || 0;
//         const labVal = parseFloat(newData.labCommission) || 0;
//         const feesVal = parseFloat(newData.feesCommission) || 0;
//         newData.totalCommission = (serviceVal + pharmacyVal + labVal + feesVal).toString();
//       }

//       return newData;
//     });
//   };

//   // ── MODIFIED: open crop modal instead of direct compress ──
//   const handleQrUpload = async (e) => {
//     const file = e.target.files && e.target.files[0];
//     e.target.value = "";
//     if (!file) return;
//     if (!file.type.startsWith("image/")) {
//       showToast("Please select an image file (JPG, PNG, WEBP)", "error");
//       return;
//     }
//     if (file.size > 8 * 1024 * 1024) {
//       showToast("Image is too large. Max 8 MB allowed.", "error");
//       return;
//     }
//     // Show crop modal with blob preview
//     const src = URL.createObjectURL(file);
//     setCropImageSrc(src);
//     setShowCropModal(true);
//   };

//   // ── NEW: called when user confirms crop ──
//   const handleCropConfirm = async (croppedFile) => {
//     setShowCropModal(false);
//     setQrUploading(true);
//     try {
//       const compressed = await compressImageToFile(croppedFile);
//       setQrFile(compressed);
//       setFormData((prev) => ({ ...prev, paymentQrImage: URL.createObjectURL(compressed) }));
//     } catch (err) {
//       console.error("QR crop compress error:", err);
//       showToast(err.message || "Failed to process image", "error");
//     } finally {
//       setQrUploading(false);
//     }
//   };

//   // ── NEW: called when user cancels crop ──
//   const handleCropCancel = () => {
//     setShowCropModal(false);
//     // cropImageSrc blob will be revoked in the cleanup useEffect above
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     if (isDoctorTab) {
//       if (!formData.doctorName || !formData.doctorOrganization) {
//         showToast("Please fill in Doctor Name and Organisation Name", "error");
//         return;
//       }
//     } else {
//       if (!formData.customerName || !formData.customerPhone) {
//         showToast("Please fill in Customer Name and Phone", "error");
//         return;
//       }
//     }

//     setSubmitting(true);
//     try {
//       const payload = {
//         ...formData,
//         referralType: isDoctorTab ? "doctor" : "customer",
//       };

//       const body = new FormData();
//       Object.entries(payload).forEach(([k, v]) => {
//         if (k === "paymentQrImage" || v === undefined || v === null) return;
//         body.append(k, typeof v === "object" ? JSON.stringify(v) : v);
//       });
//       if (qrFile) body.append("paymentQrImage", qrFile);
//       else if (editingId && !formData.paymentQrImage) body.append("removePaymentQr", "true");

//       if (editingId) {
//         const res = await updateReferral(editingId, body);
//         if (res.data.success) {
//           const updatedData = res.data.data || { _id: editingId, ...payload };
//           setActiveReferrals((prev) =>
//             prev.map((r) => (r._id === editingId ? { ...r, ...updatedData } : r))
//           );
//           showToast(`${referrerLabel} referral updated successfully!`);
//         }
//       } else {
//         const res = await addReferral(body);
//         if (res.data.success) {
//           setCurrentPage(1);
//           showToast(`${referrerLabel} referral added successfully!`);
//         }
//       }

//       setFormData(isDoctorTab ? { ...EMPTY_DOCTOR_FORM } : { ...EMPTY_CUSTOMER_FORM });
//       setEditingId(null);
//       setEditingType(null);
//       setShowForm(false);

//       await fetchReferrals(editingId ? undefined : 1, { forceRefresh: true });
//     } catch (err) {
//       console.error(`Error saving ${referrerLabel.toLowerCase()} referral:`, err);
//       showToast(err.response?.data?.message || `Failed to save referral`, "error");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleEdit = async (referral) => {
//     const common = {
//       serviceCommission: referral.serviceCommission || referral.clinicCommission || "",
//       serviceCommissionType: referral.serviceCommissionType || referral.clinicCommissionType || "%",
//       pharmacyCommission: referral.pharmacyCommission || "",
//       pharmacyCommissionType: referral.pharmacyCommissionType || "%",
//       labCommission: referral.labCommission || "",
//       labCommissionType: referral.labCommissionType || "%",
//       feesCommission: referral.feesCommission || "",
//       feesCommissionType: referral.feesCommissionType || "%",
//       totalCommission: referral.totalCommission || "",
//       onboardDate: referral.onboardDate || referral.referralDate || "",
//       referralNotes: referral.referralNotes || "",
//       status: referral.status || "active",
//       discountFees: referral.discountFees || "",
//       discountFeesType: referral.discountFeesType || "%",
//       discountLab: referral.discountLab || "",
//       discountLabType: referral.discountLabType || "%",
//       discountPharmacy: referral.discountPharmacy || "",
//       discountPharmacyType: referral.discountPharmacyType || "%",
//       paymentQrImage: referral.paymentQrImage || ""
//     };

//     if (isDoctorTab) {
//       setFormData({
//         referralType: "doctor",
//         doctorName: referral.doctorName || "",
//         doctorOrganization: referral.doctorOrganization || "",
//         doctorPhone: referral.doctorPhone || "",
//         doctorSpecialization: referral.doctorSpecialization || "",
//         doctorAddress: referral.doctorAddress || "",
//         ...common
//       });
//       setEditingType("doctor");
//     } else {
//       setFormData({
//         referralType: "customer",
//         customerName: referral.customerName || "",
//         customerOrganization: referral.customerOrganization || "",
//         customerPhone: referral.customerPhone || "",
//         customerAddress: referral.customerAddress || "",
//         ...common
//       });
//       setEditingType("customer");
//     }
//     setEditingId(referral._id);
//     setShowForm(true);
//   };

//   const handleDelete = async (id) => {
//     if (!window.confirm(`Are you sure you want to delete this ${referrerLabel.toLowerCase()} referral record?`)) return;
//     try {
//       await deleteReferral(id);
//       setActiveReferrals((prev) => prev.filter((r) => r._id !== id));
//       showToast(`${referrerLabel} referral deleted successfully`, "info");
//       await fetchReferrals();
//     } catch (err) {
//       console.error("Error deleting:", err);
//       showToast(err.response?.data?.message || "Failed to delete referral", "error");
//     }
//   };

//   const handleStatusChange = async (referral, newStatus) => {
//     try {
//       const res = await updateReferral(referral._id, { status: newStatus });
//       if (res.data.success) {
//         if (newStatus === "inactive") {
//           // Remove from main table immediately (inactive only in popup)
//           setActiveReferrals((prev) => prev.filter((r) => r._id !== referral._id));
//         } else {
//           setActiveReferrals((prev) => prev.map((r) => (r._id === referral._id ? { ...r, status: newStatus } : r)));
//         }
//         if (selectedReferral && selectedReferral._id === referral._id) {
//           setSelectedReferral((prev) => ({ ...prev, status: newStatus }));
//         }
//         showToast(`Referral status updated to '${newStatus}'`);
//         await fetchReferrals();
//       }
//     } catch (err) {
//       console.error("Error updating status:", err);
//       showToast(err.response?.data?.message || "Failed to update status", "error");
//     }
//   };

//   const cancelForm = () => {
//     setFormData(isDoctorTab ? { ...EMPTY_DOCTOR_FORM } : { ...EMPTY_CUSTOMER_FORM });
//     setEditingId(null);
//     setEditingType(null);
//     setShowForm(false);
//   };

//   const clearFilters = () => {
//     setSearchQuery("");
//     setDebouncedSearch("");
//     setStatusFilter("active");
//     setMonthFilter("");
//     setActiveCardFilter("all");
//     setCurrentPage(1);
//     if (window.innerWidth < 1024) setShowMobileFilters(false);
//   };

//   const hasActiveFilters = searchQuery || statusFilter !== "active" || monthFilter !== "";
//   const getStatusLabel = () => statusFilter === "active" ? "Active" : statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1);

//   const handleCardClick = (type) => {
//     setActiveCardFilter(type);
//     setCurrentPage(1);
//     if (type === "all") setStatusFilter("active");
//     else setStatusFilter(type);
//   };

//   const stats = useMemo(() => {
//     const totalOps = bookings.filter((b) => {
//       if (b.isOP !== true) return false;
//       return isDoctorTab
//         ? !!(extractId(b.referralDoctorId) || b.referredByDoctor)
//         : !!(extractId(b.referralCustomerId) || b.referredBy);
//     }).length;
//     return { ...serverStats, totalOps };
//   }, [serverStats, bookings, isDoctorTab]);

//   const formatDate = (dateStr) => {
//     if (!dateStr) return "-";
//     return new Date(dateStr).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
//   };

//   const formatTime = (dateStr) => {
//     if (!dateStr) return "";
//     return new Date(dateStr).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
//   };

//   const getStatusBadgeColor = (status) => {
//     return status === "active"
//       ? "bg-emerald-50 text-emerald-700 border-emerald-200"
//       : "bg-red-50 text-red-700 border-red-200";
//   };

//   const getTypeBadgeColor = (type) => {
//     return type === "customer"
//       ? "bg-indigo-50 text-indigo-700 border-indigo-200"
//       : "bg-purple-50 text-purple-700 border-purple-200";
//   };

//   const downloadCSV = async () => {
//     let filteredReferrals = [];
//     try {
//       const res = await api.get("/referralcontacts/getallreferralcontacts", {
//         params: buildListParams(1, 100, { all: "true" })
//       });
//       filteredReferrals = ((res.data && res.data.data) || []).map(normalizeReferral);
//     } catch (err) {
//       showToast("Failed to export records", "error");
//       return;
//     }
//     if (filteredReferrals.length === 0) {
//       alert(`No ${referrerLabel.toLowerCase()} referral records available to download!`);
//       return;
//     }
//     const headers = isDoctorTab
//       ? ["Sl No", "Name", "Organisation", "Phone", "Specialization", "Address", "Service", "Pharmacy", "Lab", "Fees", "Discount Fees", "Discount Lab", "Discount Pharmacy", "Status", "Onboard Date"]
//       : ["Sl No", "Name", "Phone", "Address", "Service", "Pharmacy", "Lab", "Fees", "Discount Fees", "Discount Lab", "Discount Pharmacy", "Status", "Onboard Date"];

//     const csvRows = [
//       headers.join(","),
//       ...filteredReferrals.map((r, idx) => {
//         const discountFeesStr = Number(r.discountFees) > 0 ? `${r.discountFees}${r.discountFeesType || "%"}` : "";
//         const discountLabStr = Number(r.discountLab) > 0 ? `${r.discountLab}${r.discountLabType || "%"}` : "";
//         const discountPharmacyStr = Number(r.discountPharmacy) > 0 ? `${r.discountPharmacy}${r.discountPharmacyType || "%"}` : "";
//         const serviceStr = formatCommission(r.serviceCommission || r.clinicCommission, r.serviceCommissionType || r.clinicCommissionType);
//         const pharmacyStr = formatCommission(r.pharmacyCommission, r.pharmacyCommissionType);
//         const labStr = formatCommission(r.labCommission, r.labCommissionType);
//         const feesStr = formatCommission(r.feesCommission, r.feesCommissionType);
//         if (isDoctorTab) {
//           return [
//             idx + 1,
//             `"${(r.doctorName || "").replace(/"/g, '""')}"`,
//             `"${(r.doctorOrganization || "").replace(/"/g, '""')}"`,
//             `"${r.doctorPhone || ""}"`,
//             `"${(r.doctorSpecialization || "").replace(/"/g, '""')}"`,
//             `"${(r.doctorAddress || "").replace(/"/g, '""')}"`,
//             `"${serviceStr}"`, `"${pharmacyStr}"`, `"${labStr}"`, `"${feesStr}"`,
//             `"${discountFeesStr}"`, `"${discountLabStr}"`, `"${discountPharmacyStr}"`,
//             `"${r.status || "active"}"`,
//             `"${formatDate(r.onboardDate || r.referralDate || r.createdAt)}"`
//           ].join(",");
//         } else {
//           return [
//             idx + 1,
//             `"${(r.customerName || "").replace(/"/g, '""')}"`,
//             `"${r.customerPhone || ""}"`,
//             `"${(r.customerAddress || "").replace(/"/g, '""')}"`,
//             `"${serviceStr}"`, `"${pharmacyStr}"`, `"${labStr}"`, `"${feesStr}"`,
//             `"${discountFeesStr}"`, `"${discountLabStr}"`, `"${discountPharmacyStr}"`,
//             `"${r.status || "active"}"`,
//             `"${formatDate(r.onboardDate || r.referralDate || r.createdAt)}"`
//           ].join(",");
//         }
//       })
//     ];

//     const csvData = csvRows.join("\n");
//     const blob = new Blob([csvData], { type: "text/csv;charset=utf-8;" });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     // FIX: Replaced problematic regex with simple string replacement
//     const dateStr = new Date().toLocaleDateString().replace(/\//g, "-");
//     a.download = `${referrerLabel.toLowerCase()}_referral_records_${dateStr}.csv`;
//     a.click();
//     URL.revokeObjectURL(url);
//     showToast(`Exported ${filteredReferrals.length} records!`);
//   };

//   const totalPages = serverTotalPages;
//   const indexOfLastItem = currentPage * itemsPerPage;
//   const indexOfFirstItem = indexOfLastItem - itemsPerPage;
//   const currentReferrals = referrals;

//   const handleItemsPerPageChange = (e) => {
//     const newValue = Number(e.target.value);
//     setItemsPerPage(newValue);
//     localStorage.setItem("referralManagement_itemsPerPage", String(newValue));
//     setCurrentPage(1);
//   };

//   const getPageNumbers = () => {
//     const pageNumbers = [];
//     for (let i = 1; i <= totalPages; i++) {
//       if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) pageNumbers.push(i);
//       else if (i === currentPage - 3 || i === currentPage + 3) pageNumbers.push("...");
//     }
//     return pageNumbers;
//   };

//   const handleTabChange = (tab) => {
//     setActiveTab(tab);
//     // Keep previous rows visible until new data arrives (no blank/blur flash)
//     setTableLoading(true);
//     setSearchQuery("");
//     setDebouncedSearch("");
//     setStatusFilter("active");
//     setMonthFilter("");
//     setActiveCardFilter("all");
//     setCurrentPage(1);
//     setShowForm(false);
//     setEditingId(null);
//     setEditingType(null);
//     setFormData(tab === "doctor" ? { ...EMPTY_DOCTOR_FORM } : { ...EMPTY_CUSTOMER_FORM });
//   };

//   // Handle opening inactive modal
//   const handleOpenInactiveModal = () => {
//     setShowInactiveModal(true);
//     fetchInactiveReferrals();
//   };

//   // Activate referral from inactive modal (toggle → active)
//   const handleActivateFromModal = async (referral) => {
//     try {
//       const res = await updateReferral(referral._id, { status: "active" });
//       if (res.data.success) {
//         // Remove from inactive list
//         setInactiveReferrals((prev) => prev.filter((r) => r._id !== referral._id));
//         showToast(`${referrerLabel} referral activated successfully!`);
//         // Refresh main list
//         await fetchReferrals();
//         // Close popup after successful update
//         setShowInactiveModal(false);
//       }
//     } catch (err) {
//       console.error("Error activating referral:", err);
//       showToast(err.response?.data?.message || "Failed to activate referral", "error");
//     }
//   };

//   if (loading) {
//     return (
//       <div className="emp-dash">
//         <div className="emp-dash__loading">
//           <div className="emp-dash__spinner" />
//           <p className="emp-dash__loading-text">Loading referrals...</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="emp-dash">
//       <main className="p-2 sm:p-4 lg:p-6">
//         {toast && (
//           <div className={`fixed top-5 right-5 z-[99999] flex items-center gap-3 px-5 py-1 rounded-xl shadow-xl text-white transition-all ${toast.type === "error" ? "bg-red-600" : toast.type === "info" ? "bg-cyan-600" : "bg-emerald-600"}`}>
//             {toast.type === "error" ? <FiXCircle className="w-5 h-5" /> : <FiCheckCircle className="w-5 h-5" />}
//             <span className="font-medium text-sm">{toast.message}</span>
//           </div>
//         )}

//         {/* TABS — Customer first, then Doctor */}
//         <div className="flex items-center gap-2 mb-4 border-b-2 border-gray-200 overflow-x-auto">
//           <button onClick={() => handleTabChange("customer")} className={`flex items-center gap-2 px-5 py-1 text-base font-bold whitespace-nowrap border-b-2 transition-all ${activeTab === "customer" ? "border-indigo-600 text-indigo-700" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
//             <FaUser className="w-[18px] h-[18px]" /> Customer Referrals
//             <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${activeTab === "customer" ? "bg-indigo-100 text-indigo-700" : "bg-gray-100 text-gray-500"}`}>{tabCounts.customer}</span>
//           </button>
//           <button onClick={() => handleTabChange("doctor")} className={`flex items-center gap-2 px-5 py-1 text-base font-bold whitespace-nowrap border-b-2 transition-all ${activeTab === "doctor" ? "border-purple-600 text-purple-700" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
//             <FaUserMd className="w-[18px] h-[18px]" /> Doctor Referrals
//             <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${activeTab === "doctor" ? "bg-purple-100 text-purple-700" : "bg-gray-100 text-gray-500"}`}>{tabCounts.doctor}</span>
//           </button>
//         </div>

//         {/* HEADER DESKTOP */}
//         <div className="hidden lg:flex items-center justify-between gap-3 flex-wrap mb-4">
//           <div className="flex items-center gap-3 flex-1 min-w-0">
//             <h1 className="emp-dash__greeting text-lg sm:text-xl font-bold whitespace-nowrap">{referrerLabel} <span>Referrals</span></h1>
//           </div>
//           <div className="flex items-center gap-2 flex-wrap">
//             <div className="emp-dash__date-pill flex-shrink-0">{isDoctorTab ? <FaUserMd /> : <FaUser />}<span>{serverStats.total} {referrerLabelPlural}</span></div>
//             <div className="relative">
//               <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs z-10" />
//               <input
//                 type="text"
//                 placeholder={isDoctorTab ? "Search Name, Org..." : "Search Name, Phone..."}
//                 value={searchQuery}
//                 onChange={(e) => setSearchQuery(e.target.value)}
//                 className="w-[160px] focus:w-[260px] pl-8 pr-3 py-1.5 text-xs border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white transition-all duration-300"
//               />
//             </div>
//             <input type="month" value={monthFilter} onChange={(e) => setMonthFilter(e.target.value)} className="px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none bg-white" />
//             <div className="relative" ref={statusDropdownRef}>
//               <button onClick={() => setShowStatusDropdown(!showStatusDropdown)} className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-full border transition-all bg-white whitespace-nowrap ${statusFilter !== "active" ? "border-blue-500 text-blue-700 bg-blue-50" : "border-gray-300 text-gray-700 hover:bg-gray-50"}`}>
//                 <FiActivity className="text-gray-400 text-[10px]" />
//                 <span className="truncate max-w-[60px]">{getStatusLabel()}</span>
//                 <span className="text-gray-400 text-[10px]">▾</span>
//               </button>
//               {showStatusDropdown && (
//                 <div className="fixed bg-white border border-gray-200 rounded-lg shadow-2xl min-w-[150px]" style={{ zIndex: 99999, top: statusDropdownRef.current ? statusDropdownRef.current.getBoundingClientRect().bottom + 4 : "auto", left: statusDropdownRef.current ? statusDropdownRef.current.getBoundingClientRect().left : "auto" }}>
//                   <div onClick={() => { setStatusFilter("active"); setShowStatusDropdown(false); }} className={`px-3 py-2 text-xs cursor-pointer hover:bg-blue-50 flex items-center justify-between ${statusFilter === "active" ? "bg-blue-50 text-blue-700 font-semibold" : "text-gray-700"}`}>
//                     <span>Active</span>{statusFilter === "active" && <FiCheck className="w-3 h-3 text-blue-600" />}
//                   </div>
//                   <div className="px-3 py-2 text-[10px] text-gray-400 border-t border-gray-100">
//                     Inactive list → use Inactive button
//                   </div>
//                 </div>
//               )}
//             </div>
//             {hasActiveFilters && (
//               <button onClick={clearFilters} className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-full hover:bg-gray-50 whitespace-nowrap">
//                 <FiTrash2 className="w-3 h-3 text-red-500" /> Clear
//               </button>
//             )}
//             <button onClick={downloadCSV} className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-green-600 rounded-full hover:bg-green-700"><FiDownload className="w-3.5 h-3.5" /><span className="hidden sm:inline">Export CSV</span></button>
//             <button onClick={() => navigate("/referral-bookings")} className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 rounded-full hover:bg-indigo-700"><FaUsers className="w-3.5 h-3.5" /><span>{referrerLabel} Referred OP</span></button>
//             {/* NEW: Inactive button */}
//             <button onClick={handleOpenInactiveModal} className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-red-600 rounded-full hover:bg-red-700">
//               <FiUserX className="w-3.5 h-3.5" /><span>Inactive ({stats.inactive})</span>
//             </button>
//             <button onClick={() => { setFormData(isDoctorTab ? { ...EMPTY_DOCTOR_FORM } : { ...EMPTY_CUSTOMER_FORM }); setEditingId(null); setEditingType(null); setShowForm(true); }} className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white ${addButtonBg} rounded-full shadow-sm`}>
//               {isDoctorTab ? <FaUserMd className="w-3.5 h-3.5" /> : <FaUserPlus className="w-3.5 h-3.5" />}<span>Add {referrerLabel}</span>
//             </button>
//           </div>
//         </div>

//         {/* HEADER MOBILE */}
//         <div className="lg:hidden flex flex-col gap-2 mb-3">
//           <div className="flex items-center justify-between gap-2 flex-wrap">
//             <h1 className="text-base font-bold whitespace-nowrap">{referrerLabel} <span className={headerAccent}>Referrals</span></h1>
//             <div className="emp-dash__date-pill text-[10px] px-2 py-1">{isDoctorTab ? <FaUserMd className="text-[10px]" /> : <FaUser className="text-[10px]" />}<span>{serverStats.total} {referrerLabelPlural}</span></div>
//           </div>
//           <div className="relative flex-1">
//             <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
//             <input type="text" placeholder={`Search ${referrerLabel.toLowerCase()}...`} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-8 pr-3 py-2 text-xs border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white transition-all duration-300" />
//           </div>
//           <div className="flex items-center gap-2 flex-wrap">
//             <button onClick={() => setShowMobileFilters(!showMobileFilters)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-full hover:bg-gray-50">
//               <FiFilter className="text-blue-600 text-sm" /><span>Filter</span>{showMobileFilters ? <FiChevronUp className="text-gray-400 text-xs" /> : <FiChevronDown className="text-gray-400 text-xs" />}
//             </button>
//             {hasActiveFilters && (<button onClick={clearFilters} className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-full hover:bg-gray-50"><FiTrash2 className="w-3 h-3 text-red-500" />Clear</button>)}
//             <button onClick={() => navigate("/referral-bookings")} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 rounded-full hover:bg-indigo-700"><FaUsers className="w-3.5 h-3.5" /><span>Referred OP</span></button>
//             {/* NEW: Inactive button mobile */}
//             <button onClick={handleOpenInactiveModal} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-red-600 rounded-full hover:bg-red-700">
//               <FiUserX className="w-3.5 h-3.5" /><span>Inactive</span>
//             </button>
//             <button onClick={() => { setFormData(isDoctorTab ? { ...EMPTY_DOCTOR_FORM } : { ...EMPTY_CUSTOMER_FORM }); setEditingId(null); setEditingType(null); setShowForm(true); }} className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white ${addButtonBg} rounded-full`}>
//               {isDoctorTab ? <FaUserMd className="w-3.5 h-3.5" /> : <FaUserPlus className="w-3.5 h-3.5" />}<span>{referrerLabel}</span>
//             </button>
//           </div>
//           {showMobileFilters && (
//             <div className="p-4 bg-white rounded-xl border border-gray-200 space-y-3">
//               <div>
//                 <label className="block text-xs font-medium text-gray-600 mb-1">Month</label>
//                 <input type="month" value={monthFilter} onChange={(e) => setMonthFilter(e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg bg-white" />
//               </div>
//               <div>
//                 <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
//                 <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-300 rounded-full bg-white">
//                   <option value="active">Active</option>
//                 </select>
//               </div>
//             </div>
//           )}
//         </div>

//         {/* STATS */}
//         <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
//           <div className={`emp-dash__stat cursor-pointer hover:scale-105 transition-transform duration-200 ${activeCardFilter === "all" ? "ring-2 ring-blue-500/20 border-blue-400" : ""}`} onClick={() => handleCardClick("all")}>
//             <div className="emp-dash__stat-top"><span className="emp-dash__stat-label">Total {referrerLabelPlural}</span><div className="emp-dash__stat-icon emp-dash__stat-icon--rate"><FiUsers /></div></div>
//             <div className="emp-dash__stat-value">{stats.total}</div>
//             <div className="emp-dash__stat-meta">all referrals</div>
//           </div>
//           <div className={`emp-dash__stat cursor-pointer hover:scale-105 transition-transform duration-200 ${activeCardFilter === "active" ? "ring-2 ring-emerald-500/20 border-emerald-400" : ""}`} onClick={() => handleCardClick("active")}>
//             <div className="emp-dash__stat-top"><span className="emp-dash__stat-label">Active</span><div className="emp-dash__stat-icon emp-dash__stat-icon--present"><FiUserCheck /></div></div>
//             <div className="emp-dash__stat-value text-emerald-600">{stats.active}</div>
//             <div className="emp-dash__stat-meta">active referrals</div>
//           </div>
//           <div className={`emp-dash__stat cursor-pointer hover:scale-105 transition-transform duration-200 ${activeCardFilter === "inactive" ? "ring-2 ring-red-500/20 border-red-400" : ""}`} onClick={() => handleCardClick("inactive")}>
//             <div className="emp-dash__stat-top"><span className="emp-dash__stat-label">Inactive</span><div className="emp-dash__stat-icon emp-dash__stat-icon--late"><FiUserX /></div></div>
//             <div className="emp-dash__stat-value text-red-500">{stats.inactive}</div>
//             <div className="emp-dash__stat-meta">inactive referrals</div>
//           </div>
//           <div className="emp-dash__stat">
//             <div className="emp-dash__stat-top"><span className="emp-dash__stat-label">Total OPs</span><div className="emp-dash__stat-icon emp-dash__stat-icon--rate"><FaUsers className="w-4 h-4 text-blue-600" /></div></div>
//             <div className="emp-dash__stat-value text-blue-600">{stats.totalOps}</div>
//             <div className="emp-dash__stat-meta">total OP visits</div>
//           </div>
//         </div>

//         {/* TABLE + CARD VIEW */}
//         <div className="emp-dash__card relative">
//           {tableLoading && (
//             <div className="absolute top-2 right-3 z-20 flex items-center gap-1.5 rounded-full bg-white/90 border border-gray-200 px-2.5 py-1 shadow-sm">
//               <div className="h-3 w-3 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
//               <span className="text-[10px] font-semibold text-gray-500">Loading…</span>
//             </div>
//           )}
//           {serverStats.total === 0 && !loading && !tableLoading ? (
//             <div className="emp-dash__card-body py-12 text-center text-gray-500">
//               <div className="mb-3 text-4xl text-gray-300">{isDoctorTab ? <FaUserMd className="w-12 h-12 text-gray-300 mx-auto" /> : <FaUser className="w-12 h-12 text-gray-300 mx-auto" />}</div>
//               <p className="mb-1 text-sm font-semibold text-gray-800">No {referrerLabel.toLowerCase()} referrals found</p>
//               <button onClick={() => { setFormData(isDoctorTab ? { ...EMPTY_DOCTOR_FORM } : { ...EMPTY_CUSTOMER_FORM }); setEditingId(null); setEditingType(null); setShowForm(true); }} className={`px-4 py-2 text-xs font-semibold text-white ${addButtonBg} rounded-full inline-flex items-center gap-1.5`}>
//                 {isDoctorTab ? <FaUserMd className="w-3.5 h-3.5" /> : <FaUserPlus className="w-3.5 h-3.5" />}Add {referrerLabel}
//               </button>
//             </div>
//           ) : totalRecords === 0 && !loading && !tableLoading ? (
//             <div className="emp-dash__card-body py-12 text-center text-gray-500">
//               <p className="mb-1 text-sm font-semibold text-gray-800">No matching records found</p>
//               <button onClick={clearFilters} className="px-4 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-full hover:bg-gray-50">Clear Filters</button>
//             </div>
//           ) : (
//             <>
//               {/* DESKTOP TABLE */}
//               <div className="hidden lg:block overflow-x-auto">
//                 <table className="emp-dash__table">
//                   <thead>
//                     <tr>
//                       <th style={{ width: "40px", textAlign: "center" }}>S.No</th>
//                       <th>{referrerLabel}</th>
//                       <th>Organisation</th>
//                       <th>Phone</th>
//                       <th>{isDoctorTab ? "Specialization" : "Address"}</th>
//                       <th style={{ textAlign: "center" }}>Service</th>
//                       <th style={{ textAlign: "center" }}>Pharmacy</th>
//                       <th style={{ textAlign: "center" }}>Lab</th>
//                       <th style={{ textAlign: "center" }}>Fees</th>
//                       <th style={{ textAlign: "center" }}>Discount</th>
//                       <th style={{ textAlign: "center" }}>Payment QR</th>
//                       <th style={{ textAlign: "center" }}>Status</th>
//                       <th style={{ textAlign: "center" }}>Onboard Date</th>
//                       <th style={{ textAlign: "right" }}>Actions</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {currentReferrals.map((referral, idx) => {
//                       const name = isDoctorTab ? (referral.doctorName || "N/A") : (referral.customerName || "N/A");

//                       return (
//                         <tr key={referral._id} className="transition-colors hover:bg-slate-50/50">
//                           <td className="px-3 py-1 font-semibold text-center text-slate-500 text-[11px]">{indexOfFirstItem + idx + 1}</td>
//                           <td className="px-3 py-1">
//                             <div className="flex items-center gap-2.5">
//                               <div className={`w-8 h-8 rounded-full ${avatarBg} text-white font-bold flex items-center justify-center flex-shrink-0 text-xs shadow-sm`}>{name.charAt(0).toUpperCase()}</div>
//                               <div className="font-semibold text-slate-800 text-xs truncate">{name}</div>
//                             </div>
//                           </td>
//                           <td className="px-3 py-1 whitespace-nowrap">
//                             <div className="text-xs font-medium text-slate-700 flex items-center gap-1">
//                               <FaBuilding className="text-gray-400 text-[11px]" />
//                               <span className="truncate max-w-[150px]">{isDoctorTab ? (referral.doctorOrganization || "N/A") : (referral.customerOrganization || "N/A")}</span>
//                             </div>
//                           </td>
//                           <td className="px-3 py-1 whitespace-nowrap">
//                             <span className="text-xs font-medium text-slate-700 flex items-center gap-1"><FaPhoneAlt className="text-gray-400 text-[10px]" />{isDoctorTab ? (referral.doctorPhone || "N/A") : (referral.customerPhone || "N/A")}</span>
//                           </td>
//                           {isDoctorTab ? (
//                             <td className="px-3 py-1 whitespace-nowrap"><span className="text-xs font-medium text-slate-700 flex items-center gap-1"><FaAward className="text-gray-400 text-[11px]" />{referral.doctorSpecialization || "General"}</span></td>
//                           ) : (
//                             <td className="px-3 py-1 whitespace-nowrap"><span className="text-xs font-medium text-slate-700 flex items-center gap-1"><FaMapMarkerAlt className="text-gray-400 text-[11px]" /><span className="truncate max-w-[150px]">{referral.customerAddress || "N/A"}</span></span></td>
//                           )}
//                           <td className="px-3 py-1 text-center whitespace-nowrap">
//                             <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
//                               {formatCommission(referral.serviceCommission || referral.clinicCommission, referral.serviceCommissionType || referral.clinicCommissionType)}
//                             </span>
//                           </td>
//                           <td className="px-3 py-1 text-center whitespace-nowrap">
//                             <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded border border-green-100">
//                               {formatCommission(referral.pharmacyCommission, referral.pharmacyCommissionType)}
//                             </span>
//                           </td>
//                           <td className="px-3 py-1 text-center whitespace-nowrap">
//                             <span className="text-xs font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded border border-purple-100">
//                               {formatCommission(referral.labCommission, referral.labCommissionType)}
//                             </span>
//                           </td>
//                           <td className="px-3 py-1 text-center whitespace-nowrap">
//                             <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-100">
//                               {formatCommission(referral.feesCommission, referral.feesCommissionType)}
//                             </span>
//                           </td>
//                           <td className="px-3 py-1 text-center whitespace-nowrap">
//                             {(Number(referral.discountFees) > 0 || Number(referral.discountLab) > 0 || Number(referral.discountPharmacy) > 0) ? (
//                               <div className="flex flex-col gap-1 text-[10px] font-bold">
//                                 {Number(referral.discountFees) > 0 && <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 whitespace-nowrap">Fees: {formatDiscount(referral.discountFees, referral.discountFeesType)}</span>}
//                                 {Number(referral.discountLab) > 0 && <span className="text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200 whitespace-nowrap">Lab: {formatDiscount(referral.discountLab, referral.discountLabType)}</span>}
//                                 {Number(referral.discountPharmacy) > 0 && <span className="text-green-700 bg-green-50 px-2 py-0.5 rounded border border-green-200 whitespace-nowrap">Pharm: {formatDiscount(referral.discountPharmacy, referral.discountPharmacyType)}</span>}
//                               </div>
//                             ) : <span className="text-[10px] text-gray-400 italic">-</span>}
//                           </td>
//                           <td className="px-3 py-1 text-center whitespace-nowrap">
//                             {referral.paymentQrImage ? (
//                               <button
//                                 type="button"
//                                 onClick={() => setQrPreview({ src: referral.paymentQrImage, title: `${name} - Payment QR` })}
//                                 className="inline-block rounded-lg border border-gray-200 hover:border-indigo-400 hover:shadow-md transition-all overflow-hidden bg-white"
//                                 title="View Payment QR"
//                               >
//                                 <img src={qrSrc(referral.paymentQrImage)} alt="Payment QR" className="w-10 h-10 object-cover" />
//                               </button>
//                             ) : (
//                               <span className="text-[10px] text-gray-400 italic">-</span>
//                             )}
//                           </td>
//                           <td className="px-3 py-1 text-center whitespace-nowrap">
//                             <div className="flex justify-center">
//                               <StatusToggle
//                                 isActive={referral.status === "active"}
//                                 onToggle={(next) => handleStatusChange(referral, next ? "active" : "inactive")}
//                                 size="md"
//                               />
//                             </div>
//                           </td>
//                           <td className="px-3 py-1 text-center whitespace-nowrap">
//                             <div className="font-semibold text-slate-700 text-[11px]">{formatDate(referral.onboardDate || referral.referralDate || referral.createdAt)}</div>
//                           </td>
//                           <td className="px-3 py-1 text-right whitespace-nowrap">
//                             <div className="flex items-center justify-end gap-1">
//                               <button onClick={() => { setSelectedReferral(referral); setShowDetailModal(true); }} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-full" title="View Details"><FiEye className="w-4 h-4" /></button>
//                               <button onClick={() => handleEdit(referral)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-full" title="Edit"><FiEdit2 className="w-4 h-4" /></button>
//                               <button onClick={() => handleDelete(referral._id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-full" title="Delete"><FiTrash2 className="w-4 h-4" /></button>
//                             </div>
//                           </td>
//                         </tr>
//                       );
//                     })}
//                   </tbody>
//                 </table>
//               </div>

//               {/* MOBILE CARD VIEW */}
//               <div className="lg:hidden p-3 space-y-3 bg-gray-50/50">
//                 {currentReferrals.map((referral) => {
//                   const name = isDoctorTab ? (referral.doctorName || "N/A") : (referral.customerName || "N/A");

//                   return (
//                     <div key={referral._id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
//                       <div className="flex items-center justify-between gap-2 p-3 border-b border-gray-100 bg-gradient-to-r from-blue-50/60 to-indigo-50/60">
//                         <div className="flex items-center gap-2.5 min-w-0 flex-1">
//                           <div className={`w-9 h-9 rounded-full ${avatarBg} text-white font-bold flex items-center justify-center text-xs flex-shrink-0`}>{name.charAt(0).toUpperCase()}</div>
//                           <div className="min-w-0 flex-1">
//                             <div className="font-bold text-slate-800 text-sm truncate">{name}</div>
//                             <div className="text-[11px] text-gray-500 flex items-center gap-1"><FaPhoneAlt className="text-[9px]" />{isDoctorTab ? (referral.doctorPhone || "N/A") : (referral.customerPhone || "N/A")}</div>
//                           </div>
//                         </div>
//                         <StatusToggle
//                           isActive={referral.status === "active"}
//                           onToggle={(next) => handleStatusChange(referral, next ? "active" : "inactive")}
//                           size="sm"
//                         />
//                       </div>
//                       <div className="p-3 space-y-2.5">
//                         <div className="grid grid-cols-2 gap-2 text-[11px]">
//                           <div>
//                             <div className="text-[9px] font-bold uppercase text-gray-400">Organisation</div>
//                             <div className="font-semibold text-slate-700 truncate">{isDoctorTab ? (referral.doctorOrganization || "N/A") : (referral.customerOrganization || "N/A")}</div>
//                           </div>
//                           {isDoctorTab ? (
//                             <div>
//                               <div className="text-[9px] font-bold uppercase text-gray-400">Specialization</div>
//                               <div className="font-semibold text-slate-700 truncate">{referral.doctorSpecialization || "General"}</div>
//                             </div>
//                           ) : (
//                             <div>
//                               <div className="text-[9px] font-bold uppercase text-gray-400">Address</div>
//                               <div className="font-semibold text-slate-700 truncate">{referral.customerAddress || "N/A"}</div>
//                             </div>
//                           )}
//                         </div>
//                         {isDoctorTab && referral.doctorAddress && (
//                           <div className="text-[11px]">
//                             <div className="text-[9px] font-bold uppercase text-gray-400">Address</div>
//                             <div className="font-semibold text-slate-700 truncate">{referral.doctorAddress}</div>
//                           </div>
//                         )}

//                         <div className="grid grid-cols-4 gap-1.5 pt-2 border-t border-gray-100">
//                           <div className="text-center p-1.5 rounded-lg bg-blue-50 border border-blue-200">
//                             <div className="text-[8px] font-bold text-blue-600 uppercase">Service</div>
//                             <div className="text-[10px] font-extrabold text-blue-800">{formatCommission(referral.serviceCommission || referral.clinicCommission, referral.serviceCommissionType || referral.clinicCommissionType)}</div>
//                           </div>
//                           <div className="text-center p-1.5 rounded-lg bg-green-50 border border-green-200">
//                             <div className="text-[8px] font-bold text-green-600 uppercase">Pharm</div>
//                             <div className="text-[10px] font-extrabold text-green-800">{formatCommission(referral.pharmacyCommission, referral.pharmacyCommissionType)}</div>
//                           </div>
//                           <div className="text-center p-1.5 rounded-lg bg-purple-50 border border-purple-200">
//                             <div className="text-[8px] font-bold text-purple-600 uppercase">Lab</div>
//                             <div className="text-[10px] font-extrabold text-purple-800">{formatCommission(referral.labCommission, referral.labCommissionType)}</div>
//                           </div>
//                           <div className="text-center p-1.5 rounded-lg bg-amber-50 border border-amber-200">
//                             <div className="text-[8px] font-bold text-amber-600 uppercase">Fees</div>
//                             <div className="text-[10px] font-extrabold text-amber-800">{formatCommission(referral.feesCommission, referral.feesCommissionType)}</div>
//                           </div>
//                         </div>
//                         {(Number(referral.discountFees) > 0 || Number(referral.discountLab) > 0 || Number(referral.discountPharmacy) > 0) && (
//                           <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-100">
//                             {Number(referral.discountFees) > 0 ? (
//                               <div className="text-center p-1.5 rounded-lg bg-amber-50 border border-amber-200"><div className="text-[8px] font-bold text-amber-600 uppercase">Disc. Fees</div><div className="text-xs font-extrabold text-amber-800 whitespace-nowrap">{formatDiscount(referral.discountFees, referral.discountFeesType)}</div></div>
//                             ) : <div className="text-center p-1.5 rounded-lg bg-gray-50 border border-gray-200"><div className="text-[8px] font-bold text-gray-400 uppercase">Disc. Fees</div><div className="text-xs font-extrabold text-gray-400">-</div></div>}

//                             {Number(referral.discountLab) > 0 ? (
//                               <div className="text-center p-1.5 rounded-lg bg-purple-50 border border-purple-200"><div className="text-[8px] font-bold text-purple-600 uppercase">Disc. Lab</div><div className="text-xs font-extrabold text-purple-800 whitespace-nowrap">{formatDiscount(referral.discountLab, referral.discountLabType)}</div></div>
//                             ) : <div className="text-center p-1.5 rounded-lg bg-gray-50 border border-gray-200"><div className="text-[8px] font-bold text-gray-400 uppercase">Disc. Lab</div><div className="text-xs font-extrabold text-gray-400">-</div></div>}

//                             {Number(referral.discountPharmacy) > 0 ? (
//                               <div className="text-center p-1.5 rounded-lg bg-green-50 border border-green-200"><div className="text-[8px] font-bold text-green-600 uppercase">Disc. Pharm</div><div className="text-xs font-extrabold text-green-800 whitespace-nowrap">{formatDiscount(referral.discountPharmacy, referral.discountPharmacyType)}</div></div>
//                             ) : <div className="text-center p-1.5 rounded-lg bg-gray-50 border border-gray-200"><div className="text-[8px] font-bold text-gray-400 uppercase">Disc. Pharm</div><div className="text-xs font-extrabold text-gray-400">-</div></div>}
//                           </div>
//                         )}
//                         {referral.paymentQrImage && (
//                           <div className="flex items-center justify-between pt-2 border-t border-gray-100">
//                             <span className="text-[9px] font-bold uppercase text-gray-400 flex items-center gap-1"><FaQrcode className="text-[10px]" /> Payment QR</span>
//                             <button
//                               type="button"
//                               onClick={() => setQrPreview({ src: referral.paymentQrImage, title: `${name} - Payment QR` })}
//                               className="rounded-lg border border-gray-200 overflow-hidden bg-white"
//                             >
//                               <img src={qrSrc(referral.paymentQrImage)} alt="Payment QR" className="w-12 h-12 object-cover" />
//                             </button>
//                           </div>
//                         )}
//                         <div className="flex items-center justify-end text-[11px] pt-2 border-t border-gray-100">
//                           <div className="text-slate-600 font-medium">{formatDate(referral.onboardDate || referral.referralDate || referral.createdAt)}</div>
//                         </div>
//                         <div className="flex items-center justify-center gap-1.5 pt-2 border-t border-gray-100 flex-wrap">
//                           <button onClick={() => { setSelectedReferral(referral); setShowDetailModal(true); }} className="flex items-center gap-1 px-2.5 py-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-full text-[10px] font-bold"><FiEye className="w-3.5 h-3.5" /> View</button>
//                           <button onClick={() => handleEdit(referral)} className="flex items-center gap-1 px-2.5 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-full text-[10px] font-bold"><FiEdit2 className="w-3.5 h-3.5" /> Edit</button>
//                           <button onClick={() => handleDelete(referral._id)} className="flex items-center gap-1 px-2.5 py-1.5 bg-red-50 text-red-500 hover:bg-red-100 rounded-full text-[10px] font-bold"><FiTrash2 className="w-3.5 h-3.5" /> Delete</button>
//                         </div>
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>

//               {/* PAGINATION */}
//               <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 border-t border-gray-200/50 bg-gray-50/30">
//                 <div className="flex flex-wrap items-center gap-3">
//                   <div className="flex items-center gap-2 text-xs text-gray-500">
//                     <span>Show</span>
//                     <select value={itemsPerPage} onChange={handleItemsPerPageChange} className="p-1 border border-gray-300 rounded-md bg-white text-gray-700">
//                       <option value={5}>5</option><option value={10}>10</option><option value={20}>20</option><option value={50}>50</option>
//                     </select>
//                     <span>entries</span>
//                   </div>
//                   <div className="text-xs text-gray-500 font-medium">Showing <strong className="text-gray-800">{totalRecords === 0 ? 0 : indexOfFirstItem + 1} - {Math.min(indexOfLastItem, totalRecords)}</strong> of <strong className="text-gray-800">{totalRecords}</strong></div>
//                 </div>
//                 <div className="flex items-center gap-1.5">
//                   <button onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1} className={`px-2.5 py-1 text-xs font-semibold border rounded-full ${currentPage === 1 ? "text-gray-400 bg-gray-100 cursor-not-allowed" : "text-gray-700 bg-white hover:bg-gray-50"}`}>Prev</button>
//                   {getPageNumbers().map((page, index) => (
//                     <button key={index} onClick={() => (typeof page === "number" ? setCurrentPage(page) : null)} disabled={page === "..."} className={`px-3 py-1 text-xs font-semibold border rounded-full min-w-[32px] ${page === "..." ? "text-gray-400 border-transparent" : currentPage === page ? "text-white bg-blue-600 border-blue-600" : "text-gray-700 bg-white hover:bg-gray-50 border-gray-300"}`}>{page}</button>
//                   ))}
//                   <button onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages || totalPages === 0} className={`px-2.5 py-1 text-xs font-semibold border rounded-full ${currentPage === totalPages || totalPages === 0 ? "text-gray-400 bg-gray-100 cursor-not-allowed" : "text-gray-700 bg-white hover:bg-gray-50"}`}>Next</button>
//                 </div>
//               </div>
//             </>
//           )}
//         </div>

//         {/* ==================== ADD/EDIT FORM MODAL ==================== */}
//         {showForm && (
//           <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
//             <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-gray-200 relative max-h-[92vh] overflow-hidden flex flex-col">
//               <div className="flex items-center justify-between px-7 py-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
//                 <div className="flex items-center gap-4">
//                   <div className={`w-12 h-12 rounded-xl ${isDoctorTab ? "bg-purple-600" : "bg-indigo-600"} text-white flex items-center justify-center font-bold shadow-md`}>
//                     {isDoctorTab ? <FaUserMd className="w-6 h-6" /> : <FaUserPlus className="w-6 h-6" />}
//                   </div>
//                   <div>
//                     <h3 className="font-bold text-gray-900 text-lg">{editingType === (isDoctorTab ? "doctor" : "customer") ? `Edit ${referrerLabel} Referral` : `Add ${referrerLabel} Referral`}</h3>
//                     <p className="text-sm text-gray-500">Fill in the {referrerLabel.toLowerCase()} referral details below</p>
//                   </div>
//                 </div>
//                 <button onClick={cancelForm} className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-100"><FaTimes className="w-5 h-5" /></button>
//               </div>

//               <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-7 py-6">
//                 <div className="space-y-6">

//                   {/* In-house doctor option (sirf naya doctor add karte waqt) */}
//                   {isDoctorTab && !editingId && (
//                     <div className="border rounded-xl p-4 bg-purple-50/40 border-purple-200">
//                       <div className="flex items-center justify-between flex-wrap gap-3">
//                         <label className="text-xs font-bold text-purple-700 uppercase tracking-wider flex items-center gap-2">
//                           <FaHospital className="w-4 h-4" /> Do you want to add an in-house doctor?
//                         </label>
//                         <div className="flex items-center gap-2">
//                           <button type="button" onClick={() => handleInHouseToggle(true)} className={`px-4 py-1.5 rounded-full text-xs font-bold border ${inHouseMode ? "bg-purple-600 text-white border-purple-600" : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"}`}>Yes</button>
//                           <button type="button" onClick={() => handleInHouseToggle(false)} className={`px-4 py-1.5 rounded-full text-xs font-bold border ${!inHouseMode ? "bg-gray-700 text-white border-gray-700" : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"}`}>No</button>
//                         </div>
//                       </div>
//                       {inHouseMode && (
//                         <div className="mt-3">
//                           <select value={inHouseId} onChange={(e) => handleInHouseSelect(e.target.value)} disabled={inHouseLoading} className="w-full bg-white border border-purple-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 font-medium">
//                             <option value="">{inHouseLoading ? "Loading doctors..." : "-- Select In-House Doctor --"}</option>
//                             {inHouseDoctors.map((d) => (
//                               <option key={d._id || d.id} value={d._id || d.id}>{d.name || d.doctorName || "Doctor"}{d.specialization ? ` (${d.specialization})` : ""}</option>
//                             ))}
//                           </select>
//                           <p className="text-[11px] text-purple-700 mt-1.5">Name, specialization, phone etc. auto-fill honge. Commission aur discount manually enter karein.</p>
//                         </div>
//                       )}
//                     </div>
//                   )}

//                   {/* Basic Info */}
//                   <div>
//                     <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100">
//                       Basic Information
//                     </h4>
//                     {isDoctorTab ? (
//                       <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//                         <div>
//                           <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Doctor Name <span className="text-purple-600">*</span></label>
//                           <div className="relative">
//                             <FaUserMd className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
//                             <input type="text" name="doctorName" value={formData.doctorName || ""} onChange={handleInputChange} placeholder="Dr. Jane Smith" className="w-full bg-white border border-gray-300 rounded-full pl-11 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 font-medium" required />
//                           </div>
//                         </div>
//                         <div>
//                           <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Organisation Name <span className="text-purple-600">*</span></label>
//                           <div className="relative">
//                             <FaBuilding className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
//                             <input type="text" name="doctorOrganization" value={formData.doctorOrganization || ""} onChange={handleInputChange} placeholder="City Hospital" className="w-full bg-white border border-gray-300 rounded-full pl-11 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 font-medium" required />
//                           </div>
//                         </div>
//                         <div>
//                           <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Phone Number</label>
//                           <div className="relative">
//                             <FaPhoneAlt className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
//                             <input type="tel" name="doctorPhone" value={formData.doctorPhone || ""} onChange={handleInputChange} placeholder="+91 9876543210" className="w-full bg-white border border-gray-300 rounded-full pl-11 pr-3 py-2.5 text-sm focus:outline-none font-medium" />
//                           </div>
//                         </div>
//                         <div>
//                           <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Specialization</label>
//                           <div className="relative">
//                             <FaAward className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
//                             <input type="text" name="doctorSpecialization" value={formData.doctorSpecialization || ""} onChange={handleInputChange} placeholder="Cardiologist" className="w-full bg-white border border-gray-300 rounded-full pl-11 pr-3 py-2.5 text-sm focus:outline-none font-medium" />
//                           </div>
//                         </div>
//                         <div className="md:col-span-2">
//                           <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Address</label>
//                           <div className="relative">
//                             <FaMapMarkerAlt className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
//                             <input type="text" name="doctorAddress" value={formData.doctorAddress || ""} onChange={handleInputChange} placeholder="Clinic/Hospital full address" className="w-full bg-white border border-gray-300 rounded-full pl-11 pr-3 py-2.5 text-sm focus:outline-none font-medium" />
//                           </div>
//                         </div>
//                       </div>
//                     ) : (
//                       <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//                         <div>
//                           <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Customer Name <span className="text-indigo-600">*</span></label>
//                           <div className="relative">
//                             <FaUser className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
//                             <input type="text" name="customerName" value={formData.customerName || ""} onChange={handleInputChange} placeholder="John Doe" className="w-full bg-white border border-gray-300 rounded-full pl-11 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-medium" required />
//                           </div>
//                         </div>
//                         <div>
//                           <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Organisation Name</label>
//                           <div className="relative">
//                             <FaBuilding className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
//                             <input type="text" name="customerOrganization" value={formData.customerOrganization || ""} onChange={handleInputChange} placeholder="Organisation" className="w-full bg-white border border-gray-300 rounded-full pl-11 pr-3 py-2.5 text-sm focus:outline-none font-medium" />
//                           </div>
//                         </div>
//                         <div>
//                           <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Phone Number <span className="text-indigo-600">*</span></label>
//                           <div className="relative">
//                             <FaPhoneAlt className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
//                             <input type="tel" name="customerPhone" value={formData.customerPhone || ""} onChange={handleInputChange} placeholder="+91 9876543210" className="w-full bg-white border border-gray-300 rounded-full pl-11 pr-3 py-2.5 text-sm focus:outline-none font-medium" required />
//                           </div>
//                         </div>
//                         <div>
//                           <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Address</label>
//                           <div className="relative">
//                             <FaMapMarkerAlt className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
//                             <input type="text" name="customerAddress" value={formData.customerAddress || ""} onChange={handleInputChange} placeholder="Customer's address" className="w-full bg-white border border-gray-300 rounded-full pl-11 pr-3 py-2.5 text-sm focus:outline-none font-medium" />
//                           </div>
//                         </div>
//                       </div>
//                     )}
//                   </div>

//                   {/* Special Offers (Discount) */}
//                   <div className="border rounded-xl p-5 bg-amber-50/20 border-amber-200">
//                     <div className="flex items-center justify-between mb-4">
//                       <label className="text-xs font-bold text-amber-700 uppercase tracking-wider flex items-center gap-2">
//                         <FiGift className="text-amber-600 w-4 h-4" /> Special Offers (Discount)
//                       </label>
//                     </div>
//                     <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
//                       {DISCOUNT_FIELDS.map((field) => {
//                         const Icon = field.icon;
//                         const borderColor = {
//                           amber: "border-amber-300 focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/20",
//                           purple: "border-purple-300 focus-within:border-purple-500 focus-within:ring-2 focus-within:ring-purple-500/20",
//                           green: "border-green-300 focus-within:border-green-500 focus-within:ring-2 focus-within:ring-green-500/20"
//                         }[field.color];
//                         const selectColor = {
//                           amber: "bg-amber-50 text-amber-800 border-amber-300",
//                           purple: "bg-purple-50 text-purple-800 border-purple-300",
//                           green: "bg-green-50 text-green-800 border-green-300"
//                         }[field.color];
//                         const labelColor = {
//                           amber: "text-amber-700",
//                           purple: "text-purple-700",
//                           green: "text-green-700"
//                         }[field.color];

//                         return (
//                           <div key={field.key}>
//                             <label className={`block text-[10px] font-bold mb-1.5 flex items-center gap-1 ${labelColor} uppercase tracking-wider`}>
//                               <Icon className="text-[11px]" />
//                               {field.label}
//                             </label>
//                             <div className={`flex items-stretch w-full bg-white border rounded-lg overflow-hidden ${borderColor}`}>
//                               <input
//                                 type="number"
//                                 name={field.key}
//                                 value={formData[field.key] || ""}
//                                 onChange={handleInputChange}
//                                 placeholder="0"
//                                 min="0"
//                                 className="flex-1 min-w-0 px-2.5 py-2.5 text-sm font-semibold bg-transparent focus:outline-none"
//                                 style={{ border: "none" }}
//                               />
//                               <div className={`w-[48px] shrink-0 flex items-center justify-center border-l ${selectColor}`}>
//                                 <select
//                                   name={field.typeKey}
//                                   value={formData[field.typeKey] || "%"}
//                                   onChange={handleInputChange}
//                                   className="w-full h-full bg-transparent border-0 text-xs font-bold text-center cursor-pointer focus:outline-none"
//                                   style={{ appearance: "none", WebkitAppearance: "none", MozAppearance: "none", textAlignLast: "center", padding: 0 }}
//                                 >
//                                   {DISCOUNT_UNIT_OPTIONS.map((opt) => (
//                                     <option key={opt.value} value={opt.value}>{opt.label}</option>
//                                   ))}
//                                 </select>
//                               </div>
//                             </div>
//                           </div>
//                         );
//                       })}
//                     </div>

//                     {(Number(formData.discountFees) > 0 || Number(formData.discountLab) > 0 || Number(formData.discountPharmacy) > 0) && (
//                       <div className="mt-3 p-3 bg-white rounded-lg border border-amber-200 flex items-center justify-between flex-wrap gap-2">
//                         <span className="text-sm font-semibold text-amber-800 flex items-center gap-1.5"><FiGift className="w-4 h-4" />Discount Applied</span>
//                         <span className="text-base font-extrabold text-amber-900 flex flex-wrap gap-2">
//                           {Number(formData.discountFees) > 0 ? <span>Fees: {formatDiscount(formData.discountFees, formData.discountFeesType)}</span> : ""}
//                           {Number(formData.discountLab) > 0 ? <span>Lab: {formatDiscount(formData.discountLab, formData.discountLabType)}</span> : ""}
//                           {Number(formData.discountPharmacy) > 0 ? <span>Pharmacy: {formatDiscount(formData.discountPharmacy, formData.discountPharmacyType)}</span> : ""}
//                         </span>
//                       </div>
//                     )}
//                   </div>

//                   {/* Consultant Fee */}
//                   <div>
//                     <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100">
//                       Consultant Fee
//                     </h4>
//                     <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
//                       {COMMISSION_FIELDS.map((field) => {
//                         const Icon = field.icon;
//                         const borderColor = {
//                           blue: "border-blue-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20",
//                           green: "border-green-300 focus-within:border-green-500 focus-within:ring-2 focus-within:ring-green-500/20",
//                           purple: "border-purple-300 focus-within:border-purple-500 focus-within:ring-2 focus-within:ring-purple-500/20",
//                           amber: "border-amber-300 focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/20"
//                         }[field.color];
//                         const selectColor = {
//                           blue: "bg-blue-50 text-blue-800 border-blue-300",
//                           green: "bg-green-50 text-green-800 border-green-300",
//                           purple: "bg-purple-50 text-purple-800 border-purple-300",
//                           amber: "bg-amber-50 text-amber-800 border-amber-300"
//                         }[field.color];
//                         const labelColor = {
//                           blue: "text-blue-700",
//                           green: "text-green-700",
//                           purple: "text-purple-700",
//                           amber: "text-amber-700"
//                         }[field.color];

//                         return (
//                           <div key={field.key}>
//                             <label className={`block text-[10px] font-bold mb-1.5 flex items-center gap-1 ${labelColor} uppercase tracking-wider`}>
//                               <Icon className="text-[11px]" />
//                               {field.label}
//                             </label>
//                             <div className={`flex items-stretch w-full bg-white border rounded-lg overflow-hidden ${borderColor}`}>
//                               <input
//                                 type="number"
//                                 name={field.key}
//                                 value={formData[field.key] || ""}
//                                 onChange={handleInputChange}
//                                 placeholder="0"
//                                 min="0"
//                                 className="flex-1 min-w-0 px-2.5 py-2.5 text-sm font-semibold bg-transparent focus:outline-none"
//                                 style={{ border: "none" }}
//                               />
//                               <div className={`w-[48px] shrink-0 flex items-center justify-center border-l ${selectColor}`}>
//                                 <select
//                                   name={field.typeKey}
//                                   value={formData[field.typeKey] || "%"}
//                                   onChange={handleInputChange}
//                                   className="w-full h-full bg-transparent border-0 text-xs font-bold text-center cursor-pointer focus:outline-none"
//                                   style={{ appearance: "none", WebkitAppearance: "none", MozAppearance: "none", textAlignLast: "center", padding: 0 }}
//                                 >
//                                   {COMMISSION_TYPE_OPTIONS.map((opt) => (
//                                     <option key={opt.value} value={opt.value}>{opt.label}</option>
//                                   ))}
//                                 </select>
//                               </div>
//                             </div>
//                           </div>
//                         );
//                       })}
//                     </div>
//                   </div>

//                   {/* Additional Details */}
//                   <div>
//                     <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100">
//                       Additional Details
//                     </h4>
//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//                       <div>
//                         <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Onboard Date</label>
//                         <div className="relative">
//                           <FaCalendarAlt className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
//                           <input type="date" name="onboardDate" value={formData.onboardDate || ""} onChange={handleInputChange} className="w-full bg-white border border-gray-300 rounded-full pl-11 pr-3 py-2.5 text-sm focus:outline-none font-medium" />
//                         </div>
//                       </div>
//                       <div>
//                         <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Status</label>
//                         <div className="flex items-center gap-3 h-[42px]">
//                           <StatusToggle
//                             isActive={formData.status === "active"}
//                             onToggle={(next) => setFormData((prev) => ({ ...prev, status: next ? "active" : "inactive" }))}
//                             size="md"
//                           />
//                           <span className={`text-sm font-semibold ${formData.status === "active" ? "text-blue-600" : "text-gray-500"}`}>
//                             {formData.status === "active" ? "Active" : "Inactive"}
//                           </span>
//                         </div>
//                       </div>
//                     </div>
//                   </div>

//                   {/* Payment QR / Card image */}
//                   <div>
//                     <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100">
//                       Payment QR / Card Image
//                     </h4>
//                     <div className="flex flex-col sm:flex-row items-start gap-4">
//                       {formData.paymentQrImage ? (
//                         <button
//                           type="button"
//                           onClick={() => setQrPreview({ src: formData.paymentQrImage, title: "Payment QR / Card" })}
//                           className="w-28 h-28 rounded-xl border border-gray-200 overflow-hidden bg-white shadow-sm flex-shrink-0"
//                           title="Click to enlarge"
//                         >
//                           <img src={qrSrc(formData.paymentQrImage)} alt="Payment QR" className="w-full h-full object-cover" />
//                         </button>
//                       ) : (
//                         <div className="w-28 h-28 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 flex flex-col items-center justify-center text-gray-400 flex-shrink-0">
//                           <FaQrcode className="w-7 h-7 mb-1" />
//                           <span className="text-[10px] font-semibold">No image</span>
//                         </div>
//                       )}
//                       <div className="flex-1 min-w-0">
//                         <p className="text-xs text-gray-500 mb-2">
//                           Upload the {referrerLabel.toLowerCase()}'s payment QR code or card image (JPG, PNG or WEBP, up to 8 MB).
//                           <span className="ml-1 text-indigo-600 font-medium">A crop popup will open so you can adjust the image.</span>
//                         </p>
//                         <div className="flex flex-wrap items-center gap-2">
//                           <label className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-white cursor-pointer shadow-sm ${addButtonBg} ${qrUploading ? "opacity-60 pointer-events-none" : ""}`}>
//                             {qrUploading ? <FiRefreshCw className="w-3.5 h-3.5 animate-spin" /> : <FaUpload className="w-3.5 h-3.5" />}
//                             {qrUploading ? "Processing..." : formData.paymentQrImage ? "Replace Image" : "Upload & Crop"}
//                             <input type="file" accept="image/*" onChange={handleQrUpload} className="hidden" />
//                           </label>
//                           {formData.paymentQrImage && (
//                             <button
//                               type="button"
//                               onClick={() => { setQrFile(null); setFormData((prev) => ({ ...prev, paymentQrImage: "" })); }}
//                               className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-red-600 bg-red-50 border border-red-200 hover:bg-red-100"
//                             >
//                               <FiTrash2 className="w-3.5 h-3.5" /> Remove
//                             </button>
//                           )}
//                         </div>
//                       </div>
//                     </div>
//                   </div>

//                 </div>
//               </form>

//               <div className="flex items-center justify-end gap-3 px-7 py-4 border-t border-gray-100 bg-gray-50">
//                 <button type="button" onClick={cancelForm} className="px-5 py-2.5 rounded-full text-sm font-bold bg-white hover:bg-gray-100 text-gray-700 border border-gray-300">Cancel</button>
//                 <button type="submit" onClick={handleSubmit} disabled={submitting} className={`px-6 py-2.5 rounded-full text-sm font-bold ${addButtonBg} text-white shadow-sm flex items-center gap-2 disabled:opacity-50`}>
//                   {submitting ? <FiRefreshCw className="w-4 h-4 animate-spin" /> : editingType === (isDoctorTab ? "doctor" : "customer") ? <FiCheckCircle className="w-4 h-4" /> : (isDoctorTab ? <FaUserMd className="w-4 h-4" /> : <FaUserPlus className="w-4 h-4" />)}
//                   {editingType === (isDoctorTab ? "doctor" : "customer") ? `Update ${referrerLabel}` : `Add ${referrerLabel}`}
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* DETAIL MODAL */}
//         {showDetailModal && selectedReferral && (
//           <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
//             <div className="bg-white rounded-2xl max-w-lg w-full p-6 md:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
//               <div className="flex items-center justify-between pb-4 border-b border-gray-100">
//                 <div className="flex items-center gap-3">
//                   <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold"><FaShareAlt className="w-5 h-5" /></div>
//                   <div>
//                     <h3 className="font-bold text-gray-900 text-base">{referrerLabel} Referral Details</h3>
//                     <p className="text-xs text-gray-500">ID: {selectedReferral._id}</p>
//                   </div>
//                 </div>
//                 <button onClick={() => { setShowDetailModal(false); setSelectedReferral(null); }} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100"><FaTimes className="w-4 h-4" /></button>
//               </div>
//               <div className="my-5 bg-gray-50 p-5 rounded-xl border border-gray-200 space-y-4">
//                 <div className="flex items-center gap-3.5 pb-3 border-b border-gray-200">
//                   <div className={`w-12 h-12 rounded-full ${avatarBg} text-white font-bold text-lg flex items-center justify-center flex-shrink-0`}>
//                     {(isDoctorTab ? selectedReferral.doctorName : selectedReferral.customerName)?.charAt(0).toUpperCase() || (isDoctorTab ? "D" : "C")}
//                   </div>
//                   <div className="min-w-0 flex-1">
//                     <div className="text-base font-bold text-gray-900 truncate">{isDoctorTab ? selectedReferral.doctorName : selectedReferral.customerName}</div>
//                     <div className="text-xs text-gray-500 mt-0.5">
//                       {isDoctorTab ? `${selectedReferral.doctorOrganization || "N/A"} • ${selectedReferral.doctorPhone || "N/A"}` : `${selectedReferral.customerPhone || "N/A"}`}
//                     </div>
//                   </div>
//                 </div>

//                 {(selectedReferral.doctorAddress || selectedReferral.customerAddress) && (
//                   <div>
//                     <div className="text-[10px] font-bold uppercase text-gray-400">Address</div>
//                     <div className="text-xs font-medium text-gray-700 mt-0.5">{isDoctorTab ? selectedReferral.doctorAddress : selectedReferral.customerAddress}</div>
//                   </div>
//                 )}

//                 {isDoctorTab && selectedReferral.doctorSpecialization && (
//                   <div>
//                     <div className="text-[10px] font-bold uppercase text-gray-400">Specialization</div>
//                     <div className="text-xs font-medium text-gray-700 mt-0.5">{selectedReferral.doctorSpecialization}</div>
//                   </div>
//                 )}

//                 <div className="pt-2 border-t border-gray-200">
//                   <div className="text-[10px] font-bold uppercase text-gray-400">Consultant Fee</div>
//                   <div className="grid grid-cols-4 gap-2 mt-1">
//                     <div className="bg-blue-50 p-2 rounded-lg text-center border border-blue-100">
//                       <div className="text-[9px] text-blue-600 font-bold">Service</div>
//                       <div className="text-xs font-extrabold text-blue-900">{formatCommission(selectedReferral.serviceCommission || selectedReferral.clinicCommission, selectedReferral.serviceCommissionType || selectedReferral.clinicCommissionType)}</div>
//                     </div>
//                     <div className="bg-green-50 p-2 rounded-lg text-center border border-green-100">
//                       <div className="text-[9px] text-green-600 font-bold">Pharmacy</div>
//                       <div className="text-xs font-extrabold text-green-900">{formatCommission(selectedReferral.pharmacyCommission, selectedReferral.pharmacyCommissionType)}</div>
//                     </div>
//                     <div className="bg-purple-50 p-2 rounded-lg text-center border border-purple-100">
//                       <div className="text-[9px] text-purple-600 font-bold">Lab</div>
//                       <div className="text-xs font-extrabold text-purple-900">{formatCommission(selectedReferral.labCommission, selectedReferral.labCommissionType)}</div>
//                     </div>
//                     <div className="bg-amber-50 p-2 rounded-lg text-center border border-amber-100">
//                       <div className="text-[9px] text-amber-600 font-bold">Fees</div>
//                       <div className="text-xs font-extrabold text-amber-900">{formatCommission(selectedReferral.feesCommission, selectedReferral.feesCommissionType)}</div>
//                     </div>
//                   </div>
//                 </div>

//                 {(Number(selectedReferral.discountFees) > 0 || Number(selectedReferral.discountLab) > 0 || Number(selectedReferral.discountPharmacy) > 0) && (
//                   <div className="pt-2 border-t border-gray-200">
//                     <div className="text-[10px] font-bold uppercase text-gray-400">Special Offers (Discount)</div>
//                     <div className="grid grid-cols-3 gap-2 mt-1">
//                       {Number(selectedReferral.discountFees) > 0 && <div className="bg-amber-50 p-2 rounded-lg text-center border border-amber-100"><div className="text-[9px] text-amber-700 font-bold">Fees</div><div className="text-sm font-extrabold text-amber-900">{formatDiscount(selectedReferral.discountFees, selectedReferral.discountFeesType)}</div></div>}
//                       {Number(selectedReferral.discountLab) > 0 && <div className="bg-purple-50 p-2 rounded-lg text-center border border-purple-100"><div className="text-[9px] text-purple-700 font-bold">Lab</div><div className="text-sm font-extrabold text-purple-900">{formatDiscount(selectedReferral.discountLab, selectedReferral.discountLabType)}</div></div>}
//                       {Number(selectedReferral.discountPharmacy) > 0 && <div className="bg-green-50 p-2 rounded-lg text-center border border-green-100"><div className="text-[9px] text-green-700 font-bold">Pharmacy</div><div className="text-sm font-extrabold text-green-900">{formatDiscount(selectedReferral.discountPharmacy, selectedReferral.discountPharmacyType)}</div></div>}
//                     </div>
//                   </div>
//                 )}

//                 <div className="pt-2 border-t border-gray-200">
//                   <div className="text-[10px] font-bold uppercase text-gray-400">OP Metrics</div>
//                   <div className="grid grid-cols-2 gap-2 mt-1">
//                     <div className="bg-indigo-50 p-2 rounded-lg text-center border border-indigo-100"><div className="text-[9px] text-indigo-600 font-bold">OP Count</div><div className="text-sm font-extrabold text-indigo-900">{getReferralMetrics(selectedReferral).opCount}</div></div>
//                     <div className="bg-emerald-50 p-2 rounded-lg text-center border border-emerald-100"><div className="text-[9px] text-emerald-600 font-bold">Revenue</div><div className="text-sm font-extrabold text-emerald-900">₹{getReferralMetrics(selectedReferral).revenue.toLocaleString()}</div></div>
//                   </div>
//                 </div>

//                 {selectedReferral.paymentQrImage && (
//                   <div className="pt-2 border-t border-gray-200">
//                     <div className="text-[10px] font-bold uppercase text-gray-400 flex items-center gap-1"><FaQrcode className="text-[10px]" /> Payment QR / Card</div>
//                     <button
//                       type="button"
//                       onClick={() => setQrPreview({ src: selectedReferral.paymentQrImage, title: `${isDoctorTab ? selectedReferral.doctorName : selectedReferral.customerName} - Payment QR` })}
//                       className="mt-2 block w-full rounded-xl border border-gray-200 bg-white overflow-hidden hover:shadow-md transition-shadow"
//                       title="Click to enlarge"
//                     >
//                       <img src={qrSrc(selectedReferral.paymentQrImage)} alt="Payment QR" className="w-full max-h-64 object-contain" />
//                     </button>
//                   </div>
//                 )}

//                 <div className="pt-2 border-t border-gray-200">
//                   <div className="text-[10px] font-bold uppercase text-gray-400">Onboard Date</div>
//                   <div className="text-xs font-medium text-gray-700 mt-0.5">{formatDate(selectedReferral.onboardDate || selectedReferral.referralDate || selectedReferral.createdAt)}</div>
//                 </div>

//                 {selectedReferral.referralNotes && (
//                   <div className="pt-2 border-t border-gray-200">
//                     <div className="text-[10px] font-bold uppercase text-gray-400">Notes</div>
//                     <div className="text-xs font-medium text-gray-700 mt-0.5 p-2 bg-white rounded-lg border border-gray-200">{selectedReferral.referralNotes}</div>
//                   </div>
//                 )}
//               </div>
//               <div className="flex items-center justify-end gap-2.5 mt-4">
//                 <button onClick={() => window.print()} className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center gap-1.5"><FaPrint className="w-3.5 h-3.5" /> Print</button>
//                 <button onClick={() => { const ref = selectedReferral; setShowDetailModal(false); handleEdit(ref); }} className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 flex items-center gap-1.5"><FiEdit2 className="w-3.5 h-3.5" /> Edit</button>
//                 <button onClick={() => { setShowDetailModal(false); setSelectedReferral(null); }} className="px-4 py-2 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white">Close</button>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* PAYMENT QR PREVIEW */}
//         {qrPreview && (
//           <div
//             className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-[100000] flex items-center justify-center p-4"
//             onClick={() => setQrPreview(null)}
//           >
//             <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-4" onClick={(e) => e.stopPropagation()}>
//               <div className="flex items-center justify-between mb-3">
//                 <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2 truncate"><FaQrcode className="text-indigo-600" />{qrPreview.title}</h3>
//                 <button onClick={() => setQrPreview(null)} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100"><FaTimes className="w-4 h-4" /></button>
//               </div>
//               <img src={qrSrc(qrPreview.src)} alt="Payment QR" className="w-full max-h-[70vh] object-contain rounded-lg border border-gray-100" />
//               <div className="flex justify-end gap-2 mt-3">
//                 <a href={qrSrc(qrPreview.src)} download="payment-qr.jpg" className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center gap-1.5"><FiDownload className="w-3.5 h-3.5" /> Download</a>
//                 <button onClick={() => setQrPreview(null)} className="px-4 py-2 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white">Close</button>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* ==================== INACTIVE REFERRALS MODAL ==================== */}
//         {showInactiveModal && (
//           <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-[100000] flex items-center justify-center p-4">
//             <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col">
//               {/* Header */}
//               <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-red-50">
//                 <div className="flex items-center gap-3">
//                   <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center">
//                     <FiUserX className="w-5 h-5" />
//                   </div>
//                   <div>
//                     <h3 className="font-bold text-gray-900 text-lg">Inactive {referrerLabelPlural}</h3>
//                     <p className="text-xs text-gray-600">Click on any referral to activate it</p>
//                   </div>
//                 </div>
//                 <button 
//                   onClick={() => setShowInactiveModal(false)} 
//                   className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-100"
//                 >
//                   <FaTimes className="w-5 h-5" />
//                 </button>
//               </div>

//               {/* Content */}
//               <div className="flex-1 overflow-y-auto p-6">
//                 {inactiveLoading ? (
//                   <div className="flex items-center justify-center py-12">
//                     <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-600"></div>
//                     <span className="ml-3 text-gray-600">Loading inactive referrals...</span>
//                   </div>
//                 ) : inactiveReferrals.length === 0 ? (
//                   <div className="text-center py-12 text-gray-500">
//                     <FiUserX className="w-16 h-16 mx-auto mb-3 text-gray-300" />
//                     <p className="text-lg font-semibold">No inactive {referrerLabelPlural.toLowerCase()} found</p>
//                   </div>
//                 ) : (
//                   <div className="overflow-x-auto">
//                     <table className="w-full">
//                       <thead>
//                         <tr className="border-b border-gray-200">
//                           <th className="px-4 py-1 text-left text-xs font-bold text-gray-600 uppercase">S.No</th>
//                           <th className="px-4 py-1 text-left text-xs font-bold text-gray-600 uppercase">{referrerLabel}</th>
//                           <th className="px-4 py-1 text-left text-xs font-bold text-gray-600 uppercase">Organisation</th>
//                           <th className="px-4 py-1 text-left text-xs font-bold text-gray-600 uppercase">Phone</th>
//                           <th className="px-4 py-1 text-left text-xs font-bold text-gray-600 uppercase">{isDoctorTab ? "Specialization" : "Address"}</th>
//                           <th className="px-4 py-1 text-center text-xs font-bold text-gray-600 uppercase">Commission</th>
//                           <th className="px-4 py-1 text-center text-xs font-bold text-gray-600 uppercase">Action</th>
//                         </tr>
//                       </thead>
//                       <tbody>
//                         {inactiveReferrals.map((referral, idx) => {
//                           const name = isDoctorTab ? (referral.doctorName || "N/A") : (referral.customerName || "N/A");
                          
//                           return (
//                             <tr key={referral._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
//                               <td className="px-4 py-1 text-sm text-gray-600">{idx + 1}</td>
//                               <td className="px-4 py-1">
//                                 <div className="flex items-center gap-2">
//                                   <div className={`w-8 h-8 rounded-full ${avatarBg} text-white font-bold flex items-center justify-center text-xs`}>
//                                     {name.charAt(0).toUpperCase()}
//                                   </div>
//                                   <span className="font-semibold text-gray-800 text-sm">{name}</span>
//                                 </div>
//                               </td>
//                               <td className="px-4 py-1 text-sm text-gray-700">
//                                 {isDoctorTab ? (referral.doctorOrganization || "N/A") : (referral.customerOrganization || "N/A")}
//                               </td>
//                               <td className="px-4 py-1 text-sm text-gray-700">
//                                 {isDoctorTab ? (referral.doctorPhone || "N/A") : (referral.customerPhone || "N/A")}
//                               </td>
//                               <td className="px-4 py-1 text-sm text-gray-700">
//                                 {isDoctorTab ? (referral.doctorSpecialization || "General") : (referral.customerAddress || "N/A")}
//                               </td>
//                               <td className="px-4 py-1 text-center">
//                                 <div className="flex flex-col gap-1 text-xs">
//                                   <span className="text-blue-600 font-semibold">
//                                     Service: {formatCommission(referral.serviceCommission || referral.clinicCommission, referral.serviceCommissionType || referral.clinicCommissionType)}
//                                   </span>
//                                   <span className="text-green-600 font-semibold">
//                                     Pharmacy: {formatCommission(referral.pharmacyCommission, referral.pharmacyCommissionType)}
//                                   </span>
//                                 </div>
//                               </td>
//                               <td className="px-4 py-1 text-center">
//                                 <div className="flex justify-center">
//                                   <StatusToggle
//                                     isActive={false}
//                                     onToggle={(next) => {
//                                       if (next) handleActivateFromModal(referral);
//                                     }}
//                                     size="md"
//                                   />
//                                 </div>
//                               </td>
//                             </tr>
//                           );
//                         })}
//                       </tbody>
//                     </table>
//                   </div>
//                 )}
//               </div>

//               {/* Footer */}
//               <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end">
//                 <button
//                   onClick={() => setShowInactiveModal(false)}
//                   className="px-5 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold rounded-full text-sm"
//                 >
//                   Close
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* ==================== CROP MODAL ==================== */}
//         {showCropModal && cropImageSrc && (
//           <CropModal
//             imageSrc={cropImageSrc}
//             onCrop={handleCropConfirm}
//             onCancel={handleCropCancel}
//           />
//         )}

//       </main>
//     </div>
//   );
// }


// import React, { useState, useEffect, useMemo, useRef } from "react";
// import api from "../utils/api";
// import { useNavigate } from "react-router-dom";
// import { FiEye, FiEdit2 } from "react-icons/fi";
// import "./EmployeeDashboard.css";
// import "./EmployeeLeaves.css";

// const API_BASE_URL = "https://api.timelyhealth.in/api/referralcontacts";
// const BASE_API = "https://api.timelyhealth.in/api";

// const STATUS_OPTIONS = ["active", "inactive"];
// const DISCOUNT_UNIT_OPTIONS = [
//   { value: "%", label: "%" },
//   { value: "₹", label: "₹" }
// ];

// const COMMISSION_TYPE_OPTIONS = [
//   { value: "%", label: "%" },
//   { value: "₹", label: "₹" }
// ];

// const EMPTY_DOCTOR_FORM = {
//   referralType: "doctor",
//   doctorName: "",
//   doctorOrganization: "",
//   doctorPhone: "",
//   doctorSpecialization: "",
//   doctorAddress: "",
//   serviceCommission: "",
//   serviceCommissionType: "%",
//   pharmacyCommission: "",
//   pharmacyCommissionType: "%",
//   labCommission: "",
//   labCommissionType: "%",
//   feesCommission: "",
//   feesCommissionType: "%",
//   totalCommission: "",
//   services: [],
//   onboardDate: "",
//   referralNotes: "",
//   status: "active",
//   discountFees: "",
//   discountFeesType: "%",
//   discountLab: "",
//   discountLabType: "%",
//   discountPharmacy: "",
//   discountPharmacyType: "%",
//   paymentQrImage: ""
// };

// const EMPTY_CUSTOMER_FORM = {
//   referralType: "customer",
//   customerName: "",
//   customerOrganization: "",
//   customerPhone: "",
//   customerAddress: "",
//   serviceCommission: "",
//   serviceCommissionType: "%",
//   pharmacyCommission: "",
//   pharmacyCommissionType: "%",
//   labCommission: "",
//   labCommissionType: "%",
//   feesCommission: "",
//   feesCommissionType: "%",
//   totalCommission: "",
//   services: [],
//   onboardDate: "",
//   referralNotes: "",
//   status: "active",
//   discountFees: "",
//   discountFeesType: "%",
//   discountLab: "",
//   discountLabType: "%",
//   discountPharmacy: "",
//   discountPharmacyType: "%",
//   paymentQrImage: ""
// };

// const COMMISSION_FIELDS = [
//   { key: "serviceCommission", typeKey: "serviceCommissionType", label: "Service", color: "blue" },
//   { key: "pharmacyCommission", typeKey: "pharmacyCommissionType", label: "Pharmacy", color: "green" },
//   { key: "labCommission", typeKey: "labCommissionType", label: "Lab", color: "purple" },
//   { key: "feesCommission", typeKey: "feesCommissionType", label: "Fees", color: "amber" }
// ];

// const DISCOUNT_FIELDS = [
//   { key: "discountFees", typeKey: "discountFeesType", label: "Fees", color: "amber" },
//   { key: "discountLab", typeKey: "discountLabType", label: "Lab", color: "purple" },
//   { key: "discountPharmacy", typeKey: "discountPharmacyType", label: "Pharmacy", color: "green" }
// ];

// // ==================== HELPERS ====================
// const extractId = (val) => {
//   if (!val) return "";
//   if (typeof val === "string") return val;
//   if (typeof val === "object" && val._id) return String(val._id);
//   return "";
// };

// const extractName = (val) => {
//   if (!val) return "";
//   if (typeof val === "string") return val;
//   if (typeof val === "object") {
//     return val.doctorName || val.customerName || val.name || "";
//   }
//   return "";
// };

// const detectCategory = (svc) => {
//   if (!svc) return "service";
//   const raw = (
//     svc.category || svc.serviceCategory || svc.type || svc.serviceType ||
//     svc.department || ""
//   ).toString().toLowerCase();
//   if (raw.includes("pharm") || raw.includes("medic")) return "pharmacy";
//   if (raw.includes("lab") || raw.includes("test") || raw.includes("diagnos")) return "lab";
//   return "service";
// };

// const getCommissionValue = (referrer, category) => {
//   if (!referrer) return { value: 0, type: "%" };
//   if (category === "pharmacy") {
//     return {
//       value: parseFloat(referrer.pharmacyCommission) || 0,
//       type: referrer.pharmacyCommissionType || "%"
//     };
//   }
//   if (category === "lab") {
//     return {
//       value: parseFloat(referrer.labCommission) || 0,
//       type: referrer.labCommissionType || "%"
//     };
//   }
//   return {
//     value: parseFloat(referrer.serviceCommission) || 0,
//     type: referrer.serviceCommissionType || "%"
//   };
// };

// const getServiceReferrerPayable = (referrer, booking) => {
//   if (!referrer || !booking) return 0;
//   const rawServices =
//     (Array.isArray(booking.services) && booking.services.length > 0 && booking.services) ||
//     (Array.isArray(booking.serviceItems) && booking.serviceItems.length > 0 && booking.serviceItems) ||
//     (Array.isArray(booking.selectedServices) && booking.selectedServices.length > 0 && booking.selectedServices) ||
//     [];

//   if (rawServices.length > 0) {
//     let total = 0;
//     rawServices.forEach((svc) => {
//       const price = Number(svc.price) || Number(svc.amount) || Number(svc.fee) || Number(svc.rate) || 0;
//       const category = detectCategory(svc);
//       const { value, type } = getCommissionValue(referrer, category);
//       const commission = type === "₹" ? value : (price * value) / 100;
//       total += commission;
//     });
//     return Math.round(total);
//   }

//   const totalAmount = Number(booking.finalPayable) || Number(booking.totalAmount) || 0;
//   if (totalAmount > 0) {
//     const { value, type } = getCommissionValue(referrer, "service");
//     return Math.round(type === "₹" ? value : (totalAmount * value) / 100);
//   }
//   return 0;
// };

// const FILE_BASE = "https://api.timelyhealth.in";
// const qrSrc = (v) => {
//   if (!v) return "";
//   if (/^(data:|blob:|https?:)/i.test(v)) return v;
//   return `${FILE_BASE}${v.startsWith("/") ? "" : "/"}${v}`;
// };

// const compressImageToFile = (file, maxSize = 900, quality = 0.82) =>
//   new Promise((resolve, reject) => {
//     const url = URL.createObjectURL(file);
//     const img = new Image();
//     img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Invalid image file")); };
//     img.onload = () => {
//       URL.revokeObjectURL(url);
//       const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
//       const canvas = document.createElement("canvas");
//       canvas.width = Math.round(img.width * scale);
//       canvas.height = Math.round(img.height * scale);
//       const ctx = canvas.getContext("2d");
//       ctx.fillStyle = "#ffffff";
//       ctx.fillRect(0, 0, canvas.width, canvas.height);
//       ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
//       canvas.toBlob(
//         (blob) => (blob ? resolve(new File([blob], "payment-qr.jpg", { type: "image/jpeg" })) : reject(new Error("Could not process image"))),
//         "image/jpeg",
//         quality
//       );
//     };
//     img.src = url;
//   });

// const formatDiscount = (value, type) => {
//   if (!value) return "";
//   const t = type || "%";
//   return t === "₹" ? `₹${value}` : `${value}%`;
// };

// const formatCommission = (value, type) => {
//   if (!value && value !== 0) return "0%";
//   const t = type || "%";
//   return t === "₹" ? `₹${value}` : `${value}%`;
// };

// // ==================== CROP MODAL ====================
// function CropModal({ imageSrc, onCrop, onCancel }) {
//   const containerRef = useRef(null);
//   const [imgEl, setImgEl] = useState(null);
//   const [containerSize, setContainerSize] = useState({ w: 500, h: 400 });
//   const [displayScale, setDisplayScale] = useState(1);
//   const [crop, setCrop] = useState({ x: 0, y: 0, w: 200, h: 200 });
//   const [dragging, setDragging] = useState(false);
//   const [dragStart, setDragStart] = useState({ mx: 0, my: 0, x: 0, y: 0, w: 0, h: 0 });
//   const [dragType, setDragType] = useState("move");
//   const [lockAspect, setLockAspect] = useState(true);
//   const [loaded, setLoaded] = useState(false);
//   const [cropProcessing, setCropProcessing] = useState(false);

//   useEffect(() => {
//     if (!imageSrc) return;
//     const img = new Image();
//     img.onload = () => {
//       setImgEl(img);
//       const maxW = Math.min(520, window.innerWidth - 96);
//       const maxH = Math.min(400, window.innerHeight - 260);
//       const scaleW = maxW / img.naturalWidth;
//       const scaleH = maxH / img.naturalHeight;
//       const scale = Math.min(scaleW, scaleH, 1);
//       const dw = Math.round(img.naturalWidth * scale);
//       const dh = Math.round(img.naturalHeight * scale);
//       setDisplayScale(scale);
//       setContainerSize({ w: dw, h: dh });
//       const size = Math.round(Math.min(dw, dh) * 0.82);
//       setCrop({
//         x: Math.round((dw - size) / 2),
//         y: Math.round((dh - size) / 2),
//         w: size,
//         h: size
//       });
//       setLoaded(true);
//     };
//     img.src = imageSrc;
//   }, [imageSrc]);

//   const getHandle = (pos, c) => {
//     const hs = 10;
//     if (Math.abs(pos.x - c.x) <= hs && Math.abs(pos.y - c.y) <= hs) return "nw";
//     if (Math.abs(pos.x - (c.x + c.w)) <= hs && Math.abs(pos.y - c.y) <= hs) return "ne";
//     if (Math.abs(pos.x - c.x) <= hs && Math.abs(pos.y - (c.y + c.h)) <= hs) return "sw";
//     if (Math.abs(pos.x - (c.x + c.w)) <= hs && Math.abs(pos.y - (c.y + c.h)) <= hs) return "se";
//     if (pos.x > c.x + hs && pos.x < c.x + c.w - hs && pos.y > c.y + hs && pos.y < c.y + c.h - hs) return "move";
//     return null;
//   };

//   const getEventPos = (e) => {
//     const el = containerRef.current;
//     if (!el) return { x: 0, y: 0 };
//     const rect = el.getBoundingClientRect();
//     const clientX = e.touches ? e.touches[0].clientX : e.clientX;
//     const clientY = e.touches ? e.touches[0].clientY : e.clientY;
//     return { x: clientX - rect.left, y: clientY - rect.top };
//   };

//   const getCursorForHandle = (type) => {
//     if (!type) return "default";
//     if (type === "move") return "grab";
//     if (type === "nw" || type === "se") return "nwse-resize";
//     if (type === "ne" || type === "sw") return "nesw-resize";
//     return "default";
//   };

//   const handleMouseDown = (e) => {
//     e.preventDefault();
//     const pos = getEventPos(e);
//     const type = getHandle(pos, crop);
//     if (!type) return;
//     setDragType(type);
//     setDragStart({ mx: pos.x, my: pos.y, ...crop });
//     setDragging(true);
//   };

//   useEffect(() => {
//     if (!dragging) return;
//     const { w: dw, h: dh } = containerSize;

//     const handleMove = (e) => {
//       if (e.cancelable) e.preventDefault();
//       const pos = getEventPos(e);
//       const dx = pos.x - dragStart.mx;
//       const dy = pos.y - dragStart.my;
//       const { x: ox, y: oy, w: ow, h: oh } = dragStart;

//       setCrop(() => {
//         let nx = ox, ny = oy, nw = ow, nh = oh;

//         if (dragType === "move") {
//           nx = Math.max(0, Math.min(dw - ow, ox + dx));
//           ny = Math.max(0, Math.min(dh - oh, oy + dy));
//         } else if (dragType === "se") {
//           nw = Math.max(20, Math.min(dw - ox, ow + dx));
//           nh = lockAspect ? nw : Math.max(20, Math.min(dh - oy, oh + dy));
//         } else if (dragType === "sw") {
//           nw = Math.max(20, ow - dx);
//           nh = lockAspect ? nw : Math.max(20, Math.min(dh - oy, oh + dy));
//           nx = Math.max(0, ox + ow - nw);
//         } else if (dragType === "ne") {
//           nw = Math.max(20, Math.min(dw - ox, ow + dx));
//           nh = lockAspect ? nw : Math.max(20, oh - dy);
//           ny = lockAspect ? Math.max(0, oy + oh - nw) : Math.max(0, oy + oh - nh);
//         } else if (dragType === "nw") {
//           nw = Math.max(20, ow - dx);
//           nh = lockAspect ? nw : Math.max(20, oh - dy);
//           nx = Math.max(0, ox + ow - nw);
//           ny = Math.max(0, oy + oh - nh);
//         }

//         if (nx + nw > dw) nw = dw - nx;
//         if (ny + nh > dh) nh = dh - ny;
//         if (nx < 0) { nw += nx; nx = 0; }
//         if (ny < 0) { nh += ny; ny = 0; }

//         return { x: Math.round(nx), y: Math.round(ny), w: Math.max(20, Math.round(nw)), h: Math.max(20, Math.round(nh)) };
//       });
//     };

//     const handleUp = () => setDragging(false);

//     window.addEventListener("mousemove", handleMove);
//     window.addEventListener("mouseup", handleUp);
//     window.addEventListener("touchmove", handleMove, { passive: false });
//     window.addEventListener("touchend", handleUp);
//     return () => {
//       window.removeEventListener("mousemove", handleMove);
//       window.removeEventListener("mouseup", handleUp);
//       window.removeEventListener("touchmove", handleMove);
//       window.removeEventListener("touchend", handleUp);
//     };
//   }, [dragging, dragStart, dragType, lockAspect, containerSize]);

//   const handleAutoCrop = () => {
//     const size = Math.round(Math.min(containerSize.w, containerSize.h));
//     setCrop({
//       x: Math.round((containerSize.w - size) / 2),
//       y: Math.round((containerSize.h - size) / 2),
//       w: size,
//       h: size
//     });
//   };

//   const handleFullCrop = () => {
//     setCrop({ x: 0, y: 0, w: containerSize.w, h: containerSize.h });
//   };

//   const handleCrop = () => {
//     if (!imgEl || cropProcessing) return;
//     setCropProcessing(true);
//     const sx = Math.round(crop.x / displayScale);
//     const sy = Math.round(crop.y / displayScale);
//     const sw = Math.round(crop.w / displayScale);
//     const sh = Math.round(crop.h / displayScale);
//     const canvas = document.createElement("canvas");
//     canvas.width = sw;
//     canvas.height = sh;
//     const ctx = canvas.getContext("2d");
//     ctx.fillStyle = "#ffffff";
//     ctx.fillRect(0, 0, sw, sh);
//     ctx.drawImage(imgEl, sx, sy, sw, sh, 0, 0, sw, sh);
//     canvas.toBlob(
//       (blob) => {
//         setCropProcessing(false);
//         if (blob) {
//           const file = new File([blob], "payment-qr.jpg", { type: "image/jpeg" });
//           onCrop(file);
//         }
//       },
//       "image/jpeg",
//       0.92
//     );
//   };

//   const [hoverHandle, setHoverHandle] = useState(null);
//   const handleMouseMove = (e) => {
//     if (dragging) return;
//     const pos = getEventPos(e);
//     setHoverHandle(getHandle(pos, crop));
//   };

//   const cursor = dragging
//     ? (dragType === "move" ? "grabbing" : getCursorForHandle(dragType))
//     : getCursorForHandle(hoverHandle);

//   const naturalW = imgEl ? Math.round(crop.w / displayScale) : 0;
//   const naturalH = imgEl ? Math.round(crop.h / displayScale) : 0;

//   return (
//     <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[200000] flex items-center justify-center p-4">
//       <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[95vh]">
//         <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
//           <h3 className="font-bold text-gray-900 flex items-center gap-2 text-sm">
//             Crop QR / Card Image
//             <span className="text-[10px] font-normal text-gray-400 ml-1">(drag corners to resize · drag inside to move)</span>
//           </h3>
//           <button onClick={onCancel} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100 flex-shrink-0">
//             ✕
//           </button>
//         </div>

//         <div className="flex-1 overflow-auto p-5 flex flex-col items-center gap-3">
//           {!loaded ? (
//             <div className="flex items-center justify-center h-48">
//               <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
//             </div>
//           ) : (
//             <>
//               <div
//                 ref={containerRef}
//                 className="relative select-none overflow-hidden rounded-xl border border-gray-200 shadow-inner bg-gray-100 flex-shrink-0"
//                 style={{ width: containerSize.w, height: containerSize.h, cursor, touchAction: "none" }}
//                 onMouseDown={handleMouseDown}
//                 onMouseMove={handleMouseMove}
//                 onTouchStart={handleMouseDown}
//               >
//                 <img
//                   src={imageSrc}
//                   alt="Crop source"
//                   style={{ width: containerSize.w, height: containerSize.h, display: "block", userSelect: "none", pointerEvents: "none" }}
//                   draggable={false}
//                 />
//                 <svg
//                   className="absolute inset-0 pointer-events-none"
//                   width={containerSize.w}
//                   height={containerSize.h}
//                   style={{ position: "absolute", top: 0, left: 0 }}
//                 >
//                   <defs>
//                     <mask id="cropHoleMask">
//                       <rect width="100%" height="100%" fill="white" />
//                       <rect x={crop.x} y={crop.y} width={crop.w} height={crop.h} fill="black" rx="2" />
//                     </mask>
//                   </defs>
//                   <rect width="100%" height="100%" fill="rgba(0,0,0,0.52)" mask="url(#cropHoleMask)" />
//                   <rect x={crop.x} y={crop.y} width={crop.w} height={crop.h} fill="none" stroke="white" strokeWidth="1.5" />
//                   <line x1={crop.x + crop.w / 3} y1={crop.y} x2={crop.x + crop.w / 3} y2={crop.y + crop.h} stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
//                   <line x1={crop.x + (2 * crop.w) / 3} y1={crop.y} x2={crop.x + (2 * crop.w) / 3} y2={crop.y + crop.h} stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
//                   <line x1={crop.x} y1={crop.y + crop.h / 3} x2={crop.x + crop.w} y2={crop.y + crop.h / 3} stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
//                   <line x1={crop.x} y1={crop.y + (2 * crop.h) / 3} x2={crop.x + crop.w} y2={crop.y + (2 * crop.h) / 3} stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
//                   {[
//                     [crop.x, crop.y, 1, 0, 14],
//                     [crop.x, crop.y, 0, 1, 14],
//                     [crop.x + crop.w, crop.y, -1, 0, 14],
//                     [crop.x + crop.w, crop.y, 0, 1, 14],
//                     [crop.x, crop.y + crop.h, 1, 0, 14],
//                     [crop.x, crop.y + crop.h, 0, -1, 14],
//                     [crop.x + crop.w, crop.y + crop.h, -1, 0, 14],
//                     [crop.x + crop.w, crop.y + crop.h, 0, -1, 14],
//                   ].map(([x1, y1, dx, dy, len], i) => (
//                     <line key={i} x1={x1} y1={y1} x2={x1 + dx * len} y2={y1 + dy * len} stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" />
//                   ))}
//                 </svg>
//                 {[
//                   { key: "nw", left: crop.x - 6, top: crop.y - 6, cursor: "nwse-resize" },
//                   { key: "ne", left: crop.x + crop.w - 6, top: crop.y - 6, cursor: "nesw-resize" },
//                   { key: "sw", left: crop.x - 6, top: crop.y + crop.h - 6, cursor: "nesw-resize" },
//                   { key: "se", left: crop.x + crop.w - 6, top: crop.y + crop.h - 6, cursor: "nwse-resize" },
//                 ].map((h) => (
//                   <div
//                     key={h.key}
//                     className="absolute w-[12px] h-[12px] bg-white border-2 border-indigo-600 rounded-sm shadow-md"
//                     style={{ left: h.left, top: h.top, cursor: h.cursor, pointerEvents: "none" }}
//                   />
//                 ))}
//               </div>

//               <div className="flex items-center justify-between w-full flex-wrap gap-2 text-xs text-gray-500 px-1">
//                 <span className="font-medium tabular-nums">
//                   Output: <span className="text-indigo-600 font-bold">{naturalW} × {naturalH} px</span>
//                 </span>
//                 <label className="flex items-center gap-1.5 cursor-pointer select-none font-medium text-gray-600">
//                   <input
//                     type="checkbox"
//                     checked={lockAspect}
//                     onChange={(e) => setLockAspect(e.target.checked)}
//                     className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
//                   />
//                   Lock 1:1 aspect ratio
//                 </label>
//               </div>
//             </>
//           )}
//         </div>

//         <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 flex-shrink-0 flex-wrap">
//           <div className="flex items-center gap-2 flex-wrap">
//             <button
//               type="button"
//               onClick={handleAutoCrop}
//               disabled={!loaded}
//               className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-full hover:bg-indigo-100 disabled:opacity-40"
//             >
//               Auto Square
//             </button>
//             <button
//               type="button"
//               onClick={handleFullCrop}
//               disabled={!loaded}
//               className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-full hover:bg-gray-50 disabled:opacity-40"
//             >
//               Full Image
//             </button>
//           </div>
//           <div className="flex items-center gap-2">
//             <button
//               type="button"
//               onClick={onCancel}
//               className="px-4 py-2 text-xs font-bold text-gray-700 bg-white border border-gray-300 rounded-full hover:bg-gray-50"
//             >
//               Cancel
//             </button>
//             <button
//               type="button"
//               onClick={handleCrop}
//               disabled={!loaded || cropProcessing}
//               className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-full flex items-center gap-1.5 disabled:opacity-50"
//             >
//               {cropProcessing ? "Processing…" : "Crop & Use"}
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// // ==================== STATUS TOGGLE ====================
// function StatusToggle({ isActive, onToggle, size = "md", disabled = false }) {
//   const isOn = isActive === true || isActive === "active";
//   const sizes = {
//     sm: { track: "h-5 w-9", knob: "h-4 w-4", on: "translate-x-4", off: "translate-x-0.5" },
//     md: { track: "h-6 w-11", knob: "h-5 w-5", on: "translate-x-5", off: "translate-x-0.5" },
//     lg: { track: "h-7 w-14", knob: "h-6 w-6", on: "translate-x-7", off: "translate-x-0.5" },
//   };
//   const s = sizes[size] || sizes.md;

//   return (
//     <button
//       type="button"
//       role="switch"
//       aria-checked={isOn}
//       disabled={disabled}
//       onClick={(e) => {
//         e.stopPropagation();
//         if (!disabled) onToggle(!isOn);
//       }}
//       className={`relative inline-flex ${s.track} flex-shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed ${isOn
//           ? "bg-blue-600 focus:ring-blue-500"
//           : "bg-gray-300 focus:ring-gray-400"
//         }`}
//       title={isOn ? "Active — click to deactivate" : "Inactive — click to activate"}
//     >
//       <span
//         aria-hidden="true"
//         className={`pointer-events-none inline-block ${s.knob} transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${isOn ? s.on : s.off}`}
//       />
//     </button>
//   );
// }

// export default function ReferralManagement() {
//   const navigate = useNavigate();

//   const [activeTab, setActiveTab] = useState(() => {
//     const q = (window.location.search || "") + "&" + ((window.location.hash || "").split("?")[1] || "");
//     return new URLSearchParams(q).get("tab") === "doctor" ? "doctor" : "customer";
//   });
//   const isDoctorTab = activeTab === "doctor";

//   const [referrals, setReferrals] = useState([]);
//   const [serverStats, setServerStats] = useState({ total: 0, active: 0, inactive: 0 });
//   const [tabCounts, setTabCounts] = useState({ customer: 0, doctor: 0 });
//   const [totalRecords, setTotalRecords] = useState(0);
//   const [serverTotalPages, setServerTotalPages] = useState(1);
//   const [bookings, setBookings] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [tableLoading, setTableLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [debouncedSearch, setDebouncedSearch] = useState("");
//   const requestIdRef = useRef(0);
//   const prevFilterKeyRef = useRef(null);

//   const pageCacheRef = useRef({});
//   const CACHE_TTL = 5 * 60 * 1000;
//   const makeCacheKey = (fk, page) => `${fk}|${page}`;
//   const getCachedPage = (fk, page) => {
//     const entry = pageCacheRef.current[makeCacheKey(fk, page)];
//     if (entry && Date.now() - entry.ts < CACHE_TTL) return entry;
//     return null;
//   };
//   const setCachedPage = (fk, page, payload) => {
//     pageCacheRef.current[makeCacheKey(fk, page)] = { ...payload, ts: Date.now() };
//   };
//   const invalidatePageCache = () => {
//     pageCacheRef.current = {};
//   };

//   const [formData, setFormData] = useState({ ...EMPTY_CUSTOMER_FORM });
//   const [editingId, setEditingId] = useState(null);
//   const [editingType, setEditingType] = useState(null);
//   const [showForm, setShowForm] = useState(false);
//   const [submitting, setSubmitting] = useState(false);

//   const [showMobileFilters, setShowMobileFilters] = useState(false);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [statusFilter, setStatusFilter] = useState("active");
//   const [monthFilter, setMonthFilter] = useState("");
//   const [showStatusDropdown, setShowStatusDropdown] = useState(false);
//   const statusDropdownRef = useRef(null);
//   const [activeCardFilter, setActiveCardFilter] = useState("all");

//   const [toast, setToast] = useState(null);
//   const [selectedReferral, setSelectedReferral] = useState(null);
//   const [showDetailModal, setShowDetailModal] = useState(false);
//   const [qrPreview, setQrPreview] = useState(null);
//   const [qrUploading, setQrUploading] = useState(false);
//   const [qrFile, setQrFile] = useState(null);

//   const [showCropModal, setShowCropModal] = useState(false);
//   const [cropImageSrc, setCropImageSrc] = useState(null);

//   const [showInactiveModal, setShowInactiveModal] = useState(false);
//   const [inactiveReferrals, setInactiveReferrals] = useState([]);
//   const [inactiveLoading, setInactiveLoading] = useState(false);

//   const [currentPage, setCurrentPage] = useState(1);
//   const [itemsPerPage, setItemsPerPage] = useState(() => {
//     const saved = localStorage.getItem("referralManagement_itemsPerPage");
//     return saved ? parseInt(saved, 10) : 10;
//   });

//   const [inHouseMode, setInHouseMode] = useState(false);
//   const [inHouseDoctors, setInHouseDoctors] = useState([]);
//   const [inHouseLoading, setInHouseLoading] = useState(false);
//   const [inHouseId, setInHouseId] = useState("");

//   useEffect(() => {
//     setQrFile(null);
//     setInHouseMode(false);
//     setInHouseId("");
//   }, [showForm]);

//   const fetchInHouseDoctors = async () => {
//     setInHouseLoading(true);
//     try {
//       const res = await axios.get(`${BASE_API}/doctors/getalldoctors`);
//       const list = res.data?.success ? (res.data.data || []) : (Array.isArray(res.data) ? res.data : []);
//       setInHouseDoctors(list);
//     } catch (err) {
//       console.error("Error fetching in-house doctors:", err);
//       setInHouseDoctors([]);
//       showToast("Failed to load in-house doctors", "error");
//     } finally {
//       setInHouseLoading(false);
//     }
//   };

//   const handleInHouseToggle = (yes) => {
//     setInHouseMode(yes);
//     setInHouseId("");
//     if (yes && inHouseDoctors.length === 0) fetchInHouseDoctors();
//   };

//   const handleInHouseSelect = (id) => {
//     setInHouseId(id);
//     const d = inHouseDoctors.find((x) => String(x._id || x.id) === String(id));
//     if (!d) return;
//     setFormData((prev) => ({
//       ...prev,
//       doctorName: d.name || d.doctorName || prev.doctorName || "",
//       doctorSpecialization: d.specialization || d.speciality || d.doctorSpecialization || prev.doctorSpecialization || "",
//       doctorPhone: d.phone || d.mobile || d.contact || d.phoneNumber || prev.doctorPhone || "",
//       doctorAddress: d.address || d.clinicAddress || prev.doctorAddress || "",
//       doctorOrganization: d.organization || d.organisation || d.clinic || d.hospital || prev.doctorOrganization || "",
//     }));
//   };

//   useEffect(() => {
//     if (!showCropModal && cropImageSrc && /^blob:/.test(cropImageSrc)) {
//       URL.revokeObjectURL(cropImageSrc);
//       setCropImageSrc(null);
//     }
//   }, [showCropModal]);

//   useEffect(() => {
//     const handleClickOutside = (e) => {
//       if (statusDropdownRef.current && !statusDropdownRef.current.contains(e.target)) {
//         setShowStatusDropdown(false);
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   const showToast = (message, type = "success") => {
//     setToast({ message, type });
//     setTimeout(() => setToast(null), 4000);
//   };

//   const fetchBookingsData = async () => {
//     try {
//       const res = await axios.get(`${BASE_API}/appointment-slots/getallreferralbookings`);
//       if (res.data && res.data.success) {
//         const bookingsData = res.data.bookings || [];
//         setBookings(bookingsData);
//         return bookingsData;
//       }
//       const res2 = await axios.get(`${BASE_API}/appointment-slots/getallbookings`);
//       if (res2.data && res2.data.success) {
//         const bookingsData = res2.data.bookings || res2.data.data || [];
//         const transformed = bookingsData.map((b) => {
//           const slotDetails = b.slotDetails || {};
//           return {
//             _id: b._id || b.id,
//             referralContactId: b.referralContactId || "",
//             referralDoctorId: b.referralDoctorId || "",
//             referralCustomerId: b.referralCustomerId || "",
//             referredByDoctor: b.referredByDoctor || "",
//             referredBy: b.referredBy || "",
//             patientName: b.patientName || "",
//             patientPhone: b.patientPhone || "",
//             date: slotDetails.date || b.appointmentDate || b.date || "",
//             doctorName: slotDetails.doctorName || b.doctorName || "",
//             consultationFee: b.consultationFee || 0,
//             commissionAmount: b.commissionAmount || 0,
//             finalPayable: b.finalPayable || b.totalAmount || 0,
//             paymentStatus: b.paymentStatus || "Pending",
//             status: b.status || "confirmed",
//             services: b.services || [],
//             serviceItems: b.serviceItems || [],
//             isOP: b.isOP === true,
//             createdAt: b.createdAt || b.bookedAt || new Date().toISOString()
//           };
//         });
//         setBookings(transformed);
//         return transformed;
//       }
//       setBookings([]);
//       return [];
//     } catch (err) {
//       console.error("Error fetching bookings:", err);
//       setBookings([]);
//       return [];
//     }
//   };

//   const normalizeReferral = (r) => {
//     let discountFees = 0, discountFeesType = "%";
//     let discountLab = 0, discountLabType = "%";
//     let discountPharmacy = 0, discountPharmacyType = "%";

//     if (Array.isArray(r.offers)) {
//       r.offers.forEach((o) => {
//         if (o.offerName === "Fees Discount") { discountFees = o.offerAmount; discountFeesType = o.offerUnit || "%"; }
//         else if (o.offerName === "Lab Discount") { discountLab = o.offerAmount; discountLabType = o.offerUnit || "%"; }
//         else if (o.offerName === "Pharmacy Discount") { discountPharmacy = o.offerAmount; discountPharmacyType = o.offerUnit || "%"; }
//       });
//     }
//     if (r.discountFees > 0) { discountFees = r.discountFees; discountFeesType = r.discountFeesType || "%"; }
//     if (r.discountLab > 0) { discountLab = r.discountLab; discountLabType = r.discountLabType || "%"; }
//     if (r.discountPharmacy > 0) { discountPharmacy = r.discountPharmacy; discountPharmacyType = r.discountPharmacyType || "%"; }

//     return {
//       ...r,
//       discountFees, discountFeesType,
//       discountLab, discountLabType,
//       discountPharmacy, discountPharmacyType,
//       services: Array.isArray(r.services) ? r.services : []
//     };
//   };

//   const buildListParams = (pageNum, limitNum, extra = {}) => ({
//     type: activeTab,
//     page: pageNum,
//     limit: limitNum,
//     search: debouncedSearch.trim(),
//     status: statusFilter === "inactive" ? "active" : (statusFilter === "All" ? "active" : statusFilter),
//     month: monthFilter,
//     tzOffset: new Date().getTimezoneOffset(),
//     ...extra
//   });

//   const fetchReferrals = async (pageArg, opts = {}) => {
//     const page = typeof pageArg === "number" ? pageArg : currentPage;
//     const { forceRefresh = false } = opts;
//     const reqId = ++requestIdRef.current;

//     if (!forceRefresh) {
//       const cached = getCachedPage(filterKey, page);
//       if (cached) {
//         setReferrals(cached.rows.map(normalizeReferral));
//         if (cached.stats) setServerStats(cached.stats);
//         if (cached.counts) setTabCounts(cached.counts);
//         setTotalRecords(cached.total);
//         setServerTotalPages(cached.totalPages);
//         setTableLoading(false);
//         setError("");
//         setLoading(false);
//         prefetchPage(page + 1, cached.totalPages, filterKey);
//         return;
//       }
//     }

//     setTableLoading(true);
//     setError("");
//     try {
//       const res = await api.get("/referralcontacts/getallreferralcontacts", {
//         params: buildListParams(page, itemsPerPage)
//       });
//       if (reqId !== requestIdRef.current) return;

//       const body = res.data || {};
//       const rows = Array.isArray(body.data) ? body.data : [];
//       const pg = body.pagination || {};

//       if (rows.length === 0 && (pg.total || 0) > 0 && page > 1) {
//         setCurrentPage(pg.totalPages || 1);
//         return;
//       }

//       const payload = {
//         rows,
//         stats: body.stats,
//         counts: body.counts,
//         total: pg.total ?? rows.length,
//         totalPages: pg.totalPages || 1,
//       };
//       setCachedPage(filterKey, page, payload);

//       setReferrals(rows.map(normalizeReferral));
//       if (body.stats) setServerStats(body.stats);
//       if (body.counts) setTabCounts(body.counts);
//       setTotalRecords(payload.total);
//       setServerTotalPages(payload.totalPages);

//       prefetchPage(page + 1, payload.totalPages, filterKey);
//     } catch (err) {
//       if (reqId !== requestIdRef.current) return;
//       console.error("=== ERROR FETCHING REFERRALS ===", err);
//       const msg = err.response?.data?.message || "Failed to fetch referral records";
//       setError(msg);
//       showToast(msg, "error");
//     } finally {
//       if (reqId === requestIdRef.current) {
//         setLoading(false);
//         setTableLoading(false);
//       }
//     }
//   };

//   const prefetchPage = async (page, totalPages, fk) => {
//     if (page < 1) return;
//     if (totalPages && page > totalPages) return;
//     if (getCachedPage(fk, page)) return;
//     try {
//       const res = await api.get("/referralcontacts/getallreferralcontacts", {
//         params: buildListParams(page, itemsPerPage)
//       });
//       const body = res.data || {};
//       const rows = Array.isArray(body.data) ? body.data : [];
//       const pg = body.pagination || {};
//       setCachedPage(fk, page, {
//         rows,
//         stats: body.stats,
//         counts: body.counts,
//         total: pg.total ?? rows.length,
//         totalPages: pg.totalPages || 1,
//       });
//     } catch { }
//   };

//   const fetchInactiveReferrals = async () => {
//     setInactiveLoading(true);
//     try {
//       const res = await api.get("/referralcontacts/getallreferralcontacts", {
//         params: {
//           type: activeTab,
//           status: "inactive",
//           limit: 100,
//           page: 1
//         }
//       });
//       const body = res.data || {};
//       const rows = Array.isArray(body.data) ? body.data : [];
//       setInactiveReferrals(rows.map(normalizeReferral));
//     } catch (err) {
//       console.error("Error fetching inactive referrals:", err);
//       showToast("Failed to load inactive referrals", "error");
//     } finally {
//       setInactiveLoading(false);
//     }
//   };

//   useEffect(() => { fetchBookingsData(); }, []);

//   useEffect(() => {
//     const t = setTimeout(() => setDebouncedSearch(searchQuery), 350);
//     return () => clearTimeout(t);
//   }, [searchQuery]);

//   const filterKey = `${activeTab}|${debouncedSearch}|${statusFilter}|${monthFilter}|${itemsPerPage}`;
//   useEffect(() => {
//     if (prevFilterKeyRef.current !== null && prevFilterKeyRef.current !== filterKey && currentPage !== 1) {
//       prevFilterKeyRef.current = filterKey;
//       setCurrentPage(1);
//       return;
//     }
//     prevFilterKeyRef.current = filterKey;
//     fetchReferrals(currentPage);
//   }, [filterKey, currentPage]);

//   const activeReferrals = referrals;
//   const setActiveReferrals = setReferrals;
//   const referrerLabel = isDoctorTab ? "Doctor" : "Customer";
//   const referrerLabelPlural = isDoctorTab ? "Doctors" : "Customers";
//   const headerAccent = isDoctorTab ? "text-purple-600" : "text-indigo-600";
//   const avatarBg = isDoctorTab ? "bg-purple-500" : "bg-indigo-500";
//   const addButtonBg = isDoctorTab ? "bg-purple-600 hover:bg-purple-700" : "bg-indigo-600 hover:bg-indigo-700";

//   const getReferralMetrics = (referral) => {
//     if (!referral) {
//       return { opCount: 0, revenue: 0, patientCount: 0, lastVisit: null, bookingIds: [], bookings: [] };
//     }
//     const refId = String(referral._id || "");
//     const refName = (isDoctorTab ? (referral.doctorName || "") : (referral.customerName || "")).trim().toLowerCase();

//     const matchedBookings = bookings.filter((b) => {
//       const cId = extractId(b.referralContactId);
//       const cuId = extractId(b.referralCustomerId);
//       const dId = extractId(b.referralDoctorId);

//       if (cId && cId === refId) return true;
//       if (cuId && cuId === refId) return true;
//       if (dId && dId === refId) return true;

//       const refCustomerName = (extractName(b.referralCustomerId) || "").trim().toLowerCase();
//       const refDoctorName = (extractName(b.referralDoctorId) || b.referredByDoctor || "").trim().toLowerCase();
//       const referredBy = (b.referredBy || "").trim().toLowerCase();

//       if (refName && (refCustomerName === refName || refDoctorName === refName || referredBy === refName)) return true;
//       return false;
//     });

//     const opCount = matchedBookings.filter((b) => b.isOP === true).length;
//     const revenue = matchedBookings.reduce((sum, b) => sum + getServiceReferrerPayable(referral, b), 0);
//     const patientCount = new Set(matchedBookings.map((b) => b.patientName)).size;

//     return {
//       opCount, revenue, patientCount,
//       lastVisit: matchedBookings.length > 0
//         ? matchedBookings.reduce((latest, b) => {
//           const d = new Date(b.createdAt || b.bookedAt);
//           return d > latest ? d : latest;
//         }, new Date(0))
//         : null,
//       bookingIds: matchedBookings.map((b) => b._id),
//       bookings: matchedBookings
//     };
//   };

//   const addReferral = async (payload) => axios.post(`${API_BASE_URL}/addreferralcontact`, payload);
//   const updateReferral = async (id, payload) => axios.put(`${API_BASE_URL}/updatereferralcontact/${id}`, payload);
//   const deleteReferral = async (id) => axios.delete(`${API_BASE_URL}/deletereferralcontact/${id}`);

//   const UPPERCASE_FIELDS = ["customerName", "customerOrganization", "customerAddress"];

//   const handleInputChange = (e) => {
//     const { name } = e.target;
//     const value = UPPERCASE_FIELDS.includes(name) ? String(e.target.value).toUpperCase() : e.target.value;

//     setFormData((prev) => {
//       const newData = { ...prev, [name]: value };

//       const valNum = parseFloat(value) || 0;
//       const oldVal = parseFloat(prev[name]) || 0;
//       const delta = valNum - oldVal;

//       const discountToCommission = {
//         discountFees: "feesCommission",
//         discountLab: "labCommission",
//         discountPharmacy: "pharmacyCommission"
//       };

//       if (discountToCommission[name] && delta !== 0) {
//         const commissionKey = discountToCommission[name];
//         const oldCommission = parseFloat(prev[commissionKey]) || 0;
//         const newCommission = Math.max(0, oldCommission - delta);
//         newData[commissionKey] = newCommission === 0 ? "" : newCommission.toString();
//       }

//       if (
//         name === "serviceCommission" || name === "pharmacyCommission" ||
//         name === "labCommission" || name === "feesCommission" ||
//         name === "serviceCommissionType" || name === "pharmacyCommissionType" ||
//         name === "labCommissionType" || name === "feesCommissionType" ||
//         discountToCommission[name]
//       ) {
//         const serviceVal = parseFloat(newData.serviceCommission) || 0;
//         const pharmacyVal = parseFloat(newData.pharmacyCommission) || 0;
//         const labVal = parseFloat(newData.labCommission) || 0;
//         const feesVal = parseFloat(newData.feesCommission) || 0;
//         newData.totalCommission = (serviceVal + pharmacyVal + labVal + feesVal).toString();
//       }

//       return newData;
//     });
//   };

//   const handleQrUpload = async (e) => {
//     const file = e.target.files && e.target.files[0];
//     e.target.value = "";
//     if (!file) return;
//     if (!file.type.startsWith("image/")) {
//       showToast("Please select an image file (JPG, PNG, WEBP)", "error");
//       return;
//     }
//     if (file.size > 8 * 1024 * 1024) {
//       showToast("Image is too large. Max 8 MB allowed.", "error");
//       return;
//     }
//     const src = URL.createObjectURL(file);
//     setCropImageSrc(src);
//     setShowCropModal(true);
//   };

//   const handleCropConfirm = async (croppedFile) => {
//     setShowCropModal(false);
//     setQrUploading(true);
//     try {
//       const compressed = await compressImageToFile(croppedFile);
//       setQrFile(compressed);
//       setFormData((prev) => ({ ...prev, paymentQrImage: URL.createObjectURL(compressed) }));
//     } catch (err) {
//       console.error("QR crop compress error:", err);
//       showToast(err.message || "Failed to process image", "error");
//     } finally {
//       setQrUploading(false);
//     }
//   };

//   const handleCropCancel = () => {
//     setShowCropModal(false);
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     if (isDoctorTab) {
//       if (!formData.doctorName || !formData.doctorOrganization) {
//         showToast("Please fill in Doctor Name and Organisation Name", "error");
//         return;
//       }
//     } else {
//       if (!formData.customerName || !formData.customerPhone) {
//         showToast("Please fill in Customer Name and Phone", "error");
//         return;
//       }
//     }

//     setSubmitting(true);
//     const wasEditing = !!editingId;
//     try {
//       const payload = {
//         ...formData,
//         referralType: isDoctorTab ? "doctor" : "customer",
//       };
//       if (!isDoctorTab) {
//         UPPERCASE_FIELDS.forEach((k) => {
//           if (typeof payload[k] === "string") payload[k] = payload[k].toUpperCase();
//         });
//       }

//       const body = new FormData();
//       Object.entries(payload).forEach(([k, v]) => {
//         if (k === "paymentQrImage" || v === undefined || v === null) return;
//         body.append(k, typeof v === "object" ? JSON.stringify(v) : v);
//       });
//       if (qrFile) body.append("paymentQrImage", qrFile);
//       else if (editingId && !formData.paymentQrImage) body.append("removePaymentQr", "true");

//       if (editingId) {
//         const res = await updateReferral(editingId, body);
//         if (res.data.success) {
//           const updatedData = res.data.data || { _id: editingId, ...payload };
//           setActiveReferrals((prev) =>
//             prev.map((r) => (r._id === editingId ? { ...r, ...updatedData } : r))
//           );
//           showToast(`${referrerLabel} referral updated successfully!`);
//         }
//       } else {
//         const res = await addReferral(body);
//         if (res.data.success) {
//           invalidatePageCache();
//           setCurrentPage(1);
//           showToast(`${referrerLabel} referral added successfully!`);
//         }
//       }

//       setFormData(isDoctorTab ? { ...EMPTY_DOCTOR_FORM } : { ...EMPTY_CUSTOMER_FORM });
//       setEditingId(null);
//       setEditingType(null);
//       setShowForm(false);

//       invalidatePageCache();
//       await fetchReferrals(wasEditing ? currentPage : 1, { forceRefresh: true });
//     } catch (err) {
//       console.error(`Error saving ${referrerLabel.toLowerCase()} referral:`, err);
//       showToast(err.response?.data?.message || `Failed to save referral`, "error");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleEdit = async (referral) => {
//     const common = {
//       serviceCommission: referral.serviceCommission || referral.clinicCommission || "",
//       serviceCommissionType: referral.serviceCommissionType || referral.clinicCommissionType || "%",
//       pharmacyCommission: referral.pharmacyCommission || "",
//       pharmacyCommissionType: referral.pharmacyCommissionType || "%",
//       labCommission: referral.labCommission || "",
//       labCommissionType: referral.labCommissionType || "%",
//       feesCommission: referral.feesCommission || "",
//       feesCommissionType: referral.feesCommissionType || "%",
//       totalCommission: referral.totalCommission || "",
//       onboardDate: (() => {
//         const raw = referral.onboardDate || referral.referralDate || referral.createdAt;
//         if (!raw) return "";
//         const d = new Date(raw);
//         if (isNaN(d.getTime())) return "";
//         return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
//       })(),
//       referralNotes: referral.referralNotes || "",
//       status: referral.status || "active",
//       discountFees: referral.discountFees || "",
//       discountFeesType: referral.discountFeesType || "%",
//       discountLab: referral.discountLab || "",
//       discountLabType: referral.discountLabType || "%",
//       discountPharmacy: referral.discountPharmacy || "",
//       discountPharmacyType: referral.discountPharmacyType || "%",
//       paymentQrImage: referral.paymentQrImage || ""
//     };

//     if (isDoctorTab) {
//       setFormData({
//         referralType: "doctor",
//         doctorName: referral.doctorName || "",
//         doctorOrganization: referral.doctorOrganization || "",
//         doctorPhone: referral.doctorPhone || "",
//         doctorSpecialization: referral.doctorSpecialization || "",
//         doctorAddress: referral.doctorAddress || "",
//         ...common
//       });
//       setEditingType("doctor");
//     } else {
//       setFormData({
//         referralType: "customer",
//         customerName: referral.customerName || "",
//         customerOrganization: referral.customerOrganization || "",
//         customerPhone: referral.customerPhone || "",
//         customerAddress: referral.customerAddress || "",
//         ...common
//       });
//       setEditingType("customer");
//     }
//     setEditingId(referral._id);
//     setShowForm(true);
//   };

//   const handleDelete = async (id) => {
//     if (!window.confirm(`Are you sure you want to delete this ${referrerLabel.toLowerCase()} referral record?`)) return;
//     try {
//       await deleteReferral(id);
//       setActiveReferrals((prev) => prev.filter((r) => r._id !== id));
//       showToast(`${referrerLabel} referral deleted successfully`, "info");
//       invalidatePageCache();
//       await fetchReferrals(currentPage, { forceRefresh: true });
//     } catch (err) {
//       console.error("Error deleting:", err);
//       showToast(err.response?.data?.message || "Failed to delete referral", "error");
//     }
//   };

//   const handleStatusChange = async (referral, newStatus) => {
//     try {
//       const res = await updateReferral(referral._id, { status: newStatus });
//       if (res.data.success) {
//         if (newStatus === "inactive") {
//           setActiveReferrals((prev) => prev.filter((r) => r._id !== referral._id));
//         } else {
//           setActiveReferrals((prev) => prev.map((r) => (r._id === referral._id ? { ...r, status: newStatus } : r)));
//         }
//         if (selectedReferral && selectedReferral._id === referral._id) {
//           setSelectedReferral((prev) => ({ ...prev, status: newStatus }));
//         }
//         showToast(`Referral status updated to '${newStatus}'`);
//         invalidatePageCache();
//         await fetchReferrals(currentPage, { forceRefresh: true });
//       }
//     } catch (err) {
//       console.error("Error updating status:", err);
//       showToast(err.response?.data?.message || "Failed to update status", "error");
//     }
//   };

//   const cancelForm = () => {
//     setFormData(isDoctorTab ? { ...EMPTY_DOCTOR_FORM } : { ...EMPTY_CUSTOMER_FORM });
//     setEditingId(null);
//     setEditingType(null);
//     setShowForm(false);
//   };

//   const clearFilters = () => {
//     setSearchQuery("");
//     setDebouncedSearch("");
//     setStatusFilter("active");
//     setMonthFilter("");
//     setActiveCardFilter("all");
//     setCurrentPage(1);
//     if (window.innerWidth < 1024) setShowMobileFilters(false);
//   };

//   const hasActiveFilters = searchQuery || statusFilter !== "active" || monthFilter !== "";

//   const handleCardClick = (type) => {
//     setActiveCardFilter(type);
//     setCurrentPage(1);
//     if (type === "all") setStatusFilter("active");
//     else setStatusFilter(type);
//   };

//   const stats = useMemo(() => {
//     const totalOps = bookings.filter((b) => {
//       if (b.isOP !== true) return false;
//       return isDoctorTab
//         ? !!(extractId(b.referralDoctorId) || b.referredByDoctor)
//         : !!(extractId(b.referralCustomerId) || b.referredBy);
//     }).length;
//     return { ...serverStats, totalOps };
//   }, [serverStats, bookings, isDoctorTab]);

//   const formatDate = (dateStr) => {
//     if (!dateStr) return "-";
//     return new Date(dateStr).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
//   };

//   const downloadCSV = async () => {
//     let filteredReferrals = [];
//     try {
//       const res = await api.get("/referralcontacts/getallreferralcontacts", {
//         params: buildListParams(1, 100, { all: "true" })
//       });
//       filteredReferrals = ((res.data && res.data.data) || []).map(normalizeReferral);
//     } catch (err) {
//       showToast("Failed to export records", "error");
//       return;
//     }
//     if (filteredReferrals.length === 0) {
//       alert(`No ${referrerLabel.toLowerCase()} referral records available to download!`);
//       return;
//     }
//     const headers = isDoctorTab
//       ? ["Sl No", "Name", "Organisation", "Phone", "Specialization", "Address", "Service", "Pharmacy", "Lab", "Fees", "Discount Fees", "Discount Lab", "Discount Pharmacy", "Status", "Onboard Date"]
//       : ["Sl No", "Name", "Phone", "Address", "Service", "Pharmacy", "Lab", "Fees", "Discount Fees", "Discount Lab", "Discount Pharmacy", "Status", "Onboard Date"];

//     const csvRows = [
//       headers.join(","),
//       ...filteredReferrals.map((r, idx) => {
//         const discountFeesStr = Number(r.discountFees) > 0 ? `${r.discountFees}${r.discountFeesType || "%"}` : "";
//         const discountLabStr = Number(r.discountLab) > 0 ? `${r.discountLab}${r.discountLabType || "%"}` : "";
//         const discountPharmacyStr = Number(r.discountPharmacy) > 0 ? `${r.discountPharmacy}${r.discountPharmacyType || "%"}` : "";
//         const serviceStr = formatCommission(r.serviceCommission || r.clinicCommission, r.serviceCommissionType || r.clinicCommissionType);
//         const pharmacyStr = formatCommission(r.pharmacyCommission, r.pharmacyCommissionType);
//         const labStr = formatCommission(r.labCommission, r.labCommissionType);
//         const feesStr = formatCommission(r.feesCommission, r.feesCommissionType);
//         if (isDoctorTab) {
//           return [
//             idx + 1,
//             `"${(r.doctorName || "").replace(/"/g, '""')}"`,
//             `"${(r.doctorOrganization || "").replace(/"/g, '""')}"`,
//             `"${r.doctorPhone || ""}"`,
//             `"${(r.doctorSpecialization || "").replace(/"/g, '""')}"`,
//             `"${(r.doctorAddress || "").replace(/"/g, '""')}"`,
//             `"${serviceStr}"`, `"${pharmacyStr}"`, `"${labStr}"`, `"${feesStr}"`,
//             `"${discountFeesStr}"`, `"${discountLabStr}"`, `"${discountPharmacyStr}"`,
//             `"${r.status || "active"}"`,
//             `"${formatDate(r.onboardDate || r.referralDate || r.createdAt)}"`
//           ].join(",");
//         } else {
//           return [
//             idx + 1,
//             `"${(r.customerName || "").replace(/"/g, '""')}"`,
//             `"${r.customerPhone || ""}"`,
//             `"${(r.customerAddress || "").replace(/"/g, '""')}"`,
//             `"${serviceStr}"`, `"${pharmacyStr}"`, `"${labStr}"`, `"${feesStr}"`,
//             `"${discountFeesStr}"`, `"${discountLabStr}"`, `"${discountPharmacyStr}"`,
//             `"${r.status || "active"}"`,
//             `"${formatDate(r.onboardDate || r.referralDate || r.createdAt)}"`
//           ].join(",");
//         }
//       })
//     ];

//     const csvData = csvRows.join("\n");
//     const blob = new Blob([csvData], { type: "text/csv;charset=utf-8;" });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     const dateStr = new Date().toLocaleDateString().replace(/\//g, "-");
//     a.download = `${referrerLabel.toLowerCase()}_referral_records_${dateStr}.csv`;
//     a.click();
//     URL.revokeObjectURL(url);
//     showToast(`Exported ${filteredReferrals.length} records!`);
//   };

//   const totalPages = serverTotalPages;
//   const indexOfLastItem = currentPage * itemsPerPage;
//   const indexOfFirstItem = indexOfLastItem - itemsPerPage;
//   const currentReferrals = referrals;

//   const handleItemsPerPageChange = (e) => {
//     const newValue = Number(e.target.value);
//     setItemsPerPage(newValue);
//     localStorage.setItem("referralManagement_itemsPerPage", String(newValue));
//     setCurrentPage(1);
//   };

//   const getPageNumbers = () => {
//     const pageNumbers = [];
//     for (let i = 1; i <= totalPages; i++) {
//       if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) pageNumbers.push(i);
//       else if (i === currentPage - 3 || i === currentPage + 3) pageNumbers.push("...");
//     }
//     return pageNumbers;
//   };

//   const handleTabChange = (tab) => {
//     setActiveTab(tab);
//     setTableLoading(true);
//     setSearchQuery("");
//     setDebouncedSearch("");
//     setStatusFilter("active");
//     setMonthFilter("");
//     setActiveCardFilter("all");
//     setCurrentPage(1);
//     setShowForm(false);
//     setEditingId(null);
//     setEditingType(null);
//     setFormData(tab === "doctor" ? { ...EMPTY_DOCTOR_FORM } : { ...EMPTY_CUSTOMER_FORM });
//   };

//   const handleOpenInactiveModal = () => {
//     setShowInactiveModal(true);
//     fetchInactiveReferrals();
//   };

//   const handleActivateFromModal = async (referral) => {
//     try {
//       const res = await updateReferral(referral._id, { status: "active" });
//       if (res.data.success) {
//         setInactiveReferrals((prev) => prev.filter((r) => r._id !== referral._id));
//         showToast(`${referrerLabel} referral activated successfully!`);
//         invalidatePageCache();
//         await fetchReferrals(currentPage, { forceRefresh: true });
//         setShowInactiveModal(false);
//       }
//     } catch (err) {
//       console.error("Error activating referral:", err);
//       showToast(err.response?.data?.message || "Failed to activate referral", "error");
//     }
//   };

//   if (loading) {
//     return (
//       <div className="emp-dash" style={{ fontFamily: '"Segoe UI", "Segoe UI Web (West European)", "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", sans-serif', fontSize: "14px", fontWeight: 400 }}>
//         <div className="emp-dash__loading">
//           <div className="emp-dash__spinner" />
//           <p className="emp-dash__loading-text">Loading referrals...</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div
//       className="emp-dash op-font"
//       style={{
//         fontFamily: '"Segoe UI", "Segoe UI Web (West European)", "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", sans-serif',
//         fontSize: "14px",
//         fontWeight: 400,
//         WebkitFontSmoothing: "antialiased"
//       }}
//     >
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

//       <main className="p-2 sm:p-4 lg:p-6">
//         {toast && (
//           <div className={`fixed top-5 right-5 z-[99999] flex items-center gap-3 px-5 py-1 rounded-xl shadow-xl text-white transition-all ${toast.type === "error" ? "bg-red-600" : toast.type === "info" ? "bg-cyan-600" : "bg-emerald-600"}`}>
//             <span className="font-medium text-sm">{toast.message}</span>
//           </div>
//         )}

//         {/* TABS */}
//         <div className="flex items-center gap-2 mb-4 border-b-2 border-gray-200 overflow-x-auto">
//           <button onClick={() => handleTabChange("customer")} className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold whitespace-nowrap border-b-2 transition-all ${activeTab === "customer" ? "border-indigo-600 text-indigo-700" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
//             Customer
//             <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${activeTab === "customer" ? "bg-indigo-100 text-indigo-700" : "bg-gray-100 text-gray-500"}`}>{tabCounts.customer}</span>
//           </button>
//           <button onClick={() => handleTabChange("doctor")} className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold whitespace-nowrap border-b-2 transition-all ${activeTab === "doctor" ? "border-purple-600 text-purple-700" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
//             Doctor
//             <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${activeTab === "doctor" ? "bg-purple-100 text-purple-700" : "bg-gray-100 text-gray-500"}`}>{tabCounts.doctor}</span>
//           </button>
//         </div>

//         {/* HEADER DESKTOP */}
//         <div className="hidden lg:flex items-center justify-between gap-3 flex-wrap mb-4">
//           <div className="flex items-center gap-3 flex-1 min-w-0"></div>
//           <div className="flex items-center gap-2 flex-wrap">
//             <div className="relative">
//               <input
//                 type="text"
//                 placeholder={isDoctorTab ? "Search Name, Org..." : "Search Name, Phone..."}
//                 value={searchQuery}
//                 onChange={(e) => setSearchQuery(e.target.value)}
//                 className="w-[160px] focus:w-[260px] pl-3 pr-3 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white transition-all duration-300"
//               />
//             </div>
//             {hasActiveFilters && (
//               <button onClick={clearFilters} className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 whitespace-nowrap">
//                 Clear
//               </button>
//             )}
//             <button onClick={downloadCSV} className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700">
//               Export CSV
//             </button>
//             <button onClick={() => navigate("/referral-bookings")} className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">
//               {referrerLabel} Referred OP
//             </button>
//             <button onClick={handleOpenInactiveModal} className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700">
//               Inactive ({stats.inactive})
//             </button>
//             <button onClick={() => { setFormData(isDoctorTab ? { ...EMPTY_DOCTOR_FORM } : { ...EMPTY_CUSTOMER_FORM }); setEditingId(null); setEditingType(null); setShowForm(true); }} className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white ${addButtonBg} rounded-lg shadow-sm`}>
//               Add {referrerLabel}
//             </button>
//           </div>
//         </div>

//         {/* HEADER MOBILE */}
//         <div className="lg:hidden flex flex-col gap-2 mb-3">
//           <div className="flex items-center justify-between gap-2 flex-wrap">
//             <h1 className="text-base font-bold whitespace-nowrap">{referrerLabel} <span className={headerAccent}>Referrals</span></h1>
//             <div className="emp-dash__date-pill text-[10px] px-2 py-1">
//               <span>{serverStats.total} {referrerLabelPlural}</span>
//             </div>
//           </div>
//           <div className="relative flex-1">
//             <input type="text" placeholder={`Search ${referrerLabel.toLowerCase()}...`} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-3 pr-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white transition-all duration-300" />
//           </div>
//           <div className="flex items-center gap-2 flex-wrap">
//             <button onClick={() => setShowMobileFilters(!showMobileFilters)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
//               Filter {showMobileFilters ? "▲" : "▼"}
//             </button>
//             {hasActiveFilters && (
//               <button onClick={clearFilters} className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">Clear</button>
//             )}
//             <button onClick={() => navigate("/referral-bookings")} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">
//               Referred OP
//             </button>
//             <button onClick={handleOpenInactiveModal} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700">
//               Inactive
//             </button>
//             <button onClick={() => { setFormData(isDoctorTab ? { ...EMPTY_DOCTOR_FORM } : { ...EMPTY_CUSTOMER_FORM }); setEditingId(null); setEditingType(null); setShowForm(true); }} className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white ${addButtonBg} rounded-lg`}>
//               {referrerLabel}
//             </button>
//           </div>
//           {showMobileFilters && (
//             <div className="p-4 bg-white rounded-xl border border-gray-200 space-y-3">
//               <div>
//                 <label className="block text-xs font-medium text-gray-600 mb-1">Month</label>
//                 <input type="month" value={monthFilter} onChange={(e) => setMonthFilter(e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg bg-white" />
//               </div>
//               <div>
//                 <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
//                 <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg bg-white">
//                   <option value="active">Active</option>
//                 </select>
//               </div>
//             </div>
//           )}
//         </div>

//         {/* STATS */}
//         <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 mb-6">
//           <div className={`emp-dash__stat cursor-pointer hover:scale-105 transition-transform duration-200 ${activeCardFilter === "all" ? "ring-2 ring-blue-500/20 border-blue-400" : ""}`} onClick={() => handleCardClick("all")}>
//             <div className="emp-dash__stat-top">
//               <span className="emp-dash__stat-label">Total {referrerLabelPlural}</span>
//             </div>
//             <div className="emp-dash__stat-value">{stats.total}</div>
//             <div className="emp-dash__stat-meta">all records</div>
//           </div>

//           <div className={`emp-dash__stat cursor-pointer hover:scale-105 transition-transform duration-200 ${activeCardFilter === "active" ? "ring-2 ring-emerald-500/20 border-emerald-400" : ""}`} onClick={() => handleCardClick("active")}>
//             <div className="emp-dash__stat-top"><span className="emp-dash__stat-label">Active</span></div>
//             <div className="emp-dash__stat-value text-emerald-600">{stats.active}</div>
//             <div className="emp-dash__stat-meta">active referrals</div>
//           </div>

//           <div className={`emp-dash__stat cursor-pointer hover:scale-105 transition-transform duration-200 ${activeCardFilter === "inactive" ? "ring-2 ring-red-500/20 border-red-400" : ""}`} onClick={() => handleCardClick("inactive")}>
//             <div className="emp-dash__stat-top"><span className="emp-dash__stat-label">Inactive</span></div>
//             <div className="emp-dash__stat-value text-red-500">{stats.inactive}</div>
//             <div className="emp-dash__stat-meta">inactive referrals</div>
//           </div>
//         </div>

//         {/* TABLE + CARD VIEW */}
//         <div className="emp-dash__card relative -mx-2 sm:-mx-4 lg:-mx-6 !rounded-none">
//           {tableLoading && (
//             <div className="absolute top-2 right-3 z-20 flex items-center gap-1.5 rounded-full bg-white/90 border border-gray-200 px-2.5 py-1 shadow-sm">
//               <div className="h-3 w-3 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
//               <span className="text-[10px] font-semibold text-gray-500">Loading…</span>
//             </div>
//           )}
//           {serverStats.total === 0 && !loading && !tableLoading ? (
//             <div className="emp-dash__card-body py-12 text-center text-gray-500">
//               <p className="mb-1 text-sm font-semibold text-gray-800">No {referrerLabel.toLowerCase()} referrals found</p>
//               <button onClick={() => { setFormData(isDoctorTab ? { ...EMPTY_DOCTOR_FORM } : { ...EMPTY_CUSTOMER_FORM }); setEditingId(null); setEditingType(null); setShowForm(true); }} className={`px-4 py-2 text-xs font-semibold text-white ${addButtonBg} rounded-lg inline-flex items-center gap-1.5`}>
//                 Add {referrerLabel}
//               </button>
//             </div>
//           ) : totalRecords === 0 && !loading && !tableLoading ? (
//             <div className="emp-dash__card-body py-12 text-center text-gray-500">
//               <p className="mb-1 text-sm font-semibold text-gray-800">No matching records found</p>
//               <button onClick={clearFilters} className="px-4 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">Clear Filters</button>
//             </div>
//           ) : (
//             <>
//               {/* DESKTOP TABLE */}
//               <div className="hidden lg:block overflow-x-auto">
//                 <table className="emp-dash__table op-ref-table [&_tbody_td]:border-b [&_tbody_td]:border-slate-200">
//                   <thead>
//                     <tr>
//                       <th style={{ width: "40px", textAlign: "center", fontWeight: 700 }}>S.No</th>
//                       <th style={{ fontWeight: 700 }}>{referrerLabel}</th>
//                       <th style={{ fontWeight: 700 }}>Organisation</th>
//                       <th style={{ fontWeight: 700 }}>Phone</th>
//                       <th style={{ fontWeight: 700 }}>{isDoctorTab ? "Specialization" : "Address"}</th>
//                       <th style={{ textAlign: "center", fontWeight: 700 }}>Status</th>
//                       <th style={{ textAlign: "center", fontWeight: 700 }}>Onboard Date</th>
//                       <th style={{ textAlign: "right", fontWeight: 700 }}>Actions</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {currentReferrals.map((referral, idx) => {
//                       const name = isDoctorTab ? (referral.doctorName || "N/A") : (referral.customerName || "N/A");
//                       return (
//                         <tr key={referral._id} className="transition-colors hover:bg-slate-50/50">
//                           <td className="px-3 py-1 font-semibold text-center text-slate-500 text-[11px]">{indexOfFirstItem + idx + 1}</td>
//                           <td className="px-3 py-1">
//                             <div className="font-semibold text-slate-800 text-xs truncate">{name}</div>
//                           </td>
//                           <td className="px-3 py-1 whitespace-nowrap">
//                             <div className="text-xs font-medium text-slate-700">
//                               <span className="truncate max-w-[150px]">{isDoctorTab ? (referral.doctorOrganization || "N/A") : (referral.customerOrganization || "N/A")}</span>
//                             </div>
//                           </td>
//                           <td className="px-3 py-1 whitespace-nowrap">
//                             <span className="text-xs font-medium text-slate-700">{isDoctorTab ? (referral.doctorPhone || "N/A") : (referral.customerPhone || "N/A")}</span>
//                           </td>
//                           {isDoctorTab ? (
//                             <td className="px-3 py-1 whitespace-nowrap"><span className="text-xs font-medium text-slate-700">{referral.doctorSpecialization || "General"}</span></td>
//                           ) : (
//                             <td className="px-3 py-1 whitespace-nowrap"><span className="text-xs font-medium text-slate-700"><span className="truncate max-w-[150px]">{referral.customerAddress || "N/A"}</span></span></td>
//                           )}
//                           <td className="px-3 py-1 text-center whitespace-nowrap">
//                             <div className="flex justify-center">
//                               <StatusToggle isActive={referral.status === "active"} onToggle={(next) => handleStatusChange(referral, next ? "active" : "inactive")} size="md" />
//                             </div>
//                           </td>
//                           <td className="px-3 py-1 text-center whitespace-nowrap">
//                             <div className="font-semibold text-slate-700 text-[11px]">{formatDate(referral.onboardDate || referral.referralDate || referral.createdAt)}</div>
//                           </td>
//                           <td className="px-3 py-1 text-right whitespace-nowrap">
//                             <div className="flex items-center justify-end gap-1">
//                               <button
//                                 onClick={() => { setSelectedReferral(referral); setShowDetailModal(true); }}
//                                 className="p-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg cursor-pointer"
//                                 title="View Details"
//                               >
//                                 <FiEye className="w-3.5 h-3.5" />
//                               </button>
//                               <button
//                                 onClick={() => handleEdit(referral)}
//                                 className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg cursor-pointer"
//                                 title="Edit"
//                               >
//                                 <FiEdit2 className="w-3.5 h-3.5" />
//                               </button>
//                             </div>
//                           </td>
//                         </tr>
//                       );
//                     })}
//                   </tbody>
//                 </table>
//               </div>

//               {/* MOBILE CARD VIEW */}
//               <div className="lg:hidden p-3 space-y-3 bg-gray-50/50">
//                 {currentReferrals.map((referral) => {
//                   const name = isDoctorTab ? (referral.doctorName || "N/A") : (referral.customerName || "N/A");
//                   return (
//                     <div key={referral._id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
//                       <div className="flex items-center justify-between gap-2 p-3 border-b border-gray-100 bg-gradient-to-r from-blue-50/60 to-indigo-50/60">
//                         <div className="min-w-0 flex-1">
//                           <div className="font-bold text-slate-800 text-sm truncate">{name}</div>
//                           <div className="text-[11px] text-gray-500">{isDoctorTab ? (referral.doctorPhone || "N/A") : (referral.customerPhone || "N/A")}</div>
//                         </div>
//                         <StatusToggle
//                           isActive={referral.status === "active"}
//                           onToggle={(next) => handleStatusChange(referral, next ? "active" : "inactive")}
//                           size="sm"
//                         />
//                       </div>
//                       <div className="p-3 space-y-2.5">
//                         <div className="grid grid-cols-2 gap-2 text-[11px]">
//                           <div>
//                             <div className="text-[9px] font-bold uppercase text-gray-400">Organisation</div>
//                             <div className="font-semibold text-slate-700 truncate">{isDoctorTab ? (referral.doctorOrganization || "N/A") : (referral.customerOrganization || "N/A")}</div>
//                           </div>
//                           {isDoctorTab ? (
//                             <div>
//                               <div className="text-[9px] font-bold uppercase text-gray-400">Specialization</div>
//                               <div className="font-semibold text-slate-700 truncate">{referral.doctorSpecialization || "General"}</div>
//                             </div>
//                           ) : (
//                             <div>
//                               <div className="text-[9px] font-bold uppercase text-gray-400">Address</div>
//                               <div className="font-semibold text-slate-700 truncate">{referral.customerAddress || "N/A"}</div>
//                             </div>
//                           )}
//                         </div>
//                         {isDoctorTab && referral.doctorAddress && (
//                           <div className="text-[11px]">
//                             <div className="text-[9px] font-bold uppercase text-gray-400">Address</div>
//                             <div className="font-semibold text-slate-700 truncate">{referral.doctorAddress}</div>
//                           </div>
//                         )}

//                         <div className="grid grid-cols-4 gap-1.5 pt-2 border-t border-gray-100">
//                           <div className="text-center p-1.5 rounded-lg bg-blue-50 border border-blue-200">
//                             <div className="text-[8px] font-bold text-blue-600 uppercase">Service</div>
//                             <div className="text-[10px] font-extrabold text-blue-800">{formatCommission(referral.serviceCommission || referral.clinicCommission, referral.serviceCommissionType || referral.clinicCommissionType)}</div>
//                           </div>
//                           <div className="text-center p-1.5 rounded-lg bg-green-50 border border-green-200">
//                             <div className="text-[8px] font-bold text-green-600 uppercase">Pharm</div>
//                             <div className="text-[10px] font-extrabold text-green-800">{formatCommission(referral.pharmacyCommission, referral.pharmacyCommissionType)}</div>
//                           </div>
//                           <div className="text-center p-1.5 rounded-lg bg-purple-50 border border-purple-200">
//                             <div className="text-[8px] font-bold text-purple-600 uppercase">Lab</div>
//                             <div className="text-[10px] font-extrabold text-purple-800">{formatCommission(referral.labCommission, referral.labCommissionType)}</div>
//                           </div>
//                           <div className="text-center p-1.5 rounded-lg bg-amber-50 border border-amber-200">
//                             <div className="text-[8px] font-bold text-amber-600 uppercase">Fees</div>
//                             <div className="text-[10px] font-extrabold text-amber-800">{formatCommission(referral.feesCommission, referral.feesCommissionType)}</div>
//                           </div>
//                         </div>

//                         {(Number(referral.discountFees) > 0 || Number(referral.discountLab) > 0 || Number(referral.discountPharmacy) > 0) && (
//                           <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-100">
//                             {Number(referral.discountFees) > 0 ? (
//                               <div className="text-center p-1.5 rounded-lg bg-amber-50 border border-amber-200"><div className="text-[8px] font-bold text-amber-600 uppercase">Disc. Fees</div><div className="text-xs font-extrabold text-amber-800 whitespace-nowrap">{formatDiscount(referral.discountFees, referral.discountFeesType)}</div></div>
//                             ) : <div className="text-center p-1.5 rounded-lg bg-gray-50 border border-gray-200"><div className="text-[8px] font-bold text-gray-400 uppercase">Disc. Fees</div><div className="text-xs font-extrabold text-gray-400">-</div></div>}
//                             {Number(referral.discountLab) > 0 ? (
//                               <div className="text-center p-1.5 rounded-lg bg-purple-50 border border-purple-200"><div className="text-[8px] font-bold text-purple-600 uppercase">Disc. Lab</div><div className="text-xs font-extrabold text-purple-800 whitespace-nowrap">{formatDiscount(referral.discountLab, referral.discountLabType)}</div></div>
//                             ) : <div className="text-center p-1.5 rounded-lg bg-gray-50 border border-gray-200"><div className="text-[8px] font-bold text-gray-400 uppercase">Disc. Lab</div><div className="text-xs font-extrabold text-gray-400">-</div></div>}
//                             {Number(referral.discountPharmacy) > 0 ? (
//                               <div className="text-center p-1.5 rounded-lg bg-green-50 border border-green-200"><div className="text-[8px] font-bold text-green-600 uppercase">Disc. Pharm</div><div className="text-xs font-extrabold text-green-800 whitespace-nowrap">{formatDiscount(referral.discountPharmacy, referral.discountPharmacyType)}</div></div>
//                             ) : <div className="text-center p-1.5 rounded-lg bg-gray-50 border border-gray-200"><div className="text-[8px] font-bold text-gray-400 uppercase">Disc. Pharm</div><div className="text-xs font-extrabold text-gray-400">-</div></div>}
//                           </div>
//                         )}

//                         {referral.paymentQrImage && (
//                           <div className="flex items-center justify-between pt-2 border-t border-gray-100">
//                             <span className="text-[9px] font-bold uppercase text-gray-400">Payment QR</span>
//                             <button
//                               type="button"
//                               onClick={() => setQrPreview({ src: referral.paymentQrImage, title: `${name} - Payment QR` })}
//                               className="rounded-lg border border-gray-200 overflow-hidden bg-white"
//                             >
//                               <img src={qrSrc(referral.paymentQrImage)} alt="Payment QR" className="w-12 h-12 object-cover" />
//                             </button>
//                           </div>
//                         )}

//                         <div className="flex items-center justify-end text-[11px] pt-2 border-t border-gray-100">
//                           <div className="text-slate-600 font-medium">{formatDate(referral.onboardDate || referral.referralDate || referral.createdAt)}</div>
//                         </div>
//                         <div className="flex items-center justify-center gap-1.5 pt-2 border-t border-gray-100 flex-wrap">
//                           <button onClick={() => { setSelectedReferral(referral); setShowDetailModal(true); }} className="flex items-center gap-1 px-2.5 py-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg text-[10px] font-bold">
//                             <FiEye className="w-3.5 h-3.5" /> View
//                           </button>
//                           <button onClick={() => handleEdit(referral)} className="flex items-center gap-1 px-2.5 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg text-[10px] font-bold">
//                             <FiEdit2 className="w-3.5 h-3.5" /> Edit
//                           </button>
//                           <button onClick={() => handleDelete(referral._id)} className="flex items-center gap-1 px-2.5 py-1.5 bg-red-50 text-red-500 hover:bg-red-100 rounded-lg text-[10px] font-bold">
//                             Delete
//                           </button>
//                         </div>
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>

//               {/* PAGINATION */}
//               <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 border-t border-gray-200/50 bg-gray-50/30">
//                 <div className="flex flex-wrap items-center gap-3">
//                   <div className="flex items-center gap-2 text-xs text-gray-500">
//                     <span>Show</span>
//                     <select value={itemsPerPage} onChange={handleItemsPerPageChange} className="p-1 border border-gray-300 rounded-md bg-white text-gray-700">
//                       <option value={5}>5</option>
//                       <option value={10}>10</option>
//                       <option value={20}>20</option>
//                       <option value={50}>50</option>
//                     </select>
//                     <span>entries</span>
//                   </div>
//                   <div className="text-xs text-gray-500 font-medium">
//                     Showing <strong className="text-gray-800">{totalRecords === 0 ? 0 : indexOfFirstItem + 1} - {Math.min(indexOfLastItem, totalRecords)}</strong> of <strong className="text-gray-800">{totalRecords}</strong>
//                   </div>
//                 </div>
//                 <div className="flex items-center gap-1.5">
//                   <button onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1} className={`px-2.5 py-1 text-xs font-semibold border rounded-lg ${currentPage === 1 ? "text-gray-400 bg-gray-100 cursor-not-allowed" : "text-gray-700 bg-white hover:bg-gray-50"}`}>Prev</button>
//                   {getPageNumbers().map((page, index) => (
//                     <button key={index} onClick={() => (typeof page === "number" ? setCurrentPage(page) : null)} disabled={page === "..."} className={`px-3 py-1 text-xs font-semibold border rounded-lg min-w-[32px] ${page === "..." ? "text-gray-400 border-transparent" : currentPage === page ? "text-white bg-blue-600 border-blue-600" : "text-gray-700 bg-white hover:bg-gray-50 border-gray-300"}`}>{page}</button>
//                   ))}
//                   <button onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages || totalPages === 0} className={`px-2.5 py-1 text-xs font-semibold border rounded-lg ${currentPage === totalPages || totalPages === 0 ? "text-gray-400 bg-gray-100 cursor-not-allowed" : "text-gray-700 bg-white hover:bg-gray-50"}`}>Next</button>
//                 </div>
//               </div>
//             </>
//           )}
//         </div>

//         {/* ADD/EDIT FORM MODAL */}
//         {showForm && (
//           <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
//             <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-gray-200 relative max-h-[92vh] overflow-hidden flex flex-col">
//               <div className="flex items-center justify-between px-7 py-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
//                 <div className="flex items-center gap-4">
//                   <div className={`w-12 h-12 rounded-xl ${isDoctorTab ? "bg-purple-600" : "bg-indigo-600"} text-white flex items-center justify-center font-bold shadow-md`}>
//                     {isDoctorTab ? "D" : "C"}
//                   </div>
//                   <div>
//                     <h3 className="font-bold text-gray-900 text-lg">{editingType === (isDoctorTab ? "doctor" : "customer") ? `Edit ${referrerLabel} Referral` : `Add ${referrerLabel} Referral`}</h3>
//                   </div>
//                 </div>
//                 <button onClick={cancelForm} className="text-gray-400 hover:text-gray-600 p-2 rounded-lg hover:bg-gray-100">✕</button>
//               </div>

//               <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-7 py-6">
//                 <div className="space-y-6">
//                   {isDoctorTab && !editingId && (
//                     <div className="border rounded-xl p-4 bg-purple-50/40 border-purple-200">
//                       <div className="flex items-center justify-between flex-wrap gap-3">
//                         <label className="text-xs font-bold text-purple-700 uppercase tracking-wider">
//                           Do you want to add an in-house doctor?
//                         </label>
//                         <div className="flex items-center gap-2">
//                           <button type="button" onClick={() => handleInHouseToggle(true)} className={`px-4 py-1.5 rounded-lg text-xs font-bold border ${inHouseMode ? "bg-purple-600 text-white border-purple-600" : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"}`}>Yes</button>
//                           <button type="button" onClick={() => handleInHouseToggle(false)} className={`px-4 py-1.5 rounded-lg text-xs font-bold border ${!inHouseMode ? "bg-gray-700 text-white border-gray-700" : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"}`}>No</button>
//                         </div>
//                       </div>
//                       {inHouseMode && (
//                         <div className="mt-3">
//                           <select value={inHouseId} onChange={(e) => handleInHouseSelect(e.target.value)} disabled={inHouseLoading} className="w-full bg-white border border-purple-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 font-medium">
//                             <option value="">{inHouseLoading ? "Loading doctors..." : "-- Select In-House Doctor --"}</option>
//                             {inHouseDoctors.map((d) => (
//                               <option key={d._id || d.id} value={d._id || d.id}>{d.name || d.doctorName || "Doctor"}{d.specialization ? ` (${d.specialization})` : ""}</option>
//                             ))}
//                           </select>
//                           <p className="text-[11px] text-purple-700 mt-1.5">Name, specialization, phone etc. auto-fill honge. Commission aur discount manually enter karein.</p>
//                         </div>
//                       )}
//                     </div>
//                   )}

//                   <div>
//                     <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100">Basic Information</h4>
//                     {isDoctorTab ? (
//                       <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//                         <div>
//                           <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Doctor Name <span className="text-purple-600">*</span></label>
//                           <input type="text" name="doctorName" value={formData.doctorName || ""} onChange={handleInputChange} placeholder="Dr. Jane Smith" className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 font-medium" required />
//                         </div>
//                         <div>
//                           <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Organisation Name <span className="text-purple-600">*</span></label>
//                           <input type="text" name="doctorOrganization" value={formData.doctorOrganization || ""} onChange={handleInputChange} placeholder="City Hospital" className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 font-medium" required />
//                         </div>
//                         <div>
//                           <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Phone Number</label>
//                           <input type="tel" name="doctorPhone" value={formData.doctorPhone || ""} onChange={handleInputChange} placeholder="+91 9876543210" className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none font-medium" />
//                         </div>
//                         <div>
//                           <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Specialization</label>
//                           <input type="text" name="doctorSpecialization" value={formData.doctorSpecialization || ""} onChange={handleInputChange} placeholder="Cardiologist" className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none font-medium" />
//                         </div>
//                         <div className="md:col-span-2">
//                           <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Address</label>
//                           <input type="text" name="doctorAddress" value={formData.doctorAddress || ""} onChange={handleInputChange} placeholder="Clinic/Hospital full address" className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none font-medium" />
//                         </div>
//                       </div>
//                     ) : (
//                       <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//                         <div>
//                           <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Customer Name <span className="text-indigo-600">*</span></label>
//                           <input type="text" name="customerName" value={formData.customerName || ""} onChange={handleInputChange} placeholder="John Doe" className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-medium" required />
//                         </div>
//                         <div>
//                           <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Organisation Name</label>
//                           <input type="text" name="customerOrganization" value={formData.customerOrganization || ""} onChange={handleInputChange} placeholder="Organisation" className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none font-medium" />
//                         </div>
//                         <div>
//                           <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Phone Number <span className="text-indigo-600">*</span></label>
//                           <input type="tel" name="customerPhone" value={formData.customerPhone || ""} onChange={handleInputChange} placeholder="+91 9876543210" className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none font-medium" required />
//                         </div>
//                         <div>
//                           <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Address</label>
//                           <input type="text" name="customerAddress" value={formData.customerAddress || ""} onChange={handleInputChange} placeholder="Customer's address" className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none font-medium" />
//                         </div>
//                       </div>
//                     )}
//                   </div>

//                   {/* Special Offers */}
//                   <div className="border rounded-xl p-5 bg-amber-50/20 border-amber-200">
//                     <div className="flex items-center justify-between mb-4">
//                       <label className="text-xs font-bold text-amber-700 uppercase tracking-wider">Special Offers (Discount)</label>
//                     </div>
//                     <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
//                       {DISCOUNT_FIELDS.map((field) => {
//                         const borderColor = {
//                           amber: "border-amber-300 focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/20",
//                           purple: "border-purple-300 focus-within:border-purple-500 focus-within:ring-2 focus-within:ring-purple-500/20",
//                           green: "border-green-300 focus-within:border-green-500 focus-within:ring-2 focus-within:ring-green-500/20"
//                         }[field.color];
//                         const selectColor = {
//                           amber: "bg-amber-50 text-amber-800 border-amber-300",
//                           purple: "bg-purple-50 text-purple-800 border-purple-300",
//                           green: "bg-green-50 text-green-800 border-green-300"
//                         }[field.color];
//                         const labelColor = {
//                           amber: "text-amber-700",
//                           purple: "text-purple-700",
//                           green: "text-green-700"
//                         }[field.color];

//                         return (
//                           <div key={field.key}>
//                             <label className={`block text-[10px] font-bold mb-1.5 ${labelColor} uppercase tracking-wider`}>
//                               {field.label}
//                             </label>
//                             <div className={`flex items-stretch w-full bg-white border rounded-lg overflow-hidden ${borderColor}`}>
//                               <input
//                                 type="number"
//                                 name={field.key}
//                                 value={formData[field.key] || ""}
//                                 onChange={handleInputChange}
//                                 placeholder="0"
//                                 min="0"
//                                 className="flex-1 min-w-0 px-2.5 py-2.5 text-sm font-semibold bg-transparent focus:outline-none"
//                                 style={{ border: "none" }}
//                               />
//                               <div className={`w-[48px] shrink-0 flex items-center justify-center border-l ${selectColor}`}>
//                                 <select
//                                   name={field.typeKey}
//                                   value={formData[field.typeKey] || "%"}
//                                   onChange={handleInputChange}
//                                   className="w-full h-full bg-transparent border-0 text-xs font-bold text-center cursor-pointer focus:outline-none"
//                                   style={{ appearance: "none", WebkitAppearance: "none", MozAppearance: "none", textAlignLast: "center", padding: 0 }}
//                                 >
//                                   {DISCOUNT_UNIT_OPTIONS.map((opt) => (
//                                     <option key={opt.value} value={opt.value}>{opt.label}</option>
//                                   ))}
//                                 </select>
//                               </div>
//                             </div>
//                           </div>
//                         );
//                       })}
//                     </div>

//                     {(Number(formData.discountFees) > 0 || Number(formData.discountLab) > 0 || Number(formData.discountPharmacy) > 0) && (
//                       <div className="mt-3 p-3 bg-white rounded-lg border border-amber-200 flex items-center justify-between flex-wrap gap-2">
//                         <span className="text-sm font-semibold text-amber-800">Discount Applied</span>
//                         <span className="text-base font-extrabold text-amber-900 flex flex-wrap gap-2">
//                           {Number(formData.discountFees) > 0 ? <span>Fees: {formatDiscount(formData.discountFees, formData.discountFeesType)}</span> : ""}
//                           {Number(formData.discountLab) > 0 ? <span>Lab: {formatDiscount(formData.discountLab, formData.discountLabType)}</span> : ""}
//                           {Number(formData.discountPharmacy) > 0 ? <span>Pharmacy: {formatDiscount(formData.discountPharmacy, formData.discountPharmacyType)}</span> : ""}
//                         </span>
//                       </div>
//                     )}
//                   </div>

//                   {/* Consultant Fee */}
//                   <div>
//                     <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100">Consultant Fee</h4>
//                     <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
//                       {COMMISSION_FIELDS.map((field) => {
//                         const borderColor = {
//                           blue: "border-blue-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20",
//                           green: "border-green-300 focus-within:border-green-500 focus-within:ring-2 focus-within:ring-green-500/20",
//                           purple: "border-purple-300 focus-within:border-purple-500 focus-within:ring-2 focus-within:ring-purple-500/20",
//                           amber: "border-amber-300 focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/20"
//                         }[field.color];
//                         const selectColor = {
//                           blue: "bg-blue-50 text-blue-800 border-blue-300",
//                           green: "bg-green-50 text-green-800 border-green-300",
//                           purple: "bg-purple-50 text-purple-800 border-purple-300",
//                           amber: "bg-amber-50 text-amber-800 border-amber-300"
//                         }[field.color];
//                         const labelColor = {
//                           blue: "text-blue-700",
//                           green: "text-green-700",
//                           purple: "text-purple-700",
//                           amber: "text-amber-700"
//                         }[field.color];

//                         return (
//                           <div key={field.key}>
//                             <label className={`block text-[10px] font-bold mb-1.5 ${labelColor} uppercase tracking-wider`}>
//                               {field.label}
//                             </label>
//                             <div className={`flex items-stretch w-full bg-white border rounded-lg overflow-hidden ${borderColor}`}>
//                               <input
//                                 type="number"
//                                 name={field.key}
//                                 value={formData[field.key] || ""}
//                                 onChange={handleInputChange}
//                                 placeholder="0"
//                                 min="0"
//                                 className="flex-1 min-w-0 px-2.5 py-2.5 text-sm font-semibold bg-transparent focus:outline-none"
//                                 style={{ border: "none" }}
//                               />
//                               <div className={`w-[48px] shrink-0 flex items-center justify-center border-l ${selectColor}`}>
//                                 <select
//                                   name={field.typeKey}
//                                   value={formData[field.typeKey] || "%"}
//                                   onChange={handleInputChange}
//                                   className="w-full h-full bg-transparent border-0 text-xs font-bold text-center cursor-pointer focus:outline-none"
//                                   style={{ appearance: "none", WebkitAppearance: "none", MozAppearance: "none", textAlignLast: "center", padding: 0 }}
//                                 >
//                                   {COMMISSION_TYPE_OPTIONS.map((opt) => (
//                                     <option key={opt.value} value={opt.value}>{opt.label}</option>
//                                   ))}
//                                 </select>
//                               </div>
//                             </div>
//                           </div>
//                         );
//                       })}
//                     </div>
//                   </div>

//                   {/* Additional Details */}
//                   <div>
//                     <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100">Additional Details</h4>
//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//                       <div>
//                         <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Onboard Date</label>
//                         <input type="date" name="onboardDate" value={formData.onboardDate || ""} onChange={handleInputChange} className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none font-medium" />
//                       </div>
//                       <div>
//                         <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Status</label>
//                         <div className="flex items-center gap-3 h-[42px]">
//                           <StatusToggle
//                             isActive={formData.status === "active"}
//                             onToggle={(next) => setFormData((prev) => ({ ...prev, status: next ? "active" : "inactive" }))}
//                             size="md"
//                           />
//                           <span className={`text-sm font-semibold ${formData.status === "active" ? "text-blue-600" : "text-gray-500"}`}>
//                             {formData.status === "active" ? "Active" : "Inactive"}
//                           </span>
//                         </div>
//                       </div>
//                     </div>
//                   </div>

//                   {/* Payment QR */}
//                   <div>
//                     <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100">Payment QR / Card Image</h4>
//                     <div className="flex flex-col sm:flex-row items-start gap-4">
//                       {formData.paymentQrImage ? (
//                         <button
//                           type="button"
//                           onClick={() => setQrPreview({ src: formData.paymentQrImage, title: "Payment QR / Card" })}
//                           className="w-28 h-28 rounded-xl border border-gray-200 overflow-hidden bg-white shadow-sm flex-shrink-0"
//                           title="Click to enlarge"
//                         >
//                           <img src={qrSrc(formData.paymentQrImage)} alt="Payment QR" className="w-full h-full object-cover" />
//                         </button>
//                       ) : (
//                         <div className="w-28 h-28 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 flex flex-col items-center justify-center text-gray-400 flex-shrink-0">
//                           <span className="text-[10px] font-semibold">No image</span>
//                         </div>
//                       )}
//                       <div className="flex-1 min-w-0">
//                         <p className="text-xs text-gray-500 mb-2">
//                           Upload the {referrerLabel.toLowerCase()}'s payment QR code or card image (JPG, PNG or WEBP, up to 8 MB).
//                           <span className="ml-1 text-indigo-600 font-medium">A crop popup will open so you can adjust the image.</span>
//                         </p>
//                         <div className="flex flex-wrap items-center gap-2">
//                           <label className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white cursor-pointer shadow-sm ${addButtonBg} ${qrUploading ? "opacity-60 pointer-events-none" : ""}`}>
//                             {qrUploading ? "Processing..." : formData.paymentQrImage ? "Replace Image" : "Upload & Crop"}
//                             <input type="file" accept="image/*" onChange={handleQrUpload} className="hidden" />
//                           </label>
//                           {formData.paymentQrImage && (
//                             <button
//                               type="button"
//                               onClick={() => { setQrFile(null); setFormData((prev) => ({ ...prev, paymentQrImage: "" })); }}
//                               className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-red-600 bg-red-50 border border-red-200 hover:bg-red-100"
//                             >
//                               Remove
//                             </button>
//                           )}
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               </form>

//               <div className="flex items-center justify-end gap-3 px-7 py-4 border-t border-gray-100 bg-gray-50">
//                 <button type="button" onClick={cancelForm} className="px-5 py-2.5 rounded-lg text-sm font-bold bg-white hover:bg-gray-100 text-gray-700 border border-gray-300">Cancel</button>
//                 <button type="submit" onClick={handleSubmit} disabled={submitting} className={`px-6 py-2.5 rounded-lg text-sm font-bold ${addButtonBg} text-white shadow-sm flex items-center gap-2 disabled:opacity-50`}>
//                   {submitting ? "Saving..." : editingType === (isDoctorTab ? "doctor" : "customer") ? `Update ${referrerLabel}` : `Add ${referrerLabel}`}
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* DETAIL MODAL */}
//         {showDetailModal && selectedReferral && (
//           <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
//             <div className="bg-white rounded-2xl max-w-lg w-full p-6 md:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
//               <div className="flex items-center justify-between pb-4 border-b border-gray-100">
//                 <div className="flex items-center gap-3">
//                   <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold">R</div>
//                   <div>
//                     <h3 className="font-bold text-gray-900 text-base">{referrerLabel} Referral Details</h3>
//                   </div>
//                 </div>
//                 <button onClick={() => { setShowDetailModal(false); setSelectedReferral(null); }} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100">✕</button>
//               </div>
//               <div className="my-5 bg-gray-50 p-5 rounded-xl border border-gray-200 space-y-4">
//                 <div className="flex items-center gap-3.5 pb-3 border-b border-gray-200">
//                   <div className="min-w-0 flex-1">
//                     <div className="text-base font-bold text-gray-900 truncate">{isDoctorTab ? selectedReferral.doctorName : selectedReferral.customerName}</div>
//                     <div className="text-xs text-gray-500 mt-0.5">
//                       {isDoctorTab ? `${selectedReferral.doctorOrganization || "N/A"} • ${selectedReferral.doctorPhone || "N/A"}` : `${selectedReferral.customerPhone || "N/A"}`}
//                     </div>
//                   </div>
//                 </div>

//                 {(selectedReferral.doctorAddress || selectedReferral.customerAddress) && (
//                   <div>
//                     <div className="text-[10px] font-bold uppercase text-gray-400">Address</div>
//                     <div className="text-xs font-medium text-gray-700 mt-0.5">{isDoctorTab ? selectedReferral.doctorAddress : selectedReferral.customerAddress}</div>
//                   </div>
//                 )}

//                 {isDoctorTab && selectedReferral.doctorSpecialization && (
//                   <div>
//                     <div className="text-[10px] font-bold uppercase text-gray-400">Specialization</div>
//                     <div className="text-xs font-medium text-gray-700 mt-0.5">{selectedReferral.doctorSpecialization}</div>
//                   </div>
//                 )}

//                 <div className="pt-2 border-t border-gray-200">
//                   <div className="text-[10px] font-bold uppercase text-gray-400">Consultant Fee</div>
//                   <div className="grid grid-cols-4 gap-2 mt-1">
//                     <div className="bg-blue-50 p-2 rounded-lg text-center border border-blue-100">
//                       <div className="text-[9px] text-blue-600 font-bold">Service</div>
//                       <div className="text-xs font-extrabold text-blue-900">{formatCommission(selectedReferral.serviceCommission || selectedReferral.clinicCommission, selectedReferral.serviceCommissionType || selectedReferral.clinicCommissionType)}</div>
//                     </div>
//                     <div className="bg-green-50 p-2 rounded-lg text-center border border-green-100">
//                       <div className="text-[9px] text-green-600 font-bold">Pharmacy</div>
//                       <div className="text-xs font-extrabold text-green-900">{formatCommission(selectedReferral.pharmacyCommission, selectedReferral.pharmacyCommissionType)}</div>
//                     </div>
//                     <div className="bg-purple-50 p-2 rounded-lg text-center border border-purple-100">
//                       <div className="text-[9px] text-purple-600 font-bold">Lab</div>
//                       <div className="text-xs font-extrabold text-purple-900">{formatCommission(selectedReferral.labCommission, selectedReferral.labCommissionType)}</div>
//                     </div>
//                     <div className="bg-amber-50 p-2 rounded-lg text-center border border-amber-100">
//                       <div className="text-[9px] text-amber-600 font-bold">Fees</div>
//                       <div className="text-xs font-extrabold text-amber-900">{formatCommission(selectedReferral.feesCommission, selectedReferral.feesCommissionType)}</div>
//                     </div>
//                   </div>
//                 </div>

//                 {(Number(selectedReferral.discountFees) > 0 || Number(selectedReferral.discountLab) > 0 || Number(selectedReferral.discountPharmacy) > 0) && (
//                   <div className="pt-2 border-t border-gray-200">
//                     <div className="text-[10px] font-bold uppercase text-gray-400">Special Offers (Discount)</div>
//                     <div className="grid grid-cols-3 gap-2 mt-1">
//                       {Number(selectedReferral.discountFees) > 0 && <div className="bg-amber-50 p-2 rounded-lg text-center border border-amber-100"><div className="text-[9px] text-amber-700 font-bold">Fees</div><div className="text-sm font-extrabold text-amber-900">{formatDiscount(selectedReferral.discountFees, selectedReferral.discountFeesType)}</div></div>}
//                       {Number(selectedReferral.discountLab) > 0 && <div className="bg-purple-50 p-2 rounded-lg text-center border border-purple-100"><div className="text-[9px] text-purple-700 font-bold">Lab</div><div className="text-sm font-extrabold text-purple-900">{formatDiscount(selectedReferral.discountLab, selectedReferral.discountLabType)}</div></div>}
//                       {Number(selectedReferral.discountPharmacy) > 0 && <div className="bg-green-50 p-2 rounded-lg text-center border border-green-100"><div className="text-[9px] text-green-700 font-bold">Pharmacy</div><div className="text-sm font-extrabold text-green-900">{formatDiscount(selectedReferral.discountPharmacy, selectedReferral.discountPharmacyType)}</div></div>}
//                     </div>
//                   </div>
//                 )}

//                 <div className="pt-2 border-t border-gray-200">
//                   <div className="text-[10px] font-bold uppercase text-gray-400">OP Metrics</div>
//                   <div className="grid grid-cols-2 gap-2 mt-1">
//                     <div className="bg-indigo-50 p-2 rounded-lg text-center border border-indigo-100"><div className="text-[9px] text-indigo-600 font-bold">OP Count</div><div className="text-sm font-extrabold text-indigo-900">{getReferralMetrics(selectedReferral).opCount}</div></div>
//                     <div className="bg-emerald-50 p-2 rounded-lg text-center border border-emerald-100"><div className="text-[9px] text-emerald-600 font-bold">Revenue</div><div className="text-sm font-extrabold text-emerald-900">₹{getReferralMetrics(selectedReferral).revenue.toLocaleString()}</div></div>
//                   </div>
//                 </div>

//                 {selectedReferral.paymentQrImage && (
//                   <div className="pt-2 border-t border-gray-200">
//                     <div className="text-[10px] font-bold uppercase text-gray-400">Payment QR / Card</div>
//                     <button
//                       type="button"
//                       onClick={() => setQrPreview({ src: selectedReferral.paymentQrImage, title: `${isDoctorTab ? selectedReferral.doctorName : selectedReferral.customerName} - Payment QR` })}
//                       className="mt-2 block w-full rounded-xl border border-gray-200 bg-white overflow-hidden hover:shadow-md transition-shadow"
//                       title="Click to enlarge"
//                     >
//                       <img src={qrSrc(selectedReferral.paymentQrImage)} alt="Payment QR" className="w-full max-h-64 object-contain" />
//                     </button>
//                   </div>
//                 )}

//                 <div className="pt-2 border-t border-gray-200">
//                   <div className="text-[10px] font-bold uppercase text-gray-400">Onboard Date</div>
//                   <div className="text-xs font-medium text-gray-700 mt-0.5">{formatDate(selectedReferral.onboardDate || selectedReferral.referralDate || selectedReferral.createdAt)}</div>
//                 </div>

//                 {selectedReferral.referralNotes && (
//                   <div className="pt-2 border-t border-gray-200">
//                     <div className="text-[10px] font-bold uppercase text-gray-400">Notes</div>
//                     <div className="text-xs font-medium text-gray-700 mt-0.5 p-2 bg-white rounded-lg border border-gray-200">{selectedReferral.referralNotes}</div>
//                   </div>
//                 )}
//               </div>
//               <div className="flex items-center justify-end gap-2.5 mt-4">
//                 <button onClick={() => { setShowDetailModal(false); setSelectedReferral(null); }} className="px-4 py-2 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white">Close</button>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* PAYMENT QR PREVIEW */}
//         {qrPreview && (
//           <div
//             className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-[100000] flex items-center justify-center p-4"
//             onClick={() => setQrPreview(null)}
//           >
//             <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-4" onClick={(e) => e.stopPropagation()}>
//               <div className="flex items-center justify-between mb-3">
//                 <h3 className="font-bold text-gray-900 text-sm truncate">{qrPreview.title}</h3>
//                 <button onClick={() => setQrPreview(null)} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100">✕</button>
//               </div>
//               <img src={qrSrc(qrPreview.src)} alt="Payment QR" className="w-full max-h-[70vh] object-contain rounded-lg border border-gray-100" />
//               <div className="flex justify-end gap-2 mt-3">
//                 <a href={qrSrc(qrPreview.src)} download="payment-qr.jpg" className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700">Download</a>
//                 <button onClick={() => setQrPreview(null)} className="px-4 py-2 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white">Close</button>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* INACTIVE REFERRALS MODAL */}
//         {showInactiveModal && (
//           <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-[100000] flex items-center justify-center p-4">
//             <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col">
//               <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-red-50">
//                 <div className="flex items-center gap-3">
//                   <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center font-bold">I</div>
//                   <div>
//                     <h3 className="font-bold text-gray-900 text-lg">Inactive {referrerLabelPlural}</h3>
//                     <p className="text-xs text-gray-600">Click on any referral to activate it</p>
//                   </div>
//                 </div>
//                 <button onClick={() => setShowInactiveModal(false)} className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-100">✕</button>
//               </div>

//               <div className="flex-1 overflow-y-auto p-6">
//                 {inactiveLoading ? (
//                   <div className="flex items-center justify-center py-12">
//                     <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-600"></div>
//                     <span className="ml-3 text-gray-600">Loading inactive referrals...</span>
//                   </div>
//                 ) : inactiveReferrals.length === 0 ? (
//                   <div className="text-center py-12 text-gray-500">
//                     <p className="text-lg font-semibold">No inactive {referrerLabelPlural.toLowerCase()} found</p>
//                   </div>
//                 ) : (
//                   <div className="overflow-x-auto">
//                     <table className="w-full">
//                       <thead>
//                         <tr className="border-b border-gray-200">
//                           <th className="px-4 py-1 text-left text-xs font-bold text-gray-600 uppercase">S.No</th>
//                           <th className="px-4 py-1 text-left text-xs font-bold text-gray-600 uppercase">{referrerLabel}</th>
//                           <th className="px-4 py-1 text-left text-xs font-bold text-gray-600 uppercase">Organisation</th>
//                           <th className="px-4 py-1 text-left text-xs font-bold text-gray-600 uppercase">Phone</th>
//                           <th className="px-4 py-1 text-left text-xs font-bold text-gray-600 uppercase">{isDoctorTab ? "Specialization" : "Address"}</th>
//                           <th className="px-4 py-1 text-center text-xs font-bold text-gray-600 uppercase">Commission</th>
//                           <th className="px-4 py-1 text-center text-xs font-bold text-gray-600 uppercase">Action</th>
//                         </tr>
//                       </thead>
//                       <tbody>
//                         {inactiveReferrals.map((referral, idx) => {
//                           const name = isDoctorTab ? (referral.doctorName || "N/A") : (referral.customerName || "N/A");
//                           return (
//                             <tr key={referral._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
//                               <td className="px-4 py-1 text-sm text-gray-600">{idx + 1}</td>
//                               <td className="px-4 py-1">
//                                 <span className="font-semibold text-gray-800 text-sm">{name}</span>
//                               </td>
//                               <td className="px-4 py-1 text-sm text-gray-700">
//                                 {isDoctorTab ? (referral.doctorOrganization || "N/A") : (referral.customerOrganization || "N/A")}
//                               </td>
//                               <td className="px-4 py-1 text-sm text-gray-700">
//                                 {isDoctorTab ? (referral.doctorPhone || "N/A") : (referral.customerPhone || "N/A")}
//                               </td>
//                               <td className="px-4 py-1 text-sm text-gray-700">
//                                 {isDoctorTab ? (referral.doctorSpecialization || "General") : (referral.customerAddress || "N/A")}
//                               </td>
//                               <td className="px-4 py-1 text-center">
//                                 <div className="flex flex-col gap-1 text-xs">
//                                   <span className="text-blue-600 font-semibold">
//                                     Service: {formatCommission(referral.serviceCommission || referral.clinicCommission, referral.serviceCommissionType || referral.clinicCommissionType)}
//                                   </span>
//                                   <span className="text-green-600 font-semibold">
//                                     Pharmacy: {formatCommission(referral.pharmacyCommission, referral.pharmacyCommissionType)}
//                                   </span>
//                                 </div>
//                               </td>
//                               <td className="px-4 py-1 text-center">
//                                 <div className="flex justify-center">
//                                   <StatusToggle
//                                     isActive={false}
//                                     onToggle={(next) => {
//                                       if (next) handleActivateFromModal(referral);
//                                     }}
//                                     size="md"
//                                   />
//                                 </div>
//                               </td>
//                             </tr>
//                           );
//                         })}
//                       </tbody>
//                     </table>
//                   </div>
//                 )}
//               </div>

//               <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end">
//                 <button
//                   onClick={() => setShowInactiveModal(false)}
//                   className="px-5 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold rounded-full text-sm"
//                 >
//                   Close
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* CROP MODAL */}
//         {showCropModal && cropImageSrc && (
//           <CropModal
//             imageSrc={cropImageSrc}
//             onCrop={handleCropConfirm}
//             onCancel={handleCropCancel}
//           />
//         )}
//       </main>
//     </div>
//   );
// }



// ReferralManagement.js — full file, client-scoped
import React, { useState, useEffect, useMemo, useRef } from "react";
import api from "../utils/api";
import { useNavigate } from "react-router-dom";
import { FiEye, FiEdit2 } from "react-icons/fi";
import "./EmployeeDashboard.css";
import "./EmployeeLeaves.css";

// ✅ BASE URLs — switch to http://localhost:5001/api for local
const BASE_API = "https://api.timelyhealth.in/api";
const API_BASE_URL = `${BASE_API}/referralcontacts`;

const STATUS_OPTIONS = ["active", "inactive"];
const DISCOUNT_UNIT_OPTIONS = [
  { value: "%", label: "%" },
  { value: "₹", label: "₹" },
];
const COMMISSION_TYPE_OPTIONS = [
  { value: "%", label: "%" },
  { value: "₹", label: "₹" },
];

const EMPTY_DOCTOR_FORM = {
  referralType: "doctor",
  doctorName: "",
  doctorOrganization: "",
  doctorPhone: "",
  doctorSpecialization: "",
  doctorAddress: "",
  serviceCommission: "",
  serviceCommissionType: "%",
  pharmacyCommission: "",
  pharmacyCommissionType: "%",
  labCommission: "",
  labCommissionType: "%",
  feesCommission: "",
  feesCommissionType: "%",
  totalCommission: "",
  services: [],
  onboardDate: "",
  referralNotes: "",
  status: "active",
  discountFees: "",
  discountFeesType: "%",
  discountLab: "",
  discountLabType: "%",
  discountPharmacy: "",
  discountPharmacyType: "%",
  paymentQrImage: "",
};

const EMPTY_CUSTOMER_FORM = {
  referralType: "customer",
  customerName: "",
  customerOrganization: "",
  customerPhone: "",
  customerAddress: "",
  serviceCommission: "",
  serviceCommissionType: "%",
  pharmacyCommission: "",
  pharmacyCommissionType: "%",
  labCommission: "",
  labCommissionType: "%",
  feesCommission: "",
  feesCommissionType: "%",
  totalCommission: "",
  services: [],
  onboardDate: "",
  referralNotes: "",
  status: "active",
  discountFees: "",
  discountFeesType: "%",
  discountLab: "",
  discountLabType: "%",
  discountPharmacy: "",
  discountPharmacyType: "%",
  paymentQrImage: "",
};

const COMMISSION_FIELDS = [
  { key: "serviceCommission", typeKey: "serviceCommissionType", label: "Service", color: "blue" },
  { key: "pharmacyCommission", typeKey: "pharmacyCommissionType", label: "Pharmacy", color: "green" },
  { key: "labCommission", typeKey: "labCommissionType", label: "Lab", color: "purple" },
  { key: "feesCommission", typeKey: "feesCommissionType", label: "Fees", color: "amber" },
];

const DISCOUNT_FIELDS = [
  { key: "discountFees", typeKey: "discountFeesType", label: "Fees", color: "amber" },
  { key: "discountLab", typeKey: "discountLabType", label: "Lab", color: "purple" },
  { key: "discountPharmacy", typeKey: "discountPharmacyType", label: "Pharmacy", color: "green" },
];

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
  if (typeof val === "object") {
    return val.doctorName || val.customerName || val.name || "";
  }
  return "";
};

const detectCategory = (svc) => {
  if (!svc) return "service";
  const raw = (svc.category || svc.serviceCategory || svc.type || svc.serviceType || svc.department || "")
    .toString()
    .toLowerCase();
  if (raw.includes("pharm") || raw.includes("medic")) return "pharmacy";
  if (raw.includes("lab") || raw.includes("test") || raw.includes("diagnos")) return "lab";
  return "service";
};

const getCommissionValue = (referrer, category) => {
  if (!referrer) return { value: 0, type: "%" };
  if (category === "pharmacy") {
    return {
      value: parseFloat(referrer.pharmacyCommission) || 0,
      type: referrer.pharmacyCommissionType || "%",
    };
  }
  if (category === "lab") {
    return {
      value: parseFloat(referrer.labCommission) || 0,
      type: referrer.labCommissionType || "%",
    };
  }
  return {
    value: parseFloat(referrer.serviceCommission) || 0,
    type: referrer.serviceCommissionType || "%",
  };
};

const getServiceReferrerPayable = (referrer, booking) => {
  if (!referrer || !booking) return 0;
  const rawServices =
    (Array.isArray(booking.services) && booking.services.length > 0 && booking.services) ||
    (Array.isArray(booking.serviceItems) && booking.serviceItems.length > 0 && booking.serviceItems) ||
    (Array.isArray(booking.selectedServices) && booking.selectedServices.length > 0 && booking.selectedServices) ||
    [];
  if (rawServices.length > 0) {
    let total = 0;
    rawServices.forEach((svc) => {
      const price = Number(svc.price) || Number(svc.amount) || Number(svc.fee) || Number(svc.rate) || 0;
      const category = detectCategory(svc);
      const { value, type } = getCommissionValue(referrer, category);
      total += type === "₹" ? value : (price * value) / 100;
    });
    return Math.round(total);
  }
  const totalAmount = Number(booking.finalPayable) || Number(booking.totalAmount) || 0;
  if (totalAmount > 0) {
    const { value, type } = getCommissionValue(referrer, "service");
    return Math.round(type === "₹" ? value : (totalAmount * value) / 100);
  }
  return 0;
};

const FILE_BASE = "https://api.timelyhealth.in";
const qrSrc = (v) => {
  if (!v) return "";
  if (/^(data:|blob:|https?:)/i.test(v)) return v;
  return `${FILE_BASE}${v.startsWith("/") ? "" : "/"}${v}`;
};

const compressImageToFile = (file, maxSize = 900, quality = 0.82) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Invalid image file"));
    };
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (blob) =>
          blob
            ? resolve(new File([blob], "payment-qr.jpg", { type: "image/jpeg" }))
            : reject(new Error("Could not process image")),
        "image/jpeg",
        quality
      );
    };
    img.src = url;
  });

const formatDiscount = (value, type) => {
  if (!value) return "";
  const t = type || "%";
  return t === "₹" ? `₹${value}` : `${value}%`;
};

const formatCommission = (value, type) => {
  if (!value && value !== 0) return "0%";
  const t = type || "%";
  return t === "₹" ? `₹${value}` : `${value}%`;
};

// ==================== CROP MODAL ====================
function CropModal({ imageSrc, onCrop, onCancel }) {
  const containerRef = useRef(null);
  const [imgEl, setImgEl] = useState(null);
  const [containerSize, setContainerSize] = useState({ w: 500, h: 400 });
  const [displayScale, setDisplayScale] = useState(1);
  const [crop, setCrop] = useState({ x: 0, y: 0, w: 200, h: 200 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ mx: 0, my: 0, x: 0, y: 0, w: 0, h: 0 });
  const [dragType, setDragType] = useState("move");
  const [lockAspect, setLockAspect] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [cropProcessing, setCropProcessing] = useState(false);

  useEffect(() => {
    if (!imageSrc) return;
    const img = new Image();
    img.onload = () => {
      setImgEl(img);
      const maxW = Math.min(520, window.innerWidth - 96);
      const maxH = Math.min(400, window.innerHeight - 260);
      const scale = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight, 1);
      const dw = Math.round(img.naturalWidth * scale);
      const dh = Math.round(img.naturalHeight * scale);
      setDisplayScale(scale);
      setContainerSize({ w: dw, h: dh });
      const size = Math.round(Math.min(dw, dh) * 0.82);
      setCrop({
        x: Math.round((dw - size) / 2),
        y: Math.round((dh - size) / 2),
        w: size,
        h: size,
      });
      setLoaded(true);
    };
    img.src = imageSrc;
  }, [imageSrc]);

  const getHandle = (pos, c) => {
    const hs = 10;
    if (Math.abs(pos.x - c.x) <= hs && Math.abs(pos.y - c.y) <= hs) return "nw";
    if (Math.abs(pos.x - (c.x + c.w)) <= hs && Math.abs(pos.y - c.y) <= hs) return "ne";
    if (Math.abs(pos.x - c.x) <= hs && Math.abs(pos.y - (c.y + c.h)) <= hs) return "sw";
    if (Math.abs(pos.x - (c.x + c.w)) <= hs && Math.abs(pos.y - (c.y + c.h)) <= hs) return "se";
    if (pos.x > c.x + hs && pos.x < c.x + c.w - hs && pos.y > c.y + hs && pos.y < c.y + c.h - hs) return "move";
    return null;
  };

  const getEventPos = (e) => {
    const el = containerRef.current;
    if (!el) return { x: 0, y: 0 };
    const rect = el.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const getCursorForHandle = (type) => {
    if (!type) return "default";
    if (type === "move") return "grab";
    if (type === "nw" || type === "se") return "nwse-resize";
    if (type === "ne" || type === "sw") return "nesw-resize";
    return "default";
  };

  const handleMouseDown = (e) => {
    e.preventDefault();
    const pos = getEventPos(e);
    const type = getHandle(pos, crop);
    if (!type) return;
    setDragType(type);
    setDragStart({ mx: pos.x, my: pos.y, ...crop });
    setDragging(true);
  };

  useEffect(() => {
    if (!dragging) return;
    const { w: dw, h: dh } = containerSize;
    const handleMove = (e) => {
      if (e.cancelable) e.preventDefault();
      const pos = getEventPos(e);
      const dx = pos.x - dragStart.mx;
      const dy = pos.y - dragStart.my;
      const { x: ox, y: oy, w: ow, h: oh } = dragStart;
      setCrop(() => {
        let nx = ox, ny = oy, nw = ow, nh = oh;
        if (dragType === "move") {
          nx = Math.max(0, Math.min(dw - ow, ox + dx));
          ny = Math.max(0, Math.min(dh - oh, oy + dy));
        } else if (dragType === "se") {
          nw = Math.max(20, Math.min(dw - ox, ow + dx));
          nh = lockAspect ? nw : Math.max(20, Math.min(dh - oy, oh + dy));
        } else if (dragType === "sw") {
          nw = Math.max(20, ow - dx);
          nh = lockAspect ? nw : Math.max(20, Math.min(dh - oy, oh + dy));
          nx = Math.max(0, ox + ow - nw);
        } else if (dragType === "ne") {
          nw = Math.max(20, Math.min(dw - ox, ow + dx));
          nh = lockAspect ? nw : Math.max(20, oh - dy);
          ny = lockAspect ? Math.max(0, oy + oh - nw) : Math.max(0, oy + oh - nh);
        } else if (dragType === "nw") {
          nw = Math.max(20, ow - dx);
          nh = lockAspect ? nw : Math.max(20, oh - dy);
          nx = Math.max(0, ox + ow - nw);
          ny = Math.max(0, oy + oh - nh);
        }
        if (nx + nw > dw) nw = dw - nx;
        if (ny + nh > dh) nh = dh - ny;
        if (nx < 0) { nw += nx; nx = 0; }
        if (ny < 0) { nh += ny; ny = 0; }
        return {
          x: Math.round(nx),
          y: Math.round(ny),
          w: Math.max(20, Math.round(nw)),
          h: Math.max(20, Math.round(nh)),
        };
      });
    };
    const handleUp = () => setDragging(false);
    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseup", handleUp);
    window.addEventListener("touchmove", handleMove, { passive: false });
    window.addEventListener("touchend", handleUp);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", handleUp);
      window.removeEventListener("touchmove", handleMove);
      window.removeEventListener("touchend", handleUp);
    };
  }, [dragging, dragStart, dragType, lockAspect, containerSize]);

  const handleAutoCrop = () => {
    const size = Math.round(Math.min(containerSize.w, containerSize.h));
    setCrop({
      x: Math.round((containerSize.w - size) / 2),
      y: Math.round((containerSize.h - size) / 2),
      w: size,
      h: size,
    });
  };
  const handleFullCrop = () => setCrop({ x: 0, y: 0, w: containerSize.w, h: containerSize.h });

  const handleCrop = () => {
    if (!imgEl || cropProcessing) return;
    setCropProcessing(true);
    const sx = Math.round(crop.x / displayScale);
    const sy = Math.round(crop.y / displayScale);
    const sw = Math.round(crop.w / displayScale);
    const sh = Math.round(crop.h / displayScale);
    const canvas = document.createElement("canvas");
    canvas.width = sw;
    canvas.height = sh;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, sw, sh);
    ctx.drawImage(imgEl, sx, sy, sw, sh, 0, 0, sw, sh);
    canvas.toBlob(
      (blob) => {
        setCropProcessing(false);
        if (blob) onCrop(new File([blob], "payment-qr.jpg", { type: "image/jpeg" }));
      },
      "image/jpeg",
      0.92
    );
  };

  const [hoverHandle, setHoverHandle] = useState(null);
  const handleMouseMove = (e) => {
    if (dragging) return;
    setHoverHandle(getHandle(getEventPos(e), crop));
  };

  const cursor = dragging
    ? dragType === "move" ? "grabbing" : getCursorForHandle(dragType)
    : getCursorForHandle(hoverHandle);
  const naturalW = imgEl ? Math.round(crop.w / displayScale) : 0;
  const naturalH = imgEl ? Math.round(crop.h / displayScale) : 0;

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[200000] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[95vh]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <h3 className="font-bold text-gray-900 flex items-center gap-2 text-sm">
            Crop QR / Card Image
            <span className="text-[10px] font-normal text-gray-400 ml-1">
              (drag corners to resize · drag inside to move)
            </span>
          </h3>
          <button onClick={onCancel} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100 flex-shrink-0">
            ✕
          </button>
        </div>
        <div className="flex-1 overflow-auto p-5 flex flex-col items-center gap-3">
          {!loaded ? (
            <div className="flex items-center justify-center h-48">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
            </div>
          ) : (
            <>
              <div
                ref={containerRef}
                className="relative select-none overflow-hidden rounded-xl border border-gray-200 shadow-inner bg-gray-100 flex-shrink-0"
                style={{ width: containerSize.w, height: containerSize.h, cursor, touchAction: "none" }}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onTouchStart={handleMouseDown}
              >
                <img
                  src={imageSrc}
                  alt="Crop source"
                  style={{
                    width: containerSize.w,
                    height: containerSize.h,
                    display: "block",
                    userSelect: "none",
                    pointerEvents: "none",
                  }}
                  draggable={false}
                />
                <svg
                  className="absolute inset-0 pointer-events-none"
                  width={containerSize.w}
                  height={containerSize.h}
                  style={{ position: "absolute", top: 0, left: 0 }}
                >
                  <defs>
                    <mask id="cropHoleMask">
                      <rect width="100%" height="100%" fill="white" />
                      <rect x={crop.x} y={crop.y} width={crop.w} height={crop.h} fill="black" rx="2" />
                    </mask>
                  </defs>
                  <rect width="100%" height="100%" fill="rgba(0,0,0,0.52)" mask="url(#cropHoleMask)" />
                  <rect x={crop.x} y={crop.y} width={crop.w} height={crop.h} fill="none" stroke="white" strokeWidth="1.5" />
                  <line x1={crop.x + crop.w / 3} y1={crop.y} x2={crop.x + crop.w / 3} y2={crop.y + crop.h} stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
                  <line x1={crop.x + (2 * crop.w) / 3} y1={crop.y} x2={crop.x + (2 * crop.w) / 3} y2={crop.y + crop.h} stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
                  <line x1={crop.x} y1={crop.y + crop.h / 3} x2={crop.x + crop.w} y2={crop.y + crop.h / 3} stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
                  <line x1={crop.x} y1={crop.y + (2 * crop.h) / 3} x2={crop.x + crop.w} y2={crop.y + (2 * crop.h) / 3} stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
                  {[
                    [crop.x, crop.y, 1, 0, 14],
                    [crop.x, crop.y, 0, 1, 14],
                    [crop.x + crop.w, crop.y, -1, 0, 14],
                    [crop.x + crop.w, crop.y, 0, 1, 14],
                    [crop.x, crop.y + crop.h, 1, 0, 14],
                    [crop.x, crop.y + crop.h, 0, -1, 14],
                    [crop.x + crop.w, crop.y + crop.h, -1, 0, 14],
                    [crop.x + crop.w, crop.y + crop.h, 0, -1, 14],
                  ].map(([x1, y1, dx, dy, len], i) => (
                    <line key={i} x1={x1} y1={y1} x2={x1 + dx * len} y2={y1 + dy * len} stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" />
                  ))}
                </svg>
                {[
                  { key: "nw", left: crop.x - 6, top: crop.y - 6, cursor: "nwse-resize" },
                  { key: "ne", left: crop.x + crop.w - 6, top: crop.y - 6, cursor: "nesw-resize" },
                  { key: "sw", left: crop.x - 6, top: crop.y + crop.h - 6, cursor: "nesw-resize" },
                  { key: "se", left: crop.x + crop.w - 6, top: crop.y + crop.h - 6, cursor: "nwse-resize" },
                ].map((h) => (
                  <div
                    key={h.key}
                    className="absolute w-[12px] h-[12px] bg-white border-2 border-indigo-600 rounded-sm shadow-md"
                    style={{ left: h.left, top: h.top, cursor: h.cursor, pointerEvents: "none" }}
                  />
                ))}
              </div>
              <div className="flex items-center justify-between w-full flex-wrap gap-2 text-xs text-gray-500 px-1">
                <span className="font-medium tabular-nums">
                  Output: <span className="text-indigo-600 font-bold">{naturalW} × {naturalH} px</span>
                </span>
                <label className="flex items-center gap-1.5 cursor-pointer select-none font-medium text-gray-600">
                  <input
                    type="checkbox"
                    checked={lockAspect}
                    onChange={(e) => setLockAspect(e.target.checked)}
                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  Lock 1:1 aspect ratio
                </label>
              </div>
            </>
          )}
        </div>
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 flex-shrink-0 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <button type="button" onClick={handleAutoCrop} disabled={!loaded} className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-full hover:bg-indigo-100 disabled:opacity-40">
              Auto Square
            </button>
            <button type="button" onClick={handleFullCrop} disabled={!loaded} className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-full hover:bg-gray-50 disabled:opacity-40">
              Full Image
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onCancel} className="px-4 py-2 text-xs font-bold text-gray-700 bg-white border border-gray-300 rounded-full hover:bg-gray-50">
              Cancel
            </button>
            <button type="button" onClick={handleCrop} disabled={!loaded || cropProcessing} className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-full flex items-center gap-1.5 disabled:opacity-50">
              {cropProcessing ? "Processing…" : "Crop & Use"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==================== STATUS TOGGLE ====================
function StatusToggle({ isActive, onToggle, size = "md", disabled = false }) {
  const isOn = isActive === true || isActive === "active";
  const sizes = {
    sm: { track: "h-5 w-9", knob: "h-4 w-4", on: "translate-x-4", off: "translate-x-0.5" },
    md: { track: "h-6 w-11", knob: "h-5 w-5", on: "translate-x-5", off: "translate-x-0.5" },
    lg: { track: "h-7 w-14", knob: "h-6 w-6", on: "translate-x-7", off: "translate-x-0.5" },
  };
  const s = sizes[size] || sizes.md;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        if (!disabled) onToggle(!isOn);
      }}
      className={`relative inline-flex ${s.track} flex-shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed ${
        isOn ? "bg-blue-600 focus:ring-blue-500" : "bg-gray-300 focus:ring-gray-400"
      }`}
      title={isOn ? "Active — click to deactivate" : "Inactive — click to activate"}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none inline-block ${s.knob} transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
          isOn ? s.on : s.off
        }`}
      />
    </button>
  );
}

// ==================== MAIN COMPONENT ====================
export default function ReferralManagement() {
  const navigate = useNavigate();

  // ✅ clientId — same key your login writes
  const clientId = localStorage.getItem("clientId") || "";
  const authHeaders = () => ({ headers: { "x-client-id": clientId } });

  const [activeTab, setActiveTab] = useState(() => {
    const q =
      (window.location.search || "") +
      "&" +
      ((window.location.hash || "").split("?")[1] || "");
    return new URLSearchParams(q).get("tab") === "doctor" ? "doctor" : "customer";
  });
  const isDoctorTab = activeTab === "doctor";

  const [referrals, setReferrals] = useState([]);
  const [serverStats, setServerStats] = useState({ total: 0, active: 0, inactive: 0 });
  const [tabCounts, setTabCounts] = useState({ customer: 0, doctor: 0 });
  const [totalRecords, setTotalRecords] = useState(0);
  const [serverTotalPages, setServerTotalPages] = useState(1);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [error, setError] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const requestIdRef = useRef(0);
  const prevFilterKeyRef = useRef(null);

  const pageCacheRef = useRef({});
  const CACHE_TTL = 5 * 60 * 1000;
  const makeCacheKey = (fk, page) => `${fk}|${page}`;
  const getCachedPage = (fk, page) => {
    const entry = pageCacheRef.current[makeCacheKey(fk, page)];
    return entry && Date.now() - entry.ts < CACHE_TTL ? entry : null;
  };
  const setCachedPage = (fk, page, payload) => {
    pageCacheRef.current[makeCacheKey(fk, page)] = { ...payload, ts: Date.now() };
  };
  const invalidatePageCache = () => {
    pageCacheRef.current = {};
  };

  const [formData, setFormData] = useState({ ...EMPTY_CUSTOMER_FORM });
  const [editingId, setEditingId] = useState(null);
  const [editingType, setEditingType] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("active");
  const [monthFilter, setMonthFilter] = useState("");
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const statusDropdownRef = useRef(null);
  const [activeCardFilter, setActiveCardFilter] = useState("all");

  const [toast, setToast] = useState(null);
  const [selectedReferral, setSelectedReferral] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [qrPreview, setQrPreview] = useState(null);
  const [qrUploading, setQrUploading] = useState(false);
  const [qrFile, setQrFile] = useState(null);

  const [showCropModal, setShowCropModal] = useState(false);
  const [cropImageSrc, setCropImageSrc] = useState(null);

  const [showInactiveModal, setShowInactiveModal] = useState(false);
  const [inactiveReferrals, setInactiveReferrals] = useState([]);
  const [inactiveLoading, setInactiveLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(() => {
    const saved = localStorage.getItem("referralManagement_itemsPerPage");
    return saved ? parseInt(saved, 10) : 10;
  });

  const [inHouseMode, setInHouseMode] = useState(false);
  const [inHouseDoctors, setInHouseDoctors] = useState([]);
  const [inHouseLoading, setInHouseLoading] = useState(false);
  const [inHouseId, setInHouseId] = useState("");

  useEffect(() => {
    setQrFile(null);
    setInHouseMode(false);
    setInHouseId("");
  }, [showForm]);

  const fetchInHouseDoctors = async () => {
    if (!clientId) return;
    setInHouseLoading(true);
    try {
      const res = await api.get("/doctors/getalldoctors", authHeaders());
      const list = res.data?.success ? res.data.data || [] : Array.isArray(res.data) ? res.data : [];
      setInHouseDoctors(list);
    } catch (err) {
      console.error("Error fetching in-house doctors:", err);
      setInHouseDoctors([]);
      showToast("Failed to load in-house doctors", "error");
    } finally {
      setInHouseLoading(false);
    }
  };

  const handleInHouseToggle = (yes) => {
    setInHouseMode(yes);
    setInHouseId("");
    if (yes && inHouseDoctors.length === 0) fetchInHouseDoctors();
  };

  const handleInHouseSelect = (id) => {
    setInHouseId(id);
    const d = inHouseDoctors.find((x) => String(x._id || x.id) === String(id));
    if (!d) return;
    setFormData((prev) => ({
      ...prev,
      doctorName: d.name || d.doctorName || prev.doctorName || "",
      doctorSpecialization: d.specialization || d.speciality || d.doctorSpecialization || prev.doctorSpecialization || "",
      doctorPhone: d.phone || d.mobile || d.contact || d.phoneNumber || prev.doctorPhone || "",
      doctorAddress: d.address || d.clinicAddress || prev.doctorAddress || "",
      doctorOrganization: d.organization || d.organisation || d.clinic || d.hospital || prev.doctorOrganization || "",
    }));
  };

  useEffect(() => {
    if (!showCropModal && cropImageSrc && /^blob:/.test(cropImageSrc)) {
      URL.revokeObjectURL(cropImageSrc);
      setCropImageSrc(null);
    }
  }, [showCropModal]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (statusDropdownRef.current && !statusDropdownRef.current.contains(e.target)) {
        setShowStatusDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // =====================================================
  // BOOKINGS (scoped to client)
  // =====================================================
  const fetchBookingsData = async () => {
    if (!clientId) {
      setBookings([]);
      return [];
    }
    try {
      const res = await api.get("/appointment-slots/getallbookings", {
        ...authHeaders(),
        params: { clientId },
      });
      if (res.data && res.data.success) {
        const bookingsData = res.data.bookings || res.data.data || [];
        const transformed = bookingsData.map((b) => {
          const slotDetails = b.slotDetails || {};
          return {
            _id: b._id || b.id,
            clientId: b.clientId || "",
            referralContactId: b.referralContactId || "",
            referralDoctorId: b.referralDoctorId || "",
            referralCustomerId: b.referralCustomerId || "",
            referredByDoctor: b.referredByDoctor || "",
            referredBy: b.referredBy || "",
            patientName: b.patientName || "",
            patientPhone: b.patientPhone || "",
            date: slotDetails.date || b.appointmentDate || b.date || "",
            doctorName: slotDetails.doctorName || b.doctorName || "",
            consultationFee: b.consultationFee || 0,
            commissionAmount: b.commissionAmount || 0,
            finalPayable: b.finalPayable || b.totalAmount || 0,
            paymentStatus: b.paymentStatus || "Pending",
            status: b.status || "confirmed",
            services: b.services || [],
            serviceItems: b.serviceItems || [],
            isOP: b.isOP === true,
            createdAt: b.createdAt || b.bookedAt || new Date().toISOString(),
          };
        });
        setBookings(transformed);
        return transformed;
      }
      setBookings([]);
      return [];
    } catch (err) {
      console.error("Error fetching bookings:", err);
      setBookings([]);
      return [];
    }
  };

  const normalizeReferral = (r) => {
    let discountFees = 0, discountFeesType = "%";
    let discountLab = 0, discountLabType = "%";
    let discountPharmacy = 0, discountPharmacyType = "%";
    if (Array.isArray(r.offers)) {
      r.offers.forEach((o) => {
        if (o.offerName === "Fees Discount") { discountFees = o.offerAmount; discountFeesType = o.offerUnit || "%"; }
        else if (o.offerName === "Lab Discount") { discountLab = o.offerAmount; discountLabType = o.offerUnit || "%"; }
        else if (o.offerName === "Pharmacy Discount") { discountPharmacy = o.offerAmount; discountPharmacyType = o.offerUnit || "%"; }
      });
    }
    if (r.discountFees > 0) { discountFees = r.discountFees; discountFeesType = r.discountFeesType || "%"; }
    if (r.discountLab > 0) { discountLab = r.discountLab; discountLabType = r.discountLabType || "%"; }
    if (r.discountPharmacy > 0) { discountPharmacy = r.discountPharmacy; discountPharmacyType = r.discountPharmacyType || "%"; }
    return {
      ...r,
      discountFees, discountFeesType,
      discountLab, discountLabType,
      discountPharmacy, discountPharmacyType,
      services: Array.isArray(r.services) ? r.services : [],
    };
  };

  const buildListParams = (pageNum, limitNum, extra = {}) => ({
    clientId,
    type: activeTab,
    page: pageNum,
    limit: limitNum,
    search: debouncedSearch.trim(),
    status: statusFilter === "inactive" ? "active" : statusFilter === "All" ? "active" : statusFilter,
    month: monthFilter,
    tzOffset: new Date().getTimezoneOffset(),
    ...extra,
  });

  const fetchReferrals = async (pageArg, opts = {}) => {
    const page = typeof pageArg === "number" ? pageArg : currentPage;
    const { forceRefresh = false } = opts;
    const reqId = ++requestIdRef.current;

    if (!clientId) {
      setReferrals([]);
      setLoading(false);
      setTableLoading(false);
      setError("Client ID missing — please log in again.");
      return;
    }

    if (!forceRefresh) {
      const cached = getCachedPage(filterKey, page);
      if (cached) {
        setReferrals(cached.rows.map(normalizeReferral));
        if (cached.stats) setServerStats(cached.stats);
        if (cached.counts) setTabCounts(cached.counts);
        setTotalRecords(cached.total);
        setServerTotalPages(cached.totalPages);
        setTableLoading(false);
        setError("");
        setLoading(false);
        prefetchPage(page + 1, cached.totalPages, filterKey);
        return;
      }
    }

    setTableLoading(true);
    setError("");
    try {
      const res = await api.get("/referralcontacts/getallreferralcontacts", {
        ...authHeaders(),
        params: buildListParams(page, itemsPerPage),
      });
      if (reqId !== requestIdRef.current) return;

      const body = res.data || {};
      const rows = Array.isArray(body.data) ? body.data : [];
      const pg = body.pagination || {};

      if (rows.length === 0 && (pg.total || 0) > 0 && page > 1) {
        setCurrentPage(pg.totalPages || 1);
        return;
      }

      const payload = {
        rows,
        stats: body.stats,
        counts: body.counts,
        total: pg.total ?? rows.length,
        totalPages: pg.totalPages || 1,
      };
      setCachedPage(filterKey, page, payload);

      setReferrals(rows.map(normalizeReferral));
      if (body.stats) setServerStats(body.stats);
      if (body.counts) setTabCounts(body.counts);
      setTotalRecords(payload.total);
      setServerTotalPages(payload.totalPages);

      prefetchPage(page + 1, payload.totalPages, filterKey);
    } catch (err) {
      if (reqId !== requestIdRef.current) return;
      console.error("=== ERROR FETCHING REFERRALS ===", err);
      const msg = err.response?.data?.message || "Failed to fetch referral records";
      setError(msg);
      showToast(msg, "error");
    } finally {
      if (reqId === requestIdRef.current) {
        setLoading(false);
        setTableLoading(false);
      }
    }
  };

  const prefetchPage = async (page, totalPages, fk) => {
    if (page < 1) return;
    if (totalPages && page > totalPages) return;
    if (getCachedPage(fk, page)) return;
    try {
      const res = await api.get("/referralcontacts/getallreferralcontacts", {
        ...authHeaders(),
        params: buildListParams(page, itemsPerPage),
      });
      const body = res.data || {};
      const rows = Array.isArray(body.data) ? body.data : [];
      const pg = body.pagination || {};
      setCachedPage(fk, page, {
        rows,
        stats: body.stats,
        counts: body.counts,
        total: pg.total ?? rows.length,
        totalPages: pg.totalPages || 1,
      });
    } catch {}
  };

  const fetchInactiveReferrals = async () => {
    if (!clientId) return;
    setInactiveLoading(true);
    try {
      const res = await api.get("/referralcontacts/getallreferralcontacts", {
        ...authHeaders(),
        params: { clientId, type: activeTab, status: "inactive", limit: 100, page: 1 },
      });
      const body = res.data || {};
      const rows = Array.isArray(body.data) ? body.data : [];
      setInactiveReferrals(rows.map(normalizeReferral));
    } catch (err) {
      console.error("Error fetching inactive referrals:", err);
      showToast("Failed to load inactive referrals", "error");
    } finally {
      setInactiveLoading(false);
    }
  };

  useEffect(() => {
    if (clientId) fetchBookingsData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clientId]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery), 350);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const filterKey = `${activeTab}|${debouncedSearch}|${statusFilter}|${monthFilter}|${itemsPerPage}`;
  useEffect(() => {
    if (prevFilterKeyRef.current !== null && prevFilterKeyRef.current !== filterKey && currentPage !== 1) {
      prevFilterKeyRef.current = filterKey;
      setCurrentPage(1);
      return;
    }
    prevFilterKeyRef.current = filterKey;
    fetchReferrals(currentPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterKey, currentPage]);

  const activeReferrals = referrals;
  const setActiveReferrals = setReferrals;
  const referrerLabel = isDoctorTab ? "Doctor" : "Customer";
  const referrerLabelPlural = isDoctorTab ? "Doctors" : "Customers";
  const headerAccent = isDoctorTab ? "text-purple-600" : "text-indigo-600";
  const avatarBg = isDoctorTab ? "bg-purple-500" : "bg-indigo-500";
  const addButtonBg = isDoctorTab ? "bg-purple-600 hover:bg-purple-700" : "bg-indigo-600 hover:bg-indigo-700";

  const getReferralMetrics = (referral) => {
    if (!referral) return { opCount: 0, revenue: 0, patientCount: 0, lastVisit: null, bookingIds: [], bookings: [] };
    const refId = String(referral._id || "");
    const refName = (isDoctorTab ? referral.doctorName || "" : referral.customerName || "").trim().toLowerCase();
    const matchedBookings = bookings.filter((b) => {
      const cId = extractId(b.referralContactId);
      const cuId = extractId(b.referralCustomerId);
      const dId = extractId(b.referralDoctorId);
      if (cId && cId === refId) return true;
      if (cuId && cuId === refId) return true;
      if (dId && dId === refId) return true;
      const refCustomerName = (extractName(b.referralCustomerId) || "").trim().toLowerCase();
      const refDoctorName = (extractName(b.referralDoctorId) || b.referredByDoctor || "").trim().toLowerCase();
      const referredBy = (b.referredBy || "").trim().toLowerCase();
      if (refName && (refCustomerName === refName || refDoctorName === refName || referredBy === refName)) return true;
      return false;
    });
    const opCount = matchedBookings.filter((b) => b.isOP === true).length;
    const revenue = matchedBookings.reduce((sum, b) => sum + getServiceReferrerPayable(referral, b), 0);
    const patientCount = new Set(matchedBookings.map((b) => b.patientName)).size;
    return {
      opCount, revenue, patientCount,
      lastVisit:
        matchedBookings.length > 0
          ? matchedBookings.reduce((latest, b) => {
              const d = new Date(b.createdAt || b.bookedAt);
              return d > latest ? d : latest;
            }, new Date(0))
          : null,
      bookingIds: matchedBookings.map((b) => b._id),
      bookings: matchedBookings,
    };
  };

  const addReferral = async (payload) =>
    api.post("/referralcontacts/addreferralcontact", payload, authHeaders());
  const updateReferral = async (id, payload) =>
    api.put(`/referralcontacts/updatereferralcontact/${id}`, payload, authHeaders());
  const deleteReferral = async (id) =>
    api.delete(`/referralcontacts/deletereferralcontact/${id}`, authHeaders());

  const UPPERCASE_FIELDS = ["customerName", "customerOrganization", "customerAddress"];

  const handleInputChange = (e) => {
    const { name } = e.target;
    const value = UPPERCASE_FIELDS.includes(name) ? String(e.target.value).toUpperCase() : e.target.value;
    setFormData((prev) => {
      const newData = { ...prev, [name]: value };
      const valNum = parseFloat(value) || 0;
      const oldVal = parseFloat(prev[name]) || 0;
      const delta = valNum - oldVal;
      const discountToCommission = {
        discountFees: "feesCommission",
        discountLab: "labCommission",
        discountPharmacy: "pharmacyCommission",
      };
      if (discountToCommission[name] && delta !== 0) {
        const commissionKey = discountToCommission[name];
        const oldCommission = parseFloat(prev[commissionKey]) || 0;
        const newCommission = Math.max(0, oldCommission - delta);
        newData[commissionKey] = newCommission === 0 ? "" : newCommission.toString();
      }
      if (
        name === "serviceCommission" ||
        name === "pharmacyCommission" ||
        name === "labCommission" ||
        name === "feesCommission" ||
        name === "serviceCommissionType" ||
        name === "pharmacyCommissionType" ||
        name === "labCommissionType" ||
        name === "feesCommissionType" ||
        discountToCommission[name]
      ) {
        const serviceVal = parseFloat(newData.serviceCommission) || 0;
        const pharmacyVal = parseFloat(newData.pharmacyCommission) || 0;
        const labVal = parseFloat(newData.labCommission) || 0;
        const feesVal = parseFloat(newData.feesCommission) || 0;
        newData.totalCommission = (serviceVal + pharmacyVal + labVal + feesVal).toString();
      }
      return newData;
    });
  };

  const handleQrUpload = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("Please select an image file (JPG, PNG, WEBP)", "error");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      showToast("Image is too large. Max 8 MB allowed.", "error");
      return;
    }
    const src = URL.createObjectURL(file);
    setCropImageSrc(src);
    setShowCropModal(true);
  };

  const handleCropConfirm = async (croppedFile) => {
    setShowCropModal(false);
    setQrUploading(true);
    try {
      const compressed = await compressImageToFile(croppedFile);
      setQrFile(compressed);
      setFormData((prev) => ({ ...prev, paymentQrImage: URL.createObjectURL(compressed) }));
    } catch (err) {
      console.error("QR crop compress error:", err);
      showToast(err.message || "Failed to process image", "error");
    } finally {
      setQrUploading(false);
    }
  };

  const handleCropCancel = () => setShowCropModal(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!clientId) {
      showToast("Client ID missing — please log in again.", "error");
      return;
    }
    if (isDoctorTab) {
      if (!formData.doctorName || !formData.doctorOrganization) {
        showToast("Please fill in Doctor Name and Organisation Name", "error");
        return;
      }
    } else {
      if (!formData.customerName || !formData.customerPhone) {
        showToast("Please fill in Customer Name and Phone", "error");
        return;
      }
    }

    setSubmitting(true);
    const wasEditing = !!editingId;
    try {
      const payload = { ...formData, referralType: isDoctorTab ? "doctor" : "customer" };
      if (!isDoctorTab) {
        UPPERCASE_FIELDS.forEach((k) => {
          if (typeof payload[k] === "string") payload[k] = payload[k].toUpperCase();
        });
      }
      const body = new FormData();
      Object.entries(payload).forEach(([k, v]) => {
        if (k === "paymentQrImage" || v === undefined || v === null) return;
        body.append(k, typeof v === "object" ? JSON.stringify(v) : v);
      });
      body.append("clientId", clientId);
      if (qrFile) body.append("paymentQrImage", qrFile);
      else if (editingId && !formData.paymentQrImage) body.append("removePaymentQr", "true");

      if (editingId) {
        const res = await updateReferral(editingId, body);
        if (res.data.success) {
          const updatedData = res.data.data || { _id: editingId, ...payload };
          setActiveReferrals((prev) => prev.map((r) => (r._id === editingId ? { ...r, ...updatedData } : r)));
          showToast(`${referrerLabel} referral updated successfully!`);
        }
      } else {
        const res = await addReferral(body);
        if (res.data.success) {
          invalidatePageCache();
          setCurrentPage(1);
          showToast(`${referrerLabel} referral added successfully!`);
        }
      }
      setFormData(isDoctorTab ? { ...EMPTY_DOCTOR_FORM } : { ...EMPTY_CUSTOMER_FORM });
      setEditingId(null);
      setEditingType(null);
      setShowForm(false);
      invalidatePageCache();
      await fetchReferrals(wasEditing ? currentPage : 1, { forceRefresh: true });
    } catch (err) {
      console.error(`Error saving ${referrerLabel.toLowerCase()} referral:`, err);
      showToast(err.response?.data?.message || `Failed to save referral`, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async (referral) => {
    const common = {
      serviceCommission: referral.serviceCommission || referral.clinicCommission || "",
      serviceCommissionType: referral.serviceCommissionType || referral.clinicCommissionType || "%",
      pharmacyCommission: referral.pharmacyCommission || "",
      pharmacyCommissionType: referral.pharmacyCommissionType || "%",
      labCommission: referral.labCommission || "",
      labCommissionType: referral.labCommissionType || "%",
      feesCommission: referral.feesCommission || "",
      feesCommissionType: referral.feesCommissionType || "%",
      totalCommission: referral.totalCommission || "",
      onboardDate: (() => {
        const raw = referral.onboardDate || referral.referralDate || referral.createdAt;
        if (!raw) return "";
        const d = new Date(raw);
        if (isNaN(d.getTime())) return "";
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      })(),
      referralNotes: referral.referralNotes || "",
      status: referral.status || "active",
      discountFees: referral.discountFees || "",
      discountFeesType: referral.discountFeesType || "%",
      discountLab: referral.discountLab || "",
      discountLabType: referral.discountLabType || "%",
      discountPharmacy: referral.discountPharmacy || "",
      discountPharmacyType: referral.discountPharmacyType || "%",
      paymentQrImage: referral.paymentQrImage || "",
    };
    if (isDoctorTab) {
      setFormData({
        referralType: "doctor",
        doctorName: referral.doctorName || "",
        doctorOrganization: referral.doctorOrganization || "",
        doctorPhone: referral.doctorPhone || "",
        doctorSpecialization: referral.doctorSpecialization || "",
        doctorAddress: referral.doctorAddress || "",
        ...common,
      });
      setEditingType("doctor");
    } else {
      setFormData({
        referralType: "customer",
        customerName: referral.customerName || "",
        customerOrganization: referral.customerOrganization || "",
        customerPhone: referral.customerPhone || "",
        customerAddress: referral.customerAddress || "",
        ...common,
      });
      setEditingType("customer");
    }
    setEditingId(referral._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm(`Are you sure you want to delete this ${referrerLabel.toLowerCase()} referral record?`)) return;
    try {
      await deleteReferral(id);
      setActiveReferrals((prev) => prev.filter((r) => r._id !== id));
      showToast(`${referrerLabel} referral deleted successfully`, "info");
      invalidatePageCache();
      await fetchReferrals(currentPage, { forceRefresh: true });
    } catch (err) {
      console.error("Error deleting:", err);
      showToast(err.response?.data?.message || "Failed to delete referral", "error");
    }
  };

  const handleStatusChange = async (referral, newStatus) => {
    try {
      const res = await updateReferral(referral._id, { status: newStatus });
      if (res.data.success) {
        if (newStatus === "inactive") {
          setActiveReferrals((prev) => prev.filter((r) => r._id !== referral._id));
        } else {
          setActiveReferrals((prev) => prev.map((r) => (r._id === referral._id ? { ...r, status: newStatus } : r)));
        }
        if (selectedReferral && selectedReferral._id === referral._id) {
          setSelectedReferral((prev) => ({ ...prev, status: newStatus }));
        }
        showToast(`Referral status updated to '${newStatus}'`);
        invalidatePageCache();
        await fetchReferrals(currentPage, { forceRefresh: true });
      }
    } catch (err) {
      console.error("Error updating status:", err);
      showToast(err.response?.data?.message || "Failed to update status", "error");
    }
  };

  const cancelForm = () => {
    setFormData(isDoctorTab ? { ...EMPTY_DOCTOR_FORM } : { ...EMPTY_CUSTOMER_FORM });
    setEditingId(null);
    setEditingType(null);
    setShowForm(false);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setDebouncedSearch("");
    setStatusFilter("active");
    setMonthFilter("");
    setActiveCardFilter("all");
    setCurrentPage(1);
    if (window.innerWidth < 1024) setShowMobileFilters(false);
  };

  const hasActiveFilters = searchQuery || statusFilter !== "active" || monthFilter !== "";

  const handleCardClick = (type) => {
    setActiveCardFilter(type);
    setCurrentPage(1);
    if (type === "all") setStatusFilter("active");
    else setStatusFilter(type);
  };

  const stats = useMemo(() => {
    const totalOps = bookings.filter((b) => {
      if (b.isOP !== true) return false;
      return isDoctorTab
        ? !!(extractId(b.referralDoctorId) || b.referredByDoctor)
        : !!(extractId(b.referralCustomerId) || b.referredBy);
    }).length;
    return { ...serverStats, totalOps };
  }, [serverStats, bookings, isDoctorTab]);

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  };

  const downloadCSV = async () => {
    if (!clientId) {
      showToast("Client ID missing — please log in again.", "error");
      return;
    }
    let filteredReferrals = [];
    try {
      const res = await api.get("/referralcontacts/getallreferralcontacts", {
        ...authHeaders(),
        params: buildListParams(1, 100, { all: "true" }),
      });
      filteredReferrals = ((res.data && res.data.data) || []).map(normalizeReferral);
    } catch (err) {
      showToast("Failed to export records", "error");
      return;
    }
    if (filteredReferrals.length === 0) {
      alert(`No ${referrerLabel.toLowerCase()} referral records available to download!`);
      return;
    }
    const headers = isDoctorTab
      ? ["Sl No", "Name", "Organisation", "Phone", "Specialization", "Address", "Service", "Pharmacy", "Lab", "Fees", "Discount Fees", "Discount Lab", "Discount Pharmacy", "Status", "Onboard Date"]
      : ["Sl No", "Name", "Phone", "Address", "Service", "Pharmacy", "Lab", "Fees", "Discount Fees", "Discount Lab", "Discount Pharmacy", "Status", "Onboard Date"];
    const csvRows = [
      headers.join(","),
      ...filteredReferrals.map((r, idx) => {
        const discountFeesStr = Number(r.discountFees) > 0 ? `${r.discountFees}${r.discountFeesType || "%"}` : "";
        const discountLabStr = Number(r.discountLab) > 0 ? `${r.discountLab}${r.discountLabType || "%"}` : "";
        const discountPharmacyStr = Number(r.discountPharmacy) > 0 ? `${r.discountPharmacy}${r.discountPharmacyType || "%"}` : "";
        const serviceStr = formatCommission(r.serviceCommission || r.clinicCommission, r.serviceCommissionType || r.clinicCommissionType);
        const pharmacyStr = formatCommission(r.pharmacyCommission, r.pharmacyCommissionType);
        const labStr = formatCommission(r.labCommission, r.labCommissionType);
        const feesStr = formatCommission(r.feesCommission, r.feesCommissionType);
        if (isDoctorTab) {
          return [
            idx + 1,
            `"${(r.doctorName || "").replace(/"/g, '""')}"`,
            `"${(r.doctorOrganization || "").replace(/"/g, '""')}"`,
            `"${r.doctorPhone || ""}"`,
            `"${(r.doctorSpecialization || "").replace(/"/g, '""')}"`,
            `"${(r.doctorAddress || "").replace(/"/g, '""')}"`,
            `"${serviceStr}"`,
            `"${pharmacyStr}"`,
            `"${labStr}"`,
            `"${feesStr}"`,
            `"${discountFeesStr}"`,
            `"${discountLabStr}"`,
            `"${discountPharmacyStr}"`,
            `"${r.status || "active"}"`,
            `"${formatDate(r.onboardDate || r.referralDate || r.createdAt)}"`,
          ].join(",");
        }
        return [
          idx + 1,
          `"${(r.customerName || "").replace(/"/g, '""')}"`,
          `"${r.customerPhone || ""}"`,
          `"${(r.customerAddress || "").replace(/"/g, '""')}"`,
          `"${serviceStr}"`,
          `"${pharmacyStr}"`,
          `"${labStr}"`,
          `"${feesStr}"`,
          `"${discountFeesStr}"`,
          `"${discountLabStr}"`,
          `"${discountPharmacyStr}"`,
          `"${r.status || "active"}"`,
          `"${formatDate(r.onboardDate || r.referralDate || r.createdAt)}"`,
        ].join(",");
      }),
    ];
    const csvData = csvRows.join("\n");
    const blob = new Blob([csvData], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const dateStr = new Date().toLocaleDateString().replace(/\//g, "-");
    a.download = `${referrerLabel.toLowerCase()}_referral_records_${dateStr}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredReferrals.length} records!`);
  };

  const totalPages = serverTotalPages;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentReferrals = referrals;

  const handleItemsPerPageChange = (e) => {
    const newValue = Number(e.target.value);
    setItemsPerPage(newValue);
    localStorage.setItem("referralManagement_itemsPerPage", String(newValue));
    setCurrentPage(1);
  };

  const getPageNumbers = () => {
    const pageNumbers = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) pageNumbers.push(i);
      else if (i === currentPage - 3 || i === currentPage + 3) pageNumbers.push("...");
    }
    return pageNumbers;
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setTableLoading(true);
    setSearchQuery("");
    setDebouncedSearch("");
    setStatusFilter("active");
    setMonthFilter("");
    setActiveCardFilter("all");
    setCurrentPage(1);
    setShowForm(false);
    setEditingId(null);
    setEditingType(null);
    setFormData(tab === "doctor" ? { ...EMPTY_DOCTOR_FORM } : { ...EMPTY_CUSTOMER_FORM });
  };

  const handleOpenInactiveModal = () => {
    setShowInactiveModal(true);
    fetchInactiveReferrals();
  };

  const handleActivateFromModal = async (referral) => {
    try {
      const res = await updateReferral(referral._id, { status: "active" });
      if (res.data.success) {
        setInactiveReferrals((prev) => prev.filter((r) => r._id !== referral._id));
        showToast(`${referrerLabel} referral activated successfully!`);
        invalidatePageCache();
        await fetchReferrals(currentPage, { forceRefresh: true });
        setShowInactiveModal(false);
      }
    } catch (err) {
      console.error("Error activating referral:", err);
      showToast(err.response?.data?.message || "Failed to activate referral", "error");
    }
  };

  if (loading) {
    return (
      <div
        className="emp-dash"
        style={{
          fontFamily: '"Segoe UI", "Segoe UI Web (West European)", "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", sans-serif',
          fontSize: "14px",
          fontWeight: 400,
        }}
      >
        <div className="emp-dash__loading">
          <div className="emp-dash__spinner" />
          <p className="emp-dash__loading-text">Loading referrals...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="emp-dash op-font"
      style={{
        fontFamily: '"Segoe UI", "Segoe UI Web (West European)", "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", sans-serif',
        fontSize: "14px",
        fontWeight: 400,
        WebkitFontSmoothing: "antialiased",
      }}
    >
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

      <main className="p-2 sm:p-4 lg:p-6">
        {toast && (
          <div
            className={`fixed top-5 right-5 z-[99999] flex items-center gap-3 px-5 py-1 rounded-xl shadow-xl text-white transition-all ${
              toast.type === "error" ? "bg-red-600" : toast.type === "info" ? "bg-cyan-600" : "bg-emerald-600"
            }`}
          >
            <span className="font-medium text-sm">{toast.message}</span>
          </div>
        )}

        {/* TABS */}
        <div className="flex items-center gap-2 mb-4 border-b-2 border-gray-200 overflow-x-auto">
          <button
            onClick={() => handleTabChange("customer")}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold whitespace-nowrap border-b-2 transition-all ${
              activeTab === "customer" ? "border-indigo-600 text-indigo-700" : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Customer
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
              activeTab === "customer" ? "bg-indigo-100 text-indigo-700" : "bg-gray-100 text-gray-500"
            }`}>{tabCounts.customer}</span>
          </button>
          <button
            onClick={() => handleTabChange("doctor")}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold whitespace-nowrap border-b-2 transition-all ${
              activeTab === "doctor" ? "border-purple-600 text-purple-700" : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Doctor
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
              activeTab === "doctor" ? "bg-purple-100 text-purple-700" : "bg-gray-100 text-gray-500"
            }`}>{tabCounts.doctor}</span>
          </button>
        </div>

        {/* HEADER DESKTOP */}
        <div className="hidden lg:flex items-center justify-between gap-3 flex-wrap mb-4">
          <div className="flex items-center gap-3 flex-1 min-w-0"></div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative">
              <input
                type="text"
                placeholder={isDoctorTab ? "Search Name, Org..." : "Search Name, Phone..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-[160px] focus:w-[260px] pl-3 pr-3 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white transition-all duration-300"
              />
            </div>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 whitespace-nowrap"
              >
                Clear
              </button>
            )}
            <button onClick={downloadCSV} className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700">
              Export CSV
            </button>
            <button onClick={() => navigate("/referral-bookings")} className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">
              {referrerLabel} Referred OP
            </button>
            <button onClick={handleOpenInactiveModal} className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700">
              Inactive ({stats.inactive})
            </button>
            <button
              onClick={() => {
                setFormData(isDoctorTab ? { ...EMPTY_DOCTOR_FORM } : { ...EMPTY_CUSTOMER_FORM });
                setEditingId(null);
                setEditingType(null);
                setShowForm(true);
              }}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white ${addButtonBg} rounded-lg shadow-sm`}
            >
              Add {referrerLabel}
            </button>
          </div>
        </div>

        {/* HEADER MOBILE */}
        <div className="lg:hidden flex flex-col gap-2 mb-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h1 className="text-base font-bold whitespace-nowrap">
              {referrerLabel} <span className={headerAccent}>Referrals</span>
            </h1>
            <div className="emp-dash__date-pill text-[10px] px-2 py-1">
              <span>{serverStats.total} {referrerLabelPlural}</span>
            </div>
          </div>
          <div className="relative flex-1">
            <input
              type="text"
              placeholder={`Search ${referrerLabel.toLowerCase()}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-3 pr-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white transition-all duration-300"
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button onClick={() => setShowMobileFilters(!showMobileFilters)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
              Filter {showMobileFilters ? "▲" : "▼"}
            </button>
            {hasActiveFilters && (
              <button onClick={clearFilters} className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                Clear
              </button>
            )}
            <button onClick={() => navigate("/referral-bookings")} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">
              Referred OP
            </button>
            <button onClick={handleOpenInactiveModal} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700">
              Inactive
            </button>
            <button
              onClick={() => {
                setFormData(isDoctorTab ? { ...EMPTY_DOCTOR_FORM } : { ...EMPTY_CUSTOMER_FORM });
                setEditingId(null);
                setEditingType(null);
                setShowForm(true);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white ${addButtonBg} rounded-lg`}
            >
              {referrerLabel}
            </button>
          </div>
          {showMobileFilters && (
            <div className="p-4 bg-white rounded-xl border border-gray-200 space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Month</label>
                <input type="month" value={monthFilter} onChange={(e) => setMonthFilter(e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg bg-white" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg bg-white">
                  <option value="active">Active</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* STATS */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 mb-6">
          <div
            className={`emp-dash__stat cursor-pointer hover:scale-105 transition-transform duration-200 ${activeCardFilter === "all" ? "ring-2 ring-blue-500/20 border-blue-400" : ""}`}
            onClick={() => handleCardClick("all")}
          >
            <div className="emp-dash__stat-top"><span className="emp-dash__stat-label">Total {referrerLabelPlural}</span></div>
            <div className="emp-dash__stat-value">{stats.total}</div>
            <div className="emp-dash__stat-meta">all records</div>
          </div>
          <div
            className={`emp-dash__stat cursor-pointer hover:scale-105 transition-transform duration-200 ${activeCardFilter === "active" ? "ring-2 ring-emerald-500/20 border-emerald-400" : ""}`}
            onClick={() => handleCardClick("active")}
          >
            <div className="emp-dash__stat-top"><span className="emp-dash__stat-label">Active</span></div>
            <div className="emp-dash__stat-value text-emerald-600">{stats.active}</div>
            <div className="emp-dash__stat-meta">active referrals</div>
          </div>
          <div
            className={`emp-dash__stat cursor-pointer hover:scale-105 transition-transform duration-200 ${activeCardFilter === "inactive" ? "ring-2 ring-red-500/20 border-red-400" : ""}`}
            onClick={() => handleCardClick("inactive")}
          >
            <div className="emp-dash__stat-top"><span className="emp-dash__stat-label">Inactive</span></div>
            <div className="emp-dash__stat-value text-red-500">{stats.inactive}</div>
            <div className="emp-dash__stat-meta">inactive referrals</div>
          </div>
        </div>

        {/* TABLE + CARD VIEW */}
        <div className="emp-dash__card relative -mx-2 sm:-mx-4 lg:-mx-6 !rounded-none">
          {tableLoading && (
            <div className="absolute top-2 right-3 z-20 flex items-center gap-1.5 rounded-full bg-white/90 border border-gray-200 px-2.5 py-1 shadow-sm">
              <div className="h-3 w-3 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
              <span className="text-[10px] font-semibold text-gray-500">Loading…</span>
            </div>
          )}

          {serverStats.total === 0 && !loading && !tableLoading ? (
            <div className="emp-dash__card-body py-12 text-center text-gray-500">
              <p className="mb-1 text-sm font-semibold text-gray-800">No {referrerLabel.toLowerCase()} referrals found</p>
              <button
                onClick={() => {
                  setFormData(isDoctorTab ? { ...EMPTY_DOCTOR_FORM } : { ...EMPTY_CUSTOMER_FORM });
                  setEditingId(null);
                  setEditingType(null);
                  setShowForm(true);
                }}
                className={`px-4 py-2 text-xs font-semibold text-white ${addButtonBg} rounded-lg inline-flex items-center gap-1.5`}
              >
                Add {referrerLabel}
              </button>
            </div>
          ) : totalRecords === 0 && !loading && !tableLoading ? (
            <div className="emp-dash__card-body py-12 text-center text-gray-500">
              <p className="mb-1 text-sm font-semibold text-gray-800">No matching records found</p>
              <button onClick={clearFilters} className="px-4 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              {/* DESKTOP TABLE */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="emp-dash__table op-ref-table [&_tbody_td]:border-b [&_tbody_td]:border-slate-200">
                  <thead>
                    <tr>
                      <th style={{ width: "40px", textAlign: "center", fontWeight: 700 }}>S.No</th>
                      <th style={{ fontWeight: 700 }}>{referrerLabel}</th>
                      <th style={{ fontWeight: 700 }}>Organisation</th>
                      <th style={{ fontWeight: 700 }}>Phone</th>
                      <th style={{ fontWeight: 700 }}>{isDoctorTab ? "Specialization" : "Address"}</th>
                      <th style={{ textAlign: "center", fontWeight: 700 }}>Status</th>
                      <th style={{ textAlign: "center", fontWeight: 700 }}>Onboard Date</th>
                      <th style={{ textAlign: "right", fontWeight: 700 }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentReferrals.map((referral, idx) => {
                      const name = isDoctorTab ? referral.doctorName || "N/A" : referral.customerName || "N/A";
                      return (
                        <tr key={referral._id} className="transition-colors hover:bg-slate-50/50">
                          <td className="px-3 py-1 font-semibold text-center text-slate-500 text-[11px]">
                            {indexOfFirstItem + idx + 1}
                          </td>
                          <td className="px-3 py-1">
                            <div className="font-semibold text-slate-800 text-xs truncate">{name}</div>
                          </td>
                          <td className="px-3 py-1 whitespace-nowrap">
                            <div className="text-xs font-medium text-slate-700">
                              <span className="truncate max-w-[150px]">
                                {isDoctorTab ? referral.doctorOrganization || "N/A" : referral.customerOrganization || "N/A"}
                              </span>
                            </div>
                          </td>
                          <td className="px-3 py-1 whitespace-nowrap">
                            <span className="text-xs font-medium text-slate-700">
                              {isDoctorTab ? referral.doctorPhone || "N/A" : referral.customerPhone || "N/A"}
                            </span>
                          </td>
                          {isDoctorTab ? (
                            <td className="px-3 py-1 whitespace-nowrap">
                              <span className="text-xs font-medium text-slate-700">
                                {referral.doctorSpecialization || "General"}
                              </span>
                            </td>
                          ) : (
                            <td className="px-3 py-1 whitespace-nowrap">
                              <span className="text-xs font-medium text-slate-700">
                                <span className="truncate max-w-[150px]">{referral.customerAddress || "N/A"}</span>
                              </span>
                            </td>
                          )}
                          <td className="px-3 py-1 text-center whitespace-nowrap">
                            <div className="flex justify-center">
                              <StatusToggle
                                isActive={referral.status === "active"}
                                onToggle={(next) => handleStatusChange(referral, next ? "active" : "inactive")}
                                size="md"
                              />
                            </div>
                          </td>
                          <td className="px-3 py-1 text-center whitespace-nowrap">
                            <div className="font-semibold text-slate-700 text-[11px]">
                              {formatDate(referral.onboardDate || referral.referralDate || referral.createdAt)}
                            </div>
                          </td>
                          <td className="px-3 py-1 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => { setSelectedReferral(referral); setShowDetailModal(true); }}
                                className="p-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg cursor-pointer"
                                title="View Details"
                              >
                                <FiEye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleEdit(referral)}
                                className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg cursor-pointer"
                                title="Edit"
                              >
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

              {/* MOBILE CARD VIEW */}
              <div className="lg:hidden p-3 space-y-3 bg-gray-50/50">
                {currentReferrals.map((referral) => {
                  const name = isDoctorTab ? referral.doctorName || "N/A" : referral.customerName || "N/A";
                  return (
                    <div key={referral._id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                      <div className="flex items-center justify-between gap-2 p-3 border-b border-gray-100 bg-gradient-to-r from-blue-50/60 to-indigo-50/60">
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-slate-800 text-sm truncate">{name}</div>
                          <div className="text-[11px] text-gray-500">
                            {isDoctorTab ? referral.doctorPhone || "N/A" : referral.customerPhone || "N/A"}
                          </div>
                        </div>
                        <StatusToggle
                          isActive={referral.status === "active"}
                          onToggle={(next) => handleStatusChange(referral, next ? "active" : "inactive")}
                          size="sm"
                        />
                      </div>
                      <div className="p-3 space-y-2.5">
                        <div className="grid grid-cols-2 gap-2 text-[11px]">
                          <div>
                            <div className="text-[9px] font-bold uppercase text-gray-400">Organisation</div>
                            <div className="font-semibold text-slate-700 truncate">
                              {isDoctorTab ? referral.doctorOrganization || "N/A" : referral.customerOrganization || "N/A"}
                            </div>
                          </div>
                          {isDoctorTab ? (
                            <div>
                              <div className="text-[9px] font-bold uppercase text-gray-400">Specialization</div>
                              <div className="font-semibold text-slate-700 truncate">
                                {referral.doctorSpecialization || "General"}
                              </div>
                            </div>
                          ) : (
                            <div>
                              <div className="text-[9px] font-bold uppercase text-gray-400">Address</div>
                              <div className="font-semibold text-slate-700 truncate">
                                {referral.customerAddress || "N/A"}
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="grid grid-cols-4 gap-1.5 pt-2 border-t border-gray-100">
                          <div className="text-center p-1.5 rounded-lg bg-blue-50 border border-blue-200">
                            <div className="text-[8px] font-bold text-blue-600 uppercase">Service</div>
                            <div className="text-[10px] font-extrabold text-blue-800">
                              {formatCommission(referral.serviceCommission || referral.clinicCommission, referral.serviceCommissionType || referral.clinicCommissionType)}
                            </div>
                          </div>
                          <div className="text-center p-1.5 rounded-lg bg-green-50 border border-green-200">
                            <div className="text-[8px] font-bold text-green-600 uppercase">Pharm</div>
                            <div className="text-[10px] font-extrabold text-green-800">
                              {formatCommission(referral.pharmacyCommission, referral.pharmacyCommissionType)}
                            </div>
                          </div>
                          <div className="text-center p-1.5 rounded-lg bg-purple-50 border border-purple-200">
                            <div className="text-[8px] font-bold text-purple-600 uppercase">Lab</div>
                            <div className="text-[10px] font-extrabold text-purple-800">
                              {formatCommission(referral.labCommission, referral.labCommissionType)}
                            </div>
                          </div>
                          <div className="text-center p-1.5 rounded-lg bg-amber-50 border border-amber-200">
                            <div className="text-[8px] font-bold text-amber-600 uppercase">Fees</div>
                            <div className="text-[10px] font-extrabold text-amber-800">
                              {formatCommission(referral.feesCommission, referral.feesCommissionType)}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                          <button
                            onClick={() => { setSelectedReferral(referral); setShowDetailModal(true); }}
                            className="px-3 py-1.5 text-[11px] font-semibold text-indigo-600 bg-indigo-50 rounded-lg"
                          >
                            View
                          </button>
                          <button
                            onClick={() => handleEdit(referral)}
                            className="px-3 py-1.5 text-[11px] font-semibold text-blue-600 bg-blue-50 rounded-lg"
                          >
                            Edit
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* PAGINATION */}
        {totalRecords > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 mt-4 px-2">
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <span>Show</span>
              <select
                value={itemsPerPage}
                onChange={handleItemsPerPageChange}
                className="px-2 py-1 border border-gray-300 rounded-lg bg-white text-xs"
              >
                {[5, 10, 20, 50, 100].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
              <span>per page · {indexOfFirstItem + 1}–{Math.min(indexOfLastItem, totalRecords)} of {totalRecords}</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-2.5 py-1 text-xs font-semibold bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40"
              >
                Prev
              </button>
              {getPageNumbers().map((p, i) =>
                p === "..." ? (
                  <span key={`dots-${i}`} className="px-1 text-xs text-gray-400">…</span>
                ) : (
                  <button
                    key={p}
                    onClick={() => setCurrentPage(p)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-lg border ${
                      p === currentPage
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    {p}
                  </button>
                )
              )}
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage >= totalPages}
                className="px-2.5 py-1 text-xs font-semibold bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* CROP MODAL */}
        {showCropModal && cropImageSrc && (
          <CropModal
            imageSrc={cropImageSrc}
            onCrop={handleCropConfirm}
            onCancel={handleCropCancel}
          />
        )}

        {/* ADD / EDIT FORM MODAL */}
        {showForm && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100000] flex items-center justify-center p-3 overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[95vh] overflow-hidden flex flex-col">
              <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
                <h2 className="text-base font-bold text-gray-900">
                  {editingId ? `Edit ${referrerLabel}` : `Add New ${referrerLabel}`}
                </h2>
                <button onClick={cancelForm} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100">✕</button>
              </div>
              <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
                {isDoctorTab ? (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Doctor Name *</label>
                        <input name="doctorName" value={formData.doctorName} onChange={handleInputChange} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Organisation *</label>
                        <input name="doctorOrganization" value={formData.doctorOrganization} onChange={handleInputChange} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Phone</label>
                        <input name="doctorPhone" value={formData.doctorPhone} onChange={handleInputChange} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Specialization</label>
                        <input name="doctorSpecialization" value={formData.doctorSpecialization} onChange={handleInputChange} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Address</label>
                        <input name="doctorAddress" value={formData.doctorAddress} onChange={handleInputChange} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                      <input
                        type="checkbox"
                        checked={inHouseMode}
                        onChange={(e) => handleInHouseToggle(e.target.checked)}
                        className="rounded border-gray-300 text-blue-600"
                      />
                      <label className="text-xs font-semibold text-gray-700">In-house doctor (pick from list)</label>
                    </div>
                    {inHouseMode && (
                      <select
                        value={inHouseId}
                        onChange={(e) => handleInHouseSelect(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                      >
                        <option value="">— Select doctor —</option>
                        {inHouseLoading ? (
                          <option>Loading…</option>
                        ) : (
                          inHouseDoctors.map((d) => (
                            <option key={d._id || d.id} value={d._id || d.id}>
                              {d.name || d.doctorName} {d.specialization ? `— ${d.specialization}` : ""}
                            </option>
                          ))
                        )}
                      </select>
                    )}
                  </>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Customer Name *</label>
                      <input name="customerName" value={formData.customerName} onChange={handleInputChange} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Phone *</label>
                      <input name="customerPhone" value={formData.customerPhone} onChange={handleInputChange} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Organisation</label>
                      <input name="customerOrganization" value={formData.customerOrganization} onChange={handleInputChange} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Address</label>
                      <input name="customerAddress" value={formData.customerAddress} onChange={handleInputChange} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
                    </div>
                  </div>
                )}

                <div className="pt-2 border-t border-gray-100">
                  <p className="text-xs font-bold text-gray-500 uppercase mb-2">Commissions</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {COMMISSION_FIELDS.map((f) => (
                      <div key={f.key}>
                        <label className="block text-[10px] font-semibold text-gray-600 mb-1">{f.label}</label>
                        <div className="flex">
                          <input
                            name={f.key}
                            value={formData[f.key]}
                            onChange={handleInputChange}
                            className="flex-1 min-w-0 px-2 py-1.5 text-xs border border-gray-300 rounded-l-lg"
                            placeholder="0"
                          />
                          <select
                            name={f.typeKey}
                            value={formData[f.typeKey]}
                            onChange={handleInputChange}
                            className="px-1.5 text-xs border border-l-0 border-gray-300 rounded-r-lg bg-gray-50"
                          >
                            {COMMISSION_TYPE_OPTIONS.map((o) => (
                              <option key={o.value} value={o.value}>{o.label}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-[11px] text-gray-500 mt-2">
                    Total: <span className="font-bold text-gray-800">{formData.totalCommission || "0"}</span>
                  </p>
                </div>

                <div className="pt-2 border-t border-gray-100">
                  <p className="text-xs font-bold text-gray-500 uppercase mb-2">Discounts</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    {DISCOUNT_FIELDS.map((f) => (
                      <div key={f.key}>
                        <label className="block text-[10px] font-semibold text-gray-600 mb-1">{f.label}</label>
                        <div className="flex">
                          <input
                            name={f.key}
                            value={formData[f.key]}
                            onChange={handleInputChange}
                            className="flex-1 min-w-0 px-2 py-1.5 text-xs border border-gray-300 rounded-l-lg"
                            placeholder="0"
                          />
                          <select
                            name={f.typeKey}
                            value={formData[f.typeKey]}
                            onChange={handleInputChange}
                            className="px-1.5 text-xs border border-l-0 border-gray-300 rounded-r-lg bg-gray-50"
                          >
                            {DISCOUNT_UNIT_OPTIONS.map((o) => (
                              <option key={o.value} value={o.value}>{o.label}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-gray-100">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Onboard Date</label>
                    <input type="date" name="onboardDate" value={formData.onboardDate} onChange={handleInputChange} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Status</label>
                    <select name="status" value={formData.status} onChange={handleInputChange} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg">
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Notes</label>
                    <textarea name="referralNotes" value={formData.referralNotes} onChange={handleInputChange} rows={2} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
                  </div>
                </div>

                <div className="pt-2 border-t border-gray-100">
                  <p className="text-xs font-bold text-gray-500 uppercase mb-2">Payment QR</p>
                  <div className="flex items-center gap-3 flex-wrap">
                    {formData.paymentQrImage && (
                      <img
                        src={qrSrc(formData.paymentQrImage)}
                        alt="QR"
                        className="w-20 h-20 object-cover rounded-lg border border-gray-200"
                      />
                    )}
                    <label className="px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-full cursor-pointer hover:bg-indigo-100">
                      {qrUploading ? "Uploading…" : formData.paymentQrImage ? "Replace QR" : "Upload QR"}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleQrUpload}
                        className="hidden"
                        disabled={qrUploading}
                      />
                    </label>
                    {formData.paymentQrImage && (
                      <button
                        type="button"
                        onClick={() => {
                          setFormData((prev) => ({ ...prev, paymentQrImage: "" }));
                          setQrFile(null);
                        }}
                        className="px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-full hover:bg-red-100"
                      >
                        Remove QR
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                  <button type="button" onClick={cancelForm} className="px-4 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                    Cancel
                  </button>
                  <button type="submit" disabled={submitting} className="px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-50">
                    {submitting ? "Saving…" : editingId ? "Update" : "Save"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* DETAIL MODAL */}
        {showDetailModal && selectedReferral && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100000] flex items-center justify-center p-3 overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[95vh] overflow-hidden flex flex-col">
              <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
                <h2 className="text-base font-bold text-gray-900">
                  {isDoctorTab ? selectedReferral.doctorName : selectedReferral.customerName}
                </h2>
                <button onClick={() => setShowDetailModal(false)} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100">✕</button>
              </div>
              <div className="flex-1 overflow-y-auto p-5 space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-[10px] font-bold uppercase text-gray-400">Type</div>
                    <div className="font-semibold">{selectedReferral.referralType}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-gray-400">Status</div>
                    <div className="font-semibold capitalize">{selectedReferral.status}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-gray-400">Phone</div>
                    <div className="font-semibold">
                      {isDoctorTab ? selectedReferral.doctorPhone : selectedReferral.customerPhone}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-gray-400">Organisation</div>
                    <div className="font-semibold">
                      {isDoctorTab ? selectedReferral.doctorOrganization : selectedReferral.customerOrganization}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-gray-100">
                  <p className="text-xs font-bold text-gray-500 uppercase mb-2">Commissions</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {COMMISSION_FIELDS.map((f) => (
                      <div key={f.key} className="rounded-lg bg-blue-50 border border-blue-200 p-2">
                        <div className="text-[10px] font-bold text-blue-700 uppercase">{f.label}</div>
                        <div className="text-xs font-extrabold text-blue-900">
                          {formatCommission(selectedReferral[f.key], selectedReferral[f.typeKey])}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-gray-100">
                  <p className="text-xs font-bold text-gray-500 uppercase mb-2">Discounts</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    {DISCOUNT_FIELDS.map((f) => (
                      <div key={f.key} className="rounded-lg bg-amber-50 border border-amber-200 p-2">
                        <div className="text-[10px] font-bold text-amber-700 uppercase">{f.label}</div>
                        <div className="text-xs font-extrabold text-amber-900">
                          {formatDiscount(selectedReferral[f.key], selectedReferral[f.typeKey]) || "—"}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {selectedReferral.referralNotes && (
                  <div className="pt-3 border-t border-gray-100">
                    <p className="text-xs font-bold text-gray-500 uppercase mb-1">Notes</p>
                    <p className="text-xs text-gray-700 whitespace-pre-wrap">{selectedReferral.referralNotes}</p>
                  </div>
                )}

                {selectedReferral.paymentQrImage && (
                  <div className="pt-3 border-t border-gray-100">
                    <p className="text-xs font-bold text-gray-500 uppercase mb-1">Payment QR</p>
                    <img
                      src={qrSrc(selectedReferral.paymentQrImage)}
                      alt="QR"
                      className="w-32 h-32 object-cover rounded-lg border border-gray-200 cursor-pointer"
                      onClick={() => setQrPreview(qrSrc(selectedReferral.paymentQrImage))}
                    />
                  </div>
                )}
              </div>
              <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-gray-100 bg-gray-50">
                <button onClick={() => setShowDetailModal(false)} className="px-4 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                  Close
                </button>
                <button
                  onClick={() => { setShowDetailModal(false); handleEdit(selectedReferral); }}
                  className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  Edit
                </button>
              </div>
            </div>
          </div>
        )}

        {/* INACTIVE MODAL */}
        {showInactiveModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100000] flex items-center justify-center p-3 overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[95vh] overflow-hidden flex flex-col">
              <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
                <h2 className="text-base font-bold text-gray-900">Inactive {referrerLabelPlural}</h2>
                <button onClick={() => setShowInactiveModal(false)} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100">✕</button>
              </div>
              <div className="flex-1 overflow-y-auto p-5">
                {inactiveLoading ? (
                  <div className="py-8 text-center text-gray-500">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2" />
                    Loading…
                  </div>
                ) : inactiveReferrals.length === 0 ? (
                  <p className="py-8 text-center text-gray-500 text-sm">No inactive {referrerLabelPlural.toLowerCase()}.</p>
                ) : (
                  <div className="space-y-2">
                    {inactiveReferrals.map((r) => {
                      const name = isDoctorTab ? r.doctorName : r.customerName;
                      return (
                        <div key={r._id} className="flex items-center justify-between gap-2 p-3 border border-gray-200 rounded-lg">
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-800 truncate">{name}</div>
                            <div className="text-xs text-gray-500">
                              {isDoctorTab ? r.doctorOrganization : r.customerOrganization}
                            </div>
                          </div>
                          <button
                            onClick={() => handleActivateFromModal(r)}
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
                          >
                            Activate
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* QR PREVIEW LIGHTBOX */}
        {qrPreview && (
          <div className="fixed inset-0 bg-slate-900/80 z-[200000] flex items-center justify-center p-4" onClick={() => setQrPreview(null)}>
            <img src={qrPreview} alt="QR Preview" className="max-w-[90vw] max-h-[90vh] rounded-xl shadow-2xl" />
          </div>
        )}
      </main>
    </div>
  );
}