import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { FiCalendar, FiGift, FiClock, FiActivity, FiFilter, FiTrash2, FiChevronRight } from 'react-icons/fi';
import { FaSearch, FaBuilding, FaChevronDown, FaChevronUp, FaBirthdayCake, FaAward } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import "../index.css";
import "./EmployeeDashboard.css";
import "./EmployeeLeaves.css";

const Events = () => {
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  // ✅ API se aane wale stats
  const [clientId, setClientId] = useState("");
const [stats, setStats] = useState({ totalEvents: 0, totalBirthdays: 0, totalAnniversaries: 0 });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('All');
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // ✅ NAYA: API Call function (server-side filtering ke saath)
const fetchCompanyEvents = useCallback(async () => {
  if (!clientId) return;   // ✅ clientId ready hone tak wait
  try {
    setLoading(true);
      
      const params = new URLSearchParams();
      if (selectedMonth) params.append('month', selectedMonth);
      if (activeTab !== 'All') {
        const typeMap = {
          'Birthdays': 'Birthday',
          'Anniversaries': 'Work Anniversary',
        };
        params.append('type', typeMap[activeTab] || activeTab);
      }
if (searchTerm) params.append('search', searchTerm);

// ✅ clientId query me bhejo
if (clientId) params.append('clientId', clientId);

const response = await axios.get(
  `https://clientapi.timelyhealth.ai/api/events/company-by-employee?${params.toString()}`
);

      if (response.data.success) {
        const { stats: fetchedStats, events: fetchedEvents } = response.data;
        
        // String dates ko Date object me convert karo
        const parsedEvents = fetchedEvents.map(ev => ({
          ...ev,
          date: new Date(ev.date),
          originalDate: ev.originalDate ? new Date(ev.originalDate) : null,
        }));

        setEvents(parsedEvents);
        setFilteredEvents(parsedEvents);
        setStats(fetchedStats);
      }
    } catch (error) {
      console.error('Error fetching company events:', error);
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, activeTab, searchTerm, clientId]);

  // ✅ Jab bhi filter change ho, API call karo
// ✅ Step 1: clientId resolve karo
useEffect(() => {
  let cid = localStorage.getItem("clientId") || localStorage.getItem("client_id") || "";
  if (!cid) {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      cid = user.clientId || user.client_id || "";
    } catch {}
  }
  console.log("✅ Events clientId:", cid);
  if (cid) setClientId(cid);
}, []);

// ✅ Step 2: clientId ready hone pe fetch karo
useEffect(() => {
  if (clientId) fetchCompanyEvents();
}, [fetchCompanyEvents, clientId]);

  const handleCardClick = (type) => {
    if (type === 'Birthday') setActiveTab('Birthdays');
    else if (type === 'Anniversary') setActiveTab('Anniversaries');
    else if (type === 'All') setActiveTab('All');
    
    if (window.innerWidth < 1024) setShowMobileFilters(false);
  };

  const formatDate = (date) =>
    new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  const clearFilters = () => {
    setSearchTerm('');
    setActiveTab('All');
    setSelectedMonth(new Date().toISOString().slice(0, 7));
    if (window.innerWidth < 1024) setShowMobileFilters(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 w-full font-sans text-slate-800">
      <div className="w-full p-4 sm:p-6 lg:p-8">
        
        {/* Page Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-sm border border-indigo-100">
              <FiCalendar size={20} />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                Upcoming <span className="text-indigo-600">Events</span>
              </h1>
              <p className="text-xs font-medium text-slate-500 mt-0.5">
                Celebrating birthdays & work anniversaries
              </p>
            </div>
          </div>

          {/* Desktop Filters */}
          <div className="hidden lg:flex items-center gap-2 flex-wrap">
            <div className="relative group">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs z-10" />
              <input
                type="text"
                placeholder="Search by name or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-[160px] focus:w-[260px] transition-all duration-300 ease-in-out pl-8 pr-3 py-2 text-xs font-medium border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 shadow-sm"
              />
            </div>

            <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
              {['All', 'Birthdays', 'Anniversaries'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1.5 text-[11px] font-bold rounded-lg transition-all whitespace-nowrap flex items-center gap-1.5 ${
                    activeTab === tab
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {tab === 'All' ? 'All' : tab === 'Birthdays' ? <><FaBirthdayCake /> Bday</> : <><FaAward /> Anniv</>}
                </button>
              ))}
            </div>

            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="h-[34px] px-3 py-1 text-xs font-semibold border border-slate-300 rounded-xl bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none shadow-sm"
            />

            {(searchTerm || activeTab !== 'All' || selectedMonth !== new Date().toISOString().slice(0, 7)) && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-all shadow-sm whitespace-nowrap"
              >
                <FiTrash2 className="w-3 h-3" /> Clear
              </button>
            )}
          </div>
        </div>

        {/* Mobile Filters Toggle */}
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
                        placeholder="Search by name or ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 text-sm font-medium border border-slate-300 rounded-xl bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">Event Type</label>
                    <div className="flex bg-slate-100 p-1 rounded-xl">
                      {['All', 'Birthdays', 'Anniversaries'].map((tab) => (
                        <button
                          key={tab}
                          onClick={() => setActiveTab(tab)}
                          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                            activeTab === tab ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600'
                          }`}
                        >
                          {tab === 'All' ? 'All' : tab === 'Birthdays' ? 'Bday' : 'Anniv'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">Month</label>
                    <input
                      type="month"
                      value={selectedMonth}
                      onChange={(e) => setSelectedMonth(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm font-semibold border border-slate-300 bg-white text-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    />
                  </div>

                  {(searchTerm || activeTab !== 'All' || selectedMonth !== new Date().toISOString().slice(0, 7)) && (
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

        {/* KPI Stat Cards */}
        {!loading && (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 mb-6">
            <div 
              className={`bg-white rounded-2xl p-4 border cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
                activeTab === 'Birthdays' ? 'border-rose-400 ring-2 ring-rose-100 shadow-md' : 'border-slate-200 shadow-sm'
              }`}
              onClick={() => handleCardClick('Birthday')}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Birthdays</span>
                <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-500 flex items-center justify-center">
                  <FiGift size={14} />
                </div>
              </div>
              {/* ✅ Stats state se count aa raha hai */}
              <div className="text-2xl font-bold text-slate-900 mb-1">{stats.totalBirthdays}</div>
              <div className="text-[10px] font-semibold text-slate-400">tap to filter</div>
            </div>

            <div 
              className={`bg-white rounded-2xl p-4 border cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
                activeTab === 'Anniversaries' ? 'border-amber-400 ring-2 ring-amber-100 shadow-md' : 'border-slate-200 shadow-sm'
              }`}
              onClick={() => handleCardClick('Anniversary')}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Anniversaries</span>
                <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-500 flex items-center justify-center">
                  <FiCalendar size={14} />
                </div>
              </div>
              {/* ✅ Stats state se count aa raha hai */}
              <div className="text-2xl font-bold text-slate-900 mb-1">{stats.totalAnniversaries}</div>
              <div className="text-[10px] font-semibold text-slate-400">tap to filter</div>
            </div>

            <div 
              className={`col-span-2 lg:col-span-1 bg-white rounded-2xl p-4 border cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
                activeTab === 'All' ? 'border-indigo-400 ring-2 ring-indigo-100 shadow-md' : 'border-slate-200 shadow-sm'
              }`}
              onClick={() => handleCardClick('All')}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Events</span>
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <FiActivity size={14} />
                </div>
              </div>
              {/* ✅ Stats state se count aa raha hai */}
              <div className="text-2xl font-bold text-slate-900 mb-1">{stats.totalEvents}</div>
              <div className="text-[10px] font-semibold text-slate-400">tap to see all</div>
            </div>
          </div>
        )}

        {/* Active Filter Indicator */}
        <AnimatePresence>
          {activeTab !== 'All' && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              className="mb-4 flex items-center gap-2 px-4 py-3 bg-indigo-50/50 border border-indigo-100 rounded-xl text-xs shadow-sm"
            >
              <span className="font-bold text-indigo-800">Showing:</span>
              <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                activeTab === 'Birthdays' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
              }`}>
                {activeTab === 'Birthdays' ? 'Birthdays Only' : 'Anniversaries Only'}
              </span>
              <button 
                onClick={() => handleCardClick('All')}
                className="ml-auto text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1"
              >
                Show All <FiChevronRight />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Events Table / List */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden w-full">
          
          {/* ✅ Desktop Table View */}
          <div className="hidden lg:block w-full overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-slate-50/80 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-center w-20">S.No</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-left">Employee</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-left">Department</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-center">Occasion</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-center">Date</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-center">Countdown</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="py-16 text-center">
                      <div className="flex flex-col items-center justify-center gap-3">
                        <div className="w-8 h-8 border-2 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                        <span className="text-sm font-semibold text-slate-500">Loading events...</span>
                      </div>
                    </td>
                  </tr>
                ) : filteredEvents.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="py-16 text-center">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mb-2">
                          <FiCalendar className="text-2xl text-slate-300" />
                        </div>
                        <p className="text-sm font-bold text-slate-700">No upcoming events found</p>
                        <p className="text-xs font-medium text-slate-500">Try switching tabs or clearing your search</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  <AnimatePresence>
                    {filteredEvents.map((event, index) => (
                      <motion.tr
                        key={event.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: Math.min(index * 0.03, 0.5) }}
                        className="hover:bg-slate-50/60 transition-all group"
                      >
                        <td className="px-6 py-4 text-center font-bold text-slate-400 text-xs">{index + 1}</td>

                        <td className="px-6 py-4 text-left whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold shadow-inner ${
                              event.type === 'Birthday' ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600'
                            }`}>
                              {event.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="flex flex-col">
                              <span className="font-bold text-slate-800 text-sm group-hover:text-indigo-600 transition-colors">
                                {event.name}
                              </span>
                              <span className="text-[10px] font-semibold text-slate-400">
                                {/* ✅ Backend se empCode aa raha hai */}
                                {event.empCode || event.empId || 'N/A'}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-left whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <FaBuilding className="text-slate-300 text-[10px] flex-shrink-0" />
                            <span className="text-xs font-semibold text-slate-600">{event.dept}</span>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-center whitespace-nowrap">
                          <div className="flex flex-col items-center justify-center gap-1">
                            <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide border ${
                              event.type === 'Birthday'
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                            }`}>
                              {event.type === 'Birthday' ? 'Birthday' : 'Anniversary'}
                            </span>
                            {event.milestone && (
                              <span className="text-[10px] font-bold text-indigo-600">
                                {event.milestone} Year{event.milestone > 1 ? 's' : ''}
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="px-6 py-4 text-center whitespace-nowrap">
                          <span className="font-bold text-slate-700 text-xs">{formatDate(event.date)}</span>
                        </td>

                        <td className="px-6 py-4 text-center whitespace-nowrap">
                          <div className="flex justify-center">
                            {event.daysRemaining === 0 ? (
                              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-200 rounded-lg">
                                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                                <span className="text-[10px] font-bold text-emerald-700 uppercase">Today!</span>
                              </div>
                            ) : event.daysRemaining <= 7 ? (
                              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-orange-50 border border-orange-200 rounded-lg">
                                <FiClock className="text-orange-500 text-[10px]" />
                                <span className="text-[10px] font-bold text-orange-700">In {event.daysRemaining} days</span>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 border border-slate-200 rounded-lg">
                                <FiClock className="text-slate-400 text-[10px]" />
                                <span className="text-[10px] font-bold text-slate-600">In {event.daysRemaining} days</span>
                              </div>
                            )}
                          </div>
                        </td>

                        <td className="px-6 py-4 text-right whitespace-nowrap">
                          <div className="flex justify-end">
                            <button className={`p-2 rounded-xl transition-all transform hover:scale-110 shadow-sm border ${
                              event.type === 'Birthday'
                                ? 'bg-rose-500 text-white hover:bg-rose-600 border-rose-400'
                                : 'bg-amber-500 text-white hover:bg-amber-600 border-amber-400'
                            }`} title={`Send wish to ${event.name}`}>
                              <FiGift className="text-xs" />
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

          {/* Mobile Card List View */}
          <div className="lg:hidden divide-y divide-slate-100">
            {loading ? (
              <div className="py-16 text-center">
                <div className="flex flex-col items-center justify-center gap-3">
                  <div className="w-8 h-8 border-2 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                  <span className="text-sm font-semibold text-slate-500">Loading...</span>
                </div>
              </div>
            ) : filteredEvents.length === 0 ? (
              <div className="py-16 text-center flex flex-col items-center justify-center gap-2">
                <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mb-2">
                  <FiCalendar className="text-2xl text-slate-300" />
                </div>
                <p className="text-sm font-bold text-slate-700">No events found</p>
              </div>
            ) : (
              filteredEvents.map((event) => (
                <div key={event.id} className="p-4 hover:bg-slate-50/60 transition-all">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold shadow-inner ${
                        event.type === 'Birthday' ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600'
                      }`}>
                        {event.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-800 text-sm">{event.name}</h4>
                        <span className="text-[10px] font-semibold text-slate-500">{event.empCode || event.empId || 'N/A'}</span>
                      </div>
                    </div>
                    
                    <button className={`p-2 rounded-xl transition-all shadow-sm border ${
                      event.type === 'Birthday'
                        ? 'bg-rose-500 text-white hover:bg-rose-600 border-rose-400'
                        : 'bg-amber-500 text-white hover:bg-amber-600 border-amber-400'
                    }`} title={`Send wish to ${event.name}`}>
                      <FiGift className="text-xs" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs mb-3 text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <div><span className="text-slate-400 font-medium">Dept:</span> <span className="font-semibold">{event.dept}</span></div>
                    <div>
                      <span className="text-slate-400 font-medium">Type:</span>{' '}
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide ${
                        event.type === 'Birthday'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}>
                        {event.type === 'Birthday' ? 'Bday' : 'Anniv'}
                      </span>
                      {event.milestone && (
                        <span className="ml-1 text-[9px] font-bold text-indigo-600">
                          ({event.milestone}Y)
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <div>
                      <span className="text-slate-400 font-medium">Date:</span>{' '}
                      <span className="font-bold text-slate-800">{formatDate(event.date)}</span>
                    </div>
                    <div>
                      {event.daysRemaining === 0 ? (
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold uppercase text-[10px]">Today!</span>
                      ) : event.daysRemaining <= 7 ? (
                        <span className="px-2.5 py-1 rounded-lg bg-orange-50 text-orange-700 border border-orange-200 font-bold text-[10px]">In {event.daysRemaining} days</span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 border border-slate-200 font-bold text-[10px]">In {event.daysRemaining} days</span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          {!loading && filteredEvents.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-4 border-t border-slate-200 bg-slate-50/50">
              <p className="text-xs font-semibold text-slate-500">
                Showing <span className="text-slate-800 font-bold">{filteredEvents.length}</span> upcoming events
              </p>
              <div className="flex flex-wrap items-center gap-4 text-[10px] font-bold text-slate-400">
                <span className={`flex items-center gap-1.5 cursor-pointer hover:text-slate-700 transition-colors ${activeTab === 'Birthdays' ? 'text-rose-500' : ''}`} onClick={() => handleCardClick('Birthday')}>
                  <span className="w-2 h-2 bg-rose-400 rounded-full"></span> Birthdays
                </span>
                <span className={`flex items-center gap-1.5 cursor-pointer hover:text-slate-700 transition-colors ${activeTab === 'Anniversaries' ? 'text-amber-500' : ''}`} onClick={() => handleCardClick('Anniversary')}>
                  <span className="w-2 h-2 bg-amber-400 rounded-full"></span> Anniversaries
                </span>
                <span className={`flex items-center gap-1.5 cursor-pointer hover:text-slate-700 transition-colors ${activeTab === 'All' ? 'text-indigo-500' : ''}`} onClick={() => handleCardClick('All')}>
                  <span className="w-2 h-2 bg-indigo-400 rounded-full"></span> All
                </span>
                <span className="text-indigo-600 cursor-pointer hover:underline" onClick={clearFilters}>
                  Reset
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Events;