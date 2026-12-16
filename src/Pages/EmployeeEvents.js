import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import {
  FiCalendar, FiGift, FiClock, FiActivity, FiFilter, FiTrash2,
  FiPlus, FiEdit2, FiX, FiCheck, FiRepeat, FiBell, FiGrid,
  FiList, FiTrendingUp, FiAward, FiSmile, FiEye, FiBookOpen, FiMapPin, FiBriefcase
} from 'react-icons/fi';
import {
  FaSearch, FaTimes, FaChevronDown, FaChevronUp, FaBirthdayCake, FaHeart, FaTrophy, FaPlane
} from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { API_BASE_URL } from '../config';
import '../index.css';
import './EmployeeDashboard.css';
import './EmployeeLeaves.css';

// API Service with local fallback for offline/resilience
const API_URL = `${API_BASE_URL}/events`;

const getLocalEvents = (userId) => {
  try {
    const raw = localStorage.getItem(`emp_events_${userId || 'guest'}`);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
};

const saveLocalEvents = (userId, events) => {
  try {
    localStorage.setItem(`emp_events_${userId || 'guest'}`, JSON.stringify(events));
  } catch (e) {
    console.error('Error saving events to storage:', e);
  }
};

const eventService = {
  getMyEvents: async (userId) => {
    try {
      const response = await axios.get(`${API_URL}/my-events/${userId}`);
      const data = response.data?.events || response.data?.data || response.data;
      if (Array.isArray(data)) {
        saveLocalEvents(userId, data);
        return data;
      }
      return getLocalEvents(userId);
    } catch (error) {
      console.warn('Backend events API unreachable, using local storage:', error.message);
      return getLocalEvents(userId);
    }
  },
  createEvent: async (eventData, userId) => {
    try {
      const response = await axios.post(API_URL, eventData);
      const newEvent = response.data?.event || response.data?.data || response.data;
      if (newEvent && newEvent._id) {
        const local = getLocalEvents(userId);
        saveLocalEvents(userId, [newEvent, ...local]);
        return newEvent;
      }
    } catch (error) {
      console.warn('Backend create event failed, saving locally:', error.message);
    }
    const fallbackEvent = {
      ...eventData,
      _id: 'evt_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      createdAt: new Date().toISOString()
    };
    const local = getLocalEvents(userId);
    saveLocalEvents(userId, [fallbackEvent, ...local]);
    return fallbackEvent;
  },
  updateEvent: async (id, eventData, userId) => {
    try {
      const response = await axios.put(`${API_URL}/${id}`, eventData);
      const updated = response.data?.event || response.data?.data || response.data;
      if (updated) {
        const local = getLocalEvents(userId).map(e => e._id === id ? updated : e);
        saveLocalEvents(userId, local);
        return updated;
      }
    } catch (error) {
      console.warn('Backend update event failed, updating locally:', error.message);
    }
    const updated = { ...eventData, _id: id };
    const local = getLocalEvents(userId).map(e => e._id === id ? updated : e);
    saveLocalEvents(userId, local);
    return updated;
  },
  deleteEvent: async (id, userId) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
    } catch (error) {
      console.warn('Backend delete event failed, deleting locally:', error.message);
    }
    const local = getLocalEvents(userId).filter(e => e._id !== id);
    saveLocalEvents(userId, local);
    return true;
  }
};

// Date helpers
const formatDate = (dateStr) => {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

const getDaysRemaining = (dateStr) => {
  if (!dateStr) return 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const eventDate = new Date(dateStr);
  eventDate.setHours(0, 0, 0, 0);
  const diffTime = eventDate - today;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

// Event categories metadata (Using React Icons instead of Emojis)
const EVENT_CATEGORIES = [
  { value: 'birthday', label: 'Birthday', icon: <FaBirthdayCake />, badgeClass: 'bg-rose-50 text-rose-700 border-rose-200', avatarBg: 'bg-rose-100 text-rose-600' },
  { value: 'anniversary', label: 'Anniversary', icon: <FaHeart />, badgeClass: 'bg-amber-50 text-amber-700 border-amber-200', avatarBg: 'bg-amber-100 text-amber-600' },
  { value: 'achievement', label: 'Achievement', icon: <FaTrophy />, badgeClass: 'bg-yellow-50 text-yellow-700 border-yellow-200', avatarBg: 'bg-yellow-100 text-yellow-600' },
  { value: 'appointment', label: 'Appointment', icon: <FiCalendar />, badgeClass: 'bg-blue-50 text-blue-700 border-blue-200', avatarBg: 'bg-blue-100 text-blue-600' },
  { value: 'vacation', label: 'Vacation', icon: <FaPlane />, badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200', avatarBg: 'bg-emerald-100 text-emerald-600' },
  { value: 'exam', label: 'Exam', icon: <FiBookOpen />, badgeClass: 'bg-purple-50 text-purple-700 border-purple-200', avatarBg: 'bg-purple-100 text-purple-600' },
  { value: 'other', label: 'Other', icon: <FiMapPin />, badgeClass: 'bg-slate-50 text-slate-700 border-slate-200', avatarBg: 'bg-slate-100 text-slate-600' }
];

const getCategoryConfig = (type) => {
  return EVENT_CATEGORIES.find(c => c.value === type) || EVENT_CATEGORIES[6];
};

// ============================================
// MODAL EVENT FORM COMPONENT
// ============================================
const EventForm = ({ event, onSubmit, onCancel, userId, userRole }) => {
  const [formData, setFormData] = useState({
    title: event?.title || '',
    eventType: event?.eventType || 'birthday',
    date: event?.date ? new Date(event.date).toISOString().split('T')[0] : '',
    reminderBefore: event?.reminderBefore ?? 1,
    repeat: event?.repeat || 'none',
    notes: event?.notes || ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const reminderOptions = [
    { value: 0, label: 'Same Day' },
    { value: 1, label: '1 Day Before' },
    { value: 2, label: '2 Days Before' },
    { value: 3, label: '3 Days Before' },
    { value: 7, label: '1 Week Before' },
    { value: 14, label: '2 Weeks Before' },
    { value: 30, label: '1 Month Before' }
  ];

  const repeatOptions = [
    { value: 'none', label: 'No Repeat' },
    { value: 'yearly', label: 'Yearly' }
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.date) newErrors.date = 'Date is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validate()) {
      setIsSubmitting(true);
      try {
        const submitData = {
          ...formData,
          userId: userId,
          userRole: userRole || 'employee',
          ...(event?._id && { id: event._id })
        };
        await onSubmit(submitData);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-5">
      {/* Title */}
      <div>
        <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
          Event Title <span className="text-rose-500">*</span>
        </label>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="e.g., Annual Team Meet, Mom's Birthday, Project Launch..."
          className={`w-full px-3.5 py-2.5 text-sm font-medium border rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all ${
            errors.title ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
          }`}
        />
        {errors.title && <span className="text-[11px] font-medium text-rose-500 mt-1 block">{errors.title}</span>}
      </div>

      {/* Type & Date */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
            Category <span className="text-rose-500">*</span>
          </label>
          <select
            name="eventType"
            value={formData.eventType}
            onChange={handleChange}
            className="w-full px-3.5 py-2.5 text-sm font-medium border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer"
          >
            {EVENT_CATEGORIES.map(cat => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
            Event Date <span className="text-rose-500">*</span>
          </label>
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            className={`w-full px-3.5 py-2.5 text-sm font-medium border rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 ${
              errors.date ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
            }`}
          />
          {errors.date && <span className="text-[11px] font-medium text-rose-500 mt-1 block">{errors.date}</span>}
        </div>
      </div>

      {/* Reminder & Repeat */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
            Reminder
          </label>
          <select
            name="reminderBefore"
            value={formData.reminderBefore}
            onChange={handleChange}
            className="w-full px-3.5 py-2.5 text-sm font-medium border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer"
          >
            {reminderOptions.map(opt => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
            Recurrence
          </label>
          <select
            name="repeat"
            value={formData.repeat}
            onChange={handleChange}
            className="w-full px-3.5 py-2.5 text-sm font-medium border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer"
          >
            {repeatOptions.map(opt => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Notes */}
      <div>
        <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
          Notes / Description
        </label>
        <textarea
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          placeholder="Add any reminders, venue, or details..."
          rows="3"
          className="w-full px-3.5 py-2.5 text-sm font-medium border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
        />
      </div>

      {/* Form Buttons */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="px-5 py-2.5 text-sm font-bold text-slate-700 bg-white border border-slate-300 rounded-full hover:bg-slate-50 transition-all"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-full shadow-sm transition-all disabled:opacity-50"
        >
          {isSubmitting ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : event ? (
            <><FiEdit2 className="w-4 h-4" /> Update Event</>
          ) : (
            <><FiPlus className="w-4 h-4" /> Save Event</>
          )}
        </button>
      </div>
    </form>
  );
};

// ============================================
// MAIN COMPONENT
// ============================================
const EmployeeEvents = ({ userId: propUserId, userRole: propUserRole }) => {
  const [userId, setUserId] = useState(null);
  const [userRole, setUserRole] = useState('employee');
  const [displayId, setDisplayId] = useState('');
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'upcoming', 'today', 'completed'
  const [sortBy, setSortBy] = useState('date');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Modal
  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);

  // Resolve user identification
  useEffect(() => {
    const initUser = async () => {
      const resolvedRole = propUserRole || localStorage.getItem('userRole') || 'employee';
      setUserRole(resolvedRole);

      const resolvedDisplayId = resolvedRole === 'admin'
        ? (localStorage.getItem('adminName') || localStorage.getItem('adminEmail') || 'Admin')
        : (localStorage.getItem('employeeId') || '');
      setDisplayId(resolvedDisplayId);

      let resolvedUserId = propUserId || localStorage.getItem('userId');

      if (!resolvedUserId) {
        if (resolvedRole === 'admin') {
          resolvedUserId = localStorage.getItem('adminId');
        } else {
          try {
            const empData = JSON.parse(localStorage.getItem('employeeData')) || {};
            resolvedUserId = empData._id || empData.id;
            if (!resolvedUserId) {
              const uData = JSON.parse(localStorage.getItem('userData')) || {};
              resolvedUserId = uData._id || uData.id;
            }
          } catch (e) {
            console.error('Error parsing employee/user data:', e);
          }

          if (!resolvedUserId) {
            const email = localStorage.getItem('employeeEmail');
            if (email) {
              try {
                const res = await axios.get(`${API_BASE_URL}/employees/get-employee?email=${email}`);
                if (res.data && res.data.success && res.data.data) {
                  resolvedUserId = res.data.data._id || res.data.data.id;
                  if (resolvedUserId) {
                    localStorage.setItem('userId', resolvedUserId);
                  }
                }
              } catch (err) {
                console.error('Failed to get employee ID:', err);
              }
            }
          }
        }
      }

      if (resolvedUserId) {
        setUserId(resolvedUserId);
      } else {
        setUserId('emp_default');
      }
    };

    initUser();
  }, [propUserId, propUserRole]);

  // Fetch events
  useEffect(() => {
    if (userId) {
      fetchEvents();
    }
  }, [userId]);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const list = await eventService.getMyEvents(userId);
      setEvents(list || []);
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEvent = async (eventData) => {
    try {
      const newEvent = await eventService.createEvent(eventData, userId);
      if (newEvent) {
        setEvents(prev => [newEvent, ...prev]);
      }
      setShowModal(false);
    } catch (error) {
      console.error('Error creating event:', error);
      alert('Failed to save event');
    }
  };

  const handleUpdateEvent = async (eventData) => {
    try {
      const { id, ...updateData } = eventData;
      const updatedEvent = await eventService.updateEvent(id, updateData, userId);
      if (updatedEvent) {
        setEvents(prev => prev.map(e => e._id === id ? updatedEvent : e));
      }
      setShowModal(false);
      setEditingEvent(null);
    } catch (error) {
      console.error('Error updating event:', error);
      alert('Failed to update event');
    }
  };

  const handleDeleteEvent = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    try {
      await eventService.deleteEvent(id, userId);
      setEvents(prev => prev.filter(e => e._id !== id));
    } catch (error) {
      console.error('Error deleting event:', error);
      alert('Failed to delete event');
    }
  };

  // Stats calculation
  const stats = useMemo(() => {
    const total = events.length;
    const todayCount = events.filter(e => getDaysRemaining(e.date) === 0).length;
    const upcomingCount = events.filter(e => getDaysRemaining(e.date) > 0).length;
    const completedCount = events.filter(e => getDaysRemaining(e.date) < 0).length;
    return { total, today: todayCount, upcoming: upcomingCount, completed: completedCount };
  }, [events]);

  // Card filter click handler
  const handleStatCardClick = (status) => {
    setStatusFilter(prev => prev === status ? 'all' : status);
  };

  // Filtered & Sorted events
  const filteredEvents = useMemo(() => {
    let result = [...events];

    if (statusFilter === 'upcoming') {
      result = result.filter(e => getDaysRemaining(e.date) > 0);
    } else if (statusFilter === 'today') {
      result = result.filter(e => getDaysRemaining(e.date) === 0);
    } else if (statusFilter === 'completed') {
      result = result.filter(e => getDaysRemaining(e.date) < 0);
    }

    if (selectedCategory !== 'all') {
      result = result.filter(e => e.eventType === selectedCategory);
    }

    if (selectedMonth) {
      const [year, monthNum] = selectedMonth.split('-').map(Number);
      result = result.filter(e => {
        if (!e.date) return false;
        const d = new Date(e.date);
        return d.getFullYear() === year && d.getMonth() + 1 === monthNum;
      });
    }

    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      result = result.filter(e =>
        (e.title && e.title.toLowerCase().includes(q)) ||
        (e.notes && e.notes.toLowerCase().includes(q)) ||
        (e.eventType && e.eventType.toLowerCase().includes(q))
      );
    }

    if (sortBy === 'date') {
      result.sort((a, b) => new Date(a.date) - new Date(b.date));
    } else if (sortBy === 'title') {
      result.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    }

    return result;
  }, [events, statusFilter, selectedCategory, selectedMonth, searchTerm, sortBy]);

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('all');
    setSelectedMonth('');
    setStatusFilter('all');
    setSortBy('date');
    if (window.innerWidth < 1024) setShowMobileFilters(false);
  };

  const isFilterActive = searchTerm || selectedCategory !== 'all' || selectedMonth || statusFilter !== 'all';

  // Render status / countdown pill
  const renderCountdownBadge = (days) => {
    if (days === 0) {
      return (
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-200 rounded-lg">
          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
          <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wide">Today!</span>
        </div>
      );
    }
    if (days > 0 && days <= 7) {
      return (
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-orange-50 border border-orange-200 rounded-lg">
          <FiClock className="text-orange-500 text-[10px]" />
          <span className="text-[10px] font-bold text-orange-700">In {days} day{days > 1 ? 's' : ''}</span>
        </div>
      );
    }
    if (days > 7) {
      return (
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 border border-slate-200 rounded-lg">
          <FiClock className="text-slate-400 text-[10px]" />
          <span className="text-[10px] font-bold text-slate-600">In {days} days</span>
        </div>
      );
    }
    return (
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 border border-slate-100 rounded-lg opacity-70">
        <FiClock className="text-slate-400 text-[10px]" />
        <span className="text-[10px] font-bold text-slate-500">{Math.abs(days)}d ago</span>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 w-full font-sans text-slate-800">
      <div className="w-full p-4 sm:p-6 lg:p-8">

        {/* Desktop Header */}
        <div className="hidden lg:flex items-center justify-between gap-3 flex-wrap mb-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-sm border border-indigo-100">
              <FiCalendar size={20} />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                My <span className="text-indigo-600">Events</span>
              </h1>
              <p className="text-xs font-medium text-slate-500 mt-0.5 flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-700 text-[10px] font-bold uppercase tracking-wider border border-indigo-200">
                  {userRole}
                </span>
                {displayId && <span className="text-slate-400">• {displayId}</span>}
              </p>
            </div>
          </div>

          {/* Right Toolbar */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Search */}
            <div className="relative group">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs z-10" />
              <input
                type="text"
                placeholder="Search events..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-[160px] focus:w-[240px] transition-all duration-300 ease-in-out pl-8 pr-8 py-2 text-xs font-medium border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 shadow-sm"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600 bg-white"
                >
                  <FaTimes className="text-[10px]" />
                </button>
              )}
            </div>

            {/* Category Filter Pills */}
            <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
              {[
                { value: 'all', label: 'All' },
                { value: 'birthday', label: 'Bday' },
                { value: 'anniversary', label: 'Anniv' },
                { value: 'achievement', label: 'Achiev' },
                { value: 'vacation', label: 'Trip' }
              ].map(cat => (
                <button
                  key={cat.value}
                  onClick={() => setSelectedCategory(cat.value)}
                  className={`px-3 py-1.5 text-[11px] font-bold rounded-lg transition-all whitespace-nowrap ${
                    selectedCategory === cat.value
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Month Filter */}
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="h-[34px] px-3 py-1 text-xs font-semibold border border-slate-300 rounded-xl bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none shadow-sm"
            />

            {/* Sort Filter */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-[34px] px-3 py-1 text-xs font-semibold border border-slate-300 rounded-xl bg-white text-slate-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none shadow-sm"
            >
              <option value="date">Date</option>
              <option value="title">Title</option>
            </select>

            {/* Clear Filters */}
            {isFilterActive && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-all shadow-sm whitespace-nowrap"
              >
                <FiTrash2 className="w-3.5 h-3.5" /> Clear
              </button>
            )}

            {/* Add Event Button */}
            <button
              onClick={() => {
                setEditingEvent(null);
                setShowModal(true);
              }}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-full shadow-sm transition-all whitespace-nowrap"
            >
              <FiPlus className="w-4 h-4" /> Add Event
            </button>
          </div>
        </div>

        {/* Mobile Header */}
        <div className="lg:hidden flex items-center justify-between gap-2 flex-wrap mb-4">
          <div>
            <h1 className="text-xl font-bold whitespace-nowrap flex items-center gap-2">
              My <span className="text-indigo-600">Events</span>
            </h1>
            <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">{userRole} {displayId ? `• ${displayId}` : ''}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setEditingEvent(null);
                setShowModal(true);
              }}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-full shadow-sm"
            >
              <FiPlus className="w-4 h-4" /> Add
            </button>
          </div>
        </div>

        {/* Mobile Filters Toggle Drawer */}
        <div className="lg:hidden mb-5">
          <div className="flex items-center justify-between p-3 bg-white rounded-2xl border border-slate-200 shadow-sm">
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="flex items-center gap-2 text-sm font-bold text-slate-700"
            >
              <FiFilter className="text-indigo-600 text-base" />
              <span>Filters &amp; Actions</span>
              {showMobileFilters ? <FaChevronUp className="text-slate-400 text-xs" /> : <FaChevronDown className="text-slate-400 text-xs" />}
            </button>
            <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-1 rounded-md">
              <strong>{filteredEvents.length}</strong> events
            </span>
          </div>

          <AnimatePresence>
            {showMobileFilters && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <div className="mt-3 p-4 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">Search</label>
                    <div className="relative">
                      <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                      <input
                        type="text"
                        placeholder="Search by title, notes..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 text-sm font-medium border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">Category</label>
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm font-medium border border-slate-300 bg-white text-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    >
                      <option value="all">All Categories</option>
                      {EVENT_CATEGORIES.map(cat => (
                        <option key={cat.value} value={cat.value}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">Month</label>
                      <input
                        type="month"
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs font-semibold border border-slate-300 bg-white text-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">Sort</label>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs font-semibold border border-slate-300 bg-white text-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      >
                        <option value="date">Date</option>
                        <option value="title">Title</option>
                      </select>
                    </div>
                  </div>

                  {isFilterActive && (
                    <div className="pt-3 border-t border-slate-200">
                      <button
                        onClick={clearFilters}
                        className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-bold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-all"
                      >
                        <FiTrash2 className="w-4 h-4" /> Clear All Filters
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Top KPI Stats Grid */}
        {!loading && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
            {/* Total Events */}
            <div
              className={`bg-white rounded-2xl p-4 border cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
                statusFilter === 'all' && !isFilterActive ? 'border-indigo-400 ring-2 ring-indigo-100 shadow-md' : 'border-slate-200 shadow-sm'
              }`}
              onClick={() => handleStatCardClick('all')}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Events</span>
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <FiActivity size={14} />
                </div>
              </div>
              <div className="text-2xl font-bold text-slate-900 mb-1">{stats.total}</div>
              <div className="text-[10px] font-semibold text-slate-400">tap to see all</div>
            </div>

            {/* Upcoming */}
            <div
              className={`bg-white rounded-2xl p-4 border cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
                statusFilter === 'upcoming' ? 'border-emerald-400 ring-2 ring-emerald-100 shadow-md' : 'border-slate-200 shadow-sm'
              }`}
              onClick={() => handleStatCardClick('upcoming')}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Upcoming</span>
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <FiClock size={14} />
                </div>
              </div>
              <div className="text-2xl font-bold text-slate-900 mb-1">{stats.upcoming}</div>
              <div className="text-[10px] font-semibold text-slate-400">tap to filter</div>
            </div>

            {/* Today */}
            <div
              className={`bg-white rounded-2xl p-4 border cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
                statusFilter === 'today' ? 'border-amber-400 ring-2 ring-amber-100 shadow-md' : 'border-slate-200 shadow-sm'
              }`}
              onClick={() => handleStatCardClick('today')}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Today</span>
                <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                  <FiGift size={14} />
                </div>
              </div>
              <div className="text-2xl font-bold text-slate-900 mb-1">{stats.today}</div>
              <div className="text-[10px] font-semibold text-slate-400">tap to filter</div>
            </div>

            {/* Past / Completed */}
            <div
              className={`bg-white rounded-2xl p-4 border cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
                statusFilter === 'completed' ? 'border-purple-400 ring-2 ring-purple-100 shadow-md' : 'border-slate-200 shadow-sm'
              }`}
              onClick={() => handleStatCardClick('completed')}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Completed</span>
                <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                  <FiAward size={14} />
                </div>
              </div>
              <div className="text-2xl font-bold text-slate-900 mb-1">{stats.completed}</div>
              <div className="text-[10px] font-semibold text-slate-400">tap to filter</div>
            </div>
          </div>
        )}

        {/* Active Filter Indicator */}
        {isFilterActive && (
          <div className="mb-4 flex flex-wrap items-center gap-2 px-4 py-3 bg-indigo-50/50 border border-indigo-100 rounded-xl text-xs shadow-sm">
            <span className="font-bold text-indigo-800">Active Filters:</span>
            {statusFilter !== 'all' && (
              <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-indigo-100 text-indigo-800 capitalize border border-indigo-200">
                {statusFilter}
              </span>
            )}
            {selectedCategory !== 'all' && (
              <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-purple-100 text-purple-800 capitalize border border-purple-200 flex items-center gap-1">
                {getCategoryConfig(selectedCategory).label}
              </span>
            )}
            {selectedMonth && (
              <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                {selectedMonth}
              </span>
            )}
            {searchTerm && (
              <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-slate-100 text-slate-800 border border-slate-200">
                "{searchTerm}"
              </span>
            )}
            <button
              onClick={clearFilters}
              className="ml-auto text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1"
            >
              Reset Filters <FiX />
            </button>
          </div>
        )}

        {/* Main Content Card Container */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-6 w-full">
          {loading ? (
            <div className="py-20 text-center">
              <div className="flex flex-col items-center justify-center gap-3">
                <div className="w-8 h-8 border-2 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                <span className="text-sm font-semibold text-slate-500">Loading your events...</span>
              </div>
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="py-20 text-center">
              <div className="flex flex-col items-center justify-center gap-3 max-w-sm mx-auto px-4">
                <div className="w-16 h-16 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-500 text-2xl mb-2">
                  <FiCalendar />
                </div>
                <h3 className="text-base font-bold text-slate-800">No events found</h3>
                <p className="text-xs font-medium text-slate-500 leading-relaxed">
                  {isFilterActive
                    ? 'No events match your current filter settings. Try resetting filters or search.'
                    : 'You have not added any personal events yet. Create your first event to keep track!'}
                </p>
                {isFilterActive ? (
                  <button
                    onClick={clearFilters}
                    className="mt-2 px-4 py-2 text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-full transition-colors"
                  >
                    Clear Filters
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setEditingEvent(null);
                      setShowModal(true);
                    }}
                    className="mt-2 flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-full shadow-sm transition-all"
                  >
                    <FiPlus className="w-4 h-4" /> Add Your First Event
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* ================= DESKTOP TABLE VIEW & MOBILE GRID VIEW ================= */
            <>
              {/* Desktop View (lg and above) */}
              <div className="hidden lg:block w-full overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead className="bg-slate-50/80 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-center w-16">S.No</th>
                      <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-left">Event Details</th>
                      <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-center">Category</th>
                      <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-center">Date</th>
                      <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-center">Countdown</th>
                      <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-left">Reminder</th>
                      <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-left">Notes</th>
                      <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <AnimatePresence>
                      {filteredEvents.map((event, index) => {
                        const config = getCategoryConfig(event.eventType);
                        const days = getDaysRemaining(event.date);

                        return (
                          <motion.tr
                            key={event._id || index}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: Math.min(index * 0.02, 0.3) }}
                            className="hover:bg-slate-50/60 transition-all group"
                          >
                            <td className="px-6 py-4 text-center font-bold text-slate-400 text-xs">{index + 1}</td>

                            <td className="px-6 py-4 text-left whitespace-nowrap">
                              <div className="flex items-center gap-3">
                                <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-sm shadow-inner ${config.avatarBg}`}>
                                  {config.icon}
                                </div>
                                <div className="flex flex-col">
                                  <span className="font-bold text-slate-800 text-sm group-hover:text-indigo-600 transition-colors">
                                    {event.title}
                                  </span>
                                  {event.notes && (
                                    <span className="text-[10px] text-slate-400 font-medium line-clamp-1 max-w-[200px]">
                                      {event.notes}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </td>

                            <td className="px-6 py-4 text-center whitespace-nowrap">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${config.badgeClass}`}>
                                <span>{config.label}</span>
                              </span>
                            </td>

                            <td className="px-6 py-4 text-center whitespace-nowrap">
                              <div className="flex flex-col items-center justify-center">
                                <span className="font-bold text-slate-700 text-xs">{formatDate(event.date)}</span>
                                {event.repeat === 'yearly' && (
                                  <span className="text-[9px] font-bold text-amber-600 flex items-center gap-0.5 mt-0.5">
                                    <FiRepeat /> Yearly
                                  </span>
                                )}
                              </div>
                            </td>

                            <td className="px-6 py-4 text-center whitespace-nowrap">
                              <div className="flex justify-center">
                                {renderCountdownBadge(days)}
                              </div>
                            </td>

                            <td className="px-6 py-4 text-left whitespace-nowrap">
                              <div className="flex flex-col items-start gap-1">
                                {event.reminderBefore !== undefined && event.reminderBefore !== null ? (
                                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                                    <FiBell className="text-slate-400 text-[10px]" />
                                    {event.reminderBefore === 0 ? 'Same day' : `${event.reminderBefore}d before`}
                                  </span>
                                ) : (
                                  <span className="text-slate-300 font-bold">—</span>
                                )}
                              </div>
                            </td>

                            <td className="px-6 py-4 text-left whitespace-nowrap">
                              <span className="text-xs font-medium text-slate-500 line-clamp-1 max-w-[150px]" title={event.notes}>
                                {event.notes || <span className="text-slate-300 font-bold">—</span>}
                              </span>
                            </td>

                            {/* ✅ ACTION BUTTONS (Image ke jaisa) */}
                            <td className="px-6 py-4 text-right whitespace-nowrap">
                              <div className="flex justify-end gap-2">
                                <button
                                  onClick={() => {
                                    setEditingEvent(event);
                                    setShowModal(true);
                                  }}
                                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-white border border-gray-200 shadow-sm text-green-600 hover:text-green-700 hover:bg-green-50 transition-all"
                                  title="Edit Event"
                                >
                                  <FiEdit2 className="text-sm font-bold" />
                                </button>
                                <button
                                  onClick={() => handleDeleteEvent(event._id)}
                                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-white border border-gray-200 shadow-sm text-red-600 hover:text-red-700 hover:bg-red-50 transition-all"
                                  title="Delete Event"
                                >
                                  <FiTrash2 className="text-sm font-bold" />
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

              {/* Mobile View (below lg) - Card Grid */}
              <div className="block lg:hidden divide-y divide-slate-100 bg-slate-50/40 p-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {filteredEvents.map((event, index) => {
                    const config = getCategoryConfig(event.eventType);
                    const days = getDaysRemaining(event.date);
                    return (
                      <div key={event._id || index} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start mb-3 gap-2">
                            <div className="flex items-center gap-2.5">
                              <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-sm shadow-inner ${config.avatarBg}`}>
                                {config.icon}
                              </div>
                              <div>
                                <h4 className="font-bold text-slate-800 text-sm leading-tight">{event.title}</h4>
                                <span className={`inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${config.badgeClass}`}>
                                  {config.label}
                                </span>
                              </div>
                            </div>
                            <div className="flex-shrink-0">{renderCountdownBadge(days)}</div>
                          </div>
                          
                          <div className="space-y-1.5 text-[11px] mb-3 text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-100">
                            <div className="flex items-center gap-1.5">
                              <FiCalendar className="text-slate-400" />
                              <span className="font-bold">{formatDate(event.date)}</span>
                              {event.repeat === 'yearly' && (
                                <span className="text-[9px] font-bold text-amber-600 flex items-center gap-0.5 ml-auto">
                                  <FiRepeat /> Yearly
                                </span>
                              )}
                            </div>
                            {event.reminderBefore !== undefined && (
                              <div className="flex items-center gap-1.5">
                                <FiBell className="text-slate-400" />
                                <span className="font-medium">Remind {event.reminderBefore === 0 ? 'same day' : `${event.reminderBefore}d before`}</span>
                              </div>
                            )}
                            {event.notes && (
                              <div className="truncate text-slate-500 italic mt-1 border-t border-slate-200 pt-1">
                                "{event.notes}"
                              </div>
                            )}
                          </div>
                        </div>

                        {/* ✅ Mobile Action Buttons */}
                        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 mt-auto">
                          <button
                            onClick={() => { setEditingEvent(event); setShowModal(true); }}
                            className="w-8 h-8 flex items-center justify-center rounded-lg bg-white border border-gray-200 shadow-sm text-green-600 hover:text-green-700 hover:bg-green-50 transition-all"
                          >
                            <FiEdit2 className="text-sm font-bold" />
                          </button>
                          <button
                            onClick={() => handleDeleteEvent(event._id)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg bg-white border border-gray-200 shadow-sm text-red-600 hover:text-red-700 hover:bg-red-50 transition-all"
                          >
                            <FiTrash2 className="text-sm font-bold" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* Footer */}
          {!loading && filteredEvents.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-4 border-t border-slate-200 bg-slate-50/50">
              <p className="text-xs font-semibold text-slate-500">
                Showing <span className="text-slate-800 font-bold">{filteredEvents.length}</span> of {events.length} events
              </p>
              <div className="flex flex-wrap items-center gap-4 text-[10px] font-bold text-slate-400">
                <span
                  className={`flex items-center gap-1.5 cursor-pointer hover:text-slate-700 transition-colors ${
                    selectedCategory === 'birthday' ? 'text-rose-500' : ''
                  }`}
                  onClick={() => setSelectedCategory(selectedCategory === 'birthday' ? 'all' : 'birthday')}
                >
                  <span className="w-2 h-2 bg-rose-400 rounded-full"></span> Birthdays
                </span>
                <span
                  className={`flex items-center gap-1.5 cursor-pointer hover:text-slate-700 transition-colors ${
                    selectedCategory === 'anniversary' ? 'text-amber-500' : ''
                  }`}
                  onClick={() => setSelectedCategory(selectedCategory === 'anniversary' ? 'all' : 'anniversary')}
                >
                  <span className="w-2 h-2 bg-amber-400 rounded-full"></span> Anniversaries
                </span>
                <span
                  className={`flex items-center gap-1.5 cursor-pointer hover:text-slate-700 transition-colors ${
                    selectedCategory === 'all' ? 'text-indigo-500' : ''
                  }`}
                  onClick={() => setSelectedCategory('all')}
                >
                  <span className="w-2 h-2 bg-indigo-400 rounded-full"></span> All Categories
                </span>
                {isFilterActive && (
                  <span
                    className="text-indigo-600 cursor-pointer hover:underline"
                    onClick={clearFilters}
                  >
                    Reset All
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Modern Add / Edit Event Modal */}
      <AnimatePresence>
        {showModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto"
            onClick={() => {
              setShowModal(false);
              setEditingEvent(null);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-3xl shadow-2xl border border-slate-100 w-full max-w-lg overflow-hidden my-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-slate-50/80">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    {editingEvent ? <><FiEdit2 className="text-indigo-500" /> Edit Event</> : <><FiPlus className="text-indigo-500" /> Add New Event</>}
                  </h3>
                  <p className="text-xs font-medium text-slate-500 mt-1">
                    {editingEvent ? 'Update details for this event' : 'Create an event with reminders and recurrence'}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setShowModal(false);
                    setEditingEvent(null);
                  }}
                  className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>

              <EventForm
                event={editingEvent}
                userId={userId}
                userRole={userRole}
                onSubmit={editingEvent ? handleUpdateEvent : handleCreateEvent}
                onCancel={() => {
                  setShowModal(false);
                  setEditingEvent(null);
                }}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EmployeeEvents;