import axios from 'axios';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FaCalendarAlt,
  FaCheckCircle,
  FaChevronDown,
  FaChevronLeft,
  FaChevronRight,
  FaEdit,
  FaEye,
  FaPaperPlane,
  FaPlus,
  FaRegClock,
  FaSearch,
  FaTimes,
  FaTrash,
  FaUsers
} from 'react-icons/fa';
import {
  FiBriefcase,
  FiCalendar,
  FiCheckCircle,
  FiChevronLeft,
  FiChevronRight,
  FiClock,
  FiList,
  FiMoreHorizontal,
  FiPieChart,
  FiSettings,
  FiSun,
  FiMoon,
  FiUserX,
  FiAlertCircle
} from 'react-icons/fi';
import { API_BASE_URL } from '../config';
import { isEmployeeHidden } from '../utils/employeeStatus';
import "../index.css";

const WEEK_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEK_NUMBERS = [1, 2, 3, 4, 5];
const getWeekOfMonth = (day) => Math.min(5, Math.ceil(day / 7));
const getWeeksForDay = (day) => (day === 'Sunday' ? [1, 2, 3, 4, 5] : [1, 2, 3, 4]);
const DONUT_COLORS = ['#10b981', '#f97316', '#6366f1', '#06b6d4', '#ec4899', '#8b5cf6', '#eab308', '#94a3b8'];

const to24HourInput = (timeStr = '') => {
  const s = String(timeStr || '').trim();
  if (!s) return '';
  const match12 = s.match(/^(\d{1,2}):(\d{2})\s*([AP]M)$/i);
  if (match12) {
    let h = parseInt(match12[1], 10);
    const m = match12[2];
    const ap = match12[3].toUpperCase();
    if (ap === 'PM' && h < 12) h += 12;
    if (ap === 'AM' && h === 12) h = 0;
    return `${String(h).padStart(2, '0')}:${m}`;
  }
  const match24 = s.match(/^(\d{1,2}):(\d{2})/);
  if (match24) {
    return `${String(parseInt(match24[1], 10)).padStart(2, '0')}:${match24[2]}`;
  }
  return '';
};

const extractSlotStartEnd = (slot = {}) => {
  let start = to24HourInput(slot.startTime);
  let end = to24HourInput(slot.endTime);
  if ((!start || !end) && slot.timeRange && String(slot.timeRange).includes('-')) {
    const parts = String(slot.timeRange).split('-').map((p) => p.trim());
    if (!start && parts[0]) start = to24HourInput(parts[0]);
    if (!end && parts[1]) end = to24HourInput(parts[1]);
  }
  return { startTime: start || '09:00', endTime: end || '18:00' };
};

const WORK_PILL_STYLES = [
  'bg-blue-50 text-blue-700 border-blue-200',
  'bg-purple-50 text-purple-700 border-purple-200',
  'bg-emerald-50 text-emerald-700 border-emerald-200',
  'bg-pink-50 text-pink-700 border-pink-200',
  'bg-amber-50 text-amber-700 border-amber-200',
  'bg-cyan-50 text-cyan-700 border-cyan-200'
];

const AVATAR_COLORS = [
  'bg-blue-100 text-blue-700',
  'bg-amber-100 text-amber-700',
  'bg-emerald-100 text-emerald-700',
  'bg-indigo-100 text-indigo-700',
  'bg-rose-100 text-rose-700',
  'bg-purple-100 text-purple-700'
];

const getInitials = (name = '') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'EM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const getMonthBounds = (monthStr) => {
  const [y, m] = monthStr.split('-').map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  return {
    year: y,
    month: m,
    daysInMonth,
    startStr: `${y}-${String(m).padStart(2, '0')}-01`,
    endStr: `${y}-${String(m).padStart(2, '0')}-${String(daysInMonth).padStart(2, '0')}`
  };
};

const formatMonthLabel = (monthValue) => {
  if (!monthValue) return '';
  try {
    const [year, month] = monthValue.split('-');
    const names = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    return `${names[parseInt(month, 10) - 1]} ${year}`;
  } catch {
    return monthValue;
  }
};

const addDaysStr = (dateStr, delta) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return dt.toISOString().slice(0, 10);
};

// Resolve an employee's shift schedule specifically for a target month (and optional date/week)
const resolveShiftForPeriod = (assignment, masterShiftMap, monthStr, dateStr = null, weekNum = null) => {
  const empAsgn = assignment?.employeeAssignment || {};
  const monthlySchedules = Array.isArray(empAsgn.monthlySchedules) ? empAsgn.monthlySchedules : [];
  const rangeSchedules = Array.isArray(empAsgn.rangeSchedules) ? empAsgn.rangeSchedules : [];

  const matchedRange = dateStr
    ? rangeSchedules.find((r) => r?.fromDate && r?.toDate && r.fromDate <= dateStr && r.toDate >= dateStr)
    : rangeSchedules.find((r) => r?.fromDate && r?.toDate && r.fromDate.slice(0, 7) <= monthStr && r.toDate.slice(0, 7) >= monthStr);

  const matchedMonth = !matchedRange
    ? monthlySchedules.find((m) => m?.month === monthStr) || null
    : null;

  let assignmentMode = empAsgn.assignmentMode || 'standard';
  let assignedMonths = Array.isArray(empAsgn.selectedMonths) ? empAsgn.selectedMonths : [];
  let rawWeekwiseShifts = Array.isArray(empAsgn.weekwiseShifts) ? empAsgn.weekwiseShifts : [];
  let baseShiftType = assignment?.shiftType ? String(assignment.shiftType).toUpperCase() : null;
  let baseShiftName = assignment?.shiftName || null;
  let baseShiftCategory = assignment?.shiftCategory || null;
  let baseTimeRange = empAsgn.selectedTimeRange || null;
  let fromDate = empAsgn.fromDate ? String(empAsgn.fromDate).slice(0, 10) : '';
  let toDate = empAsgn.toDate ? String(empAsgn.toDate).slice(0, 10) : '';
  let hasActiveForPeriod = Boolean(assignment && baseShiftType);

  if (matchedRange) {
    assignmentMode = 'standard';
    baseShiftType = matchedRange.shiftType ? String(matchedRange.shiftType).toUpperCase() : baseShiftType;
    baseShiftName = matchedRange.shiftName || baseShiftName;
    baseShiftCategory = matchedRange.shiftCategory || baseShiftCategory;
    baseTimeRange = matchedRange.selectedTimeRange || baseTimeRange;
    rawWeekwiseShifts = [];
    fromDate = matchedRange.fromDate;
    toDate = matchedRange.toDate;
    hasActiveForPeriod = Boolean(baseShiftType);
  } else if (matchedMonth) {
    assignmentMode = matchedMonth.assignmentMode || 'monthly';
    baseShiftType = matchedMonth.shiftType ? String(matchedMonth.shiftType).toUpperCase() : baseShiftType;
    baseShiftName = matchedMonth.shiftName || baseShiftName;
    baseShiftCategory = matchedMonth.shiftCategory || baseShiftCategory;
    baseTimeRange = matchedMonth.selectedTimeRange || baseTimeRange;
    rawWeekwiseShifts = Array.isArray(matchedMonth.weekwiseShifts) ? matchedMonth.weekwiseShifts : [];
    hasActiveForPeriod = Boolean(baseShiftType);
  } else if (monthlySchedules.length > 0 || rangeSchedules.length > 0) {
    const legacyMonths = Array.isArray(empAsgn.selectedMonths) ? empAsgn.selectedMonths : [];
    const legacyMatchesMonth =
      (assignmentMode === 'monthly' || assignmentMode === 'weekly') &&
      (legacyMonths.length === 0 || legacyMonths.includes(monthStr));
    if (!legacyMatchesMonth && (monthlySchedules.length > 0 || rangeSchedules.length > 0)) {
      baseShiftType = null;
      baseShiftName = null;
      baseTimeRange = null;
      rawWeekwiseShifts = [];
      hasActiveForPeriod = false;
    }
  } else if ((assignmentMode === 'monthly' || assignmentMode === 'weekly') && assignedMonths.length > 0 && !assignedMonths.includes(monthStr)) {
    baseShiftType = null;
    baseShiftName = null;
    baseTimeRange = null;
    rawWeekwiseShifts = [];
    hasActiveForPeriod = false;
  } else if (assignmentMode === 'standard' && fromDate && toDate) {
    const overlaps = dateStr
      ? (fromDate <= dateStr && toDate >= dateStr)
      : (fromDate.slice(0, 7) <= monthStr && toDate.slice(0, 7) >= monthStr);
    if (!overlaps) {
      baseShiftType = null;
      baseShiftName = null;
      baseTimeRange = null;
      hasActiveForPeriod = false;
    }
  }

  const weekShiftMap = {};
  rawWeekwiseShifts.forEach((w) => {
    if (w && w.week >= 1 && w.week <= 5 && w.shiftType) {
      const wType = String(w.shiftType).toUpperCase();
      const wMaster = masterShiftMap.get(wType);
      weekShiftMap[w.week] = {
        shiftType: wType,
        shiftName: w.shiftName || wMaster?.shiftName || `Shift ${wType}`,
        timeRange: w.timeRange || wMaster?.timeSlots?.[0]?.timeRange || 'Not specified'
      };
    }
  });

  const weekSelectedShift =
    weekNum && assignmentMode === 'weekly' && weekShiftMap[weekNum]
      ? weekShiftMap[weekNum]
      : null;

  const shiftType = weekSelectedShift?.shiftType || baseShiftType;
  const master = shiftType ? masterShiftMap.get(shiftType) : null;

  return {
    hasActiveForPeriod,
    assignmentMode,
    assignedMonths,
    fromDate,
    toDate,
    weekShiftMap,
    weekSelectedShift,
    shiftType,
    shiftName: weekSelectedShift?.shiftName || baseShiftName || master?.shiftName || (shiftType ? `Shift ${shiftType}` : null),
    shiftCategory: baseShiftCategory || master?.shiftCategory || 'Regular',
    timeRange: weekSelectedShift?.timeRange || baseTimeRange || null,
    master
  };
};

const ShiftManagement = () => {
  const [masterShifts, setMasterShifts] = useState([]);
  const [employeeAssignments, setEmployeeAssignments] = useState([]);
  const [allEmployees, setAllEmployees] = useState([]);
  const [weekOffRecords, setWeekOffRecords] = useState([]);
  const [workTypes, setWorkTypes] = useState([]);
  const [workAssignments, setWorkAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Navigation & Tabs
  const [activeViewTab, setActiveViewTab] = useState('schedule'); // 'schedule' | 'calendar' | 'distribution'
  const [scheduleGranularity, setScheduleGranularity] = useState('monthly'); // 'weekly' | 'monthly'
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [selectedWeekNum, setSelectedWeekNum] = useState(1);

  // Dropdowns & Menus
  const [showCreateDropdown, setShowCreateDropdown] = useState(false);
  const [openActionRowId, setOpenActionRowId] = useState(null);
  const createDropdownRef = useRef(null);

  // Modals
  const [showCustomCreateModal, setShowCustomCreateModal] = useState(false);
  const [showBrakeShiftModal, setShowBrakeShiftModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showManageModal, setShowManageModal] = useState(false);
  const [showEmployeeDetailModal, setShowEmployeeDetailModal] = useState(false);
  const [selectedEmployeeDetail, setSelectedEmployeeDetail] = useState(null);
  const [calendarPreviewModal, setCalendarPreviewModal] = useState({
    isOpen: false,
    row: null,
    month: ''
  });
  const [showEditShiftModal, setShowEditShiftModal] = useState(false);
  const [editShiftSubmitting, setEditShiftSubmitting] = useState(false);
  const [editShiftForm, setEditShiftForm] = useState({
    _id: '',
    shiftType: '',
    shiftName: '',
    shiftCategory: 'Regular',
    isBrakeShift: false,
    timeSlots: [{ slotId: '', startTime: '09:00', endTime: '18:00', description: 'Shift timing' }]
  });

  // View Modal Data
  const [viewEmployees, setViewEmployees] = useState([]);
  const [viewShiftInfo, setViewShiftInfo] = useState({});

  // Forms
  const [createForm, setCreateForm] = useState({
    shiftType: '',
    shiftName: '',
    shiftCategory: 'Regular',
    department: '',
    designation: '',
    timeSlots: [{ slotId: `${Date.now()}_1`, startTime: '', endTime: '', timeRange: '', description: '' }],
    isBrakeShift: false
  });

  // ─── CLIENT ID (same pattern as AddLocationPage) ───
  const [clientId] = useState(() => {
    const saved =
      localStorage.getItem("clientId") ||
      localStorage.getItem("client_id") ||
      "";
    return String(saved).trim().toUpperCase();
  });

  const [assignForm, setAssignForm] = useState(() => {
    const now = new Date();
    const mStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const { startStr, endStr } = getMonthBounds(mStr);
    return {
      selectedEmployees: [],
      shiftType: '',
      workTypeId: '',
      assignmentMode: 'standard',
      fromDate: startStr,
      toDate: endStr,
      selectedMonths: [],
      weekShifts: { 1: '', 2: '', 3: '', 4: '', 5: '' },
      weekWorkTypes: { 1: '', 2: '', 3: '', 4: '', 5: '' },
      updateWeekOff: false,
      existingWeekOffId: null,
      existingWeekOffShared: false,
      weekOffSelectionMode: 'weekly',
      weekOffDays: ['Sunday'],
      weekwiseSelection: [],
      weekOffSpecificDates: [],
      weekOffSelectedMonths: []
    };
  });
  const [assignWeekOffDateInput, setAssignWeekOffDateInput] = useState('');
  const [assignSubmitting, setAssignSubmitting] = useState(false);
  const [assignEmpSearch, setAssignEmpSearch] = useState('');
  const [assignDeptFilter, setAssignDeptFilter] = useState('');
  const [assignBulkShift, setAssignBulkShift] = useState('');
  const [assignBulkWork, setAssignBulkWork] = useState('');

  // Quick Shift Assignment Form (Above Table)
  const [quickAssignForm, setQuickAssignForm] = useState(() => {
    const now = new Date();
    const mStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const { startStr, endStr } = getMonthBounds(mStr);
    return {
      employeeId: '',
      workTypeId: '',
      shiftType: '',
      assignmentMode: 'standard',
      fromDate: startStr,
      toDate: endStr,
      selectedMonths: [mStr],
      weekShifts: { 1: '', 2: '', 3: '', 4: '', 5: '' },
      weekWorkTypes: { 1: '', 2: '', 3: '', 4: '', 5: '' }
    };
  });
  const [quickBulkShift, setQuickBulkShift] = useState('');
  const [quickBulkWork, setQuickBulkWork] = useState('');
  const [quickAssignSubmitting, setQuickAssignSubmitting] = useState(false);

  const assignableMonths = useMemo(() => {
    const months = [];
    const now = new Date();
    for (let i = 0; i <= 11; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
      months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    }
    return months;
  }, []);

  // Filters & Pagination
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('All Departments');
  const [filterDesignation, setFilterDesignation] = useState('All Designations');
  const [filterShiftType, setFilterShiftType] = useState('All Shifts');
  const [filterStatus, setFilterStatus] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const shiftLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (createDropdownRef.current && !createDropdownRef.current.contains(e.target)) {
        setShowCreateDropdown(false);
      }
      if (!e.target.closest('[data-action-menu]')) {
        setOpenActionRowId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (success) {
      const t = setTimeout(() => setSuccess(''), 5000);
      return () => clearTimeout(t);
    }
  }, [success]);

  useEffect(() => {
    if (error) {
      const t = setTimeout(() => setError(''), 7000);
      return () => clearTimeout(t);
    }
  }, [error]);

  useEffect(() => {
    const { startStr, endStr } = getMonthBounds(selectedMonth);
    setQuickAssignForm((prev) => ({
      ...prev,
      fromDate: startStr,
      toDate: endStr,
      selectedMonths: [selectedMonth]
    }));
  }, [selectedMonth]);

  const fetchData = async (noCache = false) => {
    try {
      setLoading(true);
      setError('');

      // ✅ Guard: clientId must exist
    if (!clientId) {
      setError('clientId not found. Please log in again.');
      setLoading(false);
      return;
    }

     let workspaceLoaded = false;
    try {
      const wsRes = await axios.get(`${API_BASE_URL}/shifts/workspace-data`, {
        params: {
          clientId,                                    // ✅ always send
          ...(noCache ? { noCache: 'true' } : {})
        }
      });
        if (wsRes.data?.success && wsRes.data.data) {
          const ws = wsRes.data.data;
          if (Array.isArray(ws.employees?.data)) {
            setAllEmployees(ws.employees.data);
          } else {
            const empFallback = await axios.get(`${API_BASE_URL}/employees/get-employees`).catch(() => null);
            if (Array.isArray(empFallback?.data)) setAllEmployees(empFallback.data);
          }
          setMasterShifts(ws.masterShifts?.data || []);
          setEmployeeAssignments(ws.employeeAssignments?.data || []);
          setWeekOffRecords(ws.weekOffRecords?.data || []);

          const rawWorkTypes = Array.isArray(ws.workTypes?.data) ? ws.workTypes.data : [];
          const activeWorkTypes = rawWorkTypes.filter(
            (wt) => !wt.status || String(wt.status).toLowerCase() !== 'inactive'
          );

          const flatWorkAssignments = [];
          rawWorkTypes.forEach((wt) => {
            (wt.assignments || []).forEach((asgn) => {
              if (!asgn.status || String(asgn.status).toLowerCase() !== 'inactive') {
                flatWorkAssignments.push({
                  workType: {
                    _id: wt._id,
                    workName: wt.workName,
                    workCode: wt.workCode
                  },
                  assignment: asgn
                });
              }
            });
          });

          if (activeWorkTypes.length > 0) {
            setWorkTypes(activeWorkTypes);
            setWorkAssignments(flatWorkAssignments);
          } else {
            const [wtRes, waRes] = await Promise.allSettled([
              axios.get(`${API_BASE_URL}/work-types/all`),
              axios.get(`${API_BASE_URL}/work-types/assignments`)
            ]);
            setWorkTypes(
              wtRes.status === 'fulfilled' && wtRes.value.data?.success && Array.isArray(wtRes.value.data.data)
                ? wtRes.value.data.data.filter((wt) => !wt.status || String(wt.status).toLowerCase() !== 'inactive')
                : activeWorkTypes
            );
            setWorkAssignments(
              waRes.status === 'fulfilled' && waRes.value.data?.success && Array.isArray(waRes.value.data.data)
                ? waRes.value.data.data.filter((e) => !e?.assignment?.status || String(e.assignment.status).toLowerCase() !== 'inactive')
                : flatWorkAssignments
            );
          }
          workspaceLoaded = true;
        }
      } catch (wsErr) {
        console.warn('Workspace API fallback triggered:', wsErr?.message);
      }
if (!workspaceLoaded) {
      const [empRes, shiftRes, assignRes, weekOffRes, workTypeRes, workAssignRes] = await Promise.allSettled([
        axios.get(`${API_BASE_URL}/employees/get-employees`),
        axios.get(`${API_BASE_URL}/shifts/master`, {
          params: { clientId }                         // ✅
        }),
        axios.get(`${API_BASE_URL}/shifts/assignments`, {
          params: { clientId }                         // ✅ MUST go as ?clientId=THCLI005
        }),
        axios.get(`${API_BASE_URL}/shifts/week-off`, {
          params: { clientId }                         // optional but good
        }),
        axios.get(`${API_BASE_URL}/work-types/all`),
        axios.get(`${API_BASE_URL}/work-types/assignments`)
      ]);

        if (empRes.status === 'fulfilled' && Array.isArray(empRes.value.data)) {
          setAllEmployees(empRes.value.data);
        }
        if (shiftRes.status === 'fulfilled' && shiftRes.value.data?.success) {
          setMasterShifts(shiftRes.value.data.data || []);
        }
        if (assignRes.status === 'fulfilled' && assignRes.value.data?.success) {
          setEmployeeAssignments(assignRes.value.data.data || []);
        }
        if (weekOffRes.status === 'fulfilled' && weekOffRes.value.data?.success) {
          setWeekOffRecords(weekOffRes.value.data.data || []);
        }
        if (workTypeRes.status === 'fulfilled' && workTypeRes.value.data?.success) {
          setWorkTypes(
            (workTypeRes.value.data.data || []).filter((wt) => !wt.status || String(wt.status).toLowerCase() !== 'inactive')
          );
        }
        if (workAssignRes.status === 'fulfilled' && workAssignRes.value.data?.success) {
          setWorkAssignments(
            (workAssignRes.value.data.data || []).filter((e) => !e?.assignment?.status || String(e.assignment.status).toLowerCase() !== 'inactive')
          );
        }
      }
    } catch (err) {
      setError('Server connection failed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Active employees only
  const activeEmployees = useMemo(
    () => allEmployees.filter((emp) => !isEmployeeHidden(emp)),
    [allEmployees]
  );

  // Unique dropdown values
  const uniqueDepartments = useMemo(() => {
    const depts = new Set();
    activeEmployees.forEach((emp) => {
      if (emp.department) depts.add(emp.department);
    });
    return ['All Departments', ...Array.from(depts).sort()];
  }, [activeEmployees]);

  const uniqueDesignations = useMemo(() => {
    const desigs = new Set();
    activeEmployees.forEach((emp) => {
      const val = emp.role || emp.designation;
      if (val) desigs.add(val);
    });
    return ['All Designations', ...Array.from(desigs).sort()];
  }, [activeEmployees]);

  // Master shift lookup
  const masterShiftMap = useMemo(() => {
    const map = new Map();
    masterShifts.forEach((s) => {
      if (s.shiftType) map.set(String(s.shiftType).toUpperCase(), s);
    });
    return map;
  }, [masterShifts]);

  // Assignment lookup by employeeId (string upper)
  const shiftAssignmentMap = useMemo(() => {
    const map = new Map();
    employeeAssignments.forEach((a) => {
      const rawId = String(a.employeeAssignment?.employeeId || a.employeeId || '').trim().toUpperCase();
      if (rawId && !map.has(rawId)) {
        map.set(rawId, a);
      }
    });
    return map;
  }, [employeeAssignments]);

  const getNextAvailableShiftType = () => {
    const usedTypes = masterShifts.map((s) => (s.shiftType || '').toUpperCase()).filter(Boolean);
    for (const letter of shiftLetters) {
      if (!usedTypes.includes(letter)) return letter;
    }
    return '';
  };

  const convertTo12Hour = (time24) => {
    if (!time24) return '';
    let [hours, minutes] = time24.split(':').map(Number);
    if (isNaN(hours) || isNaN(minutes)) return time24;
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')} ${ampm}`;
  };

  const formatTimeRange = (startTime, endTime) => {
    if (!startTime || !endTime) return 'Not set';
    return `${convertTo12Hour(startTime)} - ${convertTo12Hour(endTime)}`;
  };

  const getWeekOffLabelForEmployee = (emp) => {
    const empId = String(emp.employeeId || emp._id);
    const specific = weekOffRecords.find(
      (rec) => !rec.selectAllEmployees && rec.selectedEmployees?.some((e) => String(e.employeeId) === empId || String(e._id) === empId)
    );
    const rec = specific || weekOffRecords.find((r) => r.selectAllEmployees === true);
    if (!rec) return emp.weekOffDay || 'Sunday';

    const hasSpecificMonths = Array.isArray(rec.selectedMonths) && rec.selectedMonths.length > 0;
    if (hasSpecificMonths && !rec.selectedMonths.includes(selectedMonth)) {
      return 'Not set (Month)';
    }
    if ((rec.selectionMode || 'weekly') === 'weekly') {
      return rec.weekOffDays?.length ? rec.weekOffDays.join(', ') : 'Sunday';
    }
    if (rec.selectionMode === 'weekwise' && rec.weekwiseSelection?.length) {
      const days = Array.from(new Set(rec.weekwiseSelection.map((i) => i.day.slice(0, 3))));
      return rec.weekwiseSelection.length >= 4 && days.length === 1
        ? rec.weekwiseSelection[0].day
        : rec.weekwiseSelection.slice(0, 2).map((i) => `W${i.week} ${i.day.slice(0, 3)}`).join(', ')
          + (rec.weekwiseSelection.length > 2 ? ` +${rec.weekwiseSelection.length - 2}` : '');
    }
    return emp.weekOffDay || 'Sunday';
  };

  const getWeekOffDatesForEmployee = (emp, monthStr) => {
    const empId = String(emp.employeeId || emp._id);
    const specific = weekOffRecords.find(
      (rec) => !rec.selectAllEmployees && rec.selectedEmployees?.some((e) => String(e.employeeId) === empId || String(e._id) === empId)
    );
    const rec = specific || weekOffRecords.find((r) => r.selectAllEmployees === true);
    const { year, month, daysInMonth } = getMonthBounds(monthStr);
    const dayMap = { Sunday: 0, Monday: 1, Tuesday: 2, Wednesday: 3, Thursday: 4, Friday: 5, Saturday: 6 };
    const dates = new Set();

    if (!rec) {
      const fallbackDay = dayMap[emp.weekOffDay || 'Sunday'] ?? 0;
      for (let d = 1; d <= daysInMonth; d++) {
        if (new Date(year, month - 1, d).getDay() === fallbackDay) {
          dates.add(`${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
        }
      }
      return dates;
    }

    const hasSpecificMonths = Array.isArray(rec.selectedMonths) && rec.selectedMonths.length > 0;
    if (!hasSpecificMonths || rec.selectedMonths.includes(monthStr)) {
      if ((rec.selectionMode || 'weekly') === 'weekly' && rec.weekOffDays) {
        rec.weekOffDays.forEach((dayName) => {
          const full = dayName.length === 3 ? WEEK_DAYS.find((d) => d.startsWith(dayName)) : dayName;
          const targetDay = dayMap[full];
          if (targetDay === undefined) return;
          for (let d = 1; d <= daysInMonth; d++) {
            if (new Date(year, month - 1, d).getDay() === targetDay) {
              dates.add(`${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
            }
          }
        });
      }
      if (rec.selectionMode === 'weekwise' && rec.weekwiseSelection) {
        rec.weekwiseSelection.forEach(({ week, day }) => {
          const full = day.length === 3 ? WEEK_DAYS.find((d) => d.startsWith(day)) : day;
          const targetDay = dayMap[full];
          if (targetDay === undefined) return;
          const firstDay = new Date(year, month - 1, 1).getDay();
          const offset = (targetDay - firstDay + 7) % 7;
          const targetDate = 1 + offset + (week - 1) * 7;
          if (targetDate >= 1 && targetDate <= daysInMonth) {
            dates.add(`${year}-${String(month).padStart(2, '0')}-${String(targetDate).padStart(2, '0')}`);
          }
        });
      }
    }

    if (Array.isArray(rec.specificDates)) {
      rec.specificDates.forEach((d) => {
        if (d.startsWith(monthStr)) dates.add(d);
      });
    }
    return dates;
  };

  // Build unified employee rows (assigned + unassigned)
  const employeeRows = useMemo(() => {
    return activeEmployees.map((emp, idx) => {
      const empIdStr = String(emp.employeeId || emp._id || '').trim();
      const assignment = shiftAssignmentMap.get(empIdStr.toUpperCase()) || null;
      const resolved = resolveShiftForPeriod(
        assignment,
        masterShiftMap,
        selectedMonth,
        null,
        scheduleGranularity === 'weekly' ? selectedWeekNum : null
      );

      const assignmentMode = resolved.assignmentMode;
      const assignedMonths = resolved.assignedMonths;
      const fromDate = resolved.fromDate;
      const toDate = resolved.toDate;
      const weekShiftMap = resolved.weekShiftMap;
      const weekSelectedShift = resolved.weekSelectedShift;
      const shiftType = resolved.shiftType;
      const master = resolved.master;

      let timeRange = resolved.timeRange;
      if (!timeRange && resolved.hasActiveForPeriod && assignment?.timeSlots?.length > 0 && shiftType === String(assignment?.shiftType || '').toUpperCase()) {
        timeRange = assignment.isBrakeShift && assignment.timeSlots.length > 1
          ? `${assignment.timeSlots[0].timeRange} & ${assignment.timeSlots[1].timeRange}`
          : assignment.timeSlots[0].timeRange;
      }
      if (!timeRange && master?.timeSlots?.length > 0) {
        timeRange = master.isBrakeShift && master.timeSlots.length > 1
          ? `${master.timeSlots[0].timeRange} & ${master.timeSlots[1].timeRange}`
          : master.timeSlots[0].timeRange;
      }
      if (!timeRange && resolved.hasActiveForPeriod && assignment?.startTime && assignment?.endTime && shiftType === String(assignment?.shiftType || '').toUpperCase()) {
        timeRange = formatTimeRange(assignment.startTime, assignment.endTime);
      }

      // Resolve work assignment for selectedMonth
      const empWorkEntries = workAssignments.filter((entry) => {
        const a = entry.assignment;
        if (!a || a.status === 'Inactive') return false;
        const aEmp = a.employeeId;
        const aObjId = String(aEmp?._id || aEmp || '');
        const aStrId = aEmp?.employeeId ? String(aEmp.employeeId) : '';
        const matchesEmp = (emp._id && aObjId === String(emp._id)) || (empIdStr && aStrId === empIdStr);
        if (!matchesEmp) return false;
        const sM = a.startDate ? String(a.startDate).slice(0, 7) : '';
        const eM = a.endDate ? String(a.endDate).slice(0, 7) : '';
        return Boolean(sM && eM && sM <= selectedMonth && eM >= selectedMonth);
      });

      let primaryWork = null;
      const weekWorkMap = {};
      empWorkEntries.forEach((entry) => {
        const wt = entry.workType;
        if (!wt) return;
        const weeks = Array.isArray(entry.assignment.weeksOfMonth) && entry.assignment.weeksOfMonth.length > 0
          ? entry.assignment.weeksOfMonth
          : [1, 2, 3, 4, 5];
        weeks.forEach((w) => {
          weekWorkMap[w] = wt;
        });
      });

      if (scheduleGranularity === 'weekly') {
        primaryWork = weekWorkMap[selectedWeekNum] || empWorkEntries[0]?.workType || null;
      } else {
        primaryWork = empWorkEntries[0]?.workType || null;
      }

      const uniqueWorks = [];
      const seenWt = new Set();
      empWorkEntries.forEach((e) => {
        if (e.workType && !seenWt.has(e.workType.workCode)) {
          seenWt.add(e.workType.workCode);
          uniqueWorks.push(e.workType);
        }
      });

      const weekOffLabel = getWeekOffLabelForEmployee(emp);
      const isObjectIdLike = /^[0-9a-f]{24}$/i.test(empIdStr);
      const displayEmpId = emp.employeeId && !/^[0-9a-f]{24}$/i.test(String(emp.employeeId))
        ? String(emp.employeeId)
        : (isObjectIdLike ? '' : empIdStr);

      return {
        emp,
        empId: empIdStr,
        displayEmpId,
        empName: emp.name || emp.employeeName || 'Unknown',
        department: emp.department || 'Unassigned',
        designation: emp.role || emp.designation || 'Staff',
        assignment,
        assignmentMode,
        assignedMonths,
        fromDate,
        toDate,
        weekShiftMap,
        shiftType,
        shiftName: resolved.shiftName,
        shiftCategory: resolved.shiftCategory,
        timeRange: timeRange || 'Not assigned',
        isAssigned: Boolean(resolved.hasActiveForPeriod && shiftType),
        workAssignment: primaryWork,
        allMonthWorks: uniqueWorks,
        weekWorkMap,
        weekOffLabel,
        avatarClass: AVATAR_COLORS[idx % AVATAR_COLORS.length]
      };
    });
  }, [activeEmployees, shiftAssignmentMap, masterShiftMap, workAssignments, weekOffRecords, selectedMonth, scheduleGranularity, selectedWeekNum]);

  // KPI metrics
  const kpiStats = useMemo(() => {
    const total = employeeRows.length;
    const assigned = employeeRows.filter((r) => r.isAssigned).length;
    const unassigned = Math.max(0, total - assigned);
    return {
      totalEmployees: total,
      activeShifts: masterShifts.length,
      assignedEmployees: assigned,
      unassignedEmployees: unassigned
    };
  }, [employeeRows, masterShifts]);

  // Filtered rows
  const filteredRows = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    return employeeRows.filter((row) => {
      const matchesSearch = !q ||
        row.empName.toLowerCase().includes(q) ||
        row.empId.toLowerCase().includes(q) ||
        row.department.toLowerCase().includes(q) ||
        row.designation.toLowerCase().includes(q) ||
        (row.workAssignment?.workName || '').toLowerCase().includes(q);
      const matchesDept = filterDepartment === 'All Departments' || row.department === filterDepartment;
      const matchesDesig = filterDesignation === 'All Designations' || row.designation === filterDesignation;
      const matchesShift =
        filterShiftType === 'All Shifts' ||
        (filterShiftType === 'Unassigned' ? !row.isAssigned : row.shiftType === filterShiftType);
      const matchesStatus =
        filterStatus === 'all' ||
        (filterStatus === 'assigned' ? row.isAssigned : !row.isAssigned);

      return matchesSearch && matchesDept && matchesDesig && matchesShift && matchesStatus;
    });
  }, [employeeRows, searchTerm, filterDepartment, filterDesignation, filterShiftType, filterStatus]);

  // Filtered distribution shifts
  const filteredDistributionShifts = useMemo(() => {
    if (filterShiftType === 'All Shifts' || filterShiftType === 'Unassigned') return masterShifts;
    return masterShifts.filter((s) => s.shiftType === filterShiftType);
  }, [masterShifts, filterShiftType]);

  // Pagination (shared across Schedule, Calendar, Distribution)
  const activeTotalCount = activeViewTab === 'distribution' ? filteredDistributionShifts.length : filteredRows.length;
  const totalPages = Math.max(1, Math.ceil(activeTotalCount / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * itemsPerPage;
  const paginatedRows = filteredRows.slice(startIdx, startIdx + itemsPerPage);
  const paginatedDistributionShifts = filteredDistributionShifts.slice(startIdx, startIdx + itemsPerPage);

  // Donut Chart Distribution Data
  const shiftOverviewData = useMemo(() => {
    const counts = new Map();
    employeeRows.forEach((row) => {
      const key = row.isAssigned ? row.shiftType : '__UNASSIGNED__';
      const label = row.isAssigned ? (row.shiftName || `Shift ${row.shiftType}`) : 'Unassigned';
      if (!counts.has(key)) counts.set(key, { key, label, count: 0 });
      counts.get(key).count += 1;
    });

    const total = employeeRows.length || 1;
    const items = Array.from(counts.values())
      .sort((a, b) => {
        if (a.key === '__UNASSIGNED__') return 1;
        if (b.key === '__UNASSIGNED__') return -1;
        return b.count - a.count;
      })
      .map((item, idx) => ({
        ...item,
        color: item.key === '__UNASSIGNED__' ? '#cbd5e1' : DONUT_COLORS[idx % (DONUT_COLORS.length - 1)],
        percent: Math.round((item.count / total) * 100)
      }));

    const circumference = 2 * Math.PI * 44;
    let cumulative = 0;
    const segments = items.map((item) => {
      const length = (item.count / total) * circumference;
      const dashOffset = -cumulative;
      cumulative += length;
      return { ...item, length, dashOffset, circumference };
    });

    return { items, segments, total: employeeRows.length };
  }, [employeeRows]);

  // Month Navigation
  const handlePrevMonth = () => {
    const [y, m] = selectedMonth.split('-').map(Number);
    const d = new Date(y, m - 2, 1);
    setSelectedMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };

  const handleNextMonth = () => {
    const [y, m] = selectedMonth.split('-').map(Number);
    const d = new Date(y, m, 1);
    setSelectedMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };

  // Create Shift Modal Openers
  const openCreateRegularModal = () => {
    setShowCreateDropdown(false);
    setCreateForm({
      shiftType: getNextAvailableShiftType(),
      shiftName: '',
      shiftCategory: 'Regular',
      department: '',
      designation: '',
      timeSlots: [{ slotId: `${Date.now()}_1`, startTime: '', endTime: '', timeRange: '', description: '' }],
      isBrakeShift: false
    });
    setError('');
    setSuccess('');
    setShowCustomCreateModal(true);
  };

  const openCreateBrakeModal = () => {
    setShowCreateDropdown(false);
    setCreateForm({
      shiftType: getNextAvailableShiftType(),
      shiftName: '',
      shiftCategory: 'Brake',
      department: '',
      designation: '',
      timeSlots: [
        { slotId: `${Date.now()}_1`, startTime: '', endTime: '', timeRange: '', description: 'Morning Slot' },
        { slotId: `${Date.now()}_2`, startTime: '', endTime: '', timeRange: '', description: 'Evening Slot' }
      ],
      isBrakeShift: true
    });
    setError('');
    setSuccess('');
    setShowBrakeShiftModal(true);
  };

  const getWeekOffRecordForEmployee = (emp) => {
    if (!emp) return null;
    const empId = String(emp.employeeId || emp._id);
    const empObjId = emp._id ? String(emp._id) : '';
    const specific = weekOffRecords.find(
      (rec) =>
        !rec.selectAllEmployees &&
        rec.selectedEmployees?.some(
          (e) => String(e.employeeId) === empId || (empObjId && String(e._id) === empObjId)
        )
    );
    return specific || weekOffRecords.find((r) => r.selectAllEmployees === true) || null;
  };

  const openEmployeeCalendarModal = (row) => {
    if (!row) return;
    setCalendarPreviewModal({
      isOpen: true,
      row,
      month: selectedMonth
    });
  };

  const openEditMasterShiftModal = (shift) => {
    if (!shift) return;
    const rawSlots = Array.isArray(shift.timeSlots) && shift.timeSlots.length > 0 ? shift.timeSlots : [{}];
    const isBrake = Boolean(shift.isBrakeShift);
    const slot1 = extractSlotStartEnd(rawSlots[0]);
    const slot2 = extractSlotStartEnd(rawSlots[1] || {});

    setEditShiftForm({
      _id: shift._id,
      shiftType: String(shift.shiftType || '').toUpperCase(),
      shiftName: shift.shiftName || '',
      shiftCategory: shift.shiftCategory || (isBrake ? 'Brake' : 'Regular'),
      isBrakeShift: isBrake,
      timeSlots: isBrake
        ? [
            { slotId: rawSlots[0]?.slotId || `${shift.shiftType}1`, ...slot1, description: rawSlots[0]?.description || 'Morning Slot' },
            { slotId: rawSlots[1]?.slotId || `${shift.shiftType}2`, ...slot2, description: rawSlots[1]?.description || 'Evening Slot' }
          ]
        : [
            { slotId: rawSlots[0]?.slotId || `${shift.shiftType}1`, ...slot1, description: rawSlots[0]?.description || 'Shift timing' }
          ]
    });
    setError('');
    setShowEditShiftModal(true);
  };

  const handleUpdateMasterShift = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!editShiftForm._id || !editShiftForm.shiftType || !editShiftForm.shiftName) {
      setError('Shift Type and Shift Name are required.');
      return;
    }

    try {
      setEditShiftSubmitting(true);
      const slotsPayload = editShiftForm.timeSlots.map((slot, idx) => ({
        slotId: slot.slotId || `${editShiftForm.shiftType.toUpperCase()}${idx + 1}`,
        startTime: slot.startTime,
        endTime: slot.endTime,
        description: slot.description || (editShiftForm.isBrakeShift ? (idx === 0 ? 'Morning Slot' : 'Evening Slot') : 'Shift timing')
      }));

      const res = await axios.put(`${API_BASE_URL}/shifts/master/${editShiftForm._id}`, {
        shiftType: editShiftForm.shiftType.toUpperCase(),
        shiftName: editShiftForm.shiftName.trim(),
        shiftCategory: editShiftForm.shiftCategory || (editShiftForm.isBrakeShift ? 'Brake' : 'Regular'),
        isBrakeShift: Boolean(editShiftForm.isBrakeShift),
        timeSlots: editShiftForm.isBrakeShift ? slotsPayload : [slotsPayload[0]]
      });

      if (res.data?.success) {
        setSuccess(`Shift ${editShiftForm.shiftType.toUpperCase()} updated successfully!`);
        setShowEditShiftModal(false);
        await fetchData(true);
      } else {
        setError(res.data?.message || 'Failed to update shift');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update shift');
    } finally {
      setEditShiftSubmitting(false);
    }
  };

  const openAssignModalForRow = (row = null) => {
    const { startStr, endStr } = getMonthBounds(selectedMonth);
    setAssignEmpSearch('');
    setAssignDeptFilter('');
    setAssignBulkShift('');
    setAssignBulkWork('');
    setAssignWeekOffDateInput('');

    if (row) {
      const existingWeekShifts = { 1: '', 2: '', 3: '', 4: '', 5: '' };
      [1, 2, 3, 4, 5].forEach((w) => {
        existingWeekShifts[w] = row.weekShiftMap?.[w]?.shiftType || row.shiftType || '';
      });
      const existingWeekWorks = { 1: '', 2: '', 3: '', 4: '', 5: '' };
      [1, 2, 3, 4, 5].forEach((w) => {
        existingWeekWorks[w] = row.weekWorkMap?.[w]?._id || '';
      });

      const woRec = getWeekOffRecordForEmployee(row.emp);
      const isSharedRule = Boolean(
        woRec && (woRec.selectAllEmployees || (woRec.selectedEmployees && woRec.selectedEmployees.length > 1))
      );
      const curMonth = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
      const woMonths = Array.isArray(woRec?.selectedMonths) && woRec.selectedMonths.length > 0
        ? woRec.selectedMonths.filter((m) => m >= curMonth)
        : [selectedMonth >= curMonth ? selectedMonth : curMonth];

      setAssignForm({
        selectedEmployees: [{
          employeeId: row.empId,
          employeeName: row.empName,
          department: row.department === 'Unassigned' ? '' : row.department,
          designation: row.designation === 'Staff' ? '' : row.designation
        }],
        shiftType: row.shiftType || '',
        workTypeId: row.workAssignment?._id || '',
        assignmentMode: row.assignmentMode || 'standard',
        fromDate: (row.fromDate && row.fromDate.slice(0, 7) === selectedMonth) ? row.fromDate : startStr,
        toDate: (row.toDate && row.toDate.slice(0, 7) === selectedMonth) ? row.toDate : endStr,
        selectedMonths: [selectedMonth],
        weekShifts: existingWeekShifts,
        weekWorkTypes: existingWeekWorks,
        updateWeekOff: false,
        existingWeekOffId: woRec?._id || null,
        existingWeekOffShared: isSharedRule,
        weekOffSelectionMode: woRec?.selectionMode || 'weekly',
        weekOffDays: Array.isArray(woRec?.weekOffDays) && woRec.weekOffDays.length > 0
          ? woRec.weekOffDays
          : [row.emp?.weekOffDay || 'Sunday'],
        weekwiseSelection: Array.isArray(woRec?.weekwiseSelection) ? woRec.weekwiseSelection : [],
        weekOffSpecificDates: Array.isArray(woRec?.specificDates) ? woRec.specificDates : [],
        weekOffSelectedMonths: woMonths.length > 0 ? woMonths : [curMonth]
      });
    } else {
      const curMonth = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
      setAssignForm({
        selectedEmployees: [],
        shiftType: '',
        workTypeId: '',
        assignmentMode: 'standard',
        fromDate: startStr,
        toDate: endStr,
        selectedMonths: [selectedMonth],
        weekShifts: { 1: '', 2: '', 3: '', 4: '', 5: '' },
        weekWorkTypes: { 1: '', 2: '', 3: '', 4: '', 5: '' },
        updateWeekOff: false,
        existingWeekOffId: null,
        existingWeekOffShared: false,
        weekOffSelectionMode: 'weekly',
        weekOffDays: ['Sunday'],
        weekwiseSelection: [],
        weekOffSpecificDates: [],
        weekOffSelectedMonths: [selectedMonth >= curMonth ? selectedMonth : curMonth]
      });
    }
    setError('');
    setShowAssignModal(true);
  };

  const handleCreateShift = async (e, isBrake) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (!createForm.shiftType || !createForm.shiftName) {
        return setError('Please enter shift type and name');
      }

      const slots = createForm.timeSlots.map((slot) => {
        const s = { ...slot };
        if (s.startTime && s.endTime) s.timeRange = formatTimeRange(s.startTime, s.endTime);
        return s;
      });

      const res = await axios.post(`${API_BASE_URL}/shifts/create`, {
        clientId,                          // ✅ clientId sent
        shiftType: createForm.shiftType,
        shiftName: createForm.shiftName,
        shiftCategory: createForm.shiftCategory,
        department: createForm.department,
        designation: createForm.designation,
        timeSlots: isBrake ? slots : [slots[0]],
        isBrakeShift: isBrake
      });

      if (res.data.success) {
        setSuccess(`Shift ${createForm.shiftType} created successfully!`);
        await fetchData(true);
        isBrake ? setShowBrakeShiftModal(false) : setShowCustomCreateModal(false);
      } else {
        setError(res.data.message);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create shift');
    }
  };

  const assignWorkTypeHelper = async ({ empDoc, workTypeId, shiftAssignmentId, startDate, endDate, weeksOfMonth = [1, 2, 3, 4, 5] }) => {
    if (!workTypeId || !empDoc?._id) return;
    const startM = startDate.slice(0, 7);
    const endM = endDate.slice(0, 7);

    const existing = workAssignments.find((entry) => {
      const a = entry.assignment;
      if (!a || a.status === 'Inactive') return false;
      const aEmpId = String(a.employeeId?._id || a.employeeId || '');
      if (aEmpId !== String(empDoc._id)) return false;
      if (String(entry.workType?._id) !== String(workTypeId)) return false;
      const sM = a.startDate ? String(a.startDate).slice(0, 7) : '';
      const eM = a.endDate ? String(a.endDate).slice(0, 7) : '';
      return Boolean(sM && eM && sM <= endM && eM >= startM);
    });

    if (existing) {
      const exStart = existing.assignment.startDate ? String(existing.assignment.startDate).slice(0, 10) : '';
      const exEnd = existing.assignment.endDate ? String(existing.assignment.endDate).slice(0, 10) : '';
      if (exStart && exEnd && (exStart < startDate || exEnd > endDate)) {
        if (exStart < startDate) {
          await axios.put(`${API_BASE_URL}/work-types/${workTypeId}/assignments/${existing.assignment._id}`, {
            endDate: addDaysStr(startDate, -1)
          });
        } else {
          await axios.put(`${API_BASE_URL}/work-types/${workTypeId}/assignments/${existing.assignment._id}`, {
            startDate: addDaysStr(endDate, 1)
          });
        }
        await axios.post(`${API_BASE_URL}/work-types/${workTypeId}/assign`, {
          employeeId: empDoc._id,
          shiftId: shiftAssignmentId || null,
          assignmentType: 'monthly',
          startDate,
          endDate,
          daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
          weeksOfMonth,
          remarks: 'Assigned from Shift Management'
        });
      } else {
        await axios.put(`${API_BASE_URL}/work-types/${workTypeId}/assignments/${existing.assignment._id}`, {
          shiftId: shiftAssignmentId || null,
          assignmentType: 'monthly',
          startDate,
          endDate,
          daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
          weeksOfMonth
        });
      }
    } else {
      await axios.post(`${API_BASE_URL}/work-types/${workTypeId}/assign`, {
        employeeId: empDoc._id,
        shiftId: shiftAssignmentId || null,
        assignmentType: 'monthly',
        startDate,
        endDate,
        daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
        weeksOfMonth,
        remarks: 'Assigned from Shift Management'
      });
    }
  };

  const syncWeekWorkTypesForEmpMonths = async ({ empDoc, weekWorkTypesMap, monthsList, shiftAssignmentId }) => {
    if (!empDoc?._id) return;
    const groupedByWt = new Map();
    const assignedWeeks = [];

    [1, 2, 3, 4, 5].forEach((w) => {
      const wtId = weekWorkTypesMap?.[w];
      if (wtId) {
        assignedWeeks.push(w);
        if (!groupedByWt.has(wtId)) groupedByWt.set(wtId, []);
        groupedByWt.get(wtId).push(w);
      }
    });

    if (groupedByWt.size === 0) return;

    const ops = [];
    monthsList.forEach((monthStr) => {
      const { startStr, endStr } = getMonthBounds(monthStr);
      const overlapping = workAssignments.filter((entry) => {
        const a = entry.assignment;
        if (!a || a.status === 'Inactive') return false;
        const aEmpId = String(a.employeeId?._id || a.employeeId || '');
        if (aEmpId !== String(empDoc._id)) return false;
        const sM = a.startDate ? String(a.startDate).slice(0, 7) : '';
        const eM = a.endDate ? String(a.endDate).slice(0, 7) : '';
        return Boolean(sM && eM && sM <= monthStr && eM >= monthStr);
      });

      const handledWtIds = new Set();
      overlapping.forEach((entry) => {
        const existingWtId = String(entry.workType._id);
        const aId = entry.assignment._id;
        const desiredWeeks = groupedByWt.get(existingWtId);

        if (desiredWeeks && desiredWeeks.length > 0) {
          handledWtIds.add(existingWtId);
          ops.push(
            axios.put(`${API_BASE_URL}/work-types/${existingWtId}/assignments/${aId}`, {
              shiftId: shiftAssignmentId || null,
              assignmentType: 'monthly',
              startDate: startStr,
              endDate: endStr,
              daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
              weeksOfMonth: desiredWeeks
            })
          );
        } else {
          const oldWeeks = Array.isArray(entry.assignment.weeksOfMonth) && entry.assignment.weeksOfMonth.length > 0
            ? entry.assignment.weeksOfMonth
            : [1, 2, 3, 4, 5];
          const remainingWeeks = oldWeeks.filter((w) => !assignedWeeks.includes(w));
          if (remainingWeeks.length === 0) {
            ops.push(axios.delete(`${API_BASE_URL}/work-types/${existingWtId}/assignments/${aId}`));
          } else if (remainingWeeks.length !== oldWeeks.length) {
            ops.push(
              axios.put(`${API_BASE_URL}/work-types/${existingWtId}/assignments/${aId}`, {
                weeksOfMonth: remainingWeeks
              })
            );
          }
        }
      });

      groupedByWt.forEach((weeksArr, wtId) => {
        if (handledWtIds.has(String(wtId))) return;
        ops.push(
          axios.post(`${API_BASE_URL}/work-types/${wtId}/assign`, {
            employeeId: empDoc._id,
            shiftId: shiftAssignmentId || null,
            assignmentType: 'monthly',
            startDate: startStr,
            endDate: endStr,
            daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
            weeksOfMonth: weeksArr,
            remarks: 'Week-wise assignment from Shift Management'
          })
        );
      });
    });

    if (ops.length > 0) {
      await Promise.allSettled(ops);
    }
  };

  const executeShiftAndWorkAssignment = async ({
    empList,
    mode,
    shiftType,
    workTypeId,
    fromDate,
    toDate,
    selectedMonths,
    weekShifts,
    weekWorkTypes
  }) => {
    if (!empList || empList.length === 0) {
      return { ok: false, message: 'Please select at least one employee.' };
    }

    let weekwiseShiftsPayload = [];
    let primaryShiftType = shiftType;

    if (mode === 'weekly') {
      weekwiseShiftsPayload = [1, 2, 3, 4, 5]
        .filter((w) => Boolean(weekShifts?.[w]))
        .map((w) => ({ week: w, shiftType: weekShifts[w] }));

      if (weekwiseShiftsPayload.length === 0) {
        return { ok: false, message: 'Please select a shift for at least one week (W1–W5).' };
      }
      primaryShiftType = weekwiseShiftsPayload[0].shiftType;
    } else {
      if (!primaryShiftType) {
        return { ok: false, message: 'Please select a shift.' };
      }
    }

    if (mode === 'standard') {
      if (!fromDate || !toDate || fromDate > toDate) {
        return { ok: false, message: 'Please provide a valid From Date and To Date.' };
      }
    }

    const monthsToApply = selectedMonths && selectedMonths.length > 0 ? selectedMonths : [selectedMonth];

    for (const selEmp of empList) {
      const empDoc = activeEmployees.find(
        (emp) => String(emp.employeeId) === String(selEmp.employeeId) || String(emp._id) === String(selEmp.employeeId)
      );
      const empId = empDoc?.employeeId || selEmp.employeeId;
      const empName = empDoc?.name || empDoc?.employeeName || selEmp.employeeName;

      const shiftRes = await axios.post(`${API_BASE_URL}/shifts/assign`, {
        clientId,                    // ✅ clientId sent (same as AddLocationPage)
        employeeId: empId,
        employeeName: empName,
        shiftType: primaryShiftType,
        assignmentMode: mode,
        fromDate: mode === 'standard' ? fromDate : null,
        toDate: mode === 'standard' ? toDate : null,
        selectedMonths: mode === 'standard' ? [] : monthsToApply,
        targetMonth: selectedMonth,
        weekwiseShifts: mode === 'weekly' ? weekwiseShiftsPayload : []
      });

      if (!shiftRes.data?.success) {
        return { ok: false, message: shiftRes.data?.message || `Failed to assign shift for ${empName}` };
      }

      const shiftAssignmentId = shiftRes.data.data?._id || null;

      if (empDoc?._id) {
        if (mode === 'weekly') {
          await syncWeekWorkTypesForEmpMonths({
            empDoc,
            weekWorkTypesMap: weekWorkTypes,
            monthsList: monthsToApply,
            shiftAssignmentId
          }).catch(() => {});
        } else if (mode === 'monthly' && workTypeId) {
          for (const mStr of monthsToApply) {
            const { startStr, endStr } = getMonthBounds(mStr);
            await assignWorkTypeHelper({
              empDoc,
              workTypeId,
              shiftAssignmentId,
              startDate: startStr,
              endDate: endStr
            }).catch(() => {});
          }
        } else if (mode === 'standard' && workTypeId) {
          await assignWorkTypeHelper({
            empDoc,
            workTypeId,
            shiftAssignmentId,
            startDate: fromDate,
            endDate: toDate
          }).catch(() => {});
        }
      }
    }

    return { ok: true, count: empList.length, primaryShiftType };
  };

  const handleAssignShift = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      setAssignSubmitting(true);
      const result = await executeShiftAndWorkAssignment({
        empList: assignForm.selectedEmployees,
        mode: assignForm.assignmentMode,
        shiftType: assignForm.shiftType,
        workTypeId: assignForm.workTypeId,
        fromDate: assignForm.fromDate,
        toDate: assignForm.toDate,
        selectedMonths: assignForm.selectedMonths,
        weekShifts: assignForm.weekShifts,
        weekWorkTypes: assignForm.weekWorkTypes
      });

      if (!result.ok) {
        setError(result.message);
        return;
      }

      if (assignForm.updateWeekOff) {
        const curMonth = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
        const validMonths = (assignForm.weekOffSelectedMonths || []).filter((m) => m >= curMonth);
        const woPayload = {
          clientId,                    // ✅ clientId sent
          selectedEmployees: assignForm.selectedEmployees.map((emp) => ({
            employeeId: emp.employeeId,
            employeeName: emp.employeeName
          })),
          weekOffDays:
            assignForm.weekOffSelectionMode === 'weekly' && assignForm.weekOffDays.length === 0
              ? ['Sunday']
              : assignForm.weekOffDays,
          specificDates: assignForm.weekOffSpecificDates || [],
          selectAllEmployees: false,
          selectedMonths: validMonths.length > 0 ? validMonths : [curMonth],
          selectionMode: assignForm.weekOffSelectionMode || 'weekly',
          weekwiseSelection:
            assignForm.weekOffSelectionMode === 'weekwise' && assignForm.weekwiseSelection.length === 0
              ? [1, 2, 3, 4, 5].map((w) => ({ week: w, day: 'Sunday' }))
              : assignForm.weekwiseSelection,
          monthlyPattern: []
        };

        if (
          assignForm.existingWeekOffId &&
          !assignForm.existingWeekOffShared &&
          assignForm.selectedEmployees.length === 1
        ) {
          await axios.put(`${API_BASE_URL}/shifts/week-off/${assignForm.existingWeekOffId}`, woPayload);
        } else {
          await axios.post(`${API_BASE_URL}/shifts/week-off`, woPayload);
        }
      }

      setSuccess(
        assignForm.updateWeekOff
          ? `Shift, Work & Week-Off updated for ${result.count} employee(s)!`
          : `Shift updated (${assignForm.assignmentMode}) for ${result.count} employee(s)!`
      );
      await fetchData(true);
      setShowAssignModal(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to assign shift');
    } finally {
      setAssignSubmitting(false);
    }
  };

  const handleQuickAssignSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!quickAssignForm.employeeId) {
      setError('Please select an employee.');
      return;
    }

    const empDoc = activeEmployees.find(
      (emp) => String(emp.employeeId) === String(quickAssignForm.employeeId) || String(emp._id) === String(quickAssignForm.employeeId)
    );
    if (!empDoc) {
      setError('Selected employee not found.');
      return;
    }

    try {
      setQuickAssignSubmitting(true);
      const result = await executeShiftAndWorkAssignment({
        empList: [{
          employeeId: empDoc.employeeId || empDoc._id,
          employeeName: empDoc.name || empDoc.employeeName
        }],
        mode: quickAssignForm.assignmentMode,
        shiftType: quickAssignForm.shiftType,
        workTypeId: quickAssignForm.workTypeId,
        fromDate: quickAssignForm.fromDate,
        toDate: quickAssignForm.toDate,
        selectedMonths: quickAssignForm.selectedMonths,
        weekShifts: quickAssignForm.weekShifts,
        weekWorkTypes: quickAssignForm.weekWorkTypes
      });

      if (!result.ok) {
        setError(result.message);
        return;
      }

      setSuccess(`Shift assigned (${quickAssignForm.assignmentMode}) to ${empDoc.name} successfully!`);
      await fetchData(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to complete quick assignment.');
    } finally {
      setQuickAssignSubmitting(false);
    }
  };

  const handleDeleteAssignment = async (assignmentId, empName) => {
    if (!assignmentId) return;
    if (!window.confirm(`Remove shift assignment for ${empName}?`)) return;
    try {
      const res = await axios.delete(`${API_BASE_URL}/shifts/assignments/${assignmentId}`);
      if (res.data?.success) {
        setSuccess(`Shift assignment removed for ${empName}.`);
        setOpenActionRowId(null);
        await fetchData(true);
      } else {
        setError(res.data?.message || 'Failed to remove shift assignment.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove shift assignment.');
    }
  };

  const handleDeleteMasterShift = async (id, name) => {
    if (window.confirm(`Delete ${name}? This will remove all assignments.`)) {
      try {
        setError('');
        await axios.delete(`${API_BASE_URL}/shifts/master/${id}`);
        setSuccess(`${name} deleted successfully`);
        await fetchData(true);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete shift');
      }
    }
  };

  const resolveViewEmployee = (emp) => {
    const rawId = String(emp?.employeeAssignment?.employeeId || emp?.employeeId || '').trim();
    const matched = allEmployees.find(
      (e) =>
        (rawId && String(e.employeeId || '').toUpperCase() === rawId.toUpperCase()) ||
        (rawId && String(e._id) === rawId)
    );
    const name =
      matched?.name ||
      matched?.employeeName ||
      emp?.employeeAssignment?.employeeName ||
      emp?.employeeName ||
      emp?.name ||
      'Employee';
    const candidateId = matched?.employeeId || rawId;
    const cleanId =
      candidateId && !/^[0-9a-f]{24}$/i.test(String(candidateId))
        ? String(candidateId)
        : '-';
    const department = matched?.department || emp?.department || 'Unassigned';
    return { name, employeeId: cleanId, department };
  };

  const handleViewEmployees = async (shiftType, shiftName) => {
    try {
      const res = await axios.get(`${API_BASE_URL}/shifts/type/${shiftType}/employees`);
      if (res.data.success) {
        const list = res.data.data.employees || [];
        const seen = new Set();
        const normalized = [];
        list.forEach((item) => {
          const resolved = resolveViewEmployee(item);
          const dedupKey = `${resolved.employeeId}|${resolved.name}`.toUpperCase();
          if (!seen.has(dedupKey)) {
            seen.add(dedupKey);
            normalized.push(resolved);
          }
        });
        setViewShiftInfo({ shiftType, shiftName });
        setViewEmployees(normalized);
        setShowViewModal(true);
      }
    } catch (err) {
      setError('Failed to fetch employees');
    }
  };

  const getShiftPillMeta = (shiftName = '', shiftType = '') => {
    const lower = `${shiftName} ${shiftType}`.toLowerCase();
    if (lower.includes('morning') || lower.includes('day') || shiftType === 'A') {
      return {
        cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        icon: <FiSun className="text-emerald-600 text-[11px]" />
      };
    }
    if (lower.includes('evening') || lower.includes('night') || shiftType === 'B' || shiftType === 'C') {
      return {
        cls: 'bg-amber-50 text-amber-700 border-amber-200',
        icon: <FiMoon className="text-amber-600 text-[11px]" />
      };
    }
    return {
      cls: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      icon: <FiClock className="text-indigo-600 text-[11px]" />
    };
  };

  const getWorkPillClass = (workCode = '') => {
    if (!workCode) return WORK_PILL_STYLES[0];
    let hash = 0;
    for (let i = 0; i < workCode.length; i++) {
      hash = (hash * 31 + workCode.charCodeAt(i)) % WORK_PILL_STYLES.length;
    }
    return WORK_PILL_STYLES[hash];
  };

  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else if (safePage <= 3) {
      pages.push(1, 2, 3, 4, '...', totalPages);
    } else if (safePage >= totalPages - 2) {
      pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
    } else {
      pages.push(1, '...', safePage - 1, safePage, safePage + 1, '...', totalPages);
    }
    return pages;
  };

  const renderPaginationBar = (totalCount, label = 'employees') => (
    <div className="px-4 py-2.5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 bg-white">
      <div className="flex items-center gap-2.5 text-xs text-slate-500 font-medium">
        <span>
          Showing <strong className="text-slate-800">{totalCount === 0 ? 0 : startIdx + 1}</strong> to{' '}
          <strong className="text-slate-800">{Math.min(startIdx + itemsPerPage, totalCount)}</strong> of{' '}
          <strong className="text-slate-800">{totalCount}</strong> {label}
        </span>
        <select
          value={itemsPerPage}
          onChange={(e) => {
            setItemsPerPage(Number(e.target.value));
            setCurrentPage(1);
          }}
          className="px-2 py-1 text-xs border border-slate-200 rounded-lg bg-slate-50 text-slate-700 font-semibold outline-none"
        >
          <option value={5}>5 / page</option>
          <option value={10}>10 / page</option>
          <option value={20}>20 / page</option>
          <option value={50}>50 / page</option>
          <option value={100}>100 / page</option>
        </select>
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => setCurrentPage(1)}
          disabled={safePage === 1}
          className="px-2 py-1 text-xs font-bold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40"
        >
          &laquo;
        </button>
        <button
          type="button"
          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          disabled={safePage === 1}
          className="px-2 py-1 text-xs font-bold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40"
        >
          <FaChevronLeft size={9} />
        </button>
        {getPageNumbers().map((page, idx) => (
          <button
            key={idx}
            type="button"
            disabled={page === '...'}
            onClick={() => typeof page === 'number' && setCurrentPage(page)}
            className={`min-w-[28px] px-2.5 py-1 text-xs font-bold rounded-lg border transition-all ${
              page === '...'
                ? 'border-transparent text-slate-400 cursor-default'
                : safePage === page
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {page}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          disabled={safePage === totalPages}
          className="px-2 py-1 text-xs font-bold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40"
        >
          <FaChevronRight size={9} />
        </button>
        <button
          type="button"
          onClick={() => setCurrentPage(totalPages)}
          disabled={safePage === totalPages}
          className="px-2 py-1 text-xs font-bold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40"
        >
          &raquo;
        </button>
      </div>
    </div>
  );

  // Calendar tab day numbers for selectedMonth
  const calendarDays = useMemo(() => {
    const { year, month, daysInMonth } = getMonthBounds(selectedMonth);
    const allDays = Array.from({ length: daysInMonth }, (_, i) => {
      const day = i + 1;
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dayOfWeek = new Date(year, month - 1, day).getDay();
      const weekNum = Math.min(5, Math.ceil(day / 7));
      return { day, dateStr, dayOfWeek, weekNum, shortDay: WEEK_DAYS[dayOfWeek].slice(0, 2) };
    });
    if (scheduleGranularity === 'weekly') {
      return allDays.filter((d) => d.weekNum === selectedWeekNum);
    }
    return allDays;
  }, [selectedMonth, scheduleGranularity, selectedWeekNum]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f6f7fb]">
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 border-4 border-indigo-100 rounded-full" />
          <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f7fb] p-3 sm:p-4 lg:p-5 font-sans text-slate-800 space-y-3.5">

      {/* SUBTLE TOP BREADCRUMB */}
      <div className="hidden sm:flex items-center justify-end text-[11px] font-medium text-slate-400 gap-1.5 -mb-1.5">
        <span>Dashboard</span>
        <span>&rsaquo;</span>
        <span className="text-slate-600 font-semibold">Shift Management</span>
      </div>

      {/* ALERTS */}
      {success && (
        <div className="flex items-center justify-between px-4 py-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold shadow-2xs">
          <div className="flex items-center gap-2">
            <FiCheckCircle className="text-emerald-600 w-4 h-4 flex-shrink-0" />
            <span>{success}</span>
          </div>
          <button type="button" onClick={() => setSuccess('')} className="text-emerald-500 hover:text-emerald-700">
            <FaTimes />
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-center justify-between px-4 py-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-semibold shadow-2xs">
          <div className="flex items-center gap-2">
            <FiAlertCircle className="text-rose-600 w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button type="button" onClick={() => setError('')} className="text-rose-500 hover:text-rose-700">
            <FaTimes />
          </button>
        </div>
      )}

      {/* HEADER & FILTER BAR */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center shadow-md shadow-indigo-200 flex-shrink-0">
            <FiCalendar className="text-xl" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Shift Management
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              Manage shifts, assign to employees and view schedules
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[175px] flex-1 sm:flex-none">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
            <input
              type="text"
              placeholder="Search employees..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>

          <select
            value={filterDepartment}
            onChange={(e) => {
              setFilterDepartment(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer"
          >
            {uniqueDepartments.map((dept) => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>

          <select
            value={filterDesignation}
            onChange={(e) => {
              setFilterDesignation(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer"
          >
            {uniqueDesignations.map((des) => (
              <option key={des} value={des}>{des}</option>
            ))}
          </select>

          <select
            value={filterShiftType}
            onChange={(e) => {
              setFilterShiftType(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer"
          >
            <option value="All Shifts">All Shifts</option>
            <option value="Unassigned">Unassigned</option>
            {masterShifts.map((s) => (
              <option key={s._id} value={s.shiftType}>
                Shift {s.shiftType} - {s.shiftName}
              </option>
            ))}
          </select>

          {/* + Create Shift Dropdown */}
          <div className="relative" ref={createDropdownRef}>
            <button
              type="button"
              onClick={() => setShowCreateDropdown((prev) => !prev)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-bold rounded-xl hover:from-indigo-700 hover:to-violet-700 shadow-sm shadow-indigo-200 transition-all cursor-pointer"
            >
              <FaPlus size={10} />
              <span>Create Shift</span>
              <FaChevronDown size={9} className="ml-0.5 opacity-80" />
            </button>

            {showCreateDropdown && (
              <div className="absolute right-0 mt-1.5 w-48 bg-white rounded-xl border border-slate-200 shadow-xl py-1.5 z-50">
                <button
                  type="button"
                  onClick={openCreateRegularModal}
                  className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 flex items-center gap-2"
                >
                  <FaPlus className="text-indigo-500 text-[10px]" />
                  <span>Create Regular Shift</span>
                </button>
                <button
                  type="button"
                  onClick={openCreateBrakeModal}
                  className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 flex items-center gap-2"
                >
                  <FaPlus className="text-emerald-500 text-[10px]" />
                  <span>Create Brake Shift</span>
                </button>
                <div className="my-1 border-t border-slate-100" />
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateDropdown(false);
                    setShowManageModal(true);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                >
                  <FiSettings className="text-slate-500 text-xs" />
                  <span>Manage Master Shifts</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => openAssignModalForRow(null)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 text-slate-800 text-xs font-bold rounded-xl hover:bg-slate-50 hover:border-indigo-300 transition-all shadow-2xs cursor-pointer"
          >
            <FaUsers className="text-indigo-600 text-xs" />
            <span>Assign Shift</span>
          </button>
        </div>
      </div>

      {/* 4 KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => {
            setFilterStatus('all');
            setCurrentPage(1);
          }}
          className={`text-left bg-white p-4 rounded-2xl border shadow-xs hover:shadow-md transition-all relative overflow-hidden group cursor-pointer ${
            filterStatus === 'all' ? 'border-blue-200 ring-1 ring-blue-100' : 'border-slate-200/80'
          }`}
        >
          <div className="absolute inset-y-0 right-0 w-28 bg-gradient-to-l from-blue-50/90 to-transparent pointer-events-none" />
          <div className="flex items-center gap-3.5 relative">
            <div className="w-11 h-11 rounded-2xl bg-blue-100/90 text-blue-600 flex items-center justify-center flex-shrink-0">
              <FaUsers size={19} />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-600">Total Employees</p>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-slate-900">{kpiStats.totalEmployees}</span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">Active employees</p>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setShowManageModal(true)}
          className="text-left bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all relative overflow-hidden group cursor-pointer"
        >
          <div className="absolute inset-y-0 right-0 w-28 bg-gradient-to-l from-emerald-50/90 to-transparent pointer-events-none" />
          <div className="flex items-center gap-3.5 relative">
            <div className="w-11 h-11 rounded-2xl bg-emerald-100/90 text-emerald-600 flex items-center justify-center flex-shrink-0">
              <FaRegClock size={19} />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-600">Active Shifts</p>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-slate-900">{kpiStats.activeShifts}</span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">Configured shifts</p>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setFilterStatus((prev) => (prev === 'assigned' ? 'all' : 'assigned'));
            setCurrentPage(1);
          }}
          className={`text-left bg-white p-4 rounded-2xl border shadow-xs hover:shadow-md transition-all relative overflow-hidden group cursor-pointer ${
            filterStatus === 'assigned' ? 'border-purple-300 ring-2 ring-purple-100' : 'border-slate-200/80'
          }`}
        >
          <div className="absolute inset-y-0 right-0 w-28 bg-gradient-to-l from-purple-50/90 to-transparent pointer-events-none" />
          <div className="flex items-center gap-3.5 relative">
            <div className="w-11 h-11 rounded-2xl bg-purple-100/90 text-purple-600 flex items-center justify-center flex-shrink-0">
              <FaCheckCircle size={19} />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-600">Assigned Employees</p>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-slate-900">{kpiStats.assignedEmployees}</span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">With shift assignment</p>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setFilterStatus((prev) => (prev === 'unassigned' ? 'all' : 'unassigned'));
            setCurrentPage(1);
          }}
          className={`text-left bg-white p-4 rounded-2xl border shadow-xs hover:shadow-md transition-all relative overflow-hidden group cursor-pointer ${
            filterStatus === 'unassigned' ? 'border-amber-300 ring-2 ring-amber-100' : 'border-slate-200/80'
          }`}
        >
          <div className="absolute inset-y-0 right-0 w-28 bg-gradient-to-l from-orange-50/90 to-transparent pointer-events-none" />
          <div className="flex items-center gap-3.5 relative">
            <div className="w-11 h-11 rounded-2xl bg-orange-100/90 text-orange-500 flex items-center justify-center flex-shrink-0">
              <FiUserX size={19} />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-600">Unassigned Employees</p>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-slate-900">{kpiStats.unassignedEmployees}</span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">Need shift assignment</p>
            </div>
          </div>
        </button>
      </div>

      {/* QUICK SHIFT ASSIGNMENT + SHIFT OVERVIEW (ABOVE TABLE) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-stretch">

        {/* QUICK SHIFT ASSIGNMENT */}
        <div className="xl:col-span-8 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-3.5 sm:p-4 flex flex-col justify-center">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
                <FiCalendar className="text-base" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 leading-tight">Quick Shift Assignment</h3>
                <p className="text-[11px] text-slate-500 font-medium">
                  Assign shift &amp; work by Date Range, Week-Wise (W1–W5), or Monthly
                </p>
              </div>
            </div>

            {/* 3-Mode Switcher */}
            <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-xl border border-slate-200/80 self-start sm:self-auto">
              {[
                { id: 'standard', label: 'Date Range' },
                { id: 'weekly', label: 'Week-Wise' },
                { id: 'monthly', label: 'Monthly' }
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setQuickAssignForm((prev) => ({ ...prev, assignmentMode: m.id }))}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
                    quickAssignForm.assignmentMode === m.id
                      ? 'bg-indigo-600 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleQuickAssignSubmit} className="space-y-2.5">
            {/* MODE 1: STANDARD DATE RANGE */}
            {quickAssignForm.assignmentMode === 'standard' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-end">
                <div className="lg:col-span-3">
                  <label className="block text-[10px] font-bold text-slate-600 mb-1">
                    Select Employee <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={quickAssignForm.employeeId}
                    onChange={(e) => setQuickAssignForm((prev) => ({ ...prev, employeeId: e.target.value }))}
                    className="w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    required
                  >
                    <option value="">Choose Employee</option>
                    {activeEmployees.map((emp) => (
                      <option key={emp._id} value={emp.employeeId || emp._id}>
                        {emp.name || emp.employeeName}{emp.employeeId ? ` (${emp.employeeId})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-600 mb-1">Work Assignment</label>
                  <select
                    value={quickAssignForm.workTypeId}
                    onChange={(e) => setQuickAssignForm((prev) => ({ ...prev, workTypeId: e.target.value }))}
                    className="w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  >
                    <option value="">-- Optional --</option>
                    {workTypes.map((wt) => (
                      <option key={wt._id} value={wt._id}>
                        {wt.workCode} — {wt.workName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-600 mb-1">
                    Shift <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={quickAssignForm.shiftType}
                    onChange={(e) => setQuickAssignForm((prev) => ({ ...prev, shiftType: e.target.value }))}
                    className="w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    required
                  >
                    <option value="">Choose Shift</option>
                    {masterShifts.map((s) => (
                      <option key={s._id} value={s.shiftType}>
                        {s.shiftName} ({s.shiftType})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-600 mb-1">
                    From Date <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={quickAssignForm.fromDate}
                    onChange={(e) => setQuickAssignForm((prev) => ({ ...prev, fromDate: e.target.value }))}
                    className="w-full px-2 py-1.5 text-xs font-semibold border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    required
                  />
                </div>

                <div className="lg:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-600 mb-1">
                    To Date <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={quickAssignForm.toDate}
                    onChange={(e) => setQuickAssignForm((prev) => ({ ...prev, toDate: e.target.value }))}
                    className="w-full px-2 py-1.5 text-xs font-semibold border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    required
                  />
                </div>

                <div className="sm:col-span-2 lg:col-span-1 flex justify-end">
                  <button
                    type="submit"
                    disabled={quickAssignSubmitting}
                    className="w-full lg:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-bold rounded-xl hover:from-indigo-700 hover:to-violet-700 shadow-sm shadow-indigo-200 transition-all disabled:opacity-50 cursor-pointer whitespace-nowrap"
                  >
                    <FaPaperPlane size={10} />
                    <span>{quickAssignSubmitting ? '...' : 'Assign'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* MODE 2: WEEK-WISE (W1 - W5) */}
            {quickAssignForm.assignmentMode === 'weekly' && (
              <div className="space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
                  <div className="sm:col-span-4">
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">
                      Employee <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={quickAssignForm.employeeId}
                      onChange={(e) => setQuickAssignForm((prev) => ({ ...prev, employeeId: e.target.value }))}
                      className="w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-xl bg-slate-50"
                      required
                    >
                      <option value="">Choose Employee</option>
                      {activeEmployees.map((emp) => (
                        <option key={emp._id} value={emp.employeeId || emp._id}>
                          {emp.name || emp.employeeName}{emp.employeeId ? ` (${emp.employeeId})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">Apply Shift to All Weeks</label>
                    <select
                      value={quickBulkShift}
                      onChange={(e) => {
                        const val = e.target.value;
                        setQuickBulkShift(val);
                        if (val) {
                          setQuickAssignForm((prev) => ({
                            ...prev,
                            weekShifts: { 1: val, 2: val, 3: val, 4: val, 5: val }
                          }));
                        }
                      }}
                      className="w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-xl bg-slate-50"
                    >
                      <option value="">-- Quick Fill Shift --</option>
                      {masterShifts.map((s) => (
                        <option key={s._id} value={s.shiftType}>{s.shiftName} ({s.shiftType})</option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">Apply Work to All Weeks</label>
                    <select
                      value={quickBulkWork}
                      onChange={(e) => {
                        const val = e.target.value;
                        setQuickBulkWork(val);
                        setQuickAssignForm((prev) => ({
                          ...prev,
                          weekWorkTypes: { 1: val, 2: val, 3: val, 4: val, 5: val }
                        }));
                      }}
                      className="w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-xl bg-slate-50"
                    >
                      <option value="">-- Quick Fill Work --</option>
                      {workTypes.map((wt) => (
                        <option key={wt._id} value={wt._id}>{wt.workCode} — {wt.workName}</option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={quickAssignSubmitting}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-bold rounded-xl hover:from-indigo-700 hover:to-violet-700 shadow-sm disabled:opacity-50 cursor-pointer"
                    >
                      <FaPaperPlane size={10} />
                      <span>{quickAssignSubmitting ? '...' : 'Assign'}</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                  {[1, 2, 3, 4, 5].map((w) => (
                    <div key={w} className="p-1.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1">
                      <div className="text-[10px] font-extrabold text-indigo-700">Week {w}</div>
                      <select
                        value={quickAssignForm.weekShifts[w] || ''}
                        onChange={(e) => setQuickAssignForm((prev) => ({
                          ...prev,
                          weekShifts: { ...prev.weekShifts, [w]: e.target.value }
                        }))}
                        className="w-full px-1.5 py-1 text-[11px] font-semibold border border-slate-200 rounded-lg bg-white"
                      >
                        <option value="">Shift</option>
                        {masterShifts.map((s) => (
                          <option key={s._id} value={s.shiftType}>{s.shiftType} - {s.shiftName}</option>
                        ))}
                      </select>
                      <select
                        value={quickAssignForm.weekWorkTypes[w] || ''}
                        onChange={(e) => setQuickAssignForm((prev) => ({
                          ...prev,
                          weekWorkTypes: { ...prev.weekWorkTypes, [w]: e.target.value }
                        }))}
                        className="w-full px-1.5 py-1 text-[11px] font-semibold border border-slate-200 rounded-lg bg-white"
                      >
                        <option value="">Work</option>
                        {workTypes.map((wt) => (
                          <option key={wt._id} value={wt._id}>{wt.workCode}</option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-1.5 items-center pt-1">
                  <span className="text-[10px] font-bold text-slate-500 mr-1">Target Months:</span>
                  {assignableMonths.slice(0, 6).map((m) => {
                    const isSel = quickAssignForm.selectedMonths.includes(m);
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setQuickAssignForm((prev) => ({
                          ...prev,
                          selectedMonths: isSel
                            ? (prev.selectedMonths.length > 1 ? prev.selectedMonths.filter((x) => x !== m) : prev.selectedMonths)
                            : [...prev.selectedMonths, m].sort()
                        }))}
                        className={`px-2 py-0.5 text-[10px] font-bold rounded-lg border transition-all cursor-pointer ${
                          isSel
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
                        }`}
                      >
                        {formatMonthLabel(m).replace(' 20', ' \'')}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* MODE 3: MONTHLY (TARGET MONTHS) */}
            {quickAssignForm.assignmentMode === 'monthly' && (
              <div className="space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
                  <div className="sm:col-span-4">
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">
                      Select Employee <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={quickAssignForm.employeeId}
                      onChange={(e) => setQuickAssignForm((prev) => ({ ...prev, employeeId: e.target.value }))}
                      className="w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-xl bg-slate-50"
                      required
                    >
                      <option value="">Choose Employee</option>
                      {activeEmployees.map((emp) => (
                        <option key={emp._id} value={emp.employeeId || emp._id}>
                          {emp.name || emp.employeeName}{emp.employeeId ? ` (${emp.employeeId})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">Work Assignment</label>
                    <select
                      value={quickAssignForm.workTypeId}
                      onChange={(e) => setQuickAssignForm((prev) => ({ ...prev, workTypeId: e.target.value }))}
                      className="w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-xl bg-slate-50"
                    >
                      <option value="">-- Optional --</option>
                      {workTypes.map((wt) => (
                        <option key={wt._id} value={wt._id}>{wt.workCode} — {wt.workName}</option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">
                      Shift <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={quickAssignForm.shiftType}
                      onChange={(e) => setQuickAssignForm((prev) => ({ ...prev, shiftType: e.target.value }))}
                      className="w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-xl bg-slate-50"
                      required
                    >
                      <option value="">Choose Shift</option>
                      {masterShifts.map((s) => (
                        <option key={s._id} value={s.shiftType}>{s.shiftName} ({s.shiftType})</option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={quickAssignSubmitting}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-bold rounded-xl hover:from-indigo-700 hover:to-violet-700 shadow-sm disabled:opacity-50 cursor-pointer"
                    >
                      <FaPaperPlane size={10} />
                      <span>{quickAssignSubmitting ? '...' : 'Assign'}</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 items-center">
                  <span className="text-[10px] font-bold text-slate-500 mr-1">Target Months:</span>
                  {assignableMonths.slice(0, 6).map((m) => {
                    const isSel = quickAssignForm.selectedMonths.includes(m);
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setQuickAssignForm((prev) => ({
                          ...prev,
                          selectedMonths: isSel
                            ? prev.selectedMonths.filter((x) => x !== m)
                            : [...prev.selectedMonths, m].sort()
                        }))}
                        className={`px-2 py-0.5 text-[10px] font-bold rounded-lg border transition-all cursor-pointer ${
                          isSel
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
                        }`}
                      >
                        {formatMonthLabel(m).replace(' 20', ' \'')}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </form>
        </div>

        {/* SHIFT OVERVIEW DONUT CHART */}
        <div className="xl:col-span-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-3.5 sm:p-4 flex flex-col justify-center">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
              <FiPieChart className="text-base" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 leading-tight">Shift Overview</h3>
              <p className="text-[11px] text-slate-500 font-medium">Employee distribution across shifts</p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="relative w-24 h-24 flex-shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 112 112" className="w-full h-full -rotate-90">
                <circle cx="56" cy="56" r="44" stroke="#f1f5f9" strokeWidth="14" fill="transparent" />
                {shiftOverviewData.segments.map((seg) => (
                  <circle
                    key={seg.key}
                    cx="56"
                    cy="56"
                    r="44"
                    stroke={seg.color}
                    strokeWidth="14"
                    fill="transparent"
                    strokeDasharray={`${seg.length} ${seg.circumference}`}
                    strokeDashoffset={seg.dashOffset}
                    className="transition-all duration-700"
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-lg font-extrabold text-slate-900 leading-none">
                  {shiftOverviewData.total}
                </span>
                <span className="text-[9px] font-bold text-slate-400 mt-0.5">Total</span>
              </div>
            </div>

            <div className="flex-1 space-y-1 max-h-24 overflow-y-auto pr-1">
              {shiftOverviewData.items.slice(0, 6).map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-2 text-[11px]">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="font-semibold text-slate-700 truncate">{item.label}</span>
                  </div>
                  <span className="font-bold text-slate-800 whitespace-nowrap">
                    {item.count} <span className="text-slate-400 font-medium">({item.percent}%)</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* MAIN TABS + TABLE / CALENDAR / DISTRIBUTION CARD */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Card Toolbar */}
        <div className="px-4 py-3 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          {/* View Mode Tabs */}
          <div className="inline-flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200/70 self-start">
            <button
              type="button"
              onClick={() => {
                setActiveViewTab('schedule');
                setCurrentPage(1);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeViewTab === 'schedule'
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white'
              }`}
            >
              <FiList className="text-sm" />
              <span>Shift Schedule</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveViewTab('calendar');
                setCurrentPage(1);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeViewTab === 'calendar'
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white'
              }`}
            >
              <FiCalendar className="text-sm" />
              <span>Shift Calendar</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveViewTab('distribution');
                setCurrentPage(1);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeViewTab === 'distribution'
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white'
              }`}
            >
              <FiPieChart className="text-sm" />
              <span>Shift Distribution</span>
            </button>
          </div>

          {/* Month Navigator + Weekly/Monthly Toggle */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex items-center gap-1.5 bg-slate-50 px-2.5 py-1.5 rounded-xl border border-slate-200/80">
              <FaCalendarAlt className="text-indigo-500 text-xs" />
              <span className="text-xs font-bold text-slate-800 min-w-[98px]">
                {formatMonthLabel(selectedMonth)}
              </span>
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-1 rounded-md hover:bg-white text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                title="Previous Month"
              >
                <FiChevronLeft className="text-xs" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className="p-1 rounded-md hover:bg-white text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                title="Next Month"
              >
                <FiChevronRight className="text-xs" />
              </button>
            </div>

            {scheduleGranularity === 'weekly' && (
              <select
                value={selectedWeekNum}
                onChange={(e) => setSelectedWeekNum(Number(e.target.value))}
                className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl px-2.5 py-1.5 outline-none cursor-pointer"
              >
                {[1, 2, 3, 4, 5].map((w) => (
                  <option key={w} value={w}>Week {w}</option>
                ))}
              </select>
            )}

            <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-xl border border-slate-200/80">
              <button
                type="button"
                onClick={() => setScheduleGranularity('weekly')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  scheduleGranularity === 'weekly'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Weekly
              </button>
              <button
                type="button"
                onClick={() => setScheduleGranularity('monthly')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  scheduleGranularity === 'monthly'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Monthly
              </button>
            </div>
          </div>
        </div>

        {/* TAB 1: SHIFT SCHEDULE TABLE */}
        {activeViewTab === 'schedule' && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-[11px] text-black bg-slate-50/90 border-b border-slate-200/80 font-bold">
                  <tr>
                    <th className="px-4 py-2.5 whitespace-nowrap text-black">Employee</th>
                    <th className="px-4 py-2.5 whitespace-nowrap text-black">Department</th>
                    <th className="px-4 py-2.5 whitespace-nowrap text-black">Designation</th>
                    <th className="px-4 py-2.5 whitespace-nowrap text-black">Work Assignment</th>
                    <th className="px-4 py-2.5 whitespace-nowrap text-black">Shift</th>
                    <th className="px-4 py-2.5 whitespace-nowrap text-black">Shift Timing</th>
                    <th className="px-4 py-2.5 whitespace-nowrap text-black">Week Off</th>
                    <th className="px-4 py-2.5 whitespace-nowrap text-black">Status</th>
                    <th className="px-4 py-2.5 text-right whitespace-nowrap text-black">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedRows.length > 0 ? paginatedRows.map((row) => {
                    const shiftPill = getShiftPillMeta(row.shiftName || '', row.shiftType || '');
                    const workClass = getWorkPillClass(row.workAssignment?.workCode || '');
                    const isMenuOpen = openActionRowId === row.empId;

                    return (
                      <tr key={row.empId} className="hover:bg-indigo-50/25 transition-colors">
                        <td className="px-4 py-2.5 whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-extrabold flex-shrink-0 ${row.avatarClass}`}>
                              {getInitials(row.empName)}
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-slate-800 text-xs leading-snug">{row.empName}</p>
                              {row.displayEmpId && (
                                <p className="text-[10px] text-slate-400 font-medium">{row.displayEmpId}</p>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-2.5 text-xs text-slate-600 font-medium whitespace-nowrap">
                          {row.department}
                        </td>

                        <td className="px-4 py-2.5 text-xs text-slate-600 font-medium whitespace-nowrap">
                          {row.designation}
                        </td>

                        <td className="px-4 py-2.5 whitespace-nowrap">
                          {row.workAssignment ? (
                            <div className="flex items-center gap-1 flex-wrap">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-[11px] font-bold border ${workClass}`}
                                title={`${row.workAssignment.workCode} — ${row.workAssignment.workName}`}
                              >
                                <FiBriefcase className="text-[10px]" />
                                <span>{row.workAssignment.workName}</span>
                              </span>
                              {scheduleGranularity === 'monthly' && row.allMonthWorks.length > 1 && (
                                <span
                                  className="px-1.5 py-0.5 text-[10px] font-bold bg-slate-100 text-slate-600 rounded border border-slate-200"
                                  title={row.allMonthWorks.map((w) => `${w.workCode}: ${w.workName}`).join(', ')}
                                >
                                  +{row.allMonthWorks.length - 1}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-medium bg-slate-100 text-slate-400 border border-slate-200">
                              Not Assigned
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-2.5 whitespace-nowrap">
                          {row.isAssigned ? (
                            <div className="flex items-center gap-1 flex-wrap">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-[11px] font-bold border ${shiftPill.cls}`}
                                title={`Shift ${row.shiftType} — ${row.shiftName}`}
                              >
                                {shiftPill.icon}
                                <span>{row.shiftName}</span>
                              </span>
                              {row.assignmentMode === 'weekly' && Object.keys(row.weekShiftMap || {}).length > 0 && (
                                <span
                                  className="px-1.5 py-0.5 text-[9px] font-bold bg-purple-50 text-purple-700 border border-purple-200 rounded"
                                  title={[1, 2, 3, 4, 5].filter((w) => row.weekShiftMap[w]).map((w) => `W${w}:${row.weekShiftMap[w].shiftType}`).join(' ')}
                                >
                                  Week-Wise
                                </span>
                              )}
                              {row.assignmentMode === 'monthly' && row.assignedMonths?.length > 0 && (
                                <span
                                  className="px-1.5 py-0.5 text-[9px] font-bold bg-blue-50 text-blue-700 border border-blue-200 rounded"
                                  title={row.assignedMonths.map((m) => formatMonthLabel(m)).join(', ')}
                                >
                                  {row.assignedMonths.length} Mo
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                              Unassigned
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-2.5 text-xs font-semibold text-slate-700 whitespace-nowrap">
                          {row.isAssigned ? row.timeRange : <span className="text-slate-400 font-normal">Not assigned</span>}
                        </td>

                        <td className="px-4 py-2.5 whitespace-nowrap">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                            {row.weekOffLabel}
                          </span>
                        </td>

                        <td className="px-4 py-2.5 whitespace-nowrap">
                          {row.isAssigned ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                              <span className="w-2 h-2 rounded-full bg-emerald-500" />
                              <span>Active</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600">
                              <span className="w-2 h-2 rounded-full bg-amber-500" />
                              <span>Unassigned</span>
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-2.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5 relative" data-action-menu>
                            <button
                              type="button"
                              onClick={() => openAssignModalForRow(row)}
                              className="w-7 h-7 inline-flex items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white transition-colors"
                              title="Edit / Assign Shift"
                            >
                              <FaEdit size={12} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setOpenActionRowId(isMenuOpen ? null : row.empId)}
                              className="w-7 h-7 inline-flex items-center justify-center rounded-lg bg-slate-50 text-slate-500 hover:bg-slate-200 hover:text-slate-800 border border-slate-200 transition-colors"
                              title="More actions"
                            >
                              <FiMoreHorizontal size={13} />
                            </button>

                            {isMenuOpen && (
                              <div className="absolute right-0 top-8 w-44 bg-white rounded-xl border border-slate-200 shadow-xl py-1 z-50 text-left">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenActionRowId(null);
                                    setSelectedEmployeeDetail(row);
                                    setShowEmployeeDetailModal(true);
                                  }}
                                  className="w-full px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 flex items-center gap-2"
                                >
                                  <FaEye size={11} /> View Schedule Details
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenActionRowId(null);
                                    openAssignModalForRow(row);
                                  }}
                                  className="w-full px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 flex items-center gap-2"
                                >
                                  <FaEdit size={11} /> Change Shift / Work
                                </button>
                                {row.assignment?._id && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteAssignment(row.assignment._id, row.empName)}
                                    className="w-full px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2"
                                  >
                                    <FaTrash size={10} /> Remove Shift
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  }) : (
                    <tr>
                      <td colSpan="9" className="px-5 py-8 text-center text-slate-400 text-xs font-medium">
                        No employees found matching your filter criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {renderPaginationBar(filteredRows.length, 'employees')}
          </>
        )}

        {/* TAB 2: SHIFT CALENDAR MATRIX */}
        {activeViewTab === 'calendar' && (
          <>
            <div className="p-3.5 space-y-2.5">
              <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 font-bold text-orange-700">
                    <span className="w-3 h-3 rounded-xs bg-orange-600 inline-block" /> W/O (Week Off)
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-bold text-slate-700">
                    <span className="px-1.5 py-0.5 rounded bg-gradient-to-r from-emerald-50 to-blue-50 border border-slate-200 text-[10px] font-extrabold">
                      <span className="text-emerald-700">H</span>
                      <span className="text-slate-400 mx-0.5">/</span>
                      <span className="text-blue-700">P</span>
                    </span>
                    Shift / Work Code
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-bold text-emerald-700">
                    <span className="w-3 h-3 rounded-xs bg-emerald-50 border border-emerald-300 inline-block" /> Shift Only
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-bold text-blue-700">
                    <span className="w-3 h-3 rounded-xs bg-blue-50 border border-blue-300 inline-block" /> Work Code Only
                  </span>
                </div>
                <span className="text-slate-500 font-medium">
                  {formatMonthLabel(selectedMonth)}
                </span>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-[11px] border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="sticky left-0 z-10 bg-slate-50 px-3 py-2 text-left font-bold text-slate-700 min-w-[170px] border-r border-slate-200">
                        Employee
                      </th>
                      {calendarDays.map((d) => (
                        <th
                          key={d.dateStr}
                          className={`px-1.5 py-2 text-center font-bold min-w-[42px] border-r border-slate-100 ${
                            d.dayOfWeek === 0 ? 'text-rose-600 bg-rose-50/40' : 'text-slate-600'
                          }`}
                        >
                          <div>{d.day}</div>
                          <div className="text-[9px] font-medium opacity-70">{d.shortDay}</div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedRows.length > 0 ? paginatedRows.map((row) => {
                      const offDates = getWeekOffDatesForEmployee(row.emp, selectedMonth);
                      return (
                        <tr key={row.empId} className="hover:bg-slate-50/60">
                          <td className="sticky left-0 z-10 bg-white px-3 py-1.5 font-bold text-slate-800 border-r border-slate-200 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-extrabold ${row.avatarClass}`}>
                                {getInitials(row.empName)}
                              </span>
                              <div className="truncate max-w-[120px]">{row.empName}</div>
                            </div>
                          </td>
                          {calendarDays.map((d) => {
                            const isOff = offDates.has(d.dateStr);
                            const wt = row.weekWorkMap[d.weekNum];
                            const dayResolved = resolveShiftForPeriod(row.assignment, masterShiftMap, selectedMonth, d.dateStr, d.weekNum);
                            const dayShiftType = dayResolved.hasActiveForPeriod ? dayResolved.shiftType : null;
                            const dayShiftName = dayResolved.hasActiveForPeriod ? dayResolved.shiftName : null;
                            return (
                              <td
                                key={d.dateStr}
                                className="p-1 text-center border-r border-slate-100"
                                title={`${row.empName} • ${d.dateStr} (W${d.weekNum}): ${isOff ? 'Week Off' : `${dayShiftName || 'No Shift'}${wt ? ` • ${wt.workCode} (${wt.workName})` : ''}`}`}
                              >
                                {isOff ? (
                                  <span className="inline-block w-full px-1 py-0.5 rounded text-[9px] font-extrabold bg-orange-600 text-white">
                                    W/O
                                  </span>
                                ) : dayShiftType && wt?.workCode ? (
                                  <span className="inline-flex items-center justify-center w-full px-1 py-0.5 rounded text-[9px] font-extrabold bg-gradient-to-r from-emerald-50 to-blue-50 border border-slate-200 whitespace-nowrap">
                                    <span className="text-emerald-700">{dayShiftType}</span>
                                    <span className="text-slate-400 mx-[1px]">/</span>
                                    <span className="text-blue-700">{wt.workCode}</span>
                                  </span>
                                ) : dayShiftType ? (
                                  <span className="inline-block w-full px-1 py-0.5 rounded text-[9px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    {dayShiftType}
                                  </span>
                                ) : wt?.workCode ? (
                                  <span className="inline-block w-full px-1 py-0.5 rounded text-[9px] font-extrabold bg-blue-50 text-blue-700 border border-blue-200">
                                    {wt.workCode}
                                  </span>
                                ) : (
                                  <span className="inline-block w-full py-0.5 rounded text-[9px] font-extrabold text-slate-300">
                                    -
                                  </span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    }) : (
                      <tr>
                        <td colSpan={calendarDays.length + 1} className="py-8 text-center text-slate-400 text-xs">
                          No employees found matching your filter criteria.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {renderPaginationBar(filteredRows.length, 'employees')}
          </>
        )}

        {/* TAB 3: SHIFT DISTRIBUTION */}
        {activeViewTab === 'distribution' && (
          <>
            <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {paginatedDistributionShifts.length > 0 ? paginatedDistributionShifts.map((shift, idx) => {
                const count = employeeRows.filter((r) => r.shiftType === shift.shiftType).length;
                const pct = employeeRows.length ? Math.round((count / employeeRows.length) * 100) : 0;
                const color = DONUT_COLORS[(startIdx + idx) % (DONUT_COLORS.length - 1)];

                const timingText = shift.isBrakeShift && shift.timeSlots?.length > 1
                  ? shift.timeSlots.map((s) => s.timeRange).filter(Boolean).join(' & ')
                  : (shift.timeSlots?.[0]?.timeRange || 'No timing');

                return (
                  <div
                    key={shift._id}
                    className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/40 hover:border-indigo-300 hover:bg-white transition-all space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="px-2 py-0.5 text-[10px] font-extrabold bg-indigo-100 text-indigo-700 rounded border border-indigo-200">
                          Shift {shift.shiftType}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900 mt-1 truncate">{shift.shiftName}</h4>
                        <p className="text-[11px] text-slate-500 font-medium">
                          {timingText} • {shift.shiftCategory || 'Regular'}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => handleViewEmployees(shift.shiftType, shift.shiftName)}
                          className="p-2 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
                          title="View Employees"
                        >
                          <FaEye size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditMasterShiftModal(shift)}
                          className="p-2 text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
                          title="Edit Shift & Timing"
                        >
                          <FaEdit size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMasterShift(shift._id, `Shift ${shift.shiftType} (${shift.shiftName})`)}
                          className="p-2 text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors"
                          title="Delete Shift"
                        >
                          <FaTrash size={13} />
                        </button>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs font-bold mb-1">
                        <span className="text-slate-600">{count} Employees</span>
                        <span style={{ color }}>{pct}%</span>
                      </div>
                      <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${pct}%`, backgroundColor: color }}
                        />
                      </div>
                    </div>
                  </div>
                );
              }) : (
                <div className="col-span-full py-8 text-center text-slate-400 text-xs">
                  No shifts configured yet.
                </div>
              )}
            </div>

            {renderPaginationBar(filteredDistributionShifts.length, 'shifts')}
          </>
        )}
      </div>

      {/* ================= MODALS ================= */}

      {/* Employee Schedule Detail Modal */}
      {showEmployeeDetailModal && selectedEmployeeDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">{selectedEmployeeDetail.empName}</h3>
                <p className="text-xs text-slate-500 font-medium">
                  {selectedEmployeeDetail.displayEmpId ? `ID: ${selectedEmployeeDetail.displayEmpId} • ` : ''}
                  {selectedEmployeeDetail.department} • {selectedEmployeeDetail.designation}
                </p>
              </div>
              <button type="button" onClick={() => setShowEmployeeDetailModal(false)} className="text-slate-400 hover:text-slate-700">
                <FaTimes size={15} />
              </button>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between p-2.5 bg-slate-50 rounded-xl">
                <span className="text-slate-500 font-medium">Shift:</span>
                <span className="font-bold text-slate-800">
                  {selectedEmployeeDetail.isAssigned
                    ? `${selectedEmployeeDetail.shiftName} (${selectedEmployeeDetail.shiftType})`
                    : 'Unassigned'}
                </span>
              </div>
              <div className="flex justify-between p-2.5 bg-slate-50 rounded-xl">
                <span className="text-slate-500 font-medium">Shift Timing:</span>
                <span className="font-bold text-indigo-700">{selectedEmployeeDetail.timeRange}</span>
              </div>
              <div className="flex justify-between p-2.5 bg-slate-50 rounded-xl">
                <span className="text-slate-500 font-medium">Week Off:</span>
                <span className="font-bold text-purple-700">{selectedEmployeeDetail.weekOffLabel}</span>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-xl">
                <span className="text-slate-500 font-medium block mb-1">Work Types ({formatMonthLabel(selectedMonth)}):</span>
                {selectedEmployeeDetail.allMonthWorks.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedEmployeeDetail.allMonthWorks.map((w) => (
                      <span key={w.workCode} className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 font-bold text-[11px]">
                        {w.workCode} — {w.workName}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-slate-400 italic">No work types assigned this month</span>
                )}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowEmployeeDetailModal(false)}
                className="px-3.5 py-2 text-xs font-semibold text-slate-600 border border-slate-200 rounded-xl hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const row = selectedEmployeeDetail;
                  setShowEmployeeDetailModal(false);
                  openAssignModalForRow(row);
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700"
              >
                Update Shift
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manage Shifts Modal */}
      {showManageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl flex flex-col max-h-[85vh]">
            <div className="flex justify-between items-center p-4 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <FiSettings className="text-indigo-600" /> Manage Master Shifts
              </h3>
              <button type="button" onClick={() => setShowManageModal(false)} className="text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 p-2 rounded-full transition-colors">
                <FaTimes size={15} />
              </button>
            </div>

            <div className="overflow-y-auto flex-1">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 z-10">
                  <tr>
                    <th className="px-5 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Shift Type &amp; Name</th>
                    <th className="px-5 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Time</th>
                    <th className="px-5 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Category</th>
                    <th className="px-5 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {masterShifts.length > 0 ? masterShifts.map((shift) => (
                    <tr key={shift._id} className="hover:bg-indigo-50/40 transition-colors">
                      <td className="px-5 py-3 font-bold text-slate-800 flex items-center gap-2.5 text-xs">
                        <span className="px-2 py-0.5 text-[10px] font-extrabold bg-indigo-100 text-indigo-700 rounded">
                          {shift.shiftType}
                        </span>
                        <span>{shift.shiftName}</span>
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-600 font-medium">
                        {shift.isBrakeShift && shift.timeSlots?.length > 1
                          ? shift.timeSlots.map((s) => s.timeRange).filter(Boolean).join(' & ')
                          : (shift.timeSlots?.[0]?.timeRange || 'Not set')}
                      </td>
                      <td className="px-5 py-3">
                        <span className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold ${
                          shift.shiftCategory === 'Regular' ? 'bg-indigo-100 text-indigo-700' :
                          shift.shiftCategory === 'Brake' ? 'bg-pink-100 text-pink-700' :
                          shift.shiftCategory === 'Part Time' ? 'bg-amber-100 text-amber-700' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {shift.shiftCategory}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right flex justify-end gap-2">
                        <button type="button" onClick={() => { setShowManageModal(false); handleViewEmployees(shift.shiftType, shift.shiftName); }} className="p-1.5 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors" title="View Employees">
                          <FaEye size={13} />
                        </button>
                        <button type="button" onClick={() => openEditMasterShiftModal(shift)} className="p-1.5 text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors" title="Edit Shift & Timing">
                          <FaEdit size={13} />
                        </button>
                        <button type="button" onClick={() => handleDeleteMasterShift(shift._id, `Shift ${shift.shiftType} (${shift.shiftName})`)} className="p-1.5 text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors" title="Delete Shift">
                          <FaTrash size={13} />
                        </button>
                      </td>
                    </tr>
                  )) : (
                    <tr><td colSpan="4" className="px-5 py-8 text-center text-slate-400 font-medium">No master shifts created yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* View Employees Modal */}
      {showViewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl flex flex-col max-h-[80vh]">
            <div className="flex justify-between items-center p-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Shift {viewShiftInfo.shiftType} Employees</h3>
                <p className="text-xs font-semibold text-indigo-600 mt-0.5">
                  {viewShiftInfo.shiftName} • {viewEmployees.length} Employee(s)
                </p>
              </div>
              <button type="button" onClick={() => setShowViewModal(false)} className="text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 p-2 rounded-full transition-colors">
                <FaTimes size={15} />
              </button>
            </div>

            <div className="overflow-y-auto p-4 flex-1">
              {viewEmployees.length > 0 ? (
                <ul className="space-y-2">
                  {viewEmployees.map((emp, idx) => (
                    <li key={`${emp.employeeId}-${idx}`} className="flex items-center justify-between px-3 py-2.5 bg-slate-50 border border-slate-100 rounded-xl hover:border-indigo-200 transition-colors">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-xs flex-shrink-0">
                          {getInitials(emp.name)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-xs text-slate-900 truncate">{emp.name}</p>
                          <p className="text-[10px] font-bold text-slate-500 bg-white px-2 py-0.5 rounded-md border border-slate-200 mt-0.5 inline-block">
                            ID: {emp.employeeId}
                          </p>
                        </div>
                      </div>
                      <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-lg flex-shrink-0 ${
                        (emp.department && emp.department !== 'Unassigned')
                          ? 'bg-indigo-100 text-indigo-700 border border-indigo-200'
                          : 'bg-slate-200 text-slate-600 border border-slate-300'
                      }`}>
                        {emp.department || 'Unassigned'}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-slate-400">
                  <FaUsers size={36} className="mb-2 opacity-30" />
                  <p className="text-xs font-medium">No employees assigned to this shift.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create Regular Shift Modal */}
      {showCustomCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-lg font-extrabold text-slate-900">Create Regular Shift</h3>
              <button type="button" onClick={() => setShowCustomCreateModal(false)} className="text-slate-400 hover:text-slate-700">
                <FaTimes size={16} />
              </button>
            </div>
            <form onSubmit={(e) => handleCreateShift(e, false)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Type (A-Z)</label>
                  <input type="text" maxLength="1" className="w-full border border-slate-300 p-2.5 rounded-xl text-sm font-bold uppercase focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none" value={createForm.shiftType} onChange={(e) => setCreateForm({ ...createForm, shiftType: e.target.value.toUpperCase() })} required />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Shift Name</label>
                  <input type="text" className="w-full border border-slate-300 p-2.5 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none" value={createForm.shiftName} onChange={(e) => setCreateForm({ ...createForm, shiftName: e.target.value })} placeholder="e.g. Morning" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Department</label>
                  <select className="w-full border border-slate-300 p-2.5 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none bg-white" value={createForm.department} onChange={(e) => setCreateForm({ ...createForm, department: e.target.value })}>
                    <option value="">All</option>
                    {uniqueDepartments.filter((d) => d !== 'All Departments').map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Designation</label>
                  <select className="w-full border border-slate-300 p-2.5 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none bg-white" value={createForm.designation} onChange={(e) => setCreateForm({ ...createForm, designation: e.target.value })}>
                    <option value="">All</option>
                    {uniqueDesignations.filter((d) => d !== 'All Designations').map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Start Time</label>
                  <input type="time" className="w-full border border-slate-300 p-2.5 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none" value={createForm.timeSlots[0].startTime} onChange={(e) => setCreateForm({ ...createForm, timeSlots: [{ ...createForm.timeSlots[0], startTime: e.target.value }] })} required />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">End Time</label>
                  <input type="time" className="w-full border border-slate-300 p-2.5 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none" value={createForm.timeSlots[0].endTime} onChange={(e) => setCreateForm({ ...createForm, timeSlots: [{ ...createForm.timeSlots[0], endTime: e.target.value }] })} required />
                </div>
              </div>
              {error && <p className="text-rose-500 text-xs font-bold bg-rose-50 p-2.5 rounded-xl border border-rose-100">{error}</p>}
              <button type="submit" className="w-full bg-indigo-600 text-white py-3 rounded-xl text-sm font-bold hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-200 transition-all mt-2">Create Shift</button>
            </form>
          </div>
        </div>
      )}

      {/* Create Brake Shift Modal */}
      {showBrakeShiftModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-lg font-extrabold text-slate-900">Create Brake Shift</h3>
              <button type="button" onClick={() => setShowBrakeShiftModal(false)} className="text-slate-400 hover:text-slate-700">
                <FaTimes size={16} />
              </button>
            </div>
            <form onSubmit={(e) => handleCreateShift(e, true)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Type (A-Z)</label>
                  <input type="text" maxLength="1" className="w-full border border-slate-300 p-2.5 rounded-xl text-sm font-bold uppercase focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none" value={createForm.shiftType} onChange={(e) => setCreateForm({ ...createForm, shiftType: e.target.value.toUpperCase() })} required />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Shift Name</label>
                  <input type="text" className="w-full border border-slate-300 p-2.5 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none" value={createForm.shiftName} onChange={(e) => setCreateForm({ ...createForm, shiftName: e.target.value })} placeholder="e.g. Brake A" required />
                </div>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <p className="text-xs font-bold text-indigo-700 mb-2 uppercase tracking-wide">Morning Slot</p>
                <div className="grid grid-cols-2 gap-3">
                  <input type="time" className="w-full border border-slate-300 p-2 rounded-lg text-sm font-semibold outline-none focus:border-indigo-500" value={createForm.timeSlots[0].startTime} onChange={(e) => setCreateForm({ ...createForm, timeSlots: [{ ...createForm.timeSlots[0], startTime: e.target.value }, createForm.timeSlots[1]] })} required />
                  <input type="time" className="w-full border border-slate-300 p-2 rounded-lg text-sm font-semibold outline-none focus:border-indigo-500" value={createForm.timeSlots[0].endTime} onChange={(e) => setCreateForm({ ...createForm, timeSlots: [{ ...createForm.timeSlots[0], endTime: e.target.value }, createForm.timeSlots[1]] })} required />
                </div>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <p className="text-xs font-bold text-pink-700 mb-2 uppercase tracking-wide">Evening Slot</p>
                <div className="grid grid-cols-2 gap-3">
                  <input type="time" className="w-full border border-slate-300 p-2 rounded-lg text-sm font-semibold outline-none focus:border-indigo-500" value={createForm.timeSlots[1].startTime} onChange={(e) => setCreateForm({ ...createForm, timeSlots: [createForm.timeSlots[0], { ...createForm.timeSlots[1], startTime: e.target.value }] })} required />
                  <input type="time" className="w-full border border-slate-300 p-2 rounded-lg text-sm font-semibold outline-none focus:border-indigo-500" value={createForm.timeSlots[1].endTime} onChange={(e) => setCreateForm({ ...createForm, timeSlots: [createForm.timeSlots[0], { ...createForm.timeSlots[1], endTime: e.target.value }] })} required />
                </div>
              </div>
              {error && <p className="text-rose-500 text-xs font-bold bg-rose-50 p-2.5 rounded-xl border border-rose-100">{error}</p>}
              <button type="submit" className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white py-3 rounded-xl text-sm font-bold hover:shadow-lg hover:shadow-emerald-200 transition-all mt-2">Create Brake Shift</button>
            </form>
          </div>
        </div>
      )}

      {/* Assign / Edit Shift Modal */}
      {showAssignModal && (() => {
        const searchLower = assignEmpSearch.toLowerCase();
        const filteredModalEmps = activeEmployees.filter((emp) => {
          const matchesSearch = !assignEmpSearch ||
            (emp.name || emp.employeeName || '').toLowerCase().includes(searchLower) ||
            (emp.employeeId || '').toLowerCase().includes(searchLower);
          const matchesDept = !assignDeptFilter || emp.department === assignDeptFilter;
          return matchesSearch && matchesDept;
        });

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/40 backdrop-blur-sm">
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
              <div className="flex justify-between items-center px-5 py-3.5 border-b border-slate-100 bg-gradient-to-r from-indigo-50/80 via-white to-purple-50/50">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">Assign Employee Shift</h3>
                  <p className="text-[11px] text-slate-500 font-medium">
                    Assign shift &amp; work by Date Range, Week-Wise (W1–W5), or Monthly
                  </p>
                </div>
                <button type="button" onClick={() => setShowAssignModal(false)} className="text-slate-400 hover:text-slate-700 p-1.5 rounded-full hover:bg-slate-100">
                  <FaTimes size={15} />
                </button>
              </div>

              <form onSubmit={handleAssignShift} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
                {/* Employee Selector */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">
                      Employees ({assignForm.selectedEmployees.length} selected)
                    </label>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setAssignForm((prev) => {
                            const map = new Map(prev.selectedEmployees.map((e) => [String(e.employeeId), e]));
                            filteredModalEmps.forEach((emp) => {
                              const id = String(emp.employeeId || emp._id);
                              if (!map.has(id)) {
                                map.set(id, {
                                  employeeId: id,
                                  employeeName: emp.name || emp.employeeName || 'Unknown',
                                  department: emp.department || '',
                                  designation: emp.role || emp.designation || ''
                                });
                              }
                            });
                            return { ...prev, selectedEmployees: Array.from(map.values()) };
                          });
                        }}
                        className="px-2 py-0.5 text-[10px] font-bold bg-indigo-600 text-white rounded hover:bg-indigo-700"
                      >
                        Select All ({filteredModalEmps.length})
                      </button>
                      {assignForm.selectedEmployees.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setAssignForm((prev) => ({ ...prev, selectedEmployees: [] }))}
                          className="px-2 py-0.5 text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded hover:bg-rose-100"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Search employee name or ID..."
                      value={assignEmpSearch}
                      onChange={(e) => setAssignEmpSearch(e.target.value)}
                      className="px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-indigo-500"
                    />
                    <select
                      value={assignDeptFilter}
                      onChange={(e) => setAssignDeptFilter(e.target.value)}
                      className="px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="">All Departments</option>
                      {uniqueDepartments.filter((d) => d !== 'All Departments').map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>

                  <div className="max-h-36 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100 bg-white">
                    {filteredModalEmps.map((emp) => {
                      const empId = String(emp.employeeId || emp._id);
                      const empName = emp.name || emp.employeeName || 'Unknown';
                      const checked = assignForm.selectedEmployees.some((e) => String(e.employeeId) === empId);
                      return (
                        <label
                          key={emp._id}
                          className={`flex items-center justify-between gap-2 px-3 py-1.5 cursor-pointer text-xs ${
                            checked ? 'bg-indigo-50/70' : 'hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                const isCh = e.target.checked;
                                setAssignForm((prev) => ({
                                  ...prev,
                                  selectedEmployees: isCh
                                    ? [...prev.selectedEmployees, {
                                        employeeId: empId,
                                        employeeName: empName,
                                        department: emp.department || '',
                                        designation: emp.role || emp.designation || ''
                                      }]
                                    : prev.selectedEmployees.filter((item) => String(item.employeeId) !== empId)
                                }));
                              }}
                              className="w-3.5 h-3.5 text-indigo-600 rounded border-slate-300"
                            />
                            <span className="font-semibold text-slate-800 truncate">{empName}</span>
                            {emp.employeeId && (
                              <span className="text-[10px] text-slate-400 font-medium">({emp.employeeId})</span>
                            )}
                          </div>
                          <span className="text-[10px] font-semibold text-slate-500">{emp.department || '-'}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* 3 Assignment Mode Tabs */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    Assignment Mode
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'standard', label: 'Date Range', desc: 'From – To dates' },
                      { id: 'weekly', label: 'Week-Wise (W1–W5)', desc: 'Shift per week' },
                      { id: 'monthly', label: 'Monthly', desc: 'Target months' }
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setAssignForm((prev) => ({ ...prev, assignmentMode: m.id }))}
                        className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                          assignForm.assignmentMode === m.id
                            ? 'border-indigo-600 bg-indigo-50/80 ring-1 ring-indigo-500/30'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="text-xs font-bold text-slate-900">{m.label}</div>
                        <div className="text-[10px] text-slate-500">{m.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* MODE 1: DATE RANGE */}
                {assignForm.assignmentMode === 'standard' && (
                  <div className="space-y-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Select Shift *</label>
                        <select
                          className="w-full border border-slate-300 p-2 rounded-xl text-xs font-semibold bg-white outline-none focus:border-indigo-500"
                          value={assignForm.shiftType}
                          onChange={(e) => setAssignForm((prev) => ({ ...prev, shiftType: e.target.value }))}
                          required
                        >
                          <option value="">Choose Shift</option>
                          {masterShifts.map((s) => (
                            <option key={s._id} value={s.shiftType}>
                              Shift {s.shiftType} - {s.shiftName} ({s.timeSlots?.[0]?.timeRange || 'No time'})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Work Assignment (Optional)</label>
                        <select
                          className="w-full border border-slate-300 p-2 rounded-xl text-xs font-semibold bg-white outline-none focus:border-indigo-500"
                          value={assignForm.workTypeId}
                          onChange={(e) => setAssignForm((prev) => ({ ...prev, workTypeId: e.target.value }))}
                        >
                          <option value="">-- Optional --</option>
                          {workTypes.map((wt) => (
                            <option key={wt._id} value={wt._id}>{wt.workCode} — {wt.workName}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">From Date *</label>
                        <input
                          type="date"
                          value={assignForm.fromDate}
                          onChange={(e) => setAssignForm((prev) => ({ ...prev, fromDate: e.target.value }))}
                          className="w-full border border-slate-300 p-2 rounded-xl text-xs font-semibold bg-white"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">To Date *</label>
                        <input
                          type="date"
                          value={assignForm.toDate}
                          onChange={(e) => setAssignForm((prev) => ({ ...prev, toDate: e.target.value }))}
                          className="w-full border border-slate-300 p-2 rounded-xl text-xs font-semibold bg-white"
                          required
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* MODE 2: WEEK-WISE */}
                {assignForm.assignmentMode === 'weekly' && (
                  <div className="space-y-2.5 p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 mb-1">Quick Fill Shift (All Weeks)</label>
                        <select
                          value={assignBulkShift}
                          onChange={(e) => {
                            const val = e.target.value;
                            setAssignBulkShift(val);
                            if (val) {
                              setAssignForm((prev) => ({
                                ...prev,
                                weekShifts: { 1: val, 2: val, 3: val, 4: val, 5: val }
                              }));
                            }
                          }}
                          className="w-full border border-slate-300 p-1.5 rounded-lg text-xs font-semibold bg-white"
                        >
                          <option value="">-- Apply Shift to W1–W5 --</option>
                          {masterShifts.map((s) => (
                            <option key={s._id} value={s.shiftType}>Shift {s.shiftType} - {s.shiftName}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 mb-1">Quick Fill Work Type (All Weeks)</label>
                        <select
                          value={assignBulkWork}
                          onChange={(e) => {
                            const val = e.target.value;
                            setAssignBulkWork(val);
                            setAssignForm((prev) => ({
                              ...prev,
                              weekWorkTypes: { 1: val, 2: val, 3: val, 4: val, 5: val }
                            }));
                          }}
                          className="w-full border border-slate-300 p-1.5 rounded-lg text-xs font-semibold bg-white"
                        >
                          <option value="">-- Apply Work to W1–W5 --</option>
                          {workTypes.map((wt) => (
                            <option key={wt._id} value={wt._id}>{wt.workCode} — {wt.workName}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      {[1, 2, 3, 4, 5].map((w) => (
                        <div key={w} className="grid grid-cols-12 gap-2 items-center bg-white p-1.5 rounded-lg border border-slate-200">
                          <span className="col-span-2 text-xs font-extrabold text-indigo-700 pl-1">Week {w}</span>
                          <select
                            value={assignForm.weekShifts[w] || ''}
                            onChange={(e) => setAssignForm((prev) => ({
                              ...prev,
                              weekShifts: { ...prev.weekShifts, [w]: e.target.value }
                            }))}
                            className="col-span-5 border border-slate-200 p-1.5 rounded-lg text-xs font-semibold bg-slate-50"
                          >
                            <option value="">-- Select Shift --</option>
                            {masterShifts.map((s) => (
                              <option key={s._id} value={s.shiftType}>
                                {s.shiftType} - {s.shiftName}
                              </option>
                            ))}
                          </select>
                          <select
                            value={assignForm.weekWorkTypes[w] || ''}
                            onChange={(e) => setAssignForm((prev) => ({
                              ...prev,
                              weekWorkTypes: { ...prev.weekWorkTypes, [w]: e.target.value }
                            }))}
                            className="col-span-5 border border-slate-200 p-1.5 rounded-lg text-xs font-semibold bg-slate-50"
                          >
                            <option value="">-- Work Type (Opt) --</option>
                            {workTypes.map((wt) => (
                              <option key={wt._id} value={wt._id}>{wt.workCode} — {wt.workName}</option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-1">Target Months (for Work &amp; Roster)</label>
                      <div className="flex flex-wrap gap-1.5">
                        {assignableMonths.slice(0, 8).map((m) => {
                          const isSel = assignForm.selectedMonths.includes(m);
                          return (
                            <button
                              key={m}
                              type="button"
                              onClick={() => setAssignForm((prev) => ({
                                ...prev,
                                selectedMonths: isSel
                                  ? prev.selectedMonths.filter((x) => x !== m)
                                  : [...prev.selectedMonths, m].sort()
                              }))}
                              className={`px-2 py-1 text-[10px] font-bold rounded-lg border cursor-pointer ${
                                isSel
                                  ? 'bg-indigo-600 text-white border-indigo-600'
                                  : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
                              }`}
                            >
                              {formatMonthLabel(m)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* MODE 3: MONTHLY */}
                {assignForm.assignmentMode === 'monthly' && (
                  <div className="space-y-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Select Shift *</label>
                        <select
                          className="w-full border border-slate-300 p-2 rounded-xl text-xs font-semibold bg-white outline-none focus:border-indigo-500"
                          value={assignForm.shiftType}
                          onChange={(e) => setAssignForm((prev) => ({ ...prev, shiftType: e.target.value }))}
                          required
                        >
                          <option value="">Choose Shift</option>
                          {masterShifts.map((s) => (
                            <option key={s._id} value={s.shiftType}>
                              Shift {s.shiftType} - {s.shiftName} ({s.timeSlots?.[0]?.timeRange || 'No time'})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Work Assignment (Optional)</label>
                        <select
                          className="w-full border border-slate-300 p-2 rounded-xl text-xs font-semibold bg-white outline-none focus:border-indigo-500"
                          value={assignForm.workTypeId}
                          onChange={(e) => setAssignForm((prev) => ({ ...prev, workTypeId: e.target.value }))}
                        >
                          <option value="">-- Optional --</option>
                          {workTypes.map((wt) => (
                            <option key={wt._id} value={wt._id}>{wt.workCode} — {wt.workName}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1.5">
                        Apply Shift To Target Months
                      </label>
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                        {assignableMonths.map((m) => {
                          const isSel = assignForm.selectedMonths.includes(m);
                          return (
                            <button
                              key={m}
                              type="button"
                              onClick={() => setAssignForm((prev) => ({
                                ...prev,
                                selectedMonths: isSel
                                  ? prev.selectedMonths.filter((x) => x !== m)
                                  : [...prev.selectedMonths, m].sort()
                              }))}
                              className={`px-2 py-1.5 text-[11px] font-bold rounded-lg border transition-all cursor-pointer ${
                                isSel
                                  ? 'bg-indigo-600 text-white border-indigo-600'
                                  : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-400'
                              }`}
                            >
                              {formatMonthLabel(m)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {error && <p className="text-rose-500 text-xs font-bold bg-rose-50 p-2.5 rounded-xl border border-rose-100">{error}</p>}

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowAssignModal(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 border border-slate-200 rounded-xl hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={assignSubmitting}
                    className="px-5 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 shadow-sm disabled:opacity-50"
                  >
                    {assignSubmitting ? 'Saving...' : 'Assign Shift'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        );
      })()}

      {/* Edit Master Shift Modal */}
      {showEditShiftModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto border border-slate-200">
            <div className="flex justify-between items-center mb-5">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">Edit Shift &amp; Timing</h3>
                <p className="text-[11px] text-slate-500 font-medium">
                  Updating shift timing also updates active employee assignments on this shift
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowEditShiftModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-full hover:bg-slate-100"
              >
                <FaTimes size={16} />
              </button>
            </div>

            <form onSubmit={handleUpdateMasterShift} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1 uppercase tracking-wide">
                    Shift Code *
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={editShiftForm.shiftType}
                    onChange={(e) => setEditShiftForm((prev) => ({ ...prev, shiftType: e.target.value.toUpperCase() }))}
                    className="w-full border border-slate-300 p-2.5 rounded-xl text-sm font-bold uppercase focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1 uppercase tracking-wide">
                    Shift Name *
                  </label>
                  <input
                    type="text"
                    value={editShiftForm.shiftName}
                    onChange={(e) => setEditShiftForm((prev) => ({ ...prev, shiftName: e.target.value }))}
                    className="w-full border border-slate-300 p-2.5 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 items-end">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1 uppercase tracking-wide">
                    Category
                  </label>
                  <select
                    value={editShiftForm.shiftCategory}
                    onChange={(e) => setEditShiftForm((prev) => ({ ...prev, shiftCategory: e.target.value }))}
                    className="w-full border border-slate-300 p-2.5 rounded-xl text-xs font-semibold bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  >
                    <option value="Regular">Regular</option>
                    <option value="Full Time">Full Time</option>
                    <option value="Part Time">Part Time</option>
                    <option value="Night">Night</option>
                    <option value="Rotating">Rotating</option>
                    <option value="Flex">Flex</option>
                    <option value="Brake">Brake</option>
                  </select>
                </div>

                <label className="flex items-center gap-2 p-2.5 border border-slate-200 rounded-xl bg-slate-50 cursor-pointer text-xs font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={editShiftForm.isBrakeShift}
                    onChange={(e) => {
                      const isBrake = e.target.checked;
                      setEditShiftForm((prev) => {
                        const slot1 = prev.timeSlots?.[0] || {
                          slotId: `${prev.shiftType || 'S'}1`,
                          startTime: '09:00',
                          endTime: '18:00',
                          description: 'Shift timing'
                        };
                        const slot2 = prev.timeSlots?.[1] || {
                          slotId: `${prev.shiftType || 'S'}2`,
                          startTime: '17:00',
                          endTime: '21:00',
                          description: 'Evening Slot'
                        };
                        return {
                          ...prev,
                          isBrakeShift: isBrake,
                          shiftCategory: isBrake ? 'Brake' : (prev.shiftCategory === 'Brake' ? 'Regular' : prev.shiftCategory),
                          timeSlots: isBrake
                            ? [
                                { ...slot1, description: slot1.description || 'Morning Slot' },
                                { ...slot2, description: slot2.description || 'Evening Slot' }
                              ]
                            : [{ ...slot1, description: slot1.description || 'Shift timing' }]
                        };
                      });
                    }}
                    className="w-4 h-4 text-indigo-600 rounded border-slate-300"
                  />
                  <span>Brake Shift</span>
                </label>
              </div>

              {editShiftForm.isBrakeShift ? (
                <div className="space-y-3">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <p className="text-xs font-bold text-indigo-700 mb-2 uppercase tracking-wide">Morning Slot</p>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">Start Time</label>
                        <input
                          type="time"
                          value={editShiftForm.timeSlots?.[0]?.startTime || ''}
                          onChange={(e) => setEditShiftForm((prev) => ({
                            ...prev,
                            timeSlots: [
                              { ...(prev.timeSlots?.[0] || {}), startTime: e.target.value },
                              prev.timeSlots?.[1] || { slotId: `${prev.shiftType}2`, startTime: '17:00', endTime: '21:00', description: 'Evening Slot' }
                            ]
                          }))}
                          className="w-full border border-slate-300 p-2 rounded-lg text-sm font-semibold bg-white outline-none focus:border-indigo-500"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">End Time</label>
                        <input
                          type="time"
                          value={editShiftForm.timeSlots?.[0]?.endTime || ''}
                          onChange={(e) => setEditShiftForm((prev) => ({
                            ...prev,
                            timeSlots: [
                              { ...(prev.timeSlots?.[0] || {}), endTime: e.target.value },
                              prev.timeSlots?.[1] || { slotId: `${prev.shiftType}2`, startTime: '17:00', endTime: '21:00', description: 'Evening Slot' }
                            ]
                          }))}
                          className="w-full border border-slate-300 p-2 rounded-lg text-sm font-semibold bg-white outline-none focus:border-indigo-500"
                          required
                        />
                      </div>
                    </div>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <p className="text-xs font-bold text-pink-700 mb-2 uppercase tracking-wide">Evening Slot</p>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">Start Time</label>
                        <input
                          type="time"
                          value={editShiftForm.timeSlots?.[1]?.startTime || ''}
                          onChange={(e) => setEditShiftForm((prev) => ({
                            ...prev,
                            timeSlots: [
                              prev.timeSlots?.[0] || { slotId: `${prev.shiftType}1`, startTime: '09:00', endTime: '13:00', description: 'Morning Slot' },
                              { ...(prev.timeSlots?.[1] || {}), startTime: e.target.value }
                            ]
                          }))}
                          className="w-full border border-slate-300 p-2 rounded-lg text-sm font-semibold bg-white outline-none focus:border-indigo-500"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">End Time</label>
                        <input
                          type="time"
                          value={editShiftForm.timeSlots?.[1]?.endTime || ''}
                          onChange={(e) => setEditShiftForm((prev) => ({
                            ...prev,
                            timeSlots: [
                              prev.timeSlots?.[0] || { slotId: `${prev.shiftType}1`, startTime: '09:00', endTime: '13:00', description: 'Morning Slot' },
                              { ...(prev.timeSlots?.[1] || {}), endTime: e.target.value }
                            ]
                          }))}
                          className="w-full border border-slate-300 p-2 rounded-lg text-sm font-semibold bg-white outline-none focus:border-indigo-500"
                          required
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1 uppercase tracking-wide">
                      Start Time *
                    </label>
                    <input
                      type="time"
                      value={editShiftForm.timeSlots?.[0]?.startTime || ''}
                      onChange={(e) => setEditShiftForm((prev) => ({
                        ...prev,
                        timeSlots: [{ ...(prev.timeSlots?.[0] || {}), startTime: e.target.value }]
                      }))}
                      className="w-full border border-slate-300 p-2.5 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1 uppercase tracking-wide">
                      End Time *
                    </label>
                    <input
                      type="time"
                      value={editShiftForm.timeSlots?.[0]?.endTime || ''}
                      onChange={(e) => setEditShiftForm((prev) => ({
                        ...prev,
                        timeSlots: [{ ...(prev.timeSlots?.[0] || {}), endTime: e.target.value }]
                      }))}
                      className="w-full border border-slate-300 p-2.5 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                      required
                    />
                  </div>
                </div>
              )}

              {error && (
                <p className="text-rose-500 text-xs font-bold bg-rose-50 p-2.5 rounded-xl border border-rose-100">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowEditShiftModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 border border-slate-200 rounded-xl hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editShiftSubmitting}
                  className="px-5 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 shadow-sm disabled:opacity-50"
                >
                  {editShiftSubmitting ? 'Updating...' : 'Update Shift'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default ShiftManagement;