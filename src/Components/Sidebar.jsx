// import axios from "axios";
// import { useEffect, useState } from "react";
// import { FaChevronDown } from "react-icons/fa";
// import { Link, useLocation, useNavigate } from "react-router-dom";

// const Sidebar = ({ isCollapsed, isMobile, onLinkClick }) => {
//   const [openDropdown, setOpenDropdown] = useState(null);
//   const [currentPage, setCurrentPage] = useState("Dashboard");
//   const [activeItem, setActiveItem] = useState("/dashboard");
//   const [hoveredItem, setHoveredItem] = useState(null);
//   const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
//   const navigate = useNavigate();
//   const location = useLocation();

//   // Set active page based on current URL
//   useEffect(() => {
//     const path = location.pathname;
//     setActiveItem(path);

//     const pageName = getPageNameFromPath(path);
//     setCurrentPage(pageName);
//   }, [location]);

//   // Function to get page name from path
//   const getPageNameFromPath = (path) => {
//     const pathMap = {
//       "/dashboard": "Dashboard",
//       "/employeelist": "Employees",
//       "/attedancesummary": "Attendance Summary",
//       "/attendancelist": "Attendance Records",
//       "/today-attendance": "Today Attendance",
//       "/absent-today": "Absent Today",
//       "/leavelist": "Leaves",
//       "/payroll": "Payroll",
//       "/useractivity": "User Activity",
//       "/leaves-report": "Reports",
//       "/locationlist": "Locations",
//       "/shift": "Shifts",
//       "/addemployee": "Add Employee",
//       "/editemployee": "Edit Employee",
//       "/departmentdashboard": "Departments",
//       "/roledashboard": "Roles",
//       "/addlocation": "Add Location",
//       "/empmanagement": "Employee Management",
//       "/permissions": "Permissions"
//     };

//     return pathMap[path] || "Dashboard";
//   };

//   // Handle mouse move for tooltip positioning
//   const handleMouseMove = (e, itemName) => {
//     setTooltipPosition({
//       x: e.clientX + 15,
//       y: e.clientY - 10,
//     });
//     setHoveredItem(itemName);
//   };

//   // Toggle dropdown ONLY from arrow
//   const toggleDropdown = (e, name) => {
//     e.stopPropagation();
//     setOpenDropdown(openDropdown === name ? null : name);
//   };

//   // Close sidebar + dropdown
//   const handleAnyClick = () => {
//     if (onLinkClick) onLinkClick();
//     setOpenDropdown(null);
//     setHoveredItem(null);
//   };

//   const handleLogout = async () => {
//     try {
//       await axios.post(
//         "https://credenhealth.onrender.com/api/admin/logout",
//         {},
//         { withCredentials: true }
//       );
//       localStorage.clear();
//       navigate("/admin-login");
//     } catch (error) {
//       localStorage.clear();
//       navigate("/admin-login");
//     }
//   };

//   // Check if item is active
//   const isActive = (path) => {
//     return activeItem === path;
//   };

//   // Check if dropdown contains active item
//   const isDropdownActive = (dropdownItems) => {
//     if (!dropdownItems) return false;
//     return dropdownItems.some(item => isActive(item.path));
//   };

//   const elements = [
//     { 
//       icon: <i className="ri-dashboard-fill"></i>, 
//       name: "Dashboard", 
//       path: "/dashboard",
//       exact: true
//     },
//     { 
//       icon: <i className="ri-user-fill"></i>, 
//       name: "Employees", 
//       path: "/employeelist" 
//     },
//     {
//       icon: <i className="ri-calendar-check-fill"></i>,
//       name: "Attendance",
//       dropdown: [
//         { name: "Attendance Summary", path: "/attedancesummary" },
//         { name: "Attendance Records", path: "/attendancelist" },
//         { name: "Today Attendance", path: "/today-attendance" },
//         { name: "Absent Today", path: "/absent-today" },
//       ],
//     },
//     {
//       icon: <i className="ri-calendar-close-fill"></i>,
//       name: "Leaves",
//       path: "/leavelist"
//     },

//      {
//       icon: <i className="ri-calendar-close-fill"></i>,
//       name: "Permissions",
//       path: "/permissions"
//     },
//     { 
//       icon: <i className="ri-money-dollar-box-fill"></i>, 
//       name: "Payroll", 
//       path: "/payroll" 
//     },
//     { 
//       icon: <i className="ri-user-fill"></i>, 
//       name: "User Activity", 
//       path: "/useractivity" 
//     },
//     { 
//       icon: <i className="ri-lock-2-fill"></i>,
//       name: "User Access",
//       path: "/useraccess" 
//     },
//     { 
//       icon: <i className="ri-file-chart-fill"></i>, 
//       name: "Reports", 
//       path: "/leaves-report" 
//     },
//     { 
//       icon: <i className="ri-map-pin-2-fill"></i>, 
//       name: "Locations", 
//       path: "/locationlist" 
//     },
//     { 
//       icon: <i className="ri-time-fill"></i>, 
//       name: "Shifts", 
//       path: "/shift" 
//     },
//     { 
//       icon: <i className="ri-logout-box-fill"></i>, 
//       name: "Logout", 
//       action: handleLogout 
//     },
//   ];

//   return (
//     <>
//       {/* Mobile Overlay */}
//       {isMobile && !isCollapsed && (
//         <div
//           className="fixed inset-0 z-40 bg-[#1E3A8A] "
//           onClick={handleAnyClick}
//         />
//       )}

//       {/* Tooltip for collapsed sidebar */}
//       {isCollapsed && hoveredItem && !isMobile && (
//         <div
//           className="fixed z-[100] bg-[#16A34A] text-white text-sm px-3 py-2 rounded-md shadow-lg pointer-events-none"
//           style={{
//             left: `${tooltipPosition.x}px`,
//             top: `${tooltipPosition.y}px`,
//           }}
//         >
//           {hoveredItem}
//         </div>
//       )}

//       {/* Sidebar */}
//       <div
//         className={`fixed top-0 left-0 h-full bg-[#16A34A] text-white z-50 transition-all duration-300 border-blue-500 border-blue-500
//         ${isMobile
//             ? isCollapsed ? "-translate-x-full w-52" : "translate-x-0 w-52"
//             : isCollapsed ? "w-16" : "w-52"
//           }`}
//       >
//         {/* Header with Current Page */}
//         <div className="flex items-center justify-center px-3 font-bold tracking-tight bg-blue-700 border-blue-500 h-14">
//           <div className="flex items-center w-full gap-2 overflow-hidden">
//             {isCollapsed && !isMobile ? (
//               <span className="text-xl text-white">TM</span>
//             ) : (
//               <div className="flex flex-col w-full">
//                 <span className="text-xs uppercase tracking-[0.2em] font-medium text-white mb-0.5">
//                   Team Management
//                 </span>
//                 <div className="flex items-center gap-1.5">
//                   <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></div>
//                   <span className="text-xs font-medium truncate text-white/80">
//                     {currentPage}
//                   </span>
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Menu */}
//         <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto overflow-x-hidden no-scrollbar">
//           {elements.map((item, idx) => (
//             <div key={idx}>
//               {/* WITH DROPDOWN */}
//               {item.dropdown ? (
//                 <>
//                   <div
//                     className={`group flex items-center justify-between px-3 py-1.5 transition-all duration-200 rounded-md cursor-pointer ${
//                       isDropdownActive(item.dropdown)
//                         ? 'bg-blue-600/80 text-white shadow-lg'
//                         : openDropdown === item.name 
//                           ? 'bg-blue-700/70' 
//                           : 'hover:bg-[#1D4ED8]/60/70/70/60'
//                     }`}
//                     onClick={() => {
//                       navigate(item.dropdown[0].path);
//                       handleAnyClick();
//                     }}
//                     onMouseEnter={(e) => isCollapsed && !isMobile && handleMouseMove(e, item.name)}
//                     onMouseMove={(e) => isCollapsed && !isMobile && handleMouseMove(e, item.name)}
//                     onMouseLeave={() => isCollapsed && !isMobile && setHoveredItem(null)}
//                   >
//                     <div className="flex items-center gap-2.5">
//                       <span className={`text-lg transition-colors duration-200 ${
//                         isDropdownActive(item.dropdown) 
//                           ? 'text-white' 
//                           : openDropdown === item.name 
//                             ? 'text-white' 
//                             : 'text-white group-hover:text-white'
//                       }`}>
//                         {item.icon}
//                       </span>
//                       {!isCollapsed && (
//                         <span className={`text-[14px] font-medium leading-none ${
//                           isDropdownActive(item.dropdown) ? 'text-white' : ''
//                         }`}>
//                           {item.name}
//                         </span>
//                       )}
//                     </div>

//                     {!isCollapsed && (
//                       <div className="flex items-center gap-1">
//                         {isDropdownActive(item.dropdown) && (
//                           <div className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse"></div>
//                         )}
//                         <FaChevronDown
//                           onClick={(e) => toggleDropdown(e, item.name)}
//                           className={`text-[9px] transition-transform duration-300 ${
//                             isDropdownActive(item.dropdown) 
//                               ? 'text-white' 
//                               : openDropdown === item.name 
//                                 ? 'text-white' 
//                                 : 'text-white'
//                           } ${openDropdown === item.name ? "rotate-180" : ""}`}
//                         />
//                       </div>
//                     )}
//                   </div>

//                   {/* DROPDOWN ITEMS */}
//                   {openDropdown === item.name && !isCollapsed && (
//                     <ul className="mt-0.5 ml-9 space-y-0.5 relative before:absolute before:left-[-1.1rem] before:top-0 before:bottom-1 before:w-[1px] before:bg-blue-700">
//                       {item.dropdown.map((sub, i) => (
//                         <li key={i}>
//                           <Link
//                             to={sub.path}
//                             onClick={handleAnyClick}
//                             className={`block py-1 text-[13px] transition-colors relative before:absolute before:left-[-1.1rem] before:top-1/2 before:w-2 before:h-[1px] before:bg-blue-700 ${
//                               isActive(sub.path)
//                                 ? 'text-white font-semibold'
//                                 : 'text-white hover:text-white'
//                             }`}
//                           >
//                             <div className="flex items-center gap-2">
//                               {isActive(sub.path) && (
//                                 <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
//                               )}
//                               {sub.name}
//                             </div>
//                           </Link>
//                         </li>
//                       ))}
//                     </ul>
//                   )}
//                 </>
//               ) : (
//                 /* NO DROPDOWN */
//                 <div
//                   onClick={() => {
//                     item.path && navigate(item.path);
//                     item.action && item.action();
//                     handleAnyClick();
//                   }}
//                   onMouseEnter={(e) => isCollapsed && !isMobile && handleMouseMove(e, item.name)}
//                   onMouseMove={(e) => isCollapsed && !isMobile && handleMouseMove(e, item.name)}
//                   onMouseLeave={() => isCollapsed && !isMobile && setHoveredItem(null)}
//                   className={`group flex items-center gap-2.5 px-3 py-1.5 rounded-md cursor-pointer transition-all duration-200 ${
//                     isActive(item.path)
//                       ? 'bg-blue-600/80 text-white shadow-lg'
//                       : 'hover:bg-[#1D4ED8]/60/70/70/60'
//                   }`}
//                 >
//                   <span className={`text-lg transition-colors duration-200 ${
//                     isActive(item.path) 
//                       ? 'text-white' 
//                       : 'text-white group-hover:text-white'
//                   }`}>
//                     {item.icon}
//                   </span>
//                   {!isCollapsed && (
//                     <div className="flex items-center flex-1 min-w-0 gap-2">
//                       <span className={`text-[14px] font-medium leading-none truncate ${
//                         isActive(item.path) ? 'text-white' : ''
//                       }`}>
//                         {item.name}
//                       </span>
//                       {isActive(item.path) && (
//                         <div className="w-2 h-2 ml-auto rounded-full bg-emerald-300 animate-pulse"></div>
//                       )}
//                     </div>
//                   )}
//                 </div>
//               )}
//             </div>
//           ))}
//         </nav>

//         {/* Footer with Page Indicator */}
//         <div className="px-4 py-3 text-[10px] text-white border-blue-500 border-blue-500 bg-blue-700">
//           {!isCollapsed ? (
//             <div className="flex flex-col gap-0.5">
//               <div className="flex items-center justify-between">
//                 <p className="font-semibold tracking-wider text-white uppercase">System v1.2</p>
//                 <div className="flex items-center gap-1 px-2 py-0.5 bg-blue-600/20 rounded">
//                   <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
//                   <span className="text-[9px] text-white font-medium">Active</span>
//                 </div>
//               </div>
//               <p>© 2026 Timely Health</p>
//               <div className="pt-1 mt-1 border-blue-500 border-blue-500/30">
//                 <p className="text-[9px] text-white/70">
//                   Current: <span className="text-white">{currentPage}</span>
//                 </p>
//               </div>
//             </div>
//           ) : (
//             <div className="text-center">
//               <div className="w-3 h-3 mx-auto mb-1 bg-blue-400 rounded-full animate-pulse"></div>
//               <span>©</span>
//             </div>
//           )}
//         </div>
//       </div>
//     </>
//   );
// };

// export default Sidebar;

// import axios from "axios";
// import { useEffect, useState } from "react";
// import { FaChevronDown } from "react-icons/fa";
// import { Link, useLocation, useNavigate } from "react-router-dom";

// const Sidebar = ({ isCollapsed, isMobile, onLinkClick }) => {
//   const [openDropdown, setOpenDropdown] = useState(null);
//   const [currentPage, setCurrentPage] = useState("Dashboard");
//   const [activeItem, setActiveItem] = useState("/dashboard");
//   const [hoveredItem, setHoveredItem] = useState(null);
//   const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
//   const navigate = useNavigate();
//   const location = useLocation();

//   // Set active page based on current URL
//   useEffect(() => {
//     const path = location.pathname;
//     setActiveItem(path);

//     const pageName = getPageNameFromPath(path);
//     setCurrentPage(pageName);
//   }, [location]);

//   // Function to get page name from path
//   const getPageNameFromPath = (path) => {
//     const pathMap = {
//       "/dashboard": "Dashboard",
//       "/employeelist": "Employees",
//       "/attedancesummary": "Attendance Summary",
//       "/attendancelist": "Attendance Records",
//       "/today-attendance": "Today Attendance",
//       "/absent-today": "Absent Today",
//       "/leavelist": "Leaves",
//       "/payroll": "Payroll",
//       "/useractivity": "User Activity",
//       "/useraccess": "User Access",
//       // "/leaves-report": "Reports",
//       "/jobpost": "Job Posts",
//       "/locationlist": "Locations",
//       "/shift": "Shifts",
//       "/addemployee": "Add Employee",
//       "/editemployee": "Edit Employee",
//       "/departmentdashboard": "Departments",
//       "/roledashboard": "Roles",
//       "/addlocation": "Add Location",
//       "/empmanagement": "Employee Management",
//       "/permissions": "Permissions"
//     };

//     return pathMap[path] || "Dashboard";
//   };

//   // Handle mouse move for tooltip positioning
//   const handleMouseMove = (e, itemName) => {
//     setTooltipPosition({
//       x: e.clientX + 15,
//       y: e.clientY - 10,
//     });
//     setHoveredItem(itemName);
//   };

//   // Toggle dropdown ONLY from arrow
//   const toggleDropdown = (e, name) => {
//     e.stopPropagation();
//     setOpenDropdown(openDropdown === name ? null : name);
//   };

//   // Close sidebar + dropdown
//   const handleAnyClick = () => {
//     if (onLinkClick) onLinkClick();
//     setOpenDropdown(null);
//     setHoveredItem(null);
//   };

//   const handleLogout = async () => {
//     try {
//       await axios.post(
//         "https://credenhealth.onrender.com/api/admin/logout",
//         {},
//         { withCredentials: true }
//       );
//       localStorage.clear();
//       navigate("/admin-login");
//     } catch (error) {
//       localStorage.clear();
//       navigate("/admin-login");
//     }
//   };

//   // Check if item is active
//   const isActive = (path) => {
//     return activeItem === path;
//   };

//   // Check if dropdown contains active item
//   const isDropdownActive = (dropdownItems) => {
//     if (!dropdownItems) return false;
//     return dropdownItems.some(item => isActive(item.path));
//   };

//   const elements = [
//     {
//       icon: <i className="ri-dashboard-fill"></i>,
//       name: "Dashboard",
//       path: "/dashboard",
//       exact: true
//     },
//     {
//       icon: <i className="ri-user-fill"></i>,
//       name: "Employees",
//       path: "/employeelist"
//     },
//     {
//       icon: <i className="ri-calendar-check-fill"></i>,
//       name: "Attendance",
//       dropdown: [
//         { name: "Attendance Summary", path: "/attedancesummary" },
//         { name: "Attendance Records", path: "/attendancelist" },
//         { name: "Today Attendance", path: "/today-attendance" },
//         { name: "Absent Today", path: "/absent-today" },
//       ],
//     },
//     {
//       icon: <i className="ri-calendar-close-fill"></i>,
//       name: "Leaves",
//       path: "/leavelist"
//     },
//     {
//       icon: <i className="ri-shield-keyhole-fill"></i>,
//       name: "Permissions",
//       path: "/permissions"
//     },
//     {
//       icon: <i className="ri-money-dollar-box-fill"></i>,
//       name: "Payroll",
//       path: "/payroll"
//     },
//     {
//       icon: <i className="ri-history-fill"></i>,
//       name: "User Activity",
//       path: "/useractivity"
//     },
//     {
//       icon: <i className="ri-shield-user-fill"></i>,
//       name: "User Access",
//       path: "/useraccess"
//     },
//     // { 
//     //   icon: <i className="ri-file-chart-fill"></i>, 
//     //   name: "Reports", 
//     //   path: "/leaves-report" 
//     // },
//     {
//       icon: <i className="ri-briefcase-fill"></i>,
//       name: "Recruitment",
//       dropdown: [
//         { name: "Job Posts", path: "/jobpost" },
//         { name: "Job Applicants", path: "/job-applicants" },
//         { name: "Score Board", path: "/score" },
//         { name: "Assessments", path: "/assessment-manager" },
//         { name: "Documents", path: "/documents" },
//       ],
//     },

//     {
//       icon: <i className="ri-map-pin-2-fill"></i>,
//       name: "Locations",
//       path: "/locationlist"
//     },
//     {
//       icon: <i className="ri-time-fill"></i>,
//       name: "Shifts",
//       path: "/shift"
//     },
//     {
//       icon: <i className="ri-logout-box-r-line"></i>,
//       name: "Logout",
//       action: handleLogout
//     },
//   ];

//   return (
//     <>
//       {/* Mobile Overlay */}
//       {isMobile && !isCollapsed && (
//         <div
//           className="fixed inset-0 z-40 bg-[#1E3A8A] "
//           onClick={handleAnyClick}
//         />
//       )}

//       {/* Tooltip for collapsed sidebar */}
//       {isCollapsed && hoveredItem && !isMobile && (
//         <div
//           className="fixed z-[100] bg-[#16A34A] text-white text-sm px-3 py-2 rounded-md shadow-lg pointer-events-none"
//           style={{
//             left: `${tooltipPosition.x}px`,
//             top: `${tooltipPosition.y}px`,
//           }}
//         >
//           {hoveredItem}
//         </div>
//       )}

//       {/* Sidebar */}
//       <div
//         className={`fixed top-0 left-0 h-full bg-[#16A34A] text-white z-50 transition-all duration-300 border-blue-500 border-blue-500
//         ${isMobile
//             ? isCollapsed ? "-translate-x-full w-52" : "translate-x-0 w-52"
//             : isCollapsed ? "w-16" : "w-52"
//           }`}
//       >
//         {/* Header with Current Page */}
//         <div className="flex items-center justify-center px-3 font-bold tracking-tight bg-blue-700 border-blue-500 h-14">
//           <div className="flex items-center w-full gap-2 overflow-hidden">
//             {isCollapsed && !isMobile ? (
//               <span className="text-xl text-white">TM</span>
//             ) : (
//               <div className="flex flex-col w-full">
//                 <span className="text-xs uppercase tracking-[0.2em] font-medium text-white mb-0.5">
//                   Team Management
//                 </span>
//                 <div className="flex items-center gap-1.5">
//                   <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></div>
//                   <span className="text-xs font-medium truncate text-white/80">
//                     {currentPage}
//                   </span>
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Menu */}
//         <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto overflow-x-hidden no-scrollbar">
//           {elements.map((item, idx) => (
//             <div key={idx}>
//               {/* WITH DROPDOWN */}
//               {item.dropdown ? (
//                 <>
//                   <div
//                     className={`group flex items-center justify-between px-3 py-1.5 transition-all duration-200 rounded-md cursor-pointer ${isDropdownActive(item.dropdown)
//                         ? 'bg-blue-600/80 text-white shadow-lg'
//                         : openDropdown === item.name
//                           ? 'bg-blue-700/70'
//                           : 'hover:bg-[#1D4ED8]/60/70/70/60'
//                       }`}
//                     onClick={() => {
//                       navigate(item.dropdown[0].path);
//                       handleAnyClick();
//                     }}
//                     onMouseEnter={(e) => isCollapsed && !isMobile && handleMouseMove(e, item.name)}
//                     onMouseMove={(e) => isCollapsed && !isMobile && handleMouseMove(e, item.name)}
//                     onMouseLeave={() => isCollapsed && !isMobile && setHoveredItem(null)}
//                   >
//                     <div className="flex items-center gap-2.5">
//                       <span className={`text-lg transition-colors duration-200 ${isDropdownActive(item.dropdown)
//                           ? 'text-white'
//                           : openDropdown === item.name
//                             ? 'text-white'
//                             : 'text-white group-hover:text-white'
//                         }`}>
//                         {item.icon}
//                       </span>
//                       {!isCollapsed && (
//                         <span className={`text-[14px] font-medium leading-none ${isDropdownActive(item.dropdown) ? 'text-white' : ''
//                           }`}>
//                           {item.name}
//                         </span>
//                       )}
//                     </div>

//                     {!isCollapsed && (
//                       <div className="flex items-center gap-1">
//                         {isDropdownActive(item.dropdown) && (
//                           <div className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse"></div>
//                         )}
//                         <FaChevronDown
//                           onClick={(e) => toggleDropdown(e, item.name)}
//                           className={`text-xs transition-transform duration-300 p-0 hover:bg-blue-600 rounded cursor-pointer ${isDropdownActive(item.dropdown)
//                             ? 'text-white'
//                             : openDropdown === item.name
//                               ? 'text-white'
//                               : 'text-white'
//                             } ${openDropdown === item.name ? "rotate-180" : ""}`}
//                           style={{
//                             width: '20px',
//                             height: '20px',
//                             minWidth: '20px',
//                             minHeight: '20px'
//                           }}
//                         />
//                       </div>
//                     )}
//                   </div>

//                   {/* DROPDOWN ITEMS */}
//                   {openDropdown === item.name && !isCollapsed && (
//                     <ul className="mt-0.5  space-y-0.5 relative before:absolute before:left-[-1.1rem] before:top-0 before:bottom-1 before:w-[1px] before:bg-blue-700">
//                       {item.dropdown.map((sub, i) => (
//                         <li key={i}>
//                           <Link
//                             to={sub.path}
//                             onClick={handleAnyClick}
//                             className={`block py-1 text-[13px] transition-colors relative before:absolute before:left-[-1.1rem] before:top-1/2 before:w-2 before:h-[1px] before:bg-blue-700 ${isActive(sub.path)
//                                 ? 'text-white font-semibold'
//                                 : 'text-white hover:text-white'
//                               }`}
//                           >
//                             <div className="flex items-center gap-2">
//                               {isActive(sub.path) && (
//                                 <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
//                               )}
//                               {sub.name}
//                             </div>
//                           </Link>
//                         </li>
//                       ))}
//                     </ul>
//                   )}
//                 </>
//               ) : (
//                 /* NO DROPDOWN */
//                 <div
//                   onClick={() => {
//                     item.path && navigate(item.path);
//                     item.action && item.action();
//                     handleAnyClick();
//                   }}
//                   onMouseEnter={(e) => isCollapsed && !isMobile && handleMouseMove(e, item.name)}
//                   onMouseMove={(e) => isCollapsed && !isMobile && handleMouseMove(e, item.name)}
//                   onMouseLeave={() => isCollapsed && !isMobile && setHoveredItem(null)}
//                   className={`group flex items-center gap-2.5 px-3 py-1.5 rounded-md cursor-pointer transition-all duration-200 ${isActive(item.path)
//                       ? 'bg-blue-600/80 text-white shadow-lg'
//                       : 'hover:bg-[#1D4ED8]/60/70/70/60'
//                     }`}
//                 >
//                   <span className={`text-lg transition-colors duration-200 ${isActive(item.path)
//                       ? 'text-white'
//                       : 'text-white group-hover:text-white'
//                     }`}>
//                     {item.icon}
//                   </span>
//                   {!isCollapsed && (
//                     <div className="flex items-center flex-1 min-w-0 gap-2">
//                       <span className={`text-[14px] font-medium leading-none truncate ${isActive(item.path) ? 'text-white' : ''
//                         }`}>
//                         {item.name}
//                       </span>
//                       {isActive(item.path) && (
//                         <div className="w-2 h-2 ml-auto rounded-full bg-emerald-300 animate-pulse"></div>
//                       )}
//                     </div>
//                   )}
//                 </div>
//               )}
//             </div>
//           ))}
//         </nav>

//         {/* Footer with Page Indicator */}
//         <div className="px-4 py-3 text-[10px] text-white border-blue-500 border-blue-500 bg-blue-700">
//           {!isCollapsed ? (
//             <div className="flex flex-col gap-0.5">
//               <div className="flex items-center justify-between">
//                 <p className="font-semibold tracking-wider text-white uppercase">System v1.2</p>
//                 <div className="flex items-center gap-1 px-2 py-0.5 bg-blue-600/20 rounded">
//                   <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
//                   <span className="text-[9px] text-white font-medium">Active</span>
//                 </div>
//               </div>
//               <p>© 2026 Timely Health</p>
//               <div className="pt-1 mt-1 border-blue-500 border-blue-500/30">
//                 <p className="text-[9px] text-white/70">
//                   Current: <span className="text-white">{currentPage}</span>
//                 </p>
//               </div>
//             </div>
//           ) : (
//             <div className="text-center">
//               <div className="w-3 h-3 mx-auto mb-1 bg-blue-400 rounded-full animate-pulse"></div>
//               <span>©</span>
//             </div>
//           )}
//         </div>
//       </div>
//     </>
//   );
// };

// export default Sidebar;

// import axios from "axios";
// import { useEffect, useState } from "react";
// import { FaChevronDown } from "react-icons/fa";
// import { Link, useLocation, useNavigate } from "react-router-dom";

// const Sidebar = ({ isMobile, onLinkClick, isCollapsed, setIsCollapsed }) => {
//   const [openDropdown, setOpenDropdown] = useState(null);
//   const [currentPage, setCurrentPage] = useState("Dashboard");
//   const [activeItem, setActiveItem] = useState("/dashboard");
//   const [hoveredItem, setHoveredItem] = useState(null);
//   const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
//   const [isHovering, setIsHovering] = useState(false);

//   const navigate = useNavigate();
//   const location = useLocation();

//   // Detect active page
//   useEffect(() => {
//     const path = location.pathname;
//     setActiveItem(path);
//     setCurrentPage(getPageNameFromPath(path));
//   }, [location]);

//   const getPageNameFromPath = (path) => {
//     const pathMap = {
//       "/dashboard": "Dashboard",
//       "/employeelist": "Employees",
//       "/attedancesummary": "Attendance Summary",
//       "/all-medical-certificates": "Medical Certificates",
//       "/attendancelist": "Attendance Records",
//       "/today-attendance": "Today Attendance",
//       "/absent-today": "Absent Today",
//       "/leavelist": "Leaves",
//       "/payroll": "Payroll",
//       "/useractivity": "User Activity",
//       "/useraccess": "User Access",
//       "/jobpost": "Job Posts",
//       "/locationlist": "Locations",
//       "/shift": "Shifts",
//       "/addemployee": "Add Employee",
//       "/editemployee": "Edit Employee",
//       "/departmentdashboard": "Departments",
//       "/roledashboard": "Roles",
//       "/addlocation": "Add Location",
//       "/empmanagement": "Employee Management",
//       "/permissions": "Permissions",
//       "/job-applicants": "Job Applicants",
//       "/score": "Score Board",
//       "/assessment-manager": "Assessments",
//       "/documents": "Documents",
//       "/all-expensives": "Expenses"
//     };
//     return pathMap[path] || "Dashboard";
//   };

//   // Desktop Hover Expand
//   const handleMouseEnterSidebar = () => {
//     if (!isMobile) {
//       setIsHovering(true);
//       setIsCollapsed(false);
//     }
//   };

//   const handleMouseLeaveSidebar = () => {
//     if (!isMobile) {
//       setIsHovering(false);
//       if (!openDropdown) {
//         setIsCollapsed(true);
//       }
//     }
//   };

//   // Tooltip position
//   const handleMouseMove = (e, itemName) => {
//     setTooltipPosition({
//       x: e.clientX + 15,
//       y: e.clientY - 10,
//     });
//     setHoveredItem(itemName);
//   };

//   const toggleDropdown = (e, name) => {
//     e.stopPropagation();
//     e.preventDefault();

//     if (openDropdown !== name) {
//       if (!isMobile && isCollapsed) {
//         setIsCollapsed(false);
//       }
//       setOpenDropdown(name);
//     } else {
//       setOpenDropdown(null);
//     }
//   };

//   const handleLogout = async () => {
//     try {
//       await axios.post(
//         "https://credenhealth.onrender.com/api/admin/logout",
//         {},
//         { withCredentials: true }
//       );
//     } catch (error) {}
//     localStorage.clear();
//     navigate("/admin-login");
//   };

//   const isActive = (path) => activeItem === path;

//   const isDropdownActive = (dropdownItems) =>
//     dropdownItems?.some((item) => isActive(item.path));

//   const elements = [
//     {
//       icon: <i className="ri-dashboard-fill"></i>,
//       name: "Dashboard",
//       path: "/dashboard",
//     },
//     {
//       icon: <i className="ri-user-fill"></i>,
//       name: "Employees",
//       path: "/employeelist",
//     },
//     {
//       icon: <i className="ri-calendar-check-fill"></i>,
//       name: "Attendance",
//       dropdown: [
//         { name: "Attendance Summary", path: "/attedancesummary" },
//         { name: "Attendance Records", path: "/attendancelist" },
//         { name: "Today Attendance", path: "/today-attendance" },
//         { name: "Absent Today", path: "/absent-today" },
//         { name: "Regularization", path: "/regularization" },
//         { name: "Medical Certificates", path: "/all-medical-certificates" },
//       ],
//     },
//     {
//       icon: <i className="ri-calendar-close-fill"></i>,
//       name: "Leaves",
//       path: "/leavelist",
//     },
//     {
//       icon: <i className="ri-shield-keyhole-fill"></i>,
//       name: "Permissions",
//       path: "/permissions",
//     },
//     {
//       icon: <i className="ri-money-dollar-box-fill"></i>,
//       name: "Payroll",
//       path: "/payroll",
//     },
//       {
//       icon: <i className="ri-money-dollar-box-fill"></i>,
//       name: "Expensives",
//       path: "/all-expensives"
//     },


//     {
//       icon: <i className="ri-history-fill"></i>,
//       name: "User Activity",
//       path: "/useractivity",
//     },
//     {
//       icon: <i className="ri-shield-user-fill"></i>,
//       name: "User Access",
//       path: "/useraccess",
//     },
//     {
//       icon: <i className="ri-briefcase-fill"></i>,
//       name: "Recruitment",
//       dropdown: [
//         {name:  "Dashboard", path:"/recruitment-dashboard"},
//         { name: "Job Posts", path: "/jobpost" },
//         { name: "Job Applicants", path: "/job-applicants" },
//         { name: "Score Board", path: "/score" },
//         { name: "Assessments", path: "/assessment-manager" },
//         { name: "Documents", path: "/personaldocuments" },
//         { name: "Employee Journey", path: "/employee-journey" },
//       ],
//     },
//     {
//       icon: <i className="ri-map-pin-2-fill"></i>,
//       name: "Locations",
//       path: "/locationlist",
//     },
//     {
//       icon: <i className="ri-time-fill"></i>,
//       name: "Shifts",
//       path: "/shift",
//     },
//     {
//       icon: <i className="ri-logout-box-r-line"></i>,
//       name: "Logout",
//       action: handleLogout,
//     },
//   ];

//   // Handle item click to close dropdown and collapse
//   const handleItemClick = (path, action) => {
//     if (path) {
//       navigate(path);
//     }

//     if (action) {
//       action();
//     }

//     setOpenDropdown(null);

//     if (isMobile) {
//       setIsCollapsed(true);
//     }

//     if (onLinkClick) {
//       onLinkClick();
//     }

//     setHoveredItem(null);
//   };

//   // Handle dropdown item click
//   const handleDropdownItemClick = (path) => {
//     navigate(path);
//     setOpenDropdown(null);

//     if (isMobile) {
//       setIsCollapsed(true);
//     }

//     if (onLinkClick) {
//       onLinkClick();
//     }
//   };

//   return (
//     <>
//       {isMobile && !isCollapsed && (
//         <div
//           className="fixed inset-0 z-40 bg-[#1E3A8A] "
//           onClick={() => {
//             setIsCollapsed(true);
//             setOpenDropdown(null);
//           }}
//         />
//       )}

//       {isCollapsed && hoveredItem && !isMobile && (
//         <div
//           className="fixed z-[100] bg-[#16A34A] text-white text-sm px-3 py-2 rounded-md shadow-lg pointer-events-none"
//           style={{
//             left: `${tooltipPosition.x}px`,
//             top: `${tooltipPosition.y}px`,
//           }}
//         >
//           {hoveredItem}
//         </div>
//       )}

//       <div
//         onMouseEnter={handleMouseEnterSidebar}
//         onMouseLeave={handleMouseLeaveSidebar}
//         className={`fixed top-0 left-0 h-full bg-[#16A34A] text-white z-50 transition-all duration-300 border-blue-500 border-blue-500
//         ${
//           isMobile
//             ? isCollapsed
//               ? "-translate-x-full w-52"
//               : "translate-x-0 w-52"
//             : isCollapsed
//             ? "w-16"
//             : "w-52"
//         }`}
//       >
//         {/* Header */}
//         <div className="flex items-center justify-center px-3 font-bold tracking-tight bg-blue-700 border-blue-500 h-14">
//           {isCollapsed && !isMobile ? (
//             <span className="text-xl text-white">TM</span>
//           ) : (
//             <div className="flex flex-col w-full">
//               <span className="text-xs uppercase tracking-[0.2em] font-medium text-white mb-0.5">
//                 Team Management
//               </span>
//               <div className="flex items-center gap-1.5">
//                 <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></div>
//                 <span className="text-xs font-medium truncate text-white/80">
//                   {currentPage}
//                 </span>
//               </div>
//             </div>
//           )}
//         </div>

//         {/* Menu */}
//         <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto no-scrollbar">
//           {elements.map((item, idx) => (
//             <div key={idx}>
//               {item.dropdown ? (
//                 <>
//                   <div
//                     className={`group flex items-center justify-between px-3 py-1.5 rounded-md cursor-pointer transition-all duration-200 ${
//                       isDropdownActive(item.dropdown)
//                         ? "bg-[#16A34A] text-white shadow-[0_0_10px_rgba(5,150,105,0.4)]"
//                         : openDropdown === item.name
//                         ? "bg-[#1E3A8A]"
//                         : "hover:bg-blue-600"
//                     }`}
//                     onClick={(e) => {
//                       e.stopPropagation();
//                       if (item.dropdown && item.dropdown.length > 0) {
//                         navigate(item.dropdown[0].path);
//                         setOpenDropdown(null);
//                         if (isMobile) {
//                           setIsCollapsed(true);
//                         }
//                         if (onLinkClick) onLinkClick();
//                       }
//                     }}
//                     onMouseEnter={(e) => isCollapsed && !isMobile && handleMouseMove(e, item.name)}
//                     onMouseMove={(e) => isCollapsed && !isMobile && handleMouseMove(e, item.name)}
//                     onMouseLeave={() => isCollapsed && !isMobile && setHoveredItem(null)}
//                   >
//                     <div className="flex items-center gap-2.5">
//                       <span className={`text-lg transition-colors duration-200 ${
//                         isDropdownActive(item.dropdown)
//                           ? "text-white"
//                           : openDropdown === item.name
//                           ? "text-white"
//                           : "text-white group-hover:text-white"
//                       }`}>
//                         {item.icon}
//                       </span>
//                       {!isCollapsed && (
//                         <span className="text-[14px] font-medium leading-none">
//                           {item.name}
//                         </span>
//                       )}
//                     </div>

//                     {!isCollapsed && (
//                       <div className="flex items-center gap-1">
//                         {isDropdownActive(item.dropdown) && (
//                           <div className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse"></div>
//                         )}
//                         <FaChevronDown
//                           onClick={(e) => toggleDropdown(e, item.name)}
//                           className={`text-xs transition-transform duration-300 p-0 hover:bg-blue-600 rounded cursor-pointer ${
//                             isDropdownActive(item.dropdown)
//                               ? "text-white"
//                               : openDropdown === item.name
//                               ? "text-white"
//                               : "text-white"
//                           } ${openDropdown === item.name ? "rotate-180" : ""}`}
//                           style={{
//                             width: '20px',
//                             height: '20px',
//                             minWidth: '20px',
//                             minHeight: '20px'
//                           }}
//                         />
//                       </div>
//                     )}
//                   </div>

//                   {/* DROPDOWN ITEMS */}
//                   {openDropdown === item.name && !isCollapsed && (
//                     <ul className="mt-0.5 space-y-0.5">
//                       {item.dropdown.map((sub, i) => (
//                         <li key={i}>
//                           <Link
//                             to={sub.path}
//                             onClick={() => handleDropdownItemClick(sub.path)}
//                             className={`block py-1 text-[13px] transition-colors pl-8 ${
//                               isActive(sub.path)
//                                 ? "text-white font-semibold"
//                                 : "text-white hover:text-white"
//                             }`}
//                           >
//                             <div className="flex items-center gap-2">
//                               {isActive(sub.path) && (
//                                 <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
//                               )}
//                               {sub.name}
//                             </div>
//                           </Link>
//                         </li>
//                       ))}
//                     </ul>
//                   )}
//                 </>
//               ) : (
//                 <div
//                   onClick={() => handleItemClick(item.path, item.action)}
//                   onMouseEnter={(e) => isCollapsed && !isMobile && handleMouseMove(e, item.name)}
//                   onMouseMove={(e) => isCollapsed && !isMobile && handleMouseMove(e, item.name)}
//                   onMouseLeave={() => isCollapsed && !isMobile && setHoveredItem(null)}
//                   className={`group flex items-center gap-2.5 px-3 py-1.5 rounded-md cursor-pointer transition-all duration-200 ${
//                     isActive(item.path)
//                       ? "bg-[#16A34A] text-white shadow-[0_0_10px_rgba(5,150,105,0.4)]"
//                       : "hover:bg-blue-600"
//                   }`}
//                 >
//                   <span className={`text-lg transition-colors duration-200 ${
//                     isActive(item.path)
//                       ? "text-white"
//                       : "text-white group-hover:text-white"
//                   }`}>
//                     {item.icon}
//                   </span>
//                   {!isCollapsed && (
//                     <div className="flex items-center flex-1 min-w-0 gap-2">
//                       <span className="text-[14px] font-medium leading-none truncate">
//                         {item.name}
//                       </span>
//                       {isActive(item.path) && (
//                         <div className="w-2 h-2 ml-auto rounded-full bg-emerald-300 animate-pulse"></div>
//                       )}
//                     </div>
//                   )}
//                 </div>
//               )}
//             </div>
//           ))}
//         </nav>

//         {/* Footer */}
//         <div className="px-4 py-3 text-[10px] text-white border-blue-500 border-blue-500 bg-blue-700">
//           {!isCollapsed ? (
//             <div className="flex flex-col gap-0.5">
//               <div className="flex items-center justify-between">
//                 <p className="font-semibold tracking-wider text-white uppercase">System v1.2</p>
//                 <div className="flex items-center gap-1 px-2 py-0.5 bg-blue-600/20 rounded">
//                   <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
//                   <span className="text-[9px] text-white font-medium">Active</span>
//                 </div>
//               </div>
//               <p>© 2026 Timely Health</p>
//             </div>
//           ) : (
//             <div className="text-center">
//               <div className="w-3 h-3 mx-auto mb-1 bg-blue-400 rounded-full animate-pulse"></div>
//               <span>©</span>
//             </div>
//           )}
//         </div>
//       </div>
//     </>
//   );
// };

// export default Sidebar;

// import axios from "axios";
// import { useEffect, useState } from "react";
// import { FaChevronDown } from "react-icons/fa";
// import { Link, useLocation, useNavigate } from "react-router-dom";

// const Sidebar = ({ isMobile, onLinkClick, isCollapsed, setIsCollapsed }) => {
//   const [openDropdown, setOpenDropdown] = useState(null);
//   const [currentPage, setCurrentPage] = useState("Dashboard");
//   const [activeItem, setActiveItem] = useState("/dashboard");

//   const navigate = useNavigate();
//   const location = useLocation();

//   // Detect active page
//   useEffect(() => {
//     const path = location.pathname;
//     setActiveItem(path);
//     setCurrentPage(getPageNameFromPath(path));
//   }, [location]);

//   const getPageNameFromPath = (path) => {
//     const pathMap = {
//       "/dashboard": "Dashboard",
//       "/employeelist": "Employees",
//       "/attedancesummary": "Attendance Summary",
//       "/all-medical-certificates": "Medical Certificates",
//       "/attendancelist": "Attendance Records",
//       "/today-attendance": "Today Attendance",
//       "/absent-today": "Absent Today",
//       "/leavelist": "Leaves",
//       "/payroll": "Payroll",
//       "/useractivity": "User Activity",
//       "/useraccess": "User Access",
//       "/jobpost": "Job Posts",
//       "/locationlist": "Locations",
//       "/shift": "Shifts",
//       "/addemployee": "Add Employee",
//       "/editemployee": "Edit Employee",
//       "/departmentdashboard": "Departments",
//       "/roledashboard": "Roles",
//       "/addlocation": "Add Location",
//       "/empmanagement": "Employee Management",
//       "/permissions": "Permissions",
//       "/job-applicants": "Job Applicants",
//       "/score": "Score Board",
//       "/assessment-manager": "Assessments",
//       "/documents": "Documents",
//       "/all-expensives": "Expenses",
//       "/events": "Events",
//       "/over-time": "Over Time",
//       "/comp-off-settings": "Comp Off Settings",
//       "/employee-resignation": "Resignation",
//       "/holidays-calendar": "Holidays",
//       "/recruitment-dashboard": "Recruitment Dashboard",
//       "/personaldocuments": "Personal Documents",
//       "/employee-journey": "Employee Journey"
//     };
//     return pathMap[path] || "Dashboard";
//   };

//   // Desktop Hover Expand/Collapse
//   const handleMouseEnterSidebar = () => {
//     if (!isMobile && isCollapsed) {
//       setIsCollapsed(false);
//     }
//   };

//   const handleMouseLeaveSidebar = () => {
//     if (!isMobile && !openDropdown) {
//       setIsCollapsed(true);
//     }
//   };

//   const toggleDropdown = (e, name) => {
//     e.stopPropagation();
//     e.preventDefault();

//     if (openDropdown !== name) {
//       if (!isMobile && isCollapsed) {
//         setIsCollapsed(false);
//       }
//       setOpenDropdown(name);
//     } else {
//       setOpenDropdown(null);
//     }
//   };

//   const handleLogout = async () => {
//     try {
//       await axios.post(
//         "https://credenhealth.onrender.com/api/admin/logout",
//         {},
//         { withCredentials: true }
//       );
//     } catch (error) { }
//     localStorage.clear();
//     navigate("/admin-login");
//   };

//   const isActive = (path) => activeItem === path;

//   const isDropdownActive = (dropdownItems) =>
//     dropdownItems?.some((item) => isActive(item.path));

//   const elements = [
//     {
//       icon: <i className="ri-dashboard-fill"></i>,
//       name: "Dashboard",
//       path: "/dashboard",
//     },
//     {
//       icon: <i className="ri-user-fill"></i>,
//       name: "Employees",
//       path: "/employeelist",
//     },
//     {
//       icon: <i className="ri-calendar-fill"></i>,
//       name: "Attendance",
//       dropdown: [
//         { name: "Attendance Summary", path: "/attedancesummary" },
//         { name: "Attendance Records", path: "/attendancelist" },
//         { name: "Today Attendance", path: "/today-attendance" },
//         { name: "Absent Today", path: "/absent-today" },
//         { name: "Regularization", path: "/regularization" },
//       ],
//     },
//     {
//       icon: <i className="ri-calendar-fill"></i>,
//       name: "Leaves",
//       path: "/leavelist",
//     },
//     {
//       icon: <i className="ri-exchange-fill"></i>,
//       name: "Comp Off Requests",
//       path: "/comp-off-requests",
//     },
//     {
//       icon: <i className="ri-calendar-fill"></i>,
//       name: "Holidays",
//       path: "/holidays-calendar",
//     },
//     {
//       icon: <i className="ri-calendar-event-fill"></i>,
//       name: "Events",
//       path: "/events",
//     },
//     {
//       icon: <i className="ri-shield-keyhole-fill"></i>,
//       name: "Permissions",
//       path: "/permissions",
//     },
//     {
//       icon: <i className="ri-money-dollar-box-fill"></i>,
//       name: "Payroll",
//       path: "/payroll",
//     },
//     {
//       icon: <i className="ri-time-fill"></i>,  // Changed icon to clock for OverTime
//       name: "OverTime",
//       path: "/ot-claims",
//     },
//     // {
//     //   icon: <i className="ri-settings-3-fill"></i>,  // Settings icon for Comp Off
//     //   name: "Comp Off",
//     //   path: "/comp-off-settings",
//     // },
//     {
//       icon: <i className="ri-user-unfollow-line"></i>,
//       name: "Resignation",
//       path: "/employee-resignation",
//     },
//     {
//       icon: <i className="ri-money-dollar-box-fill"></i>,
//       name: "Expensives",
//       path: "/all-expensives"
//     },
//     {
//       icon: <i className="ri-history-fill"></i>,
//       name: "User Activity",
//       path: "/useractivity",
//     },
//     {
//       icon: <i className="ri-shield-user-fill"></i>,
//       name: "User Access",
//       path: "/useraccess",
//     },
//     {
//       icon: <i className="ri-stethoscope-fill"></i>,
//       name: "Medical Certificates",
//       path: "/all-medical-certificates",
//     },
//     {
//       icon: <i className="ri-briefcase-fill"></i>,
//       name: "Recruitment",
//       dropdown: [
//         { name: "Dashboard", path: "/recruitment-dashboard" },
//         { name: "Job Posts", path: "/jobpost" },
//         { name: "Job Applicants", path: "/job-applicants" },
//         { name: "Score Board", path: "/score" },
//         { name: "Assessments", path: "/assessment-manager" },
//         { name: "Documents", path: "/personaldocuments" },
//         { name: "Employee Journey", path: "/employee-journey" },
//       ],
//     },
//     {
//       icon: <i className="ri-map-pin-2-fill"></i>,
//       name: "Locations",
//       path: "/locationlist",
//     },
//     {
//       icon: <i className="ri-time-fill"></i>,
//       name: "Shifts",
//       path: "/shift",
//     },
//     {
//       icon: <i className="ri-logout-box-r-line"></i>,
//       name: "Logout",
//       action: handleLogout,
//     },
//   ];

//   // Handle item click to close dropdown and collapse
//   const handleItemClick = (path, action) => {
//     if (path) {
//       navigate(path);
//     }

//     if (action) {
//       action();
//     }

//     setOpenDropdown(null);

//     if (isMobile) {
//       setIsCollapsed(true);
//     }

//     if (onLinkClick) {
//       onLinkClick();
//     }
//   };

//   // Handle dropdown item click
//   const handleDropdownItemClick = (path) => {
//     navigate(path);
//     setOpenDropdown(null);

//     if (isMobile) {
//       setIsCollapsed(true);
//     }

//     if (onLinkClick) {
//       onLinkClick();
//     }
//   };

//   return (
//     <>
//       {isMobile && !isCollapsed && (
//         <div
//           className="fixed inset-0 z-40 bg-[#1E3A8A] "
//           onClick={() => {
//             setIsCollapsed(true);
//             setOpenDropdown(null);
//           }}
//         />
//       )}

//       <div
//         onMouseEnter={handleMouseEnterSidebar}
//         onMouseLeave={handleMouseLeaveSidebar}
//         className={`fixed top-0 left-0 h-full bg-[#1D4ED8] text-white z-50 transition-all duration-300 border-blue-500 border-blue-500
//         ${isMobile
//             ? isCollapsed
//               ? "-translate-x-full w-52"
//               : "translate-x-0 w-52"
//             : isCollapsed
//               ? "w-16"
//               : "w-52"
//           }`}
//       >
//         {/* Header */}
//         <div className="flex items-center justify-center px-3 font-bold tracking-tight bg-blue-700 border-blue-500 h-14">
//           {isCollapsed && !isMobile ? (
//             <span className="text-xl text-white">TM</span>
//           ) : (
//             <div className="flex flex-col w-full">
//               <span className="text-xs uppercase tracking-[0.2em] font-medium text-white mb-0.5">
//                 Team Management
//               </span>
//               <div className="flex items-center gap-1.5">
//                 <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></div>
//                 <span className="text-xs font-medium truncate text-white/80">
//                   {currentPage}
//                 </span>
//               </div>
//             </div>
//           )}
//         </div>

//         {/* Menu */}
//         <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto no-scrollbar">
//           {elements.map((item, idx) => (
//             <div key={idx}>
//               {item.dropdown ? (
//                 <>
//                   <div
//                     className={`group flex items-center justify-between px-3 py-1.5 rounded-md cursor-pointer transition-all duration-200 ${isDropdownActive(item.dropdown)
//                         ? "bg-[#16A34A] text-white shadow-[0_0_10px_rgba(5,150,105,0.4)]"
//                         : openDropdown === item.name
//                           ? "bg-[#1E3A8A]"
//                           : "hover:bg-blue-600"
//                       }`}
//                     onClick={(e) => {
//                       e.stopPropagation();
//                       if (item.dropdown && item.dropdown.length > 0) {
//                         navigate(item.dropdown[0].path);
//                         setOpenDropdown(null);
//                         if (isMobile) {
//                           setIsCollapsed(true);
//                         }
//                         if (onLinkClick) onLinkClick();
//                       }
//                     }}
//                   >
//                     <div className="flex items-center gap-2.5">
//                       <span className={`text-lg transition-colors duration-200 ${isDropdownActive(item.dropdown)
//                           ? "text-white"
//                           : openDropdown === item.name
//                             ? "text-white"
//                             : "text-white group-hover:text-white"
//                         }`}>
//                         {item.icon}
//                       </span>
//                       {!isCollapsed && (
//                         <span className="text-[14px] font-medium leading-none">
//                           {item.name}
//                         </span>
//                       )}
//                     </div>

//                     {!isCollapsed && (
//                       <div className="flex items-center gap-1">
//                         {isDropdownActive(item.dropdown) && (
//                           <div className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse"></div>
//                         )}
//                         <FaChevronDown
//                           onClick={(e) => toggleDropdown(e, item.name)}
//                           className={`text-xs transition-transform duration-300 p-0 hover:bg-blue-600 rounded cursor-pointer ${isDropdownActive(item.dropdown)
//                               ? "text-white"
//                               : openDropdown === item.name
//                                 ? "text-white"
//                                 : "text-white"
//                             } ${openDropdown === item.name ? "rotate-180" : ""}`}
//                           style={{
//                             width: '20px',
//                             height: '20px',
//                             minWidth: '20px',
//                             minHeight: '20px'
//                           }}
//                         />
//                       </div>
//                     )}
//                   </div>

//                   {/* DROPDOWN ITEMS */}
//                   {openDropdown === item.name && !isCollapsed && (
//                     <ul className="mt-0.5 space-y-0.5">
//                       {item.dropdown.map((sub, i) => (
//                         <li key={i}>
//                           <Link
//                             to={sub.path}
//                             onClick={() => handleDropdownItemClick(sub.path)}
//                             className={`block py-1 text-[13px] transition-colors  ${isActive(sub.path)
//                                 ? "text-white font-semibold"
//                                 : "text-white hover:text-white"
//                               }`}
//                           >
//                             <div className="flex items-center gap-2">
//                               {isActive(sub.path) && (
//                                 <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
//                               )}
//                               {sub.name}
//                             </div>
//                           </Link>
//                         </li>
//                       ))}
//                     </ul>
//                   )}
//                 </>
//               ) : (
//                 <div
//                   onClick={() => handleItemClick(item.path, item.action)}
//                   className={`group flex items-center gap-2.5 px-3 py-1.5 rounded-md cursor-pointer transition-all duration-200 ${isActive(item.path)
//                       ? "bg-[#16A34A] text-white shadow-[0_0_10px_rgba(5,150,105,0.4)]"
//                       : "hover:bg-blue-600"
//                     }`}
//                 >
//                   <span className={`text-lg transition-colors duration-200 ${isActive(item.path)
//                       ? "text-white"
//                       : "text-white group-hover:text-white"
//                     }`}>
//                     {item.icon}
//                   </span>
//                   {!isCollapsed && (
//                     <div className="flex items-center flex-1 min-w-0 gap-2">
//                       <span className="text-[14px] font-medium leading-none truncate">
//                         {item.name}
//                       </span>
//                       {isActive(item.path) && (
//                         <div className="w-2 h-2 ml-auto rounded-full bg-emerald-300 animate-pulse"></div>
//                       )}
//                     </div>
//                   )}
//                 </div>
//               )}
//             </div>
//           ))}
//         </nav>

//         {/* Footer */}
//         <div className="px-4 py-3 text-[10px] text-white border-blue-500 border-blue-500 bg-blue-700">
//           {!isCollapsed ? (
//             <div className="flex flex-col gap-0.5">
//               <div className="flex items-center justify-between">
//                 <p className="font-semibold tracking-wider text-white uppercase">System v1.2</p>
//                 <div className="flex items-center gap-1 px-2 py-0.5 bg-blue-600/20 rounded">
//                   <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
//                   <span className="text-[9px] text-white font-medium">Active</span>
//                 </div>
//               </div>
//               <p>© 2026 Timely Health</p>
//             </div>
//           ) : (
//             <div className="text-center">
//               <div className="w-3 h-3 mx-auto mb-1 bg-blue-400 rounded-full animate-pulse"></div>
//               <span>©</span>
//             </div>
//           )}
//         </div>
//       </div>
//     </>
//   );
// };

// export default Sidebar;


// import axios from "axios";
// import { useEffect, useState } from "react";
// import { FaChevronDown } from "react-icons/fa";
// import { Link, useLocation, useNavigate } from "react-router-dom";

// const Sidebar = ({ isMobile, onLinkClick, isCollapsed, setIsCollapsed }) => {
//   const [openDropdown, setOpenDropdown] = useState(null);
//   const [currentPage, setCurrentPage] = useState("Dashboard");
//   const [activeItem, setActiveItem] = useState("/dashboard");

//   const navigate = useNavigate();
//   const location = useLocation();

//   // Detect active page
//   useEffect(() => {
//     const path = location.pathname;
//     setActiveItem(path);
//     setCurrentPage(getPageNameFromPath(path));
//   }, [location]);

//   const getPageNameFromPath = (path) => {
//     const pathMap = {
//       "/dashboard": "Dashboard",
//       "/employeelist": "Employees",
//       "/attedancesummary": "Attendance Summary",
//       "/attendancesummary": "Attendance Summary",
//       "/all-medical-certificates": "Medical Certificates",
//       "/attendancelist": "Attendance Records",
//       "/today-attendance": "Today Attendance",
//       "/absent-today": "Absent Today",
//       "/leavelist": "Leaves",
//       "/payroll": "Payroll",
//       "/payroll-dashboard": "Payroll Dashboard",
//       "/useractivity": "User Activity",
//       "/useraccess": "User Access",
//       "/jobpost": "Job Posts",
//       "/locationlist": "Locations",
//       "/shift": "Shifts",
//       "/addemployee": "Add Employee",
//       "/editemployee": "Edit Employee",
//       "/departmentdashboard": "Departments",
//       "/roledashboard": "Roles",
//       "/employee-locations": "Employee Locations",
//       "/addlocation": "Add Location",
//       "/empmanagement": "Employee Management",
//       "/permissions": "Permissions",
//       "/job-applicants": "Job Applicants",
//       "/score": "Score Board",
//       "/assessment-manager": "Assessments",
//       "/documents": "Documents",

//       // 🔥 UPDATED EXPENSE PATHS
//       "/all-expensives": "Expenses",
//       "/all-other-expensives": "Other Expenses",

//       "/events": "Events",
//       "/employee-events": "My Events",
//       "/employee-resignation": "Resignation",
//       "/holidays-calendar": "Holidays",
//       "/recruitment-dashboard": "Recruitment Dashboard",
//       "/personaldocuments": "Personal Documents",
//       "/employee-journey": "Employee Journey",
//       "/employeesissues": "Employee Issues",
//       "/regularization": "Regularization",
//       "/comp-off-requests": "Comp Off Requests",
//       "/admin-issue-management": "Issue Management",
//       "/qrcode": "QR Scanner",
//       "/company-ip": "Company IP",
//       "/my-products": "My Products",
//       "/visits-data": "Visit Data",
//       "/letters-section": "Letters Section",
//       "/late-today": "Late Today",
//       "/bookings": "Online Bookings",
//       "/op-management": "WalkIn OP",
//       "/op-dashboard": "OP Dashboard",
//       "/doctor-management": "Doctor Profiles",
//       "/services": "Services",
//       "/letterhead": "Letter Head",
//       "/referral-management": "Referral Management",
//       "/referral-bookings": "Referral Bookings",
//       "/timely-plan-bookings": "Plan Booking",
//       "/timely-plans": "Timely Plans",
//     };
//     return pathMap[path] || "Dashboard";
//   };

//   // Desktop Hover Expand/Collapse
//   const handleMouseEnterSidebar = () => {
//     if (!isMobile && isCollapsed) {
//       setIsCollapsed(false);
//     }
//   };

//   const handleMouseLeaveSidebar = () => {
//     if (!isMobile && !openDropdown) {
//       setIsCollapsed(true);
//     }
//   };

//   const toggleDropdown = (e, name) => {
//     e.stopPropagation();
//     e.preventDefault();

//     if (openDropdown !== name) {
//       if (!isMobile && isCollapsed) {
//         setIsCollapsed(false);
//       }
//       setOpenDropdown(name);
//     } else {
//       setOpenDropdown(null);
//     }
//   };

//   const handleLogout = async () => {
//     try {
//       await axios.post(
//         "https://credenhealth.onrender.com/api/admin/logout",
//         {},
//         { withCredentials: true }
//       );
//     } catch (error) { }
//     localStorage.clear();
//     navigate("/admin-login");
//   };

//   const isActive = (path) => activeItem === path;

//   const isDropdownActive = (dropdownItems) =>
//     dropdownItems?.some((item) => isActive(item.path));

//   // ─── Function to handle Hire navigation ───
//   const navigateToIngrainHire = () => {
//     const userRole = localStorage.getItem('userRole');
//     let email = '', password = '';

//     if (userRole === 'admin') {
//       email = localStorage.getItem('adminEmail') || '';
//       try {
//         const userData = JSON.parse(localStorage.getItem('userData') || '{}');
//         password = userData.password || localStorage.getItem('adminPassword') || '';
//       } catch (e) {
//         password = localStorage.getItem('adminPassword') || '';
//       }
//     } else if (userRole === 'employee') {
//       try {
//         const employeeData = JSON.parse(localStorage.getItem('employeeData') || '{}');
//         email = employeeData.email || employeeData.employeeEmail || localStorage.getItem('employeeEmail') || '';
//         password = employeeData.password || employeeData.employeePassword || localStorage.getItem('employeePassword') || '';
//       } catch (e) {
//         email = localStorage.getItem('employeeEmail') || '';
//         password = localStorage.getItem('employeePassword') || '';
//       }
//     }

//     if (!email || !password) {
//       const employeeDataRaw = localStorage.getItem("employeeData");
//       let employeeData = {};
//       try {
//         employeeData = JSON.parse(employeeDataRaw || "{}");
//       } catch (e) { }
//       email = email || employeeData.email || employeeData.employeeEmail || '';
//       password = password || employeeData.password || employeeData.employeePassword || localStorage.getItem("employeePassword") || '456789';
//     }

//     const baseUrl = 'https://ingrainhire.ingrainsystems.com/client-login';

//     const params = new URLSearchParams();
//     params.append('email', email);
//     params.append('password', password);
//     params.append('autoLogin', 'true');
//     params.append('role', userRole || 'employee');
//     params.append('clientLogin', 'true');
//     params.append('skipOtp', 'true');

//     const url = `${baseUrl}?${params.toString()}`;
//     window.open(url, '_blank');
//   };

//   const elements = [
//     {
//       icon: <i className="ri-dashboard-fill"></i>,
//       name: "Dashboard",
//       path: "/dashboard",
//     },
//     {
//       icon: <i className="ri-user-fill"></i>,
//       name: "Employees",
//       dropdown: [
//         { name: "Employee List", path: "/employeelist" },
//         { name: "Add Employee", path: "/addemployee" },
//         { name: "Employee Locations", path: "/employee-locations" },
//       ],
//     },

//     {
//       icon: <i className="ri-calendar-fill"></i>,
//       name: "Attendance",
//       dropdown: [
//         { name: "Attendance Summary", path: "/attedancesummary" },
//         { name: "Attendance Records", path: "/attendancelist" },
//         { name: "Today Attendance", path: "/today-attendance" },
//         { name: "Absent Today", path: "/absent-today" },
//         { name: "Late Today", path: "/late-today" },
//         { name: "Regularization", path: "/regularization" },
//       ],
//     },

//     {
//       icon: <i className="ri-file-list-fill"></i>,
//       name: "Requests",
//       dropdown: [
//         { name: "Leave List", path: "/leavelist" },
//         { name: "Comp Off Requests", path: "/comp-off-requests" },
//         { name: "Permissions", path: "/permissions" },
//         { name: "OT Claims", path: "/ot-claims" },
//       ],
//     },

//     {
//       icon: <i className="ri-user-fill"></i>,
//       name: "Admin",
//       dropdown: [
//         { name: "Payroll Dashboard", path: "/payroll-dashboard" },
//         { name: "Payroll", path: "/payroll" },

//         // 🔥 Simple Expenses name
//         { name: "Expenses", path: "/all-expensives" },
//         { name: "Other Expenses", path: "/all-other-expensives" },

//         { name: "User Activity", path: "/useractivity" },
//         { name: "User Access", path: "/useraccess" },
//         { name: "Shifts", path: "/shift" },
//         { name: "Rosters", path: "/week-off" },
//       ],
//     },

//     // ✅ OP MANAGEMENT — Referral items BACK inside
//     {
//       icon: <i className="ri-hospital-line"></i>,
//       name: "OP Management",
//       dropdown: [
//         { name: "OP Dashboard", path: "/op-dashboard" },
//         { name: "WalkIn OP", path: "/op-management" },
//         { name: "Online Bookings", path: "/bookings" },
//         { name: "Customer Management", path: "/referral-management" },   
//         { name: "Customer Bookings", path: "/referral-bookings" },       
//         { name: "Appointment Slots", path: "/appointment-slots" },  
//         { name: "Doctor Profiles", path: "/doctor-management" },
//         { name: "Services", path: "/services" },
//         { name: "Letter Head", path: "/letterhead" },
//         { name: "Revenue Analytics", path: "/revenue-analytics" },
//         { name: "Cash Closing", path: "/retailpharmacy" },
//         { name: "Cash Reconciliation", path: "/finalretailpharmacysummary" },
//       ],
//     },

//     {
//       icon: <i className="ri-mail-open-fill"></i>,
//       name: "Letters",
//       dropdown: [
//         { name: "Letters Section", path: "/letters-section" },
//       ],
//     },

//     {
//       icon: <i className="ri-file-list-fill"></i>,
//       name: "Sheets",
//       path: "/sheets",
//       permission: "google_sheets_view",
//     },

//     {
//       icon: <i className="ri-user-add-fill"></i>,
//       name: "Hire",
//       action: navigateToIngrainHire,
//       isExternal: true,
//     },

//     {
//       icon: <i className="ri-filter-3-fill"></i>,
//       name: "Digital Leads",
//       path: "/digital-leads",
//     },

//     {
//       icon: <i className="ri-file-list-fill"></i>,
//       name: "Comp Off Requests",
//       path: "/comp-off-requests",
//     },
//     {
//       icon: <i className="ri-shield-keyhole-fill"></i>,
//       name: "Permissions",
//       path: "/permissions",
//     },
//     {
//       icon: <i className="ri-calendar-event-fill"></i>,
//       name: "Holidays",
//       path: "/holidays-calendar",
//     },
//     {
//       icon: <i className="ri-calendar-event-fill"></i>,
//       name: "Events",
//       path: "/events",
//     },
//     {
//       icon: <i className="ri-calendar-todo-fill"></i>,
//       name: "My Events",
//       path: "/employee-events",
//     },
//     {
//       icon: <i className="ri-time-fill"></i>,
//       name: "OT Claims",
//       path: "/ot-claims",
//     },
//     {
//       icon: <i className="ri-map-pin-2-fill"></i>,
//       name: "Locations",
//       path: "/locationlist",
//     },

//     {
//       icon: <i className="ri-qr-code-fill"></i>,
//       name: "QR Scanner",
//       path: "/qrcode",
//     },
//     {
//       icon: <i className="ri-wifi-fill"></i>,
//       name: "Company IP",
//       path: "/company-ip",
//     },
//     {
//       icon: <i className="ri-store-3-fill"></i>,
//       name: "My Products",
//       path: "/my-products",
//     },
//     {
//       icon: <i className="ri-map-pin-user-fill"></i>,
//       name: "Visit Data",
//       path: "/visits-data",
//       badge: "NEW",
//       blink: true
//     },

//     // ✅ NEW — TIMELY PLANS SECTION (below Visit Data)
//     {
//       icon: <i className="ri-vip-crown-2-fill"></i>,
//       name: "Timely Plans",
//       dropdown: [
//         { name: "Timely Plans", path: "/timely-plans" },
//         { name: "Timely Clients", path: "/timely-clients" },
//         { name: "Plan Booking", path: "/timely-plan-bookings" },
//       ],
//     },
//     {
//       icon: <i className="ri-logout-box-r-line"></i>,
//       name: "Logout",
//       action: handleLogout,
//     },
//   ];

//   // Handle item click to close dropdown and collapse
//   const handleItemClick = (path, action) => {
//     if (path) {
//       navigate(path);
//     }

//     if (action) {
//       action();
//     }

//     setOpenDropdown(null);

//     if (isMobile) {
//       setIsCollapsed(true);
//     }

//     if (onLinkClick) {
//       onLinkClick();
//     }
//   };

//   // Handle dropdown item click
//   const handleDropdownItemClick = (item) => {
//     if (item.path) {
//       navigate(item.path);
//     }

//     setOpenDropdown(null);

//     if (isMobile) {
//       setIsCollapsed(true);
//     }

//     if (onLinkClick) {
//       onLinkClick();
//     }
//   };

//   return (
//     <>
//       {isMobile && !isCollapsed && (
//         <div
//           className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
//           onClick={() => {
//             setIsCollapsed(true);
//             setOpenDropdown(null);
//           }}
//         />
//       )}

//       {/* ─── INLINE STYLES ─── */}
//       <style>
//         {`
//           /* Hide scrollbar */
//           .sidebar-nav::-webkit-scrollbar {
//             display: none;
//           }
//           .sidebar-nav {
//             -ms-overflow-style: none;
//             scrollbar-width: none;
//           }

//           /* Glass morphism */
//           .sidebar-glass {
//             background: rgba(255, 255, 255, 0.95);
//             backdrop-filter: blur(20px);
//             -webkit-backdrop-filter: blur(20px);
//           }

//           /* Active gradient */
//           .active-gradient {
//             background: linear-gradient(135deg, #16A34A 0%, #059669 100%);
//             box-shadow: 0 4px 15px rgba(22, 163, 74, 0.3);
//           }

//           /* External glow */
//           .external-glow {
//             background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%);
//             box-shadow: 0 4px 15px rgba(124, 58, 237, 0.3);
//           }

//           /* Smooth transitions */
//           .sidebar-item {
//             transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
//           }

//           /* Badge pulse */
//           .badge-pulse {
//             animation: pulse-badge 2s infinite;
//           }

//           @keyframes pulse-badge {
//             0%, 100% {
//               opacity: 1;
//               transform: scale(1);
//             }
//             50% {
//               opacity: 0.8;
//               transform: scale(1.05);
//             }
//           }

//           /* Dropdown animation */
//           .dropdown-enter {
//             animation: slideDown 0.2s ease-out;
//           }

//           @keyframes slideDown {
//             from {
//               opacity: 0;
//               transform: translateY(-5px);
//             }
//             to {
//               opacity: 1;
//               transform: translateY(0);
//             }
//           }
//         `}
//       </style>

//       <div
//         onMouseEnter={handleMouseEnterSidebar}
//         onMouseLeave={handleMouseLeaveSidebar}
//         className={`fixed top-0 left-0 h-full sidebar-glass text-white z-50 transition-all duration-500 border-r border-gray-100/50 shadow-2xl
//         ${isMobile
//             ? isCollapsed
//               ? "-translate-x-full w-52"
//               : "translate-x-0 w-52"
//             : isCollapsed
//               ? "w-14"
//               : "w-52"
//           }`}
//         style={{
//           display: 'flex',
//           flexDirection: 'column',
//           height: '100vh',
//           overflow: 'hidden'
//         }}
//       >
//         {/* Header - Fixed with gradient */}
//         <div className="relative flex items-center justify-center px-3 font-bold tracking-tight border-b border-gray-100/50 h-14 flex-shrink-0 bg-gradient-to-r from-blue-50/80 to-indigo-50/80">
//           {isCollapsed && !isMobile ? (
//             <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-[#175cd3] to-[#1E3A8A] text-white shadow-lg">
//               <span className="text-base font-extrabold">TM</span>
//             </div>
//           ) : (
//             <div className="flex flex-col w-full">
//               <div className="flex items-center justify-between">
//                 <div className="flex items-center gap-2">
//                   <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#175cd3] to-[#1E3A8A] flex items-center justify-center text-white shadow-md">
//                     <span className="text-[10px] font-extrabold">TM</span>
//                   </div>
//                   <div>
//                     <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#667085] block leading-tight">
//                       Team Management
//                     </span>
//                     <div className="flex items-center gap-1.5 mt-0.5">
//                       <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
//                       <span className="text-[13px] font-medium text-[#101828]">
//                         {currentPage}
//                       </span>
//                     </div>
//                   </div>
//                 </div>
//                 <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
//               </div>
//             </div>
//           )}
//         </div>

//         {/* Menu - Scrollable with hidden scrollbar */}
//         <nav
//           className="sidebar-nav flex-1 px-2 py-3 space-y-0.5 overflow-y-auto"
//           style={{
//             overflowY: 'auto',
//             overflowX: 'hidden',
//             flex: '1 1 auto',
//             minHeight: 0,
//             maxHeight: 'calc(100vh - 120px)'
//           }}
//         >
//           {elements.map((item, idx) => (
//             <div key={idx}>
//               {item.dropdown ? (
//                 <>
//                   <div
//                     className={`group flex items-center justify-between px-2.5 py-2 rounded-lg cursor-pointer sidebar-item ${isDropdownActive(item.dropdown)
//                       ? "active-gradient text-white"
//                       : openDropdown === item.name
//                         ? "bg-indigo-50/80 text-[#1E3A8A] border border-indigo-100/50"
//                         : "text-gray-600 hover:bg-blue-50/80 hover:text-[#175cd3] hover:shadow-sm"
//                       }`}
//                     onClick={(e) => {
//                       e.stopPropagation();
//                       // If dropdown has items, navigate to first non-external item or toggle
//                       const firstItem = item.dropdown?.find(sub => !sub.external);
//                       if (firstItem?.path) {
//                         navigate(firstItem.path);
//                       }
//                       setOpenDropdown(null);
//                       if (isMobile) {
//                         setIsCollapsed(true);
//                       }
//                       if (onLinkClick) onLinkClick();
//                     }}
//                   >
//                     <div className="flex items-center gap-2.5">
//                       <span className={`text-base transition-colors duration-200 ${isDropdownActive(item.dropdown)
//                         ? "text-white"
//                         : openDropdown === item.name
//                           ? "text-[#175cd3]"
//                           : "text-gray-500 group-hover:text-[#175cd3]"
//                         }`}>
//                         {item.icon}
//                       </span>
//                       {!isCollapsed && (
//                         <span className={`text-[15px] font-medium leading-tight ${isDropdownActive(item.dropdown)
//                           ? "text-white"
//                           : openDropdown === item.name
//                             ? "text-[#1E3A8A]"
//                             : "text-gray-700"
//                           }`}>
//                           {item.name}
//                         </span>
//                       )}
//                     </div>

//                     {!isCollapsed && (
//                       <div className="flex items-center gap-1.5">
//                         {isDropdownActive(item.dropdown) && (
//                           <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></div>
//                         )}
//                         <FaChevronDown
//                           onClick={(e) => toggleDropdown(e, item.name)}
//                           className={`text-[12px] transition-transform duration-300 cursor-pointer ${isDropdownActive(item.dropdown)
//                             ? "text-white"
//                             : openDropdown === item.name
//                               ? "text-[#175cd3]"
//                               : "text-gray-400"
//                             } ${openDropdown === item.name ? "rotate-180" : ""}`}
//                           style={{
//                             width: '18px',
//                             height: '18px',
//                             minWidth: '18px',
//                             minHeight: '18px'
//                           }}
//                         />
//                       </div>
//                     )}
//                   </div>

//                   {/* DROPDOWN ITEMS */}
//                   {openDropdown === item.name && !isCollapsed && (
//                     <ul className="mt-0.5 space-y-0.5 ml-8 border-l-2 border-indigo-100/50 pl-2.5 dropdown-enter">
//                       {item.dropdown.map((sub, i) => (
//                         <li key={i}>
//                           <div
//                             onClick={() => handleDropdownItemClick(sub)}
//                             className={`block py-1.5 px-2 text-[14px] transition-all duration-200 rounded-lg cursor-pointer ${sub.external
//                               ? "text-purple-600 hover:text-purple-800 hover:bg-purple-50/50"
//                               : ""
//                               } ${isActive(sub.path) && !sub.external
//                                 ? "text-[#175cd3] font-semibold bg-blue-50/50"
//                                 : "text-gray-600 hover:text-[#175cd3] hover:bg-blue-50/50"
//                               }`}
//                             style={{ textDecoration: 'none' }}
//                           >
//                             <div className="flex items-center gap-2">
//                               {isActive(sub.path) && !sub.external && (
//                                 <div className="w-1.5 h-1.5 rounded-full bg-[#175cd3] shadow-md"></div>
//                               )}
//                               {sub.external && (
//                                 <i className="ri-external-link-line text-[12px] text-purple-500"></i>
//                               )}
//                               <span className={isActive(sub.path) && !sub.external ? "ml-0" : "ml-[10px]"}>
//                                 {sub.name}
//                               </span>
//                               {sub.badge && (
//                                 <span className={`text-[8px] px-1.5 py-0.5 rounded-full bg-gradient-to-r from-red-500 to-rose-500 text-white font-medium ml-auto ${sub.blink ? 'badge-pulse' : ''}`}>
//                                   {sub.badge}
//                                 </span>
//                               )}
//                               {sub.external && (
//                                 <span className="text-[7px] px-1.5 py-0.5 rounded-full bg-purple-100 text-purple-600 border border-purple-200 font-medium ml-auto">
//                                   Auto-Login
//                                 </span>
//                               )}
//                             </div>
//                           </div>
//                         </li>
//                       ))}
//                     </ul>
//                   )}
//                 </>
//               ) : (
//                 // Regular menu item with support for external actions
//                 <div
//                   onClick={() => {
//                     if (item.isExternal) {
//                       if (item.action) {
//                         item.action();
//                       }
//                     } else {
//                       handleItemClick(item.path, item.action);
//                     }

//                     setOpenDropdown(null);
//                     if (isMobile) {
//                       setIsCollapsed(true);
//                     }
//                     if (onLinkClick) {
//                       onLinkClick();
//                     }
//                   }}
//                   className={`group flex items-center gap-2.5 px-2.5 py-2 rounded-lg cursor-pointer sidebar-item ${item.isExternal
//                     ? "external-glow text-white hover:shadow-lg hover:scale-[1.02]"
//                     : isActive(item.path)
//                       ? "active-gradient text-white shadow-md"
//                       : "text-gray-600 hover:bg-blue-50/80 hover:text-[#175cd3] hover:shadow-sm"
//                     }`}
//                 >
//                   <span className={`text-base transition-all duration-200 ${item.isExternal
//                     ? "text-white"
//                     : isActive(item.path)
//                       ? "text-white"
//                       : "text-gray-500 group-hover:text-[#175cd3] group-hover:scale-110"
//                     }`}>
//                     {item.icon}
//                   </span>
//                   {!isCollapsed && (
//                     <div className="flex items-center flex-1 min-w-0 gap-1.5">
//                       <span className={`text-[15px] font-medium leading-tight truncate ${item.isExternal
//                         ? "text-white"
//                         : isActive(item.path)
//                           ? "text-white"
//                           : "text-gray-700"
//                         }`}>
//                         {item.name}
//                       </span>
//                       {item.isExternal && (
//                         <>
//                           <i className="ri-external-link-line text-[12px] text-white/80 ml-auto"></i>
//                           <span className="text-[7px] px-1.5 py-0.5 rounded-full bg-white/20 text-white border border-white/30 font-medium badge-pulse">
//                             Auto-Login
//                           </span>
//                         </>
//                       )}
//                       {item.badge && (
//                         <span className={`px-1.5 py-0.5 text-[8px] font-bold bg-gradient-to-r from-red-500 to-rose-500 text-white rounded-full shadow-md ${item.blink ? 'badge-pulse' : ''
//                           }`}>
//                           {item.badge}
//                         </span>
//                       )}
//                       {isActive(item.path) && !item.isExternal && (
//                         <div className="w-1.5 h-1.5 ml-auto rounded-full bg-white animate-pulse shadow-lg"></div>
//                       )}
//                     </div>
//                   )}
//                   {isCollapsed && item.isExternal && (
//                     <div className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-purple-400 animate-pulse"></div>
//                   )}
//                   {isCollapsed && item.badge && (
//                     <div className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
//                   )}
//                 </div>
//               )}
//             </div>
//           ))}
//         </nav>

//         {/* Footer - Fixed with gradient */}
//         <div className="px-3 py-2 text-[10px] text-[#667085] border-t border-gray-100/50 bg-gradient-to-r from-gray-50/80 to-gray-100/30 flex-shrink-0 backdrop-blur-sm">
//           {!isCollapsed ? (
//             <div className="flex flex-col gap-0.5">
//               <div className="flex items-center justify-between">
//                 <div className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-50/80 rounded-lg border border-emerald-100/50">
//                   <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
//                   <span className="text-[9px] text-emerald-600 font-semibold">Active</span>
//                 </div>
//                 <span className="text-[9px] font-medium text-gray-400">v2.0</span>
//               </div>
//               <p className="text-[9px] text-center text-gray-400">© 2026 Timely Health</p>
//             </div>
//           ) : (
//             <div className="flex flex-col items-center gap-0.5">
//               <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-lg shadow-emerald-500/30"></div>
//               <span className="text-[7px] text-gray-400">©</span>
//             </div>
//           )}
//         </div>
//       </div>
//     </>
//   );
// };
// export default Sidebar;






import axios from "axios";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const Sidebar = ({ isMobile, onLinkClick, isCollapsed, setIsCollapsed }) => {
  const [currentPage, setCurrentPage] = useState("Dashboard");
  const [activeItem, setActiveItem] = useState("/dashboard");

  // Membership products (section-wise menu)
  const [membershipProducts, setMembershipProducts] = useState([]);
  const [isMembershipPlan, setIsMembershipPlan] = useState(false);
  const [openSections, setOpenSections] = useState({});
  const [openNested, setOpenNested] = useState({});
  const [planLoading, setPlanLoading] = useState(true);

  const navigate = useNavigate();
  const location = useLocation();

  // Detect active page
  useEffect(() => {
    const path = location.pathname;
    setActiveItem(path);
    setCurrentPage(getPageNameFromPath(path));
  }, [location]);

  const getPageNameFromPath = (path) => {
    const pathMap = {
      "/op-dashboard": "OP Dashboard",
      "/op-management": "WalkIn OP",
      "/bookings": "Online Bookings",
      "/referral-management": "Customer Management",
      "/appointment-slots": "Appointment Slots",
      "/doctor-management": "Doctor Profiles",
      "/services": "Services",
      "/letterhead": "Letter Head",
      "/op-settings": "Settings",
      "/my-plans": "My Plans",
      "/myproducts": "My Products",

      // Employees
      "/employeelist": "All Employees",
      "/addemployee": "Add Employee",
      "/employee-locations": "Employee Location",

      // Attendance
      "/attedancesummary": "Attendance Summary",
      "/attendancelist": "Attendance Records",
      "/today-attendance": "Today Attendance",
      "/absent-today": "Absent Today",
      "/late-today": "Late Today",
      "/regularization": "Regularization",

      // Requests
      "/leavelist": "Leave List",
      "/comp-off-requests": "Comp Off Requests",
      "/permissions": "Permissions",
      "/ot-claims": "OT Claims",

      // Admin
      "/payroll-dashboard": "Payroll Dashboard",
      "/payroll": "Payroll",
      "/all-expensives": "Expenses",
      "/all-other-expensives": "Other Expenses",
      "/useractivity": "User Activity",
      "/useraccess": "User Access",
      "/shift": "Shifts",
      "/week-off": "Rosters",

      // Location / Events / Holidays
      "/locationlist": "Location",
      "/events": "Events",
      "/holidays-calendar": "Holidays",
      "/camp": "Camps",
    };
    return pathMap[path] || "Dashboard";
  };

  // ─────────────────────────────────────────────
  // Fetch client plan (membership detection)
  // ─────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;

    const fetchMyPlan = async () => {
      setPlanLoading(true);
      try {
        let clientId = "";

        try {
          const rawUser = localStorage.getItem("timelyUser");
          if (rawUser) {
            const parsed = JSON.parse(rawUser);
            clientId = parsed?.clientId || parsed?.clientID || "";
          }
        } catch {
          // ignore
        }

        if (!clientId) {
          clientId = localStorage.getItem("clientId") || "";
        }

        if (!clientId) {
          setPlanLoading(false);
          return;
        }

        const res = await axios.get(
          `https://clientapi.timelyhealth.ai/api/clients/myplan/${clientId}?clientId=${clientId}`
        );

        const data = res.data;

        if (!cancelled && data?.success && data?.data) {
          const activePlan = data.data.activePlan;
          const planId = activePlan?.planId || "";

          if (planId === "timely-membership") {
            setIsMembershipPlan(true);

            // ✅ "Manageable clinic website" section hata do
            const filtered = (activePlan?.products || []).filter(
              (p) =>
                String(p.label || "").toLowerCase() !==
                "manageable clinic website"
            );
            setMembershipProducts(filtered);
          } else {
            setIsMembershipPlan(false);
            setMembershipProducts([]);
          }
        }
      } catch (err) {
        // silently ignore — fallback flat menu
      } finally {
        if (!cancelled) setPlanLoading(false);
      }
    };

    fetchMyPlan();
    return () => {
      cancelled = true;
    };
  }, []);

  // Desktop Hover Expand/Collapse
  const handleMouseEnterSidebar = () => {
    if (!isMobile && isCollapsed) {
      setIsCollapsed(false);
    }
  };

  const handleMouseLeaveSidebar = () => {
    if (!isMobile) {
      setIsCollapsed(true);
    }
  };

  const handleLogout = async () => {
    try {
      await axios.post(
        "https://credenhealth.onrender.com/api/admin/logout",
        {},
        { withCredentials: true }
      );
    } catch (error) { }
    localStorage.clear();
    navigate("/admin-login");
  };

  const isActive = (path) => activeItem === path;

  // ─────────────────────────────────────────────
  // Toggle section (accordion — sirf ek open rahega)
  // ─────────────────────────────────────────────
  const toggleSection = (label) => {
    setOpenSections((prev) => {
      if (prev[label]) {
        // already open → close it
        return { ...prev, [label]: false };
      }
      // close all others, open only this one
      return { [label]: true };
    });
  };

  // Nested toggle (accordion — sirf ek nested open rahega)
  const toggleNested = (key) => {
    setOpenNested((prev) => {
      if (prev[key]) {
        return { ...prev, [key]: false };
      }
      return { [key]: true };
    });
  };

  // ─────────────────────────────────────────────
  // OPD SUB-SECTION ITEMS
  // ─────────────────────────────────────────────
  const opdSubItems = [
    { icon: <i className="ri-dashboard-line"></i>, name: "OP Dashboard", path: "/op-dashboard" },
    { icon: <i className="ri-hospital-line"></i>, name: "WalkIn OP", path: "/op-management" },
    { icon: <i className="ri-calendar-check-line"></i>, name: "Online Bookings", path: "/bookings" },
    { icon: <i className="ri-user-settings-line"></i>, name: "Customer Management", path: "/referral-management" },
    { icon: <i className="ri-time-line"></i>, name: "Appointment Slots", path: "/appointment-slots" },
    { icon: <i className="ri-stethoscope-line"></i>, name: "Doctor Profiles", path: "/doctor-management" },
    { icon: <i className="ri-service-line"></i>, name: "Services", path: "/services" },
    { icon: <i className="ri-mail-open-line"></i>, name: "Letter Head", path: "/letterhead" },
  ];

  // ─────────────────────────────────────────────
  // HRMS nested items
  // ─────────────────────────────────────────────
  const employeesNestedItems = [
    {
      name: "All Employees",
      path: "/employeelist",
      icon: <i className="ri-group-line"></i>,
    },
    {
      name: "Add Employee",
      path: "/addemployee",
      icon: <i className="ri-user-add-line"></i>,
    },
    {
      name: "Employee Location",
      path: "/employee-locations",
      icon: <i className="ri-map-pin-line"></i>,
    },
  ];

  const attendanceNestedItems = [
    { name: "Attendance Summary", path: "/attedancesummary" },
    { name: "Attendance Records", path: "/attendancelist" },
    { name: "Today Attendance", path: "/today-attendance" },
    { name: "Absent Today", path: "/absent-today" },
    { name: "Late Today", path: "/late-today" },
    { name: "Regularization", path: "/regularization" },
  ];

  const requestsNestedItems = [
    { name: "Leave List", path: "/leavelist" },
    { name: "Comp Off Requests", path: "/comp-off-requests" },
    { name: "Permissions", path: "/permissions" },
    { name: "OT Claims", path: "/ot-claims" },
  ];

  const hrmsDashboardItem = [
    { name: "Dashboard", path: "/dashboard", icon: <i className="ri-dashboard-line"></i> },
  ];

  const adminNestedItems = [
    { name: "Payroll Dashboard", path: "/payroll-dashboard" },
    { name: "Payroll", path: "/payroll" },
    { name: "Expenses", path: "/all-expensives" },
    { name: "Other Expenses", path: "/all-other-expensives" },
    { name: "User Activity", path: "/useractivity" },
    { name: "User Access", path: "/useraccess" },
    { name: "Shifts", path: "/shift" },
    { name: "Rosters", path: "/week-off" },
  ];

  const locationNestedItems = [
    { name: "Location List", path: "/locationlist" },
  ];

  const eventsNestedItems = [
    { name: "Events", path: "/events" },
  ];

  const holidaysNestedItems = [
    { name: "Holidays Calendar", path: "/holidays-calendar" },
  ];

  // ─────────────────────────────────────────────
  // FLAT MENU (Solo plan / default)
  // ─────────────────────────────────────────────
  const flatElements = [
    { icon: <i className="ri-dashboard-line"></i>, name: "OP Dashboard", path: "/op-dashboard" },
    { icon: <i className="ri-hospital-line"></i>, name: "WalkIn OP", path: "/op-management" },
    { icon: <i className="ri-calendar-check-line"></i>, name: "Online Bookings", path: "/bookings" },
    { icon: <i className="ri-user-settings-line"></i>, name: "Customer Management", path: "/referral-management" },
    { icon: <i className="ri-time-line"></i>, name: "Appointment Slots", path: "/appointment-slots" },
    { icon: <i className="ri-stethoscope-line"></i>, name: "Doctor Profiles", path: "/doctor-management" },
    { icon: <i className="ri-service-line"></i>, name: "Services", path: "/services" },
    { icon: <i className="ri-mail-open-line"></i>, name: "Letter Head", path: "/letterhead" },
    { icon: <i className="ri-settings-3-line"></i>, name: "Settings", path: "/op-settings" },
    { icon: <i className="ri-apps-2-line"></i>, name: "My Products", path: "/myproducts" },
    { icon: <i className="ri-vip-crown-2-line"></i>, name: "My Plans", path: "/my-plans" },
    { icon: <i className="ri-logout-box-r-line"></i>, name: "Logout", action: handleLogout },
  ];

  // ─────────────────────────────────────────────
  // MEMBERSHIP SECTION-WISE MENU
  // ─────────────────────────────────────────────
  const membershipSections = membershipProducts.map((prod, idx) => {
    const rawLabel = prod.label || "Section";
    const lower = rawLabel.toLowerCase();
    const isOpd = lower.includes("opd");
    const isHrms = lower.includes("hrms") || lower.includes("employee");
    const isHiring = lower.includes("hiring");
    const isCamp = lower.includes("camp");

    // ✅ Hiring ke label se "(basic)" hata do
    const label = isHiring
      ? rawLabel.replace(/\s*\(basic\)\s*/i, "").trim()
      : rawLabel;

    return {
      key: rawLabel || `section-${idx}`,
      label,
      icon: getSectionIcon(rawLabel),
      isOpd,
      isHrms,
      isHiring,
      isCamp,
      subItems: isOpd
        ? opdSubItems.map((s) => ({
          name: s.name,
          path: s.path,
          icon: s.icon,
        }))
        : isHrms
          ? [] // HRMS ke backend text subItems hide
          : isHiring
            ? [] // ✅ Hiring ke backend subItems hide — direct link pe navigate karega
            : isCamp
              ? [] // ✅ Camp ke subItems hide — direct click pe /camp navigate
              : (Array.isArray(prod.subItems) ? prod.subItems : []).map((sub) => ({
                name: sub,
                path: null,
                icon: null,
              })),
      groupTitle: prod.groupTitle || "",
    };
  });

  function getSectionIcon(label = "") {
    const l = label.toLowerCase();
    if (l.includes("opd")) return <i className="ri-hospital-line"></i>;
    if (l.includes("hrms") || l.includes("employee")) return <i className="ri-team-line"></i>;
    if (l.includes("camp")) return <i className="ri-megaphone-line"></i>;
    if (l.includes("hiring") || l.includes("job")) return <i className="ri-user-add-line"></i>;
    return <i className="ri-apps-line"></i>;
  }

  const handleItemClick = (path, action) => {
    if (path) {
      navigate(path);
    }
    if (action) {
      action();
    }
    if (isMobile) {
      setIsCollapsed(true);
    }
    if (onLinkClick) {
      onLinkClick();
    }
  };

  const handleSubItemClick = (sub) => {
    if (sub.path) {
      navigate(sub.path);
    }
    if (isMobile) {
      setIsCollapsed(true);
    }
    if (onLinkClick) {
      onLinkClick();
    }
  };

  // ✅ Hiring section click → external link
  const HIRING_URL = "https://ingrainhire.ingrainsystems.com/client-login";


    const handleHireClick = () => {
    const userRole = localStorage.getItem("userRole");
    let email = "";
    let password = "";

    if (userRole === "admin") {
      email = localStorage.getItem("adminEmail") || "";
      const userData = JSON.parse(localStorage.getItem("userData") || "{}");
      password = userData.password || localStorage.getItem("adminPassword") || "";
    } else if (userRole === "employee") {
      const employeeData = JSON.parse(localStorage.getItem("employeeData") || "{}");
      email = employeeData.email || localStorage.getItem("employeeEmail") || "";
      password = employeeData.password || localStorage.getItem("employeePassword") || "";
    }

    if (!email || !password) {
      alert("Please login first to access Hire.");
      return;
    }

    const params = new URLSearchParams();
    params.append("email", email);
    params.append("password", password);
    params.append("autoLogin", "true");
    params.append("role", userRole || "employee");
    params.append("clientLogin", "true");
    params.append("skipOtp", "true");

    window.open(`${HIRING_URL}?${params.toString()}`, "_blank");
  };

  const handleSectionClick = (section) => {
    if (section.isHiring) {
      // ✅ Credentials ke saath Hire portal open karo
      handleHireClick();
      if (isMobile) {
        setIsCollapsed(true);
      }
      if (onLinkClick) {
        onLinkClick();
      }
      return;
    }
    // ✅ Camp section click → navigate to /camp
    if (section.isCamp) {
      navigate("/camp");
      if (isMobile) {
        setIsCollapsed(true);
      }
      if (onLinkClick) {
        onLinkClick();
      }
      return;
    }

    toggleSection(section.key);
  };

  // ─────────────────────────────────────────────
  // Generic nested block renderer
  // ─────────────────────────────────────────────
  const renderNestedBlock = ({ title, icon, openKey, isOpen, items }) => {
    return (
      <div className="mt-1">
        <div
          onClick={() => toggleNested(openKey)}
          className={`group flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer transition-all ${isOpen
              ? "bg-blue-50/70 text-[#175cd3]"
              : "text-gray-600 hover:bg-blue-50/60 hover:text-[#175cd3]"
            }`}
        >
          <span
            className={`text-[13px] ${isOpen ? "text-[#175cd3]" : "text-gray-400 group-hover:text-[#175cd3]"
              }`}
          >
            {icon}
          </span>
          <span className="text-[13px] font-medium truncate">{title}</span>
          <span className="ml-auto text-gray-400">
            <i
              className={`ri-arrow-down-s-line transition-transform duration-200 ${isOpen ? "rotate-180" : ""
                }`}
            ></i>
          </span>
        </div>

        {isOpen && (
          <div className="ml-4 mt-0.5 pl-3 border-l border-gray-200 space-y-0.5">
            {items.map((item, idx) => {
              const active = isActive(item.path);
              return (
                <div
                  key={idx}
                  onClick={() => handleSubItemClick(item)}
                  className={`group flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer transition-all ${active
                      ? "bg-[#175cd3] text-white shadow-sm"
                      : "text-gray-500 hover:bg-blue-50/60 hover:text-[#175cd3]"
                    }`}
                >
                  {item.icon ? (
                    <span
                      className={`text-[13px] ${active ? "text-white" : "text-gray-400 group-hover:text-[#175cd3]"
                        }`}
                    >
                      {item.icon}
                    </span>
                  ) : (
                    <span
                      className={`w-1 h-1 rounded-full ${active ? "bg-white" : "bg-gray-300 group-hover:bg-[#175cd3]"
                        }`}
                    ></span>
                  )}
                  <span className="text-[13px] font-normal truncate">
                    {item.name}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {isMobile && !isCollapsed && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
          onClick={() => setIsCollapsed(true)}
        />
      )}

      {/* ─── INLINE STYLES ─── */}
      <style>
        {`
          .sidebar-nav::-webkit-scrollbar { display: none; }
          .sidebar-nav { -ms-overflow-style: none; scrollbar-width: none; }
          .sidebar-glass {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
          }
          .active-gradient {
            background: linear-gradient(135deg, #16A34A 0%, #059669 100%);
            box-shadow: 0 4px 15px rgba(22, 163, 74, 0.3);
          }
          .hiring-gradient {
            background: linear-gradient(135deg, #175cd3 0%, #1E3A8A 100%);
            box-shadow: 0 4px 15px rgba(23, 92, 211, 0.3);
          }
          .sidebar-item { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
        `}
      </style>

      <div
        onMouseEnter={handleMouseEnterSidebar}
        onMouseLeave={handleMouseLeaveSidebar}
        className={`fixed top-0 left-0 h-full sidebar-glass text-white z-50 transition-all duration-500 border-r border-gray-100/50 shadow-2xl
        ${isMobile
            ? isCollapsed
              ? "-translate-x-full w-52"
              : "translate-x-0 w-52"
            : isCollapsed
              ? "w-14"
              : "w-52"
          }`}
        style={{
          display: "flex",
          flexDirection: "column",
          height: "100vh",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div className="relative flex items-center justify-center px-3 font-bold tracking-tight border-b border-gray-100/50 h-14 flex-shrink-0 bg-gradient-to-r from-blue-50/80 to-indigo-50/80">
          {isCollapsed && !isMobile ? (
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-[#175cd3] to-[#1E3A8A] text-white shadow-lg">
              <span className="text-base font-extrabold">TM</span>
            </div>
          ) : (
            <div className="flex flex-col w-full">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#175cd3] to-[#1E3A8A] flex items-center justify-center text-white shadow-md">
                    <span className="text-[10px] font-extrabold">TM</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#667085] block leading-tight">
                      Team Management
                    </span>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                      <span className="text-[13px] font-medium text-[#101828]">
                        {currentPage}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              </div>
            </div>
          )}
        </div>

        {/* Menu */}
        <nav
          className="sidebar-nav flex-1 px-2 py-3 space-y-0.5 overflow-y-auto"
          style={{
            overflowY: "auto",
            overflowX: "hidden",
            flex: "1 1 auto",
            minHeight: 0,
            maxHeight: "calc(100vh - 120px)",
          }}
        >
          {/* ─── MEMBERSHIP PLAN: SECTION-WISE ─── */}
          {isMembershipPlan ? (
            <>
              {planLoading ? (
                <div className="px-3 py-2 text-[11px] text-gray-400">
                  Loading sections...
                </div>
              ) : membershipSections.length > 0 ? (
                <>
                  {membershipSections.map((section) => {
                    const isOpen = !!openSections[section.key];

                    const empKey = `${section.key}__employees`;
                    const attKey = `${section.key}__attendance`;
                    const reqKey = `${section.key}__requests`;
                    const admKey = `${section.key}__admin`;
                    const locKey = `${section.key}__location`;
                    const evtKey = `${section.key}__events`;
                    const holKey = `${section.key}__holidays`;

                    return (
                      <div key={section.key} className="mb-1">
                        {/* Section header — ✅ highlight sirf Hiring par */}
                        <div
                          onClick={() => handleSectionClick(section)}
                          className={`group flex items-center gap-2.5 px-2.5 py-2 rounded-lg cursor-pointer sidebar-item ${section.isHiring
                              ? "hiring-gradient text-white shadow-md"
                              : isOpen
                                ? "bg-blue-50/80 text-[#175cd3]"
                                : "text-gray-600 hover:bg-blue-50/80 hover:text-[#175cd3]"
                            }`}
                          title={isCollapsed ? section.label : ""}
                        >
                          <span
                            className={`text-base transition-all duration-200 ${section.isHiring
                                ? "text-white"
                                : isOpen
                                  ? "text-[#175cd3]"
                                  : "text-gray-500 group-hover:text-[#175cd3] group-hover:scale-110"
                              }`}
                          >
                            {section.icon}
                          </span>

                          {!isCollapsed && (
                            <div className="flex items-center flex-1 min-w-0 gap-1.5">
                              <span
                                className={`text-[14px] font-medium leading-tight truncate ${section.isHiring
                                    ? "text-white"
                                    : isOpen
                                      ? "text-[#175cd3]"
                                      : "text-gray-700"
                                  }`}
                              >
                                {section.label}
                              </span>
                              {/* ✅ external-link icon sirf Hiring par; Camp par normal arrow */}
                              <span
                                className={`ml-auto ${section.isHiring ? "text-white" : "text-gray-400"
                                  }`}
                              >
                                {section.isHiring ? (
                                  <i className="ri-external-link-line text-[13px]"></i>
                                ) : (
                                  <i
                                    className={`ri-arrow-down-s-line transition-transform duration-200 ${isOpen ? "rotate-180" : ""
                                      }`}
                                  ></i>
                                )}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Sub-section items */}
                        {!isCollapsed &&
                          isOpen &&
                          !section.isHiring &&
                          !section.isCamp &&
                          (section.subItems.length > 0 || section.isHrms) && (
                            <div className="ml-6 mt-0.5 pl-3 border-l border-gray-200 space-y-0.5">
                              {/* Normal subItems (OPD) */}
                              {section.subItems.map((sub, sIdx) => {
                                const subActive = sub.path ? isActive(sub.path) : false;

                                return (
                                  <div
                                    key={sIdx}
                                    onClick={() => handleSubItemClick(sub)}
                                    className={`group flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer transition-all ${subActive
                                        ? "bg-[#175cd3] text-white shadow-sm"
                                        : "text-gray-500 hover:bg-blue-50/60 hover:text-[#175cd3]"
                                      }`}
                                  >
                                    {sub.icon ? (
                                      <span
                                        className={`text-[13px] ${subActive
                                            ? "text-white"
                                            : "text-gray-400 group-hover:text-[#175cd3]"
                                          }`}
                                      >
                                        {sub.icon}
                                      </span>
                                    ) : (
                                      <span
                                        className={`w-1 h-1 rounded-full ${subActive
                                            ? "bg-white"
                                            : "bg-gray-300 group-hover:bg-[#175cd3]"
                                          }`}
                                      ></span>
                                    )}
                                    <span className="text-[13px] font-normal truncate">
                                      {sub.name}
                                    </span>
                                  </div>
                                );
                              })}

                              {/* 👇 HRMS ke andar nested sub-sections — Admin sabse upar */}
                              {section.isHrms && (
                                <>
                                  {renderNestedBlock({
                                    title: "Dashboard",
                                    icon: <i className="ri-dashboard-line"></i>,
                                    openKey: `${section.key}__hrmsDashboard`,
                                    isOpen: !!openNested[`${section.key}__hrmsDashboard`],
                                    items: hrmsDashboardItem,
                                  })}

                                  {renderNestedBlock({
                                    title: "Admin",
                                    icon: <i className="ri-admin-line"></i>,
                                    openKey: admKey,
                                    isOpen: !!openNested[admKey],
                                    items: adminNestedItems,
                                  })}

                                  {renderNestedBlock({
                                    title: "Employees",
                                    icon: <i className="ri-team-line"></i>,
                                    openKey: empKey,
                                    isOpen: !!openNested[empKey],
                                    items: employeesNestedItems,
                                  })}

                                  {renderNestedBlock({
                                    title: "Attendance",
                                    icon: <i className="ri-calendar-check-line"></i>,
                                    openKey: attKey,
                                    isOpen: !!openNested[attKey],
                                    items: attendanceNestedItems,
                                  })}

                                  {renderNestedBlock({
                                    title: "Requests",
                                    icon: <i className="ri-file-list-3-line"></i>,
                                    openKey: reqKey,
                                    isOpen: !!openNested[reqKey],
                                    items: requestsNestedItems,
                                  })}

                                  {renderNestedBlock({
                                    title: "Location",
                                    icon: <i className="ri-map-pin-line"></i>,
                                    openKey: locKey,
                                    isOpen: !!openNested[locKey],
                                    items: locationNestedItems,
                                  })}

                                  {renderNestedBlock({
                                    title: "Events",
                                    icon: <i className="ri-calendar-event-line"></i>,
                                    openKey: evtKey,
                                    isOpen: !!openNested[evtKey],
                                    items: eventsNestedItems,
                                  })}

                                  {renderNestedBlock({
                                    title: "Holidays",
                                    icon: <i className="ri-calendar-2-line"></i>,
                                    openKey: holKey,
                                    isOpen: !!openNested[holKey],
                                    items: holidaysNestedItems,
                                  })}
                                </>
                              )}
                            </div>
                          )}
                      </div>
                    );
                  })}

                  {/* Divider */}
                  <div className="my-2 border-t border-gray-100" />

                  {/* Common items: Settings, My Plans, Logout */}
                                    {flatElements
                    .filter((el) =>
                      ["Settings", "My Products", "My Plans", "Logout"].includes(el.name)
                    )
                    .map((item, idx) => (
                      <div
                        key={idx}
                        onClick={() => handleItemClick(item.path, item.action)}
                        className={`group flex items-center gap-2.5 px-2.5 py-2 rounded-lg cursor-pointer sidebar-item ${isActive(item.path)
                            ? "active-gradient text-white shadow-md"
                            : "text-gray-600 hover:bg-blue-50/80 hover:text-[#175cd3] hover:shadow-sm"
                          }`}
                        title={isCollapsed ? item.name : ""}
                      >
                        <span
                          className={`text-base transition-all duration-200 ${isActive(item.path)
                              ? "text-white"
                              : "text-gray-500 group-hover:text-[#175cd3] group-hover:scale-110"
                            }`}
                        >
                          {item.icon}
                        </span>
                        {!isCollapsed && (
                          <div className="flex items-center flex-1 min-w-0 gap-1.5">
                            <span
                              className={`text-[15px] font-medium leading-tight truncate ${isActive(item.path)
                                  ? "text-white"
                                  : "text-gray-700"
                                }`}
                            >
                              {item.name}
                            </span>
                            {isActive(item.path) && (
                              <div className="w-1.5 h-1.5 ml-auto rounded-full bg-white animate-pulse shadow-lg"></div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                </>
              ) : (
                <div className="px-3 py-2 text-[11px] text-gray-400">
                  No sections found.
                </div>
              )}
            </>
          ) : (
            /* ─── SOLO PLAN / DEFAULT: FLAT MENU ─── */
            flatElements.map((item, idx) => (
              <div
                key={idx}
                onClick={() => handleItemClick(item.path, item.action)}
                className={`group flex items-center gap-2.5 px-2.5 py-2 rounded-lg cursor-pointer sidebar-item ${isActive(item.path)
                    ? "active-gradient text-white shadow-md"
                    : "text-gray-600 hover:bg-blue-50/80 hover:text-[#175cd3] hover:shadow-sm"
                  }`}
                title={isCollapsed ? item.name : ""}
              >
                <span
                  className={`text-base transition-all duration-200 ${isActive(item.path)
                      ? "text-white"
                      : "text-gray-500 group-hover:text-[#175cd3] group-hover:scale-110"
                    }`}
                >
                  {item.icon}
                </span>
                {!isCollapsed && (
                  <div className="flex items-center flex-1 min-w-0 gap-1.5">
                    <span
                      className={`text-[15px] font-medium leading-tight truncate ${isActive(item.path) ? "text-white" : "text-gray-700"
                        }`}
                    >
                      {item.name}
                    </span>
                    {isActive(item.path) && (
                      <div className="w-1.5 h-1.5 ml-auto rounded-full bg-white animate-pulse shadow-lg"></div>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </nav>

        {/* Footer */}
        <div className="px-3 py-2 text-[10px] text-[#667085] border-t border-gray-100/50 bg-gradient-to-r from-gray-50/80 to-gray-100/30 flex-shrink-0 backdrop-blur-sm">
          {!isCollapsed ? (
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-50/80 rounded-lg border border-emerald-100/50">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                  <span className="text-[9px] text-emerald-600 font-semibold">Active</span>
                </div>
                <span className="text-[9px] font-medium text-gray-400">v2.0</span>
              </div>
              <p className="text-[9px] text-center text-gray-400">© 2026 Timely Health</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-0.5">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-lg shadow-emerald-500/30"></div>
              <span className="text-[7px] text-gray-400">©</span>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Sidebar;