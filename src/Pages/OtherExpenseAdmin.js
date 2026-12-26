import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import * as XLSX from "xlsx";
import { 
  FaEdit, FaTrash, FaSearch, FaTimes, FaEye, FaSync,
  FaMoneyBillWave, FaCheckCircle, FaClock, FaFileInvoice, FaDownload, FaPlus, FaTags
} from "react-icons/fa";
import { FiFilter, FiTrash2, FiInbox } from "react-icons/fi";
import { API_BASE_URL } from "../config";
import "./EmployeeDashboard.css";

const PAYMENT_STATUSES = ["Pending", "Submitted", "Verified", "Settled"];
const PAYMENT_MODES = ["Cash", "Online"];

// Months array for dropdown
const MONTHS = [
  { value: "01", label: "Jan" }, { value: "02", label: "Feb" }, { value: "03", label: "Mar" },
  { value: "04", label: "Apr" }, { value: "05", label: "May" }, { value: "06", label: "Jun" },
  { value: "07", label: "Jul" }, { value: "08", label: "Aug" }, { value: "09", label: "Sep" },
  { value: "10", label: "Oct" }, { value: "11", label: "Nov" }, { value: "12", label: "Dec" }
];

const formatCurrency = (value) => `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const formatDate = (val) => val ? new Date(val).toLocaleDateString("en-GB") : "—";
const formatDateTime = (val) => {
  if (!val) return "—";
  const d = new Date(val);
  return `${formatDate(d)}, ${d.toLocaleTimeString("en-US", { hour: '2-digit', minute: '2-digit' })}`;
};

const StatusBadge = ({ status }) => {
  const styles = {
    Pending: { bg: "#fef3c7", text: "#b45309", border: "#fde68a" },
    Submitted: { bg: "#dbeafe", text: "#1e40af", border: "#bfdbfe" },
    Verified: { bg: "#f3e8ff", text: "#6b21a8", border: "#e9d5ff" },
    Settled: { bg: "#dcfce7", text: "#166534", border: "#bbf7d0" },
  };
  const style = styles[status] || styles['Pending'];
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", padding: "0.25rem 0.6rem",
      borderRadius: 999, fontSize: "0.7rem", fontWeight: 700,
      backgroundColor: style.bg, color: style.text, border: `1px solid ${style.border}`
    }}>
      {status}
    </span>
  );
};

const OtherExpenseAdmin = () => {
  const [clientId, setClientId] = useState("");   // ✅ ADD
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters State
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  
  // Date Filters (Default Today)
  const [quickFilter, setQuickFilter] = useState("today"); 
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  
  // New Month/Year Filters
  const [selectedMonth, setSelectedMonth] = useState(""); 
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());

  const [showMobileFilters, setShowMobileFilters] = useState(false);
  
  // Pagination State
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const limit = 10;

  // Modals
  const [statusModalData, setStatusModalData] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);

  // ====== CATEGORY MANAGEMENT STATES ======
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [editCategoryName, setEditCategoryName] = useState("");
  const [isCatLoading, setIsCatLoading] = useState(false);

// ✅ Step 1: clientId resolve karo
useEffect(() => {
  let cid = localStorage.getItem("clientId") || localStorage.getItem("client_id") || "";

  if (!cid) {
    try {
      const userStr = localStorage.getItem("user");
      if (userStr) {
        const user = JSON.parse(userStr);
        cid = user.clientId || user.client_id || user.client?._id || user.client?.id || "";
      }
    } catch (e) { console.warn("user parse failed", e); }
  }

  if (!cid) {
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("authToken");
      if (token) {
        const payload = JSON.parse(atob(token.split('.')[1]));
        cid = payload.clientId || payload.client_id || "";
      }
    } catch (e) { console.warn("token parse failed", e); }
  }

  console.log("✅ OtherExpenseAdmin clientId:", cid);
  if (cid) setClientId(cid);
}, []);

// ✅ Step 2: clientId ready hone pe fetch karo
useEffect(() => {
  if (clientId) {
    fetchExpenses(page);
    fetchCategories();
  }
}, [page, clientId]);

const fetchCategories = async () => {
  if (!clientId) return;   // ✅ clientId ready hone tak wait
  try {
    const res = await axios.get(`${API_BASE_URL}/expense/allexpensecategories`, {
      params: { clientId: clientId }
    });
    if (res.data.success) setCategories(res.data.data);
  } catch (err) { console.error(err); }
};

const fetchExpenses = async (pageNumber) => {
  if (!clientId) return;   // ✅ clientId ready hone tak wait
  setLoading(true);
  try {
    const res = await axios.get(`${API_BASE_URL}/expense/allotherexpenses`, {
      params: {
        page: pageNumber,
        limit: limit,
        clientId: clientId
      }
    });
    if (res.data.success) {
      const others = res.data.data.filter(e => e.category !== "Travel");
      setExpenses(others);
      setTotalPages(res.data.pagination?.totalPages || 1);
      setTotalRecords(res.data.pagination?.totalRecords || others.length);
    }
  } catch (err) { console.error(err); } finally { setLoading(false); }
};

  // ====== CATEGORY CRUD LOGIC ======
  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return;
    setIsCatLoading(true);
    try {
      const colors = ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ef4444", "#ec4899", "#64748b", "#14b8a6", "#f97316"];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];
      
const res = await axios.post(`${API_BASE_URL}/expense/addexpensecategory`, { 
  name: newCategoryName.trim(),
  color: randomColor,
  clientId: clientId   // ✅ body me bhejo
});
      
      if (res.data.success) {
        setCategories(prev => [res.data.data, ...prev]);
        setNewCategoryName("");
      }
    } catch (error) {
      alert(error.response?.data?.message || "Failed to add category");
    } finally {
      setIsCatLoading(false);
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm("Are you sure you want to delete this category?")) return;
    setIsCatLoading(true);
    try {
      const res = await axios.delete(`${API_BASE_URL}/expense/deleteexpensecategory/${id}`);
      if (res.data.success) {
        setCategories(prev => prev.filter(c => c._id !== id));
      }
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete category");
    } finally {
      setIsCatLoading(false);
    }
  };

  const handleSaveEditCategory = async (id) => {
    if (!editCategoryName.trim()) return;
    setIsCatLoading(true);
    try {
      const res = await axios.put(`${API_BASE_URL}/expense/updateexpensecategory/${id}`, { name: editCategoryName.trim() });
      if (res.data.success) {
        setCategories(prev => prev.map(c => c._id === id ? res.data.data : c));
        setEditingCategoryId(null);
        setEditCategoryName("");
      }
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update category");
    } finally {
      setIsCatLoading(false);
    }
  };
  // ==================================

  const handleUpdateStatus = async () => {
    if (!statusModalData || !newStatus) return;
    try {
      const res = await axios.put(`${API_BASE_URL}/expense/updateotherexpensestatus/${statusModalData._id}`, { paymentStatus: newStatus });
      if (res.data.success) {
        setExpenses(prev => prev.map(exp => exp._id === statusModalData._id ? { ...exp, paymentStatus: newStatus, updatedAt: res.data.data.updatedAt } : exp));
        if (selectedExpense && selectedExpense._id === statusModalData._id) {
          setSelectedExpense(prev => ({ ...prev, paymentStatus: newStatus, updatedAt: res.data.data.updatedAt }));
        }
        setStatusModalData(null);
      }
    } catch (err) { alert("Failed to update status"); }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this record permanently?")) {
      try {
        await axios.delete(`${API_BASE_URL}/expense/deleteotherexpense/${id}`);
        fetchExpenses(page);
        if (selectedExpense?._id === id) setSelectedExpense(null);
      } catch (err) { alert("Delete failed"); }
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const res = await axios.put(`${API_BASE_URL}/expense/updateotherexpense/${editData._id}`, editData);
      if (res.data.success) {
        setIsEditModalOpen(false);
        setEditData(null);
        fetchExpenses(page);
      }
    } catch (err) { alert("Failed to update expense"); } 
    finally { setIsUpdating(false); }
  };

  const clearFilters = () => {
    setSearch(""); setCategoryFilter(""); setStatusFilter(""); 
    setQuickFilter("today"); setFromDate(""); setToDate("");
    setSelectedMonth(""); setSelectedYear(new Date().getFullYear().toString());
  };

  // Filter Logic
  const filteredRecords = useMemo(() => {
    return expenses.filter(e => {
      const q = search.toLowerCase();
      const matchSearch = (e.expenseName || "").toLowerCase().includes(q) || (e.employeeDetails?.name || "").toLowerCase().includes(q);
      const matchCat = categoryFilter ? e.category === categoryFilter : true;
      const matchStatus = statusFilter ? e.paymentStatus === statusFilter : true;
      
      let matchDate = true;
      const expDate = new Date(e.date);
      const today = new Date();

      // Quick Filter Logic
      if (quickFilter === "today") {
        matchDate = expDate.toISOString().split('T')[0] === today.toISOString().split('T')[0];
      } else if (quickFilter === "month") {
        matchDate = expDate.getMonth() === today.getMonth() && expDate.getFullYear() === today.getFullYear();
      } else if (quickFilter === "year") {
        matchDate = expDate.getFullYear() === today.getFullYear();
      }

      // From - To Date Logic
      if (fromDate) {
        matchDate = matchDate && (expDate >= new Date(fromDate));
      }
      if (toDate) {
        const end = new Date(toDate);
        end.setDate(end.getDate() + 1);
        matchDate = matchDate && (expDate < end);
      }

      // Month & Year Dropdown Logic
      if (selectedMonth && selectedYear) {
        const expMonth = String(expDate.getMonth() + 1).padStart(2, "0");
        const expYear = String(expDate.getFullYear());
        matchDate = matchDate && (expMonth === selectedMonth && expYear === selectedYear);
      }

      return matchSearch && matchCat && matchStatus && matchDate;
    });
  }, [expenses, search, categoryFilter, statusFilter, quickFilter, fromDate, toDate, selectedMonth, selectedYear]);

  const stats = useMemo(() => {
    const total = filteredRecords.reduce((sum, e) => sum + Number(e.amount || 0), 0);
    const pending = filteredRecords.filter(e => e.paymentStatus === "Pending").length;
    const settled = filteredRecords.filter(e => e.paymentStatus === "Settled").length;
    return { total, pending, settled, count: filteredRecords.length };
  }, [filteredRecords]);

  const handleExportToExcel = () => {
    if (filteredRecords.length === 0) return alert("No data to export!");
    const data = filteredRecords.map(exp => ({
      Employee: exp.employeeDetails?.name || "Unknown",
      EmployeeID: exp.employeeId,
      Category: exp.category,
      ExpenseName: exp.expenseName,
      Amount: exp.amount,
      PaymentMode: exp.paymentMode,
      Date: formatDate(exp.date),
      CreatedAt: formatDateTime(exp.createdAt),
      UpdatedAt: formatDateTime(exp.updatedAt),
      Reason: exp.reason,
      Status: exp.paymentStatus
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Expenses");
    XLSX.writeFile(wb, `Other_Expenses_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // Generate Year Options (Current year and 4 years back)
  const yearOptions = [];
  const currentYear = new Date().getFullYear();
  for (let i = 0; i < 5; i++) {
    yearOptions.push((currentYear - i).toString());
  }

  return (
    <div className="emp-dash p-2 sm:p-4 lg:p-6">
      
      {/* Desktop Header with SINGLE ROW Layout */}
      <div className="hidden lg:flex items-center justify-between gap-4 mb-6 bg-white p-3 rounded-xl border border-gray-200 shadow-sm overflow-x-auto">
        
        {/* Left Side: Title & Buttons */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <h1 className="text-xl font-bold whitespace-nowrap">
            Other <span className="text-blue-600">Expenses</span>
          </h1>
          <button 
            onClick={() => setIsCategoryModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all shadow-sm whitespace-nowrap"
          >
            <FaTags className="text-blue-600" /> Categories
          </button>
          <button onClick={handleExportToExcel} className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 whitespace-nowrap">
            <FaDownload size={12}/> Export
          </button>
        </div>

        {/* Right Side: Filters */}
        <div className="flex items-center gap-2 flex-nowrap">
          <div className="relative">
            <FaSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-[10px]" />
            <input type="text" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} className="w-[140px] pl-7 pr-2 py-1.5 text-xs border rounded-lg bg-white" />
          </div>
          
          <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="h-8 px-1.5 text-xs border rounded-lg font-medium bg-white max-w-[110px]">
            <option value="">All Categories</option>
            {categories.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
          </select>
          
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="h-8 px-1.5 text-xs border rounded-lg font-medium bg-white max-w-[110px]">
            <option value="">All Statuses</option>
            {PAYMENT_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>

          {/* Quick Filters */}
          <div className="flex items-center gap-0.5 border border-gray-300 rounded-lg px-1 py-1 bg-white">
            {['today', 'month', 'year', 'all'].map(type => (
              <button key={type} onClick={() => { setQuickFilter(type); setFromDate(""); setToDate(""); setSelectedMonth(""); }} className={`px-1.5 py-1 text-[10px] font-bold rounded transition-colors whitespace-nowrap ${quickFilter === type ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            ))}
          </div>

          {/* Month & Year Dropdowns */}
          <div className="flex items-center gap-0.5 border border-gray-300 rounded-lg px-1 py-1 bg-white">
            <select 
              value={selectedMonth} 
              onChange={e => { setSelectedMonth(e.target.value); setQuickFilter("all"); setFromDate(""); setToDate(""); }} 
              className="h-6 text-[10px] border-none bg-transparent outline-none cursor-pointer font-medium"
            >
              <option value="">Month</option>
              {MONTHS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
            </select>
            <select 
              value={selectedYear} 
              onChange={e => { setSelectedYear(e.target.value); setQuickFilter("all"); setFromDate(""); setToDate(""); }} 
              className="h-6 text-[10px] border-none bg-transparent outline-none cursor-pointer font-medium"
            >
              {yearOptions.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>

          {/* From - To Date */}
          <div className="flex items-center gap-1 bg-white">
            <input type="date" value={fromDate} onChange={e => { setFromDate(e.target.value); setQuickFilter("all"); setSelectedMonth(""); }} className="h-8 px-1 text-[10px] border rounded-lg w-[110px]" title="From Date" />
            <input type="date" value={toDate} onChange={e => { setToDate(e.target.value); setQuickFilter("all"); setSelectedMonth(""); }} className="h-8 px-1 text-[10px] border rounded-lg w-[110px]" title="To Date" />
          </div>

          {(search || categoryFilter || statusFilter || fromDate || toDate || quickFilter !== "today" || selectedMonth) && (
            <button onClick={clearFilters} className="flex items-center gap-1 px-2 py-1.5 text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 whitespace-nowrap">
              <FiTrash2 size={12}/> Clear
            </button>
          )}
        </div>
      </div>

      {/* Mobile Header */}
      <div className="lg:hidden flex items-center justify-between mb-3">
        <h1 className="text-base font-bold">
          Other <span className="text-blue-600">Expenses</span>
        </h1>
        <div className="flex gap-2">
          <button onClick={() => setIsCategoryModalOpen(true)} className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-white border rounded-lg text-blue-600">
            <FaTags /> Categories
          </button>
          <button onClick={() => setShowMobileFilters(!showMobileFilters)} className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-white border rounded-lg">
            <FiFilter /> Filters
          </button>
        </div>
      </div>
      
      {/* Mobile Filters */}
      {showMobileFilters && (
        <div className="lg:hidden bg-white p-4 rounded-xl border mb-4 space-y-3">
           <input type="text" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-lg" />
           <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-lg bg-white"><option value="">All Categories</option>{categories.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}</select>
           <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-lg bg-white"><option value="">All Statuses</option>{PAYMENT_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}</select>
           
           <div>
             <label className="block text-xs font-semibold mb-1">Quick Filter</label>
             <div className="flex gap-2">
               {['today', 'month', 'year', 'all'].map(type => (
                 <button key={type} onClick={() => { setQuickFilter(type); setFromDate(""); setToDate(""); setSelectedMonth(""); }} className={`flex-1 px-2 py-1.5 text-xs font-bold rounded-lg border ${quickFilter === type ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-300'}`}>
                   {type.charAt(0).toUpperCase() + type.slice(1)}
                 </button>
               ))}
             </div>
           </div>

           <div>
              <label className="block text-xs font-semibold mb-1">Month & Year</label>
              <div className="flex items-center gap-2">
                <select value={selectedMonth} onChange={e => { setSelectedMonth(e.target.value); setQuickFilter("all"); setFromDate(""); setToDate(""); }} className="flex-1 px-3 py-2 text-sm border rounded-lg bg-white">
                  <option value="">Select Month</option>
                  {MONTHS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                </select>
                <select value={selectedYear} onChange={e => { setSelectedYear(e.target.value); setQuickFilter("all"); setFromDate(""); setToDate(""); }} className="w-[100px] px-3 py-2 text-sm border rounded-lg bg-white">
                  {yearOptions.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
           </div>

           <div>
              <label className="block text-xs font-semibold mb-1">Custom Date Range</label>
              <div className="flex items-center gap-2">
                <input type="date" value={fromDate} onChange={e => { setFromDate(e.target.value); setQuickFilter("all"); setSelectedMonth(""); }} className="flex-1 px-3 py-2 text-sm border rounded-lg" />
                <span className="text-gray-500 text-xs">to</span>
                <input type="date" value={toDate} onChange={e => { setToDate(e.target.value); setQuickFilter("all"); setSelectedMonth(""); }} className="flex-1 px-3 py-2 text-sm border rounded-lg" />
              </div>
           </div>

           <div className="flex gap-2 pt-2">
             <button onClick={clearFilters} className="flex-1 py-2 text-sm font-semibold bg-gray-100 rounded-lg">Clear</button>
             <button onClick={handleExportToExcel} className="flex-1 py-2 text-sm font-semibold bg-green-600 text-white rounded-lg">Export</button>
           </div>
        </div>
      )}

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
        <div className="emp-dash__stat">
          <div className="emp-dash__stat-top">
            <span className="emp-dash__stat-label">Total Records</span>
            <div className="emp-dash__stat-icon bg-blue-50"><FaFileInvoice className="text-blue-500" /></div>
          </div>
          <div className="emp-dash__stat-value">{stats.count}</div>
          <div className="emp-dash__stat-meta">filtered entries</div>
        </div>
        <div className="emp-dash__stat">
          <div className="emp-dash__stat-top">
            <span className="emp-dash__stat-label">Total Amount</span>
            <div className="emp-dash__stat-icon bg-amber-50"><FaMoneyBillWave className="text-amber-500" /></div>
          </div>
          <div className="emp-dash__stat-value">{formatCurrency(stats.total)}</div>
          <div className="emp-dash__stat-meta">claimed amount</div>
        </div>
        <div className="emp-dash__stat">
          <div className="emp-dash__stat-top">
            <span className="emp-dash__stat-label">Pending</span>
            <div className="emp-dash__stat-icon bg-red-50"><FaClock className="text-red-500" /></div>
          </div>
          <div className="emp-dash__stat-value">{stats.pending}</div>
          <div className="emp-dash__stat-meta">awaiting action</div>
        </div>
        <div className="emp-dash__stat">
          <div className="emp-dash__stat-top">
            <span className="emp-dash__stat-label">Settled</span>
            <div className="emp-dash__stat-icon bg-green-50"><FaCheckCircle className="text-green-500" /></div>
          </div>
          <div className="emp-dash__stat-value">{stats.settled}</div>
          <div className="emp-dash__stat-meta">amount paid</div>
        </div>
      </div>

      {/* Table Card */}
      <div className="emp-dash__card overflow-hidden">
        <div className="overflow-x-auto">
          <table style={{ width: '100%', minWidth: '1200px', borderCollapse: 'collapse', textAlign: 'left' }}>
            
            <thead style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <tr>
                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Employee</th>
                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Expense Name</th>
                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Category</th>
                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Amount</th>
                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Date</th>
                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Created At</th>
                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Updated At</th>
                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'center' }}>Status</th>
                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            
            <tbody style={{ backgroundColor: '#ffffff' }}>
              {loading ? (
                <tr><td colSpan="9" style={{ textAlign: 'center', padding: '40px' }}><div className="emp-dash__spinner mx-auto"></div></td></tr>
              ) : filteredRecords.length === 0 ? (
                <tr><td colSpan="9" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}><FiInbox size={40} style={{ margin: '0 auto 8px', color: '#cbd5e1' }}/><p>No expenses found matching filters.</p></td></tr>
              ) : (
                filteredRecords.map((exp, idx) => (
                  <tr key={exp._id} style={{ borderBottom: idx !== filteredRecords.length - 1 ? '1px solid #f1f5f9' : 'none' }} className="hover:bg-gray-50/60 transition group">
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#dbeafe', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '12px', flexShrink: 0 }}>
                          {exp.employeeDetails?.name?.[0]?.toUpperCase() || 'E'}
                        </div>
                        <div>
                          <p style={{ fontWeight: 600, color: '#0f172a', fontSize: '13px' }}>{exp.employeeDetails?.name || "Unknown"}</p>
                          <p style={{ fontSize: '10px', color: '#64748b' }}>ID: {exp.employeeId}</p>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <p style={{ fontWeight: 600, color: '#0f172a', fontSize: '14px' }}>{exp.expenseName}</p>
                      <p style={{ fontSize: '11px', color: '#64748b', fontStyle: 'italic', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{exp.reason}</p>
                    </td>
                    <td style={{ padding: '16px', whiteSpace: 'nowrap' }}>
                      <span style={{ padding: '4px 8px', backgroundColor: '#f1f5f9', color: '#334155', borderRadius: '4px', fontSize: '12px', fontWeight: 600, border: '1px solid #e2e8f0' }}>{exp.category}</span>
                    </td>
                    <td style={{ padding: '16px', fontWeight: 700, color: '#1d4ed8', whiteSpace: 'nowrap' }}>{formatCurrency(exp.amount)}</td>
                    <td style={{ padding: '16px', whiteSpace: 'nowrap' }}>
                      <p style={{ fontSize: '13px', fontWeight: 500, color: '#0f172a' }}>{formatDate(exp.date)}</p>
                      <p style={{ fontSize: '11px', color: '#64748b' }}>{exp.paymentMode}</p>
                    </td>
                    <td style={{ padding: '16px', whiteSpace: 'nowrap' }}>
                      <span style={{ fontSize: '11px', color: '#64748b' }}>{formatDateTime(exp.createdAt || exp.date)}</span>
                    </td>
                    <td style={{ padding: '16px', whiteSpace: 'nowrap' }}>
                      <span style={{ fontSize: '11px', color: '#64748b' }}>{formatDateTime(exp.updatedAt || exp.createdAt || exp.date)}</span>
                    </td>
                    <td style={{ padding: '16px', textAlign: 'center' }}>
                      <button onClick={() => { setStatusModalData(exp); setNewStatus(exp.paymentStatus); }}>
                        <StatusBadge status={exp.paymentStatus} />
                      </button>
                    </td>
                    <td style={{ padding: '16px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '6px' }}>
                        <button onClick={() => setSelectedExpense(exp)} style={{ padding: '6px', color: '#2563eb', backgroundColor: '#eff6ff', borderRadius: '6px' }} title="View"><FaEye size={14} /></button>
                        <button onClick={() => { setEditData(exp); setIsEditModalOpen(true); }} style={{ padding: '6px', color: '#16a34a', backgroundColor: '#f0fdf4', borderRadius: '6px' }} title="Edit"><FaEdit size={14} /></button>
                        <button onClick={() => handleDelete(exp._id)} style={{ padding: '6px', color: '#dc2626', backgroundColor: '#fef2f2', borderRadius: '6px' }} title="Delete"><FaTrash size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderTop: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748b' }}>Page {page} of {totalPages} ({totalRecords} records)</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => setPage(p => Math.max(p - 1, 1))} disabled={page === 1} style={{ padding: '4px 12px', fontSize: '12px', fontWeight: 600, backgroundColor: '#fff', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: page === 1 ? 'not-allowed' : 'pointer', opacity: page === 1 ? 0.5 : 1 }}>Prev</button>
              <button onClick={() => setPage(p => Math.min(p + 1, totalPages))} disabled={page === totalPages} style={{ padding: '4px 12px', fontSize: '12px', fontWeight: 600, backgroundColor: '#fff', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: page === totalPages ? 'not-allowed' : 'pointer', opacity: page === totalPages ? 0.5 : 1 }}>Next</button>
            </div>
          </div>
        )}
      </div>

      {/* ===== CATEGORY MANAGE MODAL ===== */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 bg-black/50 animate-in fade-in duration-200" onClick={() => setIsCategoryModalOpen(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2"><FaTags className="text-blue-600" /> Manage Categories</h2>
              <button onClick={() => setIsCategoryModalOpen(false)} className="p-2 hover:bg-gray-200 rounded-lg transition-colors"><FaTimes className="text-gray-500" /></button>
            </div>
            <div className="p-6 flex-1 overflow-y-auto max-h-[60vh] space-y-4">
              
              {/* Add New Category */}
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="New category name" 
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                  onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
                />
                <button 
                  onClick={handleAddCategory}
                  disabled={isCatLoading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 flex items-center gap-1 disabled:opacity-50"
                >
                  {isCatLoading ? <FaSync className="animate-spin" /> : <FaPlus size={12} />} Add
                </button>
              </div>

              {/* List of Categories */}
              <div className="space-y-2 mt-4">
                {categories.map((cat) => (
                  <div key={cat._id} className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-lg">
                    {editingCategoryId === cat._id ? (
                      <div className="flex items-center gap-2 flex-1 mr-2">
                        <input 
                          type="text" 
                          value={editCategoryName}
                          onChange={(e) => setEditCategoryName(e.target.value)}
                          className="flex-1 px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
                          autoFocus
                        />
                        <button onClick={() => handleSaveEditCategory(cat._id)} className="text-xs font-bold text-green-600 hover:text-green-800">Save</button>
                        <button onClick={() => setEditingCategoryId(null)} className="text-xs font-bold text-gray-500 hover:text-gray-700">Cancel</button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 flex-1">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color || "#3b82f6" }}></span>
                        <span className="text-sm font-semibold text-gray-700">{cat.name}</span>
                      </div>
                    )}
                    
                    {editingCategoryId !== cat._id && (
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => { setEditingCategoryId(cat._id); setEditCategoryName(cat.name); }}
                          className="p-1.5 text-blue-600 hover:bg-blue-100 rounded transition-colors"
                          title="Edit"
                        >
                          <FaEdit size={14} />
                        </button>
                        <button 
                          onClick={() => handleDeleteCategory(cat._id)}
                          className="p-1.5 text-red-600 hover:bg-red-100 rounded transition-colors"
                          title="Delete"
                        >
                          <FaTrash size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
                {categories.length === 0 && <p className="text-center text-sm text-gray-500 py-4">No categories found.</p>}
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end">
              <button onClick={() => setIsCategoryModalOpen(false)} className="px-4 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* ===== VIEW DETAILS MODAL ===== */}
      {selectedExpense && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50" onClick={() => setSelectedExpense(null)}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b bg-gray-50 flex items-center justify-between">
              <h2 className="text-lg font-bold">Expense Details</h2>
              <button onClick={() => setSelectedExpense(null)}><FaTimes className="text-gray-500" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex justify-between items-center border-b pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                    {selectedExpense.employeeDetails?.name?.[0]?.toUpperCase() || 'E'}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold">{selectedExpense.employeeDetails?.name || "Unknown"}</h3>
                    <p className="text-[10px] text-gray-500 uppercase">ID: {selectedExpense.employeeId}</p>
                  </div>
                </div>
                <span className="px-2 py-1 bg-gray-100 rounded text-xs font-bold">{selectedExpense.category}</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] font-bold text-gray-500 uppercase">Expense Name</span>
                  <p className="text-sm font-semibold">{selectedExpense.expenseName}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-gray-500 uppercase">Amount</span>
                  <p className="text-sm font-bold text-blue-600">{formatCurrency(selectedExpense.amount)}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] font-bold text-gray-500 uppercase">Date</span>
                  <p className="text-sm">{formatDate(selectedExpense.date)}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-gray-500 uppercase">Payment Mode</span>
                  <p className="text-sm">{selectedExpense.paymentMode}</p>
                </div>
              </div>
              <div>
                <span className="text-[10px] font-bold text-gray-500 uppercase">Reason</span>
                <p className="text-sm text-gray-700 mt-1 bg-gray-50 p-2 rounded">{selectedExpense.reason}</p>
              </div>
              <div className="flex justify-between items-center pt-4 border-t">
                <span className="text-[10px] font-bold text-gray-500 uppercase">Status</span>
                <StatusBadge status={selectedExpense.paymentStatus} />
              </div>
            </div>
            <div className="px-6 py-4 bg-gray-50 text-right border-t">
              <button onClick={() => setSelectedExpense(null)} className="px-4 py-2 text-xs font-semibold bg-white border rounded-lg hover:bg-gray-100">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* STATUS MODAL */}
      {statusModalData && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4" onClick={() => setStatusModalData(null)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-sm" onClick={e => e.stopPropagation()}>
            <h3 className="font-bold text-lg mb-4">Update Payment Status</h3>
            <select value={newStatus} onChange={e => setNewStatus(e.target.value)} className="w-full border p-2.5 rounded-lg mb-4">
              {PAYMENT_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <div className="flex justify-end gap-2">
              <button onClick={() => setStatusModalData(null)} className="px-4 py-2 text-sm font-semibold bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
              <button onClick={handleUpdateStatus} className="px-4 py-2 text-sm font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700">Update</button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {isEditModalOpen && editData && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold">Edit Expense Record</h2>
              <button onClick={() => setIsEditModalOpen(false)}><FaTimes /></button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Category</label>
                  <select value={editData.category} onChange={e => setEditData({...editData, category: e.target.value})} className="w-full border rounded-lg p-2" required>
                    {categories.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Expense Name</label>
                  <input type="text" value={editData.expenseName} onChange={e => setEditData({...editData, expenseName: e.target.value})} className="w-full border rounded-lg p-2" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Amount (₹)</label>
                  <input type="number" value={editData.amount} onChange={e => setEditData({...editData, amount: e.target.value})} className="w-full border rounded-lg p-2" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Date</label>
                  <input type="date" value={new Date(editData.date).toISOString().split('T')[0]} onChange={e => setEditData({...editData, date: e.target.value})} className="w-full border rounded-lg p-2" required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Payment Mode</label>
                <select value={editData.paymentMode} onChange={e => setEditData({...editData, paymentMode: e.target.value})} className="w-full border rounded-lg p-2" required>
                  {PAYMENT_MODES.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Reason</label>
                <textarea value={editData.reason} onChange={e => setEditData({...editData, reason: e.target.value})} className="w-full border rounded-lg p-2" rows="2" required />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsEditModalOpen(false)} className="px-4 py-2 text-sm font-semibold bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                <button type="submit" disabled={isUpdating} className="px-4 py-2 text-sm font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
                  {isUpdating ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OtherExpenseAdmin;