import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import BookingModal from './BookingModal';
import {
  MapPin,
  Search,
  Plus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Phone,
  Clock,
  Award,
  Star,
  ExternalLink,
  Calendar,
  X,
  Stethoscope,
  Activity,
  ArrowRight,
  CheckCircle,
  Sparkles,
  Send
} from 'lucide-react';

// Fallback initial data in case of offline/CORS issues
const INITIAL_API_DATA = {
  clinicInfo: {
    name: "S.V.V. Clinic",
    motto: "The Right Choices",
    area: "Madhapur, Hyderabad",
    tagline: "The Right Choices for Healthcare & Family Wellness",
    phoneDisplay: "+91 95183 12766",
    phoneHref: "tel:+919518312766",
    address: "H No: 1, Sri Sai Balaji Avenue, Flat No. 301, 98/9/25/P, Arunodaya Colony, Sri Sai Nagar, Madhapur, Hyderabad, Telangana 500081",
    hours: [
      { day: "Monday", time: "9:00 AM – 9:30 PM" },
      { day: "Tuesday", time: "9:00 AM – 9:30 PM" },
      { day: "Wednesday", time: "9:00 AM – 9:30 PM" },
      { day: "Thursday", time: "9:00 AM – 9:30 PM" },
      { day: "Friday", time: "9:00 AM – 9:30 PM" },
      { day: "Saturday", time: "9:00 AM – 9:30 PM" },
      { day: "Sunday", time: "10:00 AM – 6:00 PM" }
    ],
    mapsEmbedUrl: "https://www.google.com/maps?q=SVV%20Poly%20Clinic%2C%20Sri%20Sai%20Balaji%20Avenue%2C%20Arunodaya%20Colony%2C%20Sri%20Sai%20Nagar%2C%20Madhapur%2C%20Hyderabad%2C%20Telangana%20500081&output=embed",
    directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=SVV%20Poly%20Clinic%2C%20Sri%20Sai%20Balaji%20Avenue%2C%20Arunodaya%20Colony%2C%20Sri%20Sai%20Nagar%2C%20Madhapur%2C%20Hyderabad%2C%20Telangana%20500081"
  },
  hero: {
    badge: "Trusted Healthcare in Madhapur",
    titleLine1: "Personalized Medical Care",
    titleLine2: "For You & Your Family",
    description: "Experienced doctors providing comprehensive primary care, specialist consultations, and diagnostic guidance with empathy and excellence.",
    primaryCta: "Book Appointment",
    secondaryCta: "Call Now",
    stats: [
      { value: "15+", label: "Years Experience" },
      { value: "10k+", label: "Happy Patients" },
      { value: "7 Days", label: "Open Every Week" }
    ]
  },
  about: {
    eyebrow: "About S.V.V. Clinic",
    title: "Dedicated to Compassionate and Quality Healthcare",
    paragraph1: "S.V.V. Clinic is an established multi-specialty healthcare facility located in the heart of Madhapur, Hyderabad. We provide primary healthcare, specialist doctor consultations, preventative checkups, and chronic disease management.",
    paragraph2: "Our clinic is led by seasoned physicians with deep clinical experience who take the time to listen, explain diagnoses thoroughly, and create personalized treatment pathways.",
    experienceYears: "15+ Years of Care",
    features: [
      "Senior Physicians with 20+ years experience",
      "Comprehensive diagnostics & lifestyle counseling",
      "Open 7 days a week including Sunday consultations",
      "Comfortable, hygienic, patient-first environment"
    ]
  },
  whyChooseUs: {
    items: [
      {
        title: "Experienced Medical Doctors",
        description: "15+ years of combined clinical excellence across internal medicine, family health, and surgery.",
        icon: "Award"
      },
      {
        title: "Patient-Centered Approach",
        description: "Transparent medical advice, unhurried consultations, and detailed explanations of your treatment options.",
        icon: "HeartHandshake"
      },
      {
        title: "Convenient Madhapur Location",
        description: "Easily accessible in Arunodaya Colony, Madhapur with open hours every day of the week.",
        icon: "MapPin"
      },
      {
        title: "Quick Appointment Turnaround",
        description: "Prompt confirmations over call so you never have to wait anxiously for an appointment slot.",
        icon: "Clock"
      }
    ]
  },
  services: [
    {
      id: "general-medicine",
      title: "General Medicine & Health Checkups",
      description: "Treatment for fever, infections, hypertension, diabetes, and comprehensive physical wellness evaluations.",
      tag: "Primary Care",
      icon: "Stethoscope"
    },
    {
      id: "family-health",
      title: "Family Healthcare & Wellness",
      description: "Holistic care for all age groups, preventive screenings, pediatric advice, and lifestyle management.",
      tag: "Family Wellness",
      icon: "HeartPulse"
    },
    {
      id: "surgical-consult",
      title: "Surgical Consultations & Minor Procedures",
      description: "Expert pre/post-operative evaluation, wound dressing, minor surgical procedures, and second opinions.",
      tag: "Specialist Care",
      icon: "Activity"
    },
    {
      id: "chronic-disease",
      title: "Chronic Disease Management",
      description: "Long-term care plans for hypertension, thyroid disorders, asthma, cholesterol, and diabetes.",
      tag: "Chronic Care",
      icon: "ShieldPlus"
    },
    {
      id: "diagnostics",
      title: "Lab Investigations & Diagnostic Guidance",
      description: "Fast referral and clinical evaluation for blood tests, ECG, imaging, and full body health panels.",
      tag: "Diagnostics",
      icon: "ClipboardCheck"
    },
    {
      id: "preventive-counseling",
      title: "Preventive Care & Health Counseling",
      description: "Personalized dietary counseling, immunization advice, stress management, and preventative health plans.",
      tag: "Preventive",
      icon: "Sparkles"
    }
  ],
  doctors: [
    {
      name: "Dr. S. Karunakar",
      designation: "General Physician",
      department: "General Medicine",
      qualification: "MBBS, MD (Internal Medicine)",
      specialization: "General Medicine & Chronic Care",
      experience: "15+ Years Experience",
      availability: "Mon - Sat  10:00 AM – 5:00 PM",
      bio: "Expert in preventive healthcare, general medicine, and lifestyle management. Focused on holistic and patient-centered care.",
      focusAreas: ["Preventive Care", "Lifestyle Guidance", "Health Checkups"],
      avatar: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80"
    },
    {
      name: "Dr. Abhigna Jupaka",
      designation: "Family Physician",
      department: "Family Health",
      qualification: "MBBS, DNB (Family Medicine)",
      specialization: "Family Health & Preventive Care",
      experience: "8+ Years Experience",
      availability: "Mon - Sat  10:00 AM – 5:00 PM",
      bio: "Specializing in patient-centered primary care, preventive screenings, women's health, and lifestyle counseling. Focused on holistic and compassionate family healthcare.",
      focusAreas: ["Preventive Care", "Lifestyle Guidance", "Women's Health"],
      avatar: "https://images.unsplash.com/photo-1594824813583-e29f3c5ea65c?auto=format&fit=crop&w=400&q=80"
    },
    {
      name: "Dr. Vamshi Krishna",
      designation: "Consultant Specialist & Surgeon",
      department: "General Surgery",
      qualification: "MBBS, MS, MCh",
      specialization: "Specialist Consultations & Surgical Assessments",
      experience: "10+ Years Experience",
      availability: "Mon - Sat  10:00 AM – 5:00 PM",
      bio: "Providing comprehensive specialist consultations, surgical assessments, wound care, and advanced therapeutic guidance for complex conditions.",
      focusAreas: ["Surgical Guidance", "Pre/Post-Op Care", "Clinical Evaluations"],
      avatar: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=400&q=80"
    }
  ]
};

const POPULAR_COUNTRIES = [
  { id: 'uae', name: 'United Arab Emirates', shortName: 'UAE', image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80', landmark: 'Burj Khalifa, Dubai', hospitals: '45+ Global Hospitals', tag: 'JCI Accredited' },
  { id: 'india', name: 'India', shortName: 'India', image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=600&q=80', landmark: 'Taj Mahal, Agra', hospitals: '120+ Accredited Hospitals', tag: 'Affordable World-Class Care' },
  { id: 'turkey', name: 'Turkey', shortName: 'Turkey', image: 'https://images.unsplash.com/photo-1527838832700-5059252407fa?auto=format&fit=crop&w=600&q=80', landmark: 'Blue Mosque, Istanbul', hospitals: '60+ Specialized Centers', tag: 'Renowned Surgery Hub' },
  { id: 'mexico', name: 'Mexico', shortName: 'Mexico', image: 'https://images.unsplash.com/photo-1512813195386-6cf811ad3542?auto=format&fit=crop&w=600&q=80', landmark: 'Historic Cathedral, Mexico', hospitals: '40+ Premier Clinics', tag: 'Top Medical Destination' },
  { id: 'thailand', name: 'Thailand', shortName: 'Thailand', image: 'https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=600&q=80', landmark: 'Wat Arun, Bangkok', hospitals: '55+ International Hospitals', tag: 'Pioneering Wellness' },
  { id: 'dubai', name: 'Dubai', shortName: 'Dubai', image: 'https://images.unsplash.com/photo-1580674684081-7617fbf3d745?auto=format&fit=crop&w=600&q=80', landmark: 'Burj Al Arab, Dubai', hospitals: '35+ Specialized Centers', tag: 'High-Tech Healthcare' },
  { id: 'singapore', name: 'Singapore', shortName: 'Singapore', image: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=600&q=80', landmark: 'Marina Bay, Singapore', hospitals: '30+ JCI Centers', tag: 'Clinical Excellence' },
  { id: 'germany', name: 'Germany', shortName: 'Germany', image: 'https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=600&q=80', landmark: 'Berlin & Munich', hospitals: '70+ University Clinics', tag: 'Advanced Medicine' }
];

const LOCATION_SUGGESTIONS = [
  "Madhapur, Hyderabad",
  "Hyderabad, Telangana",
  "Delhi NCR, India",
  "Mumbai, Maharashtra",
  "Dubai, UAE",
  "Bangkok, Thailand",
  "Istanbul, Turkey",
  "All Global Locations"
];

const GlobalHospitalSearch = () => {
  const navigate = useNavigate();
  const [content, setContent] = useState(INITIAL_API_DATA);
  const [loading, setLoading] = useState(false);

  // Search input states
  const [searchLocation, setSearchLocation] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Dropdown controls
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [showSpecialtyDropdown, setShowSpecialtyDropdown] = useState(false);

  // Live suggestions for main search
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState({ clinic: null, doctors: [], services: [] });

  // Search Results
  const [hasSearched, setHasSearched] = useState(false);
  const [searchResults, setSearchResults] = useState(null);

  // Doctor & Booking Modals
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingDoctor, setBookingDoctor] = useState('');

  // Refs
  const carouselRef = useRef(null);
  const locationRef = useRef(null);
  const specialtyRef = useRef(null);
  const searchInputRef = useRef(null);
  const resultsRef = useRef(null);

  // Fetch Content
  useEffect(() => {
    let isSubscribed = true;
    setLoading(true);

    fetch('https://api.svvclinic.com/api/content')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (isSubscribed && data?.success && data?.data) {
          setContent(data.data);
        }
      })
      .catch((err) => {
        console.warn('API fetch warning (using verified cached content):', err.message);
      })
      .finally(() => {
        if (isSubscribed) setLoading(false);
      });

    return () => {
      isSubscribed = false;
    };
  }, []);

  // Outside click to close dropdowns
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (locationRef.current && !locationRef.current.contains(event.target)) {
        setShowLocationDropdown(false);
      }
      if (specialtyRef.current && !specialtyRef.current.contains(event.target)) {
        setShowSpecialtyDropdown(false);
      }
      if (searchInputRef.current && !searchInputRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const specialtyOptions = React.useMemo(() => {
    const list = new Set();
    if (content.doctors) {
      content.doctors.forEach((d) => {
        if (d.department) list.add(d.department);
        if (d.specialization) list.add(d.specialization);
      });
    }
    if (content.services) {
      content.services.forEach((s) => {
        if (s.title) list.add(s.title);
        if (s.tag) list.add(s.tag);
      });
    }
    return Array.from(list);
  }, [content]);

  // Suggestion Builder
  const buildSuggestions = React.useCallback((rawQuery) => {
    const q = (rawQuery || '').trim().toLowerCase();
    if (!q) {
      return { clinic: null, doctors: [], services: [] };
    }

    const cleanQ = q.replace(/[.\s-]/g, '');
    const clinicName = (content.clinicInfo?.name || 'S.V.V. Clinic').toLowerCase();
    const cleanClinic = clinicName.replace(/[.\s-]/g, '');

    const clinicMatches =
      cleanQ.includes('svv') ||
      cleanClinic.includes(cleanQ) ||
      clinicName.includes(q) ||
      q.includes('svv') ||
      q.includes('clinic');

    const matchedDoctors = (content.doctors || []).filter((doc) => {
      const hay = [
        doc.name,
        doc.department,
        doc.designation,
        doc.specialization,
        doc.qualification,
        ...(doc.focusAreas || [])
      ].filter(Boolean).join(' ').toLowerCase();
      return hay.includes(q) || (doc.name || '').toLowerCase().replace(/[.\s-]/g, '').includes(cleanQ);
    });

    const matchedServices = (content.services || []).filter((srv) => {
      const hay = [srv.title, srv.tag, srv.description].filter(Boolean).join(' ').toLowerCase();
      return hay.includes(q);
    });

    return {
      clinic: clinicMatches ? content.clinicInfo : null,
      doctors: matchedDoctors.slice(0, 5),
      services: matchedServices.slice(0, 4)
    };
  }, [content]);

  // Execute Search
  const handleSearch = (e, overrideQuery) => {
    if (e) e.preventDefault();
    setHasSearched(true);
    setShowLocationDropdown(false);
    setShowSpecialtyDropdown(false);
    setShowSuggestions(false);

    const query = (overrideQuery !== undefined ? overrideQuery : searchQuery || '').trim().toLowerCase();
    const loc = (searchLocation || '').trim().toLowerCase();
    const spec = (selectedSpecialty || '').trim().toLowerCase();

    const cleanQ = query.replace(/[.\s-]/g, '');
    const isSVVQuery =
      cleanQ.includes('svv') ||
      query.includes('svv clinic') ||
      query.includes('s.v.v. clinic') ||
      query.includes('s.v.v') ||
      query.includes('svv poly clinic') ||
      query.includes('svv polyclinic') ||
      query.includes('clinic') ||
      (content.clinicInfo?.name && query.includes(content.clinicInfo.name.toLowerCase()));

    let matchedDoctors = [];
    let matchedServices = [];

    if (isSVVQuery) {
      matchedDoctors = content.doctors || [];
      matchedServices = content.services || [];
    } else {
      if (query || spec || loc) {
        matchedDoctors = (content.doctors || []).filter((doc) => {
          const matchQuery =
            query &&
            (doc.name.toLowerCase().includes(query) ||
              doc.department.toLowerCase().includes(query) ||
              (doc.specialization && doc.specialization.toLowerCase().includes(query)) ||
              (doc.qualification && doc.qualification.toLowerCase().includes(query)) ||
              (doc.focusAreas && doc.focusAreas.some((fa) => fa.toLowerCase().includes(query))));

          const matchSpec =
            spec &&
            (doc.department.toLowerCase().includes(spec) ||
              (doc.specialization && doc.specialization.toLowerCase().includes(spec)));

          return matchQuery || matchSpec;
        });

        matchedServices = (content.services || []).filter((srv) => {
          const matchQuery =
            query &&
            (srv.title.toLowerCase().includes(query) ||
              srv.description.toLowerCase().includes(query) ||
              (srv.tag && srv.tag.toLowerCase().includes(query)));

          const matchSpec =
            spec &&
            (srv.title.toLowerCase().includes(spec) ||
              (srv.tag && srv.tag.toLowerCase().includes(spec)));

          return matchQuery || matchSpec;
        });
      }
    }

    setSearchResults({
      doctors: matchedDoctors,
      services: matchedServices,
      clinic: isSVVQuery ? content.clinicInfo : null,
      totalCount: (isSVVQuery ? 1 : 0) + matchedDoctors.length + matchedServices.length
    });

    setTimeout(() => {
      if (resultsRef.current) {
        resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setSearchLocation('');
    setSelectedSpecialty('');
    setHasSearched(false);
    setSearchResults(null);
    setSuggestions({ clinic: null, doctors: [], services: [] });
    setShowSuggestions(false);
  };

  const scrollCarousel = (direction) => {
    if (carouselRef.current) {
      const offset = direction === 'left' ? -350 : 350;
      carouselRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  const handleCountryClick = (country) => {
    setSearchLocation(country.name);
    setSearchQuery(country.name);
    handleSearch(null, country.name);
  };

  return (
    <div className="w-full">
      {/* 1. TOP NAVY BLUE SEARCH BANNER - FIXED OVERFLOW */}
      <section className="bg-[#051c48] text-white py-14 px-4 sm:px-6 lg:px-8 relative">
        {/* Glow background accents */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-blue-400/5 rounded-full blur-2xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="max-w-4xl">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-white font-sans">
              Thousands of global hospitals. One simple search.
            </h1>
            <p className="mt-2 text-sm sm:text-base text-blue-100/80 font-normal">
              Serving seamlessly across 30+ countries in 35+ languages.
            </p>
          </div>

          <form
            onSubmit={(e) => handleSearch(e)}
            className="mt-8 bg-white/10 backdrop-blur-md p-2 rounded-2xl md:rounded-full border border-white/20 shadow-2xl flex flex-col md:flex-row items-stretch md:items-center gap-2 max-w-6xl"
          >
            {/* Input 1: Search Location */}
            <div ref={locationRef} className="relative flex-1 md:max-w-xs">
              <div className="bg-white rounded-full px-4 py-2.5 flex items-center gap-2.5 text-slate-700 text-sm shadow-sm hover:shadow focus-within:ring-2 focus-within:ring-blue-500 transition-all">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Search Location"
                  value={searchLocation}
                  onChange={(e) => setSearchLocation(e.target.value)}
                  onFocus={() => setShowLocationDropdown(true)}
                  className="w-full bg-transparent text-slate-800 placeholder-slate-400 text-sm focus:outline-none"
                />
                {searchLocation && (
                  <button
                    type="button"
                    onClick={() => setSearchLocation('')}
                    className="text-slate-400 hover:text-slate-600 p-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {showLocationDropdown && (
                <div className="absolute left-0 top-full mt-2 w-full min-w-[240px] bg-white rounded-2xl shadow-2xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-1 text-slate-800">
                  <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Popular Healthcare Locations
                  </div>
                  {LOCATION_SUGGESTIONS.map((loc, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSearchLocation(loc);
                        setShowLocationDropdown(false);
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs hover:bg-slate-50 flex items-center gap-2 text-slate-700"
                    >
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {loc}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Input 2: Select Specialty Dropdown */}
            <div ref={specialtyRef} className="relative flex-1 md:max-w-xs">
              <div
                onClick={() => setShowSpecialtyDropdown(!showSpecialtyDropdown)}
                className="bg-white rounded-full px-4 py-2.5 flex items-center justify-between gap-2.5 text-slate-700 text-sm shadow-sm cursor-pointer hover:shadow focus-within:ring-2 focus-within:ring-blue-500 transition-all select-none"
              >
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <Plus className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className={`truncate text-sm ${selectedSpecialty ? 'text-slate-800 font-medium' : 'text-slate-400'}`}>
                    {selectedSpecialty || 'Select Specialty'}
                  </span>
                </div>
                <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${showSpecialtyDropdown ? 'rotate-180' : ''}`} />
              </div>

              {showSpecialtyDropdown && (
                <div className="absolute left-0 top-full mt-2 w-full min-w-[280px] bg-white rounded-2xl shadow-2xl border border-slate-100 py-2 z-50 max-h-72 overflow-y-auto animate-in fade-in slide-in-from-top-1 text-slate-800">
                  <div className="px-3.5 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                    <span>Clinical Specialties</span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-normal">SVV Clinic API</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSpecialty('');
                      setShowSpecialtyDropdown(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-xs hover:bg-slate-50 flex items-center justify-between ${
                      !selectedSpecialty ? 'text-blue-600 font-semibold bg-blue-50/50' : 'text-slate-700'
                    }`}
                  >
                    <span>All Specialties</span>
                    {!selectedSpecialty && <CheckCircle className="w-3.5 h-3.5 text-blue-600" />}
                  </button>
                  {specialtyOptions.map((spec, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSelectedSpecialty(spec);
                        setShowSpecialtyDropdown(false);
                      }}
                      className={`w-full text-left px-3.5 py-2 text-xs hover:bg-slate-50 flex items-center justify-between ${
                        selectedSpecialty === spec ? 'text-blue-600 font-semibold bg-blue-50/50' : 'text-slate-700'
                      }`}
                    >
                      <span className="truncate pr-2">{spec}</span>
                      {selectedSpecialty === spec && <CheckCircle className="w-3.5 h-3.5 text-blue-600 shrink-0" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Input 3: Search Input with Live Suggestions */}
            <div ref={searchInputRef} className="relative flex-1">
              <div className="bg-white rounded-full px-4 py-2.5 flex items-center gap-2.5 text-slate-700 text-sm shadow-sm hover:shadow focus-within:ring-2 focus-within:ring-blue-500 transition-all">
                <Search className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Search Hospitals, Doctors, De..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSuggestions(buildSuggestions(e.target.value));
                    setShowSuggestions(true);
                  }}
                  onFocus={() => {
                    setSuggestions(buildSuggestions(searchQuery));
                    setShowSuggestions(true);
                  }}
                  className="w-full bg-transparent text-slate-800 placeholder-slate-400 text-sm focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSuggestions({ clinic: null, doctors: [], services: [] });
                      setShowSuggestions(false);
                    }}
                    className="text-slate-400 hover:text-slate-600 p-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* LIVE SUGGESTIONS DROPDOWN (FIXED WIDTH) */}
              {showSuggestions && searchQuery.trim() && (
                <div className="absolute left-0 top-full mt-2 w-[340px] sm:w-[450px] max-w-[90vw] bg-white rounded-2xl shadow-2xl border border-slate-100 py-2 z-50 max-h-96 overflow-y-auto animate-in fade-in slide-in-from-top-1 text-slate-800">
                  {/* If nothing found */}
                  {!suggestions.clinic && suggestions.doctors.length === 0 && suggestions.services.length === 0 ? (
                    <div className="px-4 py-6 text-center text-sm text-slate-500">
                      No results found for "{searchQuery}"
                    </div>
                  ) : (
                    <>
                      {/* Clinic suggestion */}
                      {suggestions.clinic && (
                        <>
                          <div className="px-3.5 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                            Clinic
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setSearchQuery(suggestions.clinic.name);
                              setShowSuggestions(false);
                              handleSearch(null, suggestions.clinic.name);
                            }}
                            className="w-full text-left px-3.5 py-2.5 hover:bg-blue-50 flex items-center gap-2.5 group transition-colors"
                          >
                            <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
                              <Stethoscope className="w-4 h-4 text-blue-600" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-800 group-hover:text-blue-700 truncate">
                                {suggestions.clinic.name}
                              </p>
                              <p className="text-[11px] text-slate-500 truncate">
                                {suggestions.clinic.area || suggestions.clinic.address}
                              </p>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-slate-300 ml-auto shrink-0 group-hover:text-blue-600 transition-transform group-hover:translate-x-1" />
                          </button>
                        </>
                      )}

                      {/* Doctors suggestions */}
                      {suggestions.doctors.length > 0 && (
                        <>
                          <div className="px-3.5 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider border-t border-slate-100 mt-1 pt-2">
                            Doctors
                          </div>
                          {suggestions.doctors.map((doc, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                setSearchQuery(doc.name);
                                setShowSuggestions(false);
                                handleSearch(null, doc.name);
                              }}
                              className="w-full text-left px-3.5 py-2 hover:bg-slate-50 flex items-center gap-2.5 group transition-colors"
                            >
                              <img
                                src={doc.avatar}
                                alt={doc.name}
                                className="w-8 h-8 rounded-full object-cover shrink-0 border border-slate-100"
                              />
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-slate-800 group-hover:text-blue-700 truncate">
                                  {doc.name}
                                </p>
                                <p className="text-[11px] text-slate-500 truncate">
                                  {doc.department} • {doc.designation}
                                </p>
                              </div>
                            </button>
                          ))}
                        </>
                      )}

                      {/* Services suggestions */}
                      {suggestions.services.length > 0 && (
                        <>
                          <div className="px-3.5 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider border-t border-slate-100 mt-1 pt-2">
                            Services
                          </div>
                          {suggestions.services.map((srv, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                setSearchQuery(srv.title);
                                setShowSuggestions(false);
                                handleSearch(null, srv.title);
                              }}
                              className="w-full text-left px-3.5 py-2 hover:bg-slate-50 flex items-center gap-2.5 group transition-colors"
                            >
                              <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
                                <Activity className="w-4 h-4 text-emerald-600" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-slate-800 group-hover:text-blue-700 truncate">
                                  {srv.title}
                                </p>
                                <p className="text-[11px] text-slate-500 truncate">{srv.tag}</p>
                              </div>
                            </button>
                          ))}
                        </>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Input 4: Blue Search Button */}
            <button
              type="submit"
              className="bg-[#0066f5] hover:bg-blue-600 active:scale-95 text-white font-medium px-8 py-2.5 rounded-full text-sm shadow-md transition-all duration-200 shrink-0 flex items-center justify-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-blue-300 cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* 2. SEARCH RESULTS SECTION */}
      {hasSearched && searchResults && (
        <section ref={resultsRef} className="bg-slate-50 border-b border-slate-200 py-10 px-4 sm:px-6 lg:px-8 animate-in fade-in duration-300">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-200">
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                    <Sparkles className="w-3 h-3" /> Search Results
                  </span>
                  <span className="text-xs text-slate-500">
                    Found {searchResults.totalCount} results
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-800 mt-1">
                  Healthcare Details for "{searchQuery || selectedSpecialty || searchLocation || 'All Services'}"
                </h3>
              </div>
              <button
                onClick={handleClearSearch}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 rounded-lg border border-slate-200 shadow-sm transition-all"
              >
                <X className="w-3.5 h-3.5" /> Close Results
              </button>
            </div>

            {/* SVV CLINIC CARD */}
            {searchResults.clinic && (
              <div className="mb-8">
                <div className="w-full max-w-sm bg-white rounded-2xl shadow-md hover:shadow-xl border border-slate-200 overflow-hidden transition-all duration-300 flex flex-col justify-between">
                  <div className="relative p-5 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white">
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-2.5 py-0.5 text-[11px] font-bold bg-white/20 backdrop-blur-md text-white rounded-full flex items-center gap-1 border border-white/20">
                        <CheckCircle className="w-3 h-3 text-blue-200" /> Verified Facility
                      </span>
                      <span className="px-2 py-0.5 text-[11px] font-bold bg-emerald-500 text-white rounded-full flex items-center gap-1 shadow-sm">
                        <Star className="w-3 h-3 fill-white text-white" /> 4.9
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-white tracking-tight">
                      {searchResults.clinic.name}
                    </h3>
                    <p className="text-xs text-blue-100 mt-1 line-clamp-1">
                      {searchResults.clinic.tagline || searchResults.clinic.motto || 'The Right Choices for Healthcare & Family Wellness'}
                    </p>
                  </div>

                  <div className="p-5 space-y-4">
                    <div className="space-y-2 text-xs text-slate-600">
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                        <span className="text-slate-700 leading-snug">
                          {searchResults.clinic.address || searchResults.clinic.area}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span className="font-semibold text-slate-800">{searchResults.clinic.phoneDisplay}</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100">
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                        Key Services
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {(content.services || []).slice(0, 3).map((srv, sIdx) => (
                          <span key={sIdx} className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md text-[11px] font-medium">
                            {srv.title}
                          </span>
                        ))}
                        {(content.services || []).length > 3 && (
                          <span className="px-2 py-0.5 text-slate-400 text-[11px] font-medium">
                            +{(content.services || []).length - 3} more
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 space-y-2">
                      <button
                        onClick={() => navigate('/clinic/svv-clinic')}
                        className="w-full py-2.5 px-4 bg-white hover:bg-blue-50 text-blue-700 border-2 border-blue-600 font-bold text-xs rounded-xl shadow-sm transition flex items-center justify-center gap-2 cursor-pointer group"
                      >
                        <span>View more</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </button>

                      <button
                        onClick={() => {
                          setBookingDoctor('');
                          setShowBookingModal(true);
                        }}
                        className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Book Appointment</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Zero Results State */}
            {searchResults.totalCount === 0 && (
              <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-6">
                <Search className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <h4 className="text-base font-semibold text-slate-700">No direct matches found</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                  Try searching specifically for "svv clinic", "Dr. Karunakar", or "General Medicine".
                </p>
                <div className="mt-4 flex items-center justify-center gap-2">
                  <button
                    onClick={() => {
                      setSearchQuery('svv clinic');
                      handleSearch(null, 'svv clinic');
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-full text-xs font-medium hover:bg-blue-700 transition"
                  >
                    Search "svv clinic"
                  </button>
                  <button
                    onClick={handleClearSearch}
                    className="px-4 py-2 bg-slate-100 text-slate-700 rounded-full text-xs font-medium hover:bg-slate-200 transition"
                  >
                    Clear Search
                  </button>
                </div>
              </div>
            )}

            {/* Doctors Results */}
            {searchResults.doctors && searchResults.doctors.length > 0 && !searchResults.clinic && (
              <div className="mb-8">
                <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-emerald-600" />
                  Verified Specialists ({searchResults.doctors.length})
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {searchResults.doctors.map((doctor, idx) => (
                    <div
                      key={idx}
                      className="bg-white rounded-2xl p-5 shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-200/80 flex flex-col justify-between group"
                    >
                      <div>
                        <div className="flex items-start gap-3.5">
                          <img
                            src={doctor.avatar || "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=200&q=80"}
                            alt={doctor.name}
                            className="w-16 h-16 rounded-2xl object-cover shadow border border-slate-100 shrink-0"
                          />
                          <div>
                            <span className="inline-block px-2 py-0.5 text-[10px] font-bold text-blue-700 bg-blue-50 rounded-md mb-1">
                              {doctor.department}
                            </span>
                            <h5 className="font-bold text-slate-900 text-base leading-snug group-hover:text-blue-600 transition-colors">
                              {doctor.name}
                            </h5>
                            <p className="text-xs text-slate-500 font-medium">{doctor.designation}</p>
                            <p className="text-[11px] text-emerald-700 font-semibold mt-0.5">{doctor.qualification}</p>
                          </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                          <div className="flex items-center gap-2">
                            <Award className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                            <span>{doctor.experience}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                            <span className="text-[11px]">{doctor.availability}</span>
                          </div>
                        </div>

                        {doctor.focusAreas && (
                          <div className="mt-3 flex flex-wrap gap-1">
                            {doctor.focusAreas.map((fa, fIdx) => (
                              <span key={fIdx} className="px-2 py-0.5 text-[10px] bg-slate-100 text-slate-600 rounded-full">
                                {fa}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="mt-5 pt-3 border-t border-slate-100 flex items-center gap-2">
                        <button
                          onClick={() => setSelectedDoctor(doctor)}
                          className="flex-1 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition text-center"
                        >
                          View Profile
                        </button>
                        <button
                          onClick={() => {
                            setBookingDoctor(doctor.name);
                            setShowBookingModal(true);
                          }}
                          className="flex-1 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition text-center shadow-sm hover:shadow"
                        >
                          Book Appt
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 3. COUNTRIES SECTION */}
      <section className="bg-white py-12 px-4 sm:px-6 lg:px-8 border-b border-slate-100">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#081e4b] tracking-tight">
                Countries
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">
                These popular countries are well-known for meeting your healthcare needs.
              </p>
            </div>

            <div className="hidden sm:flex items-center gap-2">
              <button
                onClick={() => scrollCarousel('left')}
                aria-label="Previous countries"
                className="p-2 rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors shadow-sm"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => scrollCarousel('right')}
                aria-label="Next countries"
                className="p-2 rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors shadow-sm"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            ref={carouselRef}
            className="flex gap-4 overflow-x-auto pb-4 pt-1 scroll-smooth no-scrollbar snap-x snap-mandatory"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {POPULAR_COUNTRIES.map((country) => (
              <div
                key={country.id}
                onClick={() => handleCountryClick(country)}
                className="snap-start shrink-0 w-64 sm:w-72 lg:w-80 group cursor-pointer"
              >
                <div className="relative aspect-[16/11] rounded-2xl overflow-hidden shadow-md group-hover:shadow-xl transition-all duration-300 transform group-hover:-translate-y-1 bg-slate-900">
                  <img
                    src={country.image}
                    alt={country.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"></div>

                  <div className="absolute inset-0 p-4 flex flex-col justify-between text-white">
                    <div className="flex justify-end">
                      <span className="px-2 py-0.5 text-[10px] font-semibold bg-white/20 backdrop-blur-md rounded-full text-white border border-white/20">
                        {country.tag}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-white drop-shadow-sm group-hover:text-blue-200 transition-colors">
                        {country.name}
                      </h3>
                      <p className="text-xs text-white/80 flex items-center justify-between mt-0.5">
                        <span>{country.hospitals}</span>
                        <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. DOCTOR DETAIL MODAL */}
      {selectedDoctor && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative border border-slate-100">
            <button
              onClick={() => setSelectedDoctor(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 p-1.5 rounded-full hover:bg-slate-100 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4 mb-5">
              <img
                src={selectedDoctor.avatar || "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=200&q=80"}
                alt={selectedDoctor.name}
                className="w-20 h-20 rounded-2xl object-cover shadow border"
              />
              <div>
                <span className="px-2.5 py-0.5 text-[10px] font-bold text-blue-700 bg-blue-50 rounded-full">
                  {selectedDoctor.department}
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-1">{selectedDoctor.name}</h3>
                <p className="text-xs text-slate-500 font-medium">{selectedDoctor.designation}</p>
                <p className="text-xs text-emerald-700 font-semibold mt-0.5">{selectedDoctor.qualification}</p>
              </div>
            </div>

            <div className="space-y-4 text-xs text-slate-600">
              <div>
                <span className="font-bold text-slate-800 block text-xs mb-1">About Doctor</span>
                <p className="leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  {selectedDoctor.bio}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="font-bold text-slate-800 block text-[11px]">Experience</span>
                  <p className="text-slate-600 font-medium mt-0.5">{selectedDoctor.experience}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="font-bold text-slate-800 block text-[11px]">Specialization</span>
                  <p className="text-slate-600 font-medium mt-0.5">{selectedDoctor.specialization}</p>
                </div>
              </div>

              <div className="p-3 bg-blue-50 rounded-xl border border-blue-100 flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-blue-600 shrink-0" />
                <div>
                  <span className="font-bold text-blue-900 block text-[11px]">Consultation Timings</span>
                  <span className="text-blue-800 text-xs">{selectedDoctor.availability}</span>
                </div>
              </div>

              {selectedDoctor.focusAreas && (
                <div>
                  <span className="font-bold text-slate-800 block text-[11px] mb-1.5">Key Clinical Focus</span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedDoctor.focusAreas.map((fa, i) => (
                      <span key={i} className="px-3 py-1 text-[11px] bg-slate-100 text-slate-700 rounded-full font-medium">
                        ✦ {fa}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex gap-3">
              <a
                href={`tel:+919518312766`}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition text-center flex items-center justify-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5 text-blue-600" /> Call Clinic
              </a>
              <button
                onClick={() => {
                  setSelectedDoctor(null);
                  setBookingDoctor(selectedDoctor.name);
                  setShowBookingModal(true);
                }}
                className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition text-center shadow-md flex items-center justify-center gap-1.5"
              >
                <Calendar className="w-3.5 h-3.5" /> Book Consultation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. APPOINTMENT BOOKING MODAL */}
      <BookingModal
        isOpen={showBookingModal}
        onClose={() => setShowBookingModal(false)}
        initialDoctor={bookingDoctor}
        doctors={content.doctors || INITIAL_API_DATA.doctors}
        services={content.services || INITIAL_API_DATA.services}
        clinicInfo={content.clinicInfo}
      />
    </div>
  );
};

export default GlobalHospitalSearch;
