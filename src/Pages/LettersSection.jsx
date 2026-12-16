import React, { useState, useEffect, useRef } from 'react';
import logo from "../Images/company-stamp-1780465131172.png";
import New from "../Images/Timelyhealth logo.png";
import { motion, AnimatePresence } from 'framer-motion';

import axios from 'axios';
import {
    FaUser, FaBuilding, FaCalendarAlt, FaDownload, FaEdit, FaSave,
    FaTimes, FaSpinner, FaPrint, FaSearch, FaFileAlt, FaPaperPlane,
    FaEye, FaArrowLeft, FaPhone, FaEnvelope, FaGlobe, FaFilter,
    FaCheckCircle, FaClock, FaCheck, FaBan, FaUndo, FaTrash
} from 'react-icons/fa';
import { FiFileText, FiCalendar, FiUsers, FiSend, FiInbox, FiXCircle, FiChevronLeft, FiChevronRight, FiActivity } from 'react-icons/fi';
import { API_BASE_URL } from '../config';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import "../index.css";

const LettersSection = () => {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [letterType, setLetterType] = useState('experience');
    const [isEditing, setIsEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [sending, setSending] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [currentLetterMeta, setCurrentLetterMeta] = useState(null);
    const [employeeLetters, setEmployeeLetters] = useState([]);
    const [viewingLetter, setViewingLetter] = useState(null);
    const [showSentLetterView, setShowSentLetterView] = useState(false);

    // ── PAGINATION STATES ──
    const [empPage, setEmpPage] = useState(1);
    const [resPage, setResPage] = useState(1);
    const [globalPage, setGlobalPage] = useState(1);
    const itemsPerPage = 8;

    // ── GLOBAL SENT LETTERS STATE ──
    const [allSentLetters, setAllSentLetters] = useState([]);
    const [globalSentLoading, setGlobalSentLoading] = useState(false);
    const [showGlobalSent, setShowGlobalSent] = useState(false);

    // ── RESIGNATION STATE ──
    const [resignations, setResignations] = useState([]);
    const [resignationLoading, setResignationLoading] = useState(false);
    const [resignationFilter, setResignationFilter] = useState('all');
    const [selectedResignation, setSelectedResignation] = useState(null);
    const [showResignationDetail, setShowResignationDetail] = useState(false);
    const [showResignationAction, setShowResignationAction] = useState(false);
    const [resignationAction, setResignationAction] = useState('approved');
    const [resignationActionLoading, setResignationActionLoading] = useState(false);

    const [letterData, setLetterData] = useState({
        employeeName: '',
        employeeId: '',
        designation: '',
        department: '',
        employeeLocation: 'Hyderabad',
        gender: 'male',
        companyName: 'Timely Healthtech Private Limited',
        joiningDate: '',
        relievingDate: '',
        reasonForLeaving: 'to pursue other career opportunities',
        date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' }),
        managerName: 'Saidulu Reddy',
        managerDesignation: 'General Manager',
        companyAddress: 'Madhapur, Hyderabad, India',
        companyPhone: '+91 9010481048',
        companyEmail: 'hello@timelyhealth.in',
        companyWebsite: 'www.timelyhealth.in',
        signature: '',
        employeeSignature: '',
        experienceBody: '',
        relievingBody: '',
    });

    const letterRef = useRef(null);
    const viewLetterRef = useRef(null);

    useEffect(() => { fetchEmployees(); }, []);

    useEffect(() => {
        if (letterType === 'resignation') {
            fetchAllResignations();
        }
    }, [letterType]);

    useEffect(() => {
        if (!selectedEmployee) return;
        loadLetterForEmployee(selectedEmployee, letterType);
    }, [selectedEmployee, letterType]);

    useEffect(() => {
        if (!selectedEmployee) { setEmployeeLetters([]); return; }
        loadEmployeeLetters(selectedEmployee);
    }, [selectedEmployee]);

    useEffect(() => { setEmpPage(1); }, [searchTerm]);
    useEffect(() => { setResPage(1); }, [searchTerm, resignationFilter]);

    const fetchEmployees = async () => {
        setLoading(true);
        setError('');
        try {
            let response;
            try { response = await axios.get(`${API_BASE_URL}/employees/get-employees`); }
            catch (err) { response = await axios.get(`${API_BASE_URL}/employees/all`); }
            if (response.data.success || Array.isArray(response.data)) {
                const employeesList = Array.isArray(response.data) ? response.data : response.data.data || [];
                setEmployees(employeesList);
            } else { setError('Failed to fetch employees'); }
        } catch (err) {
            console.error('Error fetching employees:', err);
            setError('Failed to load employees. Please try again.');
        } finally { setLoading(false); }
    };

    // ✅ UPDATED API ENDPOINT
    const fetchAllSentLetters = async () => {
        setGlobalSentLoading(true);
        try {
            const response = await axios.get(`${API_BASE_URL}/employees/admin-letters/getallletters`);
            if (response.data?.success) {
                setAllSentLetters(response.data.data || []);
            }
        } catch (err) {
            console.error('Error fetching all sent letters:', err);
            // Fallback: Try old endpoint just in case
            try {
                const fallbackRes = await axios.get(`${API_BASE_URL}/employees/admin-letters/all-sent`);
                if (fallbackRes.data?.success) setAllSentLetters(fallbackRes.data.data || []);
            } catch (fallbackErr) {
                console.error('Fallback error:', fallbackErr);
            }
        } finally {
            setGlobalSentLoading(false);
        }
    };

    useEffect(() => {
        if (showGlobalSent) {
            fetchAllSentLetters();
            setGlobalPage(1);
        }
    }, [showGlobalSent]);

    const handleViewGlobalLetter = (letter) => {
        setViewingLetter(letter);
        setShowSentLetterView(true);
    };

    const fetchAllResignations = async () => {
        setResignationLoading(true);
        setError('');
        try {
            const res = await axios.get(`${API_BASE_URL}/employees/all-resignations`);
            if (res.data?.success) {
                setResignations(res.data.data || []);
            }
        } catch (err) {
            console.error('Error fetching resignations:', err);
            setError('Failed to fetch resignations.');
        } finally {
            setResignationLoading(false);
        }
    };

    const openResignationActionModal = (r, type) => {
        setSelectedResignation(r);
        setResignationAction(type);
        setShowResignationAction(true);
    };

    const handleResignationAction = async () => {
        if (!selectedResignation) return;

        setResignationActionLoading(true);
        try {
            const payload = {
                status: resignationAction,
                approvedBy: 'Admin',
                rejectedReason: '',
                adminRemark: '',
            };

            const res = await axios.put(
                `${API_BASE_URL}/employees/update-resignation/${selectedResignation._id}`,
                payload
            );

            if (res.data?.success) {
                setSuccessMessage(`✅ Resignation ${resignationAction} successfully!`);
                setShowResignationAction(false);
                setShowResignationDetail(false);

                if (resignationAction === 'approved') {
                    const empId = selectedResignation.employeeId;
                    const empObjId = selectedResignation.employeeObjectId;

                    const matchedEmp = employees.find(
                        (e) => e.employeeId === empId || e._id === empObjId
                    );

                    if (matchedEmp) {
                        setLetterType('relieving');
                        setSelectedEmployee(matchedEmp);
                        setIsEditing(false);
                        setShowSentLetterView(false);
                        setViewingLetter(null);
                    } else {
                        setLetterType('relieving');
                        setSelectedEmployee({
                            _id: empObjId || selectedResignation._id,
                            employeeId: empId,
                            name: selectedResignation.employeeName,
                            department: selectedResignation.department,
                            role: selectedResignation.designation,
                            designation: selectedResignation.designation,
                            email: selectedResignation.email,
                            joinDate: selectedResignation.joiningDate,
                            relievingDate: selectedResignation.lastWorkingDate,
                            gender: 'male',
                        });
                        setIsEditing(false);
                        setShowSentLetterView(false);
                        setViewingLetter(null);
                    }
                }

                setSelectedResignation(null);
                fetchAllResignations();
                setTimeout(() => setSuccessMessage(''), 4000);
            }
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || `Failed to ${resignationAction}.`);
            setTimeout(() => setError(''), 4000);
        } finally {
            setResignationActionLoading(false);
        }
    };

    const resignationStatusStyle = (status) => {
        switch (status) {
            case 'pending': return { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', icon: <FaClock className="text-amber-500" /> };
            case 'approved': return { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200', icon: <FaCheckCircle className="text-green-500" /> };
            case 'rejected': return { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', icon: <FaTimes className="text-red-500" /> };
            case 'withdrawn': return { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200', icon: <FaUndo className="text-gray-500" /> };
            default: return { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200', icon: <FaFileAlt /> };
        }
    };

    const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

    const fmtDateTime = (d) => d ? new Date(d).toLocaleString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit', hour12: true
    }) : '—';

    const filteredResignations = resignations.filter((r) => {
        const matchesSearch =
            r.employeeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.employeeId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.department?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = resignationFilter === 'all' || r.status === resignationFilter;
        return matchesSearch && matchesStatus;
    });

    const filteredEmployees = employees.filter(emp => {
        const searchLower = searchTerm.toLowerCase();
        return (
            emp.name?.toLowerCase().includes(searchLower) ||
            emp.employeeId?.toLowerCase().includes(searchLower) ||
            emp.email?.toLowerCase().includes(searchLower) ||
            emp.role?.toLowerCase().includes(searchLower) ||
            emp.department?.toLowerCase().includes(searchLower)
        );
    });

    // ── PAGINATION LOGIC ──
    const empTotalPages = Math.ceil(filteredEmployees.length / itemsPerPage);
    const empStartIndex = (empPage - 1) * itemsPerPage;
    const currentEmployees = filteredEmployees.slice(empStartIndex, empStartIndex + itemsPerPage);

    const resTotalPages = Math.ceil(filteredResignations.length / itemsPerPage);
    const resStartIndex = (resPage - 1) * itemsPerPage;
    const currentResignations = filteredResignations.slice(resStartIndex, resStartIndex + itemsPerPage);

    const globalTotalPages = Math.ceil(allSentLetters.length / itemsPerPage);
    const globalStartIndex = (globalPage - 1) * itemsPerPage;
    const currentGlobalLetters = allSentLetters.slice(globalStartIndex, globalStartIndex + itemsPerPage);

    // ── STATS CALCULATIONS ──
    const totalSentLetters = allSentLetters.length;
    const experienceLettersCount = allSentLetters.filter(l => l.letterType === 'experience').length;
    const relievingLettersCount = allSentLetters.filter(l => l.letterType === 'relieving').length;
    const totalResignations = resignations.length;

    // ── HELPER FOR PAGINATION CONTROLS ──
    const renderPagination = (currentPage, totalPages, setPage) => {
        if (totalPages <= 1) return null;
        return (
            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 bg-white">
                <span className="text-xs text-slate-500 font-medium">
                    Page <span className="font-bold text-slate-800">{currentPage}</span> of <span className="font-bold text-slate-800">{totalPages}</span>
                </span>
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => setPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors bg-white"
                    >
                        <FiChevronLeft size={14} />
                    </button>
                    {Array.from({ length: totalPages }).map((_, idx) => {
                        const pageNum = idx + 1;
                        if (
                            pageNum === 1 || 
                            pageNum === totalPages || 
                            (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)
                        ) {
                            return (
                                <button
                                    key={pageNum}
                                    onClick={() => setPage(pageNum)}
                                    className={`w-7 h-7 flex items-center justify-center rounded-lg text-xs font-bold transition-colors ${
                                        currentPage === pageNum
                                            ? "bg-indigo-600 text-white shadow-sm"
                                            : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                                    }`}
                                >
                                    {pageNum}
                                </button>
                            );
                        } else if (pageNum === currentPage - 2 || pageNum === currentPage + 2) {
                            return <span key={pageNum} className="text-slate-400 px-1 text-xs">...</span>;
                        }
                        return null;
                    })}
                    <button
                        onClick={() => setPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors bg-white"
                    >
                        <FiChevronRight size={14} />
                    </button>
                </div>
            </div>
        );
    };

    // ═══════════════════════════════════════════════════════════
    // ✅ EXISTING LETTER FUNCTIONS
    // ═══════════════════════════════════════════════════════════
    const getLocationString = (emp) => {
        if (!emp) return 'Hyderabad';
        if (typeof emp.address === 'string' && emp.address.trim()) return emp.address.trim();
        const parts = [emp.addressLine1, emp.city, emp.state, emp.pinCode].filter(p => p && p.trim());
        if (parts.length > 0) return parts.join(', ');
        if (typeof emp.employeeLocation === 'string' && emp.employeeLocation.trim()) return emp.employeeLocation.trim();
        if (emp.city && emp.city.trim()) return emp.city.trim();
        return 'Hyderabad';
    };

    const buildDefaultLetterData = (employee) => {
        const joinDate = employee.joinDate ? new Date(employee.joinDate).toLocaleDateString('en-IN', {
            day: '2-digit', month: 'short', year: 'numeric'
        }) : '';

        let relievingDate = '';
        if (employee.joinDate) {
            const relDate = new Date(employee.joinDate);
            relDate.setFullYear(relDate.getFullYear() + 1);
            if (employee.relievingDate) {
                relievingDate = new Date(employee.relievingDate).toLocaleDateString('en-IN', {
                    day: '2-digit', month: 'short', year: 'numeric'
                });
            } else {
                relievingDate = relDate.toLocaleDateString('en-IN', {
                    day: '2-digit', month: 'short', year: 'numeric'
                });
            }
        }

        const gender = (employee.gender || 'male').toLowerCase();
        const salutation = gender === 'male' ? 'Mr.' : 'Ms.';
        const possessive = gender === 'male' ? 'his' : 'her';

        const defaultExperienceBody = `During ${possessive} tenure with us, ${salutation} ${employee.name || ''} was a valuable member of our ${employee.department || 'Full Stack Development'} team, responsible for developing web applications, managing frontend and backend integration, and delivering efficient technical solutions with strong problem-solving skills.`;
        const defaultRelievingBody = `With reference to your resignation letter, we hereby confirm that your resignation from the post of ${employee.role || employee.designation || ''} at Timely Healthtech Private Limited. Your resignation has been accepted. Your last working day will be ${relievingDate}.`;

        return {
            employeeName: employee.name || '',
            employeeId: employee.employeeId || '',
            designation: employee.role || employee.designation || '',
            employeeLocation: getLocationString(employee),
            gender: employee.gender || 'male',
            department: employee.department || '',
            companyName: 'Timely Healthtech Private Limited',
            joiningDate: joinDate,
            relievingDate: relievingDate,
            reasonForLeaving: 'to pursue other career opportunities',
            date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' }),
            managerName: 'Saidulu Reddy',
            managerDesignation: 'General Manager',
            companyAddress: 'Madhapur, Hyderabad, India',
            companyPhone: '+91 9010481048',
            companyEmail: 'hello@timelyhealth.in',
            companyWebsite: 'www.timelyhealth.in',
            signature: '',
            employeeSignature: '',
            experienceBody: defaultExperienceBody,
            relievingBody: defaultRelievingBody,
        };
    };

    const loadLetterForEmployee = async (employee, currentLetterType) => {
        if (currentLetterType === 'resignation') return;
        const fallbackData = buildDefaultLetterData(employee);
        setLetterData(fallbackData);
        setError('');
        setCurrentLetterMeta(null);
        try {
            const employeeIdentifier = employee?._id || employee?.employeeId;
            const response = await axios.get(`${API_BASE_URL}/employees/admin-letters/${employeeIdentifier}`, {
                params: { letterType: currentLetterType }
            });
            if (response.data?.success && response.data?.data?.content) {
                setCurrentLetterMeta(response.data.data);
                setLetterData(prev => ({
                    ...prev,
                    ...response.data.data.content,
                    employeeLocation: response.data.data.content.employeeLocation || response.data.data.content.location || prev.employeeLocation || fallbackData.employeeLocation,
                    experienceBody: response.data.data.content.experienceBody || prev.experienceBody || fallbackData.experienceBody,
                    relievingBody: response.data.data.content.relievingBody || prev.relievingBody || fallbackData.relievingBody,
                }));
            }
        } catch (err) { console.error('Error loading saved letter:', err); }
    };

    const loadEmployeeLetters = async (employee) => {
        try {
            const employeeIdentifier = employee?._id || employee?.employeeId;
            const response = await axios.get(`${API_BASE_URL}/employees/admin-letters/${employeeIdentifier}`);
            if (response.data?.success) setEmployeeLetters(response.data.data || []);
        } catch (err) { console.error('Error loading employee letters:', err); }
    };

    const handleEmployeeSelect = (employee) => {
        if (selectedEmployee?._id === employee._id) {
            setSelectedEmployee(null);
            setLetterData({});
            setCurrentLetterMeta(null);
            setEmployeeLetters([]);
            setIsEditing(false);
            setShowSentLetterView(false);
            setViewingLetter(null);
        } else {
            setSelectedEmployee(employee);
            setIsEditing(false);
            setShowSentLetterView(false);
            setViewingLetter(null);
        }
    };

    const handleViewExistingLetter = async (letter) => {
        if (!letter) return;
        try {
            if (letter.content) { setViewingLetter(letter); setShowSentLetterView(true); return; }
            const employeeIdentifier = selectedEmployee?._id || selectedEmployee?.employeeId;
            const response = await axios.get(`${API_BASE_URL}/employees/admin-letters/${employeeIdentifier}/${letter._id}`);
            if (response.data?.success && response.data?.data) {
                setViewingLetter(response.data.data);
                setShowSentLetterView(true);
            } else {
                setError('Failed to load letter details');
                setTimeout(() => setError(''), 3000);
            }
        } catch (err) {
            console.error('Error fetching letter:', err);
            setError(err.response?.data?.message || 'Failed to load letter');
            setTimeout(() => setError(''), 3000);
        }
    };

    const handleCloseSentLetterView = () => { setShowSentLetterView(false); setViewingLetter(null); };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setLetterData(prev => ({ ...prev, [name]: value }));
    };

    const generateLetterPDFBlob = async (ref) => {
        const targetRef = ref || letterRef;
        if (!targetRef.current) return null;

        const original = targetRef.current;
        const clone = original.cloneNode(true);
        clone.setAttribute('data-letter-capture', 'true');
        clone.style.position = 'fixed';
        clone.style.left = '-99999px';
        clone.style.top = '0';
        clone.style.width = (original.offsetWidth || 896) + 'px';
        clone.style.height = 'auto';
        clone.style.maxHeight = 'none';
        clone.style.overflow = 'visible';
        clone.style.zIndex = '-1';
        clone.style.background = '#ffffff';
        clone.style.margin = '0';
        clone.style.padding = '40px';
        clone.style.borderRadius = '0';
        clone.style.boxShadow = 'none';

        document.body.appendChild(clone);

        try {
            await new Promise(r => setTimeout(r, 100));
            const fullWidth = clone.scrollWidth;
            const fullHeight = clone.scrollHeight;

            const canvas = await html2canvas(clone, {
                scale: 2, useCORS: true, allowTaint: true, logging: false,
                backgroundColor: '#ffffff', width: fullWidth, height: fullHeight,
                windowWidth: fullWidth, windowHeight: fullHeight, scrollX: 0, scrollY: 0
            });

            const imgData = canvas.toDataURL('image/jpeg', 0.85);
            const pdf = new jsPDF('p', 'mm', 'a4', { compress: true });
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const imgAspect = canvas.width / canvas.height;
            const pageAspect = pdfWidth / pdfHeight;

            let finalWidth, finalHeight;
            if (imgAspect > pageAspect) {
                finalWidth = pdfWidth;
                finalHeight = pdfWidth / imgAspect;
            } else {
                finalHeight = pdfHeight;
                finalWidth = pdfHeight * imgAspect;
            }

            const xOffset = (pdfWidth - finalWidth) / 2;
            pdf.addImage(imgData, 'JPEG', xOffset, 0, finalWidth, finalHeight);
            return pdf.output('blob');
        } catch (err) {
            console.error('❌ [PDF GEN] Error:', err);
            return null;
        } finally {
            if (clone.parentNode) document.body.removeChild(clone);
        }
    };

    const handleSaveLetter = async () => {
        if (!selectedEmployee) return;
        setSaving(true);
        setError('');
        try {
            const pdfBlob = await generateLetterPDFBlob(letterRef);
            const formData = new FormData();
            formData.append('employeeId', selectedEmployee?._id || selectedEmployee?.employeeId);
            formData.append('employeeName', letterData.employeeName || '');
            formData.append('letterType', letterType);
            formData.append('content', JSON.stringify(letterData));

            if (pdfBlob) {
                const safeName = `${letterType}-letter-${selectedEmployee?.employeeId || 'emp'}-${Date.now()}.pdf`;
                formData.append('letterPdf', pdfBlob, safeName);
            }

            const response = await axios.post(
                `${API_BASE_URL}/employees/admin-letters`,
                formData,
                { headers: { 'Content-Type': 'multipart/form-data' } }
            );

            if (response.data?.data) setCurrentLetterMeta(response.data.data);
            await loadEmployeeLetters(selectedEmployee);
            setSuccessMessage('✅ Letter draft saved successfully!');
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (err) {
            console.error('❌ [SAVE] Error:', err);
            setError(err.response?.data?.message || 'Failed to save letter');
            setTimeout(() => setError(''), 3000);
        } finally {
            setSaving(false);
        }
    };

    const handleSendLetter = async () => {
        if (!selectedEmployee) return;
        setSending(true);
        setError('');
        try {
            const pdfBlob = await generateLetterPDFBlob(letterRef);
            const formData = new FormData();
            formData.append('employeeId', selectedEmployee?._id || selectedEmployee?.employeeId);
            formData.append('employeeName', letterData.employeeName || '');
            formData.append('letterType', letterType);
            formData.append('content', JSON.stringify(letterData));

            if (pdfBlob) {
                const safeName = `${letterType}-letter-${selectedEmployee?.employeeId || 'emp'}-${Date.now()}.pdf`;
                formData.append('letterPdf', pdfBlob, safeName);
            }

            const response = await axios.post(
                `${API_BASE_URL}/employees/admin-letters/send`,
                formData,
                { headers: { 'Content-Type': 'multipart/form-data' } }
            );

            if (response.data?.data) setCurrentLetterMeta(response.data.data);
            await loadEmployeeLetters(selectedEmployee);
            setSuccessMessage('✅ Letter sent successfully!');
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (err) {
            console.error('❌ [SEND] Error:', err);
            setError(err.response?.data?.message || 'Failed to send letter');
            setTimeout(() => setError(''), 3000);
        } finally {
            setSending(false);
        }
    };

    const handleDownloadPDF = async (ref, filename) => {
        const targetRef = ref || letterRef;
        if (!targetRef.current) return;
        try {
            const pdfBlob = await generateLetterPDFBlob(targetRef);
            if (!pdfBlob) {
                setError('Failed to generate PDF');
                setTimeout(() => setError(''), 3000);
                return;
            }
            const url = URL.createObjectURL(pdfBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${filename || 'letter'}.pdf`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (err) {
            console.error('Error generating PDF:', err);
            setError('Failed to generate PDF');
            setTimeout(() => setError(''), 3000);
        }
    };

    const handlePrint = () => window.print();

    const sentLetters = employeeLetters.filter(letter => letter.status === 'sent');

    // ═══════════════════════════════════════════════════════════
    // ✅ TEMPLATES
    // ═══════════════════════════════════════════════════════════
    const ExperienceLetter = ({ data: rawData, innerRef: elRef }) => {
        const cleanCompanyName = (name) => {
            if (!name) return 'Timely Healthtech Private Limited';
            const trimmed = name.trim();
            if (['Timely Health Tech Pvt Ltd.', 'Timely Health Tech Pvt. Ltd.', 'Timely Healthtech Private Limited.', 'Timely Health Tech Pvt Ltd', 'Timely Health Tech Pvt. Ltd'].includes(trimmed)) {
                return 'Timely Healthtech Private Limited';
            }
            return trimmed;
        };
        const cleanBodyText = (text) => {
            if (!text) return '';
            return text
                .replace(/Timely Health Tech Pvt\.? Ltd\.?/g, 'Timely Healthtech Private Limited')
                .replace(/Timely Healthtech Private Limited\./g, 'Timely Healthtech Private Limited');
        };
        const data = { ...rawData, companyName: cleanCompanyName(rawData.companyName), experienceBody: cleanBodyText(rawData.experienceBody), relievingBody: cleanBodyText(rawData.relievingBody) };
        const gender = (data.gender || 'male').toLowerCase();
        const pronoun = gender === 'male' ? 'he' : 'she';
        const pronounCap = gender === 'male' ? 'He' : 'She';
        const possessive = gender === 'male' ? 'his' : 'her';
        const salutation = gender === 'male' ? 'Mr.' : 'Ms.';
        return (
            <div ref={elRef} data-letter-capture="true" className="relative bg-white p-10 rounded-lg shadow-lg max-w-4xl mx-auto flex flex-col"
                style={{ fontFamily: 'Times New Roman, serif', lineHeight: '1.6', minHeight: '1056px', overflow: 'visible' }}>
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
                    <p className="text-sm text-gray-700">Date: <span className="font-semibold">{data.date}</span></p>
                    <p className="text-sm text-gray-700">Place: <span className="font-semibold">Hyderabad</span></p>
                </div>
                <div className="mb-6">
                    <p className="text-gray-700 mb-3">To,</p>
                    <div className="ml-4">
                        <p className="font-semibold text-gray-800">{salutation} {data.employeeName}</p>
                        <p className="text-gray-700">EMP ID: {data.employeeId}</p>
                        <p className="text-gray-700">{data.designation}</p>
                        <p className="text-gray-700">{data.companyName}</p>
                        <p className="text-gray-700">Address: {data.employeeLocation || data.location || 'Hyderabad'}</p>
                    </div>
                </div>
                <div className="mb-6">
                    <p className="font-bold text-xl text-gray-800 tracking-wide text-center">TO WHOM IT MAY CONCERN</p>
                </div>
                <div className="mb-6 text-justify">
                    <p className="mb-4 text-gray-700">
                        This is to certify that <span className="font-semibold">{salutation} {data.employeeName}</span> (Employee ID: <span className="font-semibold">{data.employeeId}</span>) was employed with <span className="font-semibold">{data.companyName}</span> as a <span className="font-semibold">{data.designation}</span> from <span className="font-semibold">{data.joiningDate}</span> to <span className="font-semibold">{data.relievingDate}</span>.
                    </p>
                    <p className="mb-4 text-gray-700 whitespace-pre-line">
                        {data.experienceBody || `During ${possessive} tenure with us, ${salutation} ${data.employeeName} was a valuable member of our ${data.department || 'Full Stack Development'} team.`}
                    </p>
                    <p className="mb-4 text-gray-700">
                        <span className="font-semibold">{salutation} {data.employeeName}</span> is a dedicated professional who maintains a positive attitude and works well in a team environment. {pronounCap} is leaving the company of {possessive} own accord to pursue other career opportunities.
                    </p>
                    <p className="mb-4 text-gray-700">
                        We thank {pronoun} for {possessive} contributions to the organization and wish {pronoun} every success in {possessive} future professional and personal endeavors.
                    </p>
                </div>
                <div className="mt-10">
                    <div className="flex justify-between items-start gap-8">
                        <div className="flex-1">
                            <p className="text-sm text-gray-600 mb-2">Employee Signature:</p>
                            <div className="flex items-center gap-4">
                                <div className="border-b border-gray-400 w-48 h-8"></div>
                            </div>
                        </div>
                        <div className="flex-1 text-right">
                            <div className="relative inline-block">
                                <p className="font-semibold text-lg text-gray-800">{data.managerName}</p>
                                <p className="text-gray-700 mt-1">{data.managerDesignation}</p>
                                <div className="absolute -top-12 stamp_imp">
                                    <img src={logo} alt="Company Stamp" className="w-20 h-17 opacity-80" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="mt-auto pt-6 border-t border-gray-300">
                    <div className="text-center text-sm text-gray-600">
                        <h2 className="text-2xl font-bold text-gray-800 tracking-wide mb-1">{data.companyName || 'Timely Healthtech Private Limited'}</h2>
                        <p className="font-semibold text-gray-700 mb-2">Flat No: 301, 3rd Floor, Sri Sai Balaji Avenue, Arunodaya Colony, Madhapur, Hyderabad</p>
                        <div className="flex justify-center items-center gap-4 text-xs font-medium text-gray-700">
                            <span>Email: {data.companyEmail || 'hello@timelyhealth.in'}</span>
                            <span>|</span>
                            <span>Mobile: {data.companyPhone || '+91 9010481048'}</span>
                            <span>|</span>
                            <span>Website: {data.companyWebsite || 'www.timelyhealth.in'}</span>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const RelievingLetter = ({ data: rawData, innerRef: elRef }) => {
        const cleanCompanyName = (name) => {
            if (!name) return 'Timely Healthtech Private Limited';
            const trimmed = name.trim();
            if (['Timely Health Tech Pvt Ltd.', 'Timely Health Tech Pvt. Ltd.', 'Timely Healthtech Private Limited.', 'Timely Health Tech Pvt Ltd', 'Timely Health Tech Pvt. Ltd'].includes(trimmed)) {
                return 'Timely Healthtech Private Limited';
            }
            return trimmed;
        };
        const cleanBodyText = (text) => {
            if (!text) return '';
            return text
                .replace(/Timely Health Tech Pvt\.? Ltd\.?/g, 'Timely Healthtech Private Limited')
                .replace(/Timely Healthtech Private Limited\./g, 'Timely Healthtech Private Limited');
        };
        const data = { ...rawData, companyName: cleanCompanyName(rawData.companyName), experienceBody: cleanBodyText(rawData.experienceBody), relievingBody: cleanBodyText(rawData.relievingBody) };
        const gender = (data.gender || 'male').toLowerCase();
        const salutation = gender === 'male' ? 'Mr.' : 'Ms.';
        return (
            <div ref={elRef} data-letter-capture="true" className="relative bg-white p-10 rounded-lg shadow-lg max-w-4xl mx-auto flex flex-col"
                style={{ fontFamily: 'Times New Roman, serif', lineHeight: '1.6', minHeight: '1056px', overflow: 'visible' }}>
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
                    <p className="text-sm text-gray-700">Date: <span className="font-semibold">{data.date}</span></p>
                    <p className="text-sm text-gray-700">Place: <span className="font-semibold">Hyderabad</span></p>
                </div>
                <div className="mb-6">
                    <p className="text-gray-700 mb-3">To,</p>
                    <div className="ml-4">
                        <p className="font-semibold text-gray-800">{salutation} {data.employeeName}</p>
                        <p className="text-gray-700">EMP ID: {data.employeeId}</p>
                        <p className="text-gray-700">{data.designation}</p>
                        <p className="text-gray-700">{data.companyName}</p>
                        <p className="text-gray-700">Address: {data.employeeLocation || data.location || 'Hyderabad'}</p>
                    </div>
                </div>
                <div className="mb-6">
                    <p className="text-gray-700">Dear <span className="font-semibold">{salutation} {data.employeeName}</span>,</p>
                </div>
                <div className="mb-6 text-justify">
                    <p className="mb-4 text-gray-700 whitespace-pre-line">
                        {data.relievingBody || `With reference to your resignation letter, we hereby confirm that your resignation from the post of ${data.designation} at ${data.companyName} Your resignation has been accepted. Your last working day will be ${data.relievingDate}.`}
                    </p>
                    <p className="mb-4 text-gray-700">We certify that your service record with the company is as follows:</p>
                    <div className="mb-4 ml-6">
                        <p className="text-gray-700">Joining Date: <span className="font-semibold">{data.joiningDate}</span></p>
                        <p className="text-gray-700">Leaving Date: <span className="font-semibold">{data.relievingDate}</span></p>
                    </div>
                    <p className="mb-4 text-gray-700">We further certify that your full and final settlement has been cleared and there are no dues pending from your end.</p>
                    <p className="mb-4 text-gray-700">We wish you all the best in your future endeavors.</p>
                </div>
                <div className="mt-10">
                    <div className="flex justify-between items-start gap-8">
                        <div className="flex-1">
                            <p className="text-sm text-gray-600 mb-2">Employee Signature:</p>
                            <div className="flex items-center gap-4">
                                <div className="border-b border-gray-400 w-48 h-8"></div>
                            </div>
                        </div>
                        <div className="flex-1 text-right">
                            <div className="relative inline-block">
                                <p className="font-semibold text-lg text-gray-800">{data.managerName}</p>
                                <p className="text-gray-700 mt-1">{data.managerDesignation}</p>
                                <div className="absolute -top-12 stamp_imp">
                                    <img src={logo} alt="Company Stamp" className="w-20 h-17 opacity-80" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="mt-auto pt-6 border-t border-gray-300">
                    <div className="text-center text-sm text-gray-600">
                        <h2 className="text-2xl font-bold text-gray-800 tracking-wide mb-1">{data.companyName || 'Timely Healthtech Private Limited'}</h2>
                        <p className="font-semibold text-gray-700 mb-2">Flat No: 301, 3rd Floor, Sri Sai Balaji Avenue, Arunodaya Colony, Madhapur, Hyderabad</p>
                        <div className="flex justify-center items-center gap-4 text-xs font-medium text-gray-700">
                            <span>Email: {data.companyEmail || 'hello@timelyhealth.in'}</span>
                            <span>|</span>
                            <span>Mobile: {data.companyPhone || '+91 9010481048'}</span>
                            <span>|</span>
                            <span>Website: {data.companyWebsite || 'www.timelyhealth.in'}</span>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const SentLetterView = () => {
        if (!viewingLetter) return null;
        const letterDataForView = viewingLetter.content || viewingLetter;
        const isExperience = viewingLetter.letterType === 'experience';
        return (
            <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
                <div className="flex items-center justify-center min-h-screen p-4">
                    <motion.div initial={{ opacity: 0, scale: 0.96, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96, y: 16 }}
                        className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white z-10 px-6 py-4 border-b border-slate-200 rounded-t-2xl flex items-center justify-between">
                            <div>
                                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                                    <FaFileAlt className="text-indigo-600" />
                                    {viewingLetter.letterType === 'experience' ? 'Experience' : 'Relieving'} Letter
                                </h3>
                                <p className="text-sm text-slate-500">{viewingLetter.employeeName} — {viewingLetter.employeeId}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                {viewingLetter.letterPdfUrl ? (
                                    <a href={`${API_BASE_URL.replace('/api', '')}${viewingLetter.letterPdfUrl}`}
                                        target="_blank" rel="noopener noreferrer"
                                        className="px-3 py-1.5 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-1.5 shadow-sm">
                                        <FaDownload className="text-xs" /> PDF
                                    </a>
                                ) : (
                                    <button onClick={() => handleDownloadPDF(viewLetterRef, `${viewingLetter.letterType}-letter-${viewingLetter.employeeName?.replace(/\s/g, '-')}`)}
                                        className="px-3 py-1.5 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-1.5 shadow-sm">
                                        <FaDownload className="text-xs" /> PDF
                                    </button>
                                )}
                                <button onClick={handleCloseSentLetterView} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                                    <FaTimes className="text-slate-500" />
                                </button>
                            </div>
                        </div>
                        <div className="p-6">
                            {isExperience
                                ? <ExperienceLetter data={letterDataForView} innerRef={viewLetterRef} />
                                : <RelievingLetter data={letterDataForView} innerRef={viewLetterRef} />
                            }
                        </div>
                        <div className="sticky bottom-0 bg-slate-50 px-6 py-3 border-t border-slate-200 rounded-b-2xl flex items-center justify-between">
                            <div className="flex items-center gap-4 text-sm text-slate-600">
                                <span>Status: <span className="font-semibold text-green-600">Sent</span></span>
                                {viewingLetter.sentAt && (
                                    <span>Sent on: {new Date(viewingLetter.sentAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}</span>
                                )}
                            </div>
                            <button onClick={handleCloseSentLetterView}
                                className="px-4 py-1.5 text-sm font-semibold text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-1.5 shadow-sm">
                                <FaArrowLeft className="text-xs" /> Close
                            </button>
                        </div>
                    </motion.div>
                </div>
            </div>
        );
    };

    const ResignationDetailModal = () => {
        if (!showResignationDetail || !selectedResignation) return null;
        const r = selectedResignation;
        const s = resignationStatusStyle(r.status);
        return (
            <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
                <div className="flex items-center justify-center min-h-screen p-4">
                    <motion.div initial={{ opacity: 0, scale: 0.96, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96, y: 16 }}
                        className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white z-10 px-6 py-4 border-b border-slate-200 rounded-t-2xl flex items-center justify-between">
                            <div>
                                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                                    <FaFileAlt className="text-indigo-600" /> Resignation Details
                                </h3>
                                <p className="text-sm text-slate-500">{r.employeeName} — {r.employeeId}</p>
                            </div>
                            <button onClick={() => setShowResignationDetail(false)} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                                <FaTimes className="text-slate-500" />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div><p className="text-xs text-slate-500 mb-1">Department</p><p className="text-sm font-semibold text-slate-800">{r.department || '—'}</p></div>
                                <div><p className="text-xs text-slate-500 mb-1">Designation</p><p className="text-sm font-semibold text-slate-800">{r.designation || '—'}</p></div>
                                <div><p className="text-xs text-slate-500 mb-1">Resignation Date</p><p className="text-sm font-semibold text-slate-800">{fmtDate(r.resignationDate)}</p></div>
                                <div><p className="text-xs text-slate-500 mb-1">Last Working Date</p><p className="text-sm font-semibold text-slate-800">{fmtDate(r.lastWorkingDate)}</p></div>
                                <div><p className="text-xs text-slate-500 mb-1">Notice Period</p><p className="text-sm font-semibold text-slate-800">{r.noticePeriodDays} days</p></div>
                                <div><p className="text-xs text-slate-500 mb-1">Category</p><p className="text-sm font-semibold text-slate-800">{r.reasonCategory}</p></div>
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 mb-1">Reason</p>
                                <p className="text-sm text-slate-700 whitespace-pre-line bg-slate-50 p-3 rounded-lg border border-slate-100">{r.reason}</p>
                            </div>
                            {r.comments && (
                                <div>
                                    <p className="text-xs text-slate-500 mb-1">Comments</p>
                                    <p className="text-sm text-slate-700 whitespace-pre-line bg-slate-50 p-3 rounded-lg border border-slate-100">{r.comments}</p>
                                </div>
                            )}
                            {r.isShortNotice && (
                                <div className="bg-rose-50 border border-rose-200 rounded-lg p-3">
                                    <p className="text-xs font-bold text-rose-700">⚠️ Short Notice by {r.shortNoticeDays} days</p>
                                </div>
                            )}

                            {r.status === 'approved' && (
                                <div className="bg-green-50 border border-green-200 rounded-lg p-3 space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs text-green-700 font-semibold">✅ Approved By:</span>
                                        <span className="text-sm font-bold text-green-800">{r.approvedBy || 'Admin'}</span>
                                    </div>
                                    {r.approvedAt && (
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs text-green-700 font-semibold">Approved On:</span>
                                            <span className="text-xs font-semibold text-green-800">{fmtDateTime(r.approvedAt)}</span>
                                        </div>
                                    )}
                                </div>
                            )}

                            {r.status === 'rejected' && r.rejectedReason && (
                                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                                    <p className="text-xs text-red-600 font-semibold mb-1">Rejected Reason:</p>
                                    <p className="text-sm text-red-700">{r.rejectedReason}</p>
                                </div>
                            )}
                            {r.adminRemark && (
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                                    <p className="text-xs text-blue-600 font-semibold mb-1">Admin Remark:</p>
                                    <p className="text-sm text-blue-700">{r.adminRemark}</p>
                                </div>
                            )}
                        </div>
                        <div className="sticky bottom-0 bg-slate-50 px-6 py-3 border-t border-slate-200 rounded-b-2xl flex items-center justify-between flex-wrap gap-2">
                            <div className="flex items-center gap-2">
                                {s.icon}
                                <span className={`text-sm font-semibold uppercase ${s.text}`}>{r.status}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                {r.status === 'pending' && (
                                    <>
                                        <button onClick={() => { setShowResignationDetail(false); openResignationActionModal(r, 'approved'); }}
                                            className="px-3 py-1.5 text-sm font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 flex items-center gap-1.5 shadow-sm">
                                            <FaCheck className="text-xs" /> Approve
                                        </button>
                                        <button onClick={() => { setShowResignationDetail(false); openResignationActionModal(r, 'rejected'); }}
                                            className="px-3 py-1.5 text-sm font-semibold text-white bg-rose-600 rounded-lg hover:bg-rose-700 flex items-center gap-1.5 shadow-sm">
                                            <FaBan className="text-xs" /> Reject
                                        </button>
                                    </>
                                )}
                                <button onClick={() => setShowResignationDetail(false)}
                                    className="px-4 py-1.5 text-sm font-semibold text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 flex items-center gap-1.5 shadow-sm">
                                    <FaArrowLeft className="text-xs" /> Close
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        );
    };

    const ResignationActionModal = () => {
        if (!showResignationAction || !selectedResignation) return null;
        return (
            <div className="fixed inset-0 z-[60] overflow-y-auto bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
                <div className="flex items-center justify-center min-h-screen p-4">
                    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
                        className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
                        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                {resignationAction === 'approved' ? <FaCheckCircle className="text-green-500" /> : <FaTimes className="text-red-500" />}
                                {resignationAction === 'approved' ? 'Approve' : 'Reject'} Resignation
                            </h3>
                            <button onClick={() => setShowResignationAction(false)} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                                <FaTimes className="text-slate-500" />
                            </button>
                        </div>
                        <div className="p-6">
                            <p className="text-sm text-slate-700 text-center">
                                Are you sure you want to <b>{resignationAction}</b> the resignation of{' '}
                                <b>{selectedResignation.employeeName}</b> ({selectedResignation.employeeId})?
                            </p>
                            {resignationAction === 'approved' && (
                                <p className="text-xs text-slate-500 text-center mt-2">
                                    After approval, you'll be redirected to the Relieving Letter.
                                </p>
                            )}
                        </div>
                        <div className="px-6 py-4 bg-slate-50 rounded-b-2xl flex justify-end gap-2">
                            <button onClick={() => setShowResignationAction(false)}
                                className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors">
                                Cancel
                            </button>
                            <button onClick={handleResignationAction} disabled={resignationActionLoading}
                                className={`px-5 py-2 text-xs font-semibold text-white rounded-lg flex items-center gap-2 disabled:opacity-50 shadow-sm transition-colors ${
                                    resignationAction === 'approved' ? 'bg-green-600 hover:bg-green-700' : 'bg-rose-600 hover:bg-rose-700'
                                }`}>
                                {resignationActionLoading ? <FaSpinner className="animate-spin text-[10px]" /> : (resignationAction === 'approved' ? <FaCheck className="text-[10px]" /> : <FaBan className="text-[10px]" />)}
                                {resignationActionLoading ? 'Processing...' : `Yes, ${resignationAction === 'approved' ? 'Approve' : 'Reject'}`}
                            </button>
                        </div>
                    </motion.div>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-[#f8fafc] p-4 sm:p-6 lg:p-8 font-sans text-slate-800">
            <main>
                
                {/* Header & Tabs - Flexbox to keep Tabs on Right */}
                <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                            <FiFileText className="text-xl" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Letters Section</h1>
                            <p className="text-xs font-medium text-slate-500 mt-0.5">Manage Experience, Relieving & Resignations</p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
                        <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
                            {['experience', 'relieving', 'resignation'].map((type) => (
                                <button key={type} onClick={() => setLetterType(type)}
                                    className={`px-3 sm:px-5 py-1.5 text-[11px] sm:text-xs font-bold rounded-lg transition-all capitalize ${
                                        letterType === type ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                    }`}>
                                    {type === 'experience' ? 'Experience' : type === 'relieving' ? 'Relieving' : 'Resignations'}
                                </button>
                            ))}
                        </div>

                        <button
                            onClick={() => setShowGlobalSent(true)}
                            className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-indigo-600 bg-white border border-indigo-200 rounded-xl hover:bg-indigo-50 transition-all whitespace-nowrap shadow-sm"
                        >
                            <FiSend size={12} /> All Sent Letters
                        </button>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-white p-4 rounded-2xl border border-slate-200/60 shadow-sm relative overflow-hidden group">
                        <div className="flex items-center justify-between relative">
                            <div>
                                <p className="text-[11px] font-semibold text-slate-500 mb-1">Total Employees</p>
                                <h3 className="text-2xl font-bold text-slate-900">{employees.length}</h3>
                            </div>
                            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><FiUsers size={18} /></div>
                        </div>
                    </div>

                    <div className="bg-white p-4 rounded-2xl border border-slate-200/60 shadow-sm relative overflow-hidden group">
                        <div className="flex items-center justify-between relative">
                            <div>
                                <p className="text-[11px] font-semibold text-slate-500 mb-1">Experience Letters</p>
                                <h3 className="text-2xl font-bold text-slate-900">{experienceLettersCount}</h3>
                            </div>
                            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><FaFileAlt size={18} /></div>
                        </div>
                    </div>

                    <div className="bg-white p-4 rounded-2xl border border-slate-200/60 shadow-sm relative overflow-hidden group">
                        <div className="flex items-center justify-between relative">
                            <div>
                                <p className="text-[11px] font-semibold text-slate-500 mb-1">Relieving Letters</p>
                                <h3 className="text-2xl font-bold text-slate-900">{relievingLettersCount}</h3>
                            </div>
                            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center"><FaFileAlt size={18} /></div>
                        </div>
                    </div>

                    <div className="bg-white p-4 rounded-2xl border border-slate-200/60 shadow-sm relative overflow-hidden group">
                        <div className="flex items-center justify-between relative">
                            <div>
                                <p className="text-[11px] font-semibold text-slate-500 mb-1">Total Resignations</p>
                                <h3 className="text-2xl font-bold text-slate-900">{totalResignations}</h3>
                            </div>
                            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center"><FiActivity size={18} /></div>
                        </div>
                    </div>
                </div>

                <AnimatePresence>
                    {successMessage && (
                        <motion.div key="success" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                            className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl mb-4 text-sm font-semibold shadow-sm">
                            <FaCheckCircle className="text-emerald-500 shrink-0" />
                            {successMessage}
                        </motion.div>
                    )}
                    {error && (
                        <motion.div key="error" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                            className="flex items-center gap-2 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl mb-4 text-sm font-semibold shadow-sm">
                            <FiXCircle className="text-rose-500 shrink-0" />
                            {error}
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* ═══════════════════════════════════════════════════════ */}
                {/* RESIGNATION TAB */}
                {/* ═══════════════════════════════════════════════════════ */}
                {letterType === 'resignation' ? (
                    <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden mb-6 flex flex-col">
                        <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center bg-white flex-wrap gap-3">
                            <div>
                                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                                    <FiUsers className="text-indigo-600" /> All Resignation Requests
                                </h3>
                                <p className="text-xs text-slate-500 mt-0.5">Review, approve, or reject employee resignations</p>
                            </div>
                            <div className="flex flex-wrap items-center gap-3">
                                <div className="flex bg-slate-50 p-1 rounded-lg border border-slate-200">
                                    {['all', 'pending', 'approved', 'rejected', 'withdrawn'].map((s) => (
                                        <button key={s} onClick={() => setResignationFilter(s)}
                                            className={`px-3 py-1.5 text-[10px] font-bold rounded-md transition-all capitalize ${
                                                resignationFilter === s ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-white'
                                            }`}>
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="p-5">
                            {/* Search */}
                            <div className="relative mb-4 max-w-sm">
                                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400">
                                    <FaSearch className="text-xs" />
                                </span>
                                <input type="text" placeholder="Search by name, ID, department..."
                                    value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-9 pr-3 py-2 text-xs font-medium border border-slate-200 bg-slate-50 text-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" />
                            </div>

                            {resignationLoading ? (
                                <div className="py-14 text-center flex flex-col items-center gap-3">
                                    <div className="w-8 h-8 border-2 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                                    <span className="text-sm font-semibold text-slate-500">Loading resignations...</span>
                                </div>
                            ) : filteredResignations.length === 0 ? (
                                <div className="py-14 text-center">
                                    <FiInbox className="text-5xl text-slate-200 mx-auto mb-3" />
                                    <p className="text-sm font-bold text-slate-800">No Resignations Found</p>
                                    <p className="text-xs text-slate-500 mt-1">Try changing filter or search.</p>
                                </div>
                            ) : (
                                <>
                                    {/* Desktop Table */}
                                    <div className="hidden sm:block overflow-x-auto border border-slate-100 rounded-xl">
                                        <table className="w-full text-sm text-left">
                                            {/* FORCE HEADER COLORS */}
                                            <thead style={{ backgroundColor: '#f8fafc' }} className="border-b border-slate-200">
                                                <tr>
                                                    <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs text-center uppercase tracking-wider w-10">#</th>
                                                    <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs uppercase tracking-wider">Employee</th>
                                                    <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs uppercase tracking-wider">Department</th>
                                                    <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs text-center uppercase tracking-wider">Resign. Date</th>
                                                    <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs text-center uppercase tracking-wider">LWD</th>
                                                    <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs text-center uppercase tracking-wider">Status</th>
                                                    <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs uppercase tracking-wider">Approved / Rejected</th>
                                                    <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs text-right uppercase tracking-wider">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                <AnimatePresence>
                                                    {currentResignations.map((r, i) => {
                                                        const s = resignationStatusStyle(r.status);
                                                        return (
                                                            <motion.tr key={r._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                                                                transition={{ delay: Math.min(i * 0.03, 0.4) }}
                                                                className="hover:bg-slate-50/60 transition-all group">
                                                                <td className="px-4 py-3 text-center font-bold text-slate-400 text-xs">{resStartIndex + i + 1}</td>
                                                                <td className="px-4 py-3 whitespace-nowrap">
                                                                    <div className="flex items-center gap-3">
                                                                        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold bg-indigo-50 text-indigo-600">
                                                                            {(r.employeeName || '?').charAt(0).toUpperCase()}
                                                                        </div>
                                                                        <div className="flex flex-col">
                                                                            <span className="font-bold text-slate-800 text-xs">{r.employeeName || '—'}</span>
                                                                            <span className="text-[10px] text-slate-500 font-medium">{r.employeeId || '—'}</span>
                                                                        </div>
                                                                    </div>
                                                                </td>
                                                                <td className="px-4 py-3 whitespace-nowrap">
                                                                    <div className="flex items-center gap-1.5 text-slate-600 text-xs font-medium">
                                                                        <FaBuilding className="text-[10px]" /> {r.department || '—'}
                                                                    </div>
                                                                </td>
                                                                <td className="px-4 py-3 text-center whitespace-nowrap font-semibold text-slate-700 text-xs">
                                                                    {fmtDate(r.resignationDate)}
                                                                </td>
                                                                <td className="px-4 py-3 text-center whitespace-nowrap font-semibold text-slate-700 text-xs">
                                                                    {fmtDate(r.lastWorkingDate)}
                                                                    {r.isShortNotice && <span className="ml-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-100 text-rose-700">SHORT</span>}
                                                                </td>
                                                                <td className="px-4 py-3 text-center whitespace-nowrap">
                                                                    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 ${s.bg} border ${s.border} rounded-md`}>
                                                                        {s.icon}<span className={`text-[10px] font-bold uppercase ${s.text}`}>{r.status}</span>
                                                                    </div>
                                                                </td>
                                                                <td className="px-4 py-3 whitespace-nowrap">
                                                                    {r.status === 'approved' && r.approvedAt ? (
                                                                        <div className="flex flex-col">
                                                                            <span className="text-[11px] font-bold text-green-700 flex items-center gap-1">
                                                                                <FaCheckCircle className="text-[9px]" /> {r.approvedBy || 'Admin'}
                                                                            </span>
                                                                            <span className="text-[9px] text-slate-500 font-medium">{fmtDateTime(r.approvedAt)}</span>
                                                                        </div>
                                                                    ) : r.status === 'rejected' ? (
                                                                        <div className="flex flex-col">
                                                                            <span className="text-[11px] font-bold text-red-700 flex items-center gap-1">
                                                                                <FaTimes className="text-[9px]" /> Rejected
                                                                            </span>
                                                                        </div>
                                                                    ) : (
                                                                        <span className="text-[10px] text-slate-400 italic">—</span>
                                                                    )}
                                                                </td>
                                                                <td className="px-4 py-3 text-right whitespace-nowrap">
                                                                    <div className="flex items-center justify-end gap-1.5">
                                                                        <button onClick={() => { setSelectedResignation(r); setShowResignationDetail(true); }}
                                                                            className="p-1.5 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors" title="View">
                                                                            <FaEye className="text-xs" />
                                                                        </button>
                                                                        {r.status === 'pending' && (
                                                                            <>
                                                                                <button onClick={() => openResignationActionModal(r, 'approved')}
                                                                                    className="p-1.5 text-green-600 bg-green-50 hover:bg-green-100 rounded-lg transition-colors" title="Approve">
                                                                                    <FaCheck className="text-xs" />
                                                                                </button>
                                                                                <button onClick={() => openResignationActionModal(r, 'rejected')}
                                                                                    className="p-1.5 text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors" title="Reject">
                                                                                    <FaBan className="text-xs" />
                                                                                </button>
                                                                            </>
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

                                    {/* Mobile Cards */}
                                    <div className="sm:hidden divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden bg-white">
                                        {currentResignations.map((r) => {
                                            const s = resignationStatusStyle(r.status);
                                            return (
                                                <div key={r._id} className="p-4">
                                                    <div className="flex justify-between items-start mb-3">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold bg-indigo-50 text-indigo-600">
                                                                {(r.employeeName || '?').charAt(0).toUpperCase()}
                                                            </div>
                                                            <div>
                                                                <h4 className="font-bold text-slate-800 text-sm">{r.employeeName}</h4>
                                                                <span className="text-[10px] text-slate-500 font-medium">{r.employeeId} · {r.department || '—'}</span>
                                                            </div>
                                                        </div>
                                                        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 ${s.bg} border ${s.border} rounded-md`}>
                                                            {s.icon}<span className={`text-[10px] font-bold uppercase ${s.text}`}>{r.status}</span>
                                                        </div>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-slate-600 mb-3">
                                                        <div><span className="text-slate-400">Resign:</span> <span className="font-semibold">{fmtDate(r.resignationDate)}</span></div>
                                                        <div><span className="text-slate-400">LWD:</span> <span className="font-semibold">{fmtDate(r.lastWorkingDate)}</span></div>
                                                    </div>

                                                    <div className="flex gap-2 pt-3 border-t border-slate-100">
                                                        <button onClick={() => { setSelectedResignation(r); setShowResignationDetail(true); }}
                                                            className="flex-1 px-3 py-2 text-xs font-bold text-white bg-indigo-600 rounded-lg flex items-center justify-center gap-1.5 hover:bg-indigo-700 transition-colors">
                                                            <FaEye className="text-[10px]" /> View
                                                        </button>
                                                        {r.status === 'pending' && (
                                                            <>
                                                                <button onClick={() => openResignationActionModal(r, 'approved')}
                                                                    className="px-3 py-2 text-xs font-bold text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors">
                                                                    <FaCheck className="text-[10px]" />
                                                                </button>
                                                                <button onClick={() => openResignationActionModal(r, 'rejected')}
                                                                    className="px-3 py-2 text-xs font-bold text-white bg-rose-600 rounded-lg hover:bg-rose-700 transition-colors">
                                                                    <FaBan className="text-[10px]" />
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Pagination */}
                                    {renderPagination(resPage, resTotalPages, setResPage)}
                                </>
                            )}
                        </div>
                    </div>
                ) : (
                    <>
                        {/* ═══ EXISTING LETTERS UI (experience/relieving) ═══ */}
                        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden mb-6 flex flex-col">
                            <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center bg-white">
                                <div>
                                    <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                                        <FiUsers className="text-indigo-600" /> Select Employee
                                    </h3>
                                    <p className="text-xs text-slate-500 mt-0.5">Search and pick an employee to generate letters</p>
                                </div>
                                {selectedEmployee && (
                                    <button onClick={() => handleEmployeeSelect(selectedEmployee)}
                                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100 transition-colors">
                                        <FaTimes size={10} /> Deselect {selectedEmployee.name.split(' ')[0]}
                                    </button>
                                )}
                            </div>

                            <div className="p-5">
                                <div className="relative mb-4 max-w-sm">
                                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400">
                                        <FaSearch className="text-xs" />
                                    </span>
                                    <input type="text" placeholder="Search by name, ID, email, role..."
                                        value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full pl-9 pr-3 py-2 text-xs font-medium border border-slate-200 bg-slate-50 text-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" />
                                </div>

                                <div className="hidden sm:block overflow-x-auto border border-slate-100 rounded-xl">
                                    <table className="w-full text-sm text-left">
                                        {/* FORCE HEADER COLORS */}
                                        <thead style={{ backgroundColor: '#f8fafc' }} className="border-b border-slate-200">
                                            <tr>
                                                <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs text-center uppercase tracking-wider w-10">#</th>
                                                <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs uppercase tracking-wider">Employee</th>
                                                <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs uppercase tracking-wider">Department</th>
                                                <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs uppercase tracking-wider">Role</th>
                                                <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs text-right uppercase tracking-wider">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {loading ? (
                                                <tr>
                                                    <td colSpan="5" className="py-10 text-center">
                                                        <div className="flex flex-col items-center justify-center gap-3">
                                                            <div className="w-8 h-8 border-2 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                                                            <span className="text-sm font-semibold text-slate-500">Loading employees...</span>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ) : filteredEmployees.length === 0 ? (
                                                <tr>
                                                    <td colSpan="5" className="py-10 text-center text-slate-500 text-sm font-medium">
                                                        {searchTerm ? 'No employees match your search.' : 'No employees available.'}
                                                    </td>
                                                </tr>
                                            ) : (
                                                <AnimatePresence>
                                                    {currentEmployees.map((emp, index) => (
                                                        <motion.tr key={emp._id || emp.employeeId}
                                                            initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                                                            transition={{ delay: Math.min(index * 0.02, 0.4) }}
                                                            className={`hover:bg-slate-50/60 transition-all group cursor-pointer ${selectedEmployee?._id === emp._id ? 'bg-indigo-50/30' : ''}`}
                                                            onClick={() => handleEmployeeSelect(emp)}>
                                                            <td className="px-4 py-3 text-center font-bold text-slate-400 text-xs">{empStartIndex + index + 1}</td>
                                                            <td className="px-4 py-3 whitespace-nowrap">
                                                                <div className="flex items-center gap-3">
                                                                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold bg-indigo-50 text-indigo-600">
                                                                        {(emp.name || '?').charAt(0).toUpperCase()}
                                                                    </div>
                                                                    <div className="flex flex-col">
                                                                        <span className="font-bold text-slate-800 text-xs group-hover:text-indigo-600 transition-colors">
                                                                            {emp.name}
                                                                        </span>
                                                                        <span className="text-[10px] text-slate-500 font-medium">{emp.employeeId || 'N/A'}</span>
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td className="px-4 py-3 whitespace-nowrap">
                                                                <div className="flex items-center gap-1.5 text-slate-600 text-xs font-medium">
                                                                    <FaBuilding className="text-[10px]" /> {emp.department || '—'}
                                                                </div>
                                                            </td>
                                                            <td className="px-4 py-3 whitespace-nowrap">
                                                                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 border border-slate-200">
                                                                    {emp.role || emp.designation || '—'}
                                                                </span>
                                                            </td>
                                                            <td className="px-4 py-3 text-right whitespace-nowrap">
                                                                <button onClick={(e) => { e.stopPropagation(); handleEmployeeSelect(emp); }}
                                                                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all shadow-sm ${
                                                                        selectedEmployee?._id === emp._id
                                                                            ? 'bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100'
                                                                            : 'bg-indigo-600 text-white hover:bg-indigo-700'
                                                                    }`}>
                                                                    {selectedEmployee?._id === emp._id ? 'Deselect' : 'Select'}
                                                                </button>
                                                            </td>
                                                        </motion.tr>
                                                    ))}
                                                </AnimatePresence>
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Mobile View for Employee Selection */}
                                <div className="sm:hidden divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden">
                                    {loading ? (
                                        <div className="py-10 text-center">
                                            <div className="w-8 h-8 mx-auto border-2 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                                        </div>
                                    ) : filteredEmployees.length === 0 ? (
                                        <div className="py-10 text-center text-slate-500 text-sm font-medium">No employees found</div>
                                    ) : (
                                        currentEmployees.map((emp) => (
                                            <div key={emp._id || emp.employeeId}
                                                className={`p-4 hover:bg-slate-50/60 transition-all cursor-pointer ${selectedEmployee?._id === emp._id ? 'bg-indigo-50/30' : ''}`}
                                                onClick={() => handleEmployeeSelect(emp)}>
                                                <div className="flex justify-between items-center">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold bg-indigo-50 text-indigo-600">
                                                            {(emp.name || '?').charAt(0).toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <h4 className="font-bold text-slate-800 text-sm">{emp.name}</h4>
                                                            <span className="text-[10px] text-slate-500 font-medium">{emp.employeeId || 'N/A'} · {emp.department || '—'}</span>
                                                        </div>
                                                    </div>
                                                    <button onClick={(e) => { e.stopPropagation(); handleEmployeeSelect(emp); }}
                                                        className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-colors ${
                                                            selectedEmployee?._id === emp._id ? 'bg-rose-50 text-rose-600 border border-rose-200' : 'bg-indigo-600 text-white'
                                                        }`}>
                                                        {selectedEmployee?._id === emp._id ? 'Deselect' : 'Select'}
                                                    </button>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>

                                {!loading && filteredEmployees.length > 0 && (
                                    <div className="flex items-center justify-between gap-2 px-2 pt-3 text-xs text-slate-500 font-medium">
                                        <span>Showing <span className="text-slate-800 font-bold">{filteredEmployees.length}</span> employees</span>
                                    </div>
                                )}

                                {/* Pagination for Employee List */}
                                {renderPagination(empPage, empTotalPages, setEmpPage)}
                            </div>
                        </div>

                        {selectedEmployee && !showSentLetterView && (
                            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden mb-6">
                                <div className="px-5 py-4 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white">
                                    <div>
                                        <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                                            <FaFileAlt className="text-indigo-600" />
                                            {letterType === 'experience' ? 'Experience Letter' : 'Relieving Letter'}
                                        </h2>
                                        <p className="text-xs text-slate-500 font-medium mt-0.5">{selectedEmployee.name} — {selectedEmployee.employeeId}</p>
                                        {currentLetterMeta && (
                                            <div className="flex flex-wrap gap-2 mt-2">
                                                <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide ${
                                                    currentLetterMeta.status === 'sent' ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                                                }`}>
                                                    {currentLetterMeta.status === 'sent' ? '✉️ Sent' : '📝 Draft'}
                                                </span>
                                                {currentLetterMeta.sentAt && (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                        Sent {new Date(currentLetterMeta.sentAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        <button onClick={() => setIsEditing(!isEditing)}
                                            className="px-3 py-1.5 text-xs font-bold text-indigo-600 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-colors flex items-center gap-1.5">
                                            {isEditing ? <FaTimes className="text-[10px]" /> : <FaEdit className="text-[10px]" />}
                                            {isEditing ? 'Cancel' : 'Edit'}
                                        </button>
                                        <button onClick={handleSaveLetter} disabled={saving || sending}
                                            className="px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-1.5 disabled:opacity-50 shadow-sm">
                                            {saving ? <FaSpinner className="animate-spin text-[10px]" /> : <FaSave className="text-[10px]" />}
                                            Save
                                        </button>
                                        <button onClick={handleSendLetter} disabled={saving || sending}
                                            className="px-3 py-1.5 text-xs font-bold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-1.5 disabled:opacity-50 shadow-sm">
                                            {sending ? <FaSpinner className="animate-spin text-[10px]" /> : <FaPaperPlane className="text-[10px]" />}
                                            Send
                                        </button>
                                        <button onClick={() => handleDownloadPDF(letterRef, `${letterType}-letter-${letterData.employeeName?.replace(/\s/g, '-')}`)}
                                            className="px-3 py-1.5 text-xs font-bold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-1.5 shadow-sm">
                                            <FaDownload className="text-[10px]" /> PDF
                                        </button>
                                    </div>
                                </div>

                                <AnimatePresence>
                                    {isEditing && (
                                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                                            className="overflow-hidden">
                                            <div className="p-5 bg-slate-50 border-b border-slate-200">
                                                <h3 className="text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-3 flex items-center gap-2">
                                                    <FaEdit className="text-indigo-500" /> Edit Letter Details
                                                </h3>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    {[
                                                        { label: 'Employee Name', name: 'employeeName', type: 'text' },
                                                        { label: 'Employee ID', name: 'employeeId', type: 'text' },
                                                        { label: 'Designation', name: 'designation', type: 'text' },
                                                        { label: 'Department', name: 'department', type: 'text' },
                                                        { label: 'Employee Location', name: 'employeeLocation', type: 'text', placeholder: 'e.g., Hyderabad' },
                                                        { label: 'Joining Date', name: 'joiningDate', type: 'text', placeholder: 'e.g., 3 Mar 2025' },
                                                        { label: 'Relieving Date', name: 'relievingDate', type: 'text', placeholder: 'e.g., 14 May 2026' },
                                                        { label: 'Date', name: 'date', type: 'text' },
                                                        { label: 'Manager Name', name: 'managerName', type: 'text' },
                                                        { label: 'Manager Designation', name: 'managerDesignation', type: 'text' },
                                                    ].map(({ label, name, type, placeholder }) => (
                                                        <div key={name}>
                                                            <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">{label}</label>
                                                            <input type={type} name={name} value={letterData[name] || ''}
                                                                onChange={handleInputChange} placeholder={placeholder}
                                                                className="w-full px-3 py-2 text-sm font-medium border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white transition-all" />
                                                        </div>
                                                    ))}

                                                    <div>
                                                        <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Gender</label>
                                                        <select name="gender" value={letterData.gender || 'male'} onChange={handleInputChange}
                                                            className="w-full px-3 py-2 text-sm font-medium border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white transition-all">
                                                            <option value="male">Male (Mr.)</option>
                                                            <option value="female">Female (Ms.)</option>
                                                        </select>
                                                    </div>

                                                    <div>
                                                        <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Reason for Leaving</label>
                                                        <input type="text" name="reasonForLeaving" value={letterData.reasonForLeaving}
                                                            onChange={handleInputChange} placeholder="e.g., to pursue other career opportunities"
                                                            className="w-full px-3 py-2 text-sm font-medium border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white transition-all" />
                                                    </div>

                                                    <div className="md:col-span-2">
                                                        <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Experience Letter Body / Duties</label>
                                                        <textarea name="experienceBody" value={letterData.experienceBody || ''} onChange={handleInputChange}
                                                            rows={4} placeholder="Enter responsibilities or custom body for the experience letter..."
                                                            className="w-full px-3 py-2 text-sm font-medium border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white transition-all resize-y" />
                                                    </div>

                                                    <div className="md:col-span-2">
                                                        <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Relieving Letter Body</label>
                                                        <textarea name="relievingBody" value={letterData.relievingBody || ''} onChange={handleInputChange}
                                                            rows={4} placeholder="Enter custom body for the relieving letter..."
                                                            className="w-full px-3 py-2 text-sm font-medium border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white transition-all resize-y" />
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                <div className="p-6 bg-slate-100 overflow-x-auto">
                                    <div className="min-w-[800px] flex justify-center shadow-md">
                                        {letterType === 'experience'
                                            ? <ExperienceLetter data={letterData} innerRef={letterRef} />
                                            : <RelievingLetter data={letterData} innerRef={letterRef} />
                                        }
                                    </div>
                                </div>

                                <div className="border-t border-slate-200">
                                    <div className="px-5 py-4 bg-white flex justify-between items-center">
                                        <div>
                                            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                                                <FiSend className="text-indigo-600" /> Sent Letters
                                            </h3>
                                            <p className="text-xs text-slate-500 mt-0.5">Letters already dispatched for this employee</p>
                                        </div>
                                        <span className="px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 text-xs font-bold border border-indigo-100">
                                            {sentLetters.length} sent
                                        </span>
                                    </div>

                                    <div className="p-5 bg-slate-50/50">
                                        {sentLetters.length === 0 ? (
                                            <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center">
                                                <FiSend className="text-3xl text-slate-300 mx-auto mb-2" />
                                                <p className="text-sm font-bold text-slate-600">No letters sent yet</p>
                                                <p className="text-xs text-slate-500 mt-1">Save a draft and click Send when ready</p>
                                            </div>
                                        ) : (
                                            <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                                                <table className="w-full text-sm text-left">
                                                    <thead style={{ backgroundColor: '#f8fafc' }} className="border-b border-slate-200">
                                                        <tr>
                                                            <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs uppercase tracking-wider">Type</th>
                                                            <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs uppercase tracking-wider">Status</th>
                                                            <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs uppercase tracking-wider">Sent On</th>
                                                            <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs text-right uppercase tracking-wider">Actions</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-slate-100">
                                                        <AnimatePresence>
                                                            {sentLetters.map((letter, index) => (
                                                                <motion.tr key={letter._id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                                                                    transition={{ delay: index * 0.05 }} className="hover:bg-slate-50/60 transition-all group">
                                                                    <td className="px-4 py-3 whitespace-nowrap">
                                                                        <div className="flex items-center gap-2">
                                                                            <div className="w-6 h-6 rounded-md flex items-center justify-center text-[10px] bg-indigo-50 text-indigo-600 font-bold">
                                                                                {letter.letterType === 'experience' ? '📄' : '📋'}
                                                                            </div>
                                                                            <span className="font-bold text-slate-800 capitalize text-xs group-hover:text-indigo-600 transition-colors">
                                                                                {letter.letterType}
                                                                            </span>
                                                                        </div>
                                                                    </td>
                                                                    <td className="px-4 py-3">
                                                                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                                            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                                                                            {letter.status}
                                                                        </span>
                                                                    </td>
                                                                    <td className="px-4 py-3 whitespace-nowrap">
                                                                        <div className="flex flex-col">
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
                                                                            <button onClick={() => handleViewExistingLetter(letter)}
                                                                                className="p-1.5 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors" title="View letter">
                                                                                <FaEye className="text-xs" />
                                                                            </button>
                                                                            {letter.letterPdfUrl && (
                                                                                <a href={`${API_BASE_URL.replace('/api', '')}${letter.letterPdfUrl}`}
                                                                                    target="_blank" rel="noopener noreferrer"
                                                                                    className="p-1.5 text-purple-600 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors" title="Download PDF">
                                                                                    <FaDownload className="text-xs" />
                                                                                </a>
                                                                            )}
                                                                        </div>
                                                                    </td>
                                                                </motion.tr>
                                                            ))}
                                                        </AnimatePresence>
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        <AnimatePresence>
                            {showSentLetterView && <SentLetterView />}
                        </AnimatePresence>
                    </>
                )}

            </main>

            {/* ═══════════════════════════════════════════════════════ */}
            {/* GLOBAL SENT LETTERS MODAL */}
            {/* ═══════════════════════════════════════════════════════ */}
            {showGlobalSent && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="flex items-center justify-center min-h-screen p-4">
                        <motion.div initial={{ opacity: 0, scale: 0.96, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 16 }}
                            className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto flex flex-col">
                            <div className="sticky top-0 bg-white z-10 px-6 py-4 border-b border-slate-200 rounded-t-2xl flex items-center justify-between">
                                <div>
                                    <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                                        <FiSend className="text-indigo-600" /> All Sent Letters
                                    </h3>
                                    <p className="text-sm text-slate-500">A global log of all dispatched letters</p>
                                </div>
                                <button onClick={() => setShowGlobalSent(false)} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                                    <FaTimes className="text-slate-500" />
                                </button>
                            </div>
                            <div className="p-6 overflow-y-auto">
                                {globalSentLoading ? (
                                    <div className="py-14 text-center flex flex-col items-center gap-3">
                                        <div className="w-8 h-8 border-2 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                                        <span className="text-sm font-semibold text-slate-500">Loading all sent letters...</span>
                                    </div>
                                ) : allSentLetters.length === 0 ? (
                                    <div className="py-14 text-center">
                                        <FiInbox className="text-5xl text-slate-200 mx-auto mb-3" />
                                        <p className="text-sm font-bold text-slate-800">No Letters Found</p>
                                        <p className="text-xs text-slate-500 mt-1">There are no sent letters in the system yet.</p>
                                    </div>
                                ) : (
                                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                                        <table className="w-full text-sm text-left">
                                            <thead style={{ backgroundColor: '#f8fafc' }} className="border-b border-slate-200">
                                                <tr>
                                                    <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs uppercase tracking-wider">Employee</th>
                                                    <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs uppercase tracking-wider">Letter Type</th>
                                                    <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs uppercase tracking-wider">Sent On</th>
                                                    <th style={{ color: '#475569', fontWeight: '700' }} className="px-4 py-3 text-xs text-right uppercase tracking-wider">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                {currentGlobalLetters.map((letter) => (
                                                    <tr key={letter._id} className="hover:bg-slate-50/60 transition-all group">
                                                        <td className="px-4 py-3 whitespace-nowrap">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold bg-indigo-50 text-indigo-600">
                                                                    {(letter.employeeName || '?').charAt(0).toUpperCase()}
                                                                </div>
                                                                <div className="flex flex-col">
                                                                    <span className="font-bold text-slate-800 text-xs">{letter.employeeName}</span>
                                                                    <span className="text-[10px] text-slate-500 font-medium">{letter.employeeId}</span>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3 whitespace-nowrap">
                                                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200">
                                                                {letter.letterType}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3 whitespace-nowrap">
                                                            <div className="flex flex-col">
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
                                                                <button onClick={() => { setShowGlobalSent(false); handleViewGlobalLetter(letter); }}
                                                                    className="px-3 py-1 text-xs font-bold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">
                                                                    View
                                                                </button>
                                                                {letter.letterPdfUrl && (
                                                                    <a href={`${API_BASE_URL.replace('/api', '')}${letter.letterPdfUrl}`}
                                                                        target="_blank" rel="noopener noreferrer"
                                                                        className="px-3 py-1 text-xs font-bold text-purple-700 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors border border-purple-200">
                                                                        PDF
                                                                    </a>
                                                                )}
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                            
                            {/* Pagination for Global Sent Letters */}
                            {!globalSentLoading && allSentLetters.length > 0 && (
                                <div className="mt-auto border-t border-slate-200">
                                    {renderPagination(globalPage, globalTotalPages, setGlobalPage)}
                                </div>
                            )}
                        </motion.div>
                    </div>
                </div>
            )}

            <AnimatePresence>
                {showResignationDetail && <ResignationDetailModal />}
            </AnimatePresence>

            <AnimatePresence>
                {showResignationAction && <ResignationActionModal />}
            </AnimatePresence>
        </div>
    );
};

export default LettersSection;