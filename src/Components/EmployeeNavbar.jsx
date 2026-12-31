// import { RiMenu2Line, RiMenu3Line } from "react-icons/ri";
// import { useNavigate } from "react-router-dom";

// const Navbar = ({ isCollapsed = false, setIsCollapsed }) => {
//   const navigate = useNavigate();

//   // 🟩 Safe toggle handler
//   const handleToggle = () => {
//     if (typeof setIsCollapsed === "function") {
//       setIsCollapsed((prev) => !prev);
//     } else {
//       console.warn("⚠️ setIsCollapsed not provided to Navbar, skipping toggle.");
//     }
//   };

//   return (
//     <nav className="bg-[#1D4ED8] border-blue-800/50 border-blue-800/50 text-white sticky top-0 w-full h-16 px-4 flex items-center  z-50">
//       {/* Sidebar Toggle Button */}
//       <button onClick={handleToggle} className="text-2xl p-2 focus:outline-none">
//         {isCollapsed ? (
//           <RiMenu2Line className="text-[#AAAAAA]" />
//         ) : (
//           <RiMenu3Line className="text-[#AAAAAA]" />
//         )}
//       </button>

//       {/* Title */}
//       <div className="ml-3 text-lg font-semibold tracking-wide">
//         Employee Dashboard
//       </div>

//       {/* Spacer */}
//       <div className="flex-grow"></div>

//       {/* Logo */}
//       <div className="flex items-center gap-2 pl-4">
//         <img
//           src="https://t3.ftcdn.net/jpg/04/72/65/82/360_F_472658260_9eT6d4HzAt7lDZ8d5SAb5opOZikRH7AC.jpg"
//           alt="Logo"
//           className="w-[38px] h-auto rounded-full"
//         />
//         <span className="hidden sm:block text-white font-bold text-lg">
//           Attendance
//         </span>
//       </div>
//     </nav>
//   );
// };

// export default Navbar;


// import { useEffect, useState } from "react"; // ✅ Import Hooks
// import { MdNotificationsNone } from "react-icons/md"; // ✅ Import Icon
// import { RiMenu2Line, RiMenu3Line } from "react-icons/ri";
// import { useLocation, useNavigate } from "react-router-dom";

// const EmployeeNavbar = ({ isCollapsed, setIsCollapsed }) => {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const [unreadCount, setUnreadCount] = useState(0);

//   // ✅ Fetch Unread Count for Employee
//   useEffect(() => {
//     const fetchUnreadCount = async () => {
//       try {
//         const employeeId = localStorage.getItem("employeeId");
//         if (!employeeId) return;

//         const API_BASE_URL = "https://clientapi.timelyhealth.ai";
//         const res = await fetch(`${API_BASE_URL}/notifications/unread/${employeeId}`);
//         if (res.ok) {
//           const data = await res.json();
//           setUnreadCount(data.unreadCount || 0);
//         }
//       } catch (error) {
//         console.error("Error fetching notification count:", error);
//       }
//     };

//     fetchUnreadCount();
//     const interval = setInterval(fetchUnreadCount, 30000); // Poll every 30s
//     return () => clearInterval(interval);
//   }, []);


//   const titles = {
//     "/employeedashboard": "Employee Dashboard",
//     "/leave-application": "Leave Application",
//     "/myleaves": "My Leaves",
//     "/myattendance": "My Attendance Records",
//     "/attendance-capture": "Check In",
//     "/my-shift": "My Shift",
//     "/mylocation": "My Assigned Location",
//     "/mysalary": "My Salary",
//     "/mypermissions": "My Permissions",
//     "/notifications": "Notifications",
//     "/emp-notifications": "Notifications", // ✅ Added
//   };

//   const handleMenuClick = () => {
//     if (setIsCollapsed && typeof setIsCollapsed === 'function') {
//       setIsCollapsed(prev => !prev);
//     }
//   };

//   return (
//     <nav className="bg-[#1D4ED8] border-blue-800/50 border-blue-800/50 text-white sticky top-0 w-full h-14 px-4 flex items-center justify-between  z-40">
//       <div className="flex items-center gap-4">
//         {/* Menu Button */}
//         <button
//           onClick={handleMenuClick}
//           className="text-2xl p-2 rounded-md hover:bg-[#1D4ED8] border border-blue-800/50 text-white transition"
//         >
//           {isCollapsed ? (
//             <RiMenu2Line className="text-white" />
//           ) : (
//             <RiMenu3Line className="text-white" />
//           )}
//         </button>

//         {/* Page Title */}
//         <div className="bg-[#1D4ED8] border border-blue-800/50 text-white px-3 py-1 rounded-md">
//           <span className="font-semibold text-sm md:text-base">
//             {titles[location.pathname] || "Employee Dashboard"}
//           </span>
//         </div>
//       </div>

//       {/* Right Section: Notifications & Logo */}
//       <div className="flex items-center gap-4">

//         {/* 🔔 Notification Bell */}
//         <button
//           onClick={() => {
//             navigate("/emp-notifications");
//             setUnreadCount(0);
//           }}
//           className="relative p-2 transition rounded-full hover:bg-[#1D4ED8] border border-blue-800/50 text-white"
//         >
//           <MdNotificationsNone className="text-2xl text-white" />
//           {unreadCount > 0 && (
//             <span className="absolute flex items-center justify-center w-4 h-4 text-xs font-bold text-white bg-[#1E3A8A] rounded-full -top-1 -right-1">
//               {unreadCount}
//             </span>
//           )}
//         </button>

//         {/* Logo */}
//         <div className="flex items-center gap-2">
//           <img
//             src="https://t3.ftcdn.net/jpg/04/72/65/82/360_F_472658260_9eT6d4HzAt7lDZ8d5SAb5opOZikRH7AC.jpg"
//             alt="Logo"
//             className="w-10 h-10 object-cover rounded-lg"
//           />
//           <span className="font-semibold text-lg hidden sm:block">
//             Attendance
//           </span>
//         </div>
//       </div>
//     </nav>
//   );
// };

// export default EmployeeNavbar;


// import axios from "axios"; // ✅ Axios import करें
// import { useEffect, useState } from "react";
// import { MdNotificationsNone } from "react-icons/md";
// import { RiMenu2Line, RiMenu3Line } from "react-icons/ri";
// import { useLocation, useNavigate } from "react-router-dom";
// import { API_BASE_URL } from "../config";

// const EmployeeNavbar = ({ isCollapsed, setIsCollapsed }) => {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const [unreadCount, setUnreadCount] = useState(0);
//   const [isLoading, setIsLoading] = useState(true);

//   // ✅ Fetch Unread Count for Employee
//   useEffect(() => {
//     const fetchUnreadCount = async () => {
//       try {
//         const employeeId = localStorage.getItem("employeeId");
//         if (!employeeId) {
//           console.log("No employeeId found in localStorage");
//           setUnreadCount(0);
//           setIsLoading(false);
//           return;
//         }

//         console.log("Fetching notifications for employeeId:", employeeId);

//         // Method 1: Try with axios first
//         try {
//           const response = await axios.get(`${API_BASE_URL}/notifications/unread/${employeeId}`);
//           console.log("Notifications API response:", response.data);

//           if (response.data && response.data.unreadCount !== undefined) {
//             setUnreadCount(response.data.unreadCount);
//           } else if (response.data && response.data.count !== undefined) {
//             setUnreadCount(response.data.count);
//           } else if (Array.isArray(response.data)) {
//             setUnreadCount(response.data.length);
//           }
//         } catch (axiosError) {
//           console.error("Axios error fetching notifications:", axiosError);

//           // Method 2: Fallback to fetch API
//           try {
//             const res = await fetch(`${API_BASE_URL}/notifications/unread/${employeeId}`);
//             if (res.ok) {
//               const data = await res.json();
//               console.log("Fetch API notifications data:", data);

//               if (data.unreadCount !== undefined) {
//                 setUnreadCount(data.unreadCount);
//               } else if (data.count !== undefined) {
//                 setUnreadCount(data.count);
//               }
//             } else {
//               console.error("Fetch API failed with status:", res.status);
//               setUnreadCount(0);
//             }
//           } catch (fetchError) {
//             console.error("Fetch API error:", fetchError);
//             setUnreadCount(0);
//           }
//         }
//       } catch (error) {
//         console.error("Overall error fetching notification count:", error);
//         setUnreadCount(0);
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     fetchUnreadCount();

//     // Poll every 10 seconds for real-time updates
//     const interval = setInterval(fetchUnreadCount, 10000);

//     // Listen for custom events from other components
//     const handleNotificationUpdate = () => {
//       fetchUnreadCount();
//     };

//     window.addEventListener('notification-updated', handleNotificationUpdate);

//     return () => {
//       clearInterval(interval);
//       window.removeEventListener('notification-updated', handleNotificationUpdate);
//     };
//   }, []);

//   // ✅ Handle notification click
//   const handleNotificationClick = () => {
//     // Reset counter
//     setUnreadCount(0);

//     // Dispatch event for other components
//     window.dispatchEvent(new Event('notification-read'));

//     // Navigate to notifications page
//     navigate("/emp-notifications");
//   };

//   const titles = {
//     "/employeedashboard": "Employee Dashboard",
//     "/leave-application": "Leave Application",
//     "/myleaves": "My Leaves",
//     "/myattendance": "My Attendance Records",
//     "/attendance-capture": "Check In",
//     "/my-shift": "My Shift",
//     "/mylocation": "My Assigned Location",
//     "/mysalary": "My Salary",
//     "/mypermissions": "My Permissions",
//     "/notifications": "Notifications",
//     "/emp-notifications": "Notifications",
//      "/emp-admin-dashboard": "Main Dashboard",
//       "/emp-employees": "Employee Management",
//       "/emp-add-employee": "Add Employee",
//       "/emp-attendance-summary": "Attendance Summary",
//       "/emp-attendance-records": "Attendance Records",
//       "/emp-today-attendance": "Today's Attendance",
//       "/emp-absent-today": "Absent Today",
//       "/emp-leaves": "Leave Approval",
//       "/emp-payroll": "Payroll",
//       "/emp-reports": "Reports",
//       "/emp-locations": "Locations",
//       "/emp-shifts": "Shift Management",
//       "/emp-user-activity": "User Activity",
//       "/emp-user-access": "User Access",
//       // Recruitment Routes
//       "/emp-job-posts": "Job Posts",
//       "/emp-job-applicants": "Job Applicants",
//       "/emp-score-board": "Score Board",
//       "/emp-assessments": "Assessments",
//       "/emp-documents": "Documents",
//       "/emp-all-expensives-management": "Expenses",
//   };

//   const handleMenuClick = () => {
//     if (setIsCollapsed && typeof setIsCollapsed === 'function') {
//       setIsCollapsed(prev => !prev);
//     }
//   };

//   return (
//     <nav className="bg-[#1D4ED8] border-blue-800/50 border-blue-800/50 text-white sticky top-0 w-full h-14 px-4 flex items-center justify-between  z-40">
//       <div className="flex items-center gap-4">
//         {/* Menu Button */}
//         <button
//           onClick={handleMenuClick}
//           className="text-2xl p-2 rounded-md hover:bg-[#1D4ED8] border border-blue-800/50 text-white transition"
//         >
//           {isCollapsed ? (
//             <RiMenu2Line className="text-white" />
//           ) : (
//             <RiMenu3Line className="text-white" />
//           )}
//         </button>

//         {/* Page Title */}
//         <div className="bg-[#1D4ED8] border border-blue-800/50 text-white px-3 py-1 rounded-md">
//           <span className="font-semibold text-sm md:text-base">
//             {titles[location.pathname] || "Employee Dashboard"}
//           </span>
//         </div>
//       </div>

//       {/* Right Section: Notifications & Logo */}
//       <div className="flex items-center gap-4">
//         {/* 🔔 Notification Bell with real-time count */}
//         <button
//           onClick={handleNotificationClick}
//           className="relative p-2 transition rounded-full hover:bg-[#1D4ED8] border border-blue-800/50 text-white"
//           title="Notifications"
//           disabled={isLoading}
//         >
//           <MdNotificationsNone className="text-2xl text-white" />

//           {!isLoading && unreadCount > 0 && (
//             <span className="absolute flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-[#1E3A8A] rounded-full -top-1 -right-1 animate-pulse">
//               {unreadCount > 99 ? "99+" : unreadCount}
//             </span>
//           )}

//           {isLoading && (
//             <span className="absolute flex items-center justify-center w-4 h-4 text-xs font-bold text-white bg-[#1D4ED8] rounded-full -top-1 -right-1">
//               ...
//             </span>
//           )}
//         </button>

//         {/* Logo */}
//         <div className="flex items-center gap-2">
//           <img
//             src="https://t3.ftcdn.net/jpg/04/72/65/82/360_F_472658260_9eT6d4HzAt7lDZ8d5SAb5opOZikRH7AC.jpg"
//             alt="Logo"
//             className="w-10 h-10 object-cover rounded-lg"
//           />
//           <span className="font-semibold text-lg hidden sm:block">
//             Attendance
//           </span>
//         </div>
//       </div>
//     </nav>
//   );
// };

// export default EmployeeNavbar;


import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import { MdNotificationsNone } from "react-icons/md";
import { RiMenu2Line, RiMenu3Line } from "react-icons/ri";
import { useLocation, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config";
import logo from "../Images/Timelyhealth logo.png";

const EmployeeNavbar = ({ isCollapsed, setIsCollapsed }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // ── View mode ──
  const [isAdminView, setIsAdminView] = useState(
    () => localStorage.getItem("isAdminView") === "true"
  );

  // ── Permissions (same source as EmployeeSidebar) ──
  const [permissions, setPermissions] = useState(
    () => JSON.parse(localStorage.getItem("employeePermissions") || "[]")
  );

  // Listen for storage + custom events (view change, permissions refresh)
  useEffect(() => {
    const sync = () => {
      setIsAdminView(localStorage.getItem("isAdminView") === "true");
      setPermissions(JSON.parse(localStorage.getItem("employeePermissions") || "[]"));
    };
    window.addEventListener("storage", sync);
    window.addEventListener("viewChanged", sync);
    window.addEventListener("permissionsUpdated", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("viewChanged", sync);
      window.removeEventListener("permissionsUpdated", sync);
    };
  }, []);

  // ── Unread notifications ──
  useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        const employeeId = localStorage.getItem("employeeId");
        if (!employeeId) {
          setUnreadCount(0);
          setIsLoading(false);
          return;
        }
        try {
          const response = await axios.get(
            `${API_BASE_URL}/notifications/unread/${employeeId}`
          );
          if (response.data?.unreadCount !== undefined)
            setUnreadCount(response.data.unreadCount);
          else if (response.data?.count !== undefined)
            setUnreadCount(response.data.count);
          else if (Array.isArray(response.data))
            setUnreadCount(response.data.length);
          else setUnreadCount(0);
        } catch {
          setUnreadCount(0);
        }
      } catch {
        setUnreadCount(0);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 10000);
    const handleUpdate = () => fetchUnreadCount();
    window.addEventListener("notification-updated", handleUpdate);
    return () => {
      clearInterval(interval);
      window.removeEventListener("notification-updated", handleUpdate);
    };
  }, []);

  const handleNotificationClick = () => {
    setUnreadCount(0);
    window.dispatchEvent(new Event("notification-read"));
    navigate("/emp-notifications");
  };

  const handleMenuClick = () => {
    if (setIsCollapsed && typeof setIsCollapsed === "function") {
      setIsCollapsed((prev) => !prev);
    }
  };

  // ── Permission helper ──
  const hasPermission = (perm) => {
    if (perm === "ALLOW_ALWAYS") return true;
    return permissions.includes(perm);
  };

  // ============================================================
  // EMPLOYEE VIEW TABS
  // ============================================================
  const employeeTabs = {
    attendance: [
      { path: "/attendance-capture", label: "Capture" },
      { path: "/myattendance", label: "My Attendance" },
      { path: "/Rosters", label: "Rosters" },
      { path: "/my-shift", label: "My Shift" },
      { path: "/mylocation", label: "My Location" },
    ],
    leave: [{ path: "/myleaves", label: "My Leaves" }],
    expenses: [
      { path: "/expense-management", label: "Travel Expenses" },
      { path: "/other-expense", label: "Other Expenses" },
    ],
    // OP Management (only rendered if user has OP permissions)
    op: [
      { path: "/employee/op-dashboard", label: "OP Dashboard", perm: "op_dashboard_view" },
      { path: "/employee/op-management", label: "WalkIn", perm: "op_patient_records_view" },
      { path: "/employee/bookings", label: "Online Bookings", perm: "op_bookings_view" },
      { path: "/employee/appointment-slots", label: "Slots", perm: "op_slots_manage" },
      { path: "/employee/referral-management", label: "Customers", perm: "op_referral_management_view" },
      { path: "/employee/referral-bookings", label: "Customer Bookings", perm: "op_referral_bookings_view" },
      { path: "/employee/doctor-management", label: "Doctors", perm: "op_doctors_view" },
      { path: "/employee/services", label: "Services", perm: "op_services_view" },
      { path: "/employee/letterhead", label: "Letter Head", perm: "op_letterhead_view" },
      { path: "/employee/retailpharmacy", label: "Cash Closing", perm: "retail_pharmacy_view" },
      { path: "/employee/final-retail-pharmacy-summary", label: "Reconciliation", perm: "final_retail_pharmacy_summary_view" },
    ],
  };

  // ============================================================
  // ADMIN VIEW TABS
  // ============================================================
  const adminTabs = {
    employees: [
      { path: "/emp-employees", label: "Employee List" },
      { path: "/emp-add-employee", label: "Add Employee" },
    ],
    attendance: [
      { path: "/emp-attendance-summary", label: "Summary" },
      { path: "/emp-attendance-records", label: "Records" },
      { path: "/emp-today-attendance", label: "Today" },
      { path: "/emp-absent-today", label: "Absent" },
    ],
    leaves: [
      { path: "/emp-leaves", label: "Leaves" },
      { path: "/emp-pending-leaves", label: "Manager Approve" },
    ],
    admin: [
      { path: "/emp-payroll", label: "Payroll" },
      { path: "/emp-all-expensives-management", label: "Travel Expenses" },
      { path: "/all-other-expensives", label: "Other Expenses", isNew: true },
      { path: "/emp-user-activity", label: "User Activity" },
      { path: "/emp-user-access", label: "User Access" },
      { path: "/emp-shifts", label: "Shifts" },
      { path: "/emp-locations", label: "Locations" },
    ],
    holidaysEvents: [
      { path: "/emp-holidays-calendar", label: "Holidays" },
      { path: "/emp-events", label: "Events" },
    ],
    recruitment: [
      { path: "/emp-job-posts", label: "Job Posts" },
      { path: "/emp-job-applicants", label: "Applicants" },
      { path: "/emp-score-board", label: "Score" },
      { path: "/emp-assessments", label: "Assessment" },
      { path: "/emp-documents", label: "Documents" },
    ],
    // OP Management (filtered by permission)
    op: [
      { path: "/employee/op-dashboard", label: "OP Dashboard", perm: "op_dashboard_view" },
      { path: "/employee/op-management", label: "WalkIn", perm: "op_patient_records_view" },
      { path: "/employee/bookings", label: "Online Bookings", perm: "op_bookings_view" },
      { path: "/employee/appointment-slots", label: "Slots", perm: "op_slots_manage" },
      { path: "/employee/referral-management", label: "Customers", perm: "op_referral_management_view" },
      { path: "/employee/referral-bookings", label: "Customer Bookings", perm: "op_referral_bookings_view" },
      { path: "/employee/doctor-management", label: "Doctors", perm: "op_doctors_view" },
      { path: "/employee/services", label: "Services", perm: "op_services_view" },
      { path: "/employee/letterhead", label: "Letter Head", perm: "op_letterhead_view" },
      { path: "/employee/retailpharmacy", label: "Cash Closing", perm: "retail_pharmacy_view" },
      { path: "/employee/final-retail-pharmacy-summary", label: "Reconciliation", perm: "final_retail_pharmacy_summary_view" },
    ],
  };

  // ── Filter OP tabs by permission ──
  const filterByPerm = (tabs) =>
    tabs.filter((t) => !t.perm || hasPermission(t.perm));

  // ============================================================
  // ACTIVE MODULE DETECTION
  // ============================================================
  const path = location.pathname;

  const isEmployeeModule = employeeTabs.employees?.some((t) => t.path === path);
  const isAttendanceEmployee = employeeTabs.attendance.some((t) => t.path === path);
  const isLeaveEmployee = employeeTabs.leave.some((t) => t.path === path);
  const isExpenseEmployee = employeeTabs.expenses.some((t) => t.path === path);

  const isAdminEmployeesModule = adminTabs.employees.some((t) => t.path === path);
  const isAttendanceAdmin = adminTabs.attendance.some((t) => t.path === path);
  const isLeavesAdmin = adminTabs.leaves.some((t) => t.path === path);
  const isAdminModule = adminTabs.admin.some((t) => t.path === path);
  const isHolidayEventModule = adminTabs.holidaysEvents.some((t) => t.path === path);
  const isRecruitmentModule = adminTabs.recruitment.some((t) => t.path === path);

  const opTabs = isAdminView
    ? filterByPerm(adminTabs.op)
    : filterByPerm(employeeTabs.op);
  const isOPModule = opTabs.some((t) => t.path === path);

  // ============================================================
  // TAB NAVIGATION
  // ============================================================
  const handleTabClick = (tabPath) => navigate(tabPath);

  // ============================================================
  // PAGE TITLE (fallback when no tabs)
  // ============================================================
  const titles = {
    "/employeedashboard": "Employee Dashboard",
    "/leave-application": "Leave Application",
    "/myleaves": "My Leaves",
    "/myattendance": "My Attendance Records",
    "/attendance-capture": "Check In",
    "/my-shift": "My Shift",
    "/mylocation": "My Assigned Location",
    "/mysalary": "My Salary",
    "/mypermissions": "My Permissions",
    "/emp-admin-dashboard": "Main Dashboard",
    "/emp-employees": "Employee Management",
    "/emp-add-employee": "Add Employee",
    "/emp-attendance-summary": "Attendance Summary",
    "/emp-attendance-records": "Attendance Records",
    "/emp-today-attendance": "Today's Attendance",
    "/emp-absent-today": "Absent Today",
    "/emp-leaves": "Leave Approval",
    "/emp-pending-leaves": "Manager Approve",
    "/emp-payroll": "Payroll",
    "/emp-reports": "Reports",
    "/emp-locations": "Locations",
    "/emp-shifts": "Shift Management",
    "/emp-user-activity": "User Activity",
    "/emp-user-access": "User Access",
    "/emp-job-posts": "Job Posts",
    "/emp-job-applicants": "Job Applicants",
    "/emp-score-board": "Score Board",
    "/emp-assessments": "Assessments",
    "/emp-documents": "Documents",
    "/emp-all-expensives-management": "Travel Expenses",
    "/all-other-expensives": "Other Expenses",
    "/emp-my-jobs": "Profile",
    "/emp-profile": "Profile",
    "/emp-personal-documents": "Personal Documents",
    "/emp-letters": "Letters",
    "/my-medical-certificate": "Medical Certificates",
    "/HolidayList": "Holidays",
    "/emp-holidays-calendar": "Holidays",
    "/emp-events": "Events",
    "/expense-management": "Travel Expenses",
    "/other-expense": "Other Expenses",
    "/employee/op-dashboard": "OP Dashboard",
    "/employee/op-management": "WalkIn Appointments",
    "/employee/bookings": "Online Appointments",
    "/employee/appointment-slots": "Appointment Slots",
    "/employee/referral-management": "Referral Management",
    "/employee/referral-bookings": "Referral Bookings",
    "/employee/doctor-management": "Doctors",
    "/employee/services": "Services",
    "/employee/letterhead": "Letter Head",
    "/employee/retailpharmacy": "Cash Closing",
    "/employee/final-retail-pharmacy-summary": "Cash Reconciliation",
  };

  const getPageTitle = () =>
    titles[path] || (isAdminView ? "Admin Dashboard" : "Employee Dashboard");

  // ============================================================
  // REUSABLE TAB BAR RENDERER
  // ============================================================
  const renderTabs = (tabs) => (
    <div className="flex items-center gap-1 ml-4 overflow-x-auto">
      {tabs.map((tab) => {
        const isActive = path === tab.path;
        return (
          <button
            key={tab.path}
            onClick={() => handleTabClick(tab.path)}
            className={`relative px-3 py-1.5 text-xs font-medium rounded-lg transition-all duration-200 whitespace-nowrap ${
              isActive
                ? "bg-gradient-to-r from-green-500 to-blue-600 text-white shadow-md"
                : "bg-[#f0f2f5] text-[#667085] hover:bg-[#e4e7ec] hover:text-[#101828]"
            }`}
          >
            {tab.label}
            {tab.isNew && (
              <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 text-[8px] font-bold bg-red-500 text-white rounded-full animate-pulse shadow-sm z-10">
                NEW
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <nav className="sticky top-0 z-40 flex h-14 w-full items-center justify-between border-b border-[#e4e7ec] bg-white px-4 shadow-sm">
      <div className="flex items-center gap-3 overflow-x-auto">
        <button
          type="button"
          onClick={handleMenuClick}
          className="rounded-lg p-2 text-[#667085] transition hover:bg-[#f0f2f5] hover:text-[#101828] flex-shrink-0"
        >
          {isCollapsed ? (
            <RiMenu2Line className="text-xl" />
          ) : (
            <RiMenu3Line className="text-xl" />
          )}
        </button>

        <div className="flex-shrink-0">
          <span className="text-sm font-semibold text-[#101828] md:text-base">
            {getPageTitle()}
          </span>
        </div>

        {/* ===== EMPLOYEE VIEW TABS ===== */}
        {!isAdminView && (
          <>
            {isAttendanceEmployee && renderTabs(employeeTabs.attendance)}
            {isLeaveEmployee && renderTabs(employeeTabs.leave)}
            {isExpenseEmployee && renderTabs(employeeTabs.expenses)}
            {isOPModule && renderTabs(opTabs)}
          </>
        )}

        {/* ===== ADMIN VIEW TABS ===== */}
        {isAdminView && (
          <>
            {isAdminEmployeesModule && renderTabs(adminTabs.employees)}
            {isAttendanceAdmin && renderTabs(adminTabs.attendance)}
            {isLeavesAdmin && renderTabs(adminTabs.leaves)}
            {isAdminModule && renderTabs(adminTabs.admin)}
            {isHolidayEventModule && renderTabs(adminTabs.holidaysEvents)}
            {isRecruitmentModule && renderTabs(adminTabs.recruitment)}
            {isOPModule && renderTabs(opTabs)}
          </>
        )}
      </div>

      <div className="flex items-center gap-3 flex-shrink-0">
        <button
          type="button"
          onClick={handleNotificationClick}
          className="relative rounded-lg p-2 text-[#667085] transition hover:bg-[#f0f2f5] hover:text-[#101828]"
          disabled={isLoading}
        >
          <MdNotificationsNone className="text-2xl" />
          {!isLoading && unreadCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#175cd3] text-xs font-bold text-white">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        <div className="hidden items-center gap-2 sm:flex">
          <img
            src={logo}
            alt="TimelyHealth Logo"
            className="h-9 w-auto max-w-[120px] object-contain"
          />
        </div>
      </div>
    </nav>
  );
};

export default EmployeeNavbar;