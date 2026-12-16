import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { API_BASE_URL } from '../config';
import {
  FaPhone, FaLink, FaSearch, FaTimes, FaSync,
  FaEdit, FaTrash, FaPlus, FaMapMarkerAlt,
  FaCalendarAlt, FaCheckCircle, FaExclamationCircle,
  FaBullseye, FaTimesCircle, FaChevronDown, FaChevronUp,
  FaChevronLeft, FaChevronRight, FaEye,
} from 'react-icons/fa';
import { FiFilter, FiCalendar, FiActivity, FiTrendingUp, FiDownload, FiTrash2 } from 'react-icons/fi';
import { MdCancel } from 'react-icons/md';
import './EmployeeDashboard.css';

/* ─── Status Badge ─── */
const StatusBadge = ({ status }) => {
  const cfg = {
    Pending: { bg: '#fef0c7', text: '#b54708' },
    Lead:    { bg: '#e0f2fe', text: '#0369a1' },
    Rejected:{ bg: '#fee4e2', text: '#b42318' },
  };
  const s = cfg[status] || { bg: '#f3f4f6', text: '#374151' };
  return (
    <span style={{
      display:'inline-flex', alignItems:'center', gap:4,
      padding:'0.2rem 0.55rem', borderRadius:6,
      fontSize:'0.7rem', fontWeight:700,
      backgroundColor:s.bg, color:s.text,
    }}>
      {status}
    </span>
  );
};

const getEmployeeLocationUrl = (employeeLocation) => {
  if (!employeeLocation) return '';
  if (employeeLocation.mapsLink) return employeeLocation.mapsLink;
  if (employeeLocation.latitude != null && employeeLocation.longitude != null) {
    return `https://www.google.com/maps?q=${employeeLocation.latitude},${employeeLocation.longitude}`;
  }
  return '';
};

const requestGeolocation = (options) =>
  new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        resolve({
          latitude,
          longitude,
          accuracy: position.coords.accuracy,
          capturedAt: new Date().toISOString(),
          mapsLink: `https://www.google.com/maps?q=${latitude},${longitude}`,
        });
      },
      reject,
      options
    );
  });

const getCurrentEmployeeLocation = async () => {
  if (!navigator.geolocation) {
    throw new Error('Geolocation is not supported in this browser.');
  }

  try {
    return await requestGeolocation({ enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 });
  } catch (error) {
    if (error.code === error.PERMISSION_DENIED) {
      throw new Error('Location access was denied. Please allow location permission and try again.');
    }

    // Fall back to standard network/Wi-Fi location when high-accuracy GPS times out or is unavailable
    try {
      return await requestGeolocation({ enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
    } catch (fallbackError) {
      switch (fallbackError.code) {
        case fallbackError.PERMISSION_DENIED:
          throw new Error('Location access was denied. Please allow location permission and try again.');
        case fallbackError.POSITION_UNAVAILABLE:
          throw new Error('Current location is unavailable. Please try again.');
        case fallbackError.TIMEOUT:
          throw new Error('Location request timed out. Please try again.');
        default:
          throw new Error('Unable to capture current location. Please try again.');
      }
    }
  }
};

/* ─── Add / Edit Form Modal ─── */
const EMPTY_FORM = { 
  centerName: '', 
  clientName: '', 
  contact: '', 
  address: '', 
  addressLink: '', 
  status: 'Pending', 
  remarks: '',
  visited: '1',  // ✅ Added visited field
  followedDate: ''
};

const VisitFormModal = ({
  show,
  onClose,
  onSave,
  editRecord,
  employeeId,
  capturedLocation,
  locationLoading,
  locationError,
  onCaptureLocation,
}) => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [capturingLocation, setCapturingLocation] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (editRecord) {
      setForm({
        centerName: editRecord.centerName || '',
        clientName: editRecord.clientName || '',
        contact:    editRecord.contact    || '',
        address:    editRecord.address    || '',
        addressLink:editRecord.addressLink|| '',
        status:     editRecord.status     || 'Pending',
        remarks:    editRecord.remarks    || '',
        visited:    editRecord.visited    || '1',  // ✅ Added visited
        followedDate: editRecord.followedDate
          ? new Date(editRecord.followedDate).toISOString().split('T')[0]
          : '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErr('');
    setCapturingLocation(false);
  }, [editRecord, show]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    if (!form.centerName || !form.clientName || !form.contact || !form.address) {
      setErr('Please fill in all required fields.');
      return;
    }
    setSaving(true);
    try {
      if (editRecord) {
        let employeeLocation = editRecord.employeeLocation;
        if (!getEmployeeLocationUrl(employeeLocation)) {
          employeeLocation = capturedLocation || (onCaptureLocation ? await onCaptureLocation() : null);
        }
        await axios.put(`${API_BASE_URL}/call-data/edit/${editRecord._id}`, {
          ...form,
          ...(employeeLocation ? { employeeLocation } : {}),
        });
      } else {
        let employeeLocation = capturedLocation;
        if (!employeeLocation) {
          setCapturingLocation(true);
          employeeLocation = onCaptureLocation
            ? await onCaptureLocation()
            : await getCurrentEmployeeLocation();
        }
        await axios.post(`${API_BASE_URL}/call-data/add`, { ...form, employeeId, employeeLocation });
      }
      onSave();
      onClose();
    } catch (error) {
      console.error('Save visit error:', error);
      setErr(error?.response?.data?.message || error?.message || 'Failed to save. Please try again.');
    } finally {
      setSaving(false);
      setCapturingLocation(false);
    }
  };

  if (!show) return null;

  const inp = 'w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white';
  const lbl = 'block text-sm font-medium text-gray-600 mb-1';

  return (
    <AnimatePresence>
      <motion.div key="fb" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
        onClick={onClose} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" />
      <motion.div key="fm" initial={{ opacity:0, scale:0.95 }} animate={{ opacity:1, scale:1 }}
        exit={{ opacity:0, scale:0.95 }} transition={{ duration:0.2 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        onClick={e => e.stopPropagation()}>
        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-800">{editRecord ? 'Edit Visit Record' : 'Add New Visit Record'}</h3>
            <button onClick={onClose} className="text-gray-400 text-2xl hover:text-gray-600 transition-colors">×</button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            {err && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm font-semibold">
                <FaExclamationCircle size={14} />{err}
              </div>
            )}
            {!editRecord && (
              locationLoading || capturingLocation ? (
                <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-700 px-3 py-2 rounded-lg text-sm">
                  <FaSync size={13} className="animate-spin shrink-0" />
                  <span>Capturing your current location...</span>
                </div>
              ) : capturedLocation ? (
                <div className="flex items-center justify-between gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 px-3 py-2 rounded-lg text-xs">
                  <div className="flex items-start gap-2 min-w-0">
                    <FaMapMarkerAlt size={14} className="mt-0.5 shrink-0 text-emerald-600" />
                    <div className="min-w-0">
                      <div className="font-semibold">Current location captured</div>
                      <div className="text-[11px] text-emerald-600 truncate">
                        {capturedLocation.latitude.toFixed(5)}, {capturedLocation.longitude.toFixed(5)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {capturedLocation.mapsLink && (
                      <a
                        href={capturedLocation.mapsLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold underline hover:text-emerald-800"
                      >
                        View Map
                      </a>
                    )}
                    {onCaptureLocation && (
                      <button
                        type="button"
                        onClick={onCaptureLocation}
                        className="px-2 py-1 rounded bg-white border border-emerald-300 text-emerald-700 hover:bg-emerald-100 font-semibold"
                      >
                        Refresh
                      </button>
                    )}
                  </div>
                </div>
              ) : locationError ? (
                <div className="flex items-center justify-between gap-2 bg-amber-50 border border-amber-200 text-amber-800 px-3 py-2 rounded-lg text-xs">
                  <div className="flex items-start gap-2">
                    <FaExclamationCircle size={14} className="mt-0.5 shrink-0 text-amber-600" />
                    <span>{locationError}</span>
                  </div>
                  {onCaptureLocation && (
                    <button
                      type="button"
                      onClick={onCaptureLocation}
                      className="px-2 py-1 rounded bg-white border border-amber-300 text-amber-800 hover:bg-amber-100 font-semibold shrink-0"
                    >
                      Retry
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex items-start gap-2 bg-blue-50 border border-blue-200 text-blue-700 px-3 py-2 rounded-lg text-sm">
                  <FaMapMarkerAlt size={14} className="mt-0.5 shrink-0" />
                  <span>Your current location will be captured automatically when you add this visit.</span>
                </div>
              )
            )}
            <div>
              <label className={lbl}>Center Name <span className="text-red-500">*</span></label>
              <input type="text" name="centerName" value={form.centerName} onChange={handleChange}
                placeholder="e.g. City Diagnostic Center" className={inp} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={lbl}>Client Name <span className="text-red-500">*</span></label>
                <input type="text" name="clientName" value={form.clientName} onChange={handleChange}
                  placeholder="Client / Doctor name" className={inp} required />
              </div>
              <div>
                <label className={lbl}>Contact <span className="text-red-500">*</span></label>
                <input type="text" name="contact" value={form.contact} onChange={handleChange}
                  placeholder="Phone number" className={inp} required />
              </div>
            </div>
            <div>
              <label className={lbl}>Address <span className="text-red-500">*</span></label>
              <textarea name="address" value={form.address} onChange={handleChange}
                placeholder="Full address" className={inp} rows="2" required></textarea>
            </div>
            <div>
              <label className={lbl}>Google Maps Link</label>
              <input type="url" name="addressLink" value={form.addressLink} onChange={handleChange}
                placeholder="https://maps.google.com/..." className={inp} />
            </div>

            {/* ✅ Visited Count & Followed Date */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={lbl}>Visited <span className="text-red-500">*</span></label>
                <select name="visited" value={form.visited} onChange={handleChange} className={inp}>
                  <option value="1">1 - First Visit</option>
                  <option value="2">2 - Second Visit</option>
                  <option value="3">3 - Third Visit</option>
                  <option value="4">4 - Fourth Visit</option>
                  <option value="5">5+ - Multiple Visits</option>
                </select>
              </div>
              <div>
                <label className={lbl}>Followed Date</label>
                <input
                  type="date"
                  name="followedDate"
                  value={form.followedDate}
                  onChange={handleChange}
                  onClick={(e) => e.target.showPicker && e.target.showPicker()}
                  className={inp}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={lbl}>Status</label>
                <select name="status" value={form.status} onChange={handleChange} className={inp}>
                  <option value="Pending">Pending</option>
                  <option value="Lead">Lead</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
              <div>
                <label className={lbl}>Remarks</label>
                <input type="text" name="remarks" value={form.remarks} onChange={handleChange}
                  placeholder="Optional notes" className={inp} />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={onClose} className="flex-1 px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors">Cancel</button>
              <button type="submit" disabled={saving || capturingLocation} className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50">
                {capturingLocation ? 'Capturing location...' : saving ? 'Saving...' : (editRecord ? 'Update' : 'Add Visit')}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

/* ─── Delete Confirm Modal ─── */
const DeleteModal = ({ show, onClose, onConfirm, deleting }) => {
  if (!show) return null;
  return (
    <AnimatePresence>
      <motion.div key="db" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
        onClick={onClose} className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[200]" />
      <motion.div key="dm" initial={{ opacity:0, scale:0.96, y:16 }} animate={{ opacity:1, scale:1, y:0 }}
        exit={{ opacity:0, scale:0.96, y:16 }} transition={{ duration:0.18 }}
        className="fixed inset-0 z-[201] flex items-center justify-center p-4"
        onClick={e => e.stopPropagation()}>
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center"
          onClick={e => e.stopPropagation()}>
          <div className="flex items-center justify-center w-14 h-14 rounded-full bg-red-100 mx-auto mb-4">
            <FaTrash className="text-red-500 text-xl" />
          </div>
          <h3 className="font-bold text-gray-900 text-base mb-1">Delete Visit Record?</h3>
          <p className="text-xs text-gray-500 mb-5">This action cannot be undone. The record will be permanently removed.</p>
          <div className="flex items-center gap-3">
            <button onClick={onClose}
              className="flex-1 px-4 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button onClick={onConfirm} disabled={deleting}
              className="flex-1 px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-lg transition-all flex items-center justify-center gap-2">
              {deleting ? (<><FaSync className="animate-spin text-[10px]" />Deleting…</>) : 'Delete'}
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

/* ─── Followed Date Calendar Component ─── */
const CALENDAR_EVENT_THEMES = [
  { bg: '#ecfdf5', text: '#065f46', dot: '#10b981' },
  { bg: '#eff6ff', text: '#1e40af', dot: '#3b82f6' },
  { bg: '#f5f3ff', text: '#5b21b6', dot: '#8b5cf6' },
  { bg: '#fff7ed', text: '#9a3412', dot: '#f97316' },
  { bg: '#ecfeff', text: '#155e75', dot: '#06b6d4' },
];

const toDateKey = (year, monthIndex, day) => {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
};

const getFollowedDateKey = (followedDate) => {
  if (!followedDate) return '';
  const parsed = new Date(followedDate);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toISOString().slice(0, 10);
};

const FollowedDateCalendar = ({ visits, initialDate, initialSelectedVisit, onEditVisit }) => {
  const [calendarMode, setCalendarMode] = useState('Month'); // 'Month' | 'Week' | 'Day'
  const [currentDate, setCurrentDate] = useState(() => initialDate || new Date());
  const [selectedVisit, setSelectedVisit] = useState(initialSelectedVisit || null);

  useEffect(() => {
    if (initialDate) {
      setCurrentDate(new Date(initialDate));
    }
  }, [initialDate]);

  useEffect(() => {
    if (initialSelectedVisit) {
      setSelectedVisit(initialSelectedVisit);
    }
  }, [initialSelectedVisit]);

  const now = new Date();
  const todayKey = toDateKey(now.getFullYear(), now.getMonth(), now.getDate());

  // Group visits by their Followed Date (YYYY-MM-DD)
  const visitsByDate = {};
  visits.forEach((rec) => {
    const key = getFollowedDateKey(rec.followedDate);
    if (!key) return;
    if (!visitsByDate[key]) visitsByDate[key] = [];
    visitsByDate[key].push(rec);
  });

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const handlePrev = () => {
    const d = new Date(currentDate);
    if (calendarMode === 'Month') d.setMonth(d.getMonth() - 1);
    else if (calendarMode === 'Week') d.setDate(d.getDate() - 7);
    else d.setDate(d.getDate() - 1);
    setCurrentDate(d);
  };

  const handleNext = () => {
    const d = new Date(currentDate);
    if (calendarMode === 'Month') d.setMonth(d.getMonth() + 1);
    else if (calendarMode === 'Week') d.setDate(d.getDate() + 7);
    else d.setDate(d.getDate() + 1);
    setCurrentDate(d);
  };

  const handleMonthPickerChange = (e) => {
    if (!e.target.value) return;
    const [y, m] = e.target.value.split('-').map(Number);
    setCurrentDate(new Date(y, m - 1, 1));
  };

  const getEventTheme = (rec, idx) => {
    if (rec.status === 'Lead') return CALENDAR_EVENT_THEMES[0];
    if (rec.status === 'Pending') return CALENDAR_EVENT_THEMES[idx % 2 === 0 ? 1 : 2];
    if (rec.status === 'Rejected') return CALENDAR_EVENT_THEMES[3];
    return CALENDAR_EVENT_THEMES[idx % CALENDAR_EVENT_THEMES.length];
  };

  // Build 42-cell (or 35-cell) Month Grid starting Sunday
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();
  const totalCells = Math.ceil((firstDayOfMonth + daysInMonth) / 7) * 7;

  const monthCells = [];
  for (let i = 0; i < totalCells; i += 1) {
    if (i < firstDayOfMonth) {
      const dayNum = daysInPrevMonth - firstDayOfMonth + i + 1;
      const d = new Date(year, month - 1, dayNum);
      monthCells.push({
        day: dayNum,
        inCurrentMonth: false,
        dateKey: toDateKey(d.getFullYear(), d.getMonth(), d.getDate()),
        dateObj: d,
      });
    } else if (i < firstDayOfMonth + daysInMonth) {
      const dayNum = i - firstDayOfMonth + 1;
      monthCells.push({
        day: dayNum,
        inCurrentMonth: true,
        dateKey: toDateKey(year, month, dayNum),
        dateObj: new Date(year, month, dayNum),
      });
    } else {
      const dayNum = i - (firstDayOfMonth + daysInMonth) + 1;
      const d = new Date(year, month + 1, dayNum);
      monthCells.push({
        day: dayNum,
        inCurrentMonth: false,
        dateKey: toDateKey(d.getFullYear(), d.getMonth(), d.getDate()),
        dateObj: d,
      });
    }
  }

  // Build 7-day Week cells
  const weekStart = new Date(currentDate);
  weekStart.setDate(currentDate.getDate() - currentDate.getDay());
  const weekCells = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    return {
      day: d.getDate(),
      inCurrentMonth: d.getMonth() === month,
      dateKey: toDateKey(d.getFullYear(), d.getMonth(), d.getDate()),
      dateObj: d,
    };
  });

  const dayKey = toDateKey(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
  const dayVisits = visitsByDate[dayKey] || [];
  const headerMonthLabel = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const headerMonthValue = `${year}-${String(month + 1).padStart(2, '0')}`;

  return (
    <div className="p-4 sm:p-5">
      {/* Calendar Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrev}
            className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 transition-colors"
            title="Previous"
          >
            <FaChevronLeft size={11} />
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 transition-colors"
            title="Next"
          >
            <FaChevronRight size={11} />
          </button>
          <label className="relative inline-flex items-center gap-1.5 ml-1 cursor-pointer text-base sm:text-lg font-bold text-gray-800 hover:text-teal-700 transition-colors">
            <span>{headerMonthLabel}</span>
            <FaChevronDown size={11} className="text-gray-400" />
            <input
              type="month"
              value={headerMonthValue}
              onChange={handleMonthPickerChange}
              onClick={(e) => e.target.showPicker && e.target.showPicker()}
              className="absolute inset-0 opacity-0 cursor-pointer"
              aria-label="Select calendar month"
            />
          </label>
        </div>

        <div className="inline-flex items-center bg-gray-100/80 p-1 rounded-xl border border-gray-200">
          {['Month', 'Week', 'Day'].map((mode) => {
            const active = calendarMode === mode;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => setCalendarMode(mode)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  active
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {mode}
              </button>
            );
          })}
        </div>
      </div>

      {/* Month & Week Grid */}
      {calendarMode !== 'Day' ? (
        <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
          <div className="grid grid-cols-7 bg-gray-50/70 border-b border-gray-200">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((dayName) => (
              <div key={dayName} className="py-2.5 text-center text-xs font-semibold text-gray-500">
                {dayName}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {(calendarMode === 'Month' ? monthCells : weekCells).map((cell, idx) => {
              const cellVisits = visitsByDate[cell.dateKey] || [];
              const isToday = cell.dateKey === todayKey;
              return (
                <div
                  key={`${cell.dateKey}-${idx}`}
                  onClick={() => {
                    if (calendarMode === 'Month' && !cell.inCurrentMonth) {
                      setCurrentDate(cell.dateObj);
                    }
                  }}
                  className={`min-h-[96px] sm:min-h-[115px] p-1.5 sm:p-2 border-b border-r border-gray-100 last:border-r-0 ${
                    cell.inCurrentMonth ? 'bg-white' : 'bg-gray-50/40'
                  } ${calendarMode === 'Week' ? 'min-h-[240px]' : ''}`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span
                      className={`text-xs sm:text-sm font-semibold inline-flex items-center justify-center ${
                        isToday
                          ? 'w-6 h-6 rounded-full bg-teal-600 text-white'
                          : cell.inCurrentMonth
                          ? 'text-gray-800'
                          : 'text-gray-300'
                      }`}
                    >
                      {cell.day}
                    </span>
                    {cellVisits.length > 0 && (
                      <span className="text-[10px] font-semibold text-gray-400 hidden sm:inline">
                        {cellVisits.length}
                      </span>
                    )}
                  </div>
                  <div className="space-y-1">
                    {cellVisits.map((rec, vIdx) => {
                      const theme = getEventTheme(rec, vIdx);
                      const isSelected = selectedVisit?._id === rec._id;
                      return (
                        <button
                          key={rec._id || vIdx}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedVisit(rec);
                          }}
                          style={{
                            backgroundColor: theme.bg,
                            color: theme.text,
                            outline: isSelected ? `2px solid ${theme.dot}` : 'none',
                          }}
                          className="w-full text-left px-1.5 py-1 rounded-md text-[11px] font-medium flex items-center gap-1.5 hover:opacity-90 transition-opacity"
                          title={`${rec.centerName} — ${rec.clientName} (${rec.status})`}
                        >
                          <span
                            style={{ backgroundColor: theme.dot }}
                            className="w-2 h-2 rounded-full shrink-0"
                          />
                          <span className="truncate">{rec.centerName}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Day View */
        <div className="border border-gray-200 rounded-xl bg-white p-4">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-100">
            <div>
              <h4 className="text-sm font-bold text-gray-800">
                {currentDate.toLocaleDateString('en-IN', {
                  weekday: 'long',
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                })}
              </h4>
              <p className="text-xs text-gray-500">
                {dayVisits.length} followed visit{dayVisits.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
          {dayVisits.length === 0 ? (
            <div className="py-10 text-center text-xs text-gray-400">
              No followed visits scheduled for this date.
            </div>
          ) : (
            <div className="space-y-2">
              {dayVisits.map((rec, vIdx) => {
                const theme = getEventTheme(rec, vIdx);
                return (
                  <div
                    key={rec._id || vIdx}
                    onClick={() => setSelectedVisit(rec)}
                    style={{ backgroundColor: theme.bg }}
                    className="p-3 rounded-xl flex items-center justify-between gap-3 cursor-pointer hover:opacity-95 transition-opacity"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        style={{ backgroundColor: theme.dot }}
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-gray-900 truncate">{rec.centerName}</div>
                        <div className="text-[11px] text-gray-600 truncate">
                          {rec.clientName} · {rec.contact}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusBadge status={rec.status} />
                      {onEditVisit && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditVisit(rec);
                          }}
                          className="px-2.5 py-1 text-[11px] font-semibold bg-white text-blue-600 rounded-lg border border-blue-200 hover:bg-blue-50"
                        >
                          Edit
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Selected Visit Detail Banner */}
      {selectedVisit && (
        <div className="mt-4 p-4 rounded-xl bg-gray-50 border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-bold text-gray-900">{selectedVisit.centerName}</span>
              <StatusBadge status={selectedVisit.status} />
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 text-purple-700">
                {selectedVisit.visited || '1'}×
              </span>
            </div>
            <div className="text-xs text-gray-600 flex items-center gap-3 flex-wrap">
              <span><strong>Client:</strong> {selectedVisit.clientName} ({selectedVisit.contact})</span>
              <span>
                <strong>Followed Date:</strong>{' '}
                {selectedVisit.followedDate
                  ? new Date(selectedVisit.followedDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
                  : '—'}
              </span>
              {getEmployeeLocationUrl(selectedVisit.employeeLocation) && (
                <a
                  href={getEmployeeLocationUrl(selectedVisit.employeeLocation)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-emerald-600 hover:text-emerald-700"
                >
                  <FaMapMarkerAlt size={10} /> My Location
                </a>
              )}
            </div>
            {selectedVisit.remarks && (
              <p className="text-xs text-gray-500"><strong>Remarks:</strong> {selectedVisit.remarks}</p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onEditVisit && (
              <button
                type="button"
                onClick={() => onEditVisit(selectedVisit)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
              >
                <FaEdit size={11} /> Edit
              </button>
            )}
            <button
              type="button"
              onClick={() => setSelectedVisit(null)}
              className="px-2.5 py-1.5 text-xs font-semibold text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-100"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/* ─── Main Component ─── */
const EmployeeVisitsData = () => {
  const [employeeId, setEmployeeId]     = useState('');
  const [employeeName, setEmployeeName] = useState('');
  const [visits, setVisits]             = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState('');
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [searchQuery, setSearchQuery]   = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showForm, setShowForm]         = useState(false);
  const [editRecord, setEditRecord]     = useState(null);
  const [showDelete, setShowDelete]     = useState(false);
  const [deleteId, setDeleteId]         = useState(null);
  const [deleting, setDeleting]         = useState(false);
  const [capturedLocation, setCapturedLocation] = useState(null);
  const [locationLoading, setLocationLoading]   = useState(false);
  const [locationError, setLocationError]       = useState('');
  const [viewMode, setViewMode]         = useState('table'); // 'table' | 'calendar'
  const [calendarFocusDate, setCalendarFocusDate] = useState(null);
  const [selectedCalendarVisit, setSelectedCalendarVisit] = useState(null);

  const captureAddVisitLocation = useCallback(async () => {
    setLocationLoading(true);
    setLocationError('');
    try {
      const loc = await getCurrentEmployeeLocation();
      setCapturedLocation(loc);
      return loc;
    } catch (err) {
      setCapturedLocation(null);
      setLocationError(err?.message || 'Unable to capture current location.');
      return null;
    } finally {
      setLocationLoading(false);
    }
  }, []);

  const handleOpenAddVisit = useCallback(() => {
    setEditRecord(null);
    setCapturedLocation(null);
    setLocationError('');
    setShowForm(true);
    captureAddVisitLocation();
  }, [captureAddVisitLocation]);
  
  // Additional search and date filter states
  const [searchDate, setSearchDate] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // ── View Targets modal ────────────────────────────────────────────────────────
  const [showTargetModal, setShowTargetModal] = useState(false);
  const [targetData, setTargetData]           = useState(null);
  const [targetLoading, setTargetLoading]     = useState(false);
  const [viewTargetMonth, setViewTargetMonth] = useState('');

  useEffect(() => {
    try {
      const stored = localStorage.getItem('employeeData');
      if (stored) {
        const emp = JSON.parse(stored);
        setEmployeeId(emp.employeeId || '');
        setEmployeeName(emp.name || emp.fullName || emp.employeeName || '');
      }
    } catch (e) { console.error('Failed to read employee data:', e); }
  }, []);

  const fetchVisits = useCallback(async () => {
    if (!employeeId) return;
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(`${API_BASE_URL}/call-data/my`, { params: { employeeId } });
      if (res.data.success) setVisits(res.data.data || []);
    } catch (err) {
      console.error('Fetch visits error:', err);
      setError('Failed to load visit records. Please try again.');
    } finally { setLoading(false); }
  }, [employeeId]);

  useEffect(() => { if (employeeId) fetchVisits(); }, [employeeId, fetchVisits]);

  const visitsForMonth = visits.filter(v => {
    if (!selectedMonth) return true;
    return new Date(v.createdAt).toISOString().slice(0, 7) === selectedMonth;
  });

  const filtered = visitsForMonth.filter(v => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = !q ||
      (v.centerName||'').toLowerCase().includes(q) ||
      (v.clientName||'').toLowerCase().includes(q) ||
      (v.contact||'').includes(q);
    
    // Date range filtering
    const visitDate = new Date(v.createdAt).toISOString().split('T')[0];
    let matchesDateRange = true;
    
    if (searchDate) {
      matchesDateRange = visitDate === searchDate;
    }
    
    if (dateFrom && dateTo) {
      matchesDateRange = visitDate >= dateFrom && visitDate <= dateTo;
    } else if (dateFrom) {
      matchesDateRange = visitDate >= dateFrom;
    } else if (dateTo) {
      matchesDateRange = visitDate <= dateTo;
    }
    
    return matchesSearch && matchesDateRange && (statusFilter === 'All' || v.status === statusFilter);
  });

  const totalVisits  = visitsForMonth.length;
  const pendingCount = visitsForMonth.filter(v => v.status === 'Pending').length;
  const leadCount    = visitsForMonth.filter(v => v.status === 'Lead').length;
  const rejectedCount= visitsForMonth.filter(v => v.status === 'Rejected').length;

  const getPeriodLabel = () => {
    try {
      if (selectedMonth) return new Date(`${selectedMonth}-01`).toLocaleDateString('en-IN', { month:'long', year:'numeric' });
      return 'All Time';
    } catch { return selectedMonth; }
  };

  const calendarVisits = visits.filter((v) => {
    if (!v.followedDate) return false;
    const q = searchQuery.toLowerCase();
    const matchesSearch = !q ||
      (v.centerName || '').toLowerCase().includes(q) ||
      (v.clientName || '').toLowerCase().includes(q) ||
      (v.contact || '').includes(q);
    return matchesSearch && (statusFilter === 'All' || v.status === statusFilter);
  });

  const handleOpenCalendarView = (rec = null) => {
    if (rec?.followedDate) {
      const key = getFollowedDateKey(rec.followedDate);
      if (key) {
        const [y, m, d] = key.split('-').map(Number);
        setCalendarFocusDate(new Date(y, m - 1, d));
      }
      setSelectedCalendarVisit(rec);
    } else if (selectedMonth) {
      const [y, m] = selectedMonth.split('-').map(Number);
      setCalendarFocusDate(new Date(y, m - 1, 1));
      setSelectedCalendarVisit(rec);
    } else {
      setCalendarFocusDate(new Date());
      setSelectedCalendarVisit(rec);
    }
    setViewMode('calendar');
  };

  const fetchMyTarget = useCallback(async (month) => {
    if (!employeeId) return;
    setTargetLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/visit-targets/employee`, {
        params: { employeeId, month },
      });
      setTargetData(res.data.data || null);
    } catch (err) {
      console.error('Fetch target error:', err);
      setTargetData(null);
    } finally {
      setTargetLoading(false);
    }
  }, [employeeId]);

  const getVisitsForMonth = (month) => {
    if (!month) return [];
    return visits.filter(v => new Date(v.createdAt).toISOString().slice(0, 7) === month);
  };

  const targetMonthVisits = getVisitsForMonth(viewTargetMonth);
  const targetMonthTotal = targetMonthVisits.length;
  const targetMonthPending = targetMonthVisits.filter(v => v.status === 'Pending').length;
  const targetMonthLeads = targetMonthVisits.filter(v => v.status === 'Lead').length;
  const targetMonthRejected = targetMonthVisits.filter(v => v.status === 'Rejected').length;

  const openTargetModal = () => {
    setViewTargetMonth(selectedMonth || new Date().toISOString().slice(0, 7));
    setShowTargetModal(true);
    fetchMyTarget(selectedMonth || new Date().toISOString().slice(0, 7));
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await axios.delete(`${API_BASE_URL}/call-data/delete/${deleteId}`);
      setShowDelete(false);
      setDeleteId(null);
      fetchVisits();
    } catch (err) { console.error('Delete error:', err); }
    finally { setDeleting(false); }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSearchDate('');
    setDateFrom('');
    setDateTo('');
    setStatusFilter('All');
  };

  const handleSearchDateChange = (e) => {
    setSearchDate(e.target.value);
    setDateFrom('');
    setDateTo('');
  };

  const handleDateFromChange = (e) => {
    setDateFrom(e.target.value);
    setSearchDate('');
  };

  const handleDateToChange = (e) => {
    setDateTo(e.target.value);
    setSearchDate('');
  };

  return (
    <div className="emp-dash">
      <main className="p-4 sm:p-6 lg:p-8">

        {/* Header with Compact Filters - Desktop Only */}
        <div className="hidden sm:flex items-center justify-between gap-4 flex-wrap mb-4">
          <div className="flex items-baseline gap-3 flex-wrap">
            <h1 className="emp-dash__greeting text-lg sm:text-xl font-bold whitespace-nowrap">
              My Visits &amp; <span>Call Records</span>
            </h1>
          </div>
          
          {/* Right side: Compact Filters (Desktop only) */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Quick Search - Compact */}
            <div className="relative">
              <FaSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-[10px]" />
              <input
                type="text"
                placeholder="Search center or client..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-[140px] pl-7 pr-2 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
              />
            </div>

            {/* Month Picker - Compact */}
            <div className="relative">
              <FaCalendarAlt className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-[10px]" />
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                onClick={(e) => e.target.showPicker && e.target.showPicker()}
                className="w-[130px] pl-7 pr-2 h-8 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white font-semibold"
              />
            </div>

            {/* Single Date Filter - Compact */}
            <div className="relative">
              <FaCalendarAlt className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-[10px]" />
              <input
                type="date"
                value={searchDate}
                onChange={handleSearchDateChange}
                onClick={(e) => e.target.showPicker && e.target.showPicker()}
                className="w-[130px] pl-7 pr-2 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
              />
            </div>

            {/* Date From - Compact */}
            <div className="relative">
              <FaCalendarAlt className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-[10px]" />
              <input
                type="date"
                value={dateFrom}
                onChange={handleDateFromChange}
                onClick={(e) => e.target.showPicker && e.target.showPicker()}
                className="w-[130px] pl-7 pr-2 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
              />
            </div>

            {/* Date To - Compact */}
            <div className="relative">
              <FaCalendarAlt className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-[10px]" />
              <input
                type="date"
                value={dateTo}
                onChange={handleDateToChange}
                onClick={(e) => e.target.showPicker && e.target.showPicker()}
                className="w-[130px] pl-7 pr-2 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
              />
            </div>

            {/* Status Filter - Compact */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-8 px-2 py-1 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Lead">Lead</option>
              <option value="Rejected">Rejected</option>
            </select>

            {/* Clear Filters Button */}
            {(searchQuery || searchDate || dateFrom || dateTo || statusFilter !== 'All') && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all shadow-sm whitespace-nowrap"
              >
                <FiTrash2 className="w-3 h-3" />
                Clear
              </button>
            )}

            {/* Calendar / Table View Toggle */}
            <button
              type="button"
              onClick={() => (viewMode === 'calendar' ? setViewMode('table') : handleOpenCalendarView())}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-all shadow-sm whitespace-nowrap border ${
                viewMode === 'calendar'
                  ? 'bg-teal-600 text-white border-teal-600 hover:bg-teal-700'
                  : 'bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100'
              }`}
              title="Toggle Followed Date Calendar View"
            >
              <FaCalendarAlt size={10} />
              {viewMode === 'calendar' ? 'Table View' : 'Calendar'}
            </button>

            {/* View Targets */}
            <button
              onClick={openTargetModal}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                padding: '0.45rem 1rem', fontSize: '0.8rem', fontWeight: 700,
                color: '#fff',
                background: 'linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)',
                border: 'none', borderRadius: '10px', cursor: 'pointer',
                boxShadow: '0 2px 10px rgba(124,58,237,0.28)', transition: 'transform 0.15s, box-shadow 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 18px rgba(124,58,237,0.38)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 2px 10px rgba(124,58,237,0.28)'; }}
            >
              <FaBullseye style={{ fontSize: '0.82rem' }} />
              View Targets
            </button>

            {/* Refresh Button */}
            <button
              onClick={() => { fetchVisits(); }}
              disabled={loading}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-all shadow-sm whitespace-nowrap"
            >
              <FaSync className={loading ? "animate-spin" : ""} size={10} />
              {loading ? "Loading..." : "Refresh"}
            </button>

            {/* Add Visit Button */}
            <button onClick={handleOpenAddVisit}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all shadow-md whitespace-nowrap">
              <FaPlus size={11} />Add Visit
            </button>
          </div>
        </div>

        {/* Mobile Header - Title + Filters Toggle */}
        <div className="sm:hidden flex items-center justify-between gap-2 flex-wrap mb-3">
          <h1 className="text-base font-bold whitespace-nowrap">
            My <span className="text-indigo-600">Visits</span>
          </h1>
          
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-gray-500">
              <strong>{filtered.length}</strong> records
            </span>
          </div>
        </div>

        {/* Mobile Filters Toggle - Only visible on mobile */}
        <div className="sm:hidden mb-3">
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
          </div>

          {showMobileFilters && (
            <div className="mt-2 p-4 bg-white rounded-xl border border-gray-200 space-y-3">
              {/* Search */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Search</label>
                <div className="relative">
                  <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                  <input
                    type="text"
                    placeholder="Search center or client..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                  />
                </div>
              </div>

              {/* Month Picker */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Select Month</label>
                <input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  onClick={(e) => e.target.showPicker && e.target.showPicker()}
                  className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white font-semibold"
                />
              </div>

              {/* Single Date Filter */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Date</label>
                <div className="relative">
                  <FaCalendarAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                  <input
                    type="date"
                    value={searchDate}
                    onChange={handleSearchDateChange}
                    onClick={(e) => e.target.showPicker && e.target.showPicker()}
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                  />
                </div>
              </div>

              {/* Date From */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">From Date</label>
                <div className="relative">
                  <FaCalendarAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                  <input
                    type="date"
                    value={dateFrom}
                    onChange={handleDateFromChange}
                    onClick={(e) => e.target.showPicker && e.target.showPicker()}
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                  />
                </div>
              </div>

              {/* Date To */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">To Date</label>
                <div className="relative">
                  <FaCalendarAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                  <input
                    type="date"
                    value={dateTo}
                    onChange={handleDateToChange}
                    onClick={(e) => e.target.showPicker && e.target.showPicker()}
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                  />
                </div>
              </div>

              {/* Status Filter */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                >
                  <option value="All">All Status</option>
                  <option value="Pending">Pending</option>
                  <option value="Lead">Lead</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              {/* Mobile Action Buttons */}
              <div className="pt-3 border-t border-gray-200 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={clearFilters}
                    className="flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all shadow-sm"
                  >
                    <FiTrash2 className="w-4 h-4" />
                    Clear
                  </button>
                  <button
                    onClick={handleOpenAddVisit}
                    className="flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all shadow-md"
                  >
                    <FaPlus size={11} />Add Visit
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={openTargetModal}
                    className="flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-all shadow-md"
                  >
                    <FaBullseye size={11} />View Targets
                  </button>
                  <button
                    onClick={() => { fetchVisits(); }}
                    disabled={loading}
                    className="flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-all shadow-sm"
                  >
                    <FaSync className={loading ? "animate-spin" : ""} size={14} />
                    {loading ? "Loading..." : "Refresh"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* KPI Stats */}
        {!loading && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
            {[
              { label:'Total Visits', value:totalVisits,   meta:'this month',        iconClass:'emp-dash__stat-icon--rate',    icon:<FaPhone className="text-blue-500" />       },
              { label:'Pending',      value:pendingCount,  meta:'needs follow-up',   iconClass:'emp-dash__stat-icon--late',    icon:<FiActivity className="text-yellow-500" />  },
              { label:'Leads',        value:leadCount,     meta:'positive outcomes',  iconClass:'emp-dash__stat-icon--present', icon:<FiTrendingUp className="text-green-500" /> },
              { label:'Rejected',     value:rejectedCount, meta:'not interested',     iconClass:'emp-dash__stat-icon--absent',  icon:<MdCancel className="text-red-500" />       },
            ].map(stat => (
              <div key={stat.label} className="emp-dash__stat">
                <div className="emp-dash__stat-top">
                  <span className="emp-dash__stat-label">{stat.label}</span>
                  <div className={`emp-dash__stat-icon ${stat.iconClass}`}>{stat.icon}</div>
                </div>
                <div className="emp-dash__stat-value">{stat.value}</div>
                <div className="emp-dash__stat-meta">{stat.meta}</div>
              </div>
            ))}
          </div>
        )}



        {/* Visits Information Banner */}
        <div className="p-3 mb-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-700">
            📞 <strong>Visit Records:</strong> Track your business visits, client interactions, and call records with location tracking.
            <br />
            <span className="text-xs text-blue-600">💡 Add new visits to track your sales activities and follow-ups with targets.</span>
          </p>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4 text-xs font-bold">{error}</div>
        )}

        {/* ── Visit Records Card ── */}
        <div className="emp-dash__card">
          <div className="emp-dash__card-header">
            <div>
              <h3 className="emp-dash__card-title">
                {viewMode === 'calendar' ? 'Followed Date Calendar' : 'Visit Records'}
              </h3>
              <p className="emp-dash__card-desc">
                {viewMode === 'calendar'
                  ? 'Followed dates and center names scheduled across your visits.'
                  : <>All your visit and call records for <strong>{getPeriodLabel()}</strong>.</>}
              </p>
            </div>
            <div className="inline-flex items-center bg-gray-100 p-1 rounded-xl border border-gray-200">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                  viewMode === 'table'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Table
              </button>
              <button
                type="button"
                onClick={() => handleOpenCalendarView()}
                className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                  viewMode === 'calendar'
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <FaCalendarAlt size={10} />
                Calendar
              </button>
            </div>
          </div>

          {viewMode === 'calendar' ? (
            <FollowedDateCalendar
              visits={calendarVisits}
              initialDate={calendarFocusDate}
              initialSelectedVisit={selectedCalendarVisit}
              onEditVisit={(rec) => {
                setEditRecord(rec);
                setShowForm(true);
              }}
            />
          ) : (
            <>
          {/* ── Desktop Table (hidden on mobile) ── */}
          <div className="hidden sm:block emp-dash__table-wrap overflow-x-auto">
            <table className="emp-dash__table employee-visits-table">
              <thead>
                <tr>
                  <th>S.No</th>
                  <th className="whitespace-nowrap"><div className="flex items-center gap-1"><FaCalendarAlt size={10} />Date</div></th>
                  <th className="whitespace-nowrap"><div className="flex items-center gap-1"><FaCalendarAlt size={10} />Followed Date</div></th>
                  <th>Center Name</th>
                  <th>Client &amp; Contact</th>
                  <th>Address</th>
                  {/* <th className="whitespace-nowrap">Employee Location</th> */}
                  <th style={{ textAlign:'center' }}>Visited</th>  {/* ✅ NEW COLUMN */}
                  <th style={{ textAlign:'center' }}>Status</th>
                  <th>Remarks</th>
                  <th style={{ textAlign:'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && visits.length === 0 ? (
                  <tr><td colSpan="11" className="py-10 text-center">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <div className="emp-dash__spinner"></div>
                      <span className="text-sm font-medium text-gray-500">Loading visit records…</span>
                    </div>
                  </td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan="11" className="py-14 text-center">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <FaPhone className="text-5xl text-gray-200" />
                      <p className="text-gray-500 font-semibold text-sm">No records found</p>
                      <p className="text-gray-400 text-xs">
                        {(searchQuery || searchDate || dateFrom || dateTo || statusFilter !== 'All')
                          ? 'Try adjusting your search or date filters.'
                          : 'Try adjusting filters or add a new visit record.'}
                      </p>
                      {(searchQuery || searchDate || dateFrom || dateTo || statusFilter !== 'All') ? (
                        <button onClick={clearFilters}
                          className="mt-1 inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all shadow-sm">
                          <FiTrash2 size={10} />Clear Filters
                        </button>
                      ) : (
                        <button onClick={handleOpenAddVisit}
                          className="mt-1 inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-all shadow-sm">
                          <FaPlus size={10} />Add Visit
                        </button>
                      )}
                    </div>
                  </td></tr>
                ) : (
                  <AnimatePresence>
                    {filtered.map((rec, idx) => (
                      <motion.tr key={rec._id}
                        initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}
                        transition={{ delay: Math.min(idx * 0.03, 0.4) }}
                        className="hover:bg-gray-50/60 transition-all group">
                        <td className="text-xs text-gray-400 font-medium">{idx + 1}</td>
                        <td className="whitespace-nowrap">
                          <span className="text-xs font-semibold text-gray-700">
                            {new Date(rec.createdAt).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })}
                          </span>
                        </td>
                        <td className="whitespace-nowrap">
                          {rec.followedDate ? (
                            <span className="text-xs font-semibold text-blue-600">
                              {new Date(rec.followedDate).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })}
                            </span>
                          ) : (
                            <span className="text-xs font-medium text-gray-400">—</span>
                          )}
                        </td>
                        <td><span className="font-semibold text-gray-800 text-xs whitespace-nowrap">{rec.centerName}</span></td>
                        <td>
                          <div className="flex flex-col">
                            <span className="text-xs text-gray-900 font-medium">{rec.clientName}</span>
                            <span className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                              <FaPhone size={8} />{rec.contact}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center gap-1.5 max-w-[200px]">
                            <span className="text-xs text-gray-600 truncate" title={rec.address}>{rec.address}</span>
                            {rec.addressLink && (
                              <a href={rec.addressLink} target="_blank" rel="noopener noreferrer"
                                className="text-blue-500 hover:text-blue-700 flex-shrink-0" title="Open client address in Google Maps"
                                onClick={e => e.stopPropagation()}>
                                <FaLink size={10} />
                              </a>
                            )}
                          </div>
                        </td>
                        {/* <td className="whitespace-nowrap">
                          {getEmployeeLocationUrl(rec.employeeLocation) ? (
                            <div className="flex flex-col gap-0.5">
                              <a
                                href={getEmployeeLocationUrl(rec.employeeLocation)}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={e => e.stopPropagation()}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                                title="Open captured employee location"
                              >
                                <FaMapMarkerAlt size={10} />
                                My Location
                              </a>
                              {rec.employeeLocation?.latitude != null && rec.employeeLocation?.longitude != null && (
                                <span className="text-[10px] text-gray-400">
                                  {Number(rec.employeeLocation.latitude).toFixed(5)}, {Number(rec.employeeLocation.longitude).toFixed(5)}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-xs text-gray-400">—</span>
                          )}
                        </td> */}
                        <td className="text-center">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-700">
                            {rec.visited || '1'}×
                          </span>
                        </td>
                        <td className="text-center whitespace-nowrap"><StatusBadge status={rec.status} /></td>
                        <td><span className="text-xs text-gray-500 line-clamp-2 max-w-[160px]" title={rec.remarks}>{rec.remarks || '—'}</span></td>
                        <td className="text-center whitespace-nowrap">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleOpenCalendarView(rec)}
                              className="w-7 h-7 flex items-center justify-center rounded-lg bg-teal-50 text-teal-600 hover:bg-teal-100 transition-colors"
                              title="View Followed Date in Calendar"
                            >
                              <FaEye size={11} />
                            </button>
                            <button onClick={() => { setEditRecord(rec); setShowForm(true); }}
                              className="w-7 h-7 flex items-center justify-center rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors" title="Edit">
                              <FaEdit size={11} />
                            </button>
                            <button onClick={() => { setDeleteId(rec._id); setShowDelete(true); }}
                              className="w-7 h-7 flex items-center justify-center rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors" title="Delete">
                              <FaTrash size={11} />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                )}
              </tbody>
            </table>
          </div>

          {/* ── Mobile Card List (visible only on small screens) ── */}
          <div className="block sm:hidden">
            {loading && visits.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 py-10">
                <div className="emp-dash__spinner"></div>
                <span className="text-sm font-medium text-gray-500">Loading visit records…</span>
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 py-12 px-4 text-center">
                <FaPhone className="text-5xl text-gray-200" />
                <p className="text-gray-500 font-semibold text-sm">No records found</p>
                <p className="text-gray-400 text-xs">
                  {(searchQuery || searchDate || dateFrom || dateTo || statusFilter !== 'All')
                    ? 'Try adjusting your search or date filters.'
                    : 'Try adjusting filters or add a new visit record.'}
                </p>
                {(searchQuery || searchDate || dateFrom || dateTo || statusFilter !== 'All') ? (
                  <button onClick={clearFilters}
                    className="mt-1 inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all shadow-sm">
                    <FiTrash2 size={10} />Clear Filters
                  </button>
                ) : (
                  <button onClick={handleOpenAddVisit}
                    className="mt-1 inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-all shadow-sm">
                    <FaPlus size={10} />Add Visit
                  </button>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {filtered.map((rec, idx) => (
                  <div key={rec._id} style={{
                    padding: '1rem',
                    borderBottom: idx < filtered.length - 1 ? '1px solid #f0f1f3' : 'none',
                    background: '#fff',
                  }}>
                    {/* Row 1: Serial + Date + Status + Actions */}
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{
                          minWidth: '1.5rem', height: '1.5rem', borderRadius: '6px',
                          background: '#f3f4f6', color: '#6b7280',
                          fontSize: '0.65rem', fontWeight: 700,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>{idx + 1}</span>
                        <div>
                          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#111827' }}>
                            {rec.centerName}
                          </div>
                          <div style={{ fontSize: '0.7rem', color: '#6b7280', marginTop: '0.1rem', display: 'flex', alignItems: 'center', gap: '0.3rem', flexWrap: 'wrap' }}>
                            <FaCalendarAlt style={{ fontSize: '0.6rem' }} />
                            {new Date(rec.createdAt).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })}
                            <span style={{ color: rec.followedDate ? '#2563eb' : '#9ca3af', fontWeight: 600 }}>
                              • Followed: {rec.followedDate
                                ? new Date(rec.followedDate).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })
                                : '—'}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexShrink: 0 }}>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-700">
                          {rec.visited || '1'}×
                        </span>
                        <StatusBadge status={rec.status} />
                        <button
                          type="button"
                          onClick={() => handleOpenCalendarView(rec)}
                          style={{
                            width: '1.75rem', height: '1.75rem', borderRadius: '6px',
                            background: '#f0fdfa', color: '#0d9488', border: 'none',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                          }}
                          title="View Followed Date in Calendar"
                        >
                          <FaEye size={11} />
                        </button>
                        <button onClick={() => { setEditRecord(rec); setShowForm(true); }}
                          style={{
                            width: '1.75rem', height: '1.75rem', borderRadius: '6px',
                            background: '#eff6ff', color: '#2563eb', border: 'none',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                          }} title="Edit">
                          <FaEdit size={11} />
                        </button>
                        <button onClick={() => { setDeleteId(rec._id); setShowDelete(true); }}
                          style={{
                            width: '1.75rem', height: '1.75rem', borderRadius: '6px',
                            background: '#fff1f2', color: '#ef4444', border: 'none',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                          }} title="Delete">
                          <FaTrash size={11} />
                        </button>
                      </div>
                    </div>

                    {/* Row 2: Client & Contact */}
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: '0.5rem',
                      background: '#f9fafb', borderRadius: '8px', padding: '0.45rem 0.65rem',
                      marginBottom: '0.5rem',
                    }}>
                      <div style={{
                        width: '1.6rem', height: '1.6rem', borderRadius: '6px',
                        background: '#dbeafe', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                      }}>
                        <FaPhone style={{ color: '#2563eb', fontSize: '0.65rem' }} />
                      </div>
                      <div>
                        <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#111827' }}>{rec.clientName}</div>
                        <div style={{ fontSize: '0.68rem', color: '#6b7280' }}>{rec.contact}</div>
                      </div>
                    </div>

                    {/* Row 3: Address + Map links */}
                    {(rec.address || rec.addressLink || rec.employeeLocation?.mapsLink) && (
                      <div style={{
                        background: '#f0fdf4', borderRadius: '8px', padding: '0.4rem 0.65rem',
                        marginBottom: '0.5rem', display: 'flex', alignItems: 'flex-start', gap: '0.5rem',
                      }}>
                        <FaMapMarkerAlt style={{ color: '#16a34a', fontSize: '0.7rem', marginTop: '0.1rem', flexShrink: 0 }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          {rec.address && (
                            <div style={{ fontSize: '0.72rem', color: '#374151', wordBreak: 'break-word' }}>{rec.address}</div>
                          )}
                          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.25rem', flexWrap: 'wrap' }}>
                            {rec.addressLink && (
                              <a href={rec.addressLink} target="_blank" rel="noopener noreferrer"
                                onClick={e => e.stopPropagation()}
                                style={{ fontSize: '0.68rem', color: '#2563eb', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                <FaLink size={9} /> Client Map
                              </a>
                            )}
                            {getEmployeeLocationUrl(rec.employeeLocation) ? (
                              <a href={getEmployeeLocationUrl(rec.employeeLocation)} target="_blank" rel="noopener noreferrer"
                                onClick={e => e.stopPropagation()}
                                style={{ fontSize: '0.68rem', color: '#059669', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                <FaMapMarkerAlt size={9} /> My Location
                                {rec.employeeLocation?.latitude != null && rec.employeeLocation?.longitude != null && (
                                  <span style={{ color: '#6b7280', fontWeight: 400 }}>
                                    ({Number(rec.employeeLocation.latitude).toFixed(4)}, {Number(rec.employeeLocation.longitude).toFixed(4)})
                                  </span>
                                )}
                              </a>
                            ) : (
                              <span style={{ fontSize: '0.68rem', color: '#9ca3af' }}>
                                Employee Location: —
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Row 4: Remarks */}
                    {rec.remarks && (
                      <div style={{
                        fontSize: '0.7rem', color: '#6b7280',
                        padding: '0.35rem 0.65rem',
                        background: '#fafafa', borderRadius: '6px',
                        border: '1px solid #f0f1f3',
                        wordBreak: 'break-word',
                      }}>
                        <span style={{ fontWeight: 600, color: '#9ca3af', fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Remarks: </span>
                        {rec.remarks}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer summary */}
          {!loading && filtered.length > 0 && (
            <div className="flex flex-wrap items-center justify-between px-4 sm:px-6 py-3 border-t border-gray-100 bg-gray-50/50 gap-2">
              <p className="text-xs font-semibold text-gray-500">
                Showing <span className="text-gray-900 font-bold">{filtered.length}</span> records for{' '}
                <span className="text-blue-600 font-bold">{getPeriodLabel()}</span>
              </p>
              <div className="flex items-center gap-3 text-xs text-gray-500 flex-wrap">
                <span>Leads: <strong className="text-green-600">{filtered.filter(v => v.status==='Lead').length}</strong></span>
                <span>Pending: <strong className="text-amber-600">{filtered.filter(v => v.status==='Pending').length}</strong></span>
                <span>Rejected: <strong className="text-red-500">{filtered.filter(v => v.status==='Rejected').length}</strong></span>
              </div>
            </div>
          )}
            </>
          )}
        </div>
      </main>

      <VisitFormModal
        show={showForm}
        onClose={() => setShowForm(false)}
        onSave={fetchVisits}
        editRecord={editRecord}
        employeeId={employeeId}
        capturedLocation={capturedLocation}
        locationLoading={locationLoading}
        locationError={locationError}
        onCaptureLocation={captureAddVisitLocation}
      />
      <DeleteModal show={showDelete} onClose={() => { setShowDelete(false); setDeleteId(null); }} onConfirm={handleDeleteConfirm} deleting={deleting} />

      {/* ── View Targets Modal ── */}
      <AnimatePresence>
        {showTargetModal && (
          <>
            <motion.div key="tgt-bd"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowTargetModal(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[200]" />

            <motion.div key="tgt-panel"
              initial={{ opacity: 0, scale: 0.94, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 24 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="fixed inset-0 z-[201] flex items-center justify-center p-4"
              onClick={e => e.stopPropagation()}>

              <div
                className="bg-white rounded-2xl shadow-2xl w-full flex flex-col overflow-hidden"
                style={{ maxWidth: '460px' }}
                onClick={e => e.stopPropagation()}>

                {/* Header */}
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '1rem 1.3rem',
                  background: 'linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <div style={{
                      width: '2rem', height: '2rem', borderRadius: '8px',
                      background: 'rgba(255,255,255,0.18)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <FaBullseye style={{ color: '#fff', fontSize: '1rem' }} />
                    </div>
                    <div>
                      <h2 style={{ color: '#fff', fontWeight: 700, fontSize: '0.95rem', margin: 0 }}>My Target</h2>
                      <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.7rem', margin: 0 }}>{viewTargetMonth ? new Date(`${viewTargetMonth}-01`).toLocaleDateString('en-IN', { month:'long', year:'numeric' }) : 'Select Month'}</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <input
                      type="month"
                      value={viewTargetMonth}
                      onChange={(e) => {
                        setViewTargetMonth(e.target.value);
                        fetchMyTarget(e.target.value);
                      }}
                      onClick={(e) => e.target.showPicker && e.target.showPicker()}
                      style={{
                        padding: '0.35rem 0.6rem',
                        fontSize: '0.75rem',
                        border: '1px solid rgba(255,255,255,0.3)',
                        borderRadius: '6px',
                        background: 'rgba(255,255,255,0.15)',
                        color: '#fff',
                        outline: 'none',
                        cursor: 'pointer',
                        colorScheme: 'light',
                      }}
                    />
                    <button
                      onClick={() => setShowTargetModal(false)}
                      style={{
                        width: '1.9rem', height: '1.9rem', borderRadius: '50%',
                        background: 'rgba(255,255,255,0.18)', border: 'none',
                        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#fff', transition: 'background 0.15s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.3)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.18)'}
                    >
                      <FaTimes style={{ fontSize: '0.8rem' }} />
                    </button>
                  </div>
                </div>

                {/* Body */}
                <div style={{ padding: '1.3rem', display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>

                  {targetLoading ? (
                    <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280', fontSize: '0.82rem' }}>
                      <div className="emp-dash__spinner" style={{ margin: '0 auto 0.6rem' }} />
                      Loading target...
                    </div>
                  ) : (
                    <>
                      {/* Target Count Card */}
                      <div style={{
                        background: 'linear-gradient(135deg, #ede9fe 0%, #e0e7ff 100%)',
                        borderRadius: '14px', padding: '1.1rem 1.3rem',
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      }}>
                        <div>
                          <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#6d28d9', marginBottom: '0.2rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            Monthly Target
                          </div>
                          <div style={{ fontSize: '2.4rem', fontWeight: 800, color: '#4c1d95', lineHeight: 1 }}>
                            {targetData ? targetData.target : '—'}
                          </div>
                          <div style={{ fontSize: '0.72rem', color: '#7c3aed', marginTop: '0.2rem' }}>
                            {targetData ? 'visits assigned' : 'No target set for this month'}
                          </div>
                        </div>
                        <div style={{
                          width: '3.5rem', height: '3.5rem', borderRadius: '50%',
                          background: 'rgba(124,58,237,0.15)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                          <FaBullseye style={{ fontSize: '1.6rem', color: '#7c3aed' }} />
                        </div>
                      </div>

                      {/* Progress Bar */}
                      {targetData && (
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                            <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#374151' }}>Progress</span>
                            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#4f46e5' }}>
                              {targetMonthTotal} / {targetData.target} visits
                            </span>
                          </div>
                          <div style={{ height: '10px', background: '#e5e7eb', borderRadius: '99px', overflow: 'hidden' }}>
                            <div style={{
                              height: '100%',
                              width: `${Math.min((targetMonthTotal / targetData.target) * 100, 100)}%`,
                              background: targetMonthTotal >= targetData.target
                                ? 'linear-gradient(90deg, #16a34a, #22c55e)'
                                : 'linear-gradient(90deg, #7c3aed, #4f46e5)',
                              borderRadius: '99px',
                              transition: 'width 0.6s ease',
                            }} />
                          </div>
                          <div style={{ fontSize: '0.68rem', color: '#6b7280', marginTop: '0.3rem', textAlign: 'right' }}>
                            {targetMonthTotal >= targetData.target
                              ? '🎉 Target achieved!'
                              : `${targetData.target - targetMonthTotal} more visits to reach target`}
                          </div>
                        </div>
                      )}

                      {/* Stats Grid */}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.7rem' }}>
                        <div style={{
                          background: '#eff6ff', borderRadius: '12px', padding: '0.85rem 1rem',
                          display: 'flex', alignItems: 'center', gap: '0.65rem',
                        }}>
                          <div style={{
                            width: '2rem', height: '2rem', borderRadius: '8px',
                            background: '#dbeafe', display: 'flex', alignItems: 'center', justifyContent: 'center',
                          }}>
                            <FaPhone style={{ color: '#2563eb', fontSize: '0.85rem' }} />
                          </div>
                          <div>
                            <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#1e3a8a', lineHeight: 1 }}>{targetMonthTotal}</div>
                            <div style={{ fontSize: '0.68rem', color: '#3b82f6', fontWeight: 600 }}>Total Visits</div>
                          </div>
                        </div>

                        <div style={{
                          background: '#f0fdf4', borderRadius: '12px', padding: '0.85rem 1rem',
                          display: 'flex', alignItems: 'center', gap: '0.65rem',
                        }}>
                          <div style={{
                            width: '2rem', height: '2rem', borderRadius: '8px',
                            background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center',
                          }}>
                            <FaCheckCircle style={{ color: '#16a34a', fontSize: '0.85rem' }} />
                          </div>
                          <div>
                            <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#14532d', lineHeight: 1 }}>{targetMonthLeads}</div>
                            <div style={{ fontSize: '0.68rem', color: '#16a34a', fontWeight: 600 }}>Leads</div>
                          </div>
                        </div>

                        <div style={{
                          background: '#fff1f2', borderRadius: '12px', padding: '0.85rem 1rem',
                          display: 'flex', alignItems: 'center', gap: '0.65rem',
                        }}>
                          <div style={{
                            width: '2rem', height: '2rem', borderRadius: '8px',
                            background: '#fee2e2', display: 'flex', alignItems: 'center', justifyContent: 'center',
                          }}>
                            <FaTimesCircle style={{ color: '#dc2626', fontSize: '0.85rem' }} />
                          </div>
                          <div>
                            <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#7f1d1d', lineHeight: 1 }}>{targetMonthRejected}</div>
                            <div style={{ fontSize: '0.68rem', color: '#dc2626', fontWeight: 600 }}>Rejected</div>
                          </div>
                        </div>

                        <div style={{
                          background: '#fffbeb', borderRadius: '12px', padding: '0.85rem 1rem',
                          display: 'flex', alignItems: 'center', gap: '0.65rem',
                        }}>
                          <div style={{
                            width: '2rem', height: '2rem', borderRadius: '8px',
                            background: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center',
                          }}>
                            <FiActivity style={{ color: '#d97706', fontSize: '0.85rem' }} />
                          </div>
                          <div>
                            <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#78350f', lineHeight: 1 }}>{targetMonthPending}</div>
                            <div style={{ fontSize: '0.68rem', color: '#d97706', fontWeight: 600 }}>Pending</div>
                          </div>
                        </div>
                      </div>

                      <div style={{
                        background: '#f8fafc', borderRadius: '10px', padding: '0.6rem 0.9rem',
                        fontSize: '0.72rem', color: '#64748b', textAlign: 'center',
                        border: '1px solid #e2e8f0',
                      }}>
                        📅 Data shown for <strong style={{ color: '#334155' }}>{viewTargetMonth ? new Date(`${viewTargetMonth}-01`).toLocaleDateString('en-IN', { month:'long', year:'numeric' }) : 'Select Month'}</strong>
                      </div>
                    </>
                  )}
                </div>

                {/* Footer */}
                <div style={{
                  display: 'flex', justifyContent: 'flex-end',
                  padding: '0.8rem 1.3rem',
                  borderTop: '1px solid #e5e7eb',
                  background: '#f9fafb',
                }}>
                  <button
                    onClick={() => setShowTargetModal(false)}
                    style={{
                      padding: '0.45rem 1.2rem', fontSize: '0.8rem', fontWeight: 600,
                      color: '#374151', background: '#fff',
                      border: '1.5px solid #d1d5db', borderRadius: '8px', cursor: 'pointer',
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = '#f3f4f6'}
                    onMouseLeave={e => e.currentTarget.style.background = '#fff'}
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EmployeeVisitsData;