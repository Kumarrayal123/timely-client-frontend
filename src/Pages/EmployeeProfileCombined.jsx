import React, { useEffect, useMemo, useState } from "react";
import MyJobs from "./MyJobs";
import EmployeePersonalDocuments from "./EmployeePersonalDocuments";
import EmployeeLetters from "./EmployeeLetters";
import MyMedicalCertificate from "./MyMedicalCertificate";
import {
  FaBriefcase,
  FaFolderOpen,
  FaEnvelopeOpenText,
  FaFileMedical,
  FaUser,
  FaChartLine,
  FaRupeeSign,
  FaIdBadge,
  FaEdit,
  FaSave,
  FaTimes,
  FaEye,
  FaEyeSlash,
  FaSpinner,
  FaUniversity,
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaMoneyBillWave,
  FaBuilding,
  FaCode,
  FaLaptopCode,
  FaUserNurse,
  FaStethoscope,
  FaFlask,
  FaMicroscope,
  FaBullhorn,
  FaHandshake,
  FaUserTie,
  FaPalette,
  FaCalculator,
  FaChevronRight,
  FaWallet,
  FaEnvelope,
  FaUsers,
  FaShieldAlt,
  FaHeartbeat,
  FaHospital,
} from "react-icons/fa";
import { FiUserCheck, FiEye } from "react-icons/fi";
import axios from "axios";

const API_BASE_URL = "https://clientapi.timelyhealth.ai/api";

// Pin Code Utility
const PINCODE_DATA = {
  "110001": { city: "New Delhi", state: "Delhi" },
  "400001": { city: "Mumbai", state: "Maharashtra" },
  "700001": { city: "Kolkata", state: "West Bengal" },
  "600001": { city: "Chennai", state: "Tamil Nadu" },
  "560001": { city: "Bengaluru", state: "Karnataka" },
  "380001": { city: "Ahmedabad", state: "Gujarat" },
  "302001": { city: "Jaipur", state: "Rajasthan" },
  "411001": { city: "Pune", state: "Maharashtra" },
  "800001": { city: "Patna", state: "Bihar" },
  "500001": { city: "Hyderabad", state: "Telangana" },
  "847301": { city: "Samastipur", state: "Bihar" },
};

const getCityStateFromPincode = async (pincode) => {
  try {
    if (PINCODE_DATA[pincode]) return PINCODE_DATA[pincode];
    try {
      const response = await axios.get(`https://api.postalpincode.in/pincode/${pincode}`);
      if (response.data && response.data[0] && response.data[0].Status === "Success") {
        const postOffice = response.data[0].PostOffice[0];
        return { city: postOffice.District || postOffice.Name, state: postOffice.State, country: "India" };
      }
    } catch (apiError) { console.warn("External API failed"); }
    return null;
  } catch (error) { return null; }
};

// ============================================
// DEPARTMENT & ROLE VISUAL THEME ENGINE
// ============================================
const DEPARTMENT_THEMES = {
  Developer: {
    key: "Developer",
    bannerGradient: "linear-gradient(125deg, #0d1440 0%, #241f6b 42%, #4c1d95 76%, #6d28d9 100%)",
    glowPrimary: "rgba(129, 140, 248, 0.35)",
    glowSecondary: "rgba(168, 85, 247, 0.30)",
    avatarText: "#4338ca",
    rolePillBg: "rgba(99, 102, 241, 0.85)",
    rolePillBorder: "rgba(199, 210, 254, 0.45)",
    activeTabGradient: "linear-gradient(135deg, #4338ca 0%, #5b21b6 60%, #7c3aed 100%)",
    activeUnderline: "#4f46e5",
    viewBtnText: "#3730a3",
    motto: "Building Together",
    deptSubtitle: "Engineering & Tech Function",
    deptIcon: FaLaptopCode,
  },
  Nursing: {
    key: "Nursing",
    bannerGradient: "linear-gradient(125deg, #042f2e 0%, #0f766e 48%, #0284c7 100%)",
    glowPrimary: "rgba(45, 212, 191, 0.32)",
    glowSecondary: "rgba(56, 189, 248, 0.28)",
    avatarText: "#0f766e",
    rolePillBg: "rgba(13, 148, 136, 0.85)",
    rolePillBorder: "rgba(153, 246, 228, 0.45)",
    activeTabGradient: "linear-gradient(135deg, #0f766e 0%, #0891b2 100%)",
    activeUnderline: "#0d9488",
    viewBtnText: "#0f766e",
    motto: "Caring Together",
    deptSubtitle: "Ward & Patient Care Team",
    deptIcon: FaHeartbeat,
  },
  "Laboratory Medicine": {
    key: "Laboratory Medicine",
    bannerGradient: "linear-gradient(125deg, #082f49 0%, #0e7490 48%, #1d4ed8 100%)",
    glowPrimary: "rgba(34, 211, 238, 0.32)",
    glowSecondary: "rgba(96, 165, 250, 0.28)",
    avatarText: "#0e7490",
    rolePillBg: "rgba(8, 145, 178, 0.85)",
    rolePillBorder: "rgba(165, 243, 252, 0.45)",
    activeTabGradient: "linear-gradient(135deg, #0e7490 0%, #2563eb 100%)",
    activeUnderline: "#0891b2",
    viewBtnText: "#0e7490",
    motto: "Precision in Diagnostics",
    deptSubtitle: "Diagnostic & Lab Function",
    deptIcon: FaFlask,
  },
  Medical: {
    key: "Medical",
    bannerGradient: "linear-gradient(125deg, #022c22 0%, #047857 50%, #0d9488 100%)",
    glowPrimary: "rgba(52, 211, 153, 0.30)",
    glowSecondary: "rgba(45, 212, 191, 0.28)",
    avatarText: "#047857",
    rolePillBg: "rgba(5, 150, 105, 0.85)",
    rolePillBorder: "rgba(167, 243, 208, 0.45)",
    activeTabGradient: "linear-gradient(135deg, #047857 0%, #0d9488 100%)",
    activeUnderline: "#059669",
    viewBtnText: "#047857",
    motto: "Healing Together",
    deptSubtitle: "Clinical & Medical Practice",
    deptIcon: FaHospital,
  },
  Sales: {
    key: "Sales",
    bannerGradient: "linear-gradient(125deg, #172554 0%, #1e40af 50%, #0369a1 100%)",
    glowPrimary: "rgba(96, 165, 250, 0.34)",
    glowSecondary: "rgba(56, 189, 248, 0.28)",
    avatarText: "#1d4ed8",
    rolePillBg: "rgba(37, 99, 235, 0.85)",
    rolePillBorder: "rgba(191, 219, 254, 0.45)",
    activeTabGradient: "linear-gradient(135deg, #1d4ed8 0%, #0284c7 100%)",
    activeUnderline: "#2563eb",
    viewBtnText: "#1d4ed8",
    motto: "Scaling Together",
    deptSubtitle: "Revenue & Client Growth",
    deptIcon: FaHandshake,
  },
  "Digital Marketing": {
    key: "Digital Marketing",
    bannerGradient: "linear-gradient(125deg, #2e1065 0%, #6b21a8 50%, #be185d 100%)",
    glowPrimary: "rgba(192, 132, 252, 0.34)",
    glowSecondary: "rgba(244, 114, 182, 0.28)",
    avatarText: "#7e22ce",
    rolePillBg: "rgba(147, 51, 234, 0.85)",
    rolePillBorder: "rgba(233, 213, 255, 0.45)",
    activeTabGradient: "linear-gradient(135deg, #7c3aed 0%, #db2777 100%)",
    activeUnderline: "#9333ea",
    viewBtnText: "#7e22ce",
    motto: "Growing Reach Together",
    deptSubtitle: "Digital Growth & Campaigns",
    deptIcon: FaBullhorn,
  },
  Marketing: {
    key: "Marketing",
    bannerGradient: "linear-gradient(125deg, #4c0519 0%, #9d174d 50%, #6d28d9 100%)",
    glowPrimary: "rgba(244, 114, 182, 0.34)",
    glowSecondary: "rgba(167, 139, 250, 0.28)",
    avatarText: "#be185d",
    rolePillBg: "rgba(219, 39, 119, 0.82)",
    rolePillBorder: "rgba(251, 207, 232, 0.45)",
    activeTabGradient: "linear-gradient(135deg, #be185d 0%, #7c3aed 100%)",
    activeUnderline: "#db2777",
    viewBtnText: "#be185d",
    motto: "Creating Impact",
    deptSubtitle: "Brand & Communications Team",
    deptIcon: FaPalette,
  },
  Management: {
    key: "Management",
    bannerGradient: "linear-gradient(125deg, #0f172a 0%, #1e293b 45%, #3730a3 100%)",
    glowPrimary: "rgba(129, 140, 248, 0.32)",
    glowSecondary: "rgba(148, 163, 184, 0.28)",
    avatarText: "#1e293b",
    rolePillBg: "rgba(67, 56, 202, 0.85)",
    rolePillBorder: "rgba(199, 210, 254, 0.42)",
    activeTabGradient: "linear-gradient(135deg, #1e293b 0%, #4338ca 100%)",
    activeUnderline: "#3730a3",
    viewBtnText: "#1e293b",
    motto: "Leading Together",
    deptSubtitle: "Leadership & Operations",
    deptIcon: FaUserTie,
  },
  Consultant: {
    key: "Consultant",
    bannerGradient: "linear-gradient(125deg, #1e1b4b 0%, #3730a3 50%, #0f766e 100%)",
    glowPrimary: "rgba(129, 140, 248, 0.32)",
    glowSecondary: "rgba(45, 212, 191, 0.26)",
    avatarText: "#3730a3",
    rolePillBg: "rgba(79, 70, 229, 0.85)",
    rolePillBorder: "rgba(199, 210, 254, 0.45)",
    activeTabGradient: "linear-gradient(135deg, #4338ca 0%, #0d9488 100%)",
    activeUnderline: "#4338ca",
    viewBtnText: "#3730a3",
    motto: "Advising Excellence",
    deptSubtitle: "Advisory & Consulting Practice",
    deptIcon: FaBriefcase,
  },
  Finance: {
    key: "Finance",
    bannerGradient: "linear-gradient(125deg, #022c22 0%, #065f46 50%, #1e3a8a 100%)",
    glowPrimary: "rgba(52, 211, 153, 0.30)",
    glowSecondary: "rgba(96, 165, 250, 0.28)",
    avatarText: "#065f46",
    rolePillBg: "rgba(4, 120, 87, 0.85)",
    rolePillBorder: "rgba(167, 243, 208, 0.45)",
    activeTabGradient: "linear-gradient(135deg, #047857 0%, #1d4ed8 100%)",
    activeUnderline: "#059669",
    viewBtnText: "#065f46",
    motto: "Growing Together",
    deptSubtitle: "Finance & Accounts Function",
    deptIcon: FaCalculator,
  },
};

const resolveDepartmentTheme = (department = "", role = "") => {
  const deptStr = (department || "").trim().toLowerCase();
  const roleStr = (role || "").trim().toLowerCase();
  const combined = `${deptStr} ${roleStr}`;

  if (deptStr.includes("nurs") || (!deptStr && roleStr.includes("nurs"))) return DEPARTMENT_THEMES.Nursing;
  if (deptStr.includes("lab") || deptStr.includes("patholog") || deptStr.includes("diagnostic")) return DEPARTMENT_THEMES["Laboratory Medicine"];
  if (deptStr.includes("medic") || deptStr.includes("doc") || deptStr.includes("clinic")) return DEPARTMENT_THEMES.Medical;
  if (deptStr.includes("digital")) return DEPARTMENT_THEMES["Digital Marketing"];
  if (deptStr.includes("market") || deptStr.includes("brand")) return DEPARTMENT_THEMES.Marketing;
  if (deptStr.includes("sales") || deptStr.includes("business dev")) return DEPARTMENT_THEMES.Sales;
  if (deptStr.includes("financ") || deptStr.includes("account") || deptStr.includes("billing")) return DEPARTMENT_THEMES.Finance;
  if (deptStr.includes("manage") || deptStr.includes("admin") || deptStr.includes("hr") || deptStr.includes("operation")) return DEPARTMENT_THEMES.Management;
  if (deptStr.includes("consult")) return DEPARTMENT_THEMES.Consultant;
  if (deptStr.includes("develop") || deptStr.includes("it") || deptStr.includes("tech") || deptStr.includes("software") || deptStr.includes("eng")) return DEPARTMENT_THEMES.Developer;

  // Fallback by role when department is absent or custom
  if (combined.includes("nurs")) return DEPARTMENT_THEMES.Nursing;
  if (combined.includes("lab") || combined.includes("patholog") || combined.includes("phlebotom")) return DEPARTMENT_THEMES["Laboratory Medicine"];
  if (combined.includes("doctor") || combined.includes("physician") || combined.includes("surgeon") || combined.includes("medical")) return DEPARTMENT_THEMES.Medical;
  if (combined.includes("seo") || combined.includes("social") || combined.includes("digital")) return DEPARTMENT_THEMES["Digital Marketing"];
  if (combined.includes("market")) return DEPARTMENT_THEMES.Marketing;
  if (combined.includes("sales") || combined.includes("bde") || combined.includes("bdm")) return DEPARTMENT_THEMES.Sales;
  if (combined.includes("account") || combined.includes("finance")) return DEPARTMENT_THEMES.Finance;
  if (combined.includes("manager") || combined.includes("hr") || combined.includes("admin") || combined.includes("director")) return DEPARTMENT_THEMES.Management;
  if (combined.includes("consult")) return DEPARTMENT_THEMES.Consultant;

  return DEPARTMENT_THEMES.Developer;
};

const resolveRoleMeta = (role = "", department = "") => {
  const r = (role || "").toLowerCase();
  const d = (department || "").toLowerCase();
  const combined = `${r} ${d}`;

  if (r.includes("ui") || r.includes("ux") || r.includes("design")) {
    return { icon: FaPalette, screenTag: "UI/UX", roleSubtitle: "Active Design Designation" };
  }
  if (r.includes("qa") || r.includes("test") || r.includes("quality")) {
    return { icon: FaShieldAlt, screenTag: "QA ✓", roleSubtitle: "Quality Assurance Designation" };
  }
  if (r.includes("mern") || r.includes("full stack") || r.includes("frontend") || r.includes("backend") || r.includes("develop") || r.includes("software") || r.includes("engineer") || r.includes("react") || r.includes("node")) {
    return { icon: FaCode, screenTag: "</>", roleSubtitle: "Active Designation" };
  }
  if (combined.includes("nurs") || r.includes("ward") || r.includes("icu")) {
    return { icon: FaUserNurse, screenTag: "CARE", roleSubtitle: "Active Clinical Designation" };
  }
  if (r.includes("doctor") || r.includes("physician") || r.includes("surgeon") || r.includes("rmo") || combined.includes("medic")) {
    return { icon: FaStethoscope, screenTag: "MD +", roleSubtitle: "Active Medical Designation" };
  }
  if (combined.includes("lab") || r.includes("patholog") || r.includes("microbiolog") || r.includes("phlebotom")) {
    return { icon: FaMicroscope, screenTag: "LAB", roleSubtitle: "Active Diagnostic Designation" };
  }
  if (combined.includes("sales") || r.includes("bde") || r.includes("bdm") || r.includes("business")) {
    return { icon: FaHandshake, screenTag: "GROW", roleSubtitle: "Active Sales Designation" };
  }
  if (combined.includes("market") || r.includes("seo") || r.includes("social") || r.includes("content")) {
    return { icon: FaBullhorn, screenTag: "ADS", roleSubtitle: "Active Marketing Designation" };
  }
  if (r.includes("hr") || r.includes("recruit") || r.includes("talent")) {
    return { icon: FiUserCheck, screenTag: "HR", roleSubtitle: "Active People Designation" };
  }
  if (r.includes("account") || r.includes("financ") || r.includes("billing")) {
    return { icon: FaCalculator, screenTag: "₹", roleSubtitle: "Active Finance Designation" };
  }
  if (r.includes("manager") || r.includes("lead") || r.includes("head") || r.includes("director") || r.includes("admin")) {
    return { icon: FaUserTie, screenTag: "OPS", roleSubtitle: "Active Leadership Designation" };
  }
  if (combined.includes("consult") || r.includes("advis")) {
    return { icon: FaBriefcase, screenTag: "ADV", roleSubtitle: "Active Advisory Designation" };
  }

  return { icon: FaIdBadge, screenTag: "PRO", roleSubtitle: "Active Designation" };
};

// Role & Department Banner Scene Illustration
const DepartmentRoleIllustration = ({ deptKey, screenTag }) => {
  if (deptKey === "Developer") {
    return (
      <svg viewBox="0 0 320 170" className="w-64 sm:w-72 h-auto drop-shadow-2xl select-none" aria-hidden="true">
        <defs>
          <linearGradient id="devPedestal" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.35" />
            <stop offset="50%" stopColor="#818cf8" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#a855f7" stopOpacity="0.35" />
          </linearGradient>
          <linearGradient id="devScreen" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1e1b4b" />
            <stop offset="55%" stopColor="#312e81" />
            <stop offset="100%" stopColor="#5b21b6" />
          </linearGradient>
        </defs>
        {/* Glowing stage base */}
        <ellipse cx="165" cy="146" rx="135" ry="16" fill="url(#devPedestal)" />
        {/* Potted plant on left */}
        <g transform="translate(22, 46)">
          <path d="M22 44 C10 34, 4 22, 14 14 C22 18, 26 30, 26 44 Z" fill="#10b981" />
          <path d="M26 44 C26 26, 32 10, 42 12 C46 22, 36 36, 28 44 Z" fill="#34d399" />
          <path d="M18 44 C6 40, 0 34, 6 28 C14 30, 20 38, 22 44 Z" fill="#059669" />
          <path d="M26 44 C36 42, 46 34, 40 26 C32 28, 28 36, 26 44 Z" fill="#059669" />
          <path d="M11 44 L39 44 L34 74 C33 77, 17 77, 16 74 Z" fill="#f1f5f9" />
          <rect x="9" y="42" width="32" height="5" rx="2.5" fill="#ffffff" />
        </g>
        {/* Laptop */}
        <g transform="translate(92, 18)">
          <rect x="14" y="4" width="128" height="86" rx="8" fill="#cbd5e1" transform="skewX(-4)" />
          <rect x="17" y="7" width="122" height="80" rx="6" fill="#0f172a" transform="skewX(-4)" />
          <rect x="22" y="12" width="112" height="70" rx="4" fill="url(#devScreen)" transform="skewX(-4)" />
          {/* Code symbol */}
          <text x="76" y="55" textAnchor="middle" fill="#a5b4fc" fontSize="24" fontWeight="800" fontFamily="monospace" transform="skewX(-4)">
            {screenTag || "</>"}
          </text>
          {/* Laptop base */}
          <path d="M6 94 L138 94 L152 108 L-6 108 Z" fill="#e2e8f0" />
          <path d="M-6 108 L152 108 L148 113 L-2 113 Z" fill="#94a3b8" />
          <rect x="56" y="99" width="32" height="4" rx="2" fill="#cbd5e1" />
        </g>
        {/* Coffee mug on right */}
        <g transform="translate(248, 86)">
          <path d="M36 12 C46 12, 46 32, 36 32" fill="none" stroke="#1e293b" strokeWidth="4.5" strokeLinecap="round" />
          <rect x="6" y="6" width="32" height="36" rx="5" fill="#1e1b4b" stroke="#475569" strokeWidth="1" />
          <ellipse cx="22" cy="6" rx="16" ry="3.5" fill="#312e81" />
          <text x="22" y="29" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="700" fontFamily="monospace">
            &lt;/&gt;
          </text>
        </g>
      </svg>
    );
  }

  if (deptKey === "Nursing" || deptKey === "Medical") {
    return (
      <svg viewBox="0 0 320 170" className="w-64 sm:w-72 h-auto drop-shadow-2xl select-none" aria-hidden="true">
        <ellipse cx="165" cy="146" rx="130" ry="16" fill="rgba(45,212,191,0.3)" />
        {/* Clinical monitor */}
        <g transform="translate(75, 18)">
          <rect x="8" y="4" width="150" height="96" rx="12" fill="#0f172a" stroke="rgba(255,255,255,0.28)" strokeWidth="2" />
          <rect x="16" y="14" width="134" height="76" rx="7" fill="#042f2e" />
          <circle cx="28" cy="24" r="3.5" fill="#34d399" />
          <text x="37" y="27" fill="#a7f3d0" fontSize="9" fontWeight="700" fontFamily="sans-serif">
            {deptKey === "Nursing" ? "WARD VITALS" : "CLINICAL HUB"}
          </text>
          <text x="140" y="27" textAnchor="end" fill="#5eead4" fontSize="9" fontWeight="800">
            {screenTag}
          </text>
          <path
            d="M 22 58 L 48 58 L 56 36 L 65 76 L 75 44 L 84 64 L 92 58 L 116 58 L 123 42 L 130 70 L 138 58 L 146 58"
            fill="none"
            stroke="#2dd4bf"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="66" y="102" width="34" height="10" rx="3" fill="#cbd5e1" />
          <rect x="46" y="110" width="74" height="6" rx="3" fill="#e2e8f0" />
        </g>
        {/* Medical Cross Badge */}
        <g transform="translate(244, 70)">
          <rect x="0" y="0" width="46" height="46" rx="14" fill="#ffffff" />
          <rect x="19" y="10" width="8" height="26" rx="2" fill="#0d9488" />
          <rect x="10" y="19" width="26" height="8" rx="2" fill="#0d9488" />
        </g>
        {/* Plant */}
        <g transform="translate(20, 62)">
          <path d="M18 36 C8 28, 6 16, 15 10 C22 14, 24 26, 22 36 Z" fill="#34d399" />
          <path d="M22 36 C24 22, 30 10, 38 14 C40 24, 32 32, 24 36 Z" fill="#10b981" />
          <path d="M10 36 L34 36 L30 60 L14 60 Z" fill="#f8fafc" />
        </g>
      </svg>
    );
  }

  if (deptKey === "Laboratory Medicine") {
    return (
      <svg viewBox="0 0 320 170" className="w-64 sm:w-72 h-auto drop-shadow-2xl select-none" aria-hidden="true">
        <ellipse cx="165" cy="146" rx="130" ry="16" fill="rgba(56,189,248,0.32)" />
        {/* Lab Rack + Test Tubes */}
        <g transform="translate(65, 28)">
          <rect x="12" y="12" width="16" height="78" rx="8" fill="rgba(255,255,255,0.22)" stroke="#e0f2fe" strokeWidth="2" />
          <rect x="14" y="42" width="12" height="46" rx="6" fill="#22d3ee" />
          <rect x="44" y="4" width="16" height="86" rx="8" fill="rgba(255,255,255,0.22)" stroke="#e0f2fe" strokeWidth="2" />
          <rect x="46" y="34" width="12" height="54" rx="6" fill="#34d399" />
          <rect x="76" y="16" width="16" height="74" rx="8" fill="rgba(255,255,255,0.22)" stroke="#e0f2fe" strokeWidth="2" />
          <rect x="78" y="48" width="12" height="40" rx="6" fill="#818cf8" />
          <rect x="0" y="64" width="104" height="8" rx="4" fill="#f1f5f9" />
          <rect x="4" y="92" width="96" height="8" rx="4" fill="#cbd5e1" />
        </g>
        {/* Diagnostic Beaker */}
        <g transform="translate(194, 40)">
          <path d="M18 0 L46 0 L46 24 L64 68 C66 74, 62 80, 55 80 L9 80 C2 80, -2 74, 0 68 L18 24 Z" fill="rgba(255,255,255,0.18)" stroke="#bae6fd" strokeWidth="2.5" />
          <path d="M10 48 L54 48 L60 66 C61 71, 58 75, 53 75 L11 75 C6 75, 3 71, 4 66 Z" fill="#06b6d4" opacity="0.85" />
          <circle cx="24" cy="62" r="3" fill="#ffffff" opacity="0.8" />
          <circle cx="38" cy="56" r="2.2" fill="#ffffff" opacity="0.8" />
          <text x="32" y="34" textAnchor="middle" fill="#e0f2fe" fontSize="10" fontWeight="800">{screenTag}</text>
        </g>
      </svg>
    );
  }

  if (deptKey === "Sales" || deptKey === "Finance") {
    return (
      <svg viewBox="0 0 320 170" className="w-64 sm:w-72 h-auto drop-shadow-2xl select-none" aria-hidden="true">
        <ellipse cx="165" cy="146" rx="130" ry="16" fill="rgba(96,165,250,0.32)" />
        <g transform="translate(76, 20)">
          <rect x="8" y="6" width="154" height="96" rx="12" fill="#0f172a" stroke="rgba(255,255,255,0.28)" strokeWidth="2" />
          <rect x="16" y="14" width="138" height="80" rx="7" fill="#172554" />
          <rect x="28" y="58" width="18" height="26" rx="4" fill="#60a5fa" />
          <rect x="54" y="46" width="18" height="38" rx="4" fill="#38bdf8" />
          <rect x="80" y="34" width="18" height="50" rx="4" fill="#818cf8" />
          <rect x="106" y="22" width="18" height="62" rx="4" fill="#34d399" />
          <path d="M28 52 L60 40 L88 30 L120 18" fill="none" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="120" cy="18" r="4" fill="#fbbf24" />
          <rect x="66" y="102" width="36" height="10" rx="3" fill="#cbd5e1" />
          <rect x="48" y="110" width="72" height="6" rx="3" fill="#e2e8f0" />
        </g>
        <g transform="translate(248, 72)">
          <circle cx="22" cy="22" r="22" fill="#ffffff" />
          <text x="22" y="27" textAnchor="middle" fill="#1d4ed8" fontSize="13" fontWeight="800">{screenTag}</text>
        </g>
      </svg>
    );
  }

  if (deptKey === "Digital Marketing" || deptKey === "Marketing") {
    return (
      <svg viewBox="0 0 320 170" className="w-64 sm:w-72 h-auto drop-shadow-2xl select-none" aria-hidden="true">
        <ellipse cx="165" cy="146" rx="130" ry="16" fill="rgba(232,121,249,0.32)" />
        <g transform="translate(76, 20)">
          <rect x="8" y="6" width="154" height="96" rx="12" fill="#1e1b4b" stroke="rgba(255,255,255,0.28)" strokeWidth="2" />
          <rect x="16" y="14" width="138" height="80" rx="7" fill="#3b0764" />
          <circle cx="54" cy="54" r="22" fill="none" stroke="#f472b6" strokeWidth="7" strokeDasharray="95 45" />
          <circle cx="54" cy="54" r="10" fill="#c084fc" opacity="0.4" />
          <rect x="92" y="34" width="48" height="8" rx="4" fill="#f472b6" />
          <rect x="92" y="50" width="38" height="8" rx="4" fill="#c084fc" />
          <rect x="92" y="66" width="44" height="8" rx="4" fill="#38bdf8" />
          <rect x="66" y="102" width="36" height="10" rx="3" fill="#cbd5e1" />
          <rect x="48" y="110" width="72" height="6" rx="3" fill="#e2e8f0" />
        </g>
        <g transform="translate(248, 72)">
          <rect x="0" y="0" width="44" height="44" rx="14" fill="#ffffff" />
          <text x="22" y="27" textAnchor="middle" fill="#9333ea" fontSize="11" fontWeight="800">{screenTag}</text>
        </g>
      </svg>
    );
  }

  // Management / Consultant / Executive default
  return (
    <svg viewBox="0 0 320 170" className="w-64 sm:w-72 h-auto drop-shadow-2xl select-none" aria-hidden="true">
      <ellipse cx="165" cy="146" rx="130" ry="16" fill="rgba(129,140,248,0.32)" />
      <g transform="translate(76, 20)">
        <rect x="8" y="6" width="154" height="96" rx="12" fill="#0f172a" stroke="rgba(255,255,255,0.28)" strokeWidth="2" />
        <rect x="16" y="14" width="138" height="80" rx="7" fill="#1e293b" />
        <rect x="66" y="24" width="38" height="14" rx="4" fill="#6366f1" />
        <line x1="85" y1="38" x2="85" y2="52" stroke="#94a3b8" strokeWidth="2" />
        <line x1="46" y1="52" x2="124" y2="52" stroke="#94a3b8" strokeWidth="2" />
        <rect x="28" y="56" width="36" height="22" rx="5" fill="#334155" stroke="#818cf8" strokeWidth="1.5" />
        <rect x="106" y="56" width="36" height="22" rx="5" fill="#334155" stroke="#2dd4bf" strokeWidth="1.5" />
        <rect x="66" y="102" width="36" height="10" rx="3" fill="#cbd5e1" />
        <rect x="48" y="110" width="72" height="6" rx="3" fill="#e2e8f0" />
      </g>
      <g transform="translate(248, 72)">
        <rect x="0" y="0" width="44" height="44" rx="14" fill="#ffffff" />
        <text x="22" y="27" textAnchor="middle" fill="#3730a3" fontSize="11" fontWeight="800">{screenTag}</text>
      </g>
    </svg>
  );
};

// Soft curved decorative SVG wave inside each pastel stat card
const CardWaveDecoration = ({ fill }) => (
  <svg
    viewBox="0 0 300 60"
    preserveAspectRatio="none"
    className="absolute bottom-0 left-0 w-full h-11 pointer-events-none opacity-65"
    aria-hidden="true"
  >
    <path
      d="M0,36 C65,12 135,55 215,28 C255,14 280,22 300,32 L300,60 L0,60 Z"
      fill={fill}
    />
  </svg>
);

const EmployeeProfileCombined = () => {
  const [activeTab, setActiveTab] = useState("experience");
  const [empData, setEmpData] = useState({});
  const [salaryData, setSalaryData] = useState(null);
  const [loadingSalary, setLoadingSalary] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const employeeDataStr = localStorage.getItem("employeeData");
    if (employeeDataStr) {
      try {
        const data = JSON.parse(employeeDataStr);
        setEmpData(data);
        if (data.employeeId) {
          fetchEmployeeData(data.employeeId);
        }
      } catch (e) {
        console.error("Error parsing employeeData", e);
      }
    }
  }, []);

  const fetchEmployeeData = async (employeeId) => {
    setLoadingSalary(true);
    try {
      const response = await axios.get(
        `${API_BASE_URL}/employees/get-employee?employeeId=${employeeId}`
      );
      if (response.data && response.data.success) {
        setSalaryData(response.data.data);
        setEmpData(prev => ({ ...prev, ...response.data.data }));
        localStorage.setItem("employeeData", JSON.stringify({ ...JSON.parse(localStorage.getItem("employeeData") || "{}"), ...response.data.data }));
      }
    } catch (error) {
      console.error("Error fetching employee data:", error);
    } finally {
      setLoadingSalary(false);
    }
  };

  const getFirstName = () => {
    if (!empData) return "Employee";
    return empData.name?.split(' ')[0] || "Employee";
  };

  const getInitials = () => {
    if (!empData || !empData.name) return "?";
    const nameParts = empData.name.split(' ');
    if (nameParts.length >= 2) {
      return (nameParts[0][0] + nameParts[1][0]).toUpperCase();
    }
    return empData.name.charAt(0).toUpperCase();
  };

  const getJoinedOn = () => {
    if (!empData) return "N/A";
    const date = empData.joinDate || empData.createdAt || empData.joinedDate || empData.joiningDate;
    if (!date) return "N/A";
    try {
      return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return "N/A";
    }
  };

  const tabs = [
    {
      id: "experience",
      label: "Jobs / Experience",
      icon: <FaBriefcase />,
      shortDesc: "Your professional journey and work experience",
      component: <MyJobs />,
      color: "blue"
    },
    {
      id: "documents",
      label: "Personal Documents",
      icon: <FaFolderOpen />,
      shortDesc: "Access and verify your personal documents",
      component: <EmployeePersonalDocuments />,
      color: "emerald"
    },
    {
      id: "letters",
      label: "My Letters",
      icon: <FaEnvelopeOpenText />,
      shortDesc: "Official employment correspondence & letters",
      component: <EmployeeLetters />,
      color: "purple"
    },
    {
      id: "medical",
      label: "My Medical Certificate",
      icon: <FaFileMedical />,
      shortDesc: "Submitted medical certificates and validity",
      component: <MyMedicalCertificate />,
      color: "orange"
    },
    {
      id: "salary",
      label: "Salary Hike",
      icon: <FaChartLine />,
      shortDesc: "Salary breakdown, CTC & increment history",
      component: <SalaryHikeComponent employeeData={empData} salaryData={salaryData} loading={loadingSalary} />,
      color: "indigo"
    }
  ];

  const activeTabData = tabs.find(tab => tab.id === activeTab) || tabs[0];

  const joinedOn = useMemo(() => getJoinedOn(), [empData]);
  const firstName = useMemo(() => getFirstName(), [empData]);
  const initials = useMemo(() => getInitials(), [empData]);

  // Derived Department & Role theme (presentation only)
  const deptTheme = useMemo(
    () => resolveDepartmentTheme(empData.department, empData.role || empData.designation),
    [empData.department, empData.role, empData.designation]
  );
  const roleMeta = useMemo(
    () => resolveRoleMeta(empData.role || empData.designation, empData.department),
    [empData.role, empData.designation, empData.department]
  );

  const tenureLabel = useMemo(() => {
    const rawDate = empData?.joinDate || empData?.createdAt || empData?.joinedDate || empData?.joiningDate;
    if (!rawDate) return empData?.email || "Active Team Member";
    try {
      const start = new Date(rawDate);
      const now = new Date();
      if (isNaN(start.getTime())) return empData?.email || "Active Team Member";
      const months = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
      if (months >= 12) {
        const yrs = Math.floor(months / 12);
        return `Total Experience: ${yrs}+ Years`;
      }
      if (months > 0) return `Total Experience: ${months} Month${months > 1 ? "s" : ""}`;
      return "Total Experience: New Joiner";
    } catch {
      return empData?.email || "Active Team Member";
    }
  }, [empData]);

  const handleProfileUpdated = (updatedEmployee) => {
    setEmpData(prev => ({ ...prev, ...updatedEmployee }));
    setSalaryData(updatedEmployee);
    const stored = JSON.parse(localStorage.getItem("employeeData") || "{}");
    localStorage.setItem("employeeData", JSON.stringify({ ...stored, ...updatedEmployee }));
    setSuccessMessage("✅ Profile updated successfully!");
    setTimeout(() => setSuccessMessage(""), 3000);
  };

  const RoleIcon = roleMeta.icon;
  const DeptIcon = deptTheme.deptIcon;

  const inactiveTabIconColors = {
    blue: "text-indigo-600",
    emerald: "text-indigo-600",
    purple: "text-purple-600",
    orange: "text-orange-500",
    indigo: "text-indigo-600",
  };

  const sectionHeaderIconBg = {
    blue: "bg-indigo-100 text-indigo-600",
    emerald: "bg-emerald-100 text-emerald-600",
    purple: "bg-purple-100 text-purple-600",
    orange: "bg-orange-100 text-orange-600",
    indigo: "bg-indigo-100 text-indigo-600",
  };

  return (
    <div className="min-h-screen bg-[#f4f6fb] p-3 sm:p-5 md:p-7 font-sans text-slate-800">
      <div className="w-full max-w-none mx-auto space-y-5">

        {/* Success/Error Messages */}
        {successMessage && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-sm font-semibold text-emerald-700 flex items-center gap-2 shadow-sm">
            {successMessage}
          </div>
        )}
        {errorMessage && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-sm font-semibold text-rose-700 flex items-center gap-2 shadow-sm">
            {errorMessage}
          </div>
        )}

        {/* ─── HERO PROFILE BANNER (Dynamic Department & Role Theme) ─── */}
        <div
          className="relative overflow-hidden rounded-3xl px-5 py-6 sm:px-8 sm:py-7 text-white shadow-xl"
          style={{ background: deptTheme.bannerGradient }}
        >
          {/* Ambient Glows & Subtle Dot Pattern */}
          <div
            className="absolute -top-20 -right-12 w-72 h-72 rounded-full blur-3xl pointer-events-none"
            style={{ background: deptTheme.glowPrimary }}
          />
          <div
            className="absolute -bottom-24 left-1/3 w-80 h-60 rounded-full blur-3xl pointer-events-none"
            style={{ background: deptTheme.glowSecondary }}
          />
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage: "radial-gradient(rgba(255,255,255,0.45) 1px, transparent 1px)",
              backgroundSize: "16px 16px",
              maskImage: "radial-gradient(circle at 52% 45%, black 10%, transparent 65%)",
              WebkitMaskImage: "radial-gradient(circle at 52% 45%, black 10%, transparent 65%)",
            }}
          />

          {/* Top-Right View Details Button */}
          <button
            onClick={() => setShowViewModal(true)}
            className="sm:absolute sm:top-5 sm:right-6 z-20 mb-4 sm:mb-0 inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold bg-white hover:bg-slate-50 rounded-full shadow-lg transition-all hover:scale-[1.02] active:scale-95"
            style={{ color: deptTheme.viewBtnText }}
          >
            <FiEye className="w-4 h-4" />
            <span>View Details</span>
          </button>

          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
            {/* Left: Avatar + Identity + Role/Dept Info */}
            <div className="flex flex-col sm:flex-row items-center sm:items-center gap-5 w-full lg:w-auto text-center sm:text-left">
              {/* Circular Avatar with Online Dot */}
              <div className="relative shrink-0">
                <div
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white flex items-center justify-center text-3xl sm:text-4xl font-extrabold shadow-xl ring-4 ring-white/20"
                  style={{ color: deptTheme.avatarText }}
                  title={firstName}
                >
                  {empData.name ? empData.name.charAt(0).toUpperCase() : initials !== "?" ? initials : <FaUser size={30} />}
                </div>
                <span className="absolute bottom-1.5 right-1.5 w-5 h-5 rounded-full bg-emerald-500 border-[3px] border-white shadow-md" />
              </div>

              {/* Name, Role Pill, Department & Metadata */}
              <div className="space-y-2.5">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
                  {empData.name || "Employee Profile"}
                </h1>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold text-white backdrop-blur-md border shadow-sm"
                    style={{
                      backgroundColor: deptTheme.rolePillBg,
                      borderColor: deptTheme.rolePillBorder,
                    }}
                  >
                    <RoleIcon className="w-3.5 h-3.5 opacity-95" />
                    <span>{empData.role || empData.designation || "Team Member"}</span>
                  </span>

                  {empData.department && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-white/95 bg-white/15 backdrop-blur-md border border-white/20">
                      <DeptIcon className="w-3 h-3 opacity-90" />
                      <span>{empData.department}</span>
                    </span>
                  )}
                </div>

                {/* Email | ID | Salary */}
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-2 pt-1 text-xs sm:text-sm text-white/90">
                  {empData.email && (
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <FaEnvelope className="w-3.5 h-3.5 text-white/80" />
                      <span>{empData.email}</span>
                    </span>
                  )}
                  {empData.email && empData.employeeId && (
                    <span className="hidden sm:inline text-white/35">|</span>
                  )}
                  {empData.employeeId && (
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <FaIdBadge className="w-3.5 h-3.5 text-white/80" />
                      <span>ID: {empData.employeeId}</span>
                    </span>
                  )}
                  {empData.salaryPerMonth ? (
                    <>
                      <span className="hidden sm:inline text-white/35">|</span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-600/90 border border-emerald-400/40 text-white text-xs font-bold shadow-sm">
                        <FaWallet className="w-3 h-3" />
                        <span>₹{empData.salaryPerMonth.toLocaleString()}/mo</span>
                      </span>
                    </>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Right: Department & Role Themed Illustration */}
            <div className="hidden md:flex items-end justify-end lg:pr-14 pt-2 shrink-0">
              <DepartmentRoleIllustration
                deptKey={deptTheme.key}
                screenTag={roleMeta.screenTag}
              />
            </div>
          </div>
        </div>

        {/* ─── 4 PASTEL STAT CARDS (Employee ID, Department, Role, Joined On) ─── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {/* Card 1: Employee ID */}
          <div
            onClick={() => setShowViewModal(true)}
            className="relative overflow-hidden rounded-2xl p-4 sm:p-5 border border-blue-100/90 shadow-sm hover:shadow-md transition-all cursor-pointer flex items-center justify-between gap-3"
            style={{ background: "linear-gradient(135deg, #f3f8ff 0%, #ffffff 55%, #e6f0ff 100%)" }}
          >
            <CardWaveDecoration fill="#dbeafe" />
            <div className="relative z-10 flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-blue-100/90 text-blue-600 flex items-center justify-center shrink-0 shadow-inner">
                <FaUsers size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">Employee ID</p>
                <p className="text-lg font-extrabold text-slate-900 truncate leading-snug">
                  {empData.employeeId || "—"}
                </p>
                <p className="text-[11px] font-medium text-slate-500 truncate mt-0.5">
                  Registered Employee Code
                </p>
              </div>
            </div>
            <span className="relative z-10 w-7 h-7 rounded-full bg-blue-100/80 text-blue-600 flex items-center justify-center shrink-0">
              <FaChevronRight size={11} />
            </span>
          </div>

          {/* Card 2: Department */}
          <div
            onClick={() => setShowViewModal(true)}
            className="relative overflow-hidden rounded-2xl p-4 sm:p-5 border border-emerald-100/90 shadow-sm hover:shadow-md transition-all cursor-pointer flex items-center justify-between gap-3"
            style={{ background: "linear-gradient(135deg, #f2fbf6 0%, #ffffff 55%, #e3f9ee 100%)" }}
          >
            <CardWaveDecoration fill="#d1fae5" />
            <div className="relative z-10 flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100/90 text-emerald-600 flex items-center justify-center shrink-0 shadow-inner">
                <DeptIcon size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">Department</p>
                <p className="text-lg font-extrabold text-slate-900 truncate leading-snug">
                  {empData.department || "—"}
                </p>
                <p className="text-[11px] font-medium text-slate-500 truncate mt-0.5">
                  {empData.department ? deptTheme.deptSubtitle : "Current Team or Function"}
                </p>
              </div>
            </div>
            <span className="relative z-10 w-7 h-7 rounded-full bg-emerald-100/80 text-emerald-600 flex items-center justify-center shrink-0">
              <FaChevronRight size={11} />
            </span>
          </div>

          {/* Card 3: Role */}
          <div
            onClick={() => setShowViewModal(true)}
            className="relative overflow-hidden rounded-2xl p-4 sm:p-5 border border-orange-100/90 shadow-sm hover:shadow-md transition-all cursor-pointer flex items-center justify-between gap-3"
            style={{ background: "linear-gradient(135deg, #fff8ef 0%, #ffffff 55%, #ffedd5 100%)" }}
          >
            <CardWaveDecoration fill="#fed7aa" />
            <div className="relative z-10 flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-orange-100/90 text-orange-500 flex items-center justify-center shrink-0 shadow-inner">
                <RoleIcon size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">Role</p>
                <p className="text-lg font-extrabold text-slate-900 truncate leading-snug" title={empData.role || empData.designation || "Team Member"}>
                  {empData.role || empData.designation || "Team Member"}
                </p>
                <p className="text-[11px] font-medium text-slate-500 truncate mt-0.5">
                  {roleMeta.roleSubtitle}
                </p>
              </div>
            </div>
            <span className="relative z-10 w-7 h-7 rounded-full bg-orange-100/80 text-orange-500 flex items-center justify-center shrink-0">
              <FaChevronRight size={11} />
            </span>
          </div>

          {/* Card 4: Joined On */}
          <div
            onClick={() => setShowViewModal(true)}
            className="relative overflow-hidden rounded-2xl p-4 sm:p-5 border border-purple-100/90 shadow-sm hover:shadow-md transition-all cursor-pointer flex items-center justify-between gap-3"
            style={{ background: "linear-gradient(135deg, #f8f5ff 0%, #ffffff 55%, #ede9fe 100%)" }}
          >
            <CardWaveDecoration fill="#e9d5ff" />
            {/* Subtle decorative calendar motif in bottom-right */}
            <FaCalendarAlt
              className="absolute -bottom-1 right-6 text-purple-300/35 pointer-events-none"
              size={44}
            />
            <div className="relative z-10 flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-purple-100/90 text-purple-600 flex items-center justify-center shrink-0 shadow-inner">
                <FaCalendarAlt size={19} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">Joined On</p>
                <p className="text-lg font-extrabold text-slate-900 truncate leading-snug">
                  {joinedOn}
                </p>
                <p className="text-[11px] font-medium text-slate-500 truncate mt-0.5">
                  {tenureLabel}
                </p>
              </div>
            </div>
            <span className="relative z-10 w-7 h-7 rounded-full bg-purple-100/80 text-purple-600 flex items-center justify-center shrink-0">
              <FaChevronRight size={11} />
            </span>
          </div>
        </div>

        {/* ─── HORIZONTAL PROFILE SECTIONS NAVIGATION PILLS ─── */}
        <div className="overflow-x-auto pb-1">
          <div className="flex items-center gap-3 min-w-max">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <div key={tab.id} className="flex flex-col items-stretch">
                  <button
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2.5 px-4 sm:px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all border ${
                      isActive
                        ? "text-white border-transparent shadow-md"
                        : "bg-white text-slate-700 border-slate-200/80 shadow-sm hover:border-slate-300 hover:bg-slate-50"
                    }`}
                    style={isActive ? { background: deptTheme.activeTabGradient } : undefined}
                  >
                    <span className={`text-sm ${isActive ? "text-white" : inactiveTabIconColors[tab.color]}`}>
                      {tab.icon}
                    </span>
                    <span>{tab.label}</span>
                  </button>
                  <div
                    className="h-[3px] rounded-full mt-1.5 transition-all mx-2"
                    style={{
                      backgroundColor: isActive ? deptTheme.activeUnderline : "transparent",
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* ─── MAIN CONTENT AREA ─── */}
        <div className="w-full">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden w-full">
            <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-slate-50/80 via-white to-slate-50/40">
              <div className="flex items-center gap-3.5">
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-base shadow-sm ${sectionHeaderIconBg[activeTabData.color]}`}>
                  {activeTabData.icon}
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900">{activeTabData.label}</h3>
                  <p className="text-xs font-medium text-slate-500 mt-0.5">{activeTabData.shortDesc}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowViewModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50/90 hover:bg-indigo-100 border border-indigo-100 text-xs font-bold transition-colors"
                style={{ color: deptTheme.viewBtnText }}
              >
                <FaChartLine className="w-3.5 h-3.5" />
                <span>{deptTheme.motto}</span>
                <FaChevronRight className="w-2.5 h-2.5 opacity-80" />
              </button>
            </div>
            <div className="p-4 sm:p-6">
              {activeTabData.component}
            </div>
          </div>
        </div>

        {/* View Details Modal */}
        {showViewModal && (
          <ViewDetailsModal
            empData={empData}
            deptTheme={deptTheme}
            roleMeta={roleMeta}
            onClose={() => setShowViewModal(false)}
            onEdit={() => {
              setShowViewModal(false);
              setShowEditModal(true);
            }}
          />
        )}

        {/* Edit Profile Modal */}
        {showEditModal && (
          <EditProfileModal
            employee={empData}
            onClose={() => setShowEditModal(false)}
            onSave={handleProfileUpdated}
            setErrorMessage={setErrorMessage}
          />
        )}
      </div>
    </div>
  );
};

// ============================================
// VIEW DETAILS MODAL — All employee data
// ============================================
const ViewDetailsModal = ({ empData, deptTheme, roleMeta, onClose, onEdit }) => {
  const getLocationName = (loc) => {
    if (!loc) return "Not assigned";
    if (typeof loc === 'object' && loc.name) return loc.name;
    return loc;
  };

  const formatDate = (d) => {
    if (!d) return "N/A";
    try {
      return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch { return "N/A"; }
  };

  const RoleIcon = roleMeta?.icon || FaIdBadge;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl bg-white shadow-2xl rounded-2xl flex flex-col max-h-[92vh] overflow-hidden border border-slate-200">
        {/* Header */}
        <div
          className="flex items-center justify-between p-5 text-white"
          style={{ background: deptTheme?.bannerGradient || "linear-gradient(125deg, #1e1b4b 0%, #4c1d95 100%)" }}
        >
          <div className="flex items-center gap-3.5">
            <div
              className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-lg font-extrabold shadow-md"
              style={{ color: deptTheme?.avatarText || "#4338ca" }}
            >
              {empData.name ? empData.name.charAt(0).toUpperCase() : <FaUser />}
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                {empData.name || "Employee"}
              </h3>
              <p className="text-xs font-medium text-white/85 mt-0.5 flex flex-wrap items-center gap-2">
                <span>ID: <strong className="text-white">{empData.employeeId || "N/A"}</strong></span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <RoleIcon className="w-3 h-3" /> {empData.role || empData.designation || "Team Member"}
                </span>
                {empData.department && (
                  <>
                    <span>•</span>
                    <span>{empData.department}</span>
                  </>
                )}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-white/80 hover:text-white hover:bg-white/15 rounded-xl transition-all">
            <FaTimes className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#f4f6fb]">
          <ViewSection title="Basic Details" icon={<FaUser />} color="blue">
            <ViewField label="Full Name" value={empData.name} />
            <ViewField label="Email" value={empData.email} />
            <ViewField label="Phone" value={empData.phone} />
            <ViewField label="Alternate Number" value={empData.alternateNumber} />
            <ViewField label="Parents Name" value={empData.parentsName} />
            <ViewField label="Gender" value={empData.gender} />
            <ViewField label="Date of Birth" value={formatDate(empData.dob)} />
            <ViewField label="Employee ID" value={empData.employeeId} />
            <ViewField label="Join Date" value={formatDate(empData.joinDate)} />
          </ViewSection>

          <ViewSection title="Address Details" icon={<FaMapMarkerAlt />} color="green">
            <ViewField label="Address Line 1" value={empData.addressLine1} />
            <ViewField label="Address Line 2" value={empData.addressLine2} />
            <ViewField label="City" value={empData.city} />
            <ViewField label="State" value={empData.state} />
            <ViewField label="Pin Code" value={empData.pinCode} />
            <ViewField label="Country" value={empData.country} />
            {empData.address && (
              <div className="col-span-1 sm:col-span-2 lg:col-span-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="text-slate-500 block mb-1 text-[10px] uppercase font-bold tracking-wider">Full Address</span>
                <span className="font-semibold text-slate-800 text-sm">{empData.address}</span>
              </div>
            )}
          </ViewSection>

          <ViewSection title="Office Details" icon={<FaBuilding />} color="purple">
            <ViewField label="Department" value={empData.department} />
            <ViewField label="Role / Designation" value={empData.role || empData.designation} />
            <ViewField label="Work Location" value={getLocationName(empData.location)} />
            <ViewField label="Employment Type" value={empData.employmentType} />
            <ViewField label="Reporting Manager" value={empData.reportingManager} />
            <ViewField label="Status" value={empData.status || "active"} />
          </ViewSection>

          <ViewSection title="Bank & Documents" icon={<FaUniversity />} color="indigo">
            <ViewField label="Bank Name" value={empData.bankName} />
            <ViewField label="Bank Account No" value={empData.bankAccountNo || empData.bankAccount} />
            <ViewField label="IFSC Code" value={empData.ifscCode || empData.ifsc} />
            <ViewField label="PAN Card Number" value={empData.panNumber || empData.panCard} highlight />
            <ViewField label="Aadhaar Card Number" value={empData.aadharNumber || empData.aadharCard || empData.aadhaarNumber} highlight />
            <ViewField label="UAN Number" value={empData.uanNumber} />
            <ViewField label="PF Number" value={empData.pfNumber} />
            <ViewField label="ESIC Number" value={empData.esicNumber} />
          </ViewSection>

          <ViewSection title="Salary Details" icon={<FaMoneyBillWave />} color="emerald">
            <ViewField label="Basic Pay" value={`₹${(empData.basicPay || 0).toLocaleString()}`} />
            <ViewField label="HRA" value={`₹${(empData.hra || 0).toLocaleString()}`} />
            <ViewField label="Conveyance" value={`₹${(empData.conveyanceAllowance || 0).toLocaleString()}`} />
            <ViewField label="Medical" value={`₹${(empData.medicalAllowance || 0).toLocaleString()}`} />
            <ViewField label="Performance" value={`₹${(empData.performanceAllowance || 0).toLocaleString()}`} />
            <ViewField label="Special Allowance" value={`₹${(empData.specialAllowance || 0).toLocaleString()}`} />
            <ViewField label="Net Salary" value={`₹${(empData.salaryPerMonth || 0).toLocaleString()}`} highlightGreen />
            <ViewField label="Yearly CTC" value={`₹${(empData.ctc || 0).toLocaleString()}`} highlightGreen />
          </ViewSection>

          <ViewSection title="HR & Leave Policy" icon={<FaCalendarAlt />} color="orange">
            <ViewField label="Shift Type" value={empData.shiftType} />
            <ViewField label="Shift Hours" value={`${empData.shiftHours || 8} hrs`} />
            <ViewField label="Week Off Day" value={empData.weekOffDay} />
            <ViewField label="Week Offs/Month" value={empData.weekOffPerMonth} />
            <ViewField label="Max CL" value={empData.maxCL} />
            <ViewField label="Max SL" value={empData.maxSL} />
            <ViewField label="Max EL" value={empData.maxEL} />
            <ViewField label="Max Comp Off" value={empData.maxCompOff} />
          </ViewSection>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 p-4 border-t border-slate-100 bg-white">
          <button onClick={onClose} className="px-5 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold rounded-xl text-sm transition-all">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// View Section wrapper
const ViewSection = ({ title, icon, color = "blue", children }) => {
  const colorMap = {
    blue: "text-blue-600 bg-blue-50 border-blue-100",
    green: "text-emerald-600 bg-emerald-50 border-emerald-100",
    purple: "text-purple-600 bg-purple-50 border-purple-100",
    indigo: "text-indigo-600 bg-indigo-50 border-indigo-100",
    emerald: "text-emerald-600 bg-emerald-50 border-emerald-100",
    orange: "text-orange-600 bg-orange-50 border-orange-100",
  };
  const cls = colorMap[color] || colorMap.blue;
  const [textColor, bgColor, borderColor] = cls.split(' ');

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-2.5 bg-slate-50/50">
        <div className={`w-8 h-8 rounded-xl ${bgColor} border ${borderColor} flex items-center justify-center ${textColor}`}>
          {React.cloneElement(icon, { size: 14 })}
        </div>
        <h3 className="text-sm font-bold text-slate-800">{title}</h3>
      </div>
      <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {children}
      </div>
    </div>
  );
};

// View Field
const ViewField = ({ label, value, highlight, highlightGreen }) => {
  return (
    <div className="bg-slate-50/80 p-3 rounded-xl border border-slate-100">
      <span className="text-slate-500 block mb-1 text-[10px] uppercase font-bold tracking-wider">{label}</span>
      <span className={`font-semibold text-sm break-all ${
        highlightGreen ? 'text-emerald-600' :
        highlight ? 'text-slate-900' :
        'text-slate-800'
      }`}>
        {value || "N/A"}
      </span>
    </div>
  );
};

// ============================================
// EDIT PROFILE MODAL
// ============================================
const EditProfileModal = ({ employee, onClose, onSave, setErrorMessage }) => {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phone: "",
    alternateNumber: "",
    parentsName: "",
    gender: "",
    dob: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    pinCode: "",
    country: "India",
    bankName: "",
    bankAccountNo: "",
    ifscCode: "",
    panNumber: "",
    aadharNumber: "",
    uanNumber: "",
    pfNumber: "",
    esicNumber: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (employee) {
      const nameParts = employee.name ? employee.name.trim().split(' ') : ['', ''];
      setForm({
        firstName: employee.firstName || nameParts[0] || "",
        lastName: employee.lastName || nameParts.slice(1).join(' ') || "",
        email: employee.email || "",
        password: "",
        phone: employee.phone || "",
        alternateNumber: employee.alternateNumber || "",
        parentsName: employee.parentsName || "",
        gender: employee.gender || "",
        dob: employee.dob ? new Date(employee.dob).toISOString().split('T')[0] : "",
        addressLine1: employee.addressLine1 || "",
        addressLine2: employee.addressLine2 || "",
        city: employee.city || "",
        state: employee.state || "",
        pinCode: employee.pinCode || "",
        country: employee.country || "India",
        bankName: employee.bankName || "",
        bankAccountNo: employee.bankAccountNo || employee.bankAccount || "",
        ifscCode: employee.ifscCode || employee.ifsc || "",
        panNumber: employee.panNumber || employee.panCard || "",
        aadharNumber: employee.aadharNumber || employee.aadharCard || employee.aadhaarNumber || "",
        uanNumber: employee.uanNumber || "",
        pfNumber: employee.pfNumber || "",
        esicNumber: employee.esicNumber || "",
      });
    }
  }, [employee]);

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handlePinCodeChange = async (value) => {
    setForm(prev => ({ ...prev, pinCode: value }));
    if (value.length === 6) {
      try {
        const locationData = await getCityStateFromPincode(value);
        if (locationData) {
          setForm(prev => ({
            ...prev,
            city: locationData.city || prev.city,
            state: locationData.state || prev.state,
          }));
        }
      } catch (e) { /* ignore */ }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      if (!form.phone || form.phone.length !== 10) {
        throw new Error("Phone number must be 10 digits");
      }
      if (form.pinCode && form.pinCode.length !== 6) {
        throw new Error("Pin code must be 6 digits");
      }

      const payload = {
        firstName: form.firstName,
        lastName: form.lastName,
        name: `${form.firstName} ${form.lastName}`.trim(),
        email: form.email,
        phone: form.phone,
        alternateNumber: form.alternateNumber,
        parentsName: form.parentsName,
        gender: form.gender,
        dob: form.dob || null,
        addressLine1: form.addressLine1,
        addressLine2: form.addressLine2,
        city: form.city,
        state: form.state,
        pinCode: form.pinCode,
        country: form.country,
        bankName: form.bankName,
        bankAccountNo: form.bankAccountNo,
        ifscCode: form.ifscCode,
        panNumber: form.panNumber ? form.panNumber.toUpperCase() : "",
        aadharNumber: form.aadharNumber ? String(form.aadharNumber).replace(/\D/g, '').slice(0, 12) : "",
        uanNumber: form.uanNumber,
        pfNumber: form.pfNumber,
        esicNumber: form.esicNumber,
      };
      if (form.password) payload.password = form.password;

      const response = await axios.put(
        `${API_BASE_URL}/employees/update/${employee._id}`,
        payload
      );

      if (response.data.success) {
        setSuccess("✅ Profile updated successfully!");
        setTimeout(() => {
          onSave(response.data.employee);
          onClose();
        }, 800);
      } else {
        throw new Error(response.data.message || "Failed to update");
      }
    } catch (err) {
      console.error("Update error:", err);
      const msg = err.response?.data?.message || err.message || "Something went wrong";
      setError(msg);
      if (setErrorMessage) setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl bg-white shadow-2xl rounded-2xl flex flex-col max-h-[92vh] overflow-hidden border border-slate-200">
        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/70">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FaEdit className="text-indigo-600" /> Edit My Profile
            </h3>
            <p className="text-[11px] font-medium text-slate-500 mt-0.5">Update your personal, contact & bank details</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-all">
            <FaTimes className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-5 bg-[#f4f6fb]">
          {error && (<div className="p-3 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl">❌ {error}</div>)}
          {success && (<div className="p-3 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl">{success}</div>)}

          <EditSection title="Basic Details" icon={<FaUser className="text-indigo-600" />}>
            <Field label="First Name *">
              <input type="text" value={form.firstName} onChange={(e) => handleChange('firstName', e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all" required />
            </Field>
            <Field label="Last Name">
              <input type="text" value={form.lastName} onChange={(e) => handleChange('lastName', e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all" />
            </Field>
            <Field label="Email *">
              <input type="email" value={form.email} onChange={(e) => handleChange('email', e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all" required />
            </Field>
            <Field label="Phone *">
              <input type="text" value={form.phone} onChange={(e) => handleChange('phone', e.target.value.replace(/\D/g, '').slice(0, 10))} maxLength={10} className="w-full p-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all" required />
            </Field>
            <Field label="Alternate Number">
              <input type="text" value={form.alternateNumber} onChange={(e) => handleChange('alternateNumber', e.target.value.replace(/\D/g, '').slice(0, 10))} maxLength={10} className="w-full p-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all" />
            </Field>
            <Field label="Parents Name">
              <input type="text" value={form.parentsName} onChange={(e) => handleChange('parentsName', e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all" />
            </Field>
            <Field label="Gender">
              <select value={form.gender} onChange={(e) => handleChange('gender', e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all bg-white">
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </Field>
            <Field label="Date of Birth">
              <input type="date" value={form.dob} onChange={(e) => handleChange('dob', e.target.value)} max={new Date().toISOString().split('T')[0]} className="w-full p-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all" />
            </Field>
            <Field label="Password (Leave blank to keep current)">
              <div className="relative">
                <input type={showPassword ? "text" : "password"} value={form.password} onChange={(e) => handleChange('password', e.target.value)} placeholder="New password" className="w-full p-2.5 pr-10 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3 text-slate-400 hover:text-slate-600">
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </Field>
          </EditSection>

          <EditSection title="Address Details" icon={<FaMapMarkerAlt className="text-emerald-600" />}>
            <Field label="Address Line 1">
              <input type="text" value={form.addressLine1} onChange={(e) => handleChange('addressLine1', e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all" />
            </Field>
            <Field label="Address Line 2">
              <input type="text" value={form.addressLine2} onChange={(e) => handleChange('addressLine2', e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all" />
            </Field>
            <Field label="Pin Code">
              <input type="text" value={form.pinCode} onChange={(e) => handlePinCodeChange(e.target.value.replace(/\D/g, '').slice(0, 6))} maxLength={6} className="w-full p-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all" />
            </Field>
            <Field label="City">
              <input type="text" value={form.city} onChange={(e) => handleChange('city', e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all" />
            </Field>
            <Field label="State">
              <input type="text" value={form.state} onChange={(e) => handleChange('state', e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all" />
            </Field>
            <Field label="Country">
              <select value={form.country} onChange={(e) => handleChange('country', e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all bg-white">
                <option value="India">India</option>
                <option value="USA">USA</option>
                <option value="UK">UK</option>
              </select>
            </Field>
          </EditSection>

          <EditSection title="Bank & Documents" icon={<FaUniversity className="text-purple-600" />}>
            <Field label="Bank Name">
              <input type="text" value={form.bankName} onChange={(e) => handleChange('bankName', e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all" />
            </Field>
            <Field label="Bank Account Number">
              <input type="text" value={form.bankAccountNo} onChange={(e) => handleChange('bankAccountNo', e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all" />
            </Field>
            <Field label="IFSC Code">
              <input type="text" value={form.ifscCode} onChange={(e) => handleChange('ifscCode', e.target.value.toUpperCase())} className="w-full p-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all" />
            </Field>

            <Field label="PAN Card Number">
              <input type="text" value={form.panNumber} onChange={(e) => handleChange('panNumber', e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10))} placeholder="ABCDE1234F" maxLength={10} className="w-full p-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all tracking-wider uppercase" />
              <p className="text-[10px] font-medium text-slate-500 mt-1">Format: 5 letters + 4 digits + 1 letter</p>
            </Field>

            <Field label="Aadhaar Card Number">
              <input type="text" value={form.aadharNumber} onChange={(e) => handleChange('aadharNumber', e.target.value.replace(/\D/g, '').slice(0, 12))} placeholder="12-digit Aadhaar number" maxLength={12} className="w-full p-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all tracking-wider" />
              <p className="text-[10px] font-medium text-slate-500 mt-1">12 digits, no spaces</p>
            </Field>

            <Field label="UAN Number">
              <input type="text" value={form.uanNumber} onChange={(e) => handleChange('uanNumber', e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all" />
            </Field>
            <Field label="PF Number">
              <input type="text" value={form.pfNumber} onChange={(e) => handleChange('pfNumber', e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all" />
            </Field>
            <Field label="ESIC Number">
              <input type="text" value={form.esicNumber} onChange={(e) => handleChange('esicNumber', e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all" />
            </Field>
          </EditSection>

          <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-[11px] font-medium text-blue-700 flex items-start gap-2">
            <span className="mt-0.5">ℹ️</span>
            <div>
              <strong className="block text-blue-800">Note:</strong> You can update your personal & bank details here.
              For changes to Department, Role, Salary, or Shift, please contact HR/Admin.
            </div>
          </div>
        </form>

        <div className="flex justify-end gap-2 p-4 border-t border-slate-100 bg-white">
          <button type="button" onClick={onClose} className="px-5 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold rounded-xl text-sm transition-all">
            Cancel
          </button>
          <button onClick={handleSubmit} disabled={loading} className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-bold rounded-xl text-sm transition-all shadow-sm flex items-center gap-2">
            {loading ? (<><FaSpinner className="animate-spin" /> Saving...</>) : (<><FaSave /> Save Changes</>)}
          </button>
        </div>
      </div>
    </div>
  );
};

const EditSection = ({ title, icon, children }) => (
  <div className="border border-slate-200/80 rounded-2xl p-4 bg-white shadow-sm">
    <h4 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
      {icon} {title}
    </h4>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {children}
    </div>
  </div>
);

const Field = ({ label, children }) => (
  <div>
    <label className="block mb-1.5 text-[11px] font-bold text-slate-600 uppercase tracking-wide">
      {label}
    </label>
    {children}
  </div>
);

// ============================================
// SALARY HIKE COMPONENT
// ============================================
const SalaryHikeComponent = ({ employeeData, salaryData, loading }) => {
  const [currentSalary, setCurrentSalary] = useState(0);
  const [increments, setIncrements] = useState([]);
  const [totalHike, setTotalHike] = useState(0);
  const [initialSalary, setInitialSalary] = useState(0);

  useEffect(() => {
    if (salaryData) {
      setCurrentSalary(salaryData.salaryPerMonth || 0);
      setIncrements(salaryData.salaryIncrements || []);

      const incs = salaryData.salaryIncrements || [];
      if (incs.length > 0) {
        const lastInc = incs[incs.length - 1];
        setInitialSalary(lastInc?.oldSalaryPerMonth || 0);
        let total = 0;
        incs.forEach(inc => {
          total += (inc.newSalaryPerMonth - inc.oldSalaryPerMonth);
        });
        setTotalHike(total);
      } else {
        setInitialSalary(salaryData.salaryPerMonth || 0);
      }
    }
  }, [salaryData]);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
      return new Date(dateString).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch { return "N/A"; }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-8 border border-slate-100">
        <div className="flex items-center justify-center min-h-[200px]">
          <div className="text-center">
            <div className="w-10 h-10 mx-auto mb-3 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
            <p className="text-sm font-semibold text-slate-500">Loading salary details...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          className="rounded-2xl p-4 border border-purple-100 shadow-sm flex items-center gap-3.5"
          style={{ background: "linear-gradient(135deg, #f8f5ff 0%, #ffffff 70%, #ede9fe 100%)" }}
        >
          <div className="w-11 h-11 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
            <FaWallet size={18} />
          </div>
          <div>
            <p className="text-xl font-extrabold text-slate-900">₹{currentSalary.toLocaleString()}</p>
            <p className="text-[11px] font-medium text-slate-500">Current Salary / mo</p>
          </div>
        </div>

        <div
          className="rounded-2xl p-4 border border-blue-100 shadow-sm flex items-center gap-3.5"
          style={{ background: "linear-gradient(135deg, #f3f8ff 0%, #ffffff 70%, #e0f2fe 100%)" }}
        >
          <div className="w-11 h-11 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
            <FaRupeeSign size={18} />
          </div>
          <div>
            <p className="text-xl font-extrabold text-slate-900">₹{initialSalary.toLocaleString()}</p>
            <p className="text-[11px] font-medium text-slate-500">Initial Starting Salary</p>
          </div>
        </div>

        <div
          className="rounded-2xl p-4 border border-emerald-100 shadow-sm flex items-center gap-3.5"
          style={{ background: "linear-gradient(135deg, #f2fbf6 0%, #ffffff 70%, #d1fae5 100%)" }}
        >
          <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <FaChartLine size={18} />
          </div>
          <div>
            <p className="text-xl font-extrabold text-emerald-600">+₹{totalHike.toLocaleString()}</p>
            <p className="text-[11px] font-medium text-slate-500">
              Total Hike ({initialSalary > 0 ? `${Math.round((totalHike / initialSalary) * 100)}%` : 'N/A'})
            </p>
          </div>
        </div>

        <div
          className="rounded-2xl p-4 border border-orange-100 shadow-sm flex items-center gap-3.5"
          style={{ background: "linear-gradient(135deg, #fff8ef 0%, #ffffff 70%, #ffedd5 100%)" }}
        >
          <div className="w-11 h-11 rounded-2xl bg-orange-100 text-orange-500 flex items-center justify-center shrink-0">
            <FaMoneyBillWave size={18} />
          </div>
          <div>
            <p className="text-xl font-extrabold text-indigo-600">{increments.length}</p>
            <p className="text-[11px] font-medium text-slate-500">Salary Revisions</p>
          </div>
        </div>
      </div>

      {salaryData && (
        <div className="bg-slate-50/70 rounded-2xl p-5 border border-slate-200/80">
          <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
            <FaRupeeSign className="text-indigo-600" /> Salary Breakdown
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-3.5 bg-white rounded-xl border border-slate-200/70 shadow-sm"><p className="text-[10px] font-bold text-slate-500 uppercase">Basic</p><p className="text-sm font-bold text-slate-800 mt-0.5">₹{salaryData.basicPay || 0}</p></div>
            <div className="p-3.5 bg-white rounded-xl border border-slate-200/70 shadow-sm"><p className="text-[10px] font-bold text-slate-500 uppercase">HRA</p><p className="text-sm font-bold text-slate-800 mt-0.5">₹{salaryData.hra || 0}</p></div>
            <div className="p-3.5 bg-white rounded-xl border border-slate-200/70 shadow-sm"><p className="text-[10px] font-bold text-slate-500 uppercase">Conveyance</p><p className="text-sm font-bold text-slate-800 mt-0.5">₹{salaryData.conveyanceAllowance || 0}</p></div>
            <div className="p-3.5 bg-white rounded-xl border border-slate-200/70 shadow-sm"><p className="text-[10px] font-bold text-slate-500 uppercase">Medical</p><p className="text-sm font-bold text-slate-800 mt-0.5">₹{salaryData.medicalAllowance || 0}</p></div>
            <div className="p-3.5 bg-white rounded-xl border border-slate-200/70 shadow-sm"><p className="text-[10px] font-bold text-slate-500 uppercase">Performance</p><p className="text-sm font-bold text-slate-800 mt-0.5">₹{salaryData.performanceAllowance || 0}</p></div>
            <div className="p-3.5 bg-white rounded-xl border border-slate-200/70 shadow-sm"><p className="text-[10px] font-bold text-slate-500 uppercase">Special</p><p className="text-sm font-bold text-slate-800 mt-0.5">₹{salaryData.specialAllowance || 0}</p></div>
            <div className="p-3.5 bg-rose-50 rounded-xl border border-rose-200"><p className="text-[10px] font-bold text-rose-500 uppercase">Deductions</p><p className="text-sm font-bold text-rose-700 mt-0.5">₹{(salaryData.ptax || 0) + (salaryData.gmcAmount || 0) + (salaryData.otherDeductions || 0)}</p></div>
            <div className="p-3.5 bg-indigo-50 rounded-xl border border-indigo-200"><p className="text-[10px] font-bold text-indigo-600 uppercase">Net Salary</p><p className="text-sm font-bold text-indigo-700 mt-0.5">₹{salaryData.salaryPerMonth?.toLocaleString() || 0}</p></div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl p-5 border border-slate-200/80">
        <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
          <FaChartLine className="text-indigo-600" /> Increment History
        </h3>

        {increments.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-3 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-center">#</th>
                  <th className="px-3 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Type</th>
                  <th className="px-3 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Value</th>
                  <th className="px-3 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Old Salary</th>
                  <th className="px-3 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">New Salary</th>
                  <th className="px-3 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Hike</th>
                  <th className="px-3 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Date</th>
                  <th className="px-3 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {increments.map((inc, index) => {
                  const hikeAmount = inc.newSalaryPerMonth - inc.oldSalaryPerMonth;
                  return (
                    <tr key={inc._id || index} className="hover:bg-slate-50 transition-colors">
                      <td className="px-3 py-3 text-xs font-bold text-slate-400 text-center">{increments.length - index}</td>
                      <td className="px-3 py-3">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide border ${inc.incrementType === 'percentage' ? 'bg-purple-50 text-purple-700 border-purple-200' : 'bg-blue-50 text-blue-700 border-blue-200'}`}>
                          {inc.incrementType === 'percentage' ? '%' : '₹'}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-xs font-bold text-slate-700">{inc.incrementType === 'percentage' ? `${inc.incrementValue}%` : `₹${inc.incrementValue}`}</td>
                      <td className="px-3 py-3 text-xs font-medium text-slate-500">₹{inc.oldSalaryPerMonth}</td>
                      <td className="px-3 py-3 text-xs font-bold text-emerald-600">₹{inc.newSalaryPerMonth}</td>
                      <td className="px-3 py-3 text-xs font-bold text-emerald-600">+₹{hikeAmount}</td>
                      <td className="px-3 py-3 text-xs font-medium text-slate-500">{formatDate(inc.effectiveFrom)}</td>
                      <td className="px-3 py-3 text-xs font-medium text-slate-500 max-w-[100px] truncate" title={inc.reason || "-"}>{inc.reason || "-"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 bg-slate-50/70 border border-dashed border-slate-200 rounded-2xl">
            <p className="text-sm font-medium text-slate-500">No salary increments found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeeProfileCombined;
