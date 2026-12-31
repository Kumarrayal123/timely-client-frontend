import axios from "axios";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  FaBuilding,
  FaUserTag,
  FaChevronDown,
  FaChevronUp,
  FaTimes,
  FaFilePdf,
  FaFileImage,
  FaDownload,
  FaCheckCircle,
  FaClock,
} from "react-icons/fa";
import {
  FiUsers,
  FiUserCheck,
  FiUserMinus,
  FiBriefcase,
  FiMapPin,
  FiFilter,
  FiDownload,
  FiEye,
  FiSearch,
  FiX,
  FiTrash2,
  FiCreditCard,
  FiFileText,
} from "react-icons/fi";
import "./EmployeeList.css";
import "./EmployeeDashboard.css";

const API_BASE_URL = "https://clientapi.timelyhealth.ai/api";
const FILE_BASE_URL = "https://clientapi.timelyhealth.ai";

const BankReports = () => {
  const [allData, setAllData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDepartment, setFilterDepartment] = useState("");
  const [filterRole, setFilterRole] = useState("");
  const [verifiedFilter, setVerifiedFilter] = useState("");
  const [activeFilterType, setActiveFilterType] = useState("all");

  const [showDepartmentFilter, setShowDepartmentFilter] = useState(false);
  const [showRoleFilter, setShowRoleFilter] = useState(false);

  const [uniqueDepartments, setUniqueDepartments] = useState([]);
  const [uniqueRoles, setUniqueRoles] = useState([]);

  const departmentFilterRef = useRef(null);
  const roleFilterRef = useRef(null);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    limit: (() => {
      const saved = localStorage.getItem("bankReports_itemsPerPage");
      return saved ? parseInt(saved, 10) : 10;
    })(),
  });

  // ============================================
  // ✅ FETCH DATA
  // ============================================
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE_URL}/candidate/all-documents`);
      const docs = res.data?.data || res.data || [];

      const withBank = docs.filter((row) => row.documents?.bankDetails?.bankName);

      const enriched = withBank.map((row) => {
        const candidateObj =
          row.candidateId && typeof row.candidateId === "object"
            ? row.candidateId
            : null;
        return {
          _id: row._id,
          name: candidateObj?.name || row.candidateName || row.name || "Unknown",
          email: candidateObj?.email || row.email || "",
          phone: candidateObj?.phone || row.phone || "",
          employeeId: candidateObj?.employeeId || row.employeeId || "",
          department: candidateObj?.department || row.department || "",
          role: candidateObj?.role || row.role || "",
          bankName: row.documents.bankDetails.bankName || "",
          accountNumber: row.documents.bankDetails.accountNumber || "—",
          ifscCode: row.documents.bankDetails.ifscCode || "—",
          accountHolderName: row.documents.bankDetails.accountHolderName || "",
          branchName: row.documents.bankDetails.branchName || "",
          verified: row.documents.bankDetails.verified || false,
          uploadedAt: row.documents.bankDetails.uploadedAt,
          passbookUrl:
            row.documents.bankDetails.passbookUrl ||
            row.documents.bankDetails.documentUrl ||
            "",
          passbookFileName:
            row.documents.bankDetails.passbookFileName || "passbook",
          passbookFileType: row.documents.bankDetails.passbookFileType || "",
        };
      });

      setAllData(enriched);

      const depts = [...new Set(enriched.map((r) => r.department).filter(Boolean))].sort();
      const rls = [...new Set(enriched.map((r) => r.role).filter(Boolean))].sort();
      setUniqueDepartments(depts);
      setUniqueRoles(rls);
    } catch (err) {
      console.error("BankReports fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ============================================
  // ✅ CLICK OUTSIDE DROPDOWNS
  // ============================================
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (departmentFilterRef.current && !departmentFilterRef.current.contains(event.target)) {
        setShowDepartmentFilter(false);
      }
      if (roleFilterRef.current && !roleFilterRef.current.contains(event.target)) {
        setShowRoleFilter(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ============================================
  // ✅ APPLY FILTERS
  // ============================================
  useEffect(() => {
    let result = [...allData];

    if (activeFilterType === "verified") {
      result = result.filter((r) => r.verified);
    } else if (activeFilterType === "pending") {
      result = result.filter((r) => !r.verified);
    }

    if (verifiedFilter) {
      result = result.filter((r) =>
        verifiedFilter === "verified" ? r.verified : !r.verified
      );
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      result = result.filter(
        (r) =>
          r.name?.toLowerCase().includes(q) ||
          r.email?.toLowerCase().includes(q) ||
          r.phone?.toLowerCase().includes(q) ||
          r.bankName?.toLowerCase().includes(q) ||
          r.ifscCode?.toLowerCase().includes(q) ||
          r.accountNumber?.toLowerCase().includes(q)
      );
    }

    if (filterDepartment) {
      result = result.filter((r) => r.department === filterDepartment);
    }

    if (filterRole) {
      result = result.filter((r) => r.role === filterRole);
    }

    setFilteredData(result);
    setPagination((prev) => ({
      ...prev,
      currentPage: 1,
      totalCount: result.length,
      totalPages: Math.ceil(result.length / prev.limit),
    }));
  }, [
    searchTerm,
    filterDepartment,
    filterRole,
    verifiedFilter,
    activeFilterType,
    allData,
  ]);

  useEffect(() => {
    setPagination((prev) => ({
      ...prev,
      totalPages: Math.ceil(filteredData.length / prev.limit),
    }));
  }, [pagination.limit, filteredData.length]);

  // ============================================
  // ✅ HELPERS
  // ============================================
  const getFullFileUrl = (url) => {
    if (!url) return "";
    if (url.startsWith("http")) return url;
    return `${FILE_BASE_URL}${url}`;
  };

  const isPdfFile = (fileName, fileType) => {
    if (fileType === "application/pdf") return true;
    if (fileName && fileName.toLowerCase().endsWith(".pdf")) return true;
    return false;
  };

  const handleCardClick = (type) => {
    setActiveFilterType(type);
    setVerifiedFilter("");
    setFilterDepartment("");
    setFilterRole("");
    setSearchTerm("");
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
    if (showMobileFilters) setShowMobileFilters(false);
  };

  const getFilterLabel = () => {
    switch (activeFilterType) {
      case "all": return "All Bank Records";
      case "verified": return "Verified Records";
      case "pending": return "Pending Records";
      case "departments": return "All Departments";
      case "roles": return "All Roles";
      default: return "Bank Records";
    }
  };

  const resetFilters = () => {
    setSearchTerm("");
    setFilterDepartment("");
    setFilterRole("");
    setVerifiedFilter("");
    setActiveFilterType("all");
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  // ============================================
  // ✅ EXPORT CSV
  // ============================================
  const exportToCSV = () => {
    if (filteredData.length === 0) {
      alert("No data to export!");
      return;
    }
    const headers = [
      "Name", "Email", "Phone", "Employee ID", "Department", "Role",
      "Bank Name", "Account Holder", "Account Number", "IFSC Code",
      "Branch", "Verified", "Uploaded At",
    ];
    const rows = filteredData.map((r) => [
      `"${r.name}"`, `"${r.email}"`, `"${r.phone}"`, `"${r.employeeId}"`,
      `"${r.department}"`, `"${r.role}"`, `"${r.bankName}"`,
      `"${r.accountHolderName}"`, `"${r.accountNumber}"`, `"${r.ifscCode}"`,
      `"${r.branchName}"`, r.verified ? "Yes" : "No",
      r.uploadedAt ? `"${new Date(r.uploadedAt).toLocaleDateString()}"` : "N/A",
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bank_reports_${new Date().toLocaleDateString().replace(/\//g, "-")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ============================================
  // ✅ PAGINATION HANDLERS
  // ============================================
  const indexOfLast = pagination.currentPage * pagination.limit;
  const indexOfFirst = indexOfLast - pagination.limit;
  const currentItems = filteredData.slice(indexOfFirst, indexOfLast);

  const handleItemsPerPageChange = (limit) => {
    setPagination({
      currentPage: 1,
      limit: Number(limit),
      totalCount: filteredData.length,
      totalPages: Math.ceil(filteredData.length / limit),
    });
    localStorage.setItem("bankReports_itemsPerPage", String(limit));
  };

  const handlePrevPage = () => {
    if (pagination.currentPage > 1) {
      setPagination((prev) => ({ ...prev, currentPage: prev.currentPage - 1 }));
    }
  };

  const handleNextPage = () => {
    if (pagination.currentPage < pagination.totalPages) {
      setPagination((prev) => ({ ...prev, currentPage: prev.currentPage + 1 }));
    }
  };

  const handlePageClick = (page) => {
    setPagination((prev) => ({ ...prev, currentPage: page }));
  };

  const getPageNumbers = () => {
    const pageNumbers = [];
    for (let i = 1; i <= pagination.totalPages; i++) {
      if (
        i === 1 ||
        i === pagination.totalPages ||
        (i >= pagination.currentPage - 2 && i <= pagination.currentPage + 2)
      ) {
        pageNumbers.push(i);
      } else if (
        i === pagination.currentPage - 3 ||
        i === pagination.currentPage + 3
      ) {
        pageNumbers.push("...");
      }
    }
    return pageNumbers;
  };

  // ============================================
  // ✅ STATS
  // ============================================
  const verifiedCount = allData.filter((r) => r.verified).length;
  const pendingCount = allData.length - verifiedCount;

  const hasActiveFilters =
    searchTerm || filterDepartment || filterRole || verifiedFilter || activeFilterType !== "all";

  // ============================================
  // ✅ RENDER
  // ============================================
  return (
    <div className="emp-dash">
      <main className="p-1 sm:p-2 lg:p-6">

        {/* ===== Desktop Header ===== */}
        <div className="hidden lg:flex items-center justify-between gap-3 flex-wrap mb-4">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="emp-dash__greeting text-lg sm:text-xl font-bold whitespace-nowrap leading-none">
              Bank <span>Reports</span>
            </h1>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Search */}
            <div className="relative min-w-[130px]">
              <FiSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-[10px]" />
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPagination((prev) => ({ ...prev, currentPage: 1 }));
                }}
                className="w-[150px] pl-7 pr-2 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
              />
            </div>

            {/* Department Filter */}
            <div className="relative" ref={departmentFilterRef}>
              <button
                onClick={() => {
                  setShowDepartmentFilter(!showDepartmentFilter);
                  setShowRoleFilter(false);
                }}
                className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-all bg-white whitespace-nowrap ${
                  filterDepartment
                    ? "border-blue-500 text-blue-700 ring-2 ring-blue-500/10 bg-blue-50"
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
              >
                <FaBuilding className="text-gray-400 text-[10px]" />
                <span className="truncate max-w-[80px]">
                  {filterDepartment || "Dept"}
                </span>
                <span className="text-gray-400 text-[10px]">▾</span>
              </button>
              {showDepartmentFilter && (
                <div
                  className="fixed bg-white border border-gray-200 rounded-lg shadow-2xl min-w-[180px] max-h-60 overflow-y-auto"
                  style={{
                    zIndex: 99999,
                    top: departmentFilterRef.current
                      ? departmentFilterRef.current.getBoundingClientRect().bottom + 4
                      : "auto",
                    left: departmentFilterRef.current
                      ? departmentFilterRef.current.getBoundingClientRect().left
                      : "auto",
                  }}
                >
                  <div
                    onClick={() => {
                      setFilterDepartment("");
                      setShowDepartmentFilter(false);
                      setPagination((prev) => ({ ...prev, currentPage: 1 }));
                    }}
                    className="px-3 py-2 text-xs font-medium text-gray-500 border-b border-gray-100 cursor-pointer hover:bg-blue-50"
                  >
                    All Departments
                  </div>
                  {uniqueDepartments.map((dept) => (
                    <div
                      key={dept}
                      onClick={() => {
                        setFilterDepartment(dept);
                        setShowDepartmentFilter(false);
                        setPagination((prev) => ({ ...prev, currentPage: 1 }));
                      }}
                      className={`px-3 py-2 text-xs cursor-pointer hover:bg-blue-50 ${
                        filterDepartment === dept
                          ? "bg-blue-50 text-blue-700 font-semibold"
                          : "text-gray-700"
                      }`}
                    >
                      {dept}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Role Filter */}
            <div className="relative" ref={roleFilterRef}>
              <button
                onClick={() => {
                  setShowRoleFilter(!showRoleFilter);
                  setShowDepartmentFilter(false);
                }}
                className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-all bg-white whitespace-nowrap ${
                  filterRole
                    ? "border-blue-500 text-blue-700 ring-2 ring-blue-500/10 bg-blue-50"
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
              >
                <FaUserTag className="text-gray-400 text-[10px]" />
                <span className="truncate max-w-[80px]">
                  {filterRole || "Role"}
                </span>
                <span className="text-gray-400 text-[10px]">▾</span>
              </button>
              {showRoleFilter && (
                <div
                  className="fixed bg-white border border-gray-200 rounded-lg shadow-2xl min-w-[180px] max-h-60 overflow-y-auto"
                  style={{
                    zIndex: 99999,
                    top: roleFilterRef.current
                      ? roleFilterRef.current.getBoundingClientRect().bottom + 4
                      : "auto",
                    left: roleFilterRef.current
                      ? roleFilterRef.current.getBoundingClientRect().left
                      : "auto",
                  }}
                >
                  <div
                    onClick={() => {
                      setFilterRole("");
                      setShowRoleFilter(false);
                      setPagination((prev) => ({ ...prev, currentPage: 1 }));
                    }}
                    className="px-3 py-2 text-xs font-medium text-gray-500 border-b border-gray-100 cursor-pointer hover:bg-blue-50"
                  >
                    All Roles
                  </div>
                  {uniqueRoles.map((role) => (
                    <div
                      key={role}
                      onClick={() => {
                        setFilterRole(role);
                        setShowRoleFilter(false);
                        setPagination((prev) => ({ ...prev, currentPage: 1 }));
                      }}
                      className={`px-3 py-2 text-xs cursor-pointer hover:bg-blue-50 ${
                        filterRole === role
                          ? "bg-blue-50 text-blue-700 font-semibold"
                          : "text-gray-700"
                      }`}
                    >
                      {role}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Verified Toggle */}
            <div className="flex items-center bg-gray-100 p-0.5 rounded-lg h-8">
              <button
                onClick={() => {
                  setVerifiedFilter("");
                  setActiveFilterType("all");
                  setPagination((prev) => ({ ...prev, currentPage: 1 }));
                }}
                className={`px-2.5 py-1 text-[10px] font-semibold rounded-md transition-all whitespace-nowrap ${
                  !verifiedFilter && activeFilterType !== "verified" && activeFilterType !== "pending"
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                All ({allData.length})
              </button>
              <button
                onClick={() => {
                  setVerifiedFilter("verified");
                  setActiveFilterType("all");
                  setPagination((prev) => ({ ...prev, currentPage: 1 }));
                }}
                className={`px-2.5 py-1 text-[10px] font-semibold rounded-md transition-all whitespace-nowrap ${
                  verifiedFilter === "verified"
                    ? "bg-white text-green-600 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Verified ({verifiedCount})
              </button>
              <button
                onClick={() => {
                  setVerifiedFilter("pending");
                  setActiveFilterType("all");
                  setPagination((prev) => ({ ...prev, currentPage: 1 }));
                }}
                className={`px-2.5 py-1 text-[10px] font-semibold rounded-md transition-all whitespace-nowrap ${
                  verifiedFilter === "pending"
                    ? "bg-white text-yellow-600 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Pending ({pendingCount})
              </button>
            </div>

            {/* Export */}
            <button
              onClick={exportToCSV}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 transition-all shadow-sm whitespace-nowrap"
            >
              <FiDownload className="w-3 h-3" />
              Export
            </button>

            {/* Clear */}
            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all shadow-sm whitespace-nowrap"
              >
                <FiTrash2 className="w-3 h-3" />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* ===== Mobile Header ===== */}
        <div className="lg:hidden flex items-center justify-between gap-2 flex-wrap mb-3">
          <h1 className="text-base font-bold whitespace-nowrap">
            Bank <span className="text-indigo-600">Reports</span>
          </h1>
        </div>

        {/* ===== Mobile Filters Toggle ===== */}
        <div className="lg:hidden mb-3">
          <div className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-gray-200">
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="flex items-center gap-2 text-sm font-semibold text-gray-700"
            >
              <FiFilter className="text-blue-600 text-base" />
              <span>Filters &amp; Actions</span>
              {showMobileFilters ? (
                <FaChevronUp className="text-gray-400" />
              ) : (
                <FaChevronDown className="text-gray-400" />
              )}
            </button>
            <span className="text-xs text-gray-500">
              <strong>{filteredData.length}</strong> records
            </span>
          </div>

          {showMobileFilters && (
            <div className="mt-2 p-4 bg-white rounded-xl border border-gray-200 space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Search
                </label>
                <div className="relative">
                  <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                  <input
                    type="text"
                    placeholder="Search name, email, bank, IFSC..."
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setPagination((prev) => ({ ...prev, currentPage: 1 }));
                    }}
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                  />
                </div>
              </div>

              <div className="relative" ref={departmentFilterRef}>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Department
                </label>
                <button
                  onClick={() => {
                    setShowDepartmentFilter(!showDepartmentFilter);
                    setShowRoleFilter(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg border transition-all bg-white ${
                    filterDepartment
                      ? "border-blue-500 text-blue-700 ring-2 ring-blue-500/10 bg-blue-50"
                      : "border-gray-300 text-gray-700"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <FaBuilding className="text-gray-400" />
                    {filterDepartment || "All Departments"}
                  </span>
                  <span className="text-gray-400">▾</span>
                </button>
                {showDepartmentFilter && (
                  <div className="absolute left-0 right-0 z-50 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                    <div
                      onClick={() => {
                        setFilterDepartment("");
                        setShowDepartmentFilter(false);
                        setPagination((prev) => ({ ...prev, currentPage: 1 }));
                      }}
                      className="px-3 py-2.5 text-sm font-medium text-gray-500 border-b border-gray-100 cursor-pointer hover:bg-blue-50"
                    >
                      All Departments
                    </div>
                    {uniqueDepartments.map((dept) => (
                      <div
                        key={dept}
                        onClick={() => {
                          setFilterDepartment(dept);
                          setShowDepartmentFilter(false);
                          setPagination((prev) => ({ ...prev, currentPage: 1 }));
                        }}
                        className={`px-3 py-2.5 text-sm cursor-pointer hover:bg-blue-50 ${
                          filterDepartment === dept
                            ? "bg-blue-50 text-blue-700 font-semibold"
                            : "text-gray-700"
                        }`}
                      >
                        {dept}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="relative" ref={roleFilterRef}>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Role
                </label>
                <button
                  onClick={() => {
                    setShowRoleFilter(!showRoleFilter);
                    setShowDepartmentFilter(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg border transition-all bg-white ${
                    filterRole
                      ? "border-blue-500 text-blue-700 ring-2 ring-blue-500/10 bg-blue-50"
                      : "border-gray-300 text-gray-700"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <FaUserTag className="text-gray-400" />
                    {filterRole || "All Roles"}
                  </span>
                  <span className="text-gray-400">▾</span>
                </button>
                {showRoleFilter && (
                  <div className="absolute left-0 right-0 z-50 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                    <div
                      onClick={() => {
                        setFilterRole("");
                        setShowRoleFilter(false);
                        setPagination((prev) => ({ ...prev, currentPage: 1 }));
                      }}
                      className="px-3 py-2.5 text-sm font-medium text-gray-500 border-b border-gray-100 cursor-pointer hover:bg-blue-50"
                    >
                      All Roles
                    </div>
                    {uniqueRoles.map((role) => (
                      <div
                        key={role}
                        onClick={() => {
                          setFilterRole(role);
                          setShowRoleFilter(false);
                          setPagination((prev) => ({ ...prev, currentPage: 1 }));
                        }}
                        className={`px-3 py-2.5 text-sm cursor-pointer hover:bg-blue-50 ${
                          filterRole === role
                            ? "bg-blue-50 text-blue-700 font-semibold"
                            : "text-gray-700"
                        }`}
                      >
                        {role}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Verification Status
                </label>
                <div className="flex bg-gray-100 p-1 rounded-lg">
                  <button
                    onClick={() => {
                      setVerifiedFilter("");
                      setActiveFilterType("all");
                      setPagination((prev) => ({ ...prev, currentPage: 1 }));
                    }}
                    className={`flex-1 py-2 text-xs font-semibold rounded-md transition-all ${
                      !verifiedFilter
                        ? "bg-white text-blue-600 shadow-sm"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    All ({allData.length})
                  </button>
                  <button
                    onClick={() => {
                      setVerifiedFilter("verified");
                      setPagination((prev) => ({ ...prev, currentPage: 1 }));
                    }}
                    className={`flex-1 py-2 text-xs font-semibold rounded-md transition-all ${
                      verifiedFilter === "verified"
                        ? "bg-white text-green-600 shadow-sm"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    Verified ({verifiedCount})
                  </button>
                  <button
                    onClick={() => {
                      setVerifiedFilter("pending");
                      setPagination((prev) => ({ ...prev, currentPage: 1 }));
                    }}
                    className={`flex-1 py-2 text-xs font-semibold rounded-md transition-all ${
                      verifiedFilter === "pending"
                        ? "bg-white text-yellow-600 shadow-sm"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    Pending ({pendingCount})
                  </button>
                </div>
              </div>

              {activeFilterType !== "all" && (
                <div className="p-2 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-xs font-medium text-blue-700">
                    Showing: <strong>{getFilterLabel()}</strong>
                  </p>
                </div>
              )}

              <div className="pt-3 border-t border-gray-200 space-y-2">
                <button
                  onClick={exportToCSV}
                  className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 transition-all shadow-sm"
                >
                  <FiDownload className="w-4 h-4" /> Export CSV
                </button>
                {hasActiveFilters && (
                  <button
                    onClick={resetFilters}
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all"
                  >
                    <FiTrash2 className="w-4 h-4" /> Clear All Filters
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ===== KPI Cards ===== */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 md:gap-4 mb-6">
          <div
            className={`emp-dash__stat cursor-pointer transition-all hover:shadow-md ${
              activeFilterType === "all" && !verifiedFilter
                ? "ring-2 ring-blue-500 ring-offset-2"
                : ""
            }`}
            onClick={() => handleCardClick("all")}
          >
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label text-[10px] sm:text-xs">
                Total Records
              </span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--rate">
                <FiCreditCard className="text-sm sm:text-base" />
              </div>
            </div>
            <div className="emp-dash__stat-value text-xl sm:text-2xl">
              {allData.length}
            </div>
            <div className="emp-dash__stat-meta text-[10px] sm:text-xs">
              bank details uploaded
            </div>
          </div>

          <div
            className={`emp-dash__stat cursor-pointer transition-all hover:shadow-md ${
              verifiedFilter === "verified"
                ? "ring-2 ring-green-500 ring-offset-2"
                : ""
            }`}
            onClick={() => {
              setVerifiedFilter("verified");
              setActiveFilterType("all");
              setPagination((prev) => ({ ...prev, currentPage: 1 }));
            }}
          >
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label text-[10px] sm:text-xs">
                Verified
              </span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--present">
                <FiUserCheck className="text-sm sm:text-base" />
              </div>
            </div>
            <div className="emp-dash__stat-value text-xl sm:text-2xl text-green-600">
              {verifiedCount}
            </div>
            <div className="emp-dash__stat-meta text-[10px] sm:text-xs">
              successfully verified
            </div>
          </div>

          <div
            className={`emp-dash__stat cursor-pointer transition-all hover:shadow-md ${
              verifiedFilter === "pending"
                ? "ring-2 ring-yellow-500 ring-offset-2"
                : ""
            }`}
            onClick={() => {
              setVerifiedFilter("pending");
              setActiveFilterType("all");
              setPagination((prev) => ({ ...prev, currentPage: 1 }));
            }}
          >
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label text-[10px] sm:text-xs">
                Pending
              </span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--absent">
                <FiUserMinus className="text-sm sm:text-base" />
              </div>
            </div>
            <div className="emp-dash__stat-value text-xl sm:text-2xl text-yellow-600">
              {pendingCount}
            </div>
            <div className="emp-dash__stat-meta text-[10px] sm:text-xs">
              awaiting verification
            </div>
          </div>

          <div
            className={`emp-dash__stat cursor-pointer transition-all hover:shadow-md ${
              activeFilterType === "departments"
                ? "ring-2 ring-purple-500 ring-offset-2"
                : ""
            }`}
            onClick={() => handleCardClick("departments")}
          >
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label text-[10px] sm:text-xs">
                Departments
              </span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--rate">
                <FiBriefcase className="text-sm sm:text-base" />
              </div>
            </div>
            <div className="emp-dash__stat-value text-xl sm:text-2xl">
              {uniqueDepartments.length}
            </div>
            <div className="emp-dash__stat-meta text-[10px] sm:text-xs">
              unique dept. units
            </div>
          </div>

          <div
            className={`emp-dash__stat cursor-pointer transition-all hover:shadow-md col-span-2 lg:col-span-1 ${
              activeFilterType === "roles"
                ? "ring-2 ring-indigo-500 ring-offset-2"
                : ""
            }`}
            onClick={() => handleCardClick("roles")}
          >
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label text-[10px] sm:text-xs">
                Roles
              </span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--present">
                <FiUsers className="text-sm sm:text-base" />
              </div>
            </div>
            <div className="emp-dash__stat-value text-xl sm:text-2xl">
              {uniqueRoles.length}
            </div>
            <div className="emp-dash__stat-meta text-[10px] sm:text-xs">
              unique designations
            </div>
          </div>
        </div>

        {/* ===== Filter Info Badge ===== */}
        {activeFilterType !== "all" && (
          <div className="mb-3 px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between">
            <span className="text-xs font-medium text-blue-700">
              🔍 Showing: <strong>{getFilterLabel()}</strong> ({filteredData.length} records)
            </span>
            <button
              onClick={() => {
                setActiveFilterType("all");
                setVerifiedFilter("");
                setSearchTerm("");
                setFilterDepartment("");
                setFilterRole("");
              }}
              className="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1"
            >
              <FiX className="w-3 h-3" /> Clear Filter
            </button>
          </div>
        )}

        {/* ===== Table ===== */}
        <div className="emp-dash__card">
          <div className="overflow-x-auto">
            <table className="emp-dash__table">
              <thead>
                <tr>
                  <th style={{ textAlign: "center", width: "40px" }}>#</th>
                  <th>Name</th>
                  <th className="hidden sm:table-cell">Employee ID</th>
                  <th className="hidden md:table-cell">Dept</th>
                  <th className="hidden lg:table-cell">Role</th>
                  <th>Bank Name</th>
                  <th className="hidden md:table-cell">Account Number</th>
                  <th className="hidden lg:table-cell">IFSC Code</th>
                  <th className="hidden sm:table-cell" style={{ textAlign: "center" }}>
                    Uploaded
                  </th>
                  <th style={{ textAlign: "center" }}>Status</th>
                  <th style={{ textAlign: "center" }}>Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="11" className="py-12 text-center">
                      <div className="flex items-center justify-center">
                        <div className="w-8 h-8 border-b-2 border-blue-600 rounded-full animate-spin" />
                        <span className="ml-2 text-gray-500 text-sm">
                          Loading bank records...
                        </span>
                      </div>
                    </td>
                  </tr>
                ) : currentItems.length === 0 ? (
                  <tr>
                    <td colSpan="11" className="py-12 text-center text-gray-500 font-medium">
                      {hasActiveFilters
                        ? "No records match your filters."
                        : "No bank details found."}
                    </td>
                  </tr>
                ) : (
                  currentItems.map((row, idx) => (
                    <tr key={row._id} className="hover:bg-gray-50/60 transition-all">
                      <td style={{ textAlign: "center" }} className="text-[11px] font-semibold text-gray-500">
                        {indexOfFirst + idx + 1}
                      </td>
                      <td className="whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="text-xs font-semibold text-gray-900">
                            {row.name}
                          </span>
                          <span className="text-[10px] text-gray-500">
                            {row.email}
                          </span>
                        </div>
                      </td>
                      <td className="hidden sm:table-cell text-[11px] font-semibold text-gray-900 whitespace-nowrap">
                        {row.employeeId || "—"}
                      </td>
                      <td className="hidden md:table-cell text-[11px] text-gray-600 truncate max-w-[120px]">
                        {row.department || "N/A"}
                      </td>
                      <td className="hidden lg:table-cell text-[11px] text-gray-600 truncate max-w-[120px]">
                        {row.role || "N/A"}
                      </td>
                      <td className="text-[11px] font-semibold text-gray-900 whitespace-nowrap">
                        {row.bankName}
                      </td>
                      <td className="hidden md:table-cell text-[11px] font-mono font-medium text-gray-900 whitespace-nowrap">
                        {row.accountNumber}
                      </td>
                      <td className="hidden lg:table-cell text-[11px] font-mono font-medium text-gray-900 whitespace-nowrap">
                        {row.ifscCode}
                      </td>
                      <td
                        style={{ textAlign: "center" }}
                        className="hidden sm:table-cell text-[11px] text-gray-500 font-medium whitespace-nowrap"
                      >
                        {row.uploadedAt
                          ? new Date(row.uploadedAt).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })
                          : "—"}
                      </td>
                      <td style={{ textAlign: "center" }}>
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-semibold ${
                            row.verified
                              ? "bg-green-50 text-green-700 border border-green-200"
                              : "bg-yellow-50 text-yellow-700 border border-yellow-200"
                          }`}
                        >
                          {row.verified ? "VERIFIED" : "PENDING"}
                        </span>
                      </td>
                      <td style={{ textAlign: "center" }}>
                        <div className="flex items-center justify-center gap-1 flex-wrap">
                          <button
                            className="inline-flex items-center justify-center p-1.5 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-md transition-all shadow-sm"
                            onClick={() => setSelectedRecord(row)}
                            title="View Detail"
                          >
                            <FiEye className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* ===== Pagination ===== */}
          {!loading && filteredData.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 border-t border-gray-200/50 bg-gray-50/30">
              <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                <span>Show</span>
                <select
                  value={pagination.limit}
                  onChange={(e) => handleItemsPerPageChange(Number(e.target.value))}
                  className="p-1 border border-gray-300 rounded-md bg-white text-gray-700 focus:outline-none"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
                <span className="hidden sm:inline">entries per page</span>
                <span className="hidden sm:inline text-gray-300">|</span>
                <span className="text-[10px] sm:text-xs">
                  Showing <strong>{indexOfFirst + 1}</strong> to{" "}
                  <strong>{Math.min(indexOfLast, filteredData.length)}</strong> of{" "}
                  <strong>{filteredData.length}</strong>
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={handlePrevPage}
                  disabled={pagination.currentPage === 1}
                  className={`px-2 py-1 text-xs font-semibold border rounded-lg transition-all ${
                    pagination.currentPage === 1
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
                    className={`px-2.5 py-1 text-xs font-semibold border rounded-lg transition-all min-w-[28px] sm:min-w-[32px] ${
                      page === "..."
                        ? "text-gray-400 bg-transparent border-transparent cursor-default"
                        : pagination.currentPage === page
                        ? "text-white bg-blue-600 border-blue-600 shadow-sm"
                        : "text-gray-700 bg-white hover:bg-gray-50 border-gray-300"
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  onClick={handleNextPage}
                  disabled={pagination.currentPage === pagination.totalPages}
                  className={`px-2 py-1 text-xs font-semibold border rounded-lg transition-all ${
                    pagination.currentPage === pagination.totalPages
                      ? "text-gray-400 bg-gray-100 border-gray-200 cursor-not-allowed"
                      : "text-gray-700 bg-white hover:bg-gray-50 border-gray-300 shadow-sm"
                  }`}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ===== VIEW DETAILS MODAL ===== */}
        {selectedRecord && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-gray-900/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="relative w-full max-w-2xl bg-white shadow-2xl rounded-2xl flex flex-col max-h-[90vh] overflow-hidden border border-gray-100 animate-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gray-50/50">
                <div>
                  <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                    <FiCreditCard className="text-blue-600" /> Bank Details
                  </h3>
                  <p className="text-xs text-gray-500">
                    Record for:{" "}
                    <strong className="text-gray-700">{selectedRecord.name}</strong>
                  </p>
                </div>
                <button
                  onClick={() => setSelectedRecord(null)}
                  className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {!selectedRecord.verified && (
                  <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-xs text-yellow-700 flex items-center gap-2">
                    <span>⚠️</span> This bank record is pending verification.
                  </div>
                )}

                {/* Candidate Details */}
                <div>
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">
                    Candidate Details
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="bg-gray-50/60 p-3 rounded-lg border border-gray-100">
                      <span className="text-gray-400 block mb-1">Full Name</span>
                      <span className="font-semibold text-gray-800 text-sm">
                        {selectedRecord.name || "N/A"}
                      </span>
                    </div>
                    <div className="bg-gray-50/60 p-3 rounded-lg border border-gray-100">
                      <span className="text-gray-400 block mb-1">Email Address</span>
                      <span className="font-semibold text-gray-800 text-sm break-all">
                        {selectedRecord.email || "N/A"}
                      </span>
                    </div>
                    <div className="bg-gray-50/60 p-3 rounded-lg border border-gray-100">
                      <span className="text-gray-400 block mb-1">Phone Number</span>
                      <span className="font-semibold text-gray-800 text-sm">
                        {selectedRecord.phone || "N/A"}
                      </span>
                    </div>
                    <div className="bg-gray-50/60 p-3 rounded-lg border border-gray-100">
                      <span className="text-gray-400 block mb-1">Employee ID</span>
                      <span className="font-semibold text-gray-800 text-sm">
                        {selectedRecord.employeeId || "N/A"}
                      </span>
                    </div>
                    <div className="bg-gray-50/60 p-3 rounded-lg border border-gray-100">
                      <span className="text-gray-400 block mb-1">Department</span>
                      <span className="font-semibold text-gray-800 text-sm">
                        {selectedRecord.department || "N/A"}
                      </span>
                    </div>
                    <div className="bg-gray-50/60 p-3 rounded-lg border border-gray-100">
                      <span className="text-gray-400 block mb-1">Role</span>
                      <span className="font-semibold text-gray-800 text-sm">
                        {selectedRecord.role || "N/A"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bank Details */}
                <div>
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">
                    Bank Information
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="bg-gray-50/60 p-3 rounded-lg border border-gray-100">
                      <span className="text-gray-400 block mb-1">Bank Name</span>
                      <span className="font-semibold text-gray-800 text-sm">
                        {selectedRecord.bankName || "N/A"}
                      </span>
                    </div>
                    <div className="bg-gray-50/60 p-3 rounded-lg border border-gray-100">
                      <span className="text-gray-400 block mb-1">Account Holder Name</span>
                      <span className="font-semibold text-gray-800 text-sm">
                        {selectedRecord.accountHolderName || "N/A"}
                      </span>
                    </div>
                    <div className="bg-gray-50/60 p-3 rounded-lg border border-gray-100">
                      <span className="text-gray-400 block mb-1">Account Number</span>
                      <span className="font-semibold text-gray-800 text-sm font-mono break-all">
                        {selectedRecord.accountNumber || "N/A"}
                      </span>
                    </div>
                    <div className="bg-gray-50/60 p-3 rounded-lg border border-gray-100">
                      <span className="text-gray-400 block mb-1">IFSC Code</span>
                      <span className="font-semibold text-gray-800 text-sm font-mono">
                        {selectedRecord.ifscCode || "N/A"}
                      </span>
                    </div>
                    <div className="bg-gray-50/60 p-3 rounded-lg border border-gray-100">
                      <span className="text-gray-400 block mb-1">Branch Name</span>
                      <span className="font-semibold text-gray-800 text-sm">
                        {selectedRecord.branchName || "N/A"}
                      </span>
                    </div>
                    <div className="bg-gray-50/60 p-3 rounded-lg border border-gray-100">
                      <span className="text-gray-400 block mb-1">Uploaded At</span>
                      <span className="font-semibold text-gray-800 text-sm">
                        {selectedRecord.uploadedAt
                          ? new Date(selectedRecord.uploadedAt).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })
                          : "N/A"}
                      </span>
                    </div>
                    <div className="bg-gray-50/60 p-3 rounded-lg border border-gray-100 col-span-1 sm:col-span-2">
                      <span className="text-gray-400 block mb-1">Verification Status</span>
                      <span
                        className={`font-semibold text-sm ${
                          selectedRecord.verified ? "text-green-600" : "text-yellow-600"
                        }`}
                      >
                        {selectedRecord.verified ? "✅ VERIFIED" : "⏳ PENDING"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Passbook Document */}
                {selectedRecord.passbookUrl && (
                  <div>
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">
                      Bank Document
                    </h4>
                    <div className="bg-purple-50/60 p-3 rounded-lg border border-purple-100">
                      <div className="flex items-start justify-between gap-3 flex-wrap">
                        <div className="flex items-center gap-2">
                          {isPdfFile(
                            selectedRecord.passbookFileName,
                            selectedRecord.passbookFileType
                          ) ? (
                            <FaFilePdf className="text-red-500 text-xl" />
                          ) : (
                            <FaFileImage className="text-blue-500 text-xl" />
                          )}
                          <span className="text-xs font-semibold text-gray-700 truncate max-w-[200px]">
                            {selectedRecord.passbookFileName || "passbook"}
                          </span>
                        </div>
                        <div className="flex gap-1.5">
                          <a
                            href={getFullFileUrl(selectedRecord.passbookUrl)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[10px] font-semibold text-white bg-purple-600 rounded-md hover:bg-purple-700 transition-all"
                          >
                            <FiEye className="w-3 h-3" /> View
                          </a>
                          <a
                            href={getFullFileUrl(selectedRecord.passbookUrl)}
                            download={selectedRecord.passbookFileName || "passbook"}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[10px] font-semibold text-white bg-green-600 rounded-md hover:bg-green-700 transition-all"
                          >
                            <FaDownload className="w-3 h-3" /> Download
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 p-4 border-t border-gray-100 bg-gray-50/50">
                <button
                  onClick={() => setSelectedRecord(null)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl text-xs transition-all"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default BankReports;