import axios from 'axios';
import { useEffect, useState, useRef, useMemo } from 'react';
import * as XLSX from 'xlsx';
import JSZip from 'jszip';
import {
  FaCalendarTimes,
  FaSearch,
  FaTimes,
  FaPlus,
  FaCheck,
  FaTrash,
  FaEdit,
  FaBuilding,
  FaCalendarAlt,
  FaChevronUp,
  FaChevronDown,
  FaChevronLeft,
  FaChevronRight,
  FaUsers,
  FaInfoCircle,
  FaExpandAlt,
  FaEye,
  FaBriefcase,
  FaDownload
} from 'react-icons/fa';
import {
  FiCalendar,
  FiUsers,
  FiRepeat,
  FiGrid,
  FiFilter,
  FiTrash2,
  FiClock,
  FiCheckCircle,
  FiAlertCircle,
  FiBriefcase,
  FiDownload,
  FiMoreHorizontal
} from 'react-icons/fi';
import { API_BASE_URL } from '../config';
import { isEmployeeHidden } from '../utils/employeeStatus';
import "../index.css";
import "./EmployeeDashboard.css";
import "./EmployeeLeaves.css";

const BASE_URL = API_BASE_URL.replace(/\/api$/, "");

// ✅ Helper: kya ye month past (edit window, 1–15 tareekh) hai?
const isPastEditableMonth = (monthStr) => {
  const now = new Date();
  if (now.getDate() > 15) return false;
  const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevStr = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}`;
  return monthStr === prevStr;
};

const WEEK_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEK_NUMBERS = [1, 2, 3, 4, 5];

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

const getMondayOfDate = (dateInput = new Date()) => {
  const d = new Date(dateInput);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day; // Monday start
  d.setDate(d.getDate() + diff);
  return d;
};

const toDateStr = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const SHIFT_TIME_SLOTS = [
  { id: 'morning', label: 'Morning', range: '05:00 AM – 11:59 AM', icon: '🌅' },
  { id: 'afternoon', label: 'Afternoon', range: '12:00 PM – 04:59 PM', icon: '☀️' },
  { id: 'evening', label: 'Evening', range: '05:00 PM – 08:59 PM', icon: '🌇' },
  { id: 'night', label: 'Night', range: '09:00 PM – 04:59 AM', icon: '🌙' },
  { id: 'all', label: 'All Shifts', range: 'Full Day', icon: '📋' }
];

const parseClockTimeToMinutes = (timeStr = '') => {
  const s = String(timeStr || '').trim();
  if (!s) return null;
  const match = s.match(/(\d{1,2}):(\d{2})(?:\s*([AP]M))?/i);
  if (!match) return null;
  let h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  const ap = match[3] ? match[3].toUpperCase() : null;
  if (ap === 'PM' && h < 12) h += 12;
  if (ap === 'AM' && h === 12) h = 0;
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
};

const classifyMinutesToSlot = (mins) => {
  if (mins === null || mins === undefined) return null;
  if (mins >= 300 && mins < 720) return 'morning';     // 05:00 AM - 11:59 AM
  if (mins >= 720 && mins < 1020) return 'afternoon';  // 12:00 PM - 04:59 PM
  if (mins >= 1020 && mins < 1260) return 'evening';   // 05:00 PM - 08:59 PM
  return 'night';                                      // 09:00 PM - 04:59 AM
};

const getCurrentDayTimeSlot = () => {
  const now = new Date();
  return classifyMinutesToSlot(now.getHours() * 60 + now.getMinutes()) || 'morning';
};

const getShiftPeriodTags = (shiftBundle, masterShiftMap) => {
  const tags = new Set();
  if (!shiftBundle || !shiftBundle.baseShiftType) return tags;

  const master = masterShiftMap?.get(String(shiftBundle.baseShiftType).toUpperCase());
  const slots = Array.isArray(shiftBundle.assignment?.timeSlots) && shiftBundle.assignment.timeSlots.length > 0
    ? shiftBundle.assignment.timeSlots
    : (Array.isArray(master?.timeSlots) ? master.timeSlots : []);

  slots.forEach((slot) => {
    const startMins = parseClockTimeToMinutes(slot?.startTime || slot?.timeRange?.split('-')?.[0]);
    const tag = classifyMinutesToSlot(startMins);
    if (tag) tags.add(tag);
  });

  if (tags.size === 0 && shiftBundle.baseTimeRange) {
    const matches = String(shiftBundle.baseTimeRange).match(/\d{1,2}:\d{2}(?:\s*[AP]M)?/gi) || [];
    for (let i = 0; i < matches.length; i += 2) {
      const startMins = parseClockTimeToMinutes(matches[i]);
      const tag = classifyMinutesToSlot(startMins);
      if (tag) tags.add(tag);
    }
  }

  const nameLower = `${shiftBundle.baseShiftName || ''} ${master?.shiftCategory || ''}`.toLowerCase();
  if (nameLower.includes('morning')) tags.add('morning');
  if (nameLower.includes('afternoon')) tags.add('afternoon');
  if (nameLower.includes('evening')) tags.add('evening');
  if (nameLower.includes('night')) tags.add('night');

  return tags;
};

const getDayCellPeriodTags = (cell, shiftBundle, masterShiftMap) => {
  const tags = new Set();
  if (!cell || !cell.shiftType) return tags;

  const master = masterShiftMap?.get(String(cell.shiftType).toUpperCase());
  const slots = Array.isArray(master?.timeSlots) && master.timeSlots.length > 0
    ? master.timeSlots
    : (Array.isArray(shiftBundle?.assignment?.timeSlots) ? shiftBundle.assignment.timeSlots : []);

  slots.forEach((slot) => {
    const startMins = parseClockTimeToMinutes(slot?.startTime || slot?.timeRange?.split('-')?.[0]);
    const tag = classifyMinutesToSlot(startMins);
    if (tag) tags.add(tag);
  });

  if (tags.size === 0 && cell.timeRange && cell.timeRange !== 'Not specified') {
    const matches = String(cell.timeRange).match(/\d{1,2}:\d{2}(?:\s*[AP]M)?/gi) || [];
    for (let i = 0; i < matches.length; i += 2) {
      const startMins = parseClockTimeToMinutes(matches[i]);
      const tag = classifyMinutesToSlot(startMins);
      if (tag) tags.add(tag);
    }
  }

  const nameLower = `${cell.shiftName || ''} ${master?.shiftCategory || ''}`.toLowerCase();
  if (nameLower.includes('morning')) tags.add('morning');
  if (nameLower.includes('afternoon')) tags.add('afternoon');
  if (nameLower.includes('evening')) tags.add('evening');
  if (nameLower.includes('night')) tags.add('night');

  return tags;
};

// ✅ Helper: weeks available for a day (Sunday gets 5, others get 4)
const getWeeksForDay = (day) => (day === 'Sunday' ? [1, 2, 3, 4, 5] : [1, 2, 3, 4]);

const getMonthCalendarDays = (monthStr) => {
  if (!monthStr) {
    const now = new Date();
    monthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }
  const [year, month] = monthStr.split('-').map(Number);
  const firstDayOfWeek = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();

  const blanks = Array.from({ length: firstDayOfWeek }, (_, i) => i);
  const days = Array.from({ length: daysInMonth }, (_, i) => {
    const day = i + 1;
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const dayOfWeek = new Date(year, month - 1, day).getDay();
    return { day, dateStr, dayOfWeek };
  });

  return { blanks, days, daysInMonth, year, month };
};

// =========================================================================
// MINI MONTH CALENDAR
// =========================================================================
const MiniMonthCalendar = ({
  monthStr,
  calculatedDates = [],
  specificDates = [],
  onEnlarge = null,
  showTitle = true,
  interactive = true,
  isInactiveMonth = false
}) => {
  const { blanks, days, year, month } = useMemo(() => getMonthCalendarDays(monthStr), [monthStr]);
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthLabel = `${monthNames[month - 1]} ${year}`;
  const offCount = calculatedDates.length;

  return (
    <div className={`inline-block p-2 bg-white rounded-xl border shadow-2xs w-full max-w-[210px] ${
      isInactiveMonth ? 'border-amber-200 bg-amber-50/20 opacity-80' : 'border-slate-200'
    }`}>
      {showTitle && (
        <div className="flex items-center justify-between gap-1 mb-1.5 pb-1 border-b border-slate-100">
          <div className="flex items-center gap-1">
            <FaCalendarAlt className={`text-[10px] ${isInactiveMonth ? 'text-amber-500' : 'text-indigo-500'}`} />
            <span className="text-[11px] font-bold text-slate-800">{monthLabel}</span>
          </div>
          <div className="flex items-center gap-1">
            {isInactiveMonth ? (
              <span className="px-1.5 py-0.2 text-[9px] font-bold text-amber-700 bg-amber-100 rounded-full border border-amber-200">
                Inactive
              </span>
            ) : (
              <span className="px-1.5 py-0.2 text-[9px] font-bold text-emerald-700 bg-emerald-50 rounded-full border border-emerald-200">
                {offCount} Off
              </span>
            )}
            {onEnlarge && (
              <button
                type="button"
                onClick={onEnlarge}
                className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                title="Enlarge Calendar"
              >
                <FaExpandAlt className="text-[9px]" />
              </button>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-7 gap-1 text-center text-[9px] font-bold text-slate-400 mb-1">
        <span className="text-rose-500 font-extrabold">Su</span>
        <span>Mo</span>
        <span>Tu</span>
        <span>We</span>
        <span>Th</span>
        <span>Fr</span>
        <span className="text-indigo-500 font-extrabold">Sa</span>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {blanks.map((_, i) => (
          <div key={`b-${i}`} className="w-5 h-5" />
        ))}
        {days.map((d) => {
          const isOff = calculatedDates.includes(d.dateStr);
          const isSpecific = specificDates.includes(d.dateStr);

          let cellClass = "text-slate-600 hover:bg-slate-100";
          if (isOff) {
            cellClass = "bg-emerald-600 text-white font-bold shadow-xs scale-105";
          } else if (isSpecific) {
            cellClass = "bg-amber-500 text-white font-bold shadow-xs scale-105";
          } else if (d.dayOfWeek === 0) {
            cellClass = "text-rose-500 font-medium hover:bg-rose-50";
          }

          return (
            <div
              key={d.day}
              onClick={interactive && onEnlarge ? onEnlarge : undefined}
              className={`w-5 h-5 mx-auto flex items-center justify-center rounded-full text-[10px] transition-all cursor-pointer ${cellClass}`}
              title={
                isOff
                  ? `Week-Off: ${d.dateStr} (${WEEK_DAYS[d.dayOfWeek]})`
                  : isSpecific
                  ? `Additional Off: ${d.dateStr}`
                  : `${d.dateStr} (${WEEK_DAYS[d.dayOfWeek]})`
              }
            >
              {d.day}
            </div>
          );
        })}
      </div>

      <div className="mt-1.5 pt-1 border-t border-slate-100 flex items-center justify-between text-[9px] text-slate-500">
        {isInactiveMonth ? (
          <span className="text-[9px] text-amber-700 font-medium italic">
            Not active in this month
          </span>
        ) : (
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-600 inline-block" />
            <span className="font-semibold text-emerald-800">Week-Off</span>
          </div>
        )}
        {onEnlarge && (
          <button
            type="button"
            onClick={onEnlarge}
            className="text-indigo-600 hover:text-indigo-800 font-semibold hover:underline"
          >
            View
          </button>
        )}
      </div>
    </div>
  );
};

// =========================================================================
// WORK TYPE SCHEDULE HELPERS
// =========================================================================
const getWeekOfMonth = (day) => Math.min(5, Math.ceil(day / 7));

const buildMonthWorkSchedule = ({
  monthStr,
  calculatedDates = [],
  empObjectId = null,
  workAssignments = [],
  overrideWeekWorkTypes = null,
  workTypesList = []
}) => {
  const { blanks, days, daysInMonth, year, month } = getMonthCalendarDays(monthStr);

  // Build week -> { workCode, workName, workTypeId } lookup
  const weekWorkMap = {};

  if (overrideWeekWorkTypes) {
    WEEK_NUMBERS.forEach((w) => {
      const wtId = overrideWeekWorkTypes[w];
      if (wtId) {
        const wt = workTypesList.find((item) => String(item._id) === String(wtId));
        if (wt) {
          weekWorkMap[w] = {
            workTypeId: wt._id,
            workCode: wt.workCode,
            workName: wt.workName,
            daysOfWeek: []
          };
        }
      }
    });
  } else if (empObjectId && Array.isArray(workAssignments) && workAssignments.length > 0) {
    const matching = workAssignments.filter((entry) => {
      const a = entry.assignment;
      if (!a || a.status === 'Inactive') return false;
      const aEmpId = String(a.employeeId?._id || a.employeeId || '');
      if (aEmpId !== String(empObjectId)) return false;
      const startM = a.startDate ? String(a.startDate).slice(0, 7) : '';
      const endM = a.endDate ? String(a.endDate).slice(0, 7) : '';
      if (!startM || !endM) return false;
      return startM <= monthStr && endM >= monthStr;
    });

    matching.forEach((entry) => {
      const a = entry.assignment;
      const wt = entry.workType;
      if (!wt) return;
      const weeks = Array.isArray(a.weeksOfMonth) && a.weeksOfMonth.length > 0
        ? a.weeksOfMonth
        : WEEK_NUMBERS;
      weeks.forEach((w) => {
        weekWorkMap[w] = {
          workTypeId: wt._id,
          workCode: wt.workCode,
          workName: wt.workName,
          daysOfWeek: Array.isArray(a.daysOfWeek) ? a.daysOfWeek : []
        };
      });
    });
  }

  const offSet = new Set(calculatedDates);
  const scheduleDays = days.map((d) => {
    const weekNum = getWeekOfMonth(d.day);
    const isOff = offSet.has(d.dateStr);
    if (isOff) {
      return { ...d, weekNum, isOff: true, code: 'W/O', workName: 'Week Off' };
    }
    const assigned = weekWorkMap[weekNum];
    const matchesDay = assigned && (assigned.daysOfWeek.length === 0 || assigned.daysOfWeek.includes(d.dayOfWeek));
    if (matchesDay) {
      return { ...d, weekNum, isOff: false, code: assigned.workCode, workName: assigned.workName };
    }
    return { ...d, weekNum, isOff: false, code: '-', workName: '' };
  });

  const uniqueWorkCodes = Array.from(
    new Set(scheduleDays.filter((d) => !d.isOff && d.code !== '-').map((d) => d.code))
  );

  return { blanks, scheduleDays, daysInMonth, year, month, weekWorkMap, uniqueWorkCodes };
};

// =========================================================================
// FULL INTERACTIVE CALENDAR MODAL
// =========================================================================
const FullCalendarModal = ({
  record,
  initialMonth,
  initialEmpObjectId = null,
  onClose,
  calculateDatesFn,
  formatMonthLabel,
  workAssignments = [],
  employeeMap,
  allEmployees = [],
  getEmployeeShiftBundle = null
}) => {
  const hasSpecificMonths = Array.isArray(record.selectedMonths) && record.selectedMonths.length > 0;

  const defaultMonth = useMemo(() => {
    if (initialMonth) return initialMonth;
    if (hasSpecificMonths) return record.selectedMonths[0];
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }, [initialMonth, hasSpecificMonths, record]);

  const [currentMonth, setCurrentMonth] = useState(defaultMonth);

  const targetEmployees = useMemo(() => {
    if (record.selectAllEmployees) {
      return allEmployees.filter((e) => !isEmployeeHidden(e));
    }
    if (Array.isArray(record.selectedEmployees) && record.selectedEmployees.length > 0) {
      return record.selectedEmployees.map((sel) => {
        const doc = employeeMap?.get(String(sel.employeeId));
        return doc || {
          _id: sel._id || sel.employeeId,
          employeeId: sel.employeeId,
          name: sel.employeeName || 'Employee'
        };
      });
    }
    const firstActive = allEmployees.find((e) => !isEmployeeHidden(e));
    return firstActive ? [firstActive] : [];
  }, [record, allEmployees, employeeMap]);

  const [selectedEmpKey, setSelectedEmpKey] = useState(() => {
    if (initialEmpObjectId) {
      const matched = targetEmployees.find(
        (e) =>
          String(e._id || '') === String(initialEmpObjectId) ||
          String(e.employeeId || '') === String(initialEmpObjectId)
      );
      if (matched) return String(matched._id || matched.employeeId);
    }
    return targetEmployees[0] ? String(targetEmployees[0]._id || targetEmployees[0].employeeId) : '';
  });

  useEffect(() => {
    if (initialEmpObjectId) {
      const matched = targetEmployees.find(
        (e) =>
          String(e._id || '') === String(initialEmpObjectId) ||
          String(e.employeeId || '') === String(initialEmpObjectId)
      );
      if (matched) {
        setSelectedEmpKey(String(matched._id || matched.employeeId));
        return;
      }
    }
    if (targetEmployees.length > 0) {
      setSelectedEmpKey(String(targetEmployees[0]._id || targetEmployees[0].employeeId));
    }
  }, [initialEmpObjectId, record, targetEmployees]);

  const activeEmp = useMemo(() => {
    if (!targetEmployees.length) return null;
    return (
      targetEmployees.find((e) => String(e._id || e.employeeId) === String(selectedEmpKey)) ||
      targetEmployees[0]
    );
  }, [targetEmployees, selectedEmpKey]);

  const resolvedEmpObjectId = activeEmp?._id || initialEmpObjectId || null;
  const activeEmpName = activeEmp?.name || activeEmp?.employeeName || 'Employee';
  const activeEmpShiftBundle = useMemo(() => {
    if (!getEmployeeShiftBundle || !activeEmp) return null;
    return getEmployeeShiftBundle(activeEmp);
  }, [getEmployeeShiftBundle, activeEmp]);

  const { blanks, days, year, month } = useMemo(
    () => getMonthCalendarDays(currentMonth),
    [currentMonth]
  );
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const monthLabel = `${monthNames[month - 1]} ${year}`;

  const isCurrentMonthActive = !hasSpecificMonths || record.selectedMonths.includes(currentMonth);

  const calculatedDates = useMemo(() => {
    return calculateDatesFn(record, currentMonth);
  }, [record, currentMonth, calculateDatesFn]);

  const { scheduleDays } = useMemo(() => {
    return buildMonthWorkSchedule({
      monthStr: currentMonth,
      calculatedDates,
      empObjectId: resolvedEmpObjectId,
      workAssignments
    });
  }, [currentMonth, calculatedDates, resolvedEmpObjectId, workAssignments]);

  const scheduleByDate = useMemo(() => {
    const map = new Map();
    scheduleDays.forEach((s) => map.set(s.dateStr, s));
    return map;
  }, [scheduleDays]);

  const specificDates = record.specificDates || [];

  const handlePrevMonth = () => {
    const [y, m] = currentMonth.split('-').map(Number);
    const newDate = new Date(y, m - 2, 1);
    setCurrentMonth(
      `${newDate.getFullYear()}-${String(newDate.getMonth() + 1).padStart(2, '0')}`
    );
  };

  const handleNextMonth = () => {
    const [y, m] = currentMonth.split('-').map(Number);
    const newDate = new Date(y, m, 1);
    setCurrentMonth(
      `${newDate.getFullYear()}-${String(newDate.getMonth() + 1).padStart(2, '0')}`
    );
  };

  const isWeekly = (record.selectionMode || 'weekly') === 'weekly';

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/75 backdrop-blur-xs p-3 sm:p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-gray-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 sm:px-6 sm:py-4 border-b border-gray-200 bg-gradient-to-r from-indigo-50/90 via-purple-50/40 to-blue-50/70 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-200 flex-shrink-0">
              <FaCalendarAlt className="text-lg" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-bold text-gray-900 leading-tight">
                  Week-Off Calendar View
                </h3>
                {activeEmp && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-extrabold bg-white text-indigo-800 border border-indigo-200 rounded-full shadow-2xs">
                    <span>{activeEmpName}</span>
                    {activeEmp.employeeId && (
                      <span className="text-[10px] font-semibold text-indigo-500">({activeEmp.employeeId})</span>
                    )}
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-0.5 truncate">
                {activeEmp?.department ? `${activeEmp.department} • ` : ''}
                {activeEmpShiftBundle?.baseShiftType
                  ? `Shift ${activeEmpShiftBundle.baseShiftType} (${activeEmpShiftBundle.baseTimeRange}) • `
                  : ''}
                <span className="font-semibold text-indigo-700 capitalize">
                  {isWeekly ? 'Weekly Pattern' : 'Week-wise Pattern'}
                </span>
                {hasSpecificMonths ? (
                  <span className="ml-1.5 font-bold text-purple-700">
                    ({record.selectedMonths.map(m => formatMonthLabel(m)).join(', ')})
                  </span>
                ) : (
                  <span className="ml-1.5 font-bold text-slate-500">(All Months Ongoing)</span>
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-white/80 hover:bg-red-50 hover:text-red-600 text-gray-400 border border-gray-200 transition-colors shadow-2xs flex-shrink-0"
            aria-label="Close"
          >
            <FaTimes className="text-sm" />
          </button>
        </div>

        {targetEmployees.length > 1 && (
          <div className="px-4 sm:px-6 py-2 bg-indigo-50/60 border-b border-indigo-100 flex items-center justify-between flex-wrap gap-2 text-xs">
            <span className="font-bold text-indigo-900 flex items-center gap-1.5">
              <FaUsers className="text-indigo-600" />
              <span>Employee ({targetEmployees.length} Assigned):</span>
            </span>
            <select
              value={selectedEmpKey}
              onChange={(e) => setSelectedEmpKey(e.target.value)}
              className="px-2.5 py-1 text-xs font-bold text-slate-800 bg-white border border-indigo-200 rounded-lg focus:outline-none focus:border-indigo-500 max-w-[260px]"
            >
              {targetEmployees.map((emp) => {
                const key = String(emp._id || emp.employeeId);
                const name = emp.name || emp.employeeName || 'Employee';
                return (
                  <option key={key} value={key}>
                    {name}{emp.employeeId ? ` (${emp.employeeId})` : ''}{emp.department ? ` • ${emp.department}` : ''}
                  </option>
                );
              })}
            </select>
          </div>
        )}

        {hasSpecificMonths && (
          <div className="px-4 sm:px-6 py-2 bg-purple-50/70 border-b border-purple-100 flex items-center justify-between flex-wrap gap-2 text-xs">
            <span className="font-bold text-purple-900 flex items-center gap-1.5">
              <span>🎯 Configured Only For:</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {record.selectedMonths.map(m => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setCurrentMonth(m)}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all ${
                    currentMonth === m
                      ? 'bg-purple-600 text-white shadow-2xs'
                      : 'bg-white text-purple-700 border border-purple-200 hover:bg-purple-100'
                  }`}
                >
                  {formatMonthLabel(m)}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="px-4 sm:px-6 py-3 border-b border-gray-200 bg-gray-50/70 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-100 text-gray-700 shadow-2xs transition-colors"
              title="Previous Month"
            >
              <FaChevronLeft className="text-xs" />
            </button>
            <span className="text-sm font-bold text-gray-900 min-w-[140px] text-center">
              {monthLabel}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-100 text-gray-700 shadow-2xs transition-colors"
              title="Next Month"
            >
              <FaChevronRight className="text-xs" />
            </button>
          </div>

          <div className="flex items-center flex-wrap gap-3 text-xs font-semibold">
            {isCurrentMonthActive ? (
              <div className="flex items-center gap-1.5">
                <span className="px-1.5 py-0.2 rounded bg-orange-600 text-white text-[10px] font-bold">W/O</span>
                <span className="text-emerald-900">
                  Week Off ({calculatedDates.length})
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-amber-400 inline-block shadow-xs" />
                <span className="text-amber-800 font-bold">Inactive Month (0 Off)</span>
              </div>
            )}
            {specificDates.length > 0 && (
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-amber-500 inline-block shadow-xs" />
                <span className="text-amber-900">Additional Off</span>
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center px-1.5 py-0.2 rounded bg-gradient-to-r from-emerald-50 to-blue-50 border border-slate-200 text-[10px] font-extrabold">
                <span className="text-emerald-700">H</span>
                <span className="text-slate-400 mx-0.5">/</span>
                <span className="text-blue-700">P</span>
              </span>
              <span className="text-slate-600">Shift / Work</span>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {!isCurrentMonthActive && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <FiAlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span>
                  <strong>No Week-Offs in {monthLabel}:</strong> This policy was created <strong>only for {record.selectedMonths.map(m => formatMonthLabel(m)).join(', ')}</strong>.
                </span>
              </div>
              {record.selectedMonths.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCurrentMonth(record.selectedMonths[0])}
                  className="px-2.5 py-1 text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors shadow-2xs"
                >
                  Jump to {formatMonthLabel(record.selectedMonths[0])} →
                </button>
              )}
            </div>
          )}

          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-2xs">
            <div className="grid grid-cols-7 text-center bg-slate-100 border-b border-gray-200 text-xs font-bold py-2.5">
              <div className="text-rose-600">Sunday</div>
              <div className="text-slate-700">Monday</div>
              <div className="text-slate-700">Tuesday</div>
              <div className="text-slate-700">Wednesday</div>
              <div className="text-slate-700">Thursday</div>
              <div className="text-slate-700">Friday</div>
              <div className="text-indigo-600">Saturday</div>
            </div>

            <div className="grid grid-cols-7 divide-x divide-y divide-gray-100 text-center">
              {blanks.map((_, i) => (
                <div
                  key={`blank-${i}`}
                  className="min-h-[55px] sm:min-h-[70px] bg-slate-50/50 p-1.5"
                />
              ))}

              {days.map((d) => {
                const isOff = calculatedDates.includes(d.dateStr);
                const isSpecific = specificDates.includes(d.dateStr);
                const workInfo = scheduleByDate.get(d.dateStr);
                const workCode = workInfo && !workInfo.isOff && workInfo.code !== '-' ? workInfo.code : null;
                const weekNum = getWeekOfMonth(d.day);
                const dayShiftType = activeEmpShiftBundle
                  ? (activeEmpShiftBundle.assignmentMode === 'weekly'
                      ? (activeEmpShiftBundle.weekShiftMap?.[weekNum]?.shiftType || activeEmpShiftBundle.baseShiftType)
                      : activeEmpShiftBundle.baseShiftType)
                  : null;

                return (
                  <div
                    key={d.day}
                    className={`min-h-[55px] sm:min-h-[70px] p-1.5 flex flex-col justify-between transition-colors relative ${
                      isOff
                        ? 'bg-emerald-50/80 border-2 border-emerald-500 rounded-lg m-0.5 shadow-xs'
                        : isSpecific
                        ? 'bg-amber-50/80 border-2 border-amber-500 rounded-lg m-0.5 shadow-xs'
                        : (dayShiftType || workCode)
                        ? 'bg-slate-50/50 hover:bg-indigo-50/50'
                        : 'hover:bg-slate-50'
                    }`}
                    title={
                      isOff
                        ? `${activeEmpName} • ${d.dateStr}: W/O (Week Off)`
                        : `${activeEmpName} • ${d.dateStr}: ${dayShiftType ? `Shift ${dayShiftType}` : 'No Shift'}${workCode ? ` • Work ${workCode} (${workInfo.workName})` : ''}`
                    }
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs sm:text-sm font-bold ${
                          isOff
                            ? 'text-emerald-800'
                            : isSpecific
                            ? 'text-amber-800'
                            : d.dayOfWeek === 0
                            ? 'text-rose-500'
                            : 'text-slate-700'
                        }`}
                      >
                        {d.day}
                      </span>
                      {isOff && (
                        <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                      )}
                      {isSpecific && (
                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                      )}
                    </div>

                    {isOff && (
                      <div className="mt-1">
                        <span className="inline-block px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold bg-orange-600 text-white rounded shadow-2xs whitespace-nowrap">
                          W/O
                        </span>
                      </div>
                    )}

                    {isSpecific && !isOff && (
                      <div className="mt-1">
                        <span className="inline-block px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold bg-amber-500 text-white rounded shadow-2xs whitespace-nowrap">
                          🎯 Extra Off
                        </span>
                      </div>
                    )}

                    {!isOff && !isSpecific && (dayShiftType || workCode) && (
                      <div className="mt-1">
                        {dayShiftType && workCode ? (
                          <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-[9px] sm:text-[10px] font-extrabold bg-gradient-to-r from-emerald-50 to-blue-50 border border-slate-200 rounded shadow-2xs whitespace-nowrap">
                            <span className="text-emerald-700">{dayShiftType}</span>
                            <span className="text-slate-400 mx-0.5">/</span>
                            <span className="text-blue-700">{workCode}</span>
                          </span>
                        ) : dayShiftType ? (
                          <span className="inline-block px-1.5 py-0.5 text-[9px] sm:text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200 rounded shadow-2xs whitespace-nowrap">
                            {dayShiftType}
                          </span>
                        ) : (
                          <span className="inline-block px-1.5 py-0.5 text-[9px] sm:text-[10px] font-extrabold bg-blue-50 text-blue-700 border border-blue-200 rounded shadow-2xs whitespace-nowrap">
                            {workCode}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {isCurrentMonthActive ? (
            <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-xl">
              <div className="flex items-center justify-between text-xs font-bold text-emerald-900 mb-2">
                <span className="flex items-center gap-1.5">
                  <FiCheckCircle className="text-emerald-600" />
                  <span>
                    Total Week-Off Days in {monthLabel}:{' '}
                    <strong className="text-emerald-700 font-extrabold">
                      {calculatedDates.length} Days
                    </strong>
                  </span>
                </span>
              </div>
              {calculatedDates.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {calculatedDates.map((dateStr) => {
                    const d = new Date(dateStr + 'T00:00:00');
                    const dayName = WEEK_DAYS[d.getDay()];
                    return (
                      <span
                        key={dateStr}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-white text-emerald-800 border border-emerald-300 rounded-lg shadow-2xs"
                      >
                        <span>{dateStr.slice(8, 10)} {monthNames[month - 1].slice(0, 3)}</span>
                        <span className="text-[10px] text-emerald-600 font-normal">({dayName})</span>
                      </span>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-gray-500">
                  No week-off dates calculated for this month.
                </p>
              )}
            </div>
          ) : (
            <div className="p-3 bg-gray-50 border border-gray-200 rounded-xl text-center text-xs text-gray-500">
              This month has no week-offs configured because the policy only targets {record.selectedMonths.map(m => formatMonthLabel(m)).join(', ')}.
            </div>
          )}
        </div>

        <div className="p-4 border-t border-gray-200 bg-gray-50 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors shadow-2xs"
          >
            Close Calendar
          </button>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// MAIN WEEK OFF COMPONENT
// =========================================================================
export default function WeekOff() {
  const [clientId, setClientId] = useState("");   // ✅ ADD
  const [allEmployees, setAllEmployees] = useState([]);
  const [weekOffRecords, setWeekOffRecords] = useState([]);
  const [masterShifts, setMasterShifts] = useState([]);
  const [shiftAssignments, setShiftAssignments] = useState([]);
  const [workTypes, setWorkTypes] = useState([]);
  const [workAssignments, setWorkAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

 const [viewMode, setViewMode] = useState(() => {
  // ✅ Default view ab 'employees' (Calendar wala) hoga
  const saved = localStorage.getItem('weekOff_viewMode');
  // Agar saved me kuch aur hai, tabhi wo load hoga. Warna default 'employees' rahega.
  return saved && ['roster', 'calendar', 'employees'].includes(saved) ? saved : 'employees';
});

  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('');
  const [filterMode, setFilterMode] = useState('all');
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [filterDate, setFilterDate] = useState('');
  const [showDepartmentFilter, setShowDepartmentFilter] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const departmentFilterRef = useRef(null);

  const [activeCalendarModal, setActiveCalendarModal] = useState({
    isOpen: false,
    record: null,
    month: '',
    empObjectId: null
  });

  const [shiftModal, setShiftModal] = useState({
    isOpen: false,
    employee: null,
    assignmentMode: 'standard', // 'standard' | 'weekly' | 'monthly'
    shiftType: '',
    selectedSlotId: '',
    effectiveFrom: '',
    fromDate: '',
    toDate: '',
    selectedMonths: [],
    weekShifts: { 1: '', 2: '', 3: '', 4: '', 5: '' },
    submitting: false,
    error: '',
    success: ''
  });

  const [showCreateShiftInWeekOff, setShowCreateShiftInWeekOff] = useState(false);
  const [showCreateShiftInView, setShowCreateShiftInView] = useState(false);
  const [creatingShift, setCreatingShift] = useState(false);
  const [shiftCreateMsg, setShiftCreateMsg] = useState({ type: '', text: '' });
  const [newShiftForm, setNewShiftForm] = useState({
    shiftType: '',
    shiftName: '',
    shiftCategory: 'Regular',
    isBrakeShift: false,
    startTime: '09:00',
    endTime: '18:00',
    morningStart: '07:00',
    morningEnd: '13:00',
    eveningStart: '17:00',
    eveningEnd: '21:30'
  });
  const [bulkShiftType, setBulkShiftType] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(() => {
    const saved = localStorage.getItem('weekOff_itemsPerPage');
    return saved ? parseInt(saved, 10) : 10;
  });

  // Calendar View state (inside Configured Week-Off Rules)
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [calendarGranularity, setCalendarGranularity] = useState('monthly'); // 'weekly' | 'monthly'
  const [calendarWeekNum, setCalendarWeekNum] = useState(1);

  // Roster section state ('day' | 'weekly' | 'monthly')
  const [rosterGranularity, setRosterGranularity] = useState('weekly');
  const [rosterDayDate, setRosterDayDate] = useState(() => toDateStr(new Date()));
  const [rosterWeekAnchor, setRosterWeekAnchor] = useState(() => getMondayOfDate(new Date()));
  const [rosterMonth, setRosterMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [rosterPage, setRosterPage] = useState(1);
  const [rosterItemsPerPage, setRosterItemsPerPage] = useState(10);
  const [rosterActionRowId, setRosterActionRowId] = useState(null);

  // Employee Details & Shift/Week-Off summary tab state (Calendar + Directory)
  const [empDetailSubView, setEmpDetailSubView] = useState('calendar'); // 'calendar' | 'list'
  const [empDetailMonth, setEmpDetailMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [empDetailDesig, setEmpDetailDesig] = useState('');
  const [empDetailWorkType, setEmpDetailWorkType] = useState('');
  const [empDetailLegendSlot, setEmpDetailLegendSlot] = useState('');
  const [empDetailSelectedDay, setEmpDetailSelectedDay] = useState(null); // 'YYYY-MM-DD'
  const [empDetailDayModalOpen, setEmpDetailDayModalOpen] = useState(false);
  const [empDetailPopoverDept, setEmpDetailPopoverDept] = useState('');
  const [empDetailPopoverShift, setEmpDetailPopoverShift] = useState('');
  const [empDetailTimeSlot, setEmpDetailTimeSlot] = useState(() => getCurrentDayTimeSlot());
  const [empDetailDept, setEmpDetailDept] = useState('');
  const [empDetailShift, setEmpDetailShift] = useState('');
  const [empDetailSearch, setEmpDetailSearch] = useState('');
  const [empDetailPage, setEmpDetailPage] = useState(1);
  const [empDetailItemsPerPage, setEmpDetailItemsPerPage] = useState(10);

  const [showWeekOffModal, setShowWeekOffModal] = useState(false);
  const [editingRecordId, setEditingRecordId] = useState(null);
  const [weekOffSubmitting, setWeekOffSubmitting] = useState(false);
  const [modalActiveTab, setModalActiveTab] = useState(1);
  const [weekOffDateInput, setWeekOffDateInput] = useState('');
  const [weekOffEmpSearch, setWeekOffEmpSearch] = useState('');
  const [modalDepartmentFilter, setModalDepartmentFilter] = useState('');

  const [showCreateWorkType, setShowCreateWorkType] = useState(false);
  const [newWorkType, setNewWorkType] = useState({ workName: '', workCode: '', description: '' });
  const [creatingWorkType, setCreatingWorkType] = useState(false);
  const [workTypeModalMsg, setWorkTypeModalMsg] = useState({ type: '', text: '' });
  const [bulkWorkTypeId, setBulkWorkTypeId] = useState('');

  const [weekOffForm, setWeekOffForm] = useState({
    selectedEmployees: [],
    weekOffDays: ['Sunday'],
    specificDates: [],
    selectAllEmployees: false,
    selectedMonths: [],
    selectionMode: 'weekly',
    weekwiseSelection: [],
    monthlyPattern: [],
    weekWorkTypes: { 1: '', 2: '', 3: '', 4: '', 5: '' },
    workRemarks: '',
    shiftAssignMode: 'none', // 'none' | 'monthly' | 'weekly'
    monthlyShiftType: '',
    weekShifts: { 1: '', 2: '', 3: '', 4: '', 5: '' }
  });

  const handleViewModeChange = (mode) => {
    setViewMode(mode);
    localStorage.setItem('weekOff_viewMode', mode);
  };

  const handleItemsPerPageChange = (e) => {
    const val = parseInt(e.target.value, 10);
    setItemsPerPage(val);
    setCurrentPage(1);
    localStorage.setItem('weekOff_itemsPerPage', val);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (departmentFilterRef.current && !departmentFilterRef.current.contains(event.target)) {
        setShowDepartmentFilter(false);
      }
      if (!event.target.closest('[data-roster-action-menu]')) {
        setRosterActionRowId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (selectedMonth && selectedMonth !== 'all') {
      setCalendarMonth(selectedMonth);
      setRosterMonth(selectedMonth);
      setEmpDetailMonth(selectedMonth);
      setEmpDetailSelectedDay(null);
    }
  }, [selectedMonth]);

  useEffect(() => {
    setRosterPage(1);
  }, [searchTerm, filterDepartment, filterMode, selectedMonth, filterDate]);

  useEffect(() => {
    if (filterDate && filterDate.length >= 7) {
      const mStr = filterDate.slice(0, 7);
      setCalendarMonth(mStr);
      setRosterMonth(mStr);
      setEmpDetailMonth(mStr);
      setEmpDetailSelectedDay(filterDate);
      setRosterDayDate(filterDate);
    }
  }, [filterDate]);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(''), 6000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(''), 8000);
      return () => clearTimeout(timer);
    }
  }, [error]);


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

  console.log("✅ WeekOff clientId:", cid);
  if (cid) setClientId(cid);
}, []);

useEffect(() => {
  if (clientId) loadData();
}, [clientId]);

  const loadData = async (noCache = false) => {
    setLoading(true);
    try {
      const ok = await fetchWorkspaceData(noCache);
      if (!ok) {
        await Promise.all([
          fetchEmployees(),
          fetchWeekOffRecords(),
          fetchMasterShifts(),
          fetchShiftAssignments(),
          fetchWorkTypes(),
          fetchWorkAssignments()
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

const fetchWorkspaceData = async (noCache = false) => {
  if (!clientId) return false;   // ✅ clientId ready hone tak wait
  try {
    const params = { clientId: clientId };
    if (noCache) params.noCache = 'true';
    const res = await axios.get(`${API_BASE_URL}/shifts/workspace-data`, { params });


      if (res.data?.success && res.data.data) {
        const ws = res.data.data;
        setWeekOffRecords(ws.weekOffRecords?.data || []);
        setMasterShifts(ws.masterShifts?.data || []);
        setShiftAssignments(ws.employeeAssignments?.data || []);

        const rawWorkTypes = Array.isArray(ws.workTypes?.data) ? ws.workTypes.data : [];
        const activeWorkTypes = rawWorkTypes.filter(
          wt => !wt.status || String(wt.status).toLowerCase() !== 'inactive'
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
          // Fallback to direct /work-types endpoints if workspace payload has no work types
          try {
            const [wtRes, waRes] = await Promise.allSettled([
              axios.get(`${API_BASE_URL}/work-types/all`),
              axios.get(`${API_BASE_URL}/work-types/assignments`)
            ]);
            if (wtRes.status === 'fulfilled' && wtRes.value.data?.success && Array.isArray(wtRes.value.data.data)) {
              setWorkTypes(
                wtRes.value.data.data.filter(wt => !wt.status || String(wt.status).toLowerCase() !== 'inactive')
              );
            } else {
              setWorkTypes(activeWorkTypes);
            }
            if (waRes.status === 'fulfilled' && waRes.value.data?.success && Array.isArray(waRes.value.data.data)) {
              setWorkAssignments(
                waRes.value.data.data.filter(
                  e => !e?.assignment?.status || String(e.assignment.status).toLowerCase() !== 'inactive'
                )
              );
            } else {
              setWorkAssignments(flatWorkAssignments);
            }
          } catch {
            setWorkTypes(activeWorkTypes);
            setWorkAssignments(flatWorkAssignments);
          }
        }

        if (Array.isArray(ws.employees?.data)) {
          setAllEmployees(ws.employees.data);
        } else {
          await fetchEmployees();
        }
        return true;
      }
      return false;
    } catch (err) {
      console.error('Failed to fetch workspace data:', err);
      return false;
    }
  };

const fetchEmployees = async () => {
  if (!clientId) return;   // ✅ clientId ready hone tak wait
  try {
    const res = await axios.get(`${API_BASE_URL}/employees/get-employees`, {
      params: { clientId: clientId }
    });
    if (Array.isArray(res.data)) {
      setAllEmployees(res.data);
    }
  } catch (e) {
    console.error('Error fetching employees:', e);
  }
};

const fetchWeekOffRecords = async () => {
  if (!clientId) return;
  const ok = await fetchWorkspaceData(true);
  if (ok) return;
  try {
    const res = await axios.get(`${API_BASE_URL}/shifts/week-off`, {
      params: { clientId: clientId }
    });
    if (res.data.success) {
      setWeekOffRecords(res.data.data || []);
    }
  } catch (err) {
    console.error('Failed to fetch week-off records:', err);
  }
};

const fetchMasterShifts = async () => {
  if (!clientId) return;
  const ok = await fetchWorkspaceData(true);
  if (ok) return;
  try {
    const res = await axios.get(`${API_BASE_URL}/shifts/master`, {
      params: { clientId: clientId }
    });
    if (res.data.success && Array.isArray(res.data.data)) {
      setMasterShifts(res.data.data);
    }
  } catch (err) {
    console.error('Failed to fetch master shifts:', err);
  }
};

const fetchShiftAssignments = async () => {
  if (!clientId) return;
  const ok = await fetchWorkspaceData(true);
  if (ok) return;
  try {
    const res = await axios.get(`${API_BASE_URL}/shifts/assignments`, {
      params: { clientId: clientId }
    });
    if (res.data.success && Array.isArray(res.data.data)) {
      setShiftAssignments(res.data.data);
    }
  } catch (err) {
    console.error('Failed to fetch shift assignments:', err);
  }
};

  const fetchWorkTypes = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/work-types/all`);
      if (res.data?.success && Array.isArray(res.data.data)) {
        const active = res.data.data.filter(
          wt => !wt.status || String(wt.status).toLowerCase() !== 'inactive'
        );
        setWorkTypes(active);
        return;
      }
    } catch (err) {
      console.error('Failed to fetch work types:', err);
    }
    await fetchWorkspaceData(true);
  };

  const fetchWorkAssignments = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/work-types/assignments`);
      if (res.data?.success && Array.isArray(res.data.data)) {
        setWorkAssignments(
          res.data.data.filter(
            e => !e?.assignment?.status || String(e.assignment.status).toLowerCase() !== 'inactive'
          )
        );
        return;
      }
    } catch (err) {
      console.error('Failed to fetch work assignments:', err);
    }
    await fetchWorkspaceData(true);
  };

  const handleDeleteWeekOff = async (recordId) => {
    if (!window.confirm('Are you sure you want to delete this week-off policy?')) return;
    try {
      const response = await axios.delete(`${API_BASE_URL}/shifts/week-off/${recordId}`);
      if (response.data.success) {
        setSuccess('Week-off policy deleted successfully.');
        fetchWeekOffRecords();
      } else {
        setError(response.data.message || 'Failed to delete record.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete week-off record.');
    }
  };

  const employeeMap = useMemo(() => {
    const map = new Map();
    allEmployees.forEach(emp => {
      const id = String(emp.employeeId || emp._id);
      map.set(id, emp);
      if (emp._id) map.set(String(emp._id), emp);
    });
    return map;
  }, [allEmployees]);

  const masterShiftMap = useMemo(() => {
    const map = new Map();
    masterShifts.forEach(s => {
      if (s.shiftType) map.set(String(s.shiftType).toUpperCase(), s);
    });
    return map;
  }, [masterShifts]);

  const shiftAssignmentMap = useMemo(() => {
    const map = new Map();
    shiftAssignments.forEach(asgn => {
      const eId = String(asgn.employeeAssignment?.employeeId || asgn.employeeId || '').trim().toUpperCase();
      if (eId && !map.has(eId)) {
        map.set(eId, asgn);
      }
    });
    return map;
  }, [shiftAssignments]);

  const getEmployeeDetails = (empId) => {
    const emp = employeeMap.get(String(empId));
    if (!emp) return { name: 'Employee', department: '-', designation: '-', shift: null, shiftType: null, profilePicture: null, _id: null };

    let pictureUrl = null;
    if (emp.profilePicture) {
      pictureUrl = emp.profilePicture.startsWith('http')
        ? emp.profilePicture
        : `${BASE_URL}/${emp.profilePicture.replace(/^\//, '')}`;
    }

    return {
      _id: emp._id || null,
      name: emp.name || emp.employeeName || 'Unknown',
      department: emp.department || '-',
      designation: emp.designation || '-',
      shift: emp.shiftId || emp.shift || null,
      shiftType: emp.shiftType || null,
      profilePicture: pictureUrl
    };
  };

  const getActiveContextMonth = () => {
    if (selectedMonth && selectedMonth !== 'all') return selectedMonth;
    if (viewMode === 'calendar') return calendarMonth;
    if (viewMode === 'roster') return rosterMonth;
    if (viewMode === 'employees') return empDetailMonth;
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  };

  const getEmployeeShiftDetails = (empEntry, targetMonth = null) => {
    const empIdStr = String(empEntry?.employeeId || '').trim();
    const empInfo = getEmployeeDetails(empIdStr);
    const asgn = shiftAssignmentMap.get(empIdStr.toUpperCase()) || null;
    const empAsgn = asgn?.employeeAssignment || {};
    const monthlySchedules = Array.isArray(empAsgn.monthlySchedules) ? empAsgn.monthlySchedules : [];
    const rangeSchedules = Array.isArray(empAsgn.rangeSchedules) ? empAsgn.rangeSchedules : [];

    const matchedRange = targetMonth
      ? rangeSchedules.find((r) => r?.fromDate && r?.toDate && r.fromDate.slice(0, 7) <= targetMonth && r.toDate.slice(0, 7) >= targetMonth) || null
      : null;
    const matchedMonth = (targetMonth && !matchedRange)
      ? monthlySchedules.find((m) => m?.month === targetMonth) || null
      : null;

    const rawShiftType = matchedRange?.shiftType
      || matchedMonth?.shiftType
      || asgn?.shiftType
      || empEntry?.shift?.shiftType
      || empInfo.shiftType
      || null;
    const shiftType = rawShiftType ? String(rawShiftType).toUpperCase() : null;
    const master = shiftType ? masterShiftMap.get(shiftType) : null;

    const timeSlots = (asgn?.timeSlots && asgn.timeSlots.length > 0 && !matchedMonth && !matchedRange)
      ? asgn.timeSlots
      : (master?.timeSlots || []);

    let timeRange = matchedRange?.selectedTimeRange
      || matchedMonth?.selectedTimeRange
      || empAsgn?.selectedTimeRange
      || empEntry?.shift?.timeRange
      || null;
    if (!timeRange && timeSlots.length > 0) {
      timeRange = (asgn?.isBrakeShift || master?.isBrakeShift) && timeSlots.length > 1
        ? `${timeSlots[0].timeRange} & ${timeSlots[1].timeRange}`
        : timeSlots[0].timeRange;
    }

    const resolvedMode = matchedRange
      ? 'standard'
      : (matchedMonth?.assignmentMode || empAsgn?.assignmentMode || 'standard');
    const resolvedWeekwise = matchedMonth
      ? (Array.isArray(matchedMonth.weekwiseShifts) ? matchedMonth.weekwiseShifts : [])
      : (matchedRange ? [] : (Array.isArray(empAsgn?.weekwiseShifts) ? empAsgn.weekwiseShifts : []));

    return {
      employeeId: empIdStr,
      employeeName: empEntry?.employeeName || empInfo.name,
      employeeObjectId: empInfo._id,
      department: empEntry?.department && empEntry.department !== '-' ? empEntry.department : empInfo.department,
      designation: empEntry?.designation && empEntry.designation !== '-' ? empEntry.designation : empInfo.designation,
      assignmentId: asgn?._id || null,
      shiftType,
      shiftName: matchedRange?.shiftName || matchedMonth?.shiftName || asgn?.shiftName || empEntry?.shift?.shiftName || master?.shiftName || (shiftType ? `Shift ${shiftType}` : null),
      shiftCategory: matchedRange?.shiftCategory || matchedMonth?.shiftCategory || asgn?.shiftCategory || master?.shiftCategory || 'Regular',
      isBrakeShift: Boolean(matchedRange ? matchedRange.isBrakeShift : matchedMonth ? matchedMonth.isBrakeShift : (asgn?.isBrakeShift ?? master?.isBrakeShift)),
      timeRange: timeRange || 'Not specified',
      timeSlots,
      selectedSlotId: empAsgn?.selectedSlotId || '',
      effectiveFrom: empAsgn?.effectiveFrom || null,
      scheduledChange: empAsgn?.scheduledChange || null,
      assignmentMode: resolvedMode,
      fromDate: matchedRange?.fromDate || empAsgn?.fromDate || null,
      toDate: matchedRange?.toDate || empAsgn?.toDate || null,
      selectedMonths: Array.isArray(empAsgn?.selectedMonths)
        ? empAsgn.selectedMonths
        : [],
      weekwiseShifts: resolvedWeekwise
    };
  };

  const uniqueDepartments = useMemo(() => {
    const depts = new Set();
    allEmployees.forEach(emp => {
      if (emp.department) depts.add(emp.department);
    });
    return Array.from(depts).sort();
  }, [allEmployees]);

  // ✅ For FILTER dropdown (view past allowed)
  const availableMonths = useMemo(() => {
    const monthsSet = new Set();
    const now = new Date();
    for (let i = -2; i <= 6; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
      monthsSet.add(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    }
    weekOffRecords.forEach(r => {
      if (Array.isArray(r.selectedMonths)) {
        r.selectedMonths.forEach(m => monthsSet.add(m));
      }
      if (Array.isArray(r.specificDates)) {
        r.specificDates.forEach(d => {
          if (d && d.length >= 7) monthsSet.add(d.slice(0, 7));
        });
      }
    });
    return Array.from(monthsSet).sort();
  }, [weekOffRecords]);

  // ✅ For ASSIGNMENT modal — current + next 11 months ONLY (no past)
// ✅ For ASSIGNMENT modal — current + next 11 months
//    PLUS previous month IF current date is <= 15th (15 tareekh tak edit allowed)
const assignableMonths = useMemo(() => {
  const months = [];
  const now = new Date();

  // Agar aaj ki date 15 ya usse pehle hai, to pichla month bhi include karo
  if (now.getDate() <= 15) {
    const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    months.push(
      `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}`
    );
  }

  // Current month + next 11 months
  for (let i = 0; i <= 11; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }

  return months;
}, []);

  const formatMonthLabel = (monthValue) => {
    if (!monthValue) return '';
    try {
      const [year, month] = monthValue.split('-');
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return `${monthNames[parseInt(month, 10) - 1]} ${year}`;
    } catch {
      return monthValue;
    }
  };

  const formatDateLabel = (dateStr) => {
    if (!dateStr) return '-';
    try {
      const d = new Date(dateStr + (dateStr.includes('T') ? '' : 'T00:00:00'));
      return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  // =========================================================================
  // CORE CALCULATION — all 5 Sundays included
  // =========================================================================
  const calculateDatesFromPattern = (record, targetMonth = null) => {
    if (!record) return [];

    const hasSpecificMonths = Array.isArray(record.selectedMonths) && record.selectedMonths.length > 0;

    if (targetMonth && hasSpecificMonths && !record.selectedMonths.includes(targetMonth)) {
      if (Array.isArray(record.specificDates)) {
        return record.specificDates.filter(d => d.startsWith(targetMonth));
      }
      return [];
    }

    const calculatedDates = [];
    const dayMap = { 'Sunday': 0, 'Monday': 1, 'Tuesday': 2, 'Wednesday': 3, 'Thursday': 4, 'Friday': 5, 'Saturday': 6 };

    let monthsToProcess = [];
    if (targetMonth) {
      monthsToProcess = [targetMonth];
    } else if (hasSpecificMonths) {
      monthsToProcess = record.selectedMonths;
    } else {
      const now = new Date();
      monthsToProcess = [`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`];
    }

    if ((record.selectionMode === 'weekly' || !record.selectionMode) && record.weekOffDays && record.weekOffDays.length > 0) {
      monthsToProcess.forEach(monthVal => {
        if (hasSpecificMonths && !record.selectedMonths.includes(monthVal)) return;

        const [year, month] = monthVal.split('-').map(Number);
        const daysInMonth = new Date(year, month, 0).getDate();

        record.weekOffDays.forEach(dayName => {
          const fullDay = dayName.length === 3
            ? WEEK_DAYS.find(d => d.startsWith(dayName))
            : dayName;
          const targetDay = dayMap[fullDay];
          if (targetDay !== undefined) {
            for (let day = 1; day <= daysInMonth; day++) {
              const date = new Date(year, month - 1, day);
              if (date.getDay() === targetDay) {
                calculatedDates.push(`${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`);
              }
            }
          }
        });
      });
    }

    if (record.selectionMode === 'weekwise' && record.weekwiseSelection && record.weekwiseSelection.length > 0) {
      monthsToProcess.forEach(monthVal => {
        if (hasSpecificMonths && !record.selectedMonths.includes(monthVal)) return;

        const [year, month] = monthVal.split('-').map(Number);
        const daysInMonth = new Date(year, month, 0).getDate();

        record.weekwiseSelection.forEach(({ week, day }) => {
          const fullDay = day.length === 3
            ? WEEK_DAYS.find(d => d.startsWith(day))
            : day;
          const targetDay = dayMap[fullDay];
          if (targetDay !== undefined) {
            const firstDayOfMonth = new Date(year, month - 1, 1);
            const firstDayOffset = (targetDay - firstDayOfMonth.getDay() + 7) % 7;
            const targetDate = 1 + firstDayOffset + (week - 1) * 7;
            if (targetDate <= daysInMonth && targetDate > 0) {
              calculatedDates.push(`${year}-${String(month).padStart(2, '0')}-${String(targetDate).padStart(2, '0')}`);
            }
          }
        });
      });
    }

    if (Array.isArray(record.specificDates) && record.specificDates.length > 0) {
      record.specificDates.forEach(dateStr => {
        const dateMonth = dateStr.slice(0, 7);
        if (monthsToProcess.includes(dateMonth)) {
          calculatedDates.push(dateStr);
        }
      });
    }

    return Array.from(new Set(calculatedDates)).sort();
  };

  const filteredRecords = useMemo(() => {
    return weekOffRecords.filter(rec => {
      if (filterMode !== 'all') {
        const recMode = rec.selectionMode || 'weekly';
        if (recMode !== filterMode) return false;
      }

      if (filterDepartment) {
        if (!rec.selectAllEmployees) {
          const hasEmployeeInDept = rec.selectedEmployees?.some(e => {
            const info = getEmployeeDetails(e.employeeId);
            return info.department === filterDepartment;
          });
          if (!hasEmployeeInDept) return false;
        }
      }

      if (selectedMonth && selectedMonth !== 'all') {
        const hasSpecificMonths = Array.isArray(rec.selectedMonths) && rec.selectedMonths.length > 0;
        if (hasSpecificMonths && !rec.selectedMonths.includes(selectedMonth)) {
          const hasSpecificInMonth = Array.isArray(rec.specificDates) && rec.specificDates.some(d => d.startsWith(selectedMonth));
          if (!hasSpecificInMonth) return false;
        }
        const calculated = calculateDatesFromPattern(rec, selectedMonth);
        if (calculated.length === 0) return false;
      }

      if (filterDate) {
        const dateMonth = filterDate.slice(0, 7);
        const calculated = calculateDatesFromPattern(rec, dateMonth);
        const isOffOnDate = calculated.includes(filterDate) || (Array.isArray(rec.specificDates) && rec.specificDates.includes(filterDate));
        if (!isOffOnDate) return false;
      }

      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase().trim();
        const matchesScope = rec.selectAllEmployees && 'all company employees'.includes(query);
        const matchesEmp = rec.selectedEmployees?.some(e => {
          const name = (e.employeeName || '').toLowerCase();
          const id = (e.employeeId || '').toLowerCase();
          return name.includes(query) || id.includes(query);
        });
        const matchesPatternDays = (rec.weekOffDays || []).some(d => d.toLowerCase().includes(query));
        const matchesWeekwise = (rec.weekwiseSelection || []).some(item =>
          `week ${item.week} ${item.day}`.toLowerCase().includes(query)
        );
        const matchesMode = (rec.selectionMode || 'weekly').toLowerCase().includes(query);
        const matchesMonth = (rec.selectedMonths || []).some(m =>
          formatMonthLabel(m).toLowerCase().includes(query) || m.includes(query)
        );

        if (!matchesScope && !matchesEmp && !matchesPatternDays && !matchesWeekwise && !matchesMode && !matchesMonth) {
          return false;
        }
      }

      return true;
    });
  }, [weekOffRecords, filterMode, filterDepartment, searchTerm, selectedMonth, filterDate]);

  const stats = useMemo(() => {
    const totalRecords = weekOffRecords.length;
    const hasGlobal = weekOffRecords.some(r => r.selectAllEmployees);
    const assignedIds = new Set();
    weekOffRecords.forEach(r => {
      if (!r.selectAllEmployees && r.selectedEmployees) {
        r.selectedEmployees.forEach(e => assignedIds.add(String(e.employeeId)));
      }
    });

    const weeklyCount = weekOffRecords.filter(r => (r.selectionMode || 'weekly') === 'weekly').length;
    const weekwiseCount = weekOffRecords.filter(r => r.selectionMode === 'weekwise').length;

    return {
      total: totalRecords,
      coveredText: hasGlobal ? 'All Employees' : `${assignedIds.size} Employees`,
      weekly: weeklyCount,
      weekwise: weekwiseCount
    };
  }, [weekOffRecords]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / itemsPerPage));
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentRecords = filteredRecords.slice(indexOfFirstItem, indexOfLastItem);

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(p => p - 1);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(p => p + 1);
  };

  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, "...", totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages);
      }
    }
    return pages;
  };

  const clearFilters = () => {
    setSearchTerm('');
    setFilterDepartment('');
    setFilterMode('all');
    setSelectedMonth('all');
    setFilterDate('');
    setCurrentPage(1);
  };

  const isAnyFilterActive = Boolean(
    searchTerm ||
    filterDepartment ||
    filterMode !== 'all' ||
    (selectedMonth && selectedMonth !== 'all') ||
    filterDate
  );

  // =========================================================================
  // UNIFIED CALENDAR & WEEKLY ROSTER HELPERS (Week-Off + Work + Shift)
  // =========================================================================
  const getEmployeeWeekOffRecord = (emp) => {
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

  const getEmployeeOffDatesSet = (emp, monthStr) => {
    const rec = getEmployeeWeekOffRecord(emp);
    if (rec) {
      return new Set(calculateDatesFromPattern(rec, monthStr));
    }
    const [year, month] = monthStr.split('-').map(Number);
    const daysInMonth = new Date(year, month, 0).getDate();
    const dayMap = { Sunday: 0, Monday: 1, Tuesday: 2, Wednesday: 3, Thursday: 4, Friday: 5, Saturday: 6 };
    const fallbackDay = dayMap[emp?.weekOffDay || 'Sunday'] ?? 0;
    const dates = new Set();
    for (let d = 1; d <= daysInMonth; d++) {
      if (new Date(year, month - 1, d).getDay() === fallbackDay) {
        dates.add(`${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
      }
    }
    return dates;
  };

  const getEmployeeMonthWorkMap = (emp, monthStr) => {
    const weekWorkMap = {};
    if (!emp) return weekWorkMap;
    const empObjId = emp._id ? String(emp._id) : '';
    const empIdStr = String(emp.employeeId || '').trim();

    const matching = workAssignments.filter((entry) => {
      const a = entry.assignment;
      if (!a || a.status === 'Inactive') return false;
      const aEmp = a.employeeId;
      const aObjId = String(aEmp?._id || aEmp || '');
      const aStrId = aEmp?.employeeId ? String(aEmp.employeeId) : '';
      const matchesEmp = (empObjId && aObjId === empObjId) || (empIdStr && aStrId === empIdStr);
      if (!matchesEmp) return false;
      const startM = a.startDate ? String(a.startDate).slice(0, 7) : '';
      const endM = a.endDate ? String(a.endDate).slice(0, 7) : '';
      return Boolean(startM && endM && startM <= monthStr && endM >= monthStr);
    });

    matching.forEach((entry) => {
      const a = entry.assignment;
      const wt = entry.workType;
      if (!wt) return;
      const weeks = Array.isArray(a.weeksOfMonth) && a.weeksOfMonth.length > 0 ? a.weeksOfMonth : WEEK_NUMBERS;
      weeks.forEach((w) => {
        weekWorkMap[w] = {
          workTypeId: wt._id,
          workCode: wt.workCode,
          workName: wt.workName,
          daysOfWeek: Array.isArray(a.daysOfWeek) ? a.daysOfWeek : []
        };
      });
    });

    return weekWorkMap;
  };

  const getEmployeeShiftBundle = (emp, targetMonth = null, targetDate = null) => {
    const empIdStr = String(emp?.employeeId || emp?._id || '').trim();
    const assignment = shiftAssignmentMap.get(empIdStr.toUpperCase()) || null;
    const empAsgn = assignment?.employeeAssignment || {};
    const monthlySchedules = Array.isArray(empAsgn.monthlySchedules) ? empAsgn.monthlySchedules : [];
    const rangeSchedules = Array.isArray(empAsgn.rangeSchedules) ? empAsgn.rangeSchedules : [];

    const effectiveMonth = targetMonth || (targetDate ? String(targetDate).slice(0, 7) : null);
    const matchedRange = targetDate
      ? rangeSchedules.find((r) => r?.fromDate && r?.toDate && r.fromDate <= targetDate && r.toDate >= targetDate) || null
      : (effectiveMonth
          ? rangeSchedules.find((r) => r?.fromDate && r?.toDate && r.fromDate.slice(0, 7) <= effectiveMonth && r.toDate.slice(0, 7) >= effectiveMonth) || null
          : null);
    const matchedMonth = (!matchedRange && effectiveMonth)
      ? monthlySchedules.find((m) => m?.month === effectiveMonth) || null
      : null;

    let assignmentMode = empAsgn.assignmentMode || 'standard';
    let rawWeekwise = Array.isArray(empAsgn.weekwiseShifts) ? empAsgn.weekwiseShifts : [];
    let baseShiftType = assignment?.shiftType
      ? String(assignment.shiftType).toUpperCase()
      : (emp?.shiftType ? String(emp.shiftType).toUpperCase() : null);
    let baseShiftName = assignment?.shiftName || null;
    let baseTimeRange = empAsgn.selectedTimeRange || null;

    if (matchedRange) {
      assignmentMode = 'standard';
      rawWeekwise = [];
      baseShiftType = matchedRange.shiftType ? String(matchedRange.shiftType).toUpperCase() : baseShiftType;
      baseShiftName = matchedRange.shiftName || baseShiftName;
      baseTimeRange = matchedRange.selectedTimeRange || baseTimeRange;
    } else if (matchedMonth) {
      assignmentMode = matchedMonth.assignmentMode || 'monthly';
      rawWeekwise = Array.isArray(matchedMonth.weekwiseShifts) ? matchedMonth.weekwiseShifts : [];
      baseShiftType = matchedMonth.shiftType ? String(matchedMonth.shiftType).toUpperCase() : baseShiftType;
      baseShiftName = matchedMonth.shiftName || baseShiftName;
      baseTimeRange = matchedMonth.selectedTimeRange || baseTimeRange;
    } else if (effectiveMonth && (monthlySchedules.length > 0 || rangeSchedules.length > 0)) {
      const legacyMonths = Array.isArray(empAsgn.selectedMonths) ? empAsgn.selectedMonths : [];
      const legacyMatches =
        (assignmentMode === 'monthly' || assignmentMode === 'weekly') &&
        (legacyMonths.length === 0 || legacyMonths.includes(effectiveMonth));
      if (!legacyMatches) {
        baseShiftType = null;
        baseShiftName = null;
        baseTimeRange = null;
        rawWeekwise = [];
      }
    } else if (effectiveMonth && (assignmentMode === 'monthly' || assignmentMode === 'weekly')) {
      const legacyMonths = Array.isArray(empAsgn.selectedMonths) ? empAsgn.selectedMonths : [];
      if (legacyMonths.length > 0 && !legacyMonths.includes(effectiveMonth)) {
        baseShiftType = null;
        baseShiftName = null;
        baseTimeRange = null;
        rawWeekwise = [];
      }
    }

    const weekShiftMap = {};
    rawWeekwise.forEach((w) => {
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

    const master = baseShiftType ? masterShiftMap.get(baseShiftType) : null;
    if (!baseTimeRange && assignment?.timeSlots?.length > 0 && baseShiftType === String(assignment?.shiftType || '').toUpperCase()) {
      baseTimeRange = assignment.isBrakeShift && assignment.timeSlots.length > 1
        ? `${assignment.timeSlots[0].timeRange} & ${assignment.timeSlots[1].timeRange}`
        : assignment.timeSlots[0].timeRange;
    }
    if (!baseTimeRange && master?.timeSlots?.length > 0) {
      baseTimeRange = master.isBrakeShift && master.timeSlots.length > 1
        ? `${master.timeSlots[0].timeRange} & ${master.timeSlots[1].timeRange}`
        : master.timeSlots[0].timeRange;
    }

    return {
      assignment,
      assignmentMode,
      selectedMonths: Array.isArray(empAsgn.selectedMonths) ? empAsgn.selectedMonths : [],
      baseShiftType,
      baseShiftName: baseShiftName || master?.shiftName || (baseShiftType ? `Shift ${baseShiftType}` : null),
      baseTimeRange: baseTimeRange || 'Not specified',
      weekShiftMap
    };
  };

  const resolveEmployeeDayCell = (emp, dayObj, offDatesByMonth, workMapByMonth, shiftBundle) => {
    const isOff = offDatesByMonth[dayObj.monthStr]?.has(dayObj.dateStr) || false;
    const weekWorkMap = workMapByMonth[dayObj.monthStr] || {};
    const wtRaw = weekWorkMap[dayObj.weekNum];
    const wt = wtRaw && (wtRaw.daysOfWeek.length === 0 || wtRaw.daysOfWeek.includes(dayObj.dayOfWeek))
      ? wtRaw
      : null;

    const dayBundle = dayObj?.monthStr
      ? getEmployeeShiftBundle(emp, dayObj.monthStr, dayObj.dateStr)
      : shiftBundle;

    const weekShift = dayBundle.assignmentMode === 'weekly' ? dayBundle.weekShiftMap[dayObj.weekNum] : null;
    const shiftType = weekShift?.shiftType || dayBundle.baseShiftType;
    const shiftName = weekShift?.shiftName || dayBundle.baseShiftName;
    const timeRange = weekShift?.timeRange || dayBundle.baseTimeRange;

    return { isOff, wt, shiftType, shiftName, timeRange };
  };

  const activeEmployeesList = useMemo(
    () => allEmployees.filter((emp) => !isEmployeeHidden(emp)),
    [allEmployees]
  );

  // Filtered employees shared cleanly by Calendar View and Weekly Roster
  const filteredRosterEmployees = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return activeEmployeesList.filter((emp) => {
      const empIdStr = String(emp.employeeId || emp._id || '').trim();
      const empName = String(emp.name || emp.employeeName || '').trim();
      const dept = String(emp.department || '').trim();
      const desig = String(emp.designation || emp.role || '').trim();

      if (filterDepartment && dept !== filterDepartment) return false;

      if (filterMode !== 'all') {
        const rec = getEmployeeWeekOffRecord(emp);
        if (!rec || (rec.selectionMode || 'weekly') !== filterMode) return false;
      }

      if (filterDate) {
        const offSet = getEmployeeOffDatesSet(emp, filterDate.slice(0, 7));
        if (!offSet.has(filterDate)) return false;
      }

      if (q) {
        const shiftBundle = getEmployeeShiftBundle(emp, empDetailActiveMonth);
        const matchesBasic =
          empName.toLowerCase().includes(q) ||
          empIdStr.toLowerCase().includes(q) ||
          dept.toLowerCase().includes(q) ||
          desig.toLowerCase().includes(q) ||
          (shiftBundle.baseShiftType || '').toLowerCase().includes(q) ||
          (shiftBundle.baseShiftName || '').toLowerCase().includes(q);
        if (!matchesBasic) return false;
      }

      return true;
    });
  }, [activeEmployeesList, filterDepartment, filterMode, filterDate, searchTerm, weekOffRecords, shiftAssignmentMap, masterShiftMap]);

  // Smart filter summaries & filtered list for Employee Details tab (time-of-day -> dept >10 -> shift)
  const empDetailActiveMonth = (selectedMonth && selectedMonth !== 'all') ? selectedMonth : empDetailMonth;

  const empDetailTimeSlotData = useMemo(() => {
    const counts = { morning: 0, afternoon: 0, evening: 0, night: 0, all: activeEmployeesList.length };
    const empTagsMap = new Map();
    activeEmployeesList.forEach((emp) => {
      const empIdStr = String(emp.employeeId || emp._id || '').trim();
      const bundle = getEmployeeShiftBundle(emp, empDetailActiveMonth);
      const tags = getShiftPeriodTags(bundle, masterShiftMap);
      empTagsMap.set(empIdStr, tags);
      tags.forEach((t) => {
        if (counts[t] !== undefined) counts[t] += 1;
      });
    });
    return { counts, empTagsMap };
  }, [activeEmployeesList, shiftAssignmentMap, masterShiftMap, empDetailActiveMonth]);

  const empDetailSlotEmployees = useMemo(() => {
    if (empDetailTimeSlot === 'all') return activeEmployeesList;
    return activeEmployeesList.filter((emp) => {
      const empIdStr = String(emp.employeeId || emp._id || '').trim();
      const tags = empDetailTimeSlotData.empTagsMap.get(empIdStr);
      return Boolean(tags && tags.has(empDetailTimeSlot));
    });
  }, [activeEmployeesList, empDetailTimeSlot, empDetailTimeSlotData]);

  const empDetailDeptCounts = useMemo(() => {
    const counts = {};
    empDetailSlotEmployees.forEach((emp) => {
      const d = String(emp.department || '').trim();
      if (d) counts[d] = (counts[d] || 0) + 1;
    });
    return counts;
  }, [empDetailSlotEmployees]);

  const empDetailSlotDepartments = useMemo(() => {
    return Object.keys(empDetailDeptCounts).sort();
  }, [empDetailDeptCounts]);

  const empDetailShiftOptions = useMemo(() => {
    const counts = new Map();
    let unassignedCount = 0;
    const deptScope = empDetailDept
      ? empDetailSlotEmployees.filter((e) => String(e.department || '').trim() === empDetailDept)
      : empDetailSlotEmployees;

    deptScope.forEach((emp) => {
      const bundle = getEmployeeShiftBundle(emp, empDetailActiveMonth);
      if (bundle.baseShiftType) {
        const key = bundle.baseShiftType;
        const prev = counts.get(key) || {
          shiftType: key,
          shiftName: bundle.baseShiftName || `Shift ${key}`,
          timeRange: bundle.baseTimeRange,
          count: 0
        };
        prev.count += 1;
        counts.set(key, prev);
      } else {
        unassignedCount += 1;
      }
    });
    return {
      shifts: Array.from(counts.values()).sort((a, b) => a.shiftType.localeCompare(b.shiftType)),
      unassignedCount
    };
  }, [empDetailSlotEmployees, empDetailDept, shiftAssignmentMap, masterShiftMap]);

  const empDetailFilteredEmployees = useMemo(() => {
    const q = (empDetailSearch || searchTerm).trim().toLowerCase();
    const activeDept = empDetailDept || filterDepartment;
    return empDetailSlotEmployees.filter((emp) => {
      const empIdStr = String(emp.employeeId || emp._id || '').trim();
      const empName = String(emp.name || emp.employeeName || '').trim();
      const dept = String(emp.department || '').trim();
      const desig = String(emp.designation || emp.role || '').trim();
      const shiftBundle = getEmployeeShiftBundle(emp, empDetailActiveMonth);

      if (activeDept && dept !== activeDept) return false;

      if (empDetailShift) {
        if (empDetailShift === '__UNASSIGNED__') {
          if (shiftBundle.baseShiftType) return false;
        } else if (shiftBundle.baseShiftType !== empDetailShift) {
          return false;
        }
      }

      if (filterMode !== 'all') {
        const rec = getEmployeeWeekOffRecord(emp);
        if (!rec || (rec.selectionMode || 'weekly') !== filterMode) return false;
      }

      if (q) {
        const woRule = getEmployeeWeekOffRecord(emp);
        const woText = woRule
          ? [
              ...(woRule.weekOffDays || []),
              ...(woRule.weekwiseSelection || []).map((w) => `w${w.week} ${w.day}`)
            ].join(' ').toLowerCase()
          : (emp.weekOffDay || 'sunday').toLowerCase();
        const matches =
          empName.toLowerCase().includes(q) ||
          empIdStr.toLowerCase().includes(q) ||
          dept.toLowerCase().includes(q) ||
          desig.toLowerCase().includes(q) ||
          (shiftBundle.baseShiftType || '').toLowerCase().includes(q) ||
          (shiftBundle.baseShiftName || '').toLowerCase().includes(q) ||
          woText.includes(q);
        if (!matches) return false;
      }

      return true;
    });
  }, [
    empDetailSlotEmployees,
    empDetailSearch,
    searchTerm,
    empDetailDept,
    filterDepartment,
    empDetailShift,
    filterMode,
    weekOffRecords,
    shiftAssignmentMap,
    masterShiftMap
  ]);

  const empDetailTotalPages = Math.max(1, Math.ceil(empDetailFilteredEmployees.length / empDetailItemsPerPage));
  const safeEmpDetailPage = Math.min(empDetailPage, empDetailTotalPages);
  const empDetailStartIdx = (safeEmpDetailPage - 1) * empDetailItemsPerPage;
  const paginatedEmpDetailEmployees = empDetailFilteredEmployees.slice(
    empDetailStartIdx,
    empDetailStartIdx + empDetailItemsPerPage
  );

  // Employee Details Calendar View (Image 2 style: monthly grid grouped by date with dept & shift filters)
  const getRosterShiftVisual = (shiftType = '', shiftName = '') => {
    const nameLower = String(shiftName || '').toLowerCase();
    const typeUpper = String(shiftType || '').toUpperCase();
    if (nameLower.includes('morning') || typeUpper === 'M' || typeUpper === 'A') {
      return { circleBg: 'bg-emerald-100 text-emerald-700', pillBg: 'bg-emerald-50 text-emerald-700 border-emerald-200', dotBg: 'bg-emerald-500', period: 'morning' };
    }
    if (nameLower.includes('night') || typeUpper === 'N') {
      return { circleBg: 'bg-orange-100 text-orange-700', pillBg: 'bg-orange-50 text-orange-700 border-orange-200', dotBg: 'bg-orange-500', period: 'night' };
    }
    if (nameLower.includes('evening') || typeUpper === 'E') {
      return { circleBg: 'bg-purple-100 text-purple-700', pillBg: 'bg-purple-50 text-purple-700 border-purple-200', dotBg: 'bg-purple-500', period: 'evening' };
    }
    if (nameLower.includes('general') || nameLower.includes('day') || typeUpper === 'B' || typeUpper === 'D' || typeUpper === 'C') {
      return { circleBg: 'bg-blue-100 text-blue-700', pillBg: 'bg-blue-50 text-blue-700 border-blue-200', dotBg: 'bg-blue-500', period: 'day' };
    }
    const palettes = [
      { circleBg: 'bg-emerald-100 text-emerald-700', pillBg: 'bg-emerald-50 text-emerald-700 border-emerald-200', dotBg: 'bg-emerald-500', period: 'morning' },
      { circleBg: 'bg-blue-100 text-blue-700', pillBg: 'bg-blue-50 text-blue-700 border-blue-200', dotBg: 'bg-blue-500', period: 'day' },
      { circleBg: 'bg-purple-100 text-purple-700', pillBg: 'bg-purple-50 text-purple-700 border-purple-200', dotBg: 'bg-purple-500', period: 'evening' },
      { circleBg: 'bg-orange-100 text-orange-700', pillBg: 'bg-orange-50 text-orange-700 border-orange-200', dotBg: 'bg-orange-500', period: 'night' }
    ];
    const code = typeUpper ? typeUpper.charCodeAt(0) % palettes.length : 1;
    return palettes[code];
  };

  const empDetailDesignations = useMemo(() => {
    const set = new Set();
    activeEmployeesList.forEach((emp) => {
      const d = String(emp.designation || emp.role || '').trim();
      if (d && d !== '-') set.add(d);
    });
    return Array.from(set).sort();
  }, [activeEmployeesList]);

const empDetailCalendarData = useMemo(() => {
    const { blanks, days, year, month } = getMonthCalendarDays(empDetailMonth);
    const activeDept = empDetailDept || filterDepartment;
    const q = (empDetailSearch || searchTerm).trim().toLowerCase();

    const scopedEmployees = activeEmployeesList.filter((emp) => {
      const dept = String(emp.department || '').trim();
      const desig = String(emp.designation || emp.role || '').trim();
      const empIdStr = String(emp.employeeId || emp._id || '').trim();
      const empName = String(emp.name || emp.employeeName || '').trim();

      if (activeDept && dept !== activeDept) return false;
      if (empDetailDesig && desig !== empDetailDesig) return false;
      if (q) {
        const matchesQ =
          empName.toLowerCase().includes(q) ||
          empIdStr.toLowerCase().includes(q) ||
          dept.toLowerCase().includes(q) ||
          desig.toLowerCase().includes(q);
        if (!matchesQ) return false;
      }
      return true;
    });

    const empPrecomputed = scopedEmployees.map((emp, idx) => {
      const empIdStr = String(emp.employeeId || emp._id || '').trim();
      const empName = emp.name || emp.employeeName || 'Unknown';
      const dept = emp.department || '-';
      const desig = emp.designation || emp.role || '-';
      return {
        emp,
        empIdStr,
        empName,
        dept,
        desig,
        avatarClass: AVATAR_COLORS[idx % AVATAR_COLORS.length],
        offDates: getEmployeeOffDatesSet(emp, empDetailMonth),
        workMap: getEmployeeMonthWorkMap(emp, empDetailMonth)
      };
    });

    const byDate = {};
    const daySlotInfo = {};
    const todayStr = toDateStr(new Date());
    const refTodayStr = todayStr;
    const refCountDateStr = empDetailSelectedDay && empDetailSelectedDay.startsWith(empDetailMonth)
      ? empDetailSelectedDay
      : (refTodayStr.startsWith(empDetailMonth) ? refTodayStr : `${empDetailMonth}-01`);
    const slotCounts = { morning: 0, afternoon: 0, evening: 0, night: 0, all: 0 };

    days.forEach((d) => {
      const weekNum = Math.min(5, Math.ceil(d.day / 7));
      const dayList = [];
      const isCountRefDay = d.dateStr === refCountDateStr;
      const dayTagsSet = new Set();

      empPrecomputed.forEach((item) => {
        if (item.offDates.has(d.dateStr)) return;
        const shiftBundle = getEmployeeShiftBundle(item.emp, empDetailMonth, d.dateStr);
        const cell = resolveEmployeeDayCell(
          item.emp,
          { dateStr: d.dateStr, monthStr: empDetailMonth, dayOfWeek: d.dayOfWeek, weekNum },
          { [empDetailMonth]: item.offDates },
          { [empDetailMonth]: item.workMap },
          shiftBundle
        );

        if (empDetailShift) {
          if (empDetailShift === '__UNASSIGNED__') {
            if (cell.shiftType) return;
          } else if (cell.shiftType !== empDetailShift) {
            return;
          }
        }
        if (empDetailWorkType && String(cell.wt?.workTypeId || '') !== String(empDetailWorkType)) {
          return;
        }
        const visual = getRosterShiftVisual(cell.shiftType, cell.shiftName);
        if (empDetailLegendSlot && visual.period !== empDetailLegendSlot) {
          return;
        }

        const periodTags = getDayCellPeriodTags(cell, shiftBundle, masterShiftMap);
        periodTags.forEach((t) => dayTagsSet.add(t));

        if (isCountRefDay) {
          slotCounts.all += 1;
          periodTags.forEach((t) => {
            if (slotCounts[t] !== undefined) slotCounts[t] += 1;
          });
        }

        if (empDetailTimeSlot !== 'all' && !periodTags.has(empDetailTimeSlot)) {
          return;
        }

        const wtList = [];
        const monthWorkMap = item.workMap || {};
        const wtRaw = monthWorkMap[weekNum];
        if (wtRaw && (wtRaw.daysOfWeek.length === 0 || wtRaw.daysOfWeek.includes(d.dayOfWeek))) {
          wtList.push(wtRaw);
        }

        dayList.push({
          ...item,
          shiftType: cell.shiftType,
          shiftName: cell.shiftName,
          timeRange: cell.timeRange,
          wt: cell.wt,
          wtList,
          visual,
          periodTags
        });
      });

      dayList.sort((a, b) => {
        if (Boolean(b.shiftType) !== Boolean(a.shiftType)) return b.shiftType ? 1 : -1;
        const dCmp = a.dept.localeCompare(b.dept);
        return dCmp !== 0 ? dCmp : a.empName.localeCompare(b.empName);
      });
      byDate[d.dateStr] = dayList;
      daySlotInfo[d.dateStr] = dayTagsSet;
    });

    return { blanks, days, year, month, byDate, daySlotInfo, slotCounts, refCountDateStr, todayStr };
  }, [
    empDetailMonth,
    activeEmployeesList,
    empDetailDept,
    filterDepartment,
    empDetailDesig,
    empDetailSearch,
    searchTerm,
    empDetailShift,
    empDetailWorkType,
    empDetailLegendSlot,
    empDetailTimeSlot,
    empDetailSelectedDay,
    weekOffRecords,
    shiftAssignmentMap,
    masterShiftMap,
    workAssignments
  ]);


 // ✅ Day cell state: past (blur), today (professional deep indigo), future (light grey)
const getEmpDetailDayCellClass = (dateStr, todayStr) => {
  if (dateStr === todayStr) {
    // Aaj ki date: Professional Deep Indigo Highlight
    return 'bg-indigo-600 text-white border-2 border-indigo-700 shadow-lg ring-2 ring-indigo-200 font-bold';
  }
  if (dateStr < todayStr) {
    // Pichli date: Blur aur dhundhla
    return 'opacity-40 bg-slate-50 border border-slate-200 blur-[0.5px] pointer-events-none';
  }
  // Aane wali date: Light grey/white background
  return 'bg-white border border-slate-200 hover:bg-slate-50';
};

  const handleEmpDetailPrevMonth = () => {
    const [y, m] = empDetailMonth.split('-').map(Number);
    const d = new Date(y, m - 2, 1);
    setEmpDetailMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    setEmpDetailSelectedDay(null);
  };

  const handleEmpDetailNextMonth = () => {
    const [y, m] = empDetailMonth.split('-').map(Number);
    const d = new Date(y, m, 1);
    setEmpDetailMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    setEmpDetailSelectedDay(null);
  };

  // Calendar tab day columns for calendarMonth
  const calendarMatrixDays = useMemo(() => {
    const [year, month] = calendarMonth.split('-').map(Number);
    const daysInMonth = new Date(year, month, 0).getDate();
    const allDays = Array.from({ length: daysInMonth }, (_, i) => {
      const day = i + 1;
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dayOfWeek = new Date(year, month - 1, day).getDay();
      const weekNum = Math.min(5, Math.ceil(day / 7));
      return {
        day,
        dateStr,
        monthStr: calendarMonth,
        dayOfWeek,
        weekNum,
        shortDay: WEEK_DAYS[dayOfWeek].slice(0, 2)
      };
    });
    if (calendarGranularity === 'weekly') {
      return allDays.filter((d) => d.weekNum === calendarWeekNum);
    }
    return allDays;
  }, [calendarMonth, calendarGranularity, calendarWeekNum]);

  const handleCalendarPrevMonth = () => {
    const [y, m] = calendarMonth.split('-').map(Number);
    const d = new Date(y, m - 2, 1);
    setCalendarMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };

  const handleCalendarNextMonth = () => {
    const [y, m] = calendarMonth.split('-').map(Number);
    const d = new Date(y, m, 1);
    setCalendarMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };

  // Day / Weekly / Monthly Roster columns
  const rosterPeriodDays = useMemo(() => {
    const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    if (rosterGranularity === 'day') {
      const [year, month, day] = rosterDayDate.split('-').map(Number);
      const d = new Date(year, month - 1, day);
      const dayOfWeek = d.getDay();
      const monthStr = `${year}-${String(month).padStart(2, '0')}`;
      return [{
        day,
        dateStr: rosterDayDate,
        monthStr,
        dayOfWeek,
        weekNum: getWeekOfMonth(day),
        shortDay: WEEK_DAYS[dayOfWeek].slice(0, 3),
        shortDateLabel: `${String(day).padStart(2, '0')} ${shortMonths[month - 1]}`
      }];
    }

    if (rosterGranularity === 'weekly') {
      const start = new Date(rosterWeekAnchor);
      return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        const year = d.getFullYear();
        const month = d.getMonth() + 1;
        const day = d.getDate();
        const dateStr = toDateStr(d);
        const monthStr = `${year}-${String(month).padStart(2, '0')}`;
        const dayOfWeek = d.getDay();
        const weekNum = getWeekOfMonth(day);
        return {
          day,
          dateStr,
          monthStr,
          dayOfWeek,
          weekNum,
          shortDay: WEEK_DAYS[dayOfWeek].slice(0, 3),
          shortDateLabel: `${String(day).padStart(2, '0')} ${shortMonths[month - 1]}`
        };
      });
    }

    const [year, month] = rosterMonth.split('-').map(Number);
    const daysInMonth = new Date(year, month, 0).getDate();
    return Array.from({ length: daysInMonth }, (_, i) => {
      const day = i + 1;
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dayOfWeek = new Date(year, month - 1, day).getDay();
      const weekNum = getWeekOfMonth(day);
      return {
        day,
        dateStr,
        monthStr: rosterMonth,
        dayOfWeek,
        weekNum,
        shortDay: WEEK_DAYS[dayOfWeek].slice(0, 2),
        shortDateLabel: `${String(day).padStart(2, '0')} ${shortMonths[month - 1]}`
      };
    });
  }, [rosterGranularity, rosterDayDate, rosterWeekAnchor, rosterMonth]);

  const rosterTitleMonthLabel = useMemo(() => {
    if (rosterGranularity === 'day') {
      return formatDateLabel(rosterDayDate);
    }
    if (rosterGranularity === 'weekly' && rosterPeriodDays.length > 0) {
      // Thursday/Sunday determines display month (e.g., Mon 30 Nov - Sun 06 Dec => Dec 2026)
      const refDay = rosterPeriodDays[3] || rosterPeriodDays[rosterPeriodDays.length - 1];
      return formatMonthLabel(refDay.monthStr);
    }
    return formatMonthLabel(rosterMonth);
  }, [rosterGranularity, rosterDayDate, rosterPeriodDays, rosterMonth]);

  const isCurrentRosterPeriod = useMemo(() => {
    if (rosterGranularity === 'day') {
      return rosterDayDate === toDateStr(new Date());
    }
    if (rosterGranularity === 'weekly') {
      return toDateStr(rosterWeekAnchor) === toDateStr(getMondayOfDate(new Date()));
    }
    const now = new Date();
    const curMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    return rosterMonth === curMonth;
  }, [rosterGranularity, rosterDayDate, rosterWeekAnchor, rosterMonth]);

  const handleRosterPrev = () => {
    setRosterPage(1);
    if (rosterGranularity === 'day') {
      const [y, m, day] = rosterDayDate.split('-').map(Number);
      const d = new Date(y, m - 1, day - 1);
      setRosterDayDate(toDateStr(d));
    } else if (rosterGranularity === 'weekly') {
      const prev = new Date(rosterWeekAnchor);
      prev.setDate(prev.getDate() - 7);
      setRosterWeekAnchor(prev);
    } else {
      const [y, m] = rosterMonth.split('-').map(Number);
      const d = new Date(y, m - 2, 1);
      setRosterMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    }
  };

  const handleRosterNext = () => {
    setRosterPage(1);
    if (rosterGranularity === 'day') {
      const [y, m, day] = rosterDayDate.split('-').map(Number);
      const d = new Date(y, m - 1, day + 1);
      setRosterDayDate(toDateStr(d));
    } else if (rosterGranularity === 'weekly') {
      const next = new Date(rosterWeekAnchor);
      next.setDate(next.getDate() + 7);
      setRosterWeekAnchor(next);
    } else {
      const [y, m] = rosterMonth.split('-').map(Number);
      const d = new Date(y, m, 1);
      setRosterMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    }
  };

  const handleRosterResetCurrent = () => {
    setRosterPage(1);
    if (rosterGranularity === 'day') {
      setRosterDayDate(toDateStr(new Date()));
    } else if (rosterGranularity === 'weekly') {
      setRosterWeekAnchor(getMondayOfDate(new Date()));
    } else {
      const now = new Date();
      setRosterMonth(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`);
    }
  };

  const rosterTotalPages = Math.max(1, Math.ceil(filteredRosterEmployees.length / rosterItemsPerPage));
  const safeRosterPage = Math.min(rosterPage, rosterTotalPages);
  const rosterStartIdx = (safeRosterPage - 1) * rosterItemsPerPage;
  const paginatedRosterEmployees = filteredRosterEmployees.slice(rosterStartIdx, rosterStartIdx + rosterItemsPerPage);

  const calendarTotalPages = Math.max(1, Math.ceil(filteredRosterEmployees.length / itemsPerPage));
  const safeCalendarPage = Math.min(currentPage, calendarTotalPages);
  const calendarStartIdx = (safeCalendarPage - 1) * itemsPerPage;
  const paginatedCalendarEmployees = filteredRosterEmployees.slice(calendarStartIdx, calendarStartIdx + itemsPerPage);

  const buildStyledRosterStylesXml = () => {
    const colors = [
      { font: 'FF1E293B', fill: 'FFFFFFFF', bold: false, align: 'left' },   // 0: default
      { font: 'FF1E293B', fill: 'FFEEF2FF', bold: true, align: 'center' },  // 1: header
      { font: 'FFE11D48', fill: 'FFFFF1F2', bold: true, align: 'center' },  // 2: sunday header
      { font: 'FF334155', fill: 'FFE2E8F0', bold: true, align: 'center' },  // 3: W/O
      { font: 'FF047857', fill: 'FFD1FAE5', bold: true, align: 'center' },  // 4: emerald shift
      { font: 'FFC2410C', fill: 'FFFFEDD5', bold: true, align: 'center' },  // 5: orange shift
      { font: 'FF4338CA', fill: 'FFE0E7FF', bold: true, align: 'center' },  // 6: indigo shift
      { font: 'FF0E7490', fill: 'FFCFFAFE', bold: true, align: 'center' },  // 7: cyan shift
      { font: 'FF7E22CE', fill: 'FFF3E8FF', bold: true, align: 'center' },  // 8: purple shift
      { font: 'FFB45309', fill: 'FFFEF3C7', bold: true, align: 'center' },  // 9: amber shift
      { font: 'FF4338CA', fill: 'FFEEF2FF', bold: true, align: 'center' },  // 10: work-only
      { font: 'FF94A3B8', fill: 'FFFFFFFF', bold: false, align: 'center' }, // 11: unassigned (-)
      { font: 'FF1E293B', fill: 'FFFFFFFF', bold: true, align: 'left' }     // 12: employee name
    ];
    const fontsXml = colors
      .map(
        (c) =>
          `<font>${c.bold ? '<b/>' : ''}<sz val="11"/><color rgb="${c.font}"/><name val="Calibri"/><family val="2"/></font>`
      )
      .join('');
    const fillsXml = [
      '<fill><patternFill patternType="none"/></fill>',
      '<fill><patternFill patternType="gray125"/></fill>',
      ...colors.map(
        (c) => `<fill><patternFill patternType="solid"><fgColor rgb="${c.fill}"/><bgColor indexed="64"/></patternFill></fill>`
      )
    ].join('');
    const xfsXml = colors
      .map(
        (c, idx) =>
          `<xf numFmtId="0" fontId="${idx}" fillId="${idx + 2}" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="${c.align}" vertical="center"/></xf>`
      )
      .join('');
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
      `<fonts count="${colors.length}">${fontsXml}</fonts>` +
      `<fills count="${colors.length + 2}">${fillsXml}</fills>` +
      `<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFE2E8F0"/></left><right style="thin"><color rgb="FFE2E8F0"/></right><top style="thin"><color rgb="FFE2E8F0"/></top><bottom style="thin"><color rgb="FFE2E8F0"/></bottom><diagonal/></border></borders>` +
      `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
      `<cellXfs count="${colors.length}">${xfsXml}</cellXfs>` +
      `</styleSheet>`;
  };

  const handleDownloadRoster = async (format = 'xlsx') => {
    if (filteredRosterEmployees.length === 0) {
      setError('No employees available to download.');
      return;
    }

    const uniqueMonths = Array.from(new Set(rosterPeriodDays.map((d) => d.monthStr)));
    const fixedHeaders = ['Employee ID', 'Employee Name', 'Department', 'Designation', 'Shift', 'Shift Timing', 'Week-Off Rule'];
    const dayHeaders = rosterPeriodDays.map((d) =>
      rosterGranularity === 'weekly' || rosterGranularity === 'day'
        ? `${d.shortDay} ${d.shortDateLabel}`
        : `${String(d.day).padStart(2, '0')} ${d.shortDay}`
    );
    const allHeaders = [...fixedHeaders, ...dayHeaders];
    const headerStyles = [
      ...fixedHeaders.map(() => 1),
      ...rosterPeriodDays.map((d) => (d.dayOfWeek === 0 ? 2 : 1))
    ];

    const aoa = [allHeaders];
    const styleMatrix = [headerStyles];

    filteredRosterEmployees.forEach((emp) => {
      const empIdStr = String(emp.employeeId || emp._id || '').trim();
      const empName = emp.name || emp.employeeName || 'Unknown';
      const offDatesByMonth = {};
      const workMapByMonth = {};
      uniqueMonths.forEach((mStr) => {
        offDatesByMonth[mStr] = getEmployeeOffDatesSet(emp, mStr);
        workMapByMonth[mStr] = getEmployeeMonthWorkMap(emp, mStr);
      });
      const shiftBundle = getEmployeeShiftBundle(emp, empDetailActiveMonth);
      const woRule = getEmployeeWeekOffRecord(emp);
      const woSummary = woRule
        ? ((woRule.selectionMode || 'weekly') === 'weekly'
            ? (woRule.weekOffDays || []).map((d) => `Every ${d.slice(0, 3)}`).join(', ')
            : (woRule.weekwiseSelection || []).map((i) => `W${i.week}-${i.day.slice(0, 3)}`).join(', '))
        : `Default (${emp.weekOffDay || 'Sunday'})`;

      const rowVals = [
        empIdStr,
        empName,
        emp.department || '-',
        emp.designation || emp.role || '-',
        shiftBundle.baseShiftType ? `Shift ${shiftBundle.baseShiftType}` : 'Unassigned',
        shiftBundle.baseShiftType ? shiftBundle.baseTimeRange : '-',
        woSummary || '-'
      ];
      const rowStyles = [0, 12, 0, 0, shiftBundle.baseShiftType ? 4 + ((shiftBundle.baseShiftType.charCodeAt(0) || 65) % 6) : 11, 0, 0];

      rosterPeriodDays.forEach((d) => {
        const cell = resolveEmployeeDayCell(emp, d, offDatesByMonth, workMapByMonth, shiftBundle);
        if (cell.isOff) {
          rowVals.push('W/O');
          rowStyles.push(3);
        } else if (cell.shiftType && cell.wt?.workCode) {
          rowVals.push(`${cell.shiftType}/${cell.wt.workCode}`);
          rowStyles.push(4 + ((cell.shiftType.charCodeAt(0) || 65) % 6));
        } else if (cell.shiftType) {
          rowVals.push(cell.shiftType);
          rowStyles.push(4 + ((cell.shiftType.charCodeAt(0) || 65) % 6));
        } else if (cell.wt?.workCode) {
          rowVals.push(cell.wt.workCode);
          rowStyles.push(10);
        } else {
          rowVals.push('-');
          rowStyles.push(11);
        }
      });

      aoa.push(rowVals);
      styleMatrix.push(rowStyles);
    });

    const periodTag =
      rosterGranularity === 'day'
        ? rosterDayDate
        : rosterGranularity === 'weekly' && rosterPeriodDays.length > 0
        ? `${rosterPeriodDays[0].dateStr}_to_${rosterPeriodDays[rosterPeriodDays.length - 1].dateStr}`
        : rosterMonth;
    const sheetTitle =
      rosterGranularity === 'day'
        ? 'Daily Roster'
        : rosterGranularity === 'weekly'
        ? 'Weekly Roster'
        : 'Monthly Roster';

    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!cols'] = [
      { wch: 13 },
      { wch: 24 },
      { wch: 18 },
      { wch: 22 },
      { wch: 12 },
      { wch: 22 },
      { wch: 22 },
      ...rosterPeriodDays.map(() => ({ wch: rosterGranularity === 'monthly' ? 9 : 13 }))
    ];

    if (format === 'csv') {
      const csv = XLSX.utils.sheet_to_csv(ws);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${sheetTitle.replace(/\s+/g, '_')}_${periodTag}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      return;
    }

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetTitle);
    const rawBuffer = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });

    try {
      const zip = await JSZip.loadAsync(rawBuffer);
      const styleRefMap = new Map();
      styleMatrix.forEach((rowArr, rIdx) => {
        rowArr.forEach((sIdx, cIdx) => {
          const ref = XLSX.utils.encode_cell({ r: rIdx, c: cIdx });
          styleRefMap.set(ref, sIdx);
        });
      });

      zip.file('xl/styles.xml', buildStyledRosterStylesXml());
      const sheetFile = zip.file('xl/worksheets/sheet1.xml');
      if (sheetFile) {
        const sheetXml = await sheetFile.async('string');
        const patchedXml = sheetXml.replace(/<c r="([A-Z]+\d+)"/g, (match, cellRef) => {
          const sIdx = styleRefMap.get(cellRef);
          return sIdx !== undefined ? `<c r="${cellRef}" s="${sIdx}"` : match;
        });
        zip.file('xl/worksheets/sheet1.xml', patchedXml);
      }

      const styledBlob = await zip.generateAsync({
        type: 'blob',
        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      const url = URL.createObjectURL(styledBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${sheetTitle.replace(/\s+/g, '_')}_${periodTag}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Styled Excel export fallback:', err);
      XLSX.writeFile(wb, `${sheetTitle.replace(/\s+/g, '_')}_${periodTag}.xlsx`);
    }
  };

  const openEmployeeFallbackCalendar = (emp) => {
    const empIdStr = String(emp.employeeId || emp._id || '').trim();
    const empName = emp.name || emp.employeeName || 'Employee';
    const existingRule = getEmployeeWeekOffRecord(emp);
    const fallbackRule = existingRule || {
      _id: `fallback_${empIdStr}`,
      selectAllEmployees: false,
      selectedEmployees: [{ employeeId: empIdStr, employeeName: empName }],
      selectionMode: 'weekly',
      weekOffDays: [emp.weekOffDay || 'Sunday'],
      selectedMonths: [],
      specificDates: []
    };
    const activeM =
      viewMode === 'calendar'
        ? calendarMonth
        : rosterGranularity === 'day'
        ? rosterDayDate.slice(0, 7)
        : rosterGranularity === 'monthly'
        ? rosterMonth
        : (rosterPeriodDays[3]?.monthStr || rosterMonth);
    openCalendarModal(fallbackRule, activeM, emp._id || null);
  };

  const openCalendarModal = (record, monthStr, empObjectId = null) => {
    setActiveCalendarModal({
      isOpen: true,
      record,
      month: monthStr || (record.selectedMonths && record.selectedMonths.length > 0 ? record.selectedMonths[0] : selectedMonth),
      empObjectId
    });
  };

  const closeCalendarModal = () => {
    setActiveCalendarModal({
      isOpen: false,
      record: null,
      month: '',
      empObjectId: null
    });
  };

  const convertTo12Hour = (time24) => {
    if (!time24 || !String(time24).includes(':')) return time24 || '';
    const [hStr, mStr] = String(time24).split(':');
    const h = parseInt(hStr, 10);
    const suffix = h >= 12 ? 'PM' : 'AM';
    const hour12 = ((h + 11) % 12) + 1;
    return `${String(hour12).padStart(2, '0')}:${mStr} ${suffix}`;
  };

  const formatShiftTimeRange = (startTime, endTime) => {
    if (!startTime || !endTime) return '';
    return `${convertTo12Hour(startTime)} - ${convertTo12Hour(endTime)}`;
  };

  const getNextAvailableShiftType = () => {
    const used = new Set(masterShifts.map(s => String(s.shiftType || '').toUpperCase()));
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (let i = 0; i < letters.length; i += 1) {
      if (!used.has(letters[i])) return letters[i];
    }
    return `S${masterShifts.length + 1}`;
  };

  const handleCreateMasterShift = async (targetContext = 'weekoff') => {
    const rawCode = String(newShiftForm.shiftType || '').trim().toUpperCase();
    const rawName = String(newShiftForm.shiftName || '').trim();
    if (!rawCode || !rawName) {
      setShiftCreateMsg({ type: 'error', text: 'Shift Code (e.g. A, M) and Shift Name are required.' });
      return;
    }

    let timeSlots = [];
    if (newShiftForm.isBrakeShift) {
      if (!newShiftForm.morningStart || !newShiftForm.morningEnd || !newShiftForm.eveningStart || !newShiftForm.eveningEnd) {
        setShiftCreateMsg({ type: 'error', text: 'Both morning and evening times are required for a Brake Shift.' });
        return;
      }
      timeSlots = [
        {
          slotId: `${rawCode}_SLOT_1`,
          startTime: newShiftForm.morningStart,
          endTime: newShiftForm.morningEnd,
          timeRange: formatShiftTimeRange(newShiftForm.morningStart, newShiftForm.morningEnd),
          description: 'Morning Slot'
        },
        {
          slotId: `${rawCode}_SLOT_2`,
          startTime: newShiftForm.eveningStart,
          endTime: newShiftForm.eveningEnd,
          timeRange: formatShiftTimeRange(newShiftForm.eveningStart, newShiftForm.eveningEnd),
          description: 'Evening Slot'
        }
      ];
    } else {
      if (!newShiftForm.startTime || !newShiftForm.endTime) {
        setShiftCreateMsg({ type: 'error', text: 'Start time and end time are required.' });
        return;
      }
      timeSlots = [
        {
          slotId: `${rawCode}_SLOT_1`,
          startTime: newShiftForm.startTime,
          endTime: newShiftForm.endTime,
          timeRange: formatShiftTimeRange(newShiftForm.startTime, newShiftForm.endTime),
          description: `${rawName} Slot`
        }
      ];
    }

    try {
      setCreatingShift(true);
      setShiftCreateMsg({ type: '', text: '' });
      const res = await axios.post(`${API_BASE_URL}/shifts/create`, {
        shiftType: rawCode,
        shiftName: rawName,
        shiftCategory: newShiftForm.shiftCategory || 'Regular',
        department: '',
        designation: '',
        timeSlots,
        isBrakeShift: Boolean(newShiftForm.isBrakeShift)
      });

      if (res.data?.success && res.data.data) {
        const created = res.data.data;
        const createdType = String(created.shiftType || rawCode).toUpperCase();
        await fetchMasterShifts();
        setNewShiftForm({
          shiftType: '',
          shiftName: '',
          shiftCategory: 'Regular',
          isBrakeShift: false,
          startTime: '09:00',
          endTime: '18:00',
          morningStart: '07:00',
          morningEnd: '13:00',
          eveningStart: '17:00',
          eveningEnd: '21:30'
        });

        if (targetContext === 'weekoff') {
          setShowCreateShiftInWeekOff(false);
          setBulkShiftType(createdType);
          setWeekOffForm(prev => ({
            ...prev,
            shiftAssignMode: prev.shiftAssignMode === 'none' ? 'monthly' : prev.shiftAssignMode,
            monthlyShiftType: prev.shiftAssignMode === 'weekly' ? prev.monthlyShiftType : createdType
          }));
        } else {
          setShowCreateShiftInView(false);
          setShiftModal(prev => ({
            ...prev,
            shiftType: createdType,
            selectedSlotId: created.timeSlots?.[0]?.slotId || '',
            error: ''
          }));
        }

        setShiftCreateMsg({
          type: 'success',
          text: `Shift "${createdType} — ${created.shiftName}" created!`
        });
      } else {
        setShiftCreateMsg({ type: 'error', text: res.data?.message || 'Failed to create shift.' });
      }
    } catch (err) {
      setShiftCreateMsg({ type: 'error', text: err.response?.data?.message || 'Failed to create shift.' });
    } finally {
      setCreatingShift(false);
    }
  };

  const openEmployeeShiftModal = (empEntry) => {
    const contextMonth = getActiveContextMonth();
    const details = getEmployeeShiftDetails(empEntry, contextMonth);
    const matchedMaster = details.shiftType ? masterShiftMap.get(details.shiftType) : null;
    const defaultSlotId = details.selectedSlotId || matchedMaster?.timeSlots?.[0]?.slotId || '';
    const initialWeekShifts = { 1: '', 2: '', 3: '', 4: '', 5: '' };
    if (Array.isArray(details.weekwiseShifts) && details.weekwiseShifts.length > 0) {
      details.weekwiseShifts.forEach((ws) => {
        if (ws.week >= 1 && ws.week <= 5 && ws.shiftType) {
          initialWeekShifts[ws.week] = String(ws.shiftType).toUpperCase();
        }
      });
    } else if (details.shiftType) {
      WEEK_NUMBERS.forEach((w) => {
        initialWeekShifts[w] = details.shiftType;
      });
    }

    const fromStr = details.fromDate ? String(details.fromDate).slice(0, 10) : '';
    const toStr = details.toDate ? String(details.toDate).slice(0, 10) : '';

    setShowCreateShiftInView(false);
    setShiftCreateMsg({ type: '', text: '' });
    setShiftModal({
      isOpen: true,
      employee: empEntry,
      assignmentMode: details.assignmentMode || 'standard',
      shiftType: details.shiftType || '',
      selectedSlotId: defaultSlotId,
      effectiveFrom: '',
      fromDate: fromStr && fromStr.slice(0, 7) === contextMonth ? fromStr : '',
      toDate: toStr && toStr.slice(0, 7) === contextMonth ? toStr : '',
      selectedMonths: [contextMonth],
      weekShifts: initialWeekShifts,
      submitting: false,
      error: '',
      success: ''
    });
  };

  const closeEmployeeShiftModal = () => {
    setShowCreateShiftInView(false);
    setShiftCreateMsg({ type: '', text: '' });
    setShiftModal({
      isOpen: false,
      employee: null,
      assignmentMode: 'standard',
      shiftType: '',
      selectedSlotId: '',
      effectiveFrom: '',
      fromDate: '',
      toDate: '',
      selectedMonths: [],
      weekShifts: { 1: '', 2: '', 3: '', 4: '', 5: '' },
      submitting: false,
      error: '',
      success: ''
    });
  };

  const handleUpdateEmployeeShift = async (e) => {
    e.preventDefault();
    if (!shiftModal.employee) return;

    const contextMonth = getActiveContextMonth();
    const currentDetails = getEmployeeShiftDetails(shiftModal.employee, contextMonth);
    const mode = shiftModal.assignmentMode || 'standard';

    let weekwiseShiftsPayload = [];
    let resolvedPrimaryType = shiftModal.shiftType;

    if (mode === 'weekly') {
      weekwiseShiftsPayload = WEEK_NUMBERS
        .filter((w) => shiftModal.weekShifts[w])
        .map((w) => ({
          week: w,
          shiftType: String(shiftModal.weekShifts[w]).toUpperCase()
        }));
      if (weekwiseShiftsPayload.length === 0) {
        setShiftModal(prev => ({ ...prev, error: 'Please assign at least one week (W1–W5) shift.' }));
        return;
      }
      resolvedPrimaryType = weekwiseShiftsPayload[0].shiftType;
    } else if (mode === 'monthly') {
      if (!resolvedPrimaryType) {
        setShiftModal(prev => ({ ...prev, error: 'Please select a shift type.' }));
        return;
      }
      if (!Array.isArray(shiftModal.selectedMonths) || shiftModal.selectedMonths.length === 0) {
        setShiftModal(prev => ({ ...prev, error: 'Please select at least one target month.' }));
        return;
      }
    } else if (!resolvedPrimaryType) {
      setShiftModal(prev => ({ ...prev, error: 'Please select a shift type to update.' }));
      return;
    }

    if (mode === 'standard' && ((shiftModal.fromDate && !shiftModal.toDate) || (!shiftModal.fromDate && shiftModal.toDate))) {
      setShiftModal(prev => ({ ...prev, error: 'Please provide both From Date and To Date for a date-range shift.' }));
      return;
    }
    if (mode === 'standard' && shiftModal.fromDate && shiftModal.toDate && shiftModal.fromDate > shiftModal.toDate) {
      setShiftModal(prev => ({ ...prev, error: 'From Date cannot be after To Date.' }));
      return;
    }

    const chosenMaster = masterShiftMap.get(String(resolvedPrimaryType).toUpperCase());
    const chosenSlots = chosenMaster?.timeSlots || [];

    let selectedSlot = chosenSlots.find(s => s.slotId === shiftModal.selectedSlotId) || chosenSlots[0] || null;
    let selectedTimeRange = '';
    if (chosenMaster?.isBrakeShift && chosenSlots.length > 1) {
      selectedTimeRange = `${chosenSlots[0].timeRange} - ${chosenSlots[1].timeRange}`;
    } else if (selectedSlot?.timeRange) {
      selectedTimeRange = selectedSlot.timeRange;
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    const hasExplicitRange = Boolean(mode === 'standard' && shiftModal.fromDate && shiftModal.toDate);
    const isFutureEffective = Boolean(
      mode === 'standard' &&
      !hasExplicitRange &&
      shiftModal.effectiveFrom &&
      shiftModal.effectiveFrom > todayStr &&
      currentDetails.assignmentId
    );

    const monthsForRequest = mode === 'standard'
      ? []
      : (Array.isArray(shiftModal.selectedMonths) && shiftModal.selectedMonths.length > 0
          ? shiftModal.selectedMonths
          : [contextMonth]);

    try {
      setShiftModal(prev => ({ ...prev, submitting: true, error: '', success: '' }));
      let res;
      if (isFutureEffective) {
        res = await axios.put(`${API_BASE_URL}/shifts/assignments/${currentDetails.assignmentId}`, {
          employeeName: currentDetails.employeeName,
          shiftType: resolvedPrimaryType,
          effectiveFrom: shiftModal.effectiveFrom
        });
      } else {
        res = await axios.post(`${API_BASE_URL}/shifts/assign`, {
          employeeId: currentDetails.employeeId,
          employeeName: currentDetails.employeeName,
          shiftType: resolvedPrimaryType,
          selectedSlotId: selectedSlot?.slotId || null,
          selectedTimeRange: selectedTimeRange || undefined,
          selectedDescription: selectedSlot?.description || undefined,
          assignmentMode: mode,
          fromDate: hasExplicitRange ? shiftModal.fromDate : null,
          toDate: hasExplicitRange ? shiftModal.toDate : null,
          selectedMonths: monthsForRequest,
          targetMonth: contextMonth,
          weekwiseShifts: mode === 'weekly' ? weekwiseShiftsPayload : []
        });
      }

      if (res.data?.success) {
        await fetchWorkspaceData(true);
        const modeNote = mode === 'weekly'
          ? 'Week-wise shift updated'
          : mode === 'monthly'
            ? `Monthly shift updated to Shift ${resolvedPrimaryType}`
            : `Shift updated to Shift ${resolvedPrimaryType}`;
        setShiftModal(prev => ({
          ...prev,
          shiftType: resolvedPrimaryType,
          submitting: false,
          effectiveFrom: '',
          success: res.data.message || `${modeNote} successfully!`
        }));
        setSuccess(`${modeNote} for ${currentDetails.employeeName}.`);
      } else {
        setShiftModal(prev => ({
          ...prev,
          submitting: false,
          error: res.data?.message || 'Failed to update shift.'
        }));
      }
    } catch (err) {
      setShiftModal(prev => ({
        ...prev,
        submitting: false,
        error: err.response?.data?.message || 'Failed to update shift.'
      }));
    }
  };

  const handleCreateWorkType = async () => {
    const workName = newWorkType.workName.trim();
    const workCode = newWorkType.workCode.trim().toUpperCase();
    const description = newWorkType.description.trim();

    if (!workName || !workCode) {
      setWorkTypeModalMsg({ type: 'error', text: 'Work Name and Work Code are required.' });
      return;
    }

    try {
      setCreatingWorkType(true);
      setWorkTypeModalMsg({ type: '', text: '' });
      const res = await axios.post(`${API_BASE_URL}/work-types`, {
        workName,
        workCode,
        description
      });
      if (res.data?.success && res.data.data) {
        const created = res.data.data;
        setWorkTypes(prev => [...prev, created].sort((a, b) => a.workName.localeCompare(b.workName)));
        setNewWorkType({ workName: '', workCode: '', description: '' });
        setShowCreateWorkType(false);
        setBulkWorkTypeId(created._id);
        setWorkTypeModalMsg({ type: 'success', text: `Work Type "${created.workCode} — ${created.workName}" created!` });
      } else {
        setWorkTypeModalMsg({ type: 'error', text: res.data?.message || 'Failed to create work type.' });
      }
    } catch (err) {
      setWorkTypeModalMsg({ type: 'error', text: err.response?.data?.message || 'Failed to create work type.' });
    } finally {
      setCreatingWorkType(false);
    }
  };

  const openWeekOffModal = () => {
    setError('');
    setEditingRecordId(null);
    setWeekOffForm({
      selectedEmployees: [],
      weekOffDays: ['Sunday'],
      specificDates: [],
      selectAllEmployees: false,
      selectedMonths: [],
      selectionMode: 'weekly',
      weekwiseSelection: [],
      monthlyPattern: [],
      weekWorkTypes: { 1: '', 2: '', 3: '', 4: '', 5: '' },
      workRemarks: '',
      shiftAssignMode: 'none',
      monthlyShiftType: '',
      weekShifts: { 1: '', 2: '', 3: '', 4: '', 5: '' }
    });
    setWeekOffDateInput('');
    setWeekOffEmpSearch('');
    setModalDepartmentFilter('');
    setShowCreateWorkType(false);
    setNewWorkType({ workName: '', workCode: '', description: '' });
    setWorkTypeModalMsg({ type: '', text: '' });
    setBulkWorkTypeId('');
    setShowCreateShiftInWeekOff(false);
    setShiftCreateMsg({ type: '', text: '' });
    setBulkShiftType('');
    setModalActiveTab(1);
    setShowWeekOffModal(true);
    if (workTypes.length === 0) {
      fetchWorkTypes();
    }
  };

  const handleEditWeekOff = (record) => {
    if (!record) return;
    setError('');
    setEditingRecordId(record._id);

    const existingWeekWorkTypes = { 1: '', 2: '', 3: '', 4: '', 5: '' };
    let existingRemarks = '';
    const refMonth = (Array.isArray(record.selectedMonths) && record.selectedMonths.length > 0)
      ? record.selectedMonths[0]
      : `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
    const refEmpEntry = !record.selectAllEmployees && record.selectedEmployees?.length > 0
      ? record.selectedEmployees[0]
      : allEmployees.find(e => !isEmployeeHidden(e));
    const refEmpId = refEmpEntry?.employeeId
      ? (employeeMap.get(String(refEmpEntry.employeeId))?._id || refEmpEntry._id)
      : refEmpEntry?._id;

    if (refEmpId) {
      workAssignments.forEach((entry) => {
        const a = entry.assignment;
        if (!a || a.status === 'Inactive') return;
        const aEmpId = String(a.employeeId?._id || a.employeeId || '');
        if (aEmpId !== String(refEmpId)) return;
        const startM = a.startDate ? String(a.startDate).slice(0, 7) : '';
        const endM = a.endDate ? String(a.endDate).slice(0, 7) : '';
        if (!startM || !endM || startM > refMonth || endM < refMonth) return;
        const weeks = Array.isArray(a.weeksOfMonth) && a.weeksOfMonth.length > 0 ? a.weeksOfMonth : WEEK_NUMBERS;
        weeks.forEach((w) => {
          existingWeekWorkTypes[w] = String(entry.workType._id);
        });
        if (a.remarks && !existingRemarks) existingRemarks = a.remarks;
      });
    }

    const refShiftDetails = refEmpEntry?.employeeId
      ? getEmployeeShiftDetails(refEmpEntry, refMonth)
      : null;
    const existingWeekShifts = { 1: '', 2: '', 3: '', 4: '', 5: '' };
    let existingShiftAssignMode = 'none';
    const existingMonthlyShiftType = refShiftDetails?.shiftType ? String(refShiftDetails.shiftType).toUpperCase() : '';
    if (
      refShiftDetails?.assignmentMode === 'weekly' &&
      Array.isArray(refShiftDetails.weekwiseShifts) &&
      refShiftDetails.weekwiseShifts.length > 0
    ) {
      existingShiftAssignMode = 'weekly';
      refShiftDetails.weekwiseShifts.forEach((ws) => {
        if (ws.week >= 1 && ws.week <= 5 && ws.shiftType) {
          existingWeekShifts[ws.week] = String(ws.shiftType).toUpperCase();
        }
      });
    } else if (existingMonthlyShiftType) {
      WEEK_NUMBERS.forEach((w) => {
        existingWeekShifts[w] = existingMonthlyShiftType;
      });
    }

    setWeekOffForm({
      selectedEmployees: Array.isArray(record.selectedEmployees) ? record.selectedEmployees : [],
      weekOffDays: Array.isArray(record.weekOffDays) && record.weekOffDays.length > 0
        ? record.weekOffDays
        : ['Sunday'],
      specificDates: Array.isArray(record.specificDates) ? record.specificDates : [],
      selectAllEmployees: !!record.selectAllEmployees,
      selectedMonths: Array.isArray(record.selectedMonths) ? record.selectedMonths : [],
      selectionMode: record.selectionMode || 'weekly',
      weekwiseSelection: Array.isArray(record.weekwiseSelection) ? record.weekwiseSelection : [],
      monthlyPattern: Array.isArray(record.monthlyPattern) ? record.monthlyPattern : [],
      weekWorkTypes: existingWeekWorkTypes,
      workRemarks: existingRemarks,
      shiftAssignMode: existingShiftAssignMode,
      monthlyShiftType: existingMonthlyShiftType,
      weekShifts: existingWeekShifts
    });
    setWeekOffDateInput('');
    setWeekOffEmpSearch('');
    setModalDepartmentFilter('');
    setShowCreateWorkType(false);
    setNewWorkType({ workName: '', workCode: '', description: '' });
    setWorkTypeModalMsg({ type: '', text: '' });
    setBulkWorkTypeId('');
    setShowCreateShiftInWeekOff(false);
    setShiftCreateMsg({ type: '', text: '' });
    setBulkShiftType(existingMonthlyShiftType);
    setModalActiveTab(1);
    setShowWeekOffModal(true);
    if (workTypes.length === 0) {
      fetchWorkTypes();
    }
  };

  const toggleWeekOffDay = (day) => {
    setWeekOffForm(prev => ({
      ...prev,
      weekOffDays: prev.weekOffDays.includes(day)
        ? prev.weekOffDays.filter(d => d !== day)
        : [...prev.weekOffDays, day]
    }));
  };

  const toggleWeekwiseSelection = (week, day) => {
    setWeekOffForm(prev => {
      const exists = prev.weekwiseSelection.some(item => item.week === week && item.day === day);
      if (exists) {
        return {
          ...prev,
          weekwiseSelection: prev.weekwiseSelection.filter(item => !(item.week === week && item.day === day))
        };
      } else {
        return {
          ...prev,
          weekwiseSelection: [...prev.weekwiseSelection, { week, day }]
        };
      }
    });
  };

  const toggleAllWeeksForDay = (day) => {
    setWeekOffForm(prev => {
      const weeks = getWeeksForDay(day);
      const allSelected = weeks.every(w =>
        prev.weekwiseSelection.some(item => item.week === w && item.day === day)
      );
      if (allSelected) {
        return {
          ...prev,
          weekwiseSelection: prev.weekwiseSelection.filter(item => item.day !== day)
        };
      } else {
        const withoutDay = prev.weekwiseSelection.filter(item => item.day !== day);
        const allForDay = weeks.map(w => ({ week: w, day }));
        return {
          ...prev,
          weekwiseSelection: [...withoutDay, ...allForDay]
        };
      }
    });
  };

  const applyWeekwisePreset = (preset) => {
    if (preset === 'all-sundays') {
      setWeekOffForm(prev => ({
        ...prev,
        weekwiseSelection: [1, 2, 3, 4, 5].map(w => ({ week: w, day: 'Sunday' }))
      }));
    } else if (preset === '2nd-4th-saturday') {
      setWeekOffForm(prev => ({
        ...prev,
        weekwiseSelection: [
          { week: 2, day: 'Saturday' },
          { week: 4, day: 'Saturday' }
        ]
      }));
    } else if (preset === 'sundays-and-2nd-4th-saturday') {
      setWeekOffForm(prev => ({
        ...prev,
        weekwiseSelection: [
          ...[1, 2, 3, 4, 5].map(w => ({ week: w, day: 'Sunday' })),
          { week: 2, day: 'Saturday' },
          { week: 4, day: 'Saturday' }
        ]
      }));
    } else if (preset === 'all-sat-sun') {
      setWeekOffForm(prev => ({
        ...prev,
        weekwiseSelection: [
          ...[1, 2, 3, 4, 5].map(w => ({ week: w, day: 'Sunday' })),
          ...[1, 2, 3, 4].map(w => ({ week: w, day: 'Saturday' }))
        ]
      }));
    } else if (preset === 'clear') {
      setWeekOffForm(prev => ({
        ...prev,
        weekwiseSelection: []
      }));
    }
  };

  const handleModeSwitch = (mode) => {
    setWeekOffForm(prev => {
      let newWeekOffDays = prev.weekOffDays;
      let newWeekwiseSelection = prev.weekwiseSelection;

      if (mode === 'weekwise') {
        if (newWeekwiseSelection.length === 0) {
          const daysToUse = prev.weekOffDays.length > 0 ? prev.weekOffDays : ['Sunday'];
          newWeekwiseSelection = daysToUse.flatMap(d => {
            const weeks = getWeeksForDay(d);
            return weeks.map(w => ({ week: w, day: d }));
          });
        }
      } else if (mode === 'weekly') {
        if (newWeekOffDays.length === 0) {
          const extractedDays = Array.from(new Set(prev.weekwiseSelection.map(item => item.day)));
          newWeekOffDays = extractedDays.length > 0 ? extractedDays : ['Sunday'];
        }
      }

      return {
        ...prev,
        selectionMode: mode,
        weekOffDays: newWeekOffDays,
        weekwiseSelection: newWeekwiseSelection
      };
    });
  };

  const addWeekOffDate = () => {
    if (!weekOffDateInput) return;
    if (weekOffForm.specificDates.includes(weekOffDateInput)) return;
    setWeekOffForm(prev => ({
      ...prev,
      specificDates: [...prev.specificDates, weekOffDateInput].sort()
    }));
    setWeekOffDateInput('');
  };

  const removeWeekOffDate = (date) => {
    setWeekOffForm(prev => ({
      ...prev,
      specificDates: prev.specificDates.filter(d => d !== date)
    }));
  };

  const syncWorkTypesForPolicy = async (targetMonthsList) => {
    const weekWorkTypes = weekOffForm.weekWorkTypes || {};
    const groupedByWt = new Map();
    const assignedWeeks = [];

    WEEK_NUMBERS.forEach((w) => {
      const wtId = weekWorkTypes[w];
      if (wtId) {
        assignedWeeks.push(w);
        if (!groupedByWt.has(wtId)) groupedByWt.set(wtId, []);
        groupedByWt.get(wtId).push(w);
      }
    });

    if (groupedByWt.size === 0 && !editingRecordId) return;

    const targetEmps = weekOffForm.selectAllEmployees
      ? allEmployees.filter(emp => !isEmployeeHidden(emp) && emp._id)
      : weekOffForm.selectedEmployees
          .map(sel => employeeMap.get(String(sel.employeeId)))
          .filter(emp => emp && emp._id);

    if (targetEmps.length === 0) return;

    const ops = [];

    targetEmps.forEach((empDoc) => {
      const empIdStr = String(empDoc.employeeId || empDoc._id).trim().toUpperCase();
      const shiftAsgn = shiftAssignmentMap.get(empIdStr);
      const shiftId = shiftAsgn?._id || null;

      targetMonthsList.forEach((monthStr) => {
        const [y, m] = monthStr.split('-').map(Number);
        const lastDay = new Date(y, m, 0).getDate();
        const monthStart = `${y}-${String(m).padStart(2, '0')}-01`;
        const monthEnd = `${y}-${String(m).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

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
                shiftId,
                assignmentType: 'monthly',
                startDate: monthStart,
                endDate: monthEnd,
                daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
                weeksOfMonth: desiredWeeks,
                remarks: weekOffForm.workRemarks || ''
              })
            );
          } else if (groupedByWt.size > 0 || editingRecordId) {
            const oldWeeks = Array.isArray(entry.assignment.weeksOfMonth) && entry.assignment.weeksOfMonth.length > 0
              ? entry.assignment.weeksOfMonth
              : WEEK_NUMBERS;
            const remainingWeeks = groupedByWt.size === 0 && editingRecordId
              ? []
              : oldWeeks.filter(w => !assignedWeeks.includes(w));

            if (remainingWeeks.length === 0) {
              ops.push(
                axios.delete(`${API_BASE_URL}/work-types/${existingWtId}/assignments/${aId}`)
              );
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
              shiftId,
              assignmentType: 'monthly',
              startDate: monthStart,
              endDate: monthEnd,
              daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
              weeksOfMonth: weeksArr,
              remarks: weekOffForm.workRemarks || ''
            })
          );
        });
      });
    });

    if (ops.length > 0) {
      await Promise.allSettled(ops);
      await fetchWorkAssignments();
    }
  };

  const syncShiftsForPolicy = async (savedMonths) => {
    const mode = weekOffForm.shiftAssignMode || 'none';
    if (mode === 'none') return;

    const targetEmps = weekOffForm.selectAllEmployees
      ? allEmployees.filter(e => !isEmployeeHidden(e))
      : weekOffForm.selectedEmployees;

    if (!targetEmps || targetEmps.length === 0) return;

    let primaryShiftType = '';
    let weekwiseShiftsPayload = [];

    if (mode === 'monthly') {
      primaryShiftType = String(weekOffForm.monthlyShiftType || '').trim().toUpperCase();
      if (!primaryShiftType) return;
    } else if (mode === 'weekly') {
      weekwiseShiftsPayload = WEEK_NUMBERS
        .filter((w) => weekOffForm.weekShifts[w])
        .map((w) => ({
          week: w,
          shiftType: String(weekOffForm.weekShifts[w]).toUpperCase()
        }));
      if (weekwiseShiftsPayload.length === 0) return;
      primaryShiftType = weekwiseShiftsPayload[0].shiftType;
    } else {
      return;
    }

    const chosenMaster = masterShiftMap.get(primaryShiftType);
    const chosenSlots = chosenMaster?.timeSlots || [];
    const primarySlot = chosenSlots[0] || null;
    const selectedTimeRange = chosenMaster?.isBrakeShift && chosenSlots.length > 1
      ? `${chosenSlots[0].timeRange} - ${chosenSlots[1].timeRange}`
      : (primarySlot?.timeRange || undefined);

    const ops = [];
    targetEmps.forEach((empEntry) => {
      const empIdStr = String(empEntry?.employeeId || '').trim();
      if (!empIdStr) return;
      const empName = empEntry?.name || empEntry?.employeeName || getEmployeeDetails(empIdStr).name;
      ops.push(
        axios.post(`${API_BASE_URL}/shifts/assign`, {
          employeeId: empIdStr,
          employeeName: empName,
          shiftType: primaryShiftType,
          selectedSlotId: primarySlot?.slotId || null,
          selectedTimeRange,
          selectedDescription: primarySlot?.description || undefined,
          assignmentMode: mode,
          selectedMonths: Array.isArray(savedMonths) ? savedMonths : [],
          weekwiseShifts: mode === 'weekly' ? weekwiseShiftsPayload : []
        })
      );
    });

    if (ops.length > 0) {
      await Promise.allSettled(ops);
      await fetchShiftAssignments();
    }
  };

  const handleSaveWeekOff = async (e) => {
    e.preventDefault();
    setError('');

    if (!weekOffForm.selectAllEmployees && weekOffForm.selectedEmployees.length === 0) {
      setError('Please select at least one employee or check "Apply to All Employees".');
      setModalActiveTab(1);
      return;
    }

    let hasPattern = false;
    if (weekOffForm.selectionMode === 'weekly' && weekOffForm.weekOffDays.length > 0) {
      hasPattern = true;
    } else if (weekOffForm.selectionMode === 'weekwise' && weekOffForm.weekwiseSelection.length > 0) {
      hasPattern = true;
    }

    if (!hasPattern && weekOffForm.specificDates.length === 0) {
      if (weekOffForm.selectionMode === 'weekwise') {
        setError('Please select at least one week-off day in the week-wise table or click a quick preset.');
      } else {
        setError('Please select at least one day (e.g. Sunday) or add a specific date.');
      }
      setModalActiveTab(3);
      return;
    }

    // ✅ Past-month guard (allow previous month till 15th of current month)
    const _now = new Date();
    const _currentMonth = `${_now.getFullYear()}-${String(_now.getMonth() + 1).padStart(2, '0')}`;
    const hasInvalidPastMonth = weekOffForm.selectedMonths.some(m => {
      if (m >= _currentMonth) return false;
      if (isPastEditableMonth(m)) return false;
      return true;
    });
    if (hasInvalidPastMonth) {
      setError('Cannot assign week-offs to past months. Only previous month is allowed till the 15th.');
      setModalActiveTab(3);
      return;
    }

    // ✅ Sunday fallback
    let finalWeekOffDays = weekOffForm.weekOffDays;
    let finalWeekwise = weekOffForm.weekwiseSelection;
    if (weekOffForm.selectionMode === 'weekly' && finalWeekOffDays.length === 0) {
      finalWeekOffDays = ['Sunday'];
    }
    if (weekOffForm.selectionMode === 'weekwise' && finalWeekwise.length === 0) {
      finalWeekwise = [1, 2, 3, 4, 5].map(w => ({ week: w, day: 'Sunday' }));
    }

    try {
      setWeekOffSubmitting(true);
      const payload = {
        selectedEmployees: weekOffForm.selectAllEmployees ? [] : weekOffForm.selectedEmployees,
        weekOffDays: finalWeekOffDays,
        specificDates: weekOffForm.specificDates,
        selectAllEmployees: weekOffForm.selectAllEmployees,
        selectedMonths: weekOffForm.selectedMonths,
        selectionMode: weekOffForm.selectionMode,
        weekwiseSelection: finalWeekwise,
        monthlyPattern: []
      };

      let res;
      if (editingRecordId) {
        res = await axios.put(`${API_BASE_URL}/shifts/week-off/${editingRecordId}`, payload);
      } else {
        res = await axios.post(`${API_BASE_URL}/shifts/week-off`, payload);
      }

      if (res.data.success) {
        const savedMonths = Array.isArray(res.data.data?.selectedMonths) && res.data.data.selectedMonths.length > 0
          ? res.data.data.selectedMonths
          : (weekOffForm.selectedMonths.length > 0 ? weekOffForm.selectedMonths : [_currentMonth]);

        await syncWorkTypesForPolicy(savedMonths);
        await syncShiftsForPolicy(savedMonths);

        const countDesc = weekOffForm.selectAllEmployees
          ? 'all company employees'
          : `${weekOffForm.selectedEmployees.length} employee(s)`;
        setSuccess(editingRecordId
          ? `Week-off policy updated successfully for ${countDesc}.`
          : `Week-off policy configured successfully for ${countDesc}.`
        );
        setShowWeekOffModal(false);
        setEditingRecordId(null);
        await loadData(true); 
      } else {
        setError(res.data.message || (editingRecordId ? 'Failed to update week off policy.' : 'Failed to save week off policy.'));
      }
    } catch (err) {
      setError(err.response?.data?.message || (editingRecordId ? 'Failed to update week off policy.' : 'Failed to save week off policy.'));
    } finally {
      setWeekOffSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="emp-dash">
        <div className="emp-dash__loading">
          <div className="emp-dash__spinner" />
          <p className="emp-dash__loading-text">Loading week off management...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="emp-dash">
      <main className="p-2 sm:p-4 lg:p-6">

        {success && (
          <div className="mb-4 flex items-center justify-between p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl shadow-xs transition-all">
            <div className="flex items-center gap-2.5 text-xs font-semibold">
              <FiCheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>{success}</span>
            </div>
            <button
              onClick={() => setSuccess('')}
              className="text-emerald-500 hover:text-emerald-700 p-1 rounded-md"
            >
              <FaTimes className="w-3 h-3" />
            </button>
          </div>
        )}

        {error && (
          <div className="mb-4 flex items-center justify-between p-3.5 bg-red-50 border border-red-200 text-red-800 rounded-xl shadow-xs transition-all">
            <div className="flex items-center gap-2.5 text-xs font-semibold">
              <FiAlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={() => setError('')}
              className="text-red-500 hover:text-red-700 p-1 rounded-md"
            >
              <FaTimes className="w-3 h-3" />
            </button>
          </div>
        )}

        <div className="hidden lg:flex items-center justify-between gap-3 flex-wrap mb-4">
          <div className="flex items-baseline gap-3 flex-wrap">
            <h1 className="emp-dash__greeting text-lg sm:text-xl font-bold whitespace-nowrap">
              Week Off <span>Management</span>
            </h1>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative min-w-[140px]">
              <FaSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-[10px]" />
              <input
                type="text"
                placeholder="Search rule or emp..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-[150px] pl-7 pr-2 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white shadow-2xs"
              />
            </div>

            <div className="relative" ref={departmentFilterRef}>
              <button
                type="button"
                onClick={() => setShowDepartmentFilter(!showDepartmentFilter)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-all bg-white whitespace-nowrap shadow-2xs ${
                  filterDepartment
                    ? "border-indigo-500 text-indigo-700 ring-2 ring-indigo-500/10 bg-indigo-50 font-semibold"
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
              >
                <FaBuilding className="text-gray-400 text-[10px]" />
                <span className="truncate max-w-[90px]">{filterDepartment || "Department"}</span>
                <span className="text-gray-400 text-[10px]">▾</span>
              </button>
              {showDepartmentFilter && (
                <div
                  className="fixed bg-white border border-gray-200 rounded-lg shadow-2xl min-w-[190px] max-h-60 overflow-y-auto"
                  style={{
                    zIndex: 99999,
                    top: departmentFilterRef.current ? departmentFilterRef.current.getBoundingClientRect().bottom + 4 : 'auto',
                    left: departmentFilterRef.current ? departmentFilterRef.current.getBoundingClientRect().left : 'auto',
                  }}
                >
                  <div
                    onClick={() => {
                      setFilterDepartment("");
                      setShowDepartmentFilter(false);
                      setCurrentPage(1);
                    }}
                    className="px-3 py-2 text-xs font-medium text-gray-500 border-b border-gray-100 cursor-pointer hover:bg-indigo-50"
                  >
                    All Departments
                  </div>
                  {uniqueDepartments.map((dept) => (
                    <div
                      key={dept}
                      onClick={() => {
                        setFilterDepartment(dept);
                        setShowDepartmentFilter(false);
                        setCurrentPage(1);
                      }}
                      className={`px-3 py-2 text-xs cursor-pointer hover:bg-indigo-50 ${
                        filterDepartment === dept ? "bg-indigo-50 text-indigo-700 font-semibold" : "text-gray-700"
                      }`}
                    >
                      {dept}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="relative">
              <select
                value={filterMode}
                onChange={(e) => {
                  setFilterMode(e.target.value);
                  setCurrentPage(1);
                }}
                className={`h-8 px-2.5 py-1 text-xs font-medium border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white shadow-2xs ${
                  filterMode !== 'all' ? 'border-indigo-500 text-indigo-700 bg-indigo-50 font-semibold' : 'border-gray-300 text-gray-700'
                }`}
              >
                <option value="all">All Patterns</option>
                <option value="weekly">Weekly Pattern</option>
                <option value="weekwise">Week-wise Pattern</option>
              </select>
            </div>

            <div className="relative">
              <select
                value={selectedMonth}
                onChange={(e) => {
                  setSelectedMonth(e.target.value);
                  setCurrentPage(1);
                }}
                className={`h-8 pl-7 pr-2.5 py-1 text-xs font-medium border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white shadow-2xs appearance-none ${
                  selectedMonth !== 'all'
                    ? 'border-indigo-500 text-indigo-700 bg-indigo-50 font-semibold'
                    : 'border-gray-300 text-gray-700'
                }`}
                style={{ minWidth: '130px' }}
              >
                <option value="all">All Months</option>
                {availableMonths.map((m) => (
                  <option key={m} value={m}>
                    {formatMonthLabel(m)}
                  </option>
                ))}
              </select>
              <FaCalendarAlt
                className={`absolute left-2 top-1/2 -translate-y-1/2 text-[10px] pointer-events-none ${
                  selectedMonth !== 'all' ? 'text-indigo-500' : 'text-gray-400'
                }`}
              />
            </div>

            {isAnyFilterActive && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all shadow-2xs whitespace-nowrap"
              >
                <FiTrash2 className="w-3 h-3 text-gray-500" />
                Clear
              </button>
            )}

            <button
              onClick={openWeekOffModal}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm hover:shadow transition-all whitespace-nowrap"
            >
              <FaPlus className="w-3 h-3" />
              Set Week Off
            </button>
          </div>
        </div>

        <div className="lg:hidden flex items-center justify-between gap-2 flex-wrap mb-3">
          <h1 className="text-base font-bold whitespace-nowrap text-gray-900">
            Week Off <span className="text-indigo-600">Management</span>
          </h1>
          <button
            onClick={openWeekOffModal}
            className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white bg-indigo-600 rounded-lg shadow-sm"
          >
            <FaPlus className="w-3 h-3" /> Set Week Off
          </button>
        </div>

        <div className="lg:hidden mb-3">
          <div className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-gray-200 shadow-2xs">
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="flex items-center gap-2 text-xs font-semibold text-gray-700"
            >
              <FiFilter className="text-indigo-600 text-sm" />
              <span>Filter Policies</span>
              {showMobileFilters ? <FaChevronUp className="text-gray-400 text-xs" /> : <FaChevronDown className="text-gray-400 text-xs" />}
            </button>
            <span className="text-xs text-gray-500 font-medium">
              <strong>{filteredRecords.length}</strong> policies
            </span>
          </div>

          {showMobileFilters && (
            <div className="mt-2 p-3 bg-white rounded-xl border border-gray-200 shadow-sm space-y-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-gray-600 mb-1">Search</label>
                <input
                  type="text"
                  placeholder="Search name, ID, or day..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 bg-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-600 mb-1">Department</label>
                  <select
                    value={filterDepartment}
                    onChange={(e) => setFilterDepartment(e.target.value)}
                    className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                  >
                    <option value="">All Departments</option>
                    {uniqueDepartments.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-600 mb-1">Pattern Mode</label>
                  <select
                    value={filterMode}
                    onChange={(e) => setFilterMode(e.target.value)}
                    className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                  >
                    <option value="all">All Modes</option>
                    <option value="weekly">Weekly</option>
                    <option value="weekwise">Week-wise</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-gray-600 mb-1 flex items-center gap-1">
                  <FaCalendarAlt className="text-[10px] text-indigo-400" />
                  Month
                </label>
                <select
                  value={selectedMonth}
                  onChange={(e) => {
                    setSelectedMonth(e.target.value);
                    setCurrentPage(1);
                  }}
                  className={`w-full px-2 py-1.5 text-xs border rounded-lg bg-white ${
                    selectedMonth !== 'all'
                      ? 'border-indigo-500 text-indigo-700 bg-indigo-50 font-semibold'
                      : 'border-gray-300 text-gray-700'
                  }`}
                >
                  <option value="all">All Months</option>
                  {availableMonths.map((m) => (
                    <option key={m} value={m}>{formatMonthLabel(m)}</option>
                  ))}
                </select>
              </div>
              {isAnyFilterActive && (
                <button
                  onClick={clearFilters}
                  className="w-full py-1.5 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-5">
          <div
            className="emp-dash__stat cursor-pointer hover:scale-[1.02] transition-transform duration-200"
            onClick={() => setFilterMode('all')}
            title="Click to view all policies"
          >
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label">Total Policies</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--rate">
                <FiCalendar />
              </div>
            </div>
            <div className="emp-dash__stat-value">{stats.total}</div>
            <div className="emp-dash__stat-meta">configured week-off rules</div>
          </div>

          <div className="emp-dash__stat">
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label">Coverage</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--present">
                <FiUsers />
              </div>
            </div>
            <div className="emp-dash__stat-value text-lg sm:text-2xl font-bold truncate">
              {stats.coveredText}
            </div>
            <div className="emp-dash__stat-meta">employees covered by rules</div>
          </div>

          <div
            className="emp-dash__stat cursor-pointer hover:scale-[1.02] transition-transform duration-200"
            onClick={() => setFilterMode('weekly')}
            title="Click to filter weekly policies"
          >
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label">Weekly Rules</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--late">
                <FiRepeat />
              </div>
            </div>
            <div className="emp-dash__stat-value">{stats.weekly}</div>
            <div className="emp-dash__stat-meta">repeating every week</div>
          </div>

          <div
            className="emp-dash__stat cursor-pointer hover:scale-[1.02] transition-transform duration-200"
            onClick={() => setFilterMode('weekwise')}
            title="Click to filter week-wise policies"
          >
            <div className="emp-dash__stat-top">
              <span className="emp-dash__stat-label">Week-Wise Rules</span>
              <div className="emp-dash__stat-icon emp-dash__stat-icon--rate" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
                <FiGrid />
              </div>
            </div>
            <div className="emp-dash__stat-value">{stats.weekwise}</div>
            <div className="emp-dash__stat-meta">custom alternating weeks</div>
          </div>
        </div>

        <div className="emp-dash__card">
          <div className="emp-dash__card-header flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* <div>
              <h3 className="emp-dash__card-title flex items-center gap-2">
                <FaCalendarTimes className="text-indigo-600" />
                <span>Configured Week-Off Rules</span>
                <span className="ml-1.5 px-2 py-0.5 text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-full">
                  {filteredRecords.length} {filteredRecords.length === 1 ? 'Rule' : 'Rules'}
                </span>
              </h3>
              <p className="emp-dash__card-desc">
                Interactive calendars with highlighted week-offs for <strong>selected months only</strong>
              </p>
            </div> */}

            <div className="flex items-center gap-2">
              <div className="inline-flex items-center p-0.5 bg-gray-100 rounded-lg border border-gray-200">
                
                
                <button
                  type="button"
                  onClick={() => {
                    handleViewModeChange('employees');
                    setEmpDetailPage(1);
                  }}
                  className={`flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                    viewMode === 'employees'
                      ? 'bg-white text-indigo-700 shadow-xs'
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                  title="Employee Details, Shift & Week-Off View"
                >
                  <FiUsers className="text-[11px]" />
                  <span>Employee Details</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleViewModeChange('roster');
                    setRosterPage(1);
                  }}
                  className={`flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                    viewMode === 'roster'
                      ? 'bg-white text-indigo-700 shadow-xs'
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                  title="Day / Weekly / Monthly Roster View"
                >
                  <FiBriefcase className="text-[11px]" />
                  <span>Roster</span>
                </button>
                {/* <button
                  type="button"
                  onClick={() => {
                    handleViewModeChange('calendar');
                    setCurrentPage(1);
                  }}
                  className={`flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                    viewMode === 'calendar'
                      ? 'bg-white text-indigo-700 shadow-xs'
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                  title="Calendar Matrix View"
                >
                  <FiCalendar className="text-[11px]" />
                  <span>Calendar</span>
                </button> */}
                
              </div>
            </div>
          </div>

          {viewMode === 'roster' ? (
            <div>
              <div className="px-4 py-3 border-b border-slate-200/80 bg-slate-50/50 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-bold text-slate-800">
                    {rosterGranularity === 'day'
                      ? 'Daily Roster'
                      : rosterGranularity === 'weekly'
                      ? 'Weekly Roster'
                      : 'Monthly Roster'}{' '}
                    – {rosterTitleMonthLabel}
                  </span>
                  <span className="px-2 py-0.5 text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-full">
                    {filteredRosterEmployees.length} {filteredRosterEmployees.length === 1 ? 'Employee' : 'Employees'}
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {/* Day | Weekly | Monthly Toggle */}
                  <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-full border border-slate-200/80">
                    <button
                      type="button"
                      onClick={() => {
                        setRosterGranularity('day');
                        setRosterPage(1);
                      }}
                      className={`px-3 py-1 text-xs font-bold rounded-full transition-all cursor-pointer ${
                        rosterGranularity === 'day'
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Day
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRosterGranularity('weekly');
                        setRosterPage(1);
                      }}
                      className={`px-3 py-1 text-xs font-bold rounded-full transition-all cursor-pointer ${
                        rosterGranularity === 'weekly'
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Weekly
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRosterGranularity('monthly');
                        setRosterPage(1);
                      }}
                      className={`px-3 py-1 text-xs font-bold rounded-full transition-all cursor-pointer ${
                        rosterGranularity === 'monthly'
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Monthly
                    </button>
                  </div>

                  {/* < Today / This Week / This Month > Navigator */}
                  <div className="inline-flex items-center bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden">
                    <button
                      type="button"
                      onClick={handleRosterPrev}
                      className="px-2.5 py-1.5 text-slate-600 hover:bg-slate-50 hover:text-indigo-700 border-r border-slate-200 transition-colors cursor-pointer"
                      title={
                        rosterGranularity === 'day'
                          ? 'Previous Day'
                          : rosterGranularity === 'weekly'
                          ? 'Previous Week'
                          : 'Previous Month'
                      }
                    >
                      <FaChevronLeft className="text-[10px]" />
                    </button>
                    <button
                      type="button"
                      onClick={handleRosterResetCurrent}
                      className="px-3 py-1 text-xs font-bold text-slate-800 hover:bg-indigo-50/60 transition-colors whitespace-nowrap cursor-pointer"
                      title="Jump to Current Period"
                    >
                      {rosterGranularity === 'day'
                        ? (isCurrentRosterPeriod ? 'Today' : formatDateLabel(rosterDayDate))
                        : rosterGranularity === 'weekly'
                        ? (isCurrentRosterPeriod
                            ? 'This Week'
                            : `${rosterPeriodDays[0]?.shortDateLabel || ''} - ${rosterPeriodDays[6]?.shortDateLabel || ''}`)
                        : (isCurrentRosterPeriod ? 'This Month' : formatMonthLabel(rosterMonth))}
                    </button>
                    <button
                      type="button"
                      onClick={handleRosterNext}
                      className="px-2.5 py-1.5 text-slate-600 hover:bg-slate-50 hover:text-indigo-700 border-l border-slate-200 transition-colors cursor-pointer"
                      title={
                        rosterGranularity === 'day'
                          ? 'Next Day'
                          : rosterGranularity === 'weekly'
                          ? 'Next Week'
                          : 'Next Month'
                      }
                    >
                      <FaChevronRight className="text-[10px]" />
                    </button>
                  </div>

                  {/* Download Roster Buttons */}
                  <button
                    type="button"
                    onClick={() => handleDownloadRoster('xlsx')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-2xs transition-colors cursor-pointer"
                    title="Download Colored Excel (.xlsx)"
                  >
                    <FiDownload className="text-xs" />
                    <span>Download Excel</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadRoster('csv')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl transition-colors cursor-pointer"
                    title="Download Roster as CSV (.csv)"
                  >
                    <FaDownload className="text-[10px]" />
                    <span>CSV</span>
                  </button>
                </div>
              </div>

              <div className="px-4 py-2 bg-slate-50/70 border-b border-slate-200/80 flex items-center justify-between flex-wrap gap-2 text-[11px]">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-orange-700">
                    <span className="px-1.5 py-0.5 rounded bg-orange-600 text-white font-bold text-[10px]">W/O</span>
                    <span>Week Off</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                    <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-extrabold text-[10px]">H</span>
                    <span>Shift</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-blue-700">
                    <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-extrabold text-[10px]">P</span>
                    <span>Work Code</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-gradient-to-r from-emerald-50 to-blue-50 border border-slate-200 font-extrabold text-[10px]">
                      <span className="text-emerald-700">H</span>
                      <span className="text-slate-400 mx-0.5">/</span>
                      <span className="text-blue-700">P</span>
                    </span>
                    <span>Shift / Work Type</span>
                  </span>
                  <span className="text-[10px] text-slate-400 italic">
                    (Click any row to open Week-Off Calendar View)
                  </span>
                </div>
                {rosterGranularity === 'weekly' && rosterPeriodDays.length === 7 && (
                  <span className="text-slate-500 font-medium">
                    {rosterPeriodDays[0].shortDateLabel} – {rosterPeriodDays[6].shortDateLabel}
                  </span>
                )}
                {rosterGranularity === 'day' && rosterPeriodDays[0] && (
                  <span className="text-slate-500 font-medium">
                    {WEEK_DAYS[rosterPeriodDays[0].dayOfWeek]}, {rosterPeriodDays[0].shortDateLabel} (Week {rosterPeriodDays[0].weekNum})
                  </span>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead className="bg-indigo-50 border-b border-slate-200 text-[11px] font-bold text-slate-700">
                    <tr>
                      <th className="sticky left-0 z-20 bg-indigo-50 px-4 py-2.5 whitespace-nowrap min-w-[180px] border-r border-slate-200/80 shadow-[2px_0_6px_-2px_rgba(15,23,42,0.08)] text-slate-700">
                        Employee
                      </th>
                      <th className="px-3 py-2.5 whitespace-nowrap min-w-[110px] text-slate-700">
                        Department
                      </th>
                      <th className="px-3 py-2.5 whitespace-nowrap min-w-[130px] text-slate-700">
                        Designation
                      </th>
                      {rosterPeriodDays.map((d) => (
                        <th
                          key={d.dateStr}
                          className={`px-2 py-2 text-center whitespace-nowrap ${
                            rosterGranularity === 'monthly' ? 'min-w-[46px]' : 'min-w-[86px]'
                          } ${
                            filterDate === d.dateStr
                              ? 'bg-amber-100 text-amber-900'
                              : d.dayOfWeek === 0
                              ? 'text-rose-600'
                              : 'text-slate-700'
                          }`}
                        >
                          {rosterGranularity === 'monthly' ? (
                            <>
                              <div className="font-bold">{d.day}</div>
                              <div className="text-[9px] font-medium opacity-70">{d.shortDay}</div>
                            </>
                          ) : (
                            <>
                              <div className="font-bold">{d.shortDay}</div>
                              <div className="text-[10px] font-medium text-slate-500">{d.shortDateLabel}</div>
                            </>
                          )}
                        </th>
                      ))}
                      {rosterGranularity === 'day' && (
                        <>
                          <th className="px-3 py-2.5 whitespace-nowrap min-w-[130px] text-slate-700">Shift &amp; Timing</th>
                          <th className="px-3 py-2.5 whitespace-nowrap min-w-[140px] text-slate-700">Work Assigned</th>
                          <th className="px-3 py-2.5 text-center whitespace-nowrap min-w-[95px] text-slate-700">Status</th>
                        </>
                      )}
                      <th className="sticky right-0 z-20 bg-indigo-50 px-3 py-2.5 text-center whitespace-nowrap min-w-[170px] border-l border-slate-200/80 shadow-[-2px_0_6px_-2px_rgba(15,23,42,0.08)] text-slate-700">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedRosterEmployees.length > 0 ? (() => {
                      const uniqueMonths = Array.from(new Set(rosterPeriodDays.map((d) => d.monthStr)));
                      return paginatedRosterEmployees.map((emp, idx) => {
                        const empIdStr = String(emp.employeeId || emp._id || '').trim();
                        const empName = emp.name || emp.employeeName || 'Unknown';
                        const dept = emp.department || '-';
                        const desig = emp.designation || emp.role || '-';
                        const avatarClass = AVATAR_COLORS[(rosterStartIdx + idx) % AVATAR_COLORS.length];

                        const offDatesByMonth = {};
                        const workMapByMonth = {};
                        uniqueMonths.forEach((mStr) => {
                          offDatesByMonth[mStr] = getEmployeeOffDatesSet(emp, mStr);
                          workMapByMonth[mStr] = getEmployeeMonthWorkMap(emp, mStr);
                        });
                        const shiftBundle = getEmployeeShiftBundle(emp, empDetailActiveMonth);
                        const woRule = getEmployeeWeekOffRecord(emp);
                        const isMenuOpen = rosterActionRowId === empIdStr;
                        const singleDayCell = rosterGranularity === 'day' && rosterPeriodDays[0]
                          ? resolveEmployeeDayCell(emp, rosterPeriodDays[0], offDatesByMonth, workMapByMonth, shiftBundle)
                          : null;

                        return (
                          <tr
                            key={empIdStr}
                            onClick={() => openEmployeeFallbackCalendar(emp)}
                            className="hover:bg-indigo-50/30 transition-colors cursor-pointer"
                            title={`Click row to view ${empName}'s Week-Off Calendar`}
                          >
                            <td className="sticky left-0 z-10 bg-white px-4 py-2.5 whitespace-nowrap border-r border-slate-100 shadow-[2px_0_6px_-2px_rgba(15,23,42,0.08)]">
                              <div className="flex items-center gap-2.5">
                                <span className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-extrabold flex-shrink-0 ${avatarClass}`}>
                                  {getInitials(empName)}
                                </span>
                                <div className="min-w-0">
                                  <div className="font-bold text-slate-800 text-xs truncate max-w-[140px]">{empName}</div>
                                  {emp.employeeId && (
                                    <div className="text-[10px] text-slate-400 font-medium">{emp.employeeId}</div>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="px-3 py-2.5 text-xs text-slate-600 font-medium whitespace-nowrap">
                              {dept}
                            </td>
                            <td className="px-3 py-2.5 text-xs text-slate-600 font-medium whitespace-nowrap">
                              {desig}
                            </td>
                            {rosterPeriodDays.map((d) => {
                              const cell = resolveEmployeeDayCell(emp, d, offDatesByMonth, workMapByMonth, shiftBundle);

                              return (
                                <td
                                  key={d.dateStr}
                                  className={`px-1.5 py-2 text-center whitespace-nowrap ${filterDate === d.dateStr ? 'bg-amber-50/70' : ''}`}
                                  title={`${empName} • ${d.dateStr} (W${d.weekNum}): ${
                                    cell.isOff
                                      ? 'Week Off (W/O)'
                                      : `${cell.shiftName || 'No Shift'}${cell.shiftType ? ` (${cell.timeRange})` : ''}${cell.wt ? ` • Work: ${cell.wt.workCode} (${cell.wt.workName})` : ''}`
                                  }`}
                                >
                                  {cell.isOff ? (
                                    <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-orange-600 text-white border border-orange-600 min-w-[34px]">
                                      W/O
                                    </span>
                                  ) : cell.shiftType && cell.wt?.workCode ? (
                                    <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-gradient-to-r from-emerald-50 to-blue-50 border border-slate-200 shadow-2xs min-w-[36px]">
                                      <span className="text-emerald-700">{cell.shiftType}</span>
                                      <span className="text-slate-400 mx-0.5 font-bold">/</span>
                                      <span className="text-blue-700">{cell.wt.workCode}</span>
                                    </span>
                                  ) : cell.shiftType ? (
                                    <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200 min-w-[30px]">
                                      {cell.shiftType}
                                    </span>
                                  ) : cell.wt?.workCode ? (
                                    <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-blue-50 text-blue-700 border border-blue-200 min-w-[30px]">
                                      {cell.wt.workCode}
                                    </span>
                                  ) : (
                                    <span className="text-xs text-slate-300 font-semibold">-</span>
                                  )}
                                </td>
                              );
                            })}
                            {rosterGranularity === 'day' && singleDayCell && (
                              <>
                                <td className="px-3 py-2.5 text-xs whitespace-nowrap">
                                  {singleDayCell.shiftType ? (
                                    <div>
                                      <div className="font-bold text-slate-800">{singleDayCell.shiftName}</div>
                                      <div className="text-[10px] text-slate-500">{singleDayCell.timeRange}</div>
                                    </div>
                                  ) : (
                                    <span className="text-slate-400 text-xs">Unassigned</span>
                                  )}
                                </td>
                                <td className="px-3 py-2.5 text-xs whitespace-nowrap">
                                  {singleDayCell.wt ? (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                      {singleDayCell.wt.workCode} — {singleDayCell.wt.workName}
                                    </span>
                                  ) : (
                                    <span className="text-slate-400 text-xs">-</span>
                                  )}
                                </td>
                                <td className="px-3 py-2.5 text-center whitespace-nowrap">
                                  {singleDayCell.isOff ? (
                                    <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 text-orange-700 border border-orange-200">
                                      Week Off
                                    </span>
                                  ) : (
                                    <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                      Working
                                    </span>
                                  )}
                                </td>
                              </>
                            )}
                            <td
                              className={`sticky right-0 ${isMenuOpen ? 'z-30' : 'z-10'} bg-white px-3 py-2.5 text-center whitespace-nowrap border-l border-slate-100 shadow-[-2px_0_6px_-2px_rgba(15,23,42,0.08)]`}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="inline-flex items-center gap-1.5 relative" data-roster-action-menu>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openEmployeeShiftModal({ employeeId: empIdStr, employeeName: empName, department: dept, designation: desig });
                                  }}
                                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-600 hover:text-white border border-indigo-200 rounded-lg transition-colors cursor-pointer"
                                  title="Edit Shift / Timing"
                                >
                                  <FaEdit className="text-[10px]" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openEmployeeFallbackCalendar(emp);
                                  }}
                                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                                  title="View Week-Off Calendar"
                                >
                                  <FaEye className="text-[10px]" />
                                  <span>View</span>
                                </button>
                                {woRule && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeleteWeekOff(woRule._id);
                                    }}
                                    className="p-1.5 text-rose-600 bg-rose-50 hover:bg-rose-600 hover:text-white border border-rose-200 rounded-lg transition-colors cursor-pointer"
                                    title="Delete Week-Off Policy"
                                  >
                                    <FaTrash className="text-[10px]" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setRosterActionRowId(isMenuOpen ? null : empIdStr);
                                  }}
                                  className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                                  title="More actions"
                                >
                                  <FiMoreHorizontal className="text-xs" />
                                </button>

                                {isMenuOpen && (
                                  <div className="absolute right-0 top-8 w-48 bg-white rounded-xl border border-slate-200 shadow-xl py-1 z-50 text-left">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setRosterActionRowId(null);
                                        openEmployeeShiftModal({ employeeId: empIdStr, employeeName: empName, department: dept, designation: desig });
                                      }}
                                      className="w-full px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 flex items-center gap-2"
                                    >
                                      <FiClock className="text-[11px]" /> Edit Shift &amp; Timing
                                    </button>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setRosterActionRowId(null);
                                        openEmployeeFallbackCalendar(emp);
                                      }}
                                      className="w-full px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 flex items-center gap-2"
                                    >
                                      <FaEye className="text-[11px]" /> View Full Calendar
                                    </button>
                                    {woRule && (
                                      <>
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setRosterActionRowId(null);
                                            handleEditWeekOff(woRule);
                                          }}
                                          className="w-full px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 flex items-center gap-2"
                                        >
                                          <FaEdit className="text-[11px]" /> Edit Week-Off Policy
                                        </button>
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setRosterActionRowId(null);
                                            handleDeleteWeekOff(woRule._id);
                                          }}
                                          className="w-full px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2 border-t border-slate-100 mt-0.5 pt-1.5"
                                        >
                                          <FaTrash className="text-[11px]" /> Delete Week-Off Policy
                                        </button>
                                      </>
                                    )}
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      });
                    })() : (
                      <tr>
                        <td colSpan={rosterPeriodDays.length + (rosterGranularity === 'day' ? 7 : 4)} className="px-5 py-8 text-center text-slate-400 text-xs font-medium">
                          No employees found matching your filter criteria.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : viewMode === 'calendar' ? (
            <div className="p-3.5 space-y-3">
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

                <div className="flex items-center gap-2 flex-wrap">
                  <div className="inline-flex items-center gap-1.5 bg-slate-50 px-2.5 py-1 rounded-xl border border-slate-200/80">
                    <FaCalendarAlt className="text-indigo-500 text-xs" />
                    <span className="text-xs font-bold text-slate-800 min-w-[76px] text-center">
                      {formatMonthLabel(calendarMonth)}
                    </span>
                    <button
                      type="button"
                      onClick={handleCalendarPrevMonth}
                      className="p-1 rounded-md hover:bg-white text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                      title="Previous Month"
                    >
                      <FaChevronLeft className="text-[10px]" />
                    </button>
                    <button
                      type="button"
                      onClick={handleCalendarNextMonth}
                      className="p-1 rounded-md hover:bg-white text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                      title="Next Month"
                    >
                      <FaChevronRight className="text-[10px]" />
                    </button>
                  </div>

                  {calendarGranularity === 'weekly' && (
                    <select
                      value={calendarWeekNum}
                      onChange={(e) => setCalendarWeekNum(Number(e.target.value))}
                      className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl px-2.5 py-1 outline-none cursor-pointer"
                    >
                      {WEEK_NUMBERS.map((w) => (
                        <option key={w} value={w}>Week {w}</option>
                      ))}
                    </select>
                  )}

                  <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-xl border border-slate-200/80">
                    <button
                      type="button"
                      onClick={() => setCalendarGranularity('weekly')}
                      className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                        calendarGranularity === 'weekly'
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Weekly
                    </button>
                    <button
                      type="button"
                      onClick={() => setCalendarGranularity('monthly')}
                      className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                        calendarGranularity === 'monthly'
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Monthly
                    </button>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-[11px] border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="sticky left-0 z-10 bg-slate-50 px-3 py-2 text-left font-bold text-slate-700 min-w-[175px] border-r border-slate-200">
                        EMPLOYEE
                      </th>
                      {calendarMatrixDays.map((d) => {
                        const isFilteredDay = filterDate === d.dateStr;
                        return (
                          <th
                            key={d.dateStr}
                            className={`px-1.5 py-2 text-center font-bold min-w-[42px] border-r border-slate-100 ${
                              isFilteredDay
                                ? 'bg-amber-100 text-amber-900'
                                : d.dayOfWeek === 0
                                ? 'text-rose-600 bg-rose-50/40'
                                : 'text-slate-600'
                            }`}
                          >
                            <div>{d.day}</div>
                            <div className="text-[9px] font-medium opacity-70">{d.shortDay}</div>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedCalendarEmployees.length > 0 ? paginatedCalendarEmployees.map((emp, idx) => {
                      const empIdStr = String(emp.employeeId || emp._id || '').trim();
                      const empName = emp.name || emp.employeeName || 'Unknown';
                      const offDatesByMonth = { [calendarMonth]: getEmployeeOffDatesSet(emp, calendarMonth) };
                      const workMapByMonth = { [calendarMonth]: getEmployeeMonthWorkMap(emp, calendarMonth) };
                      const shiftBundle = getEmployeeShiftBundle(emp, calendarMonth);
                      const avatarClass = AVATAR_COLORS[(calendarStartIdx + idx) % AVATAR_COLORS.length];

                      return (
                        <tr
                          key={empIdStr}
                          onClick={() => openEmployeeFallbackCalendar(emp)}
                          className="hover:bg-indigo-50/30 cursor-pointer transition-colors"
                          title={`Click row to view ${empName}'s Week-Off Calendar`}
                        >
                          <td className="sticky left-0 z-10 bg-white px-3 py-1.5 font-bold text-slate-800 border-r border-slate-200 whitespace-nowrap">
                            <div className="flex items-center gap-2 text-left hover:text-indigo-700 transition-colors w-full">
                              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-extrabold flex-shrink-0 ${avatarClass}`}>
                                {getInitials(empName)}
                              </span>
                              <span className="truncate max-w-[125px]">{empName}</span>
                            </div>
                          </td>
                          {calendarMatrixDays.map((d) => {
                            const cell = resolveEmployeeDayCell(emp, d, offDatesByMonth, workMapByMonth, shiftBundle);
                            return (
                              <td
                                key={d.dateStr}
                                className={`p-1 text-center border-r border-slate-100 ${filterDate === d.dateStr ? 'bg-amber-50/70' : ''}`}
                                title={`${empName} • ${d.dateStr} (W${d.weekNum}): ${cell.isOff ? 'Week Off' : `${cell.shiftName || 'No Shift'}${cell.wt ? ` • ${cell.wt.workCode} (${cell.wt.workName})` : ''}`}`}
                              >
                                {cell.isOff ? (
                                  <span className="inline-block w-full px-1 py-0.5 rounded text-[9px] font-extrabold bg-orange-600 text-white">
                                    W/O
                                  </span>
                                ) : cell.shiftType && cell.wt?.workCode ? (
                                  <span className="inline-flex items-center justify-center w-full px-1 py-0.5 rounded text-[9px] font-extrabold bg-gradient-to-r from-emerald-50 to-blue-50 border border-slate-200 whitespace-nowrap">
                                    <span className="text-emerald-700">{cell.shiftType}</span>
                                    <span className="text-slate-400 mx-[1px]">/</span>
                                    <span className="text-blue-700">{cell.wt.workCode}</span>
                                  </span>
                                ) : cell.shiftType ? (
                                  <span className="inline-block w-full px-1 py-0.5 rounded text-[9px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    {cell.shiftType}
                                  </span>
                                ) : cell.wt?.workCode ? (
                                  <span className="inline-block w-full px-1 py-0.5 rounded text-[9px] font-extrabold bg-blue-50 text-blue-700 border border-blue-200">
                                    {cell.wt.workCode}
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
                        <td colSpan={calendarMatrixDays.length + 1} className="py-8 text-center text-slate-400 text-xs">
                          No employees found matching your filter criteria.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
         ) : empDetailSubView === 'calendar' ? (
  <div className="p-4 sm:p-5 space-y-4 relative">
    {/* Top Header: Month Navigator + Calendar/List Switch */}
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {/* Month Navigator */}
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleEmpDetailPrevMonth}
            className="w-8 h-8 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-indigo-700 flex items-center justify-center shadow-2xs transition-colors"
            title="Previous Month"
          >
            <FaChevronLeft className="text-[11px]" />
          </button>

          <div className="relative inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-white shadow-2xs">
            <FaCalendarAlt className="text-indigo-600 text-xs flex-shrink-0" />
            <select
              value={empDetailMonth}
              onChange={(e) => {
                setEmpDetailMonth(e.target.value);
                setEmpDetailSelectedDay(null);
              }}
              className="text-xs font-bold text-slate-800 bg-transparent outline-none cursor-pointer pr-1"
              title="Select Month"
            >
              {Array.from(new Set([...availableMonths, empDetailMonth])).sort().map((m) => (
                <option key={m} value={m}>
                  {new Date(`${m}-01T00:00:00`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleEmpDetailNextMonth}
            className="w-8 h-8 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-indigo-700 flex items-center justify-center shadow-2xs transition-colors"
            title="Next Month"
          >
            <FaChevronRight className="text-[11px]" />
          </button>
        </div>

        {/* Calendar | Directory Toggle */}
        <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-xl border border-slate-200">
          <button
            type="button"
            onClick={() => setEmpDetailSubView('calendar')}
            className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-white text-indigo-700 shadow-2xs"
          >
            Calendar
          </button>
          <button
            type="button"
            onClick={() => {
              setEmpDetailSelectedDay(null);
              setEmpDetailSubView('list');
            }}
            className="px-2.5 py-1 text-[11px] font-bold rounded-lg text-slate-600 hover:text-slate-900"
          >
            Directory
          </button>
        </div>
      </div>
    </div>

    {/* ✅ NEW: Today's Shift Coverage Bar (Morning/Afternoon/Evening/Night live counts) */}
    {/* <div className="p-3 bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-xl">
      <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
        <span className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
          <FiClock className="text-indigo-600" />
          Today's Shift Coverage — {formatDateLabel(empDetailCalendarData.todayStr)}
        </span>
        <span className="text-[10px] font-semibold text-indigo-600">
          Now: {SHIFT_TIME_SLOTS.find((s) => s.id === getCurrentDayTimeSlot())?.label}
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {SHIFT_TIME_SLOTS.filter((s) => s.id !== 'all').map((slot) => {
          const isNow = slot.id === getCurrentDayTimeSlot();
          const count = empDetailCalendarData.slotCounts[slot.id] || 0;
          return (
            <button
              key={slot.id}
              onClick={() => {
                setEmpDetailTimeSlot(slot.id);
                setEmpDetailSelectedDay(empDetailCalendarData.todayStr);
                setEmpDetailDayModalOpen(true);
              }}
              className={`p-2 rounded-lg border text-left transition-all ${
                isNow
                  ? 'border-indigo-500 bg-white shadow-md ring-2 ring-indigo-200'
                  : 'border-slate-200 bg-white/70 hover:border-indigo-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-lg">{slot.icon}</span>
                {isNow && (
                  <span className="px-1.5 py-0.5 text-[8px] font-extrabold bg-indigo-600 text-white rounded-full animate-pulse">
                    NOW
                  </span>
                )}
              </div>
              <div className="text-[10px] font-bold text-slate-700 mt-1">{slot.label}</div>
              <div className="text-[9px] text-slate-500">{slot.range}</div>
              <div className="text-sm font-extrabold text-indigo-700 mt-1">{count} employees</div>
            </button>
          );
        })}
      </div>
    </div> */}

    {/* Filter Dropdowns + Shift Legend */}
    <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pt-1">
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={empDetailDept}
          onChange={(e) => {
            setEmpDetailDept(e.target.value);
            setEmpDetailSelectedDay(null);
          }}
          className="px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-xl bg-white text-slate-700 shadow-2xs outline-none focus:border-indigo-500 cursor-pointer"
        >
          <option value="">All Departments</option>
          {uniqueDepartments.map((dept) => (
            <option key={dept} value={dept}>{dept}</option>
          ))}
        </select>

        <select
          value={empDetailShift}
          onChange={(e) => {
            setEmpDetailShift(e.target.value);
            setEmpDetailSelectedDay(null);
          }}
          className="px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-xl bg-white text-slate-700 shadow-2xs outline-none focus:border-indigo-500 cursor-pointer"
        >
          <option value="">All Shifts</option>
          {masterShifts.map((s) => (
            <option key={s._id} value={s.shiftType}>
              Shift {s.shiftType} — {s.shiftName}
            </option>
          ))}
          <option value="__UNASSIGNED__">Unassigned Shift</option>
        </select>

        <select
          value={empDetailDesig}
          onChange={(e) => {
            setEmpDetailDesig(e.target.value);
            setEmpDetailSelectedDay(null);
          }}
          className="px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-xl bg-white text-slate-700 shadow-2xs outline-none focus:border-indigo-500 cursor-pointer"
        >
          <option value="">All Designations</option>
          {empDetailDesignations.map((desig) => (
            <option key={desig} value={desig}>{desig}</option>
          ))}
        </select>

        <select
          value={empDetailWorkType}
          onChange={(e) => {
            setEmpDetailWorkType(e.target.value);
            setEmpDetailSelectedDay(null);
          }}
          className="px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-xl bg-white text-slate-700 shadow-2xs outline-none focus:border-indigo-500 cursor-pointer"
        >
          <option value="">All Work Types</option>
          {workTypes.map((wt) => (
            <option key={wt._id} value={wt._id}>
              {wt.workCode} — {wt.workName}
            </option>
          ))}
        </select>

        {/* {(empDetailDept || empDetailShift || empDetailDesig || empDetailWorkType || empDetailLegendSlot) && (
          <button
            type="button"
            onClick={() => {
              setEmpDetailDept('');
              setEmpDetailShift('');
              setEmpDetailDesig('');
              setEmpDetailWorkType('');
              setEmpDetailLegendSlot('');
            }}
            className="px-2.5 py-1.5 text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-colors"
          >
            Reset
          </button>
        )} */}
      </div>

      {/* <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600">
        {[
          { id: 'morning', label: 'Morning Shift', dot: 'bg-emerald-500' },
          { id: 'day', label: 'General Day Shift', dot: 'bg-blue-500' },
          { id: 'evening', label: 'Evening Shift', dot: 'bg-purple-500' },
          { id: 'night', label: 'Night Shift', dot: 'bg-orange-500' }
        ].map((leg) => {
          const active = empDetailLegendSlot === leg.id;
          return (
            <button
              key={leg.id}
              type="button"
              onClick={() => setEmpDetailLegendSlot(active ? '' : leg.id)}
              className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full border transition-all cursor-pointer ${
                active
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-300 font-bold'
                  : 'bg-transparent border-transparent hover:bg-slate-100'
              }`}
              title={`Filter by ${leg.label}`}
            >
              <span className={`w-2.5 h-2.5 rounded-full ${leg.dot}`} />
              <span>{leg.label}</span>
            </button>
          );
        })}
      </div> */}
    </div>

    {/* ✅ NEW: 7-Column Calendar Grid with Today / Past / Future visual states */}
    <div className="border border-slate-200/90 rounded-2xl overflow-hidden bg-white shadow-2xs">
      <div className="grid grid-cols-7 bg-slate-50/90 border-b border-slate-200">
        {WEEK_DAYS.map((dayName, idx) => (
          <div
            key={dayName}
            className={`py-2.5 px-2 text-center text-xs font-bold border-r last:border-r-0 border-slate-200/70 ${
              idx === 0 ? 'text-indigo-600' : 'text-slate-700'
            }`}
          >
            {dayName}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {empDetailCalendarData.blanks.map((b) => (
          <div
            key={`blank-${b}`}
            className="min-h-[106px] sm:min-h-[116px] bg-slate-50/40 border-b border-r border-slate-100"
          />
        ))}

     {empDetailCalendarData.days.map((d) => {
  const dayList = empDetailCalendarData.byDate[d.dateStr] || [];
  const dayTags = empDetailCalendarData.daySlotInfo?.[d.dateStr] || new Set();
  const currentSlot = getCurrentDayTimeSlot();
  const slotShortMap = { morning: 'M', afternoon: 'A', evening: 'E', night: 'N' };
  const activeSlots = ['morning', 'afternoon', 'evening', 'night'];
  
  const isToday = d.dateStr === empDetailCalendarData.todayStr;
  const isSelected = empDetailSelectedDay === d.dateStr;
  const isPast = d.dateStr < empDetailCalendarData.todayStr;
  
  const dayCellClass = getEmpDetailDayCellClass(d.dateStr, empDetailCalendarData.todayStr);

  return (
    <div
      key={d.dateStr}
      // ✅ 1. YE HAI CLICK WALA PART (Popup wapas aayega)
      onClick={() => {
        if (isSelected) {
          setEmpDetailSelectedDay(null);
        } else {
          setEmpDetailSelectedDay(d.dateStr);
          setEmpDetailPopoverDept(empDetailDept || '');
          setEmpDetailPopoverShift(empDetailShift || '');
        }
      }}
      // ✅ 2. DESIGN AUR CLICK KA COMBINATION
      className={`min-h-[120px] p-2 flex flex-col rounded-lg transition-all cursor-pointer relative ${dayCellClass} ${
        isSelected ? 'ring-2 ring-inset ring-indigo-500 z-10' : ''
      }`}
    >
      {/* TOP ROW: Date (+2 Size) LEFT | M/A/E/N Icons RIGHT */}
      <div className="flex items-center justify-between mb-1.5">
        <span className={`text-xl font-bold ${
          isToday ? 'text-white' : (isPast ? 'text-slate-400' : d.dayOfWeek === 0 ? 'text-rose-500' : 'text-slate-700')
        }`}>
          {d.day}
        </span>
        
        {/* M, A, E, N Icons */}
        <div className="flex items-center gap-0.5">
          {activeSlots.map((slot) => {
            const hasShiftInSlot = dayTags.has(slot);
            const isCurrent = slot === currentSlot;
            return (
              <span
                key={slot}
                title={slot.toUpperCase()}
                className={`w-4 h-4 flex items-center justify-center rounded-full text-[9px] font-bold transition-all ${
                  hasShiftInSlot
                    ? isCurrent
                      ? 'bg-indigo-600 text-white ring-2 ring-indigo-300 shadow-sm animate-pulse' 
                      : (isToday ? 'bg-blue-500 text-white' : 'bg-slate-300 text-slate-700')
                    : (isToday ? 'bg-blue-400/50 text-blue-100' : 'bg-slate-100 text-slate-400')
                }`}
              >
                {slotShortMap[slot]}
              </span>
            );
          })}
        </div>
      </div>

      {/* BOTTOM ROWS: Name LEFT | Shift Type RIGHT (Bigger) */}
      <div className="space-y-1.5 flex-1 overflow-y-auto pr-1">
        {dayList.slice(0, 3).map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-1 w-full">
            {/* 1. Employee Name - LEFT */}
            <span className={`text-[10px] font-semibold truncate w-1/2 ${isToday ? 'text-blue-50' : 'text-slate-800'}`}>
              {entry.empName}
            </span>
            
            {/* 2. Shift Type - RIGHT (Bada text) */}
            <div className="w-1/2 flex justify-end">
              {entry.shiftType && (
                <span className={`text-[11px] font-extrabold px-1.5 py-0.5 rounded shadow-2xs border ${
                  isToday ? 'bg-white/20 text-white border-white/30' : entry.visual.pillBg
                }`}>
                  {entry.shiftType}
                </span>
              )}
            </div>
          </div>
        ))}

        {/* 3. Exact Count: +2 ya +4 */}
        {dayList.length > 3 && (
          <div className={`text-[10px] font-bold pl-1 mt-1 ${isToday ? 'text-blue-200' : 'text-indigo-600'}`}>
            +{dayList.length - 3}
          </div>
        )}
      </div>
    </div>
  );
})}
      </div>
    </div>

    {/* Floating Selected-Day Popover Card (existing behavior preserved + wtList) */}
    {empDetailSelectedDay && (() => {
      const rawDayList = empDetailCalendarData.byDate[empDetailSelectedDay] || [];
      const popoverFiltered = rawDayList.filter((item) => {
        if (empDetailPopoverDept && item.dept !== empDetailPopoverDept) return false;
        if (empDetailPopoverShift) {
          if (empDetailPopoverShift === '__UNASSIGNED__') {
            if (item.shiftType) return false;
          } else if (item.shiftType !== empDetailPopoverShift) {
            return false;
          }
        }
        // Apply time slot filter too
        if (empDetailTimeSlot !== 'all' && !item.periodTags?.has(empDetailTimeSlot)) return false;
        return true;
      });
      const previewRows = popoverFiltered.slice(0, 5);
      const remainingCount = Math.max(0, popoverFiltered.length - previewRows.length);
      const formattedDayTitle = new Date(`${empDetailSelectedDay}T00:00:00`).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
      const popoverDepts = Array.from(new Set(rawDayList.map((i) => i.dept).filter((d) => d && d !== '-'))).sort();
      const popoverShifts = Array.from(
        new Map(rawDayList.filter((i) => i.shiftType).map((i) => [i.shiftType, i.shiftName || `Shift ${i.shiftType}`])).entries()
      ).sort((a, b) => a[0].localeCompare(b[0]));
      const isPopoverToday = empDetailSelectedDay === empDetailCalendarData.todayStr;
      const isPopoverPast = empDetailSelectedDay < empDetailCalendarData.todayStr;

      return (
        <div className="mt-2 sm:mt-0 sm:fixed sm:bottom-6 sm:right-6 z-40 w-full sm:w-[420px] bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in duration-150">
          {/* Header */}
          <div className={`px-4 py-3.5 border-b border-slate-100 flex items-center justify-between ${
            isPopoverToday ? 'bg-gradient-to-r from-indigo-50 to-purple-50' : 'bg-slate-50/70'
          }`}>
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                isPopoverToday ? 'bg-indigo-600 text-white' : 'bg-indigo-100 text-indigo-600'
              }`}>
                <FaUsers size={16} />
              </div>
              <div>
                <h5 className="text-sm font-extrabold text-slate-900 leading-tight flex items-center gap-2">
                  {formattedDayTitle}
                  {isPopoverToday && (
                    <span className="px-1.5 py-0.5 text-[8px] font-extrabold bg-indigo-600 text-white rounded-full">
                      TODAY
                    </span>
                  )}
                  {isPopoverPast && (
                    <span className="px-1.5 py-0.5 text-[8px] font-bold bg-slate-200 text-slate-600 rounded-full">
                      PAST
                    </span>
                  )}
                </h5>
                <p className="text-xs font-medium text-slate-500">
                  {popoverFiltered.length} {popoverFiltered.length === 1 ? 'Employee' : 'Employees'} Working
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setEmpDetailSelectedDay(null)}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 rounded-lg transition-colors"
            >
              <FaTimes size={14} />
            </button>
          </div>

          {/* Time slot pills */}
          <div className="px-4 py-2 border-b border-slate-100 flex items-center gap-1 flex-wrap bg-white">
            {SHIFT_TIME_SLOTS.map((slot) => {
              const isActive = empDetailTimeSlot === slot.id;
              const cnt = rawDayList.filter((e) =>
                slot.id === 'all' ? true : e.periodTags?.has(slot.id)
              ).length;
              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => setEmpDetailTimeSlot(slot.id)}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold rounded-full border transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                  }`}
                >
                  <span>{slot.icon}</span>
                  <span>{slot.label}</span>
                  <span className={`px-1 rounded-full text-[9px] ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                  }`}>{cnt}</span>
                </button>
              );
            })}
          </div>

          {/* Dept + Shift filters */}
          <div className="px-4 py-2.5 border-b border-slate-100 flex items-center gap-2 bg-white">
            <select
              value={empDetailPopoverDept}
              onChange={(e) => setEmpDetailPopoverDept(e.target.value)}
              className="flex-1 px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-xl bg-slate-50 text-slate-700 outline-none focus:border-indigo-500"
            >
              <option value="">All Departments</option>
              {popoverDepts.map((dept) => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
            <select
              value={empDetailPopoverShift}
              onChange={(e) => setEmpDetailPopoverShift(e.target.value)}
              className="flex-1 px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-xl bg-slate-50 text-slate-700 outline-none focus:border-indigo-500"
            >
              <option value="">All Shifts</option>
              {popoverShifts.map(([sType, sName]) => (
                <option key={sType} value={sType}>Shift {sType} — {sName}</option>
              ))}
            </select>
          </div>

          {/* Employee rows */}
          <div className="divide-y divide-slate-100 max-h-[300px] overflow-y-auto px-4">
            {previewRows.length > 0 ? previewRows.map((item) => (
              <div key={item.empIdStr} className="py-2.5 flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-extrabold flex-shrink-0 ${item.avatarClass}`}>
                    {getInitials(item.empName)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{item.empName}</p>
                    <p className="text-[10px] font-medium text-slate-500 truncate">
                      ID: {item.emp.employeeId || '-'} • {item.dept !== '-' ? item.dept : item.desig}
                    </p>
                    {item.wtList?.length > 0 && (
                      <div className="flex flex-wrap gap-0.5 mt-0.5">
                        {item.wtList.map((w, i) => (
                          <span key={i} className="px-1 rounded bg-blue-50 text-blue-700 border border-blue-200 text-[8px] font-bold">
                            {w.workCode}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <div className="text-right">
                    <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-extrabold border ${item.visual.pillBg}`}>
                      {item.shiftType ? `Shift ${item.shiftType}` : 'Unassigned'}
                    </span>
                    <p className="text-[10px] font-medium text-slate-500 mt-0.5 whitespace-nowrap">
                      {item.timeRange && item.timeRange !== 'Not specified' ? item.timeRange : (item.shiftName || '—')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEmployeeShiftModal({
                      employeeId: item.empIdStr,
                      employeeName: item.empName,
                      department: item.dept,
                      designation: item.desig
                    })}
                    className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                    title="Edit Shift"
                  >
                    <FaEdit size={11} />
                  </button>
                </div>
              </div>
            )) : (
              <div className="py-6 text-center text-xs text-slate-400 font-medium">
                No working employees match the selected filters.
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-indigo-600">
              {remainingCount > 0 ? `+${remainingCount} more employees...` : `${popoverFiltered.length} working total`}
            </span>
            <button
              type="button"
              onClick={() => setEmpDetailDayModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition-colors"
            >
              <span>View All ({popoverFiltered.length})</span>
              <FaChevronRight size={10} />
            </button>
          </div>
        </div>
      );
    })()}

    {/* Full Working Employees Modal (existing behavior + wtList) */}
    {empDetailDayModalOpen && empDetailSelectedDay && (() => {
      const rawDayList = empDetailCalendarData.byDate[empDetailSelectedDay] || [];
      const modalFiltered = rawDayList.filter((item) => {
        if (empDetailPopoverDept && item.dept !== empDetailPopoverDept) return false;
        if (empDetailPopoverShift) {
          if (empDetailPopoverShift === '__UNASSIGNED__') {
            if (item.shiftType) return false;
          } else if (item.shiftType !== empDetailPopoverShift) {
            return false;
          }
        }
        if (empDetailTimeSlot !== 'all' && !item.periodTags?.has(empDetailTimeSlot)) return false;
        return true;
      });
      const formattedDayTitle = new Date(`${empDetailSelectedDay}T00:00:00`).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
      const modalDepts = Array.from(new Set(rawDayList.map((i) => i.dept).filter((d) => d && d !== '-'))).sort();
      const modalShifts = Array.from(
        new Map(rawDayList.filter((i) => i.shiftType).map((i) => [i.shiftType, i.shiftName || `Shift ${i.shiftType}`])).entries()
      ).sort((a, b) => a[0].localeCompare(b[0]));
      const isModalToday = empDetailSelectedDay === empDetailCalendarData.todayStr;

      return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[88vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
            <div className={`px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3 ${
              isModalToday ? 'bg-gradient-to-r from-indigo-50 to-purple-50' : 'bg-slate-50/70'
            }`}>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  isModalToday ? 'bg-indigo-600 text-white' : 'bg-indigo-100 text-indigo-600'
                }`}>
                  <FaUsers size={18} />
                </div>
                <div>
                  <h4 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    {formattedDayTitle} — Working Roster
                    {isModalToday && (
                      <span className="px-1.5 py-0.5 text-[9px] font-extrabold bg-indigo-600 text-white rounded-full">
                        TODAY
                      </span>
                    )}
                  </h4>
                  <p className="text-xs font-medium text-slate-500">
                    {modalFiltered.length} Working Employee(s) filtered by Time Slot, Department &amp; Shift
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEmpDetailDayModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl"
              >
                <FaTimes size={16} />
              </button>
            </div>

            {/* Time slot pills in modal */}
            <div className="px-5 py-2.5 border-b border-slate-100 flex items-center gap-1 flex-wrap bg-white">
              {SHIFT_TIME_SLOTS.map((slot) => {
                const isActive = empDetailTimeSlot === slot.id;
                const cnt = rawDayList.filter((e) =>
                  slot.id === 'all' ? true : e.periodTags?.has(slot.id)
                ).length;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => setEmpDetailTimeSlot(slot.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-full border transition-all ${
                      isActive
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    <span>{slot.icon}</span>
                    <span>{slot.label}</span>
                    <span className={`px-1.5 rounded-full text-[10px] ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                    }`}>{cnt}</span>
                  </button>
                );
              })}
            </div>

            {/* Dept + Shift filter */}
            <div className="px-5 py-3 border-b border-slate-100 flex flex-wrap items-center gap-2.5 bg-white">
              <select
                value={empDetailPopoverDept}
                onChange={(e) => setEmpDetailPopoverDept(e.target.value)}
                className="px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-xl bg-slate-50 text-slate-700"
              >
                <option value="">All Departments ({rawDayList.length})</option>
                {modalDepts.map((dept) => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
              <select
                value={empDetailPopoverShift}
                onChange={(e) => setEmpDetailPopoverShift(e.target.value)}
                className="px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-xl bg-slate-50 text-slate-700"
              >
                <option value="">All Shifts</option>
                {modalShifts.map(([sType, sName]) => (
                  <option key={sType} value={sType}>Shift {sType} — {sName}</option>
                ))}
              </select>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {modalFiltered.map((item) => (
                  <div key={item.empIdStr} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/40 hover:bg-white hover:border-indigo-200 transition-all flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-extrabold flex-shrink-0 ${item.avatarClass}`}>
                        {getInitials(item.empName)}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">{item.empName}</p>
                        <p className="text-[11px] font-medium text-slate-500 truncate">
                          ID: {item.emp.employeeId || '-'} • {item.dept} • {item.desig}
                        </p>
                        <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold border ${item.visual.pillBg}`}>
                            {item.shiftType ? `Shift ${item.shiftType} — ${item.shiftName}` : 'No Shift'}
                          </span>
                          <span className="text-[10px] font-medium text-slate-500">
                            {item.timeRange}
                          </span>
                          {item.wtList?.map((wt, i) => (
                            <span key={i} className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 text-[9px] font-bold">
                              {wt.workCode}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => openEmployeeShiftModal({
                          employeeId: item.empIdStr,
                          employeeName: item.empName,
                          department: item.dept,
                          designation: item.desig
                        })}
                        className="px-2.5 py-1 text-[11px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-600 hover:text-white border border-indigo-200 rounded-lg transition-colors"
                      >
                        Shift
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEmpDetailDayModalOpen(false);
                          openEmployeeFallbackCalendar(item.emp);
                        }}
                        className="px-2.5 py-1 text-[11px] font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
                      >
                        Calendar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="px-5 py-3 border-t border-slate-100 bg-white flex justify-end">
              <button
                type="button"
                onClick={() => setEmpDetailDayModalOpen(false)}
                className="px-4 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      );
    })()}
  </div>
) : (
            <div className="p-4 space-y-4">
              {/* Header + Time-of-Day Slot + Smart Filters (>10 Dept -> Shift Type) */}
              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      <FaUsers className="text-indigo-600" />
                      <span>Employee Shift &amp; Week-Off Directory</span>
                    </h4>
                    <span className="px-2 py-0.5 text-[11px] font-bold bg-indigo-100 text-indigo-700 rounded-full border border-indigo-200">
                      {empDetailFilteredEmployees.length} of {empDetailSlotEmployees.length} Employees
                    </span>
                    <span className="px-2 py-0.5 text-[10px] font-semibold bg-white text-slate-600 rounded-full border border-slate-200">
                      {empDetailItemsPerPage} / page
                    </span>
                    <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200 ml-1">
                      <button
                        type="button"
                        onClick={() => setEmpDetailSubView('calendar')}
                        className="px-2 py-0.5 text-[10px] font-bold rounded text-slate-600 hover:text-slate-900"
                      >
                        Calendar
                      </button>
                      <button
                        type="button"
                        onClick={() => setEmpDetailSubView('list')}
                        className="px-2 py-0.5 text-[10px] font-bold rounded bg-white text-indigo-700 shadow-2xs"
                      >
                        Directory
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative min-w-[200px]">
                      <FaSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-[10px]" />
                      <input
                        type="text"
                        placeholder="Search name, ID, shift, week-off..."
                        value={empDetailSearch}
                        onChange={(e) => {
                          setEmpDetailSearch(e.target.value);
                          setEmpDetailPage(1);
                        }}
                        className="w-full pl-7 pr-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    {empDetailSlotEmployees.length > 10 && (
                      <>
                        <select
                          value={empDetailDept}
                          onChange={(e) => {
                            setEmpDetailDept(e.target.value);
                            setEmpDetailShift('');
                            setEmpDetailPage(1);
                          }}
                          className="px-2.5 py-1.5 text-xs font-semibold border border-indigo-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
                          title="10+ Employees: Select Department"
                        >
                          <option value="">All Departments ({empDetailSlotEmployees.length})</option>
                          {empDetailSlotDepartments.map((dept) => (
                            <option key={dept} value={dept}>
                              {dept} ({empDetailDeptCounts[dept] || 0})
                            </option>
                          ))}
                        </select>

                        <select
                          value={empDetailShift}
                          onChange={(e) => {
                            setEmpDetailShift(e.target.value);
                            setEmpDetailPage(1);
                          }}
                          className="px-2.5 py-1.5 text-xs font-semibold border border-emerald-300 rounded-lg bg-white text-slate-700 focus:outline-none focus:border-emerald-500"
                          title="Filter by Shift Type"
                        >
                          <option value="">All Shift Types</option>
                          {empDetailShiftOptions.shifts.map((s) => (
                            <option key={s.shiftType} value={s.shiftType}>
                              Shift {s.shiftType} — {s.shiftName} ({s.count})
                            </option>
                          ))}
                          {empDetailShiftOptions.unassignedCount > 0 && (
                            <option value="__UNASSIGNED__">
                              Unassigned Shift ({empDetailShiftOptions.unassignedCount})
                            </option>
                          )}
                        </select>
                      </>
                    )}

                    {(empDetailSearch || empDetailDept || empDetailShift) && (
                      <button
                        type="button"
                        onClick={() => {
                          setEmpDetailSearch('');
                          setEmpDetailDept('');
                          setEmpDetailShift('');
                          setEmpDetailPage(1);
                        }}
                        className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>

                {/* Time-of-Day Slot Selector (Morning / Afternoon / Evening / Night / All) */}
                <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-slate-200/80">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 mr-1 flex items-center gap-1">
                    <FiClock className="text-[10px] text-indigo-600" /> Shift Time:
                  </span>
                  {SHIFT_TIME_SLOTS.map((slot) => {
                    const isActive = empDetailTimeSlot === slot.id;
                    const isLiveSlot = getCurrentDayTimeSlot() === slot.id;
                    const slotCount = empDetailTimeSlotData.counts[slot.id] ?? 0;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => {
                          setEmpDetailTimeSlot(slot.id);
                          setEmpDetailDept('');
                          setEmpDetailShift('');
                          setEmpDetailPage(1);
                        }}
                        title={`${slot.label} (${slot.range})`}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold rounded-full border transition-all ${
                          isActive
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                        }`}
                      >
                        <span>{slot.icon}</span>
                        <span>{slot.label}</span>
                        <span
                          className={`px-1.5 py-0.2 text-[10px] rounded-full ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {slotCount}
                        </span>
                        {isLiveSlot && (
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isActive ? 'bg-emerald-300' : 'bg-emerald-500'
                            }`}
                            title="Current time window"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Department Quick Pills when > 10 employees in active time slot */}
                {empDetailSlotEmployees.length > 10 && empDetailSlotDepartments.length > 0 && (
                  <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-slate-200/80">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 mr-1 flex items-center gap-1">
                      <FaBuilding className="text-[10px]" /> Department ({empDetailSlotDepartments.length}):
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEmpDetailDept('');
                        setEmpDetailShift('');
                        setEmpDetailPage(1);
                      }}
                      className={`px-2 py-0.5 text-[11px] font-bold rounded-full border transition-colors ${
                        !empDetailDept
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
                      }`}
                    >
                      All ({empDetailSlotEmployees.length})
                    </button>
                    {empDetailSlotDepartments.map((dept) => (
                      <button
                        key={dept}
                        type="button"
                        onClick={() => {
                          setEmpDetailDept(empDetailDept === dept ? '' : dept);
                          setEmpDetailShift('');
                          setEmpDetailPage(1);
                        }}
                        className={`px-2 py-0.5 text-[11px] font-semibold rounded-full border transition-colors ${
                          empDetailDept === dept
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                        }`}
                      >
                        {dept} ({empDetailDeptCounts[dept] || 0})
                      </button>
                    ))}
                  </div>
                )}

                {/* Shift Type Quick Pills when > 10 employees in active time slot */}
                {empDetailSlotEmployees.length > 10 && empDetailShiftOptions.shifts.length > 0 && (
                  <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-slate-200/80">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 mr-1 flex items-center gap-1">
                      <FiClock className="text-[10px]" /> Shift Type:
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEmpDetailShift('');
                        setEmpDetailPage(1);
                      }}
                      className={`px-2 py-0.5 text-[11px] font-bold rounded-full border transition-colors ${
                        !empDetailShift
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300'
                      }`}
                    >
                      All Shifts
                    </button>
                    {empDetailShiftOptions.shifts.map((s) => (
                      <button
                        key={s.shiftType}
                        type="button"
                        onClick={() => {
                          setEmpDetailShift(empDetailShift === s.shiftType ? '' : s.shiftType);
                          setEmpDetailPage(1);
                        }}
                        className={`px-2 py-0.5 text-[11px] font-semibold rounded-full border transition-colors ${
                          empDetailShift === s.shiftType
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white text-emerald-800 border-emerald-200 hover:bg-emerald-50'
                        }`}
                        title={`${s.shiftName} (${s.timeRange})`}
                      >
                        Shift {s.shiftType} ({s.count})
                      </button>
                    ))}
                    {empDetailShiftOptions.unassignedCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setEmpDetailShift(empDetailShift === '__UNASSIGNED__' ? '' : '__UNASSIGNED__');
                          setEmpDetailPage(1);
                        }}
                        className={`px-2 py-0.5 text-[11px] font-semibold rounded-full border transition-colors ${
                          empDetailShift === '__UNASSIGNED__'
                            ? 'bg-amber-600 text-white border-amber-600'
                            : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                        }`}
                      >
                        Unassigned ({empDetailShiftOptions.unassignedCount})
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Employee Details + Shift + Week-Off Table */}
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-sm text-left border-collapse">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-3 whitespace-nowrap text-gray-800">Employee Details</th>
                      <th className="px-4 py-3 whitespace-nowrap text-gray-800">Department</th>
                      <th className="px-4 py-3 whitespace-nowrap text-gray-800">Shift &amp; Work Type</th>
                      <th className="px-4 py-3 whitespace-nowrap text-gray-800">Week-Off Policy &amp; Days</th>
                      <th className="px-4 py-3 text-right whitespace-nowrap text-gray-800">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {paginatedEmpDetailEmployees.length > 0 ? paginatedEmpDetailEmployees.map((emp, idx) => {
                      const empIdStr = String(emp.employeeId || emp._id || '').trim();
                      const empName = emp.name || emp.employeeName || 'Unknown';
                      const dept = emp.department || '-';
                      const desig = emp.designation || emp.role || '-';
                      const avatarClass = AVATAR_COLORS[(empDetailStartIdx + idx) % AVATAR_COLORS.length];
                      const currentMonthStr = selectedMonth && selectedMonth !== 'all'
                        ? selectedMonth
                        : empDetailMonth;
                      const shiftBundle = getEmployeeShiftBundle(emp, currentMonthStr);
                      const woRule = getEmployeeWeekOffRecord(emp);
                      const workMap = getEmployeeMonthWorkMap(emp, currentMonthStr);
                      const uniqueWorkList = Array.from(
                        new Map(Object.values(workMap).map((w) => [w.workCode, w])).values()
                      );
                      const isWeekly = !woRule || (woRule.selectionMode || 'weekly') === 'weekly';

                      return (
                        <tr key={empIdStr} className="hover:bg-indigo-50/25 transition-colors">
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="flex items-center gap-3">
                              <span className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-extrabold flex-shrink-0 ${avatarClass}`}>
                                {getInitials(empName)}
                              </span>
                              <div className="min-w-0">
                                <div className="font-bold text-slate-900 text-xs">{empName}</div>
                                <div className="text-[11px] text-slate-500 font-medium">
                                  ID: <span className="font-semibold text-slate-700">{emp.employeeId || '-'}</span> • {desig}
                                </div>
                                {(emp.email || emp.phone || emp.mobile) && (
                                  <div className="text-[10px] text-slate-400">
                                    {emp.email || emp.phone || emp.mobile}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                              {dept}
                            </span>
                          </td>

                          <td className="px-4 py-3">
                            <div className="space-y-1">
                              {shiftBundle.baseShiftType ? (
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    Shift {shiftBundle.baseShiftType}
                                  </span>
                                  <span className="text-xs font-bold text-slate-800">
                                    {shiftBundle.baseShiftName}
                                  </span>
                                  {shiftBundle.assignmentMode === 'weekly' && (
                                    <span className="px-1.5 py-0.5 text-[9px] font-bold bg-purple-100 text-purple-700 rounded">
                                      Week-Wise
                                    </span>
                                  )}
                                  {shiftBundle.assignmentMode === 'monthly' && (
                                    <span className="px-1.5 py-0.5 text-[9px] font-bold bg-blue-100 text-blue-700 rounded">
                                      Monthly
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <span className="inline-flex px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                                  No Shift Assigned
                                </span>
                              )}

                              {shiftBundle.baseShiftType && (
                                <div className="text-[11px] text-slate-500 font-medium">
                                  {shiftBundle.baseTimeRange}
                                </div>
                              )}

                              {uniqueWorkList.length > 0 && (
                                <div className="flex flex-wrap gap-1 pt-0.5">
                                  {uniqueWorkList.map((wt) => (
                                    <span
                                      key={wt.workCode}
                                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200"
                                    >
                                      {wt.workCode} — {wt.workName}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </td>

                          <td className="px-4 py-3">
                            {woRule ? (
                              <div className="space-y-1.5">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span
                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                      isWeekly
                                        ? 'bg-orange-50 text-orange-700 border-orange-200'
                                        : 'bg-purple-50 text-purple-700 border-purple-200'
                                    }`}
                                  >
                                    {isWeekly ? <FiRepeat className="text-[9px]" /> : <FiGrid className="text-[9px]" />}
                                    {isWeekly ? 'Weekly' : 'Week-wise'}
                                  </span>
                                  {woRule.selectAllEmployees && (
                                    <span className="px-1.5 py-0.5 text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-200 rounded">
                                      All Company Rule
                                    </span>
                                  )}
                                  {Array.isArray(woRule.selectedMonths) && woRule.selectedMonths.length > 0 && (
                                    <span className="px-1.5 py-0.5 text-[9px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 rounded">
                                      {woRule.selectedMonths.map((m) => formatMonthLabel(m)).join(', ')}
                                    </span>
                                  )}
                                </div>
                                <div className="flex flex-wrap gap-1">
                                  {isWeekly
                                    ? (woRule.weekOffDays || ['Sunday']).map((d) => (
                                        <span key={d} className="px-2 py-0.5 text-[10px] font-bold bg-orange-600 text-white rounded">
                                          Every {d.slice(0, 3)}
                                        </span>
                                      ))
                                    : (woRule.weekwiseSelection || []).map((item, i) => (
                                        <span key={i} className="px-1.5 py-0.5 text-[10px] font-bold bg-orange-600 text-white rounded">
                                          W{item.week}-{item.day.slice(0, 3)}
                                        </span>
                                      ))}
                                </div>
                              </div>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200 rounded">
                                Default ({emp.weekOffDay || 'Sunday'})
                              </span>
                            )}
                          </td>

                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEmployeeShiftModal({ employeeId: empIdStr, employeeName: empName, department: dept, designation: desig })}
                                className="px-2 py-1 text-[11px] font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-600 hover:text-white border border-indigo-200 rounded-lg transition-colors"
                                title="Edit Shift"
                              >
                                <FaEdit className="inline mr-1 text-[10px]" />Shift
                              </button>
                              <button
                                type="button"
                                onClick={() => openEmployeeFallbackCalendar(emp)}
                                className="px-2 py-1 text-[11px] font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
                                title="View Calendar"
                              >
                                <FaEye className="inline mr-1 text-[10px]" />Calendar
                              </button>
                              {woRule && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleEditWeekOff(woRule)}
                                    className="p-1.5 text-emerald-600 bg-emerald-50 hover:bg-emerald-600 hover:text-white border border-emerald-200 rounded-lg transition-colors"
                                    title="Edit Week-Off Policy"
                                  >
                                    <FaEdit className="text-[11px]" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteWeekOff(woRule._id)}
                                    className="p-1.5 text-rose-600 bg-rose-50 hover:bg-rose-600 hover:text-white border border-rose-200 rounded-lg transition-colors"
                                    title="Delete Week-Off Policy"
                                  >
                                    <FaTrash className="text-[11px]" />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    }) : (
                      <tr>
                        <td colSpan="5" className="px-5 py-10 text-center text-slate-400 text-xs font-medium">
                          No employees found matching your selected filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {(((viewMode === 'calendar' || viewMode === 'roster') && filteredRosterEmployees.length > 0) || (viewMode === 'employees' && empDetailSubView === 'list' && empDetailFilteredEmployees.length > 0)) && (() => {
            const isRoster = viewMode === 'roster';
            const isEmpDetail = viewMode === 'employees';
            const activeCount = isEmpDetail ? empDetailFilteredEmployees.length : filteredRosterEmployees.length;
            const activePerPage = isRoster ? rosterItemsPerPage : (isEmpDetail ? empDetailItemsPerPage : itemsPerPage);
            const activeTotalPages = isRoster ? rosterTotalPages : (isEmpDetail ? empDetailTotalPages : calendarTotalPages);
            const activePage = Math.min(
              isRoster ? safeRosterPage : (isEmpDetail ? safeEmpDetailPage : currentPage),
              activeTotalPages
            );
            const activeStart = (activePage - 1) * activePerPage;
            const activeUnit = 'employees';
            const setActivePage = (p) => (isRoster ? setRosterPage(p) : isEmpDetail ? setEmpDetailPage(p) : setCurrentPage(p));

            const pageNums = [];
            if (activeTotalPages <= 5) {
              for (let i = 1; i <= activeTotalPages; i++) pageNums.push(i);
            } else if (activePage <= 3) {
              pageNums.push(1, 2, 3, 4, "...", activeTotalPages);
            } else if (activePage >= activeTotalPages - 2) {
              pageNums.push(1, "...", activeTotalPages - 3, activeTotalPages - 2, activeTotalPages - 1, activeTotalPages);
            } else {
              pageNums.push(1, "...", activePage - 1, activePage, activePage + 1, "...", activeTotalPages);
            }

            return (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 border-t border-gray-200">
                <div className="flex items-center gap-3 text-xs text-gray-600">
                  <div className="flex items-center gap-1.5">
                    <span>Show</span>
                    <select
                      value={activePerPage}
                      onChange={(e) => {
                        if (isRoster) {
                          setRosterItemsPerPage(parseInt(e.target.value, 10));
                          setRosterPage(1);
                        } else if (isEmpDetail) {
                          setEmpDetailItemsPerPage(parseInt(e.target.value, 10));
                          setEmpDetailPage(1);
                        } else {
                          handleItemsPerPageChange(e);
                        }
                      }}
                      className="p-1 border border-gray-300 rounded-md bg-white text-gray-700 focus:outline-none"
                    >
                      <option value={5}>5</option>
                      <option value={10}>10</option>
                      <option value={20}>20</option>
                      <option value={50}>50</option>
                    </select>
                    <span>entries</span>
                  </div>
                  <div className="text-xs text-gray-500 font-medium">
                    Showing <strong className="text-gray-800">{activeStart + 1} - {Math.min(activeStart + activePerPage, activeCount)}</strong> of{" "}
                    <strong className="text-gray-800">{activeCount}</strong> {activeUnit}
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => activePage > 1 && setActivePage(activePage - 1)}
                    disabled={activePage === 1}
                    className={`px-2.5 py-1 text-xs font-semibold border rounded-lg transition-all ${
                      activePage === 1
                        ? "text-gray-400 bg-gray-100 border-gray-200 cursor-not-allowed"
                        : "text-gray-700 bg-white hover:bg-gray-50 border-gray-300 shadow-2xs"
                    }`}
                  >
                    Prev
                  </button>

                  {pageNums.map((page, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => typeof page === 'number' ? setActivePage(page) : null}
                      disabled={page === "..."}
                      className={`px-3 py-1 text-xs font-semibold border rounded-lg transition-all min-w-[32px] ${
                        page === "..."
                          ? "text-gray-400 bg-transparent border-transparent cursor-default"
                          : activePage === page
                            ? "text-white bg-indigo-600 border-indigo-600 shadow-2xs"
                            : "text-gray-700 bg-white hover:bg-gray-50 border-gray-300"
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => activePage < activeTotalPages && setActivePage(activePage + 1)}
                    disabled={activePage === activeTotalPages}
                    className={`px-2.5 py-1 text-xs font-semibold border rounded-lg transition-all ${
                      activePage === activeTotalPages
                        ? "text-gray-400 bg-gray-100 border-gray-200 cursor-not-allowed"
                        : "text-gray-700 bg-white hover:bg-gray-50 border-gray-300 shadow-2xs"
                    }`}
                  >
                    Next
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      </main>

      {activeCalendarModal.isOpen && activeCalendarModal.record && (
        <FullCalendarModal
          record={activeCalendarModal.record}
          initialMonth={activeCalendarModal.month}
          initialEmpObjectId={activeCalendarModal.empObjectId}
          onClose={closeCalendarModal}
          calculateDatesFn={calculateDatesFromPattern}
          formatMonthLabel={formatMonthLabel}
          workAssignments={workAssignments}
          employeeMap={employeeMap}
          allEmployees={allEmployees}
          getEmployeeShiftBundle={getEmployeeShiftBundle}
        />
      )}

      {showWeekOffModal && (() => {
        const activeEmployees = allEmployees.filter(emp => !isEmployeeHidden(emp));
        const searchLower = weekOffEmpSearch.toLowerCase();
        const filteredEmpList = weekOffEmpSearch || modalDepartmentFilter
          ? activeEmployees.filter(emp => {
              const matchesSearch = !weekOffEmpSearch ||
                (emp.name || emp.employeeName || '').toLowerCase().includes(searchLower) ||
                (emp.employeeId || '').toLowerCase().includes(searchLower);
              const matchesDept = !modalDepartmentFilter || emp.department === modalDepartmentFilter;
              return matchesSearch && matchesDept;
            })
          : activeEmployees;

        const modalPreviewMonth = (weekOffForm.selectedMonths && weekOffForm.selectedMonths.length > 0)
          ? weekOffForm.selectedMonths[0]
          : (assignableMonths[0] || null);

        const tempRecord = {
          selectionMode: weekOffForm.selectionMode,
          weekOffDays: weekOffForm.weekOffDays,
          weekwiseSelection: weekOffForm.weekwiseSelection,
          selectedMonths: weekOffForm.selectedMonths,
          specificDates: weekOffForm.specificDates
        };
        const modalCalculatedDates = calculateDatesFromPattern(tempRecord, modalPreviewMonth);
        const modalWorkSchedule = modalPreviewMonth
          ? buildMonthWorkSchedule({
              monthStr: modalPreviewMonth,
              calculatedDates: modalCalculatedDates,
              overrideWeekWorkTypes: weekOffForm.weekWorkTypes,
              workTypesList: workTypes
            })
          : null;

        return (
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto"
            onClick={() => setShowWeekOffModal(false)}
          >
            <div
              className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-gray-200"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 sm:px-6 sm:py-4 border-b border-gray-200 bg-gradient-to-r from-indigo-50/80 via-purple-50/40 to-blue-50/60 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-200">
                    <FaCalendarTimes className="text-lg" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-gray-900 leading-tight">
                      {editingRecordId ? 'Update Week-Off Policy' : 'Set Week-Off Policy'}
                    </h3>
                    <p className="text-xs text-gray-500">
                      {editingRecordId
                        ? 'Modify existing automated weekly or alternating week-wise days off'
                        : 'Configure automated weekly or alternating week-wise days off'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowWeekOffModal(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-full bg-white/80 hover:bg-red-50 hover:text-red-600 text-gray-400 border border-gray-200 transition-colors shadow-2xs"
                  aria-label="Close"
                >
                  <FaTimes className="text-sm" />
                </button>
              </div>

              <div className="grid grid-cols-4 border-b border-gray-200 bg-gray-50/60 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setModalActiveTab(1)}
                  className={`py-2.5 px-2 flex items-center justify-center gap-1.5 border-b-2 transition-all ${
                    modalActiveTab === 1
                      ? 'border-indigo-600 text-indigo-700 bg-white font-bold'
                      : 'border-transparent text-gray-500 hover:text-gray-800'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold bg-indigo-100 text-indigo-700">
                    1
                  </span>
                  <span>Employees</span>
                </button>

                <button
                  type="button"
                  onClick={() => setModalActiveTab(2)}
                  className={`py-2.5 px-2 flex items-center justify-center gap-1.5 border-b-2 transition-all ${
                    modalActiveTab === 2
                      ? 'border-indigo-600 text-indigo-700 bg-white font-bold'
                      : 'border-transparent text-gray-500 hover:text-gray-800'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold bg-indigo-100 text-indigo-700">
                    2
                  </span>
                  <span>Shift</span>
                </button>

                <button
                  type="button"
                  onClick={() => setModalActiveTab(3)}
                  className={`py-2.5 px-2 flex items-center justify-center gap-1.5 border-b-2 transition-all ${
                    modalActiveTab === 3
                      ? 'border-indigo-600 text-indigo-700 bg-white font-bold'
                      : 'border-transparent text-gray-500 hover:text-gray-800'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold bg-indigo-100 text-indigo-700">
                    3
                  </span>
                  <span>Week-Off</span>
                </button>

                <button
                  type="button"
                  onClick={() => setModalActiveTab(4)}
                  className={`py-2.5 px-2 flex items-center justify-center gap-1.5 border-b-2 transition-all ${
                    modalActiveTab === 4
                      ? 'border-indigo-600 text-indigo-700 bg-white font-bold'
                      : 'border-transparent text-gray-500 hover:text-gray-800'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold bg-indigo-100 text-indigo-700">
                    4
                  </span>
                  <span>Work Type</span>
                </button>
              </div>

              <form onSubmit={handleSaveWeekOff} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">

                {error && (
                  <div className="flex items-center justify-between p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs font-semibold">
                    <div className="flex items-center gap-2">
                      <FiAlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                      <span>{error}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setError('')}
                      className="text-red-500 hover:text-red-700 p-1 rounded-md"
                    >
                      <FaTimes className="w-3 h-3" />
                    </button>
                  </div>
                )}

                {modalActiveTab === 1 && (
                  <div className="space-y-3.5">
                    {/* <div className="p-3 bg-gradient-to-r from-indigo-50/70 to-blue-50/70 border border-indigo-200 rounded-xl flex items-center justify-between cursor-pointer hover:border-indigo-300 transition-colors">
                      <label htmlFor="selectAllEmployeesModal" className="flex items-center gap-2.5 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          id="selectAllEmployeesModal"
                          checked={weekOffForm.selectAllEmployees}
                          onChange={(e) => {
                            const isChecked = e.target.checked;
                            setWeekOffForm(prev => ({
                              ...prev,
                              selectAllEmployees: isChecked,
                              selectedEmployees: isChecked ? [] : prev.selectedEmployees
                            }));
                          }}
                          className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 cursor-pointer"
                        />
                        <div>
                          <span className="text-xs font-bold text-indigo-900 block">Apply to All Company Employees</span>
                          <span className="text-[11px] text-indigo-600">Universal rule covering all active staff members</span>
                        </div>
                      </label>
                      <span className="text-lg">🌟</span>
                    </div> */}

                    {!weekOffForm.selectAllEmployees && (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div className="relative">
                            <FaSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
                            <input
                              type="text"
                              placeholder="Search employee name or ID..."
                              value={weekOffEmpSearch}
                              onChange={(e) => setWeekOffEmpSearch(e.target.value)}
                              className="w-full pl-7 pr-3 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
                            />
                          </div>
                          <div>
                            <select
                              value={modalDepartmentFilter}
                              onChange={(e) => setModalDepartmentFilter(e.target.value)}
                              className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white text-gray-700"
                            >
                              <option value="">All Departments</option>
                              {uniqueDepartments.map(dept => (
                                <option key={dept} value={dept}>{dept}</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {weekOffForm.selectedEmployees.length > 0 && (
                          <div className="p-2.5 bg-gray-50 border border-gray-200 rounded-xl">
                            <div className="flex items-center justify-between text-xs text-gray-600 mb-1.5">
                              <span>Selected: <strong>{weekOffForm.selectedEmployees.length}</strong> employee(s)</span>
                              <button
                                type="button"
                                onClick={() => setWeekOffForm(prev => ({ ...prev, selectedEmployees: [] }))}
                                className="text-[11px] text-red-600 hover:underline"
                              >
                                Clear All
                              </button>
                            </div>
                            <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto">
                              {weekOffForm.selectedEmployees.map(emp => (
                                <span
                                  key={emp.employeeId}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-full"
                                >
                                  {emp.employeeName}
                                  <button
                                    type="button"
                                    onClick={() => setWeekOffForm(prev => ({
                                      ...prev,
                                      selectedEmployees: prev.selectedEmployees.filter(e => e.employeeId !== emp.employeeId)
                                    }))}
                                    className="text-indigo-400 hover:text-indigo-700 ml-0.5"
                                  >
                                    <FaTimes className="text-[9px]" />
                                  </button>
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* ✅ Bulk selection bar */}
                        <div className="flex items-center justify-between px-2.5 py-1.5 bg-indigo-50/60 border border-indigo-200 rounded-lg mb-1.5">
                          <span className="text-[11px] font-semibold text-indigo-900">
                            {filteredEmpList.length} shown
                            {modalDepartmentFilter && ` · ${modalDepartmentFilter}`}
                            {weekOffEmpSearch && ` · "${weekOffEmpSearch}"`}
                          </span>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setWeekOffForm(prev => {
                                  const map = new Map(prev.selectedEmployees.map(e => [String(e.employeeId), e]));
                                  filteredEmpList.forEach(emp => {
                                    const id = String(emp.employeeId || emp._id);
                                    if (!map.has(id)) {
                                      map.set(id, {
                                        employeeId: id,
                                        employeeName: emp.name || emp.employeeName || 'Unknown'
                                      });
                                    }
                                  });
                                  return { ...prev, selectedEmployees: Array.from(map.values()) };
                                });
                              }}
                              className="px-2 py-1 text-[11px] font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded transition-colors"
                            >
                              Select All ({filteredEmpList.length})
                            </button>
                            {/* <button
                              type="button"
                              onClick={() => {
                                const filteredIds = new Set(
                                  filteredEmpList.map(e => String(e.employeeId || e._id))
                                );
                                setWeekOffForm(prev => ({
                                  ...prev,
                                  selectedEmployees: prev.selectedEmployees.filter(
                                    e => !filteredIds.has(String(e.employeeId))
                                  )
                                }));
                              }}
                              className="px-2 py-1 text-[11px] font-bold text-gray-700 bg-white border border-gray-300 hover:bg-gray-100 rounded transition-colors"
                            >
                              Deselect Visible
                            </button> */}
                          </div>
                        </div>

                        <div className="border border-gray-200 rounded-xl overflow-hidden max-h-52 overflow-y-auto divide-y divide-gray-100 bg-white">
                          {filteredEmpList.length === 0 ? (
                            <div className="p-6 text-center text-xs text-gray-400">
                              No active employees found matching query
                            </div>
                          ) : (
                            filteredEmpList.map(emp => {
                              const empId = String(emp.employeeId || emp._id);
                              const empName = emp.name || emp.employeeName || 'Unknown';
                              const isSelected = weekOffForm.selectedEmployees.some(e => String(e.employeeId) === empId);

                              return (
                                <label
                                  key={empId}
                                  className={`flex items-center gap-2.5 px-3 py-2 cursor-pointer transition-colors ${
                                    isSelected ? 'bg-indigo-50/70' : 'hover:bg-gray-50'
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={(e) => {
                                      const checked = e.target.checked;
                                      setWeekOffForm(prev => ({
                                        ...prev,
                                        selectedEmployees: checked
                                          ? [...prev.selectedEmployees, { employeeId: empId, employeeName: empName }]
                                          : prev.selectedEmployees.filter(i => String(i.employeeId) !== empId)
                                      }));
                                    }}
                                    className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                                  />
                                  <div className="flex-1 min-w-0">
                                    <span className="text-xs font-semibold text-gray-800 block truncate">{empName}</span>
                                    <span className="text-[10px] text-gray-500 block truncate">
                                      ID: {emp.employeeId || '-'} • {emp.department || 'No Dept'}
                                    </span>
                                  </div>
                                  {isSelected && <FaCheck className="text-indigo-600 text-xs flex-shrink-0" />}
                                </label>
                              );
                            })
                          )}
                        </div>
                      </>
                    )}
                  </div>
                )}

                {modalActiveTab === 2 && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl">
                      <div>
                        <p className="text-xs font-bold text-indigo-900">
                          Assign Shift with Policy (Optional)
                        </p>
                        <p className="text-[11px] text-indigo-700/80">
                          Assign monthly or week-wise (W1–W5) shifts alongside this policy, or create a new shift right here.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const nextState = !showCreateShiftInWeekOff;
                          setShowCreateShiftInWeekOff(nextState);
                          setShiftCreateMsg({ type: '', text: '' });
                          if (nextState && !newShiftForm.shiftType) {
                            setNewShiftForm(prev => ({ ...prev, shiftType: getNextAvailableShiftType() }));
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-2xs transition-colors"
                      >
                        <FaPlus className="text-[10px]" />
                        <span>{showCreateShiftInWeekOff ? 'Close Create' : 'Create Shift'}</span>
                      </button>
                    </div>

                    {shiftCreateMsg.text && (
                      <div
                        className={`p-2.5 rounded-lg border text-xs font-semibold flex items-center gap-2 ${
                          shiftCreateMsg.type === 'success'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-red-50 border-red-200 text-red-700'
                        }`}
                      >
                        {shiftCreateMsg.type === 'success' ? (
                          <FiCheckCircle className="text-emerald-600 flex-shrink-0" />
                        ) : (
                          <FiAlertCircle className="text-red-600 flex-shrink-0" />
                        )}
                        <span>{shiftCreateMsg.text}</span>
                      </div>
                    )}

                    {showCreateShiftInWeekOff && (
                      <div className="p-3.5 bg-slate-50 border border-indigo-200 rounded-xl space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-800">Create New Master Shift</span>
                          <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-indigo-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={newShiftForm.isBrakeShift}
                              onChange={(e) => setNewShiftForm(prev => ({
                                ...prev,
                                isBrakeShift: e.target.checked,
                                shiftCategory: e.target.checked ? 'Brake' : 'Regular'
                              }))}
                              className="w-3.5 h-3.5 text-indigo-600 rounded"
                            />
                            <span>Brake Shift (Split Timing)</span>
                          </label>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-600 mb-1 uppercase">
                              Shift Code *
                            </label>
                            <input
                              type="text"
                              value={newShiftForm.shiftType}
                              onChange={(e) => setNewShiftForm(prev => ({ ...prev, shiftType: e.target.value.toUpperCase() }))}
                              placeholder="e.g. G"
                              maxLength={6}
                              className="w-full px-2.5 py-1.5 text-xs font-bold border border-slate-300 rounded-lg bg-white uppercase focus:outline-none focus:border-indigo-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-600 mb-1 uppercase">
                              Shift Name *
                            </label>
                            <input
                              type="text"
                              value={newShiftForm.shiftName}
                              onChange={(e) => setNewShiftForm(prev => ({ ...prev, shiftName: e.target.value }))}
                              placeholder="e.g. General Morning"
                              className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-indigo-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-600 mb-1 uppercase">
                              Category
                            </label>
                            <select
                              value={newShiftForm.shiftCategory}
                              onChange={(e) => setNewShiftForm(prev => ({ ...prev, shiftCategory: e.target.value }))}
                              className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-indigo-500"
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
                        </div>

                        {newShiftForm.isBrakeShift ? (
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 mb-1">Morning Start</label>
                              <input
                                type="time"
                                value={newShiftForm.morningStart}
                                onChange={(e) => setNewShiftForm(prev => ({ ...prev, morningStart: e.target.value }))}
                                className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 mb-1">Morning End</label>
                              <input
                                type="time"
                                value={newShiftForm.morningEnd}
                                onChange={(e) => setNewShiftForm(prev => ({ ...prev, morningEnd: e.target.value }))}
                                className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 mb-1">Evening Start</label>
                              <input
                                type="time"
                                value={newShiftForm.eveningStart}
                                onChange={(e) => setNewShiftForm(prev => ({ ...prev, eveningStart: e.target.value }))}
                                className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 mb-1">Evening End</label>
                              <input
                                type="time"
                                value={newShiftForm.eveningEnd}
                                onChange={(e) => setNewShiftForm(prev => ({ ...prev, eveningEnd: e.target.value }))}
                                className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                              />
                            </div>
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 gap-2.5">
                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 mb-1">Start Time *</label>
                              <input
                                type="time"
                                value={newShiftForm.startTime}
                                onChange={(e) => setNewShiftForm(prev => ({ ...prev, startTime: e.target.value }))}
                                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-slate-600 mb-1">End Time *</label>
                              <input
                                type="time"
                                value={newShiftForm.endTime}
                                onChange={(e) => setNewShiftForm(prev => ({ ...prev, endTime: e.target.value }))}
                                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                              />
                            </div>
                          </div>
                        )}

                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setShowCreateShiftInWeekOff(false)}
                            className="px-3 py-1.5 text-xs font-semibold text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={creatingShift}
                            onClick={() => handleCreateMasterShift('weekoff')}
                            className="px-3.5 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg disabled:opacity-50"
                          >
                            {creatingShift ? 'Creating...' : 'Save Shift'}
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'none', label: 'Keep Existing', desc: 'Skip shift changes' },
                        { id: 'monthly', label: 'Monthly Shift', desc: 'Single shift for selected months' },
                        { id: 'weekly', label: 'Week-Wise Shift', desc: 'Different shift per week (W1–W5)' }
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setWeekOffForm(prev => ({ ...prev, shiftAssignMode: opt.id }))}
                          className={`p-2.5 rounded-xl border text-left transition-all ${
                            weekOffForm.shiftAssignMode === opt.id
                              ? 'bg-indigo-50 border-indigo-500 ring-1 ring-indigo-500/30'
                              : 'bg-white border-gray-200 hover:border-indigo-300'
                          }`}
                        >
                          <div className={`text-xs font-bold ${weekOffForm.shiftAssignMode === opt.id ? 'text-indigo-800' : 'text-gray-800'}`}>
                            {opt.label}
                          </div>
                          <div className="text-[10px] text-gray-500 mt-0.5">{opt.desc}</div>
                        </button>
                      ))}
                    </div>

                    {weekOffForm.shiftAssignMode === 'monthly' && (
                      <div className="p-3.5 bg-white border border-gray-200 rounded-xl space-y-2.5">
                        <label className="block text-xs font-bold text-gray-700">
                          Select Monthly Shift (Applied for Target Months selected in Week-Off step)
                        </label>
                        <select
                          value={weekOffForm.monthlyShiftType}
                          onChange={(e) => setWeekOffForm(prev => ({ ...prev, monthlyShiftType: e.target.value }))}
                          className="w-full px-3 py-2 text-xs font-semibold border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-indigo-500"
                        >
                          <option value="">-- Choose Shift --</option>
                          {masterShifts.map((s) => (
                            <option key={s._id} value={s.shiftType}>
                              Shift {s.shiftType} — {s.shiftName} ({s.timeSlots?.[0]?.timeRange || 'No timing'})
                            </option>
                          ))}
                        </select>
                        {weekOffForm.monthlyShiftType && masterShiftMap.get(String(weekOffForm.monthlyShiftType).toUpperCase()) && (() => {
                          const ms = masterShiftMap.get(String(weekOffForm.monthlyShiftType).toUpperCase());
                          return (
                            <div className="flex flex-wrap items-center gap-2 p-2 bg-indigo-50/70 border border-indigo-200 rounded-lg text-[11px]">
                              <span className="font-bold text-indigo-900">Shift {ms.shiftType} — {ms.shiftName}</span>
                              {(ms.timeSlots || []).map((slot, i) => (
                                <span key={slot.slotId || i} className="px-2 py-0.5 bg-white text-indigo-700 border border-indigo-200 rounded font-semibold">
                                  {slot.timeRange}
                                </span>
                              ))}
                            </div>
                          );
                        })()}
                      </div>
                    )}

                    {weekOffForm.shiftAssignMode === 'weekly' && (
                      <div className="p-3.5 bg-white border border-gray-200 rounded-xl space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-gray-100">
                          <span className="text-xs font-bold text-gray-800">Week-Wise Shift Schedule (W1–W5)</span>
                          <div className="flex items-center gap-1.5">
                            <select
                              value={bulkShiftType}
                              onChange={(e) => setBulkShiftType(e.target.value)}
                              className="px-2 py-1 text-[11px] font-semibold border border-gray-300 rounded-lg bg-white"
                            >
                              <option value="">Quick pick shift...</option>
                              {masterShifts.map((s) => (
                                <option key={s._id} value={s.shiftType}>
                                  Shift {s.shiftType} ({s.shiftName})
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              disabled={!bulkShiftType}
                              onClick={() => {
                                if (!bulkShiftType) return;
                                setWeekOffForm(prev => ({
                                  ...prev,
                                  weekShifts: {
                                    1: bulkShiftType,
                                    2: bulkShiftType,
                                    3: bulkShiftType,
                                    4: bulkShiftType,
                                    5: bulkShiftType
                                  }
                                }));
                              }}
                              className="px-2.5 py-1 text-[11px] font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg disabled:opacity-40"
                            >
                              Apply All Weeks
                            </button>
                            <button
                              type="button"
                              onClick={() => setWeekOffForm(prev => ({
                                ...prev,
                                weekShifts: { 1: '', 2: '', 3: '', 4: '', 5: '' }
                              }))}
                              className="px-2 py-1 text-[11px] font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg"
                            >
                              Clear
                            </button>
                          </div>
                        </div>

                        <div className="space-y-2">
                          {WEEK_NUMBERS.map((w) => {
                            const pickedType = weekOffForm.weekShifts[w] || '';
                            const pickedMaster = pickedType ? masterShiftMap.get(String(pickedType).toUpperCase()) : null;
                            return (
                              <div key={w} className="flex flex-wrap items-center justify-between gap-2 p-2 bg-slate-50 border border-slate-200 rounded-lg">
                                <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-md bg-indigo-100 text-indigo-800 text-[11px] font-bold min-w-[68px]">
                                  Week {w}
                                </span>
                                <select
                                  value={pickedType}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setWeekOffForm(prev => ({
                                      ...prev,
                                      weekShifts: { ...prev.weekShifts, [w]: val }
                                    }));
                                  }}
                                  className="flex-1 min-w-[180px] px-2.5 py-1.5 text-xs font-semibold border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-indigo-500"
                                >
                                  <option value="">-- No Change --</option>
                                  {masterShifts.map((s) => (
                                    <option key={s._id} value={s.shiftType}>
                                      Shift {s.shiftType} — {s.shiftName} ({s.timeSlots?.[0]?.timeRange || 'No time'})
                                    </option>
                                  ))}
                                </select>
                                {pickedMaster && (
                                  <span className="text-[10px] font-semibold text-indigo-700 bg-white px-2 py-1 rounded border border-indigo-200">
                                    {pickedMaster.timeSlots?.[0]?.timeRange || 'Configured'}
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {masterShifts.length > 0 && (
                      <div className="p-2.5 bg-gray-50 border border-gray-200 rounded-xl space-y-1.5">
                        <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                          Available Master Shifts ({masterShifts.length})
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {masterShifts.map((s) => (
                            <span
                              key={s._id}
                              className="inline-flex items-center gap-1 px-2 py-0.5 bg-white border border-gray-200 rounded-md text-[10px] font-semibold text-gray-700"
                            >
                              <span className="font-bold text-indigo-700">{s.shiftType}</span>
                              <span>• {s.shiftName}</span>
                              {s.timeSlots?.[0]?.timeRange && (
                                <span className="text-gray-400">({s.timeSlots[0].timeRange})</span>
                              )}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {modalActiveTab === 3 && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                        Pattern Mode
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => handleModeSwitch('weekly')}
                          className={`p-3 rounded-xl border text-left transition-all ${
                            weekOffForm.selectionMode === 'weekly'
                              ? 'border-indigo-600 bg-indigo-50/80 ring-2 ring-indigo-500/20 shadow-xs'
                              : 'border-gray-200 hover:border-gray-300 bg-white'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 font-bold text-xs text-indigo-900">
                            <FiRepeat className="text-indigo-600" />
                            <span>Weekly Pattern</span>
                          </div>
                          <p className="text-[11px] text-gray-500 mt-1">
                            Same days repeat every week (e.g. Every Sunday)
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleModeSwitch('weekwise')}
                          className={`p-3 rounded-xl border text-left transition-all ${
                            weekOffForm.selectionMode === 'weekwise'
                              ? 'border-purple-600 bg-purple-50/80 ring-2 ring-purple-500/20 shadow-xs'
                              : 'border-gray-200 hover:border-gray-300 bg-white'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 font-bold text-xs text-purple-900">
                            <FiGrid className="text-purple-600" />
                            <span>Week-Wise Pattern</span>
                          </div>
                          <p className="text-[11px] text-gray-500 mt-1">
                            Specific weeks (e.g. 2nd &amp; 4th Saturday)
                          </p>
                        </button>
                      </div>
                    </div>

                    {weekOffForm.selectionMode === 'weekly' && (
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                        <label className="block text-xs font-semibold text-slate-700">
                          Select Repeating Days:
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {WEEK_DAYS.map(day => {
                            const isSelected = weekOffForm.weekOffDays.includes(day);
                            return (
                              <button
                                key={day}
                                type="button"
                                onClick={() => toggleWeekOffDay(day)}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                                  isSelected
                                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                                    : 'bg-white text-gray-700 border-gray-300 hover:border-indigo-400 hover:text-indigo-700'
                                }`}
                              >
                                {day}
                              </button>
                            );
                          })}
                        </div>
                        {weekOffForm.weekOffDays.length > 0 && (
                          <p className="text-xs text-indigo-700 font-semibold mt-1">
                            Active: {weekOffForm.weekOffDays.join(', ')}
                          </p>
                        )}
                      </div>
                    )}

                    {weekOffForm.selectionMode === 'weekwise' && (
                      <div className="space-y-3">
                        <div className="p-3 bg-purple-50/70 border border-purple-200 rounded-xl">
                          <p className="text-[11px] font-bold text-purple-900 mb-1.5">
                            ⚡ 1-Click Quick Presets:
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() => applyWeekwisePreset('all-sundays')}
                              className="px-2 py-1 text-[11px] font-semibold bg-white text-purple-700 border border-purple-200 rounded-md hover:bg-purple-100 transition-colors shadow-2xs"
                            >
                              🌟 All Sundays (5 weeks)
                            </button>
                            <button
                              type="button"
                              onClick={() => applyWeekwisePreset('2nd-4th-saturday')}
                              className="px-2 py-1 text-[11px] font-semibold bg-white text-purple-700 border border-purple-200 rounded-md hover:bg-purple-100 transition-colors shadow-2xs"
                            >
                              🌟 2nd &amp; 4th Sat
                            </button>
                            <button
                              type="button"
                              onClick={() => applyWeekwisePreset('sundays-and-2nd-4th-saturday')}
                              className="px-2 py-1 text-[11px] font-semibold bg-white text-purple-700 border border-purple-200 rounded-md hover:bg-purple-100 transition-colors shadow-2xs"
                            >
                              🌟 Sun (5) + 2nd &amp; 4th Sat
                            </button>
                            <button
                              type="button"
                              onClick={() => applyWeekwisePreset('all-sat-sun')}
                              className="px-2 py-1 text-[11px] font-semibold bg-white text-purple-700 border border-purple-200 rounded-md hover:bg-purple-100 transition-colors shadow-2xs"
                            >
                              🌟 All Sat (4) &amp; Sun (5)
                            </button>
                            <button
                              type="button"
                              onClick={() => applyWeekwisePreset('clear')}
                              className="px-2 py-1 text-[11px] font-semibold bg-white text-gray-500 border border-gray-200 rounded-md hover:bg-gray-100 transition-colors"
                            >
                              Clear
                            </button>
                          </div>
                        </div>

                        <div className="p-2.5 bg-gray-50 border border-gray-200 rounded-xl">
                          <p className="text-[10px] text-gray-500 font-semibold mb-1">Toggle day across all weeks:</p>
                          <div className="flex flex-wrap gap-1">
                            {WEEK_DAYS.map(day => {
                              const weeks = getWeeksForDay(day);
                              const allSelected = weeks.every(w =>
                                weekOffForm.weekwiseSelection.some(i => i.week === w && i.day === day)
                              );
                              return (
                                <button
                                  key={`col-${day}`}
                                  type="button"
                                  onClick={() => toggleAllWeeksForDay(day)}
                                  className={`px-2 py-0.5 text-[10px] font-semibold rounded border transition-colors ${
                                    allSelected
                                      ? 'bg-purple-600 text-white border-purple-600'
                                      : 'bg-white text-gray-700 border-gray-300 hover:border-purple-400'
                                  }`}
                                >
                                  All {day.slice(0, 3)} ({weeks.length})
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          {WEEK_NUMBERS.map(week => (
                            <div key={week} className="p-2 border border-gray-200 rounded-lg bg-white flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-gray-700 whitespace-nowrap min-w-[50px]">
                                Week {week}
                              </span>
                              <div className="flex flex-wrap gap-1">
                                {WEEK_DAYS.map(day => {
                                  const availableWeeks = getWeeksForDay(day);
                                  const isAvailable = availableWeeks.includes(week);
                                  if (!isAvailable) {
                                    return (
                                      <span
                                        key={`${week}-${day}`}
                                        className="px-2 py-1 text-[10px] font-bold rounded border bg-gray-50 text-gray-300 border-gray-200 cursor-not-allowed"
                                        title={`Week ${week} ${day} doesn't exist`}
                                      >
                                        {day.slice(0, 3)}
                                      </span>
                                    );
                                  }
                                  const isSelected = weekOffForm.weekwiseSelection.some(
                                    i => i.week === week && i.day === day
                                  );
                                  return (
                                    <button
                                      key={`${week}-${day}`}
                                      type="button"
                                      onClick={() => toggleWeekwiseSelection(week, day)}
                                      className={`px-2 py-1 text-[10px] font-bold rounded border transition-all ${
                                        isSelected
                                          ? 'bg-purple-600 text-white border-purple-600 shadow-2xs'
                                          : 'bg-white text-gray-600 border-gray-300 hover:border-purple-300'
                                      }`}
                                    >
                                      {day.slice(0, 3)}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* ✅ Target Months integrated right inside Week-Off tab */}
                    <div className="p-3.5 bg-indigo-50/50 border border-indigo-200 rounded-xl space-y-2.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div>
                          <label className="block text-xs font-bold text-indigo-950 uppercase">
                            Target Months (Apply Week-Off To)
                          </label>
                          <p className="text-[11px] text-gray-600 mt-0.5">
                            {new Date().getDate() <= 15
                              ? 'Previous month (editable till 15th), current and future months are selectable. Leave empty for all months.'
                              : 'Only current and future months are selectable. Leave empty to apply to all months going forward.'}
                          </p>
                        </div>
                        {weekOffForm.selectedMonths.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setWeekOffForm(prev => ({ ...prev, selectedMonths: [] }))}
                            className="px-2 py-1 text-[10px] font-bold text-indigo-700 bg-white border border-indigo-200 rounded-md hover:bg-indigo-100"
                          >
                            Clear ({weekOffForm.selectedMonths.length})
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-48 overflow-y-auto p-0.5">
                        {assignableMonths.map((m) => {
                          const selected = weekOffForm.selectedMonths.includes(m);
                          const isPast = isPastEditableMonth(m);
                          return (
                            <button
                              key={m}
                              type="button"
                              onClick={() => {
                                setWeekOffForm(prev => ({
                                  ...prev,
                                  selectedMonths: selected
                                    ? prev.selectedMonths.filter(x => x !== m)
                                    : [...prev.selectedMonths, m].sort()
                                }));
                              }}
                              className={`px-2 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                                selected
                                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                                  : isPast
                                  ? 'bg-amber-50 text-amber-800 border-amber-300 hover:border-amber-500'
                                  : 'bg-white text-gray-700 border-gray-300 hover:border-indigo-400'
                              }`}
                              title={isPast ? 'Past month — edit window open till 15th' : ''}
                            >
                              {formatMonthLabel(m)}
                              {isPast ? ' ⏳' : ''}
                            </button>
                          );
                        })}
                      </div>
                      {weekOffForm.selectedMonths.length === 0 && (
                        <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">
                          ⚠️ No months selected → policy applies to <strong>all months going forward</strong>.
                        </p>
                      )}
                    </div>

                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-emerald-900 flex items-center gap-1.5">
                          <FiCheckCircle className="text-emerald-600" />
                          <span>
                            Live Calendar Preview ({modalPreviewMonth ? formatMonthLabel(modalPreviewMonth) : 'No month selected'}):
                          </span>
                        </span>
                        <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-full border border-emerald-200">
                          {modalCalculatedDates.length} Days Off
                        </span>
                      </div>

                      {modalPreviewMonth ? (
                        <div className="flex justify-center">
                          <MiniMonthCalendar
                            monthStr={modalPreviewMonth}
                            calculatedDates={modalCalculatedDates}
                            specificDates={weekOffForm.specificDates}
                            showTitle={true}
                            interactive={false}
                          />
                        </div>
                      ) : (
                        <p className="text-[11px] text-emerald-700 italic">
                          Select a target month above to preview
                        </p>
                      )}
                    </div>

                    {/* Specific dates ad-hoc add */}
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Add Specific Off Date (Optional)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="date"
                          value={weekOffDateInput}
                          onChange={(e) => setWeekOffDateInput(e.target.value)}
                          className="flex-1 px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                        />
                        <button
                          type="button"
                          onClick={addWeekOffDate}
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
                        >
                          Add
                        </button>
                      </div>
                      {weekOffForm.specificDates.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {weekOffForm.specificDates.map(d => (
                            <span
                              key={d}
                              className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] bg-amber-50 text-amber-800 border border-amber-200 rounded-full"
                            >
                              {formatDateLabel(d)}
                              <button
                                type="button"
                                onClick={() => removeWeekOffDate(d)}
                                className="text-amber-600 hover:text-amber-800"
                              >
                                <FaTimes className="text-[9px]" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {modalActiveTab === 4 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div>
                        <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
                          <FiBriefcase className="text-indigo-600" />
                          <span>Select or Create Work Type</span>
                        </h4>
                        <p className="text-[11px] text-gray-500">
                          Assign a work code to each week (W1–W5). Week-off days automatically show <strong>W/O</strong>.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setShowCreateWorkType(prev => !prev);
                          setWorkTypeModalMsg({ type: '', text: '' });
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-2xs transition-colors"
                      >
                        <FaPlus className="text-[9px]" />
                        <span>{showCreateWorkType ? 'Hide Form' : 'Create Work Type'}</span>
                      </button>
                    </div>

                    {workTypeModalMsg.text && (
                      <div className={`p-2.5 rounded-lg text-xs font-semibold border flex items-center justify-between ${
                        workTypeModalMsg.type === 'error'
                          ? 'bg-red-50 text-red-700 border-red-200'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      }`}>
                        <span>{workTypeModalMsg.text}</span>
                        <button
                          type="button"
                          onClick={() => setWorkTypeModalMsg({ type: '', text: '' })}
                          className="ml-2 opacity-70 hover:opacity-100"
                        >
                          <FaTimes className="text-[10px]" />
                        </button>
                      </div>
                    )}

                    {showCreateWorkType && (
                      <div className="p-3.5 bg-indigo-50/70 border border-indigo-200 rounded-xl space-y-2.5">
                        <div className="text-[11px] font-bold text-indigo-900">
                          Create New Work Type
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <div className="sm:col-span-2">
                            <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">
                              Work Name *
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. General Ward"
                              value={newWorkType.workName}
                              onChange={(e) => setNewWorkType(prev => ({ ...prev, workName: e.target.value }))}
                              className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-indigo-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">
                              Work Code *
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. J"
                              value={newWorkType.workCode}
                              onChange={(e) => setNewWorkType(prev => ({ ...prev, workCode: e.target.value.toUpperCase() }))}
                              className="w-full px-2.5 py-1.5 text-xs font-bold uppercase border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-indigo-500"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">
                            Description (Optional)
                          </label>
                          <input
                            type="text"
                            placeholder="Short description..."
                            value={newWorkType.description}
                            onChange={(e) => setNewWorkType(prev => ({ ...prev, description: e.target.value }))}
                            className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setShowCreateWorkType(false)}
                            className="px-2.5 py-1 text-[11px] font-semibold text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={creatingWorkType}
                            onClick={handleCreateWorkType}
                            className="px-3 py-1 text-[11px] font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg disabled:opacity-50"
                          >
                            {creatingWorkType ? 'Creating...' : 'Save Work Type'}
                          </button>
                        </div>
                      </div>
                    )}

                    {workTypes.length > 0 && (
                      <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                        <div className="text-[10px] font-bold text-slate-500 uppercase mb-1.5">
                          Available Work Types ({workTypes.length})
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {workTypes.map((wt) => (
                            <span
                              key={wt._id}
                              className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold bg-white text-slate-700 border border-slate-200 rounded-md"
                              title={wt.description || wt.workName}
                            >
                              <span className="px-1 py-0.2 text-[10px] font-extrabold bg-indigo-600 text-white rounded">
                                {wt.workCode}
                              </span>
                              <span>{wt.workName}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="p-3 bg-indigo-50/50 border border-indigo-200 rounded-xl space-y-2">
                      <div className="text-[11px] font-bold text-indigo-900">
                        Quick Assign to All Weeks (W1 – W5)
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={bulkWorkTypeId}
                          onChange={(e) => setBulkWorkTypeId(e.target.value)}
                          className="flex-1 px-2.5 py-1.5 text-xs font-semibold border border-gray-300 rounded-lg bg-white"
                        >
                          <option value="">-- Select Work Type --</option>
                          {workTypes.map((wt) => (
                            <option key={wt._id} value={wt._id}>
                              {wt.workCode} — {wt.workName}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            if (!bulkWorkTypeId) return;
                            setWeekOffForm(prev => ({
                              ...prev,
                              weekWorkTypes: { 1: bulkWorkTypeId, 2: bulkWorkTypeId, 3: bulkWorkTypeId, 4: bulkWorkTypeId, 5: bulkWorkTypeId }
                            }));
                          }}
                          className="px-3 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg whitespace-nowrap"
                        >
                          Apply All
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setBulkWorkTypeId('');
                            setWeekOffForm(prev => ({
                              ...prev,
                              weekWorkTypes: { 1: '', 2: '', 3: '', 4: '', 5: '' }
                            }));
                          }}
                          className="px-2.5 py-1.5 text-xs font-semibold text-gray-600 bg-white border border-gray-300 hover:bg-gray-100 rounded-lg"
                        >
                          Clear
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-[11px] font-bold text-gray-700 uppercase tracking-wider">
                        Week-Wise Work Type Assignment
                      </div>
                      {WEEK_NUMBERS.map((weekNum) => {
                        const selectedWtId = weekOffForm.weekWorkTypes?.[weekNum] || '';
                        const selectedWt = workTypes.find(w => String(w._id) === String(selectedWtId));
                        return (
                          <div
                            key={weekNum}
                            className="flex items-center justify-between gap-2.5 p-2 bg-white border border-gray-200 rounded-lg"
                          >
                            <span className="text-xs font-bold text-gray-700 min-w-[60px]">
                              Week {weekNum}
                            </span>
                            <select
                              value={selectedWtId}
                              onChange={(e) => {
                                const val = e.target.value;
                                setWeekOffForm(prev => ({
                                  ...prev,
                                  weekWorkTypes: { ...prev.weekWorkTypes, [weekNum]: val }
                                }));
                              }}
                              className="flex-1 px-2.5 py-1.5 text-xs font-medium border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-indigo-500"
                            >
                              <option value="">-- No Work Type --</option>
                              {workTypes.map((wt) => (
                                <option key={wt._id} value={wt._id}>
                                  {wt.workCode} — {wt.workName}
                                </option>
                              ))}
                            </select>
                            <span className={`min-w-[46px] text-center px-2 py-1 text-[10px] font-extrabold rounded border ${
                              selectedWt
                                ? 'bg-indigo-600 text-white border-indigo-600'
                                : 'bg-slate-100 text-slate-400 border-slate-200'
                            }`}>
                              {selectedWt ? selectedWt.workCode : '-'}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 mb-1">
                        Work Remarks (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Monthly duty rotation..."
                        value={weekOffForm.workRemarks}
                        onChange={(e) => setWeekOffForm(prev => ({ ...prev, workRemarks: e.target.value }))}
                        className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    {modalWorkSchedule && (
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-800 flex items-center gap-1.5">
                            <FaBriefcase className="text-indigo-600" />
                            <span>Work Code &amp; W/O Preview ({formatMonthLabel(modalPreviewMonth)})</span>
                          </span>
                          <span className="text-[10px] font-bold text-orange-700 bg-orange-100 px-2 py-0.5 rounded-full border border-orange-200">
                            {modalCalculatedDates.length} W/O
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1 max-h-32 overflow-y-auto">
                          {modalWorkSchedule.scheduleDays.map((d) => (
                            <span
                              key={d.dateStr}
                              className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold border ${
                                d.isOff
                                  ? 'bg-orange-50 text-orange-800 border-orange-300'
                                  : d.code !== '-'
                                  ? 'bg-white text-slate-700 border-indigo-200'
                                  : 'bg-white/60 text-slate-400 border-slate-200'
                              }`}
                            >
                              <span className="font-bold">{String(d.day).padStart(2, '0')}</span>
                              <span className={`px-1 rounded text-[9px] font-extrabold ${
                                d.isOff
                                  ? 'bg-orange-600 text-white'
                                  : d.code !== '-'
                                  ? 'bg-indigo-600 text-white'
                                  : 'text-slate-400'
                              }`}>
                                {d.code}
                              </span>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-gray-200">
                  <div className="flex items-center gap-2">
                    {modalActiveTab > 1 && (
                      <button
                        type="button"
                        onClick={() => setModalActiveTab((prev) => Math.max(1, prev - 1))}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 border border-gray-200 rounded-lg"
                      >
                        <FaChevronLeft className="text-[10px]" />
                        <span>Back</span>
                      </button>
                    )}
                    {modalActiveTab < 4 && (
                      <button
                        type="button"
                        onClick={() => setModalActiveTab((prev) => Math.min(4, prev + 1))}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg"
                      >
                        <span>Next</span>
                        <FaChevronRight className="text-[10px]" />
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowWeekOffModal(false)}
                      className="px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={weekOffSubmitting}
                      className="px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg disabled:opacity-50"
                    >
                      {weekOffSubmitting
                        ? 'Saving...'
                        : editingRecordId ? 'Update Policy' : 'Save Policy'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        );
      })()}

      {shiftModal.isOpen && shiftModal.employee && (() => {
        const currentShift = getEmployeeShiftDetails(shiftModal.employee);
        const selectedMaster = shiftModal.shiftType ? masterShiftMap.get(String(shiftModal.shiftType).toUpperCase()) : null;
        const selectedMasterSlots = selectedMaster?.timeSlots || [];

        return (
          <div
            className="fixed inset-0 z-[10001] flex items-center justify-center bg-black/70 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto"
            onClick={closeEmployeeShiftModal}
          >
            <div
              className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[92vh] flex flex-col overflow-hidden border border-gray-200"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 sm:px-6 sm:py-4 border-b border-gray-200 bg-gradient-to-r from-indigo-50/90 via-blue-50/50 to-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-200">
                    <FiClock className="text-lg" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-gray-900 leading-tight">
                      {currentShift.employeeName}
                    </h3>
                    <p className="text-xs text-gray-500">
                      ID: {currentShift.employeeId} • {currentShift.department} • {currentShift.designation}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeEmployeeShiftModal}
                  className="w-8 h-8 flex items-center justify-center rounded-full bg-white/80 hover:bg-red-50 hover:text-red-600 text-gray-400 border border-gray-200 transition-colors shadow-2xs"
                  aria-label="Close"
                >
                  <FaTimes className="text-sm" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      Current Shift &amp; Timing
                    </span>
                    {currentShift.shiftType ? (
                      <span className="px-2 py-0.5 text-[11px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-200 rounded-full">
                        Shift Type: {currentShift.shiftType}
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 text-[11px] font-semibold bg-slate-200 text-slate-500 rounded-full">
                        Not Assigned
                      </span>
                    )}
                  </div>

                  {currentShift.shiftType ? (
                    <div className="space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 font-medium">Shift Name:</span>
                        <span className="font-bold text-slate-800">{currentShift.shiftName}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 font-medium">Category:</span>
                        <span className="font-semibold text-slate-700">{currentShift.shiftCategory}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 font-medium">Shift Timing:</span>
                        <span className="font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                          {currentShift.timeRange}
                        </span>
                      </div>

                      {currentShift.timeSlots && currentShift.timeSlots.length > 0 && (
                        <div className="pt-1.5 border-t border-slate-200/80 space-y-1">
                          <span className="text-[10px] font-bold text-slate-500 uppercase">Time Slots:</span>
                          <div className="flex flex-wrap gap-1.5">
                            {currentShift.timeSlots.map((slot, idx) => (
                              <span
                                key={slot.slotId || idx}
                                className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold bg-white text-slate-700 border border-slate-200 rounded-md"
                              >
                                <FiClock className="text-indigo-500 text-[10px]" />
                                <span>{slot.timeRange}</span>
                                {slot.description && (
                                  <span className="text-[10px] text-slate-400">({slot.description})</span>
                                )}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="pt-1.5 border-t border-slate-200/80 flex items-center justify-between">
                        <span className="text-slate-500 font-medium">Assignment Mode:</span>
                        <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                          {currentShift.assignmentMode === 'weekly'
                            ? 'Week-Wise (W1–W5)'
                            : currentShift.assignmentMode === 'monthly'
                              ? 'Monthly'
                              : 'Standard'}
                        </span>
                      </div>

                      {currentShift.weekwiseShifts && currentShift.weekwiseShifts.length > 0 && (
                        <div className="pt-1 space-y-1">
                          <span className="text-[10px] font-bold text-slate-500 uppercase">Week-Wise Schedule:</span>
                          <div className="flex flex-wrap gap-1">
                            {currentShift.weekwiseShifts.map((ws) => (
                              <span
                                key={ws.week}
                                className="px-2 py-0.5 text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200 rounded"
                              >
                                W{ws.week}: Shift {ws.shiftType}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {currentShift.selectedMonths && currentShift.selectedMonths.length > 0 && (
                        <div className="pt-1 space-y-1">
                          <span className="text-[10px] font-bold text-slate-500 uppercase">Target Months:</span>
                          <div className="flex flex-wrap gap-1">
                            {currentShift.selectedMonths.map((m) => (
                              <span
                                key={m}
                                className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 rounded"
                              >
                                {formatMonthLabel(m)}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {currentShift.scheduledChange && currentShift.scheduledChange.shiftType && (
                        <div className="mt-2 p-2 bg-amber-50 border border-amber-200 rounded-lg text-[11px] text-amber-800">
                          <strong>Scheduled Change:</strong> Shift {currentShift.scheduledChange.shiftType} ({currentShift.scheduledChange.selectedTimeRange}) from{' '}
                          {formatDateLabel(currentShift.scheduledChange.effectiveFrom)}
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 italic">
                      No shift is currently assigned to this employee. Select a shift below to assign one.
                    </p>
                  )}
                </div>

                {shiftModal.success && (
                  <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-semibold flex items-center gap-2">
                    <FiCheckCircle className="text-emerald-600 flex-shrink-0" />
                    <span>{shiftModal.success}</span>
                  </div>
                )}

                {shiftModal.error && (
                  <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs font-semibold flex items-center gap-2">
                    <FiAlertCircle className="text-red-600 flex-shrink-0" />
                    <span>{shiftModal.error}</span>
                  </div>
                )}

                <div className="pt-2 border-t border-gray-200 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-bold text-gray-800 uppercase tracking-wider">
                      Update Employee Shift
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const nextState = !showCreateShiftInView;
                        setShowCreateShiftInView(nextState);
                        setShiftCreateMsg({ type: '', text: '' });
                        if (nextState && !newShiftForm.shiftType) {
                          setNewShiftForm(prev => ({ ...prev, shiftType: getNextAvailableShiftType() }));
                        }
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors"
                    >
                      <FaPlus className="text-[9px]" />
                      <span>{showCreateShiftInView ? 'Close Create' : 'Create Shift'}</span>
                    </button>
                  </div>

                  {shiftCreateMsg.text && (
                    <div
                      className={`p-2 rounded-lg border text-xs font-semibold flex items-center gap-2 ${
                        shiftCreateMsg.type === 'success'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-red-50 border-red-200 text-red-700'
                      }`}
                    >
                      {shiftCreateMsg.type === 'success' ? (
                        <FiCheckCircle className="text-emerald-600 flex-shrink-0" />
                      ) : (
                        <FiAlertCircle className="text-red-600 flex-shrink-0" />
                      )}
                      <span>{shiftCreateMsg.text}</span>
                    </div>
                  )}

                  {showCreateShiftInView && (
                    <div className="p-3 bg-slate-50 border border-indigo-200 rounded-xl space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-800">Create New Master Shift</span>
                        <label className="inline-flex items-center gap-1 text-[10px] font-semibold text-indigo-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={newShiftForm.isBrakeShift}
                            onChange={(e) => setNewShiftForm(prev => ({
                              ...prev,
                              isBrakeShift: e.target.checked,
                              shiftCategory: e.target.checked ? 'Brake' : 'Regular'
                            }))}
                            className="w-3 h-3 text-indigo-600 rounded"
                          />
                          <span>Brake Shift</span>
                        </label>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={newShiftForm.shiftType}
                          onChange={(e) => setNewShiftForm(prev => ({ ...prev, shiftType: e.target.value.toUpperCase() }))}
                          placeholder="Code (e.g. G)"
                          maxLength={6}
                          className="px-2 py-1.5 text-xs font-bold border border-slate-300 rounded-lg bg-white uppercase"
                        />
                        <input
                          type="text"
                          value={newShiftForm.shiftName}
                          onChange={(e) => setNewShiftForm(prev => ({ ...prev, shiftName: e.target.value }))}
                          placeholder="Shift Name *"
                          className="col-span-2 px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {newShiftForm.isBrakeShift ? (
                          <>
                            <input
                              type="time"
                              value={newShiftForm.morningStart}
                              onChange={(e) => setNewShiftForm(prev => ({ ...prev, morningStart: e.target.value }))}
                              className="px-2 py-1 text-xs border border-slate-300 rounded-lg bg-white"
                              title="Morning Start"
                            />
                            <input
                              type="time"
                              value={newShiftForm.morningEnd}
                              onChange={(e) => setNewShiftForm(prev => ({ ...prev, morningEnd: e.target.value }))}
                              className="px-2 py-1 text-xs border border-slate-300 rounded-lg bg-white"
                              title="Morning End"
                            />
                            <input
                              type="time"
                              value={newShiftForm.eveningStart}
                              onChange={(e) => setNewShiftForm(prev => ({ ...prev, eveningStart: e.target.value }))}
                              className="px-2 py-1 text-xs border border-slate-300 rounded-lg bg-white"
                              title="Evening Start"
                            />
                            <input
                              type="time"
                              value={newShiftForm.eveningEnd}
                              onChange={(e) => setNewShiftForm(prev => ({ ...prev, eveningEnd: e.target.value }))}
                              className="px-2 py-1 text-xs border border-slate-300 rounded-lg bg-white"
                              title="Evening End"
                            />
                          </>
                        ) : (
                          <>
                            <input
                              type="time"
                              value={newShiftForm.startTime}
                              onChange={(e) => setNewShiftForm(prev => ({ ...prev, startTime: e.target.value }))}
                              className="px-2 py-1 text-xs border border-slate-300 rounded-lg bg-white"
                            />
                            <input
                              type="time"
                              value={newShiftForm.endTime}
                              onChange={(e) => setNewShiftForm(prev => ({ ...prev, endTime: e.target.value }))}
                              className="px-2 py-1 text-xs border border-slate-300 rounded-lg bg-white"
                            />
                          </>
                        )}
                      </div>

                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowCreateShiftInView(false)}
                          className="px-2.5 py-1 text-[11px] font-semibold text-gray-600 bg-white border border-gray-300 rounded-lg"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={creatingShift}
                          onClick={() => handleCreateMasterShift('view')}
                          className="px-3 py-1 text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg disabled:opacity-50"
                        >
                          {creatingShift ? 'Saving...' : 'Save Shift'}
                        </button>
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleUpdateEmployeeShift} className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-bold text-gray-600 mb-1">
                        Assignment Mode
                      </label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { id: 'standard', label: 'Standard / Date' },
                          { id: 'weekly', label: 'Week-Wise (W1–W5)' },
                          { id: 'monthly', label: 'Monthly' }
                        ].map((mOpt) => (
                          <button
                            key={mOpt.id}
                            type="button"
                            onClick={() => setShiftModal(prev => ({
                              ...prev,
                              assignmentMode: mOpt.id,
                              error: '',
                              success: ''
                            }))}
                            className={`py-1.5 px-2 text-[11px] font-bold rounded-lg border transition-colors ${
                              shiftModal.assignmentMode === mOpt.id
                                ? 'bg-indigo-600 text-white border-indigo-600'
                                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                            }`}
                          >
                            {mOpt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {shiftModal.assignmentMode === 'weekly' ? (
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-700">Week-Wise Shift Schedule</span>
                          <button
                            type="button"
                            onClick={() => {
                              const base = shiftModal.weekShifts[1] || shiftModal.shiftType || '';
                              if (!base) return;
                              setShiftModal(prev => ({
                                ...prev,
                                weekShifts: { 1: base, 2: base, 3: base, 4: base, 5: base }
                              }));
                            }}
                            className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800"
                          >
                            Copy W1 to All
                          </button>
                        </div>
                        {WEEK_NUMBERS.map((w) => (
                          <div key={w} className="flex items-center gap-2">
                            <span className="w-11 px-1.5 py-1 text-center text-[10px] font-bold bg-indigo-100 text-indigo-700 rounded">
                              W{w}
                            </span>
                            <select
                              value={shiftModal.weekShifts[w] || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                setShiftModal(prev => ({
                                  ...prev,
                                  weekShifts: { ...prev.weekShifts, [w]: val },
                                  error: '',
                                  success: ''
                                }));
                              }}
                              className="flex-1 px-2.5 py-1.5 text-xs font-semibold border border-gray-300 rounded-lg bg-white"
                            >
                              <option value="">-- Unset --</option>
                              {masterShifts.map((s) => (
                                <option key={s._id} value={s.shiftType}>
                                  Shift {s.shiftType} — {s.shiftName} ({s.timeSlots?.[0]?.timeRange || 'No time'})
                                </option>
                              ))}
                            </select>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <>
                        <div>
                          <label className="block text-[11px] font-bold text-gray-600 mb-1">
                            Select Shift Type
                          </label>
                          <select
                            value={shiftModal.shiftType}
                            onChange={(e) => {
                              const nextType = e.target.value;
                              const nextMaster = masterShiftMap.get(String(nextType).toUpperCase());
                              setShiftModal(prev => ({
                                ...prev,
                                shiftType: nextType,
                                selectedSlotId: nextMaster?.timeSlots?.[0]?.slotId || '',
                                error: '',
                                success: ''
                              }));
                            }}
                            className="w-full px-3 py-2 text-xs font-semibold border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                            required
                          >
                            <option value="">-- Choose Shift --</option>
                            {masterShifts.map((s) => (
                              <option key={s._id} value={s.shiftType}>
                                Shift {s.shiftType} — {s.shiftName} ({s.timeSlots?.[0]?.timeRange || 'No time'})
                              </option>
                            ))}
                          </select>
                        </div>

                        {selectedMaster && (
                          <div className="p-2.5 bg-indigo-50/70 border border-indigo-200 rounded-lg space-y-1.5 text-xs">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-indigo-900">
                                Selected: Shift {selectedMaster.shiftType} — {selectedMaster.shiftName}
                              </span>
                              <span className="px-1.5 py-0.5 text-[10px] font-bold bg-white text-indigo-700 border border-indigo-200 rounded">
                                {selectedMaster.shiftCategory || 'Regular'}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {selectedMasterSlots.map((slot, idx) => (
                                <span
                                  key={slot.slotId || idx}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold bg-white text-indigo-800 border border-indigo-200 rounded"
                                >
                                  <FiClock className="text-[10px]" />
                                  <span>{slot.timeRange}</span>
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {selectedMaster && !selectedMaster.isBrakeShift && selectedMasterSlots.length > 1 && (
                          <div>
                            <label className="block text-[11px] font-bold text-gray-600 mb-1">
                              Select Time Slot
                            </label>
                            <select
                              value={shiftModal.selectedSlotId}
                              onChange={(e) => setShiftModal(prev => ({ ...prev, selectedSlotId: e.target.value }))}
                              className="w-full px-3 py-2 text-xs font-semibold border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-indigo-500"
                            >
                              {selectedMasterSlots.map((slot, idx) => (
                                <option key={slot.slotId || idx} value={slot.slotId || ''}>
                                  {slot.timeRange} {slot.description ? `(${slot.description})` : ''}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </>
                    )}

                    {(shiftModal.assignmentMode === 'monthly' || shiftModal.assignmentMode === 'weekly') && (
                      <div className="space-y-1.5">
                        <label className="block text-[11px] font-bold text-gray-600">
                          Target Months {shiftModal.assignmentMode === 'monthly' ? '*' : '(Optional)'}
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {assignableMonths.map((m) => {
                            const active = shiftModal.selectedMonths.includes(m);
                            const isPast = isPastEditableMonth(m);
                            return (
                              <button
                                key={m}
                                type="button"
                                onClick={() => setShiftModal(prev => ({
                                  ...prev,
                                  selectedMonths: active
                                    ? prev.selectedMonths.filter(item => item !== m)
                                    : [...prev.selectedMonths, m],
                                  error: ''
                                }))}
                                className={`px-2 py-1 text-[10px] font-bold rounded-md border transition-colors ${
                                  active
                                    ? 'bg-indigo-600 text-white border-indigo-600'
                                    : isPast
                                    ? 'bg-amber-50 text-amber-800 border-amber-300 hover:border-amber-500'
                                    : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300'
                                }`}
                                title={isPast ? 'Past month — edit window open till 15th' : ''}
                              >
                                {formatMonthLabel(m)}{isPast ? ' ⏳' : ''}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {shiftModal.assignmentMode === 'standard' && (
                      <div className="space-y-2.5 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-bold text-gray-600 mb-1">
                              From Date (Optional Range)
                            </label>
                            <input
                              type="date"
                              value={shiftModal.fromDate || ''}
                              onChange={(e) => setShiftModal(prev => ({ ...prev, fromDate: e.target.value, error: '' }))}
                              className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-indigo-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-gray-600 mb-1">
                              To Date (Optional Range)
                            </label>
                            <input
                              type="date"
                              value={shiftModal.toDate || ''}
                              onChange={(e) => setShiftModal(prev => ({ ...prev, toDate: e.target.value, error: '' }))}
                              className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-indigo-500"
                            />
                          </div>
                        </div>
                        {currentShift.assignmentId && !shiftModal.fromDate && !shiftModal.toDate && (
                          <div>
                            <label className="block text-[11px] font-bold text-gray-600 mb-1">
                              Effective From (Optional — leave blank to update immediately)
                            </label>
                            <input
                              type="date"
                              value={shiftModal.effectiveFrom}
                              onChange={(e) => setShiftModal(prev => ({ ...prev, effectiveFrom: e.target.value }))}
                              className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-indigo-500"
                            />
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={closeEmployeeShiftModal}
                        className="px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                      >
                        Close
                      </button>
                      <button
                        type="submit"
                        disabled={shiftModal.submitting}
                        className="px-4 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg disabled:opacity-50"
                      >
                        {shiftModal.submitting ? 'Updating...' : 'Update Shift'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}