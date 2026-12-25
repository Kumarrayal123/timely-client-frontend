import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaBuilding, FaMapMarkerAlt, FaSearch } from "react-icons/fa";
import { FiEdit, FiTrash2, FiMapPin, FiActivity, FiChevronUp, FiChevronDown, FiFilter, FiTrash2 as FiTrash2Icon, FiChevronLeft, FiChevronRight, FiEye, FiX, FiAlertTriangle } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config";
import "../index.css";

const LocationListPage = () => {
  const [locations, setLocations] = useState([]);
  const [filteredLocations, setFilteredLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // ─── CLIENT ID (persisted like other pages) ───
  const [clientId] = useState(() => {
    const saved =
      localStorage.getItem("clientId") ||
      localStorage.getItem("client_id") ||
      "";
    return String(saved).trim().toUpperCase();
  });

  // Search filters
  const [searchTerm, setSearchTerm] = useState("");

  // City and State filter states
  const [filterCity, setFilterCity] = useState("");
  const [filterState, setFilterState] = useState("");
  const [showCityFilter, setShowCityFilter] = useState(false);
  const [showStateFilter, setShowStateFilter] = useState(false);

  // Pin code filter
  const [filterPinCode, setFilterPinCode] = useState("");

  // Unique cities and states
  const [uniqueCities, setUniqueCities] = useState([]);
  const [uniqueStates, setUniqueStates] = useState([]);

  // Refs for click outside
  const cityFilterRef = useRef(null);
  const stateFilterRef = useRef(null);

  // ─── PERSISTED PAGINATION ───
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    limit: (() => {
      const saved = localStorage.getItem('locationList_itemsPerPage');
      return saved ? parseInt(saved, 10) : 10;
    })(),
  });

  // Edit Modal States
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editLocation, setEditLocation] = useState(null);
  const [updatedName, setUpdatedName] = useState("");
  const [updatedFullAddress, setUpdatedFullAddress] = useState("");
  const [updatedLatitude, setUpdatedLatitude] = useState("");
  const [updatedLongitude, setUpdatedLongitude] = useState("");

  // View Modal States
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewLocation, setViewLocation] = useState(null);

  // Custom Confirmation Popup States
  const [confirmPopup, setConfirmPopup] = useState({
    isOpen: false,
    title: "",
    message: "",
    actionType: "", // 'toggle' or 'delete'
    payload: null
  });

  // Click outside handlers
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (cityFilterRef.current && !cityFilterRef.current.contains(event.target)) {
        setShowCityFilter(false);
      }
      if (stateFilterRef.current && !stateFilterRef.current.contains(event.target)) {
        setShowStateFilter(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Extract unique cities and states from locations
  const extractUniqueValues = (locationsData) => {
    const cities = new Set();
    const states = new Set();

    locationsData.forEach(loc => {
      const addressParts = loc.fullAddress.split(',');
      if (addressParts.length > 1) {
        const possibleCity = addressParts[addressParts.length - 2]?.trim();
        if (possibleCity && possibleCity.length > 2) cities.add(possibleCity);
      }

      const possibleState = addressParts[addressParts.length - 1]?.trim();
      if (possibleState && possibleState.length > 2) states.add(possibleState);

      const pinMatch = loc.fullAddress.match(/\b\d{6}\b/);
      if (pinMatch) {
        const beforePin = loc.fullAddress.substring(0, pinMatch.index).trim();
        const lastComma = beforePin.lastIndexOf(',');
        if (lastComma !== -1) {
          const possibleStateFromPin = beforePin.substring(lastComma + 1).trim();
          if (possibleStateFromPin && possibleStateFromPin.length > 2) states.add(possibleStateFromPin);
        }
      }
    });

    setUniqueCities(Array.from(cities).sort());
    setUniqueStates(Array.from(states).sort());
  };

  // ─── FETCH ALL LOCATIONS (with clientId) ───
  const fetchLocations = async () => {
    try {
      if (!clientId) {
        setErrorMessage("clientId is required. Please log in again.");
        setLoading(false);
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/location/alllocation/${encodeURIComponent(clientId)}`
      );
      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Failed to fetch locations");

      const locationsData = data.locations || [];
      setLocations(locationsData);
      extractUniqueValues(locationsData);
      setFilteredLocations(locationsData);
      setLoading(false);

      setPagination(prev => ({
        ...prev,
        totalCount: locationsData.length,
        totalPages: Math.ceil(locationsData.length / prev.limit),
        currentPage: 1
      }));
    } catch (error) {
      setErrorMessage(error.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLocations();
  }, []);

  useEffect(() => {
    filterLocations();
  }, [searchTerm, filterCity, filterState, filterPinCode, locations]);

  useEffect(() => {
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  }, [searchTerm, filterCity, filterState, filterPinCode]);

  const filterLocations = () => {
    let filtered = [...locations];

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      filtered = filtered.filter(loc =>
        loc.name?.toLowerCase().includes(term) ||
        loc.fullAddress?.toLowerCase().includes(term)
      );
    }

    if (filterCity) {
      filtered = filtered.filter(loc => {
        const addressParts = loc.fullAddress.split(',');
        if (addressParts.length > 1) {
          const possibleCity = addressParts[addressParts.length - 2]?.trim();
          return possibleCity === filterCity;
        }
        return false;
      });
    }

    if (filterState) {
      filtered = filtered.filter(loc => {
        const addressParts = loc.fullAddress.split(',');
        const possibleState = addressParts[addressParts.length - 1]?.trim();
        return possibleState === filterState;
      });
    }

    if (filterPinCode.trim()) {
      filtered = filtered.filter(loc => {
        const pinMatch = loc.fullAddress.match(/\b\d{6}\b/);
        return pinMatch && pinMatch[0] === filterPinCode;
      });
    }

    filtered.sort((a, b) => {
      const statusA = a.status === "inactive" ? 1 : 0;
      const statusB = b.status === "inactive" ? 1 : 0;
      return statusA - statusB;
    });

    setFilteredLocations(filtered);
    setPagination(prev => ({
      ...prev,
      totalCount: filtered.length,
      totalPages: Math.ceil(filtered.length / prev.limit)
    }));
  };

  const clearFilters = () => {
    setSearchTerm("");
    setFilterCity("");
    setFilterState("");
    setFilterPinCode("");
    if (window.innerWidth < 640) {
      setShowMobileFilters(false);
    }
  };

  // ─── HANDLE ITEMS PER PAGE CHANGE WITH LOCALSTORAGE ───
  const handleItemsPerPageChange = (limit) => {
    setPagination({
      currentPage: 1,
      limit: limit,
      totalCount: filteredLocations.length,
      totalPages: Math.ceil(filteredLocations.length / limit)
    });
    localStorage.setItem('locationList_itemsPerPage', String(limit));
  };

  const handlePrevPage = () => {
    if (pagination.currentPage > 1) {
      setPagination(prev => ({
        ...prev,
        currentPage: prev.currentPage - 1
      }));
    }
  };

  const handleNextPage = () => {
    if (pagination.currentPage < pagination.totalPages) {
      setPagination(prev => ({
        ...prev,
        currentPage: prev.currentPage + 1
      }));
    }
  };

  const handlePageClick = (page) => {
    setPagination(prev => ({
      ...prev,
      currentPage: page
    }));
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
      } else if (i === pagination.currentPage - 3 || i === pagination.currentPage + 3) {
        pageNumbers.push("...");
      }
    }
    return pageNumbers;
  };

  const indexOfLastItem = pagination.currentPage * pagination.limit;
  const indexOfFirstItem = indexOfLastItem - pagination.limit;
  const currentItems = filteredLocations.slice(indexOfFirstItem, indexOfLastItem);

  // ─── CONFIRMATION POPUP TRIGGER ───
  const askConfirmation = (type, location) => {
    if (type === 'delete') {
      setConfirmPopup({
        isOpen: true,
        title: "Delete Location",
        message: `Are you sure you want to delete "${location.name}"? This action cannot be undone.`,
        actionType: "delete",
        payload: location
      });
    } else if (type === 'toggle') {
      const isMakingActive = location.status === "inactive";
      setConfirmPopup({
        isOpen: true,
        title: isMakingActive ? "Activate Location" : "Deactivate Location",
        message: `Are you sure you want to make "${location.name}" ${isMakingActive ? 'ACTIVE' : 'INACTIVE'}?`,
        actionType: "toggle",
        payload: location
      });
    }
  };

  // ─── ACTUAL API CALLS (clientId preserved) ───
  const executeDelete = async (id) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/location/deletelocation/${id}?clientId=${encodeURIComponent(clientId)}`,
        { method: "DELETE" }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to delete location");
      setLocations((prev) => prev.filter((loc) => loc._id !== id));
      setFilteredLocations((prev) => prev.filter((loc) => loc._id !== id));
    } catch (error) {
      setErrorMessage("❌ " + error.message);
    }
  };

  const executeToggleStatus = async (location) => {
    const newStatus = location.status === "inactive" ? "active" : "inactive";
    try {
      const response = await fetch(
        `${API_BASE_URL}/location/updatelocation/${location._id}?clientId=${encodeURIComponent(clientId)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...location, status: newStatus, clientId }),
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to update status");

      setLocations((prev) =>
        prev.map((loc) => (loc._id === location._id ? { ...loc, status: newStatus } : loc))
      );
    } catch (error) {
      setErrorMessage("❌ " + error.message);
    }
  };

  const handleConfirmAction = () => {
    if (confirmPopup.actionType === "delete") {
      executeDelete(confirmPopup.payload._id);
    } else if (confirmPopup.actionType === "toggle") {
      executeToggleStatus(confirmPopup.payload);
    }
    setConfirmPopup({ isOpen: false, title: "", message: "", actionType: "", payload: null });
  };

  const openEditModal = (location) => {
    setEditLocation(location);
    setUpdatedName(location.name);
    setUpdatedFullAddress(location.fullAddress);
    setUpdatedLatitude(location.latitude.toString());
    setUpdatedLongitude(location.longitude.toString());
    setIsEditModalOpen(true);
  };

  const openViewModal = (location) => {
    setViewLocation(location);
    setIsViewModalOpen(true);
  };

  const navigate = useNavigate();


  
  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(
        `${API_BASE_URL}/location/updatelocation/${editLocation._id}?clientId=${encodeURIComponent(clientId)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            clientId,          // 👈 sirf ye line add karo
            name: updatedName,
            fullAddress: updatedFullAddress,
            latitude: parseFloat(updatedLatitude),
            longitude: parseFloat(updatedLongitude),
          }),
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to update location");

      setLocations((prev) =>
        prev.map((loc) =>
          loc._id === editLocation._id
            ? {
              ...loc,
              name: updatedName,
              fullAddress: updatedFullAddress,
              latitude: parseFloat(updatedLatitude),
              longitude: parseFloat(updatedLongitude),
            }
            : loc
        )
      );

      setIsEditModalOpen(false);
      fetchLocations();
    } catch (error) {
      setErrorMessage("❌ " + error.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] p-4 sm:p-6 lg:p-8 font-sans text-slate-800">
      <main>

        {/* Header & Filters (Desktop) */}
        <div className="hidden lg:flex items-center justify-between gap-4 flex-wrap mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
              <FiMapPin className="text-xl" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">Location Management</h1>
              <p className="text-xs font-medium text-slate-500 mt-0.5">Manage all office locations & geo-fencing</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Search */}
            <div className="relative min-w-[200px]">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400">
                <FaSearch className="text-xs" />
              </span>
              <input
                type="text"
                placeholder="Search locations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs font-medium border border-slate-200 bg-slate-50 text-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>

            {/* City Filter */}
            <div className="relative" ref={cityFilterRef}>
              <button
                onClick={() => setShowCityFilter(!showCityFilter)}
                className={`flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-xl border transition-all whitespace-nowrap ${
                  filterCity
                    ? 'border-indigo-500 text-indigo-700 bg-indigo-50'
                    : 'border-slate-200 text-slate-700 bg-white hover:bg-slate-50'
                }`}
              >
                <FaBuilding className={filterCity ? "text-indigo-500 text-[10px]" : "text-slate-400 text-[10px]"} />
                <span className="truncate max-w-[80px]">{filterCity || "City"}</span>
                <FiChevronDown className="text-slate-400 text-[10px]" />
              </button>

              {showCityFilter && (
                <div className="absolute z-50 mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-xl max-h-60 overflow-y-auto">
                  <div
                    onClick={() => { setFilterCity(''); setShowCityFilter(false); }}
                    className="px-3 py-2 text-xs font-semibold text-slate-500 border-b border-slate-100 cursor-pointer hover:bg-indigo-50"
                  >
                    All Cities
                  </div>
                  {uniqueCities.map(city => (
                    <div
                      key={city}
                      onClick={() => { setFilterCity(city); setShowCityFilter(false); }}
                      className={`px-3 py-2 text-xs cursor-pointer hover:bg-indigo-50 ${
                        filterCity === city ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-700'
                      }`}
                    >
                      {city}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* State Filter */}
            <div className="relative" ref={stateFilterRef}>
              <button
                onClick={() => setShowStateFilter(!showStateFilter)}
                className={`flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-xl border transition-all whitespace-nowrap ${
                  filterState
                    ? 'border-indigo-500 text-indigo-700 bg-indigo-50'
                    : 'border-slate-200 text-slate-700 bg-white hover:bg-slate-50'
                }`}
              >
                <FaMapMarkerAlt className={filterState ? "text-indigo-500 text-[10px]" : "text-slate-400 text-[10px]"} />
                <span className="truncate max-w-[80px]">{filterState || "State"}</span>
                <FiChevronDown className="text-slate-400 text-[10px]" />
              </button>

              {showStateFilter && (
                <div className="absolute z-50 mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-xl max-h-60 overflow-y-auto">
                  <div
                    onClick={() => { setFilterState(''); setShowStateFilter(false); }}
                    className="px-3 py-2 text-xs font-semibold text-slate-500 border-b border-slate-100 cursor-pointer hover:bg-indigo-50"
                  >
                    All States
                  </div>
                  {uniqueStates.map(state => (
                    <div
                      key={state}
                      onClick={() => { setFilterState(state); setShowStateFilter(false); }}
                      className={`px-3 py-2 text-xs cursor-pointer hover:bg-indigo-50 ${
                        filterState === state ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-700'
                      }`}
                    >
                      {state}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Pin Code Search */}
            <input
              type="text"
              placeholder="Pin Code"
              value={filterPinCode}
              onChange={(e) => setFilterPinCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="w-[100px] px-3 py-2 text-xs font-medium border border-slate-200 bg-slate-50 text-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              maxLength="6"
            />

            <div className="h-6 w-px bg-slate-200 mx-1"></div>

            {/* Add Location Button */}
            <button
              onClick={() => {
                const isEmployee = window.location.pathname.startsWith("/emp-");
                navigate(isEmployee ? "/emp-add-location" : "/addlocation");
              }}
              className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 hover:shadow-md transition-all whitespace-nowrap"
            >
              <FiMapPin size={12} /> Add Location
            </button>

            {/* Clear Filters Button */}
            {(searchTerm || filterCity || filterState || filterPinCode) && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all shadow-sm whitespace-nowrap"
              >
                <FiTrash2Icon className="w-3.5 h-3.5" /> Clear
              </button>
            )}
          </div>
        </div>

        {/* Mobile Header */}
        <div className="lg:hidden flex items-center justify-between gap-2 flex-wrap mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
              <FiMapPin size={16} />
            </div>
            <h1 className="text-lg font-bold text-slate-900 tracking-tight">Locations</h1>
          </div>
          <button
            onClick={() => {
              const isEmployee = window.location.pathname.startsWith("/emp-");
              navigate(isEmployee ? "/emp-add-location" : "/addlocation");
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-all"
          >
            <FiMapPin size={12} /> Add
          </button>
        </div>

        {/* Mobile Filters Toggle */}
        <div className="lg:hidden mb-4">
          <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="flex items-center gap-2 text-sm font-semibold text-slate-700"
            >
              <FiFilter className="text-indigo-600 text-base" />
              <span>Filters</span>
              {showMobileFilters ? <FiChevronUp className="text-slate-400" /> : <FiChevronDown className="text-slate-400" />}
            </button>
            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md">
              {filteredLocations.length} locations
            </span>
          </div>

          {showMobileFilters && (
            <div className="mt-2 p-4 bg-white rounded-xl border border-slate-200 shadow-sm space-y-3 animate-in slide-in-from-top-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Search</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400">
                    <FaSearch className="text-sm" />
                  </span>
                  <input
                    type="text"
                    placeholder="Search by name or address..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 bg-white text-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="relative" ref={cityFilterRef}>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">City</label>
                  <button
                    onClick={() => setShowCityFilter(!showCityFilter)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-xl border transition-all bg-white ${
                      filterCity ? 'border-indigo-500 text-indigo-700 bg-indigo-50' : 'border-slate-300 text-slate-700'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      {filterCity || "All Cities"}
                    </span>
                    <FiChevronDown className="text-slate-400" />
                  </button>
                  {showCityFilter && (
                    <div className="absolute left-0 right-0 z-50 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                      <div onClick={() => { setFilterCity(''); setShowCityFilter(false); }} className="px-3 py-2.5 text-sm font-medium text-slate-500 border-b border-slate-100 cursor-pointer hover:bg-indigo-50">All Cities</div>
                      {uniqueCities.map(city => (
                        <div key={city} onClick={() => { setFilterCity(city); setShowCityFilter(false); }} className={`px-3 py-2.5 text-sm cursor-pointer hover:bg-indigo-50 ${filterCity === city ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-700'}`}>{city}</div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="relative" ref={stateFilterRef}>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">State</label>
                  <button
                    onClick={() => setShowStateFilter(!showStateFilter)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-xl border transition-all bg-white ${
                      filterState ? 'border-indigo-500 text-indigo-700 bg-indigo-50' : 'border-slate-300 text-slate-700'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      {filterState || "All States"}
                    </span>
                    <FiChevronDown className="text-slate-400" />
                  </button>
                  {showStateFilter && (
                    <div className="absolute left-0 right-0 z-50 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                      <div onClick={() => { setFilterState(''); setShowStateFilter(false); }} className="px-3 py-2.5 text-sm font-medium text-slate-500 border-b border-slate-100 cursor-pointer hover:bg-indigo-50">All States</div>
                      {uniqueStates.map(state => (
                        <div key={state} onClick={() => { setFilterState(state); setShowStateFilter(false); }} className={`px-3 py-2.5 text-sm cursor-pointer hover:bg-indigo-50 ${filterState === state ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-700'}`}>{state}</div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Pin Code</label>
                <input
                  type="text"
                  placeholder="Enter Pin Code"
                  value={filterPinCode}
                  onChange={(e) => setFilterPinCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="w-full px-3 py-2.5 text-sm border border-slate-300 bg-white text-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  maxLength="6"
                />
              </div>

              {(searchTerm || filterCity || filterState || filterPinCode) && (
                <div className="pt-3 border-t border-slate-100">
                  <button
                    onClick={clearFilters}
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-bold text-slate-600 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100 transition-all"
                  >
                    <FiTrash2Icon className="w-4 h-4" /> Clear All Filters
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Top KPI Stats Grid */}
        {!loading && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5 mb-6">
            <div className="bg-white p-4 lg:p-5 rounded-2xl border border-slate-200/60 shadow-sm relative overflow-hidden group">
              <div className="flex items-center justify-between relative">
                <div>
                  <p className="text-[11px] font-semibold text-slate-500 mb-1">Total Locations</p>
                  <h3 className="text-2xl font-bold text-slate-900">{locations.length}</h3>
                </div>
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><FiMapPin size={18} /></div>
              </div>
            </div>

            <div className="bg-white p-4 lg:p-5 rounded-2xl border border-slate-200/60 shadow-sm relative overflow-hidden group">
              <div className="flex items-center justify-between relative">
                <div>
                  <p className="text-[11px] font-semibold text-slate-500 mb-1">Active Locations</p>
                  <h3 className="text-2xl font-bold text-slate-900">{locations.filter(l => l.status !== 'inactive').length}</h3>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><FiActivity size={18} /></div>
              </div>
            </div>

            <div className="bg-white p-4 lg:p-5 rounded-2xl border border-slate-200/60 shadow-sm relative overflow-hidden group">
              <div className="flex items-center justify-between relative">
                <div>
                  <p className="text-[11px] font-semibold text-slate-500 mb-1">Unique Cities</p>
                  <h3 className="text-2xl font-bold text-slate-900">{uniqueCities.length}</h3>
                </div>
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center"><FaBuilding size={18} /></div>
              </div>
            </div>

            <div className="bg-white p-4 lg:p-5 rounded-2xl border border-slate-200/60 shadow-sm relative overflow-hidden group">
              <div className="flex items-center justify-between relative">
                <div>
                  <p className="text-[11px] font-semibold text-slate-500 mb-1">Unique States</p>
                  <h3 className="text-2xl font-bold text-slate-900">{uniqueStates.length}</h3>
                </div>
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center"><FaMapMarkerAlt size={18} /></div>
              </div>
            </div>
          </div>
        )}

        {/* Loading / Error */}
        {loading && (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-3 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
              <p className="text-sm font-semibold text-slate-500">Loading locations...</p>
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="p-4 mb-4 text-sm font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl">
            ❌ {errorMessage}
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredLocations.length === 0 && (
          <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/60 shadow-sm flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 mb-4">
              <FiMapPin size={24} />
            </div>
            <h3 className="text-lg font-bold text-slate-900">No locations found</h3>
            <p className="mt-1 text-sm text-slate-500 max-w-sm">
              {(searchTerm || filterCity || filterState || filterPinCode)
                ? "We couldn't find any locations matching your current filters. Try adjusting them."
                : "Get started by adding your first office location to the system."}
            </p>
            {(searchTerm || filterCity || filterState || filterPinCode) && (
              <button
                onClick={clearFilters}
                className="mt-4 px-4 py-2 text-xs font-bold text-indigo-600 bg-indigo-50 rounded-xl hover:bg-indigo-100 transition-all"
              >
                Clear All Filters
              </button>
            )}
          </div>
        )}

        {/* Table Card */}
        {!loading && filteredLocations.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden flex flex-col">
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-sm text-left">
                {/* OVERRIDE GLOBAL CSS WITH INLINE STYLES TO FORCE HEADER COLOR */}
                <thead
                  style={{ backgroundColor: '#f8fafc' }}
                  className="border-b border-slate-200"
                >
                  <tr>
                    <th style={{ color: '#475569', fontWeight: '700' }} className="px-5 py-4 text-xs text-center uppercase tracking-wider">S.No</th>
                    <th style={{ color: '#475569', fontWeight: '700' }} className="px-5 py-4 text-xs uppercase tracking-wider">Location Name</th>
                    <th style={{ color: '#475569', fontWeight: '700' }} className="px-5 py-4 text-xs uppercase tracking-wider">Full Address</th>
                    <th style={{ color: '#475569', fontWeight: '700' }} className="px-5 py-4 text-xs text-center uppercase tracking-wider">City</th>
                    <th style={{ color: '#475569', fontWeight: '700' }} className="px-5 py-4 text-xs text-center uppercase tracking-wider">State</th>
                    <th style={{ color: '#475569', fontWeight: '700' }} className="px-5 py-4 text-xs text-center uppercase tracking-wider">Pin Code</th>
                    <th style={{ color: '#475569', fontWeight: '700' }} className="px-5 py-4 text-xs text-center uppercase tracking-wider hidden md:table-cell">Coordinates</th>
                    <th style={{ color: '#475569', fontWeight: '700' }} className="px-5 py-4 text-xs text-center uppercase tracking-wider">Status</th>
                    <th style={{ color: '#475569', fontWeight: '700' }} className="px-5 py-4 text-xs text-center uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <AnimatePresence>
                    {currentItems.map((loc, index) => {
                      const addressParts = loc.fullAddress.split(',');
                      const city = addressParts.length > 1 ? addressParts[addressParts.length - 2]?.trim() : '-';
                      const state = addressParts.length > 0 ? addressParts[addressParts.length - 1]?.trim() : '-';
                      const pinMatch = loc.fullAddress.match(/\b\d{6}\b/);
                      const pinCode = pinMatch ? pinMatch[0] : '-';

                      return (
                        <motion.tr
                          key={loc._id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.2, delay: index * 0.02 }}
                          className="hover:bg-slate-50 transition-colors group"
                        >
                          <td className="px-5 py-4 text-center font-bold text-slate-400 text-xs">
                            {indexOfFirstItem + index + 1}
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
                                <FiMapPin size={14} />
                              </div>
                              <span className="font-bold text-slate-800 text-xs">{loc.name}</span>
                            </div>
                          </td>
                          <td className="px-5 py-4 text-slate-500 text-xs max-w-xs truncate" title={loc.fullAddress}>
                            {loc.fullAddress}
                          </td>
                          <td className="px-5 py-4 text-center">
                            <span className="inline-flex items-center px-2 py-1 bg-slate-100 text-slate-600 rounded-md text-[10px] font-bold">
                              {city}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-center text-slate-500 text-xs font-medium">
                            {state}
                          </td>
                          <td className="px-5 py-4 text-center font-mono text-[11px] font-semibold text-slate-600">
                            {pinCode}
                          </td>
                          <td className="px-5 py-4 text-center hidden md:table-cell">
                            <div className="flex flex-col items-center gap-0.5">
                              <span className="text-[10px] text-slate-500 font-mono bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">{loc.latitude}</span>
                              <span className="text-[10px] text-slate-500 font-mono bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">{loc.longitude}</span>
                            </div>
                          </td>
                          <td className="px-5 py-4 text-center">
                            {/* TOGGLE BUTTON (BLUE CAPSULE) */}
                            <button
                              onClick={() => askConfirmation('toggle', loc)}
                              className={`relative inline-flex items-center h-6 w-12 rounded-full transition-colors duration-300 focus:outline-none ${
                                loc.status === "inactive" ? "bg-slate-300" : "bg-blue-600"
                              }`}
                              title={loc.status === "inactive" ? "Click to make Active" : "Click to make Inactive"}
                            >
                              <span
                                className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform duration-300 shadow-sm ${
                                  loc.status === "inactive" ? "translate-x-1" : "translate-x-7"
                                }`}
                              />
                              <span className={`absolute text-[8px] font-bold uppercase tracking-wider ${
                                loc.status === "inactive" ? "right-1 text-slate-500" : "left-1 text-white"
                              }`}>
                                {loc.status === "inactive" ? "OFF" : "ON"}
                              </span>
                            </button>
                          </td>
                          <td className="px-5 py-4 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              {/* VIEW BUTTON */}
                              <button
                                onClick={() => openViewModal(loc)}
                                className="p-1.5 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                                title="View Details"
                              >
                                <FiEye size={14} />
                              </button>
                              <button
                                onClick={() => openEditModal(loc)}
                                className="p-1.5 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
                                title="Edit Location"
                              >
                                <FiEdit size={14} />
                              </button>
                              <button
                                onClick={() => askConfirmation('delete', loc)}
                                className="p-1.5 text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors"
                                title="Delete Location"
                              >
                                <FiTrash2 size={14} />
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

            {/* ─── PAGINATION SECTION ─── */}
            {filteredLocations.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-5 py-4 border-t border-slate-100 bg-slate-50/50">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium">
                  <span>Showing</span>
                  <span className="font-bold text-slate-800">{filteredLocations.length > 0 ? indexOfFirstItem + 1 : 0}</span>
                  <span>to</span>
                  <span className="font-bold text-slate-800">{Math.min(indexOfLastItem, filteredLocations.length)}</span>
                  <span>of</span>
                  <span className="font-bold text-slate-800">{filteredLocations.length}</span>
                  <span>records</span>

                  <select
                    value={pagination.limit}
                    onChange={(e) => handleItemsPerPageChange(Number(e.target.value))}
                    className="ml-2 px-2 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
                  >
                    <option value={5}>5 per page</option>
                    <option value={10}>10 per page</option>
                    <option value={20}>20 per page</option>
                    <option value={50}>50 per page</option>
                  </select>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={handlePrevPage}
                    disabled={pagination.currentPage === 1}
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors bg-white"
                  >
                    <FiChevronLeft size={16} />
                  </button>

                  {getPageNumbers().map((page, index) => (
                    page === "..." ? (
                      <span key={index} className="px-2 text-slate-400 text-xs font-bold">...</span>
                    ) : (
                      <button
                        key={index}
                        onClick={() => handlePageClick(page)}
                        className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs font-bold transition-colors ${
                          pagination.currentPage === page
                            ? "bg-indigo-600 text-white shadow-sm"
                            : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        {page}
                      </button>
                    )
                  ))}

                  <button
                    onClick={handleNextPage}
                    disabled={pagination.currentPage === pagination.totalPages}
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors bg-white"
                  >
                    <FiChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ─── VIEW DETAILS POPUP ─── */}
        {isViewModalOpen && viewLocation && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
              {/* Header */}
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <FiMapPin className="text-indigo-600" /> Location Details
                </h3>
                <button
                  onClick={() => setIsViewModalOpen(false)}
                  className="p-1.5 rounded-full bg-slate-200/50 text-slate-500 hover:bg-slate-200 hover:text-slate-800 transition-colors"
                >
                  <FiX size={16} />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 space-y-4">
                <div>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide mb-1">Location Name</p>
                  <p className="text-sm font-bold text-slate-900">{viewLocation.name}</p>
                </div>

                <div>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide mb-1">Full Address</p>
                  <p className="text-sm font-medium text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                    {viewLocation.fullAddress}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide mb-1">Latitude</p>
                    <p className="text-sm font-mono font-semibold text-slate-800 bg-slate-50 p-2 rounded-lg border border-slate-100">
                      {viewLocation.latitude}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide mb-1">Longitude</p>
                    <p className="text-sm font-mono font-semibold text-slate-800 bg-slate-50 p-2 rounded-lg border border-slate-100">
                      {viewLocation.longitude}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide mb-1">Status</p>
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wide border ${
                    viewLocation.status === 'inactive'
                      ? 'bg-slate-100 text-slate-600 border-slate-200'
                      : 'bg-blue-50 text-blue-700 border-blue-200'
                  }`}>
                    {viewLocation.status === 'inactive' ? 'Inactive' : 'Active'}
                  </span>
                </div>
              </div>

              {/* Footer */}
              <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
                <button
                  onClick={() => setIsViewModalOpen(false)}
                  className="px-5 py-2 text-sm font-bold text-white bg-indigo-600 rounded-full hover:bg-indigo-700 shadow-sm transition-all"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ─── EDIT MODAL ─── */}
        {isEditModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-md p-6 bg-white rounded-2xl shadow-2xl animate-in zoom-in-95 duration-200">
              <h3 className="mb-5 text-lg font-bold text-slate-900 flex items-center gap-2">
                <FiEdit className="text-indigo-600" /> Edit Location
              </h3>
              <form onSubmit={handleUpdate} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Location Name</label>
                  <input
                    type="text"
                    value={updatedName}
                    onChange={(e) => setUpdatedName(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm font-medium border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Full Address</label>
                  <textarea
                    value={updatedFullAddress}
                    onChange={(e) => setUpdatedFullAddress(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm font-medium border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-y"
                    rows="3"
                    required
                  ></textarea>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Latitude</label>
                    <input
                      type="text"
                      value={updatedLatitude}
                      onChange={(e) => setUpdatedLatitude(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm font-medium border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1.5 uppercase tracking-wide">Longitude</label>
                    <input
                      type="text"
                      value={updatedLongitude}
                      onChange={(e) => setUpdatedLongitude(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm font-medium border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="px-5 py-2 text-sm font-bold text-slate-600 bg-white border border-slate-300 rounded-full hover:bg-slate-50 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-sm font-bold text-white bg-indigo-600 rounded-full hover:bg-indigo-700 shadow-sm transition-all"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ─── CUSTOM CONFIRMATION POPUP ─── */}
        {confirmPopup.isOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-xs bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
              <div className="p-5 flex flex-col items-center text-center">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 ${
                  confirmPopup.actionType === 'delete' ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'
                }`}>
                  {confirmPopup.actionType === 'delete' ? <FiTrash2 size={24} /> : <FiAlertTriangle size={24} />}
                </div>
                <h3 className="text-sm font-bold text-slate-900 mb-1">{confirmPopup.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {confirmPopup.message}
                </p>
              </div>
              <div className="flex border-t border-slate-100">
                <button
                  onClick={() => setConfirmPopup({ isOpen: false, title: "", message: "", actionType: "", payload: null })}
                  className="flex-1 py-3 text-xs font-bold text-slate-600 bg-slate-50 hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <div className="w-px bg-slate-100"></div>
                <button
                  onClick={handleConfirmAction}
                  className={`flex-1 py-3 text-xs font-bold text-white transition-colors ${
                    confirmPopup.actionType === 'delete'
                      ? 'bg-rose-600 hover:bg-rose-700'
                      : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default LocationListPage;