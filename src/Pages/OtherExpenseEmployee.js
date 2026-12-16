import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import * as XLSX from "xlsx";
import { 
  FaPlus, FaTimes, FaCheckCircle, FaEye, 
  FaMoneyBillWave, FaClock, FaWallet, FaFileInvoice, FaEdit, FaTrash, FaSync, FaDownload, FaSearch
} from "react-icons/fa";
import { FiInbox, FiSearch, FiFilter, FiTrash2 } from "react-icons/fi";
import { API_BASE_URL } from "../config";
import "./EmployeeDashboard.css";

const PAYMENT_MODES = ["Cash", "Online"];
const PAYMENT_STATUSES = ["Pending", "Submitted", "Verified", "Settled"];

// Months array for dropdown
const MONTHS = [
  { value: "01", label: "Jan" }, { value: "02", label: "Feb" }, { value: "03", label: "Mar" },
  { value: "04", label: "Apr" }, { value: "05", label: "May" }, { value: "06", label: "Jun" },
  { value: "07", label: "Jul" }, { value: "08", label: "Aug" }, { value: "09", label: "Sep" },
  { value: "10", label: "Oct" }, { value: "11", label: "Nov" }, { value: "12", label: "Dec" }
];

const INITIAL_FORM = { 
  category: "", 
  expenseName: "", 
  amount: "", 
  paymentMode: "", 
  date: new Date().toISOString().split("T")[0], 
  reason: "" 
};

const formatCurrency = (value) => `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const formatDate = (val) => val ? new Date(val).toLocaleDateString("en-GB") : "—";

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

const OtherExpenseEmployee = () => {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters State
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  
  // Date Filters
  const [quickFilter, setQuickFilter] = useState("all"); 
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  
  // New Month/Year Filters
  const [selectedMonth, setSelectedMonth] = useState(""); 
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());

  const [showMobileFilters, setShowMobileFilters] = useState(false);
  
  // Modals State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  
  // Form States
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [editFormData, setEditFormData] = useState(INITIAL_FORM);
  
  // UI States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const employeeId = localStorage.getItem("employeeId");

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    if (!employeeId) return;
    setLoading(true);
    try {
      const [expRes, catRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/expense/myotherexpenses?employeeId=${employeeId}`),
        axios.get(`${API_BASE_URL}/expense/allexpensecategories`)
      ]);
      
      if (expRes.data.success) {
        const others = expRes.data.data.filter(e => e.category !== "Travel");
        setExpenses(others);
      }
      
      if (catRes.data && catRes.data.success && Array.isArray(catRes.data.data)) {
        const filteredCategories = catRes.data.data.filter(c => c.name !== "Travel");
        setCategories(filteredCategories);
      }
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  const showToastMsg = (msg) => {
    setToastMsg(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // ADD SUBMIT
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.expenseName || !formData.amount || !formData.paymentMode || !formData.date || !formData.reason) {
      setError("Please fill all mandatory fields.");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/expense/addotherexpense`, { ...formData, employeeId });
      if (res.data.success) {
        showToastMsg("Expense recorded successfully!");
        setIsModalOpen(false);
        setFormData(INITIAL_FORM);
        fetchInitialData();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // EDIT SUBMIT
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const res = await axios.put(`${API_BASE_URL}/expense/updateotherexpense/${editingExpense._id}`, editFormData);
      if (res.data.success) {
        showToastMsg("Expense updated successfully!");
        setIsEditModalOpen(false);
        setEditingExpense(null);
        fetchInitialData();
      }
    } catch (err) {
      alert("Failed to update expense");
    } finally {
      setIsUpdating(false);
    }
  };

  // DELETE
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this expense permanently?")) {
      try {
        const res = await axios.delete(`${API_BASE_URL}/expense/deleteotherexpense/${id}`);
        if (res.data.success) {
          showToastMsg("Expense deleted successfully!");
          fetchInitialData();
          if (selectedExpense?._id === id) setSelectedExpense(null);
        }
      } catch (err) { alert("Delete failed"); }
    }
  };

  // OPEN EDIT MODAL
  const openEditModal = (exp) => {
    setEditingExpense(exp);
    setEditFormData({
      category: exp.category || "",
      expenseName: exp.expenseName || "",
      amount: exp.amount || "",
      paymentMode: exp.paymentMode || "",
      date: exp.date ? new Date(exp.date).toISOString().split("T")[0] : "",
      reason: exp.reason || ""
    });
    setIsEditModalOpen(true);
  };

  const clearFilters = () => {
    setSearch(""); setCategoryFilter(""); setStatusFilter(""); 
    setQuickFilter("all"); setFromDate(""); setToDate("");
    setSelectedMonth(""); setSelectedYear(new Date().getFullYear().toString());
  };

  // FILTER LOGIC
  const filteredExpenses = useMemo(() => {
    return expenses.filter(e => {
      const q = search.toLowerCase();
      const matchSearch = (e.expenseName || "").toLowerCase().includes(q) || (e.reason || "").toLowerCase().includes(q);
      const matchCat = categoryFilter ? e.category === categoryFilter : true;
      const matchStatus = statusFilter ? e.paymentStatus === statusFilter : true;
      
      let matchDate = true;
      const expDate = new Date(e.date);
      const today = new Date();

      // Quick Filter Logic
      if (quickFilter === "today") {
        matchDate = expDate.toISOString().split('T')[0] === today.toISOString().split('T')[0];
      } else if (quickFilter === "this_month") {
        matchDate = expDate.getMonth() === today.getMonth() && expDate.getFullYear() === today.getFullYear();
      } else if (quickFilter === "last_month") {
        const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        matchDate = expDate.getMonth() === lastMonth.getMonth() && expDate.getFullYear() === lastMonth.getFullYear();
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
    const total = filteredExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
    const pending = filteredExpenses.filter(e => e.paymentStatus === "Pending").length;
    const settled = filteredExpenses.filter(e => e.paymentStatus === "Settled").length;
    return { total, pending, settled, count: filteredExpenses.length };
  }, [filteredExpenses]);

  const handleExportToExcel = () => {
    if (filteredExpenses.length === 0) return alert("No data to export!");
    const data = filteredExpenses.map(exp => ({
      ExpenseName: exp.expenseName,
      Category: exp.category,
      Amount: exp.amount,
      PaymentMode: exp.paymentMode,
      Date: formatDate(exp.date),
      Reason: exp.reason,
      Status: exp.paymentStatus
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "My Expenses");
    XLSX.writeFile(wb, `My_Expenses_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // Generate Year Options (Current year and 4 years back)
  const yearOptions = [];
  const currentYear = new Date().getFullYear();
  for (let i = 0; i < 5; i++) {
    yearOptions.push((currentYear - i).toString());
  }

  return (
    <div className="emp-dash p-2 sm:p-4 lg:p-6">
      {showToast && (
        <div className="emp-toast">
          <div className="emp-toast-content">
            <FaCheckCircle className="emp-toast-icon" /> <span>{toastMsg}</span>
          </div>
        </div>
      )}
      
      {/* Desktop Header with SINGLE ROW Layout */}
      <div className="hidden lg:flex items-center justify-between gap-4 mb-6 bg-white p-3 rounded-xl border border-gray-200 shadow-sm overflow-x-auto">
        
        {/* Left Side: Title & Add Button */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <h1 className="text-xl font-bold text-gray-900 whitespace-nowrap">
            My <span className="text-blue-600">Expenses</span>
          </h1>
          <button 
            onClick={() => { setFormData(INITIAL_FORM); setIsModalOpen(true); }} 
            className="px-3 py-1.5 bg-blue-600 text-white rounded-lg flex items-center gap-1.5 text-xs font-semibold shadow-sm hover:bg-blue-700 whitespace-nowrap"
          >
            <FaPlus size={10} /> Add Expense
          </button>
        </div>

        {/* Right Side: Filters & Export */}
        <div className="flex items-center gap-2 flex-nowrap">
          {/* Search */}
          <div className="relative">
            <FaSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-[10px]" />
            <input type="text" placeholder="Search expense..." value={search} onChange={e => setSearch(e.target.value)} className="w-[140px] pl-7 pr-2 py-1.5 text-xs border rounded-lg bg-white" />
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
            {[
              { id: 'today', label: 'Today' },
              { id: 'this_month', label: 'This Month' },
              { id: 'last_month', label: 'Last Month' },
              { id: 'all', label: 'All' }
            ].map(type => (
              <button key={type.id} onClick={() => { setQuickFilter(type.id); setFromDate(""); setToDate(""); setSelectedMonth(""); }} className={`px-1.5 py-1 text-[10px] font-bold rounded transition-colors whitespace-nowrap ${quickFilter === type.id ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
                {type.label}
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

          {/* Clear Button */}
          {(search || categoryFilter || statusFilter || fromDate || toDate || quickFilter !== "all" || selectedMonth) && (
            <button onClick={clearFilters} className="flex items-center gap-1 px-2 py-1.5 text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 whitespace-nowrap">
              <FiTrash2 size={12}/> Clear
            </button>
          )}

          {/* Export Button */}
          <button onClick={handleExportToExcel} className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 whitespace-nowrap">
            <FaDownload size={12}/> Export
          </button>
        </div>
      </div>

      {/* Mobile Header */}
      <div className="lg:hidden flex items-center justify-between mb-3">
        <h1 className="text-base font-bold text-gray-900">
          My <span className="text-blue-600">Expenses</span>
        </h1>
        <div className="flex gap-2">
          <button onClick={() => { setFormData(INITIAL_FORM); setIsModalOpen(true); }} className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-blue-600 text-white rounded-lg shadow-sm">
            <FaPlus /> Add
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
             <div className="flex gap-2 flex-wrap">
               {[
                 { id: 'today', label: 'Today' },
                 { id: 'this_month', label: 'This Month' },
                 { id: 'last_month', label: 'Last Month' },
                 { id: 'all', label: 'All' }
               ].map(type => (
                 <button key={type.id} onClick={() => { setQuickFilter(type.id); setFromDate(""); setToDate(""); setSelectedMonth(""); }} className={`flex-1 min-w-[80px] px-2 py-1.5 text-xs font-bold rounded-lg border ${quickFilter === type.id ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-300'}`}>
                   {type.label}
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
            <span className="emp-dash__stat-label">Total Claims</span>
            <div className="emp-dash__stat-icon bg-blue-50"><FaFileInvoice className="text-blue-500" /></div>
          </div>
          <div className="emp-dash__stat-value">{stats.count}</div>
          <div className="emp-dash__stat-meta">records submitted</div>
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
          <div className="emp-dash__stat-meta">awaiting approval</div>
        </div>
        <div className="emp-dash__stat">
          <div className="emp-dash__stat-top">
            <span className="emp-dash__stat-label">Settled</span>
            <div className="emp-dash__stat-icon bg-green-50"><FaWallet className="text-green-500" /></div>
          </div>
          <div className="emp-dash__stat-value">{stats.settled}</div>
          <div className="emp-dash__stat-meta">amount paid</div>
        </div>
      </div>

      {/* Table Card */}
      <div className="emp-dash__card overflow-hidden">
        <div className="overflow-x-auto">
          <table style={{ width: '100%', minWidth: '900px', borderCollapse: 'collapse', textAlign: 'left' }}>
            
            <thead style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <tr>
                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>Expense Name</th>
                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>Category</th>
                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>Amount</th>
                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>Date & Mode</th>
                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', textAlign: 'center' }}>Status</th>
                <th style={{ padding: '16px', fontSize: '12px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>

            <tbody style={{ backgroundColor: '#ffffff' }}>
              {loading ? (
                <tr><td colSpan="6" style={{ textAlign: 'center', padding: '40px' }}><div className="emp-dash__spinner mx-auto"></div></td></tr>
              ) : filteredExpenses.length === 0 ? (
                <tr><td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}><FiInbox size={40} style={{ margin: '0 auto 8px', color: '#cbd5e1' }}/><p>No records found matching filters.</p></td></tr>
              ) : (
                filteredExpenses.map((exp, idx) => (
                  <tr key={exp._id} style={{ borderBottom: idx !== filteredExpenses.length - 1 ? '1px solid #f1f5f9' : 'none' }} className="hover:bg-gray-50/60 transition group">
                    <td style={{ padding: '16px' }}>
                      <p style={{ fontWeight: 600, color: '#0f172a', fontSize: '14px' }}>{exp.expenseName}</p>
                      <p style={{ fontSize: '11px', color: '#64748b', fontStyle: 'italic', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{exp.reason}</p>
                    </td>
                    <td style={{ padding: '16px', whiteSpace: 'nowrap' }}>
                      <span style={{ padding: '4px 8px', backgroundColor: '#f1f5f9', color: '#334155', borderRadius: '4px', fontSize: '12px', fontWeight: 600, border: '1px solid #e2e8f0' }}>{exp.category || "N/A"}</span>
                    </td>
                    <td style={{ padding: '16px', fontWeight: 700, color: '#1d4ed8', whiteSpace: 'nowrap' }}>{formatCurrency(exp.amount)}</td>
                    <td style={{ padding: '16px', whiteSpace: 'nowrap' }}>
                      <p style={{ fontSize: '13px', fontWeight: 500, color: '#0f172a' }}>{formatDate(exp.date)}</p>
                      <p style={{ fontSize: '11px', color: '#64748b' }}>{exp.paymentMode}</p>
                    </td>
                    <td style={{ padding: '16px', textAlign: 'center' }}>
                      <StatusBadge status={exp.paymentStatus} />
                    </td>
                    <td style={{ padding: '16px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '6px' }}>
                        <button onClick={() => setSelectedExpense(exp)} style={{ padding: '6px', color: '#2563eb', backgroundColor: '#eff6ff', borderRadius: '6px' }} title="View">
                          <FaEye size={14} />
                        </button>
                        <button onClick={() => openEditModal(exp)} style={{ padding: '6px', color: '#16a34a', backgroundColor: '#f0fdf4', borderRadius: '6px' }} title="Edit">
                          <FaEdit size={14} />
                        </button>
                        <button onClick={() => handleDelete(exp._id)} style={{ padding: '6px', color: '#dc2626', backgroundColor: '#fef2f2', borderRadius: '6px' }} title="Delete">
                          <FaTrash size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[999] p-4" onClick={() => setIsModalOpen(false)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-lg shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-gray-900">Add New Expense</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-1 hover:bg-gray-100 rounded"><FaTimes className="text-gray-500" /></button>
            </div>
            {error && <p className="text-red-500 text-sm mb-2 bg-red-50 p-2 rounded">{error}</p>}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Category</label>
                  <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full border rounded-lg p-2 text-sm text-gray-700 bg-white">
                    <option value="">Select Category</option>
                    {categories.map(c => (
                      <option key={c._id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Expense Name *</label>
                  <input type="text" value={formData.expenseName} onChange={e => setFormData({...formData, expenseName: e.target.value})} className="w-full border rounded-lg p-2 text-sm" placeholder="e.g. Team Lunch" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Amount (₹) *</label>
                  <input type="number" min="0" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} className="w-full border rounded-lg p-2 text-sm" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Date *</label>
                  <input type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full border rounded-lg p-2 text-sm" required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Payment Mode *</label>
                <select value={formData.paymentMode} onChange={e => setFormData({...formData, paymentMode: e.target.value})} className="w-full border rounded-lg p-2 text-sm text-gray-700 bg-white" required>
                  <option value="">Select Mode</option>
                  {PAYMENT_MODES.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Reason *</label>
                <textarea value={formData.reason} onChange={e => setFormData({...formData, reason: e.target.value})} className="w-full border rounded-lg p-2 text-sm" rows="2" placeholder="Why this expense?" required />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t mt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="px-6 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50">
                  {isSubmitting ? "Submitting..." : "Submit Expense"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {isEditModalOpen && editingExpense && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[999] p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-gray-900">Edit Expense</h2>
              <button onClick={() => setIsEditModalOpen(false)} className="p-1 hover:bg-gray-100 rounded"><FaTimes className="text-gray-500" /></button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Category</label>
                  <select value={editFormData.category} onChange={e => setEditFormData({...editFormData, category: e.target.value})} className="w-full border rounded-lg p-2 text-sm text-gray-700 bg-white">
                    <option value="">Select Category</option>
                    {categories.map(c => (
                      <option key={c._id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Expense Name *</label>
                  <input type="text" value={editFormData.expenseName} onChange={e => setEditFormData({...editFormData, expenseName: e.target.value})} className="w-full border rounded-lg p-2 text-sm" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Amount (₹) *</label>
                  <input type="number" min="0" value={editFormData.amount} onChange={e => setEditFormData({...editFormData, amount: e.target.value})} className="w-full border rounded-lg p-2 text-sm" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Date *</label>
                  <input type="date" value={editFormData.date} onChange={e => setEditFormData({...editFormData, date: e.target.value})} className="w-full border rounded-lg p-2 text-sm" required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Payment Mode *</label>
                <select value={editFormData.paymentMode} onChange={e => setEditFormData({...editFormData, paymentMode: e.target.value})} className="w-full border rounded-lg p-2 text-sm text-gray-700 bg-white" required>
                  <option value="">Select Mode</option>
                  {PAYMENT_MODES.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Reason *</label>
                <textarea value={editFormData.reason} onChange={e => setEditFormData({...editFormData, reason: e.target.value})} className="w-full border rounded-lg p-2 text-sm" rows="2" required />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t mt-4">
                <button type="button" onClick={() => setIsEditModalOpen(false)} className="px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                <button type="submit" disabled={isUpdating} className="px-6 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2">
                  {isUpdating ? <><FaSync className="animate-spin" /> Updating...</> : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW MODAL */}
      {selectedExpense && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[999] p-4" onClick={() => setSelectedExpense(null)}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b bg-gray-50 flex items-center justify-between">
              <h2 className="text-lg font-bold">Expense Details</h2>
              <button onClick={() => setSelectedExpense(null)}><FaTimes className="text-gray-500" /></button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div className="flex justify-between items-center border-b pb-4">
                <div>
                  <h3 className="font-bold text-base">{selectedExpense.expenseName}</h3>
                  <p className="text-xs text-gray-500">{selectedExpense.category || "N/A"}</p>
                </div>
                <StatusBadge status={selectedExpense.paymentStatus} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] font-bold text-gray-500 uppercase">Amount</span>
                  <p className="font-bold text-blue-600 text-base">{formatCurrency(selectedExpense.amount)}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-gray-500 uppercase">Date</span>
                  <p className="font-medium">{formatDate(selectedExpense.date)}</p>
                </div>
              </div>
              <div>
                <span className="text-[10px] font-bold text-gray-500 uppercase">Payment Mode</span>
                <p>{selectedExpense.paymentMode}</p>
              </div>
              <div>
                <span className="text-[10px] font-bold text-gray-500 uppercase">Reason</span>
                <p className="bg-gray-50 p-2 rounded mt-1">{selectedExpense.reason}</p>
              </div>
            </div>
            <div className="px-6 py-4 bg-gray-50 text-right border-t">
              <button onClick={() => setSelectedExpense(null)} className="px-4 py-2 text-xs font-semibold bg-white border rounded-lg hover:bg-gray-100">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OtherExpenseEmployee;