import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import logo from "../Images/company-stamp-1780465131172.png";
import New from "../Images/Timelyhealth logo.png";
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaFileAlt, FaSpinner, FaEye, FaDownload, FaPrint,
  FaCheckCircle, FaTimesCircle, FaClock, FaCalendarAlt,
  FaUser, FaBuilding, FaEnvelope, FaArrowLeft,
  FaPaperPlane, FaTimes, FaExclamationTriangle, FaUndo
} from 'react-icons/fa';
import { FiFileText, FiCalendar, FiSend, FiInbox } from 'react-icons/fi';
import { API_BASE_URL } from '../config';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { useNavigate } from 'react-router-dom';
import "../index.css";

const RelievingLetters = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [letters, setLetters] = useState([]);
  const [selectedLetter, setSelectedLetter] = useState(null);
  const [showLetterModal, setShowLetterModal] = useState(false);
  const [employeeData, setEmployeeData]   = useState(null);
  const [employeeId, setEmployeeId]       = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [letterType, setLetterType] = useState('relieving');

  // ── RESIGNATION STATE ──
  const [resignations, setResignations] = useState([]);
  const [resignationLoading, setResignationLoading] = useState(false);
  const [resignationSubmitting, setResignationSubmitting] = useState(false);
  const [showResignationForm, setShowResignationForm] = useState(false);
  const [selectedResignation, setSelectedResignation] = useState(null);
  const [showResignationDetail, setShowResignationDetail] = useState(false);
  const [resignationError, setResignationError] = useState('');
  const [resignationSuccess, setResignationSuccess] = useState('');
  const [resignationFetched, setResignationFetched] = useState(false);

  const [resignationForm, setResignationForm] = useState({
    resignationDate: new Date().toISOString().split('T')[0],
    lastWorkingDate: '',
    noticePeriodDays: 30,
    reasonCategory: 'Better Opportunity',
    reason: '',
    comments: '',
  });

  const letterRef = useRef(null);
  const navigate  = useNavigate();

  // ── Auth / load ──────────────────────────────────────────────────────────
  useEffect(() => {
    try {
      const storedEmployee = localStorage.getItem('employeeData');
      if (storedEmployee) {
        const empData = JSON.parse(storedEmployee);
        setEmployeeData(empData);
        const empId = empData.employeeId || empData._id || '';
        setEmployeeId(empId);
        if (empId) {
          setIsAuthenticated(true);
          fetchEmployeeLetters(empId, letterType);
        } else {
          setError('Employee ID not found. Please contact HR.');
          setLoading(false);
        }
      } else {
        const empId    = localStorage.getItem('employeeId');
        const empName  = localStorage.getItem('employeeName');
        const empEmail = localStorage.getItem('employeeEmail');
        if (empId) {
          setEmployeeId(empId);
          setEmployeeData({ employeeId: empId, name: empName, email: empEmail });
          setIsAuthenticated(true);
          fetchEmployeeLetters(empId, letterType);
        } else {
          setError('Please login to view your letters.');
          setLoading(false);
          setTimeout(() => navigate('/login'), 3000);
        }
      }
    } catch (err) {
      console.error('Error getting employee data:', err);
      setError('Failed to load employee data. Please login again.');
      setLoading(false);
      setTimeout(() => navigate('/login'), 3000);
    }
  }, [navigate]);

  useEffect(() => {
    if (employeeId && isAuthenticated) fetchEmployeeLetters(employeeId, letterType);
  }, [letterType]);

  // ── RESIGNATION: load when tab selected ──
  useEffect(() => {
    if (letterType === 'resignation' && employeeId && isAuthenticated) {
      fetchMyResignations();
    }
  }, [letterType, employeeId, isAuthenticated]);

  // Auto-calc Last Working Date
  useEffect(() => {
    if (resignationForm.resignationDate && resignationForm.noticePeriodDays) {
      const rd = new Date(resignationForm.resignationDate);
      rd.setDate(rd.getDate() + Number(resignationForm.noticePeriodDays));
      setResignationForm((prev) => ({
        ...prev,
        lastWorkingDate: rd.toISOString().split('T')[0],
      }));
    }
  }, [resignationForm.resignationDate, resignationForm.noticePeriodDays]);

  // ── API ───────────────────────────────────────────────────────────────────
  const fetchEmployeeLetters = async (empId, type) => {
    if (type === 'resignation') return;
    setLoading(true);
    setError('');
    try {
      const response = await axios.get(`${API_BASE_URL}/employees/admin-letters/${empId}`);
      if (response.data.success) {
        const filtered = response.data.data.filter(
          l => l.letterType === type && l.status === 'sent'
        );
        setLetters(filtered);
        if (filtered.length === 0) setError(`No ${type} letters found for your account.`);
      } else {
        setError('Failed to fetch your letters. Please try again.');
      }
    } catch (err) {
      console.error('Error fetching letters:', err);
      setError(err.response?.status === 404
        ? `No ${type} letters found for your account.`
        : 'Failed to fetch your letters. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  // ── RESIGNATION API ───────────────────────────────────────────────────────
  const fetchMyResignations = async () => {
    setResignationLoading(true);
    setResignationError('');
    try {
      const res = await axios.get(`${API_BASE_URL}/employees/my-resignations/${employeeId}`);

      // Handle success:true with data
      if (res.data?.success === true) {
        setResignations(res.data.data || []);
        setResignationFetched(true);
        return;
      }

      // Handle success:false (e.g. "No resignation records found")
      // This is NOT an error — just an empty state
      if (res.data?.success === false) {
        setResignations([]);
        setResignationFetched(true);
        return;
      }

      // Fallback — treat as empty
      setResignations([]);
      setResignationFetched(true);
    } catch (err) {
      console.error(err);
      const status = err.response?.status;
      const msg = err.response?.data?.message || '';

      // 404 / "No resignation records found" → empty state, NOT an error
      if (status === 404 || /no resignation records/i.test(msg)) {
        setResignations([]);
        setResignationFetched(true);
      } else {
        setResignationError('Failed to fetch your resignations.');
        setResignations([]);
        setResignationFetched(true);
      }
    } finally {
      setResignationLoading(false);
    }
  };

  const handleResignationInputChange = (e) => {
    const { name, value } = e.target;
    setResignationForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleResignationSubmit = async (e) => {
    e.preventDefault();
    setResignationError('');
    setResignationSuccess('');

    if (!resignationForm.reason.trim()) {
      setResignationError('Please provide a reason.');
      return;
    }
    if (!resignationForm.lastWorkingDate) {
      setResignationError('Last working date is required.');
      return;
    }

    setResignationSubmitting(true);
    try {
      const payload = {
        employeeName: employeeData?.name || '',
        email: employeeData?.email || '',
        department: employeeData?.department || '',
        designation: employeeData?.role || employeeData?.designation || '',
        joiningDate: employeeData?.joinDate || null,
        ...resignationForm,
      };

      const res = await axios.post(
        `${API_BASE_URL}/employees/submit-resignation/${employeeId}`,
        payload
      );

      if (res.data?.success) {
        setResignationSuccess('✅ Resignation submitted successfully!');
        setShowResignationForm(false);
        setResignationForm({
          resignationDate: new Date().toISOString().split('T')[0],
          lastWorkingDate: '',
          noticePeriodDays: 30,
          reasonCategory: 'Better Opportunity',
          reason: '',
          comments: '',
        });
        fetchMyResignations();
        setTimeout(() => setResignationSuccess(''), 4000);
      }
    } catch (err) {
      console.error(err);
      setResignationError(err.response?.data?.message || 'Failed to submit.');
      setTimeout(() => setResignationError(''), 4000);
    } finally {
      setResignationSubmitting(false);
    }
  };

  const handleResignationWithdraw = async (id) => {
    if (!window.confirm('Withdraw this resignation?')) return;
    try {
      const res = await axios.put(`${API_BASE_URL}/employees/withdraw-resignation/${id}`);
      if (res.data?.success) {
        setResignationSuccess('Resignation withdrawn.');
        fetchMyResignations();
        setTimeout(() => setResignationSuccess(''), 4000);
      }
    } catch (err) {
      setResignationError(err.response?.data?.message || 'Failed to withdraw.');
      setTimeout(() => setResignationError(''), 4000);
    }
  };

  const resignationStatusStyle = (status) => {
    switch (status) {
      case 'pending': return { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', icon: <FaClock className="text-amber-500" /> };
      case 'approved': return { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', icon: <FaCheckCircle className="text-emerald-500" /> };
      case 'rejected': return { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', icon: <FaTimesCircle className="text-rose-500" /> };
      case 'withdrawn': return { bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-200', icon: <FaUndo className="text-slate-500" /> };
      default: return { bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-200', icon: <FaFileAlt /> };
    }
  };

  const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleViewLetter = (letter) => {
    setSelectedLetter(letter);
    setShowLetterModal(true);
    document.body.style.overflow = 'hidden';
  };

  const handleCloseModal = () => {
    setShowLetterModal(false);
    setSelectedLetter(null);
    document.body.style.overflow = 'auto';
  };

  const handleDownloadPDF = async () => {
    if (!letterRef.current) return;
    try {
      const canvas = await html2canvas(letterRef.current, {
        scale: 2, useCORS: true, logging: false, backgroundColor: '#ffffff'
      });
      const imgData  = canvas.toDataURL('image/png');
      const pdf      = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, (canvas.height * pdfWidth) / canvas.width);
      pdf.save(`${letterType}-letter-${selectedLetter?.employeeName?.replace(/\s/g, '-') || 'employee'}.pdf`);
    } catch (err) {
      console.error('Error generating PDF:', err);
      alert('Failed to generate PDF. Please try again.');
    }
  };

  const handlePrint = () => window.print();

  // ── Address helper ────────────────────────────────────────────────────────
  const getEmpAddress = (rawContent) => {
    if (rawContent?.employeeLocation?.trim()) return rawContent.employeeLocation.trim();
    if (employeeData?.address?.trim())        return employeeData.address.trim();
    const parts = [employeeData?.addressLine1, employeeData?.city, employeeData?.state, employeeData?.pinCode]
      .filter(p => p && String(p).trim());
    if (parts.length) return parts.join(', ');
    if (employeeData?.city?.trim())           return employeeData.city.trim();
    return 'Hyderabad';
  };

  // ── Company name cleaner ──────────────────────────────────────────────────
  const cleanCompanyName = (name) => {
    if (!name) return 'Timely Healthtech Private Limited';
    const t = name.trim();
    const aliases = ['Timely Health Tech Pvt Ltd.', 'Timely Health Tech Pvt. Ltd.', 'Timely Healthtech Private Limited.', 'Timely Health Tech Pvt Ltd', 'Timely Health Tech Pvt. Ltd'];
    return aliases.includes(t) ? 'Timely Healthtech Private Limited' : t;
  };

  const cleanBodyText = (text) => {
    if (!text) return '';
    return text
      .replace(/Timely Health Tech Pvt\.? Ltd\.?/g, 'Timely Healthtech Private Limited')
      .replace(/Timely Healthtech Private Limited\./g, 'Timely Healthtech Private Limited');
  };

  // ── Experience Letter Template ────────────────────────────────────────────
  const ExperienceLetterTemplate = ({ data }) => {
    const raw     = data?.content || data;
    const content = { ...raw, companyName: cleanCompanyName(raw.companyName), experienceBody: cleanBodyText(raw.experienceBody), relievingBody: cleanBodyText(raw.relievingBody), employeeLocation: getEmpAddress(raw) };
    const empId   = content.employeeId || data?.employeeId || '';
    const gender  = (content.gender || 'male').toLowerCase();
    const pronoun = gender === 'male' ? 'he' : 'she';
    const pronounCap  = gender === 'male' ? 'He' : 'She';
    const possessive  = gender === 'male' ? 'his' : 'her';
    const salutation  = gender === 'male' ? 'Mr.' : 'Ms.';
    return (
      <div ref={letterRef} className="relative bg-white p-10 rounded-lg shadow-lg max-w-4xl mx-auto overflow-hidden flex flex-col" style={{ fontFamily: 'Times New Roman, serif', lineHeight: '1.6', minHeight: '1056px' }}>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ opacity: 0.1, zIndex: 0 }}>
          <img src={New} alt="Watermark" className="w-[300px] h-auto object-contain select-none" />
        </div>
        <div className="flex justify-end items-start border-b-2 border-gray-300 pb-4 mb-6">
          <img src={New} alt="Company Logo" className="h-12" />
        </div>
        <div className="mb-6">
          <p className="font-bold text-xl text-gray-800 tracking-wide text-center uppercase">Experience Letter</p>
        </div>
        <div className="text-right mb-6">
          <p className="text-sm text-gray-700">Date: <span className="font-semibold">{content.date || new Date().toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' })}</span></p>
          <p className="text-sm text-gray-700">Place: <span className="font-semibold">Hyderabad</span></p>
        </div>
        <div className="mb-6">
          <p className="text-gray-700 mb-3">To,</p>
          <div className="ml-4">
            <p className="font-semibold text-gray-800">{salutation} {content.employeeName || data?.employeeName || 'Employee'}</p>
            <p className="text-gray-700">EMP ID: {empId}</p>
            <p className="text-gray-700">{content.designation || ''}</p>
            <p className="text-gray-700">{content.companyName}</p>
            <p className="text-gray-700">Address: {content.employeeLocation}</p>
          </div>
        </div>
        <div className="mb-6">
          <p className="font-bold text-xl text-gray-800 tracking-wide text-center">TO WHOM IT MAY CONCERN</p>
        </div>
        <div className="mb-6 text-justify">
          <p className="mb-4 text-gray-700">
            This is to certify that <span className="font-semibold">{salutation} {content.employeeName || 'Employee'}</span> (Employee ID: <span className="font-semibold">{empId}</span>) was employed with <span className="font-semibold">{content.companyName}</span> as a <span className="font-semibold">{content.designation || ''}</span> from <span className="font-semibold">{content.joiningDate || ''}</span> to <span className="font-semibold">{content.relievingDate || ''}</span>.
          </p>
          <p className="mb-4 text-gray-700 whitespace-pre-line">
            {content.experienceBody || `During ${possessive} tenure with us, ${salutation} ${content.employeeName || 'Employee'} was a valuable member of our ${content.department || 'Full Stack Development'} team.`}
          </p>
          <p className="mb-4 text-gray-700">
            <span className="font-semibold">{salutation} {content.employeeName || 'Employee'}</span> is a dedicated professional who maintains a positive attitude and works well in a team environment. {pronounCap} is leaving the company of {possessive} own accord to pursue other career opportunities.
          </p>
          <p className="mb-4 text-gray-700">
            We thank {pronoun} for {possessive} contributions to the organization and wish {pronoun} every success in {possessive} future professional and personal endeavors.
          </p>
        </div>
        <div className="mt-10">
          <div className="flex justify-between items-start gap-8">
            <div className="flex-1">
              <p className="text-sm text-gray-600 mb-2">Employee Signature:</p>
              <div className="border-b border-gray-400 w-48 h-8"></div>
            </div>
            <div className="flex-1 text-right">
              <div className="relative inline-block">
                <p className="font-semibold text-lg text-gray-800">{content.managerName || 'Saidulu Reddy'}</p>
                <p className="text-gray-700 mt-1">{content.managerDesignation || 'General Manager'}</p>
                <div className="absolute -top-12 stamp_imp">
                  <img src={logo} alt="Company Stamp" className="w-20 h-17 opacity-80" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-auto pt-6 border-t border-gray-300">
          <div className="text-center text-sm text-gray-600">
            <h2 className="text-2xl font-bold text-gray-800 tracking-wide mb-1">{content.companyName}</h2>
            <p className="font-semibold text-gray-700 mb-2">Flat No: 301, 3rd Floor, Sri Sai Balaji Avenue, Arunodaya Colony, Madhapur, Hyderabad</p>
            <div className="flex justify-center items-center gap-4 text-xs font-medium text-gray-700">
              <span>Email: {content.companyEmail || 'hello@timelyhealth.in'}</span>
              <span>|</span>
              <span>Mobile: {content.companyPhone || '+91 9010481048'}</span>
              <span>|</span>
              <span>Website: {content.companyWebsite || 'www.timelyhealth.in'}</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ── Relieving Letter Template ─────────────────────────────────────────────
  const RelievingLetterTemplate = ({ data }) => {
    const raw     = data?.content || data;
    const content = { ...raw, companyName: cleanCompanyName(raw.companyName), experienceBody: cleanBodyText(raw.experienceBody), relievingBody: cleanBodyText(raw.relievingBody), employeeLocation: getEmpAddress(raw) };
    const empId   = content.employeeId || data?.employeeId || '';
    const gender  = (content.gender || 'male').toLowerCase();
    const salutation = gender === 'male' ? 'Mr.' : 'Ms.';
    return (
      <div ref={letterRef} className="relative bg-white p-10 rounded-lg shadow-lg max-w-4xl mx-auto overflow-hidden flex flex-col" style={{ fontFamily: 'Times New Roman, serif', lineHeight: '1.6', minHeight: '1056px' }}>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ opacity: 0.1, zIndex: 0 }}>
          <img src={New} alt="Watermark" className="w-[300px] h-auto object-contain select-none" />
        </div>
        <div className="flex justify-end items-start border-b-2 border-gray-300 pb-4 mb-6">
          <img src={New} alt="Company Logo" className="h-12" />
        </div>
        <div className="mb-6">
          <p className="font-bold text-xl text-gray-800 tracking-wide text-center uppercase">Letter of Relieving</p>
        </div>
        <div className="text-right mb-6">
          <p className="text-sm text-gray-700">Date: <span className="font-semibold">{content.date || new Date().toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' })}</span></p>
          <p className="text-sm text-gray-700">Place: <span className="font-semibold">Hyderabad</span></p>
        </div>
        <div className="mb-6">
          <p className="text-gray-700 mb-3">To,</p>
          <div className="ml-4">
            <p className="font-semibold text-gray-800">{salutation} {content.employeeName || data?.employeeName || 'Employee'}</p>
            <p className="text-gray-700">EMP ID: {empId}</p>
            <p className="text-gray-700">{content.designation || ''}</p>
            <p className="text-gray-700">{content.companyName}</p>
            <p className="text-gray-700">Address: {content.employeeLocation}</p>
          </div>
        </div>
        <div className="mb-6">
          <p className="text-gray-700">Dear <span className="font-semibold">{salutation} {content.employeeName || 'Employee'}</span>,</p>
        </div>
        <div className="mb-6 text-justify">
          <p className="mb-4 text-gray-700 whitespace-pre-line">
            {content.relievingBody || `With reference to your resignation letter, we hereby confirm that your resignation from the post of ${content.designation || ''} at ${content.companyName}. Your resignation has been accepted. Your last working day will be ${content.relievingDate || ''}.`}
          </p>
          <p className="mb-4 text-gray-700">We certify that your service record with the company is as follows:</p>
          <div className="mb-4 ml-6">
            <p className="text-gray-700">Joining Date: <span className="font-semibold">{content.joiningDate || ''}</span></p>
            <p className="text-gray-700">Leaving Date: <span className="font-semibold">{content.relievingDate || ''}</span></p>
          </div>
          <p className="mb-4 text-gray-700">We further certify that your full and final settlement has been cleared and there are no dues pending from your end.</p>
          <p className="mb-4 text-gray-700">We wish you all the best in your future endeavors.</p>
        </div>
        <div className="mt-10">
          <div className="flex justify-between items-start gap-8">
            <div className="flex-1">
              <p className="text-sm text-gray-600 mb-2">Employee Signature:</p>
              <div className="border-b border-gray-400 w-48 h-8"></div>
            </div>
            <div className="flex-1 text-right">
              <div className="relative inline-block">
                <p className="font-semibold text-lg text-gray-800">{content.managerName || 'Saidulu Reddy'}</p>
                <p className="text-gray-700 mt-1">{content.managerDesignation || 'General Manager'}</p>
                <div className="absolute -top-12 stamp_imp">
                  <img src={logo} alt="Company Stamp" className="w-20 h-17 opacity-80" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-auto pt-6 border-t border-gray-300">
          <div className="text-center text-sm text-gray-600">
            <h2 className="text-2xl font-bold text-gray-800 tracking-wide mb-1">{content.companyName}</h2>
            <p className="font-semibold text-gray-700 mb-2">Flat No: 301, 3rd Floor, Sri Sai Balaji Avenue, Arunodaya Colony, Madhapur, Hyderabad</p>
            <div className="flex justify-center items-center gap-4 text-xs font-medium text-gray-700">
              <span>Email: {content.companyEmail || 'hello@timelyhealth.in'}</span>
              <span>|</span>
              <span>Mobile: {content.companyPhone || '+91 9010481048'}</span>
              <span>|</span>
              <span>Website: {content.companyWebsite || 'www.timelyhealth.in'}</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ── Main Render ───────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#f8fafc] p-4 sm:p-6 lg:p-8 font-sans text-slate-800">
      <div className="w-full max-w-none">
        
        {/* ── Page Header ── */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
            <FiFileText className="text-xl" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">My Letters</h1>
            <p className="text-xs font-medium text-slate-500 mt-0.5">Manage your official company documents</p>
          </div>
        </div>

        {/* ── KPI Stat Cards ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Inbox</span>
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center"><FiInbox size={16} /></div>
            </div>
            <div className="text-2xl font-bold text-slate-900">
              {letterType === 'resignation'
                ? (resignationLoading ? '—' : resignations.length)
                : (loading ? '—' : letters.length)
              }
            </div>
            <div className="text-[11px] font-medium text-slate-500 mt-1">{letterType === 'resignation' ? 'requests submitted' : 'letters received'}</div>
          </div>

          <div className={`bg-white rounded-2xl p-4 border ${letterType === 'experience' ? 'border-blue-300 ring-1 ring-blue-300' : 'border-slate-200'} shadow-sm cursor-pointer hover:shadow-md transition-all`} onClick={() => setLetterType('experience')}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Experience</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center"><FiFileText size={16} /></div>
            </div>
            <div className="text-2xl font-bold text-slate-900">
              {letterType === 'experience' ? 'Selected' : 'View'}
            </div>
            <div className="text-[11px] font-medium text-slate-500 mt-1">tap to view letters</div>
          </div>

          <div className={`bg-white rounded-2xl p-4 border ${letterType === 'relieving' ? 'border-amber-300 ring-1 ring-amber-300' : 'border-slate-200'} shadow-sm cursor-pointer hover:shadow-md transition-all`} onClick={() => setLetterType('relieving')}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Relieving</span>
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center"><FaCalendarAlt size={14} /></div>
            </div>
            <div className="text-2xl font-bold text-slate-900">
              {letterType === 'relieving' ? 'Selected' : 'View'}
            </div>
            <div className="text-[11px] font-medium text-slate-500 mt-1">tap to view letters</div>
          </div>

          <div className={`bg-white rounded-2xl p-4 border ${letterType === 'resignation' ? 'border-purple-300 ring-1 ring-purple-300' : 'border-slate-200'} shadow-sm cursor-pointer hover:shadow-md transition-all`} onClick={() => setLetterType('resignation')}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Resignation</span>
              <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center"><FiSend size={14} /></div>
            </div>
            <div className="text-2xl font-bold text-slate-900">
              {letterType === 'resignation' ? 'Selected' : 'View'}
            </div>
            <div className="text-[11px] font-medium text-slate-500 mt-1">tap to manage resignation</div>
          </div>
        </div>

        {/* ── Main Content Card ── */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-6">
          <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-slate-50/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <FaFileAlt size={18} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  {letterType === 'experience' ? 'Experience Letters' : letterType === 'relieving' ? 'Relieving Letters' : 'My Resignations'}
                </h3>
                <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                  {letterType === 'resignation' ? 'Submit and track your resignation requests' : 'View and download your official company letters'}
                </p>
              </div>
            </div>

            <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
              {['experience', 'relieving', 'resignation'].map((type) => (
                <button key={type} onClick={() => setLetterType(type)}
                  className={`px-3 sm:px-4 py-1.5 text-[10px] sm:text-xs font-bold rounded-lg transition-all capitalize ${
                    letterType === type ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'
                  }`}>
                  {type === 'experience' ? 'Experience' : type === 'relieving' ? 'Relieving' : 'Resignation'}
                </button>
              ))}
            </div>
          </div>

          <div className="p-5">
            {/* ═══════════════════════════════════════════════════════ */}
            {/* RESIGNATION TAB */}
            {/* ═══════════════════════════════════════════════════════ */}
            {letterType === 'resignation' ? (
              <>
                <AnimatePresence>
                  {resignationSuccess && (
                    <motion.div key="rs" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                      className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl mb-4 text-sm font-semibold">
                      <FaCheckCircle className="text-emerald-500 shrink-0" />{resignationSuccess}
                    </motion.div>
                  )}
                  {resignationError && (
                    <motion.div key="re" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                      className="flex items-center gap-2 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl mb-4 text-sm font-semibold">
                      <FaTimes className="text-rose-500 shrink-0" />{resignationError}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex justify-end gap-2 mb-4 flex-wrap">
                  <button onClick={fetchMyResignations} disabled={resignationLoading}
                    className="px-3 py-1.5 text-xs font-bold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 flex items-center gap-1.5">
                    <FaSpinner className={resignationLoading ? 'animate-spin text-indigo-600' : 'text-indigo-600'} size={10} />
                    Refresh
                  </button>
                  <button onClick={() => setShowResignationForm(!showResignationForm)}
                    className="px-4 py-1.5 text-xs font-bold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 flex items-center gap-1.5 shadow-sm">
                    {showResignationForm ? <FaTimes size={10} /> : <FaPaperPlane size={10} />}
                    {showResignationForm ? 'Close Form' : 'Submit Resignation'}
                  </button>
                </div>

                <AnimatePresence>
                  {showResignationForm && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden mb-6">
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                        <form onSubmit={handleResignationSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Resignation Date *</label>
                            <input type="date" name="resignationDate" value={resignationForm.resignationDate}
                              onChange={handleResignationInputChange} required
                              className="w-full px-3 py-2 text-sm font-medium border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none" />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Notice Period</label>
                            <select name="noticePeriodDays" value={resignationForm.noticePeriodDays} onChange={handleResignationInputChange}
                              className="w-full px-3 py-2 text-sm font-medium border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none">
                              <option value={15}>15 Days</option>
                              <option value={30}>30 Days</option>
                              <option value={45}>45 Days</option>
                              <option value={60}>60 Days</option>
                              <option value={90}>90 Days</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Last Working Date *</label>
                            <input type="date" name="lastWorkingDate" value={resignationForm.lastWorkingDate}
                              onChange={handleResignationInputChange} required
                              className="w-full px-3 py-2 text-sm font-medium border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none" />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Reason Category</label>
                            <select name="reasonCategory" value={resignationForm.reasonCategory} onChange={handleResignationInputChange}
                              className="w-full px-3 py-2 text-sm font-medium border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none">
                              <option>Better Opportunity</option>
                              <option>Personal Reasons</option>
                              <option>Higher Studies</option>
                              <option>Health Issues</option>
                              <option>Relocation</option>
                              <option>Work Environment</option>
                              <option>Compensation</option>
                              <option>Other</option>
                            </select>
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Reason *</label>
                            <textarea name="reason" value={resignationForm.reason} onChange={handleResignationInputChange}
                              rows={3} required placeholder="Explain why you are resigning..."
                              className="w-full px-3 py-2 text-sm font-medium border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none resize-y" />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Additional Comments</label>
                            <textarea name="comments" value={resignationForm.comments} onChange={handleResignationInputChange}
                              rows={2} placeholder="Optional..."
                              className="w-full px-3 py-2 text-sm font-medium border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none resize-y" />
                          </div>
                          <div className="md:col-span-2 flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-xl p-3">
                            <FaExclamationTriangle className="text-amber-500 text-sm mt-0.5 shrink-0" />
                            <p className="text-[11px] font-medium text-amber-700 leading-relaxed">
                              Once submitted, HR/Admin will review. You can withdraw while it is <b>pending</b>.
                            </p>
                          </div>
                          <div className="md:col-span-2 flex justify-end gap-2">
                            <button type="button" onClick={() => setShowResignationForm(false)}
                              className="px-4 py-2 text-xs font-bold text-slate-600 bg-white border border-slate-300 rounded-xl hover:bg-slate-50">
                              Cancel
                            </button>
                            <button type="submit" disabled={resignationSubmitting}
                              className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 flex items-center gap-2 disabled:opacity-50 shadow-sm">
                              {resignationSubmitting ? <FaSpinner className="animate-spin text-[10px]" /> : <FaPaperPlane className="text-[10px]" />}
                              {resignationSubmitting ? 'Submitting...' : 'Submit'}
                            </button>
                          </div>
                        </form>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {resignationLoading ? (
                  <div className="py-14 text-center flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-2 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                    <span className="text-sm font-semibold text-slate-500">Loading your resignations...</span>
                  </div>
                ) : resignations.length === 0 ? (
                  <div className="py-14 text-center">
                    <FiInbox className="text-5xl text-slate-200 mx-auto mb-3" />
                    <p className="text-sm font-bold text-slate-800">No Resignation Submitted</p>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                      When you submit a resignation, it will appear here.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="hidden sm:block overflow-x-auto border border-slate-200 rounded-xl">
                      <table className="w-full text-sm text-left">
                        <thead style={{ backgroundColor: '#f8fafc' }} className="border-b border-slate-200">
                          <tr>
                            <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs text-center uppercase tracking-wider w-10">#</th>
                            <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs uppercase tracking-wider">Resignation Date</th>
                            <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs uppercase tracking-wider">Last Working Date</th>
                            <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs uppercase tracking-wider">Reason</th>
                            <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs text-center uppercase tracking-wider">Status</th>
                            <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs text-right uppercase tracking-wider">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          <AnimatePresence>
                            {resignations.map((r, i) => {
                              const s = resignationStatusStyle(r.status);
                              return (
                                <motion.tr key={r._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: Math.min(i * 0.04, 0.4) }}
                                  className="hover:bg-slate-50/60 transition-all group">
                                  <td className="px-4 py-3 text-center font-bold text-slate-400 text-xs">{i + 1}</td>
                                  <td className="px-4 py-3 whitespace-nowrap font-semibold text-slate-700 text-xs">{fmtDate(r.resignationDate)}</td>
                                  <td className="px-4 py-3 whitespace-nowrap font-semibold text-slate-700 text-xs">
                                    {fmtDate(r.lastWorkingDate)}
                                    {r.isShortNotice && <span className="ml-2 px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-100 text-rose-700">SHORT</span>}
                                  </td>
                                  <td className="px-4 py-3 max-w-[220px]">
                                    <p className="text-xs text-slate-600 truncate" title={r.reason}>{r.reason}</p>
                                    <span className="text-[10px] font-medium text-slate-500">{r.reasonCategory}</span>
                                  </td>
                                  <td className="px-4 py-3 text-center whitespace-nowrap">
                                    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 ${s.bg} border ${s.border} rounded-md`}>
                                      {s.icon}<span className={`text-[10px] font-bold uppercase ${s.text}`}>{r.status}</span>
                                    </div>
                                  </td>
                                  <td className="px-4 py-3 text-right whitespace-nowrap">
                                    <div className="flex items-center justify-end gap-1.5">
                                      <button onClick={() => { setSelectedResignation(r); setShowResignationDetail(true); }}
                                        className="p-1.5 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors" title="View">
                                        <FaEye className="text-xs" />
                                      </button>
                                      {r.status === 'pending' && (
                                        <button onClick={() => handleResignationWithdraw(r._id)}
                                          className="p-1.5 text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors" title="Withdraw">
                                          <FaUndo className="text-xs" />
                                        </button>
                                      )}
                                    </div>
                                  </td>
                                </motion.tr>
                              );
                            })}
                          </AnimatePresence>
                        </tbody>
                      </table>
                    </div>

                    <div className="sm:hidden divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                      {resignations.map((r) => {
                        const s = resignationStatusStyle(r.status);
                        return (
                          <div key={r._id} className="p-4">
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <h4 className="font-bold text-slate-800 text-sm">Resignation</h4>
                                <span className="text-[10px] font-medium text-slate-500">Submitted: {fmtDate(r.createdAt)}</span>
                              </div>
                              <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 ${s.bg} border ${s.border} rounded-md`}>
                                {s.icon}<span className={`text-[10px] font-bold uppercase ${s.text}`}>{r.status}</span>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-slate-600 mb-3">
                              <div><span className="text-slate-400">LWD:</span> <span className="font-semibold">{fmtDate(r.lastWorkingDate)}</span></div>
                              <div><span className="text-slate-400">Category:</span> <span className="font-semibold">{r.reasonCategory}</span></div>
                            </div>
                            <div className="flex gap-2 pt-3 border-t border-slate-100">
                              <button onClick={() => { setSelectedResignation(r); setShowResignationDetail(true); }}
                                className="flex-1 px-3 py-2 text-xs font-bold text-white bg-indigo-600 rounded-lg flex items-center justify-center gap-1.5 hover:bg-indigo-700">
                                <FaEye className="text-[10px]" /> View
                              </button>
                              {r.status === 'pending' && (
                                <button onClick={() => handleResignationWithdraw(r._id)}
                                  className="px-3 py-2 text-xs font-bold text-white bg-rose-600 rounded-lg flex items-center gap-1.5 hover:bg-rose-700">
                                  <FaUndo className="text-[10px]" /> Withdraw
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </>
            ) : (
              <>
                {/* ═══ EXISTING LETTERS CONTENT (experience/relieving) ═══ */}
                {loading && (
                  <div className="py-14 text-center flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-2 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                    <span className="text-sm font-semibold text-slate-500">Loading your letters...</span>
                  </div>
                )}

                {!loading && error && (
                  <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col items-center gap-3 py-14 text-center">
                    {error.includes('No') ? (
                      <>
                        <FiInbox className="text-5xl text-slate-200" />
                        <p className="text-sm font-bold text-slate-800">
                          No {letterType === 'experience' ? 'Experience' : 'Relieving'} Letters Found
                        </p>
                        <p className="text-xs text-slate-500 max-w-sm">
                          {letterType === 'experience'
                            ? 'If you have completed your employment, please contact HR for your experience letter.'
                            : 'If you have recently left the company, please contact HR for your relieving letter.'}
                        </p>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold mt-1">
                          <FaClock className="text-[10px]" /> Pending from HR
                        </span>
                      </>
                    ) : (
                      <>
                        <FaTimesCircle className="text-4xl text-rose-300" />
                        <p className="text-sm font-bold text-rose-500">{error}</p>
                      </>
                    )}
                  </motion.div>
                )}

                {!loading && !error && letters.length > 0 && (
                  <>
                    <div className="hidden sm:block overflow-x-auto border border-slate-200 rounded-xl">
                      <table className="w-full text-sm text-left">
                        <thead style={{ backgroundColor: '#f8fafc' }} className="border-b border-slate-200">
                          <tr>
                            <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs text-center uppercase tracking-wider w-10">#</th>
                            <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs uppercase tracking-wider">Letter Type</th>
                            <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs uppercase tracking-wider">Employee</th>
                            <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs uppercase tracking-wider">Designation</th>
                            <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs text-center uppercase tracking-wider">
                              {letterType === 'experience' ? 'Employment Period' : 'Relieving Date'}
                            </th>
                            <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs text-center uppercase tracking-wider">Status</th>
                            <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs text-center uppercase tracking-wider">Sent On</th>
                            <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs text-right uppercase tracking-wider">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          <AnimatePresence>
                            {letters.map((letter, index) => {
                              const content = letter.content || {};
                              return (
                                <motion.tr key={letter._id}
                                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: Math.min(index * 0.04, 0.4) }}
                                  className="hover:bg-slate-50/60 transition-all group">
                                  <td className="px-4 py-3 text-center font-bold text-slate-400 text-xs">{index + 1}</td>
                                  <td className="px-4 py-3 whitespace-nowrap">
                                    <div className="flex items-center gap-2">
                                      <div className="w-6 h-6 rounded-md flex items-center justify-center text-[10px] bg-indigo-50 text-indigo-600 font-bold">
                                        {letterType === 'experience' ? '📄' : '📋'}
                                      </div>
                                      <span className="font-bold text-slate-800 capitalize text-xs group-hover:text-indigo-600 transition-colors">
                                        {letterType === 'experience' ? 'Experience' : 'Relieving'}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="px-4 py-3 whitespace-nowrap">
                                    <div className="flex items-center gap-3">
                                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold bg-indigo-50 text-indigo-600">
                                        {(content.employeeName || letter.employeeName || '?').charAt(0).toUpperCase()}
                                      </div>
                                      <div className="flex flex-col">
                                        <span className="font-bold text-slate-800 text-xs">
                                          {content.employeeName || letter.employeeName || '—'}
                                        </span>
                                        <span className="text-[10px] text-slate-500 font-medium">{letter.employeeId || '—'}</span>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="px-4 py-3 whitespace-nowrap">
                                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 border border-slate-200">
                                      {content.designation || '—'}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-center whitespace-nowrap">
                                    <div className="flex flex-col items-center">
                                      <span className="font-semibold text-slate-700 text-xs">
                                        {letterType === 'experience'
                                          ? `${content.joiningDate || '—'} → ${content.relievingDate || '—'}`
                                          : (content.relievingDate || '—')}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="px-4 py-3 text-center whitespace-nowrap">
                                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-200 rounded-md">
                                      <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                                      <span className="text-[10px] font-bold uppercase text-emerald-700">Sent</span>
                                    </div>
                                  </td>
                                  <td className="px-4 py-3 text-center whitespace-nowrap">
                                    <div className="flex flex-col items-center">
                                      <span className="font-semibold text-slate-700 text-xs">
                                        {letter.sentAt ? new Date(letter.sentAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                                      </span>
                                      {letter.sentAt && (
                                        <span className="text-[10px] text-slate-500 font-medium">
                                          {new Date(letter.sentAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}
                                        </span>
                                      )}
                                    </div>
                                  </td>
                                  <td className="px-4 py-3 text-right whitespace-nowrap">
                                    <div className="flex items-center justify-end gap-1.5">
                                      <button onClick={() => handleViewLetter(letter)}
                                        className="p-1.5 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors" title="View letter">
                                        <FaEye className="text-xs" />
                                      </button>
                                      <button onClick={() => { setSelectedLetter(letter); setTimeout(handleDownloadPDF, 100); }}
                                        className="p-1.5 text-purple-600 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors" title="Download PDF">
                                        <FaDownload className="text-xs" />
                                      </button>
                                    </div>
                                  </td>
                                </motion.tr>
                              );
                            })}
                          </AnimatePresence>
                        </tbody>
                      </table>
                    </div>

                    <div className="sm:hidden divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                      {letters.map((letter) => {
                        const content = letter.content || {};
                        return (
                          <div key={letter._id} className="p-4">
                            <div className="flex justify-between items-start mb-3">
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold bg-indigo-50 text-indigo-600">
                                  {(content.employeeName || letter.employeeName || '?').charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <h4 className="font-bold text-slate-800 text-sm">
                                    {content.employeeName || letter.employeeName || '—'}
                                  </h4>
                                  <span className="text-[10px] font-medium text-slate-500">{letter.employeeId || '—'} · {content.designation || '—'}</span>
                                </div>
                              </div>
                              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-200 rounded-md">
                                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                                <span className="text-[10px] font-bold text-emerald-700">SENT</span>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-slate-600 mb-3">
                              <div>
                                <span className="text-slate-400">{letterType === 'experience' ? 'From:' : 'Relieved:'}</span>{' '}
                                <span className="font-semibold">
                                  {letterType === 'experience' ? (content.joiningDate || '—') : (content.relievingDate || '—')}
                                </span>
                              </div>
                              {letterType === 'experience' && (
                                <div>
                                  <span className="text-slate-400">To:</span>{' '}
                                  <span className="font-semibold">{content.relievingDate || '—'}</span>
                                </div>
                              )}
                              {letter.sentAt && (
                                <div className="col-span-2 flex items-center gap-1 text-slate-500 font-medium text-[10px]">
                                  <FaCalendarAlt className="text-[9px]" />
                                  Sent {new Date(letter.sentAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                </div>
                              )}
                            </div>

                            <div className="flex gap-2 pt-3 border-t border-slate-100">
                              <button onClick={() => handleViewLetter(letter)}
                                className="flex-1 px-3 py-2 text-xs font-bold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center gap-1.5">
                                <FaEye className="text-[10px]" /> View
                              </button>
                              <button onClick={() => { setSelectedLetter(letter); setTimeout(handleDownloadPDF, 100); }}
                                className="px-3 py-2 text-xs font-bold text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-1.5">
                                <FaDownload className="text-[10px]" /> PDF
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between gap-2 px-1 pt-4 text-xs font-medium text-slate-500">
                      <span>
                        Showing <span className="text-slate-800 font-bold">{letters.length}</span>{' '}
                        {letterType} {letters.length === 1 ? 'letter' : 'letters'}
                      </span>
                      <span className="flex items-center gap-1 text-emerald-600 font-bold">
                        <FaCheckCircle className="text-[10px]" /> All verified &amp; sent
                      </span>
                    </div>
                  </>
                )}

                {!loading && !error && letters.length === 0 && (
                  <div className="py-14 text-center">
                    <FiInbox className="text-5xl text-slate-200 mx-auto mb-3" />
                    <p className="text-sm font-bold text-slate-800">
                      No {letterType === 'experience' ? 'Experience' : 'Relieving'} Letters Yet
                    </p>
                    <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                      {letterType === 'experience'
                        ? 'Contact HR to issue your experience letter after completing employment.'
                        : 'Contact HR to issue your relieving letter after your last working day.'}
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── Letter View Modal ── */}
      <AnimatePresence>
        {showLetterModal && selectedLetter && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="flex items-center justify-center min-h-screen p-4">
              <motion.div initial={{ opacity: 0, scale: 0.96, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 16 }}
                className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-white z-10 px-6 py-4 border-b border-slate-200 rounded-t-2xl flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                      <FaFileAlt className="text-indigo-600" />
                      {letterType === 'experience' ? 'Experience Letter' : 'Relieving Letter'}
                    </h3>
                    <p className="text-sm text-slate-500">{selectedLetter.employeeName} — {selectedLetter.employeeId}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button onClick={handleDownloadPDF}
                      className="px-3 py-1.5 text-xs font-bold text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-1.5 shadow-sm">
                      <FaDownload size={10} /> PDF
                    </button>
                    <button onClick={handlePrint}
                      className="px-3 py-1.5 text-xs font-bold text-white bg-slate-600 rounded-lg hover:bg-slate-700 transition-colors flex items-center gap-1.5 shadow-sm">
                      <FaPrint size={10} /> Print
                    </button>
                    <button onClick={handleCloseModal} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                      <FaTimes className="text-slate-500" />
                    </button>
                  </div>
                </div>

                <div className="p-6">
                  {letterType === 'experience'
                    ? <ExperienceLetterTemplate data={selectedLetter} />
                    : <RelievingLetterTemplate data={selectedLetter} />}
                </div>

                <div className="sticky bottom-0 bg-slate-50 px-6 py-3 border-t border-slate-200 rounded-b-2xl flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <FaCheckCircle className="text-emerald-500" />
                      Status: <span className="font-bold text-emerald-600 uppercase">Sent</span>
                    </span>
                    {selectedLetter.sentAt && (
                      <span className="flex items-center gap-1">
                        <FaCalendarAlt className="text-slate-400 text-[10px]" />
                        {new Date(selectedLetter.sentAt).toLocaleString('en-IN', {
                          day: '2-digit', month: 'short', year: 'numeric',
                          hour: '2-digit', minute: '2-digit', hour12: true
                        })}
                      </span>
                    )}
                  </div>
                  <button onClick={handleCloseModal}
                    className="px-4 py-1.5 text-xs font-bold text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-1.5 shadow-sm">
                    <FaArrowLeft size={10} /> Close
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Resignation Detail Modal ── */}
      <AnimatePresence>
        {showResignationDetail && selectedResignation && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="flex items-center justify-center min-h-screen p-4">
              <motion.div initial={{ opacity: 0, scale: 0.96, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 16 }}
                className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-white z-10 px-6 py-4 border-b border-slate-200 rounded-t-2xl flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <FaFileAlt className="text-indigo-600" />Resignation Details
                    </h3>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">{selectedResignation.employeeName} — {selectedResignation.employeeId}</p>
                  </div>
                  <button onClick={() => setShowResignationDetail(false)} className="p-2 hover:bg-slate-100 rounded-lg">
                    <FaTimes className="text-slate-500" />
                  </button>
                </div>
                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div><p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">Resignation Date</p><p className="text-sm font-semibold text-slate-800">{fmtDate(selectedResignation.resignationDate)}</p></div>
                    <div><p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">Last Working Date</p><p className="text-sm font-semibold text-slate-800">{fmtDate(selectedResignation.lastWorkingDate)}</p></div>
                    <div><p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">Notice Period</p><p className="text-sm font-semibold text-slate-800">{selectedResignation.noticePeriodDays} days</p></div>
                    <div><p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">Category</p><p className="text-sm font-semibold text-slate-800">{selectedResignation.reasonCategory}</p></div>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">Reason</p>
                    <p className="text-sm font-medium text-slate-700 whitespace-pre-line bg-slate-50 p-3 rounded-lg border border-slate-200">{selectedResignation.reason}</p>
                  </div>
                  {selectedResignation.comments && (
                    <div>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">Comments</p>
                      <p className="text-sm font-medium text-slate-700 whitespace-pre-line bg-slate-50 p-3 rounded-lg border border-slate-200">{selectedResignation.comments}</p>
                    </div>
                  )}
                  {selectedResignation.isShortNotice && (
                    <div className="bg-rose-50 border border-rose-200 rounded-lg p-3">
                      <p className="text-xs font-bold text-rose-700">⚠️ Short Notice by {selectedResignation.shortNoticeDays} days</p>
                    </div>
                  )}
                  {selectedResignation.status === 'rejected' && selectedResignation.rejectedReason && (
                    <div className="bg-rose-50 border border-rose-200 rounded-lg p-3">
                      <p className="text-xs font-bold text-rose-700 mb-1">Rejected Reason:</p>
                      <p className="text-sm font-medium text-rose-700">{selectedResignation.rejectedReason}</p>
                    </div>
                  )}
                  {selectedResignation.adminRemark && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <p className="text-xs font-bold text-blue-700 mb-1">Admin Remark:</p>
                      <p className="text-sm font-medium text-blue-700">{selectedResignation.adminRemark}</p>
                    </div>
                  )}
                </div>
                <div className="sticky bottom-0 bg-slate-50 px-6 py-3 border-t border-slate-200 rounded-b-2xl flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {resignationStatusStyle(selectedResignation.status).icon}
                    <span className={`text-xs font-bold uppercase ${resignationStatusStyle(selectedResignation.status).text}`}>
                      {selectedResignation.status}
                    </span>
                  </div>
                  <button onClick={() => setShowResignationDetail(false)}
                    className="px-4 py-1.5 text-xs font-bold text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 flex items-center gap-1.5 shadow-sm">
                    <FaArrowLeft size={10} /> Close
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>

      <style>{`
        @media print {
          .emp-dash__header, .emp-dash__card { display: none !important; }
        }
      `}</style>
    </div>
  );
};

export default RelievingLetters;