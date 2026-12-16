
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Clock,
  Award,
  Calendar,
  CheckCircle,
  ArrowLeft,
  Star,
  ExternalLink,
  Shield,
  Stethoscope,
  Activity,
  Heart,
  Sparkles,
  Users,
  MessageCircle,
  Building,
  Check,
  Send,
  X
} from 'lucide-react';
import TimelyNavbar from '../Components/TimelyNavbar';
import TimelyFooter from './TimelyFooter';
import BookingModal from '../Components/BookingModal';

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
    eyebrow: "Why Patients Choose Us",
    title: "Clinical Excellence With Human Warmth",
    subtitle: "We believe medical care should be attentive, transparent, and built on trust.",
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
      focusAreas: [
        "Preventive Care",
        "Lifestyle Guidance",
        "Health Checkups"
      ],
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
      focusAreas: [
        "Preventive Care",
        "Lifestyle Guidance",
        "Women's Health"
      ],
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
      focusAreas: [
        "Surgical Guidance",
        "Pre/Post-Op Care",
        "Clinical Evaluations"
      ],
      avatar: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=400&q=80"
    }
  ],
  footer: {
    emergencyNote: "For severe medical emergencies, please visit the nearest hospital emergency room immediately.",
    copyright: "© 2026 S.V.V. Clinic. All rights reserved."
  }
};

const ClinicDetailsPage = () => {
  const navigate = useNavigate();
  const { slug } = useParams();
  const [content, setContent] = useState(INITIAL_API_DATA);
  const [activeTab, setActiveTab] = useState('about'); // 'about' | 'doctors' | 'services' | 'location'

  // Booking Modal state
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingDoctor, setBookingDoctor] = useState('');

  // Fetch API content
  useEffect(() => {
    let isSubscribed = true;
    fetch('https://api.svvclinic.com/api/content')
      .then((res) => res.json())
      .then((data) => {
        if (isSubscribed && data?.success && data?.data) {
          setContent(data.data);
        }
      })
      .catch((err) => {
        console.warn('SVV Clinic API fetch note (using cached data):', err);
      });

    return () => {
      isSubscribed = false;
    };
  }, []);

  const openBookingForDoctor = (doctorName) => {
    setBookingDoctor(doctorName);
    setShowBookingModal(true);
  };

  const clinic = content.clinicInfo || INITIAL_API_DATA.clinicInfo;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <TimelyNavbar />

      {/* Top Breadcrumb & Return to Search */}
      <div className="bg-white border-b border-slate-200 pt-24 pb-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-blue-600 transition group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Home & Search
          </button>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="hidden sm:inline">Healthcare Network</span>
            <span className="hidden sm:inline">/</span>
            <span className="text-blue-600 font-semibold">{clinic.name}</span>
          </div>
        </div>
      </div>

      {/* HERO BANNER SECTION */}
      <section className="bg-gradient-to-br from-[#06183e] via-[#092257] to-[#041334] text-white py-12 md:py-16 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            <div className="lg:col-span-2">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="px-3 py-1 text-xs font-bold bg-blue-500/20 text-blue-200 border border-blue-400/30 rounded-full flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-blue-400" /> Verified Medical Facility
                </span>
                <span className="px-3 py-1 text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 rounded-full">
                  ✦ {clinic.motto || "The Right Choices"}
                </span>
                <span className="px-3 py-1 text-xs font-medium text-slate-300 bg-white/10 rounded-full">
                  Madhapur, Hyderabad
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
                {clinic.name}
              </h1>

              <p className="mt-3 text-base sm:text-lg text-blue-100/90 max-w-2xl font-light leading-relaxed">
                {clinic.tagline || "The Right Choices for Healthcare & Family Wellness"}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-300">
                <div className="flex items-center gap-2 bg-white/10 px-3.5 py-1.5 rounded-full backdrop-blur-sm border border-white/10">
                  <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="truncate max-w-xs">{clinic.area}</span>
                </div>
                <div className="flex items-center gap-2 bg-white/10 px-3.5 py-1.5 rounded-full backdrop-blur-sm border border-white/10">
                  <Clock className="w-4 h-4 text-yellow-300 shrink-0" />
                  <span>Mon–Sat: 9:00 AM – 9:30 PM | Sun: 10:00 AM – 6:00 PM</span>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  onClick={() => setShowBookingModal(true)}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-bold text-sm rounded-full shadow-lg shadow-blue-500/30 transition flex items-center gap-2"
                >
                  <Calendar className="w-4 h-4" /> Book Appointment
                </button>
                <a
                  href={clinic.phoneHref || "tel:+919518312766"}
                  className="px-6 py-3 bg-white/15 hover:bg-white/25 text-white font-semibold text-sm rounded-full border border-white/30 backdrop-blur-sm transition flex items-center gap-2"
                >
                  <Phone className="w-4 h-4 text-emerald-400" /> Call {clinic.phoneDisplay}
                </a>
                <a
                  href={clinic.directionsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm rounded-full transition flex items-center gap-2 shadow"
                >
                  <MapPin className="w-4 h-4" /> Get Directions
                </a>
              </div>
            </div>

            {/* Quick Stats & Verification Card */}
            <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 shadow-2xl flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-blue-200 uppercase tracking-wider block mb-2">
                  At A Glance
                </span>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center text-white font-bold text-xl shadow-md">
                    SVV
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-base leading-snug">{clinic.name}</h3>
                    <p className="text-xs text-blue-200">Madhapur Health Hub</p>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-3 gap-2 py-4 border-y border-white/15 text-center">
                  {(content.hero?.stats || [
                    { value: "15+", label: "Years Exp" },
                    { value: "10k+", label: "Patients" },
                    { value: "7 Days", label: "Open Week" }
                  ]).map((st, i) => (
                    <div key={i}>
                      <span className="text-lg font-extrabold text-white block">{st.value}</span>
                      <span className="text-[10px] text-blue-200/90">{st.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 bg-white/5 rounded-2xl p-4 border border-white/10">
                <span className="text-xs font-semibold text-yellow-300 flex items-center gap-1.5 mb-1">
                  <Star className="w-3.5 h-3.5 fill-yellow-300 text-yellow-300" /> Patient Rating 4.9/5
                </span>
                <p className="text-[11px] text-slate-300 leading-snug">
                  "Experienced doctors providing comprehensive primary care, specialist consultations, and diagnostic guidance."
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STICKY NAVIGATION TABS */}
      <div className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 sm:gap-6 overflow-x-auto no-scrollbar py-3 text-xs sm:text-sm font-semibold">
            {[
              { id: 'about', label: 'About Company' },
              { id: 'doctors', label: `Specialist Doctors (${content.doctors?.length || 3})` },
              { id: 'services', label: `Clinical Services (${content.services?.length || 6})` },
              { id: 'why', label: 'Why Choose Us' },
              { id: 'location', label: 'Location & Working Hours' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  const el = document.getElementById(tab.id);
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className={`py-2 px-3.5 rounded-full whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}

            <div className="ml-auto shrink-0 pl-4">
              <button
                onClick={() => setShowBookingModal(true)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-full shadow transition"
              >
                + Book Now
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT BODY */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
        
        {/* 1. ABOUT COMPANY / CLINIC SECTION */}
        <section id="about" className="scroll-mt-24">
          <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-lg border border-slate-100">
            <div className="max-w-3xl mb-8">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                {content.about?.eyebrow || "About S.V.V. Clinic"}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-3">
                {content.about?.title || "Dedicated to Compassionate and Quality Healthcare"}
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
              <div className="space-y-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                <p>
                  {content.about?.paragraph1 ||
                    "S.V.V. Clinic is an established multi-specialty healthcare facility located in the heart of Madhapur, Hyderabad. We provide primary healthcare, specialist doctor consultations, preventative checkups, and chronic disease management."}
                </p>
                <p>
                  {content.about?.paragraph2 ||
                    "Our clinic is led by seasoned physicians with deep clinical experience who take the time to listen, explain diagnoses thoroughly, and create personalized treatment pathways."}
                </p>

                <div className="pt-4 flex items-center gap-4">
                  <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-100 text-center min-w-[120px]">
                    <span className="text-xl font-bold text-emerald-800 block">
                      {content.about?.experienceYears || "15+ Years"}
                    </span>
                    <span className="text-[11px] text-emerald-600 font-medium">Of Trusted Care</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Patient-First Atmosphere</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Personalized treatment pathways tailored to your family's needs.</p>
                  </div>
                </div>
              </div>

              {/* Key Features checklist */}
              <div className="bg-gradient-to-br from-slate-50 to-blue-50/40 rounded-2xl p-6 border border-slate-200/80">
                <h3 className="font-bold text-slate-900 text-base mb-4 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-600" /> Key Clinical Highlights
                </h3>
                <div className="space-y-3">
                  {(content.about?.features || [
                    "Senior Physicians with 20+ years experience",
                    "Comprehensive diagnostics & lifestyle counseling",
                    "Open 7 days a week including Sunday consultations",
                    "Comfortable, hygienic, patient-first environment"
                  ]).map((feat, idx) => (
                    <div key={idx} className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-slate-100 shadow-sm">
                      <div className="p-1 bg-emerald-100 rounded-full text-emerald-700 mt-0.5 shrink-0">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs sm:text-sm font-medium text-slate-700">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. SPECIALIST DOCTORS SECTION */}
        <section id="doctors" className="scroll-mt-24">
          <div className="mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
              ✦ Medical Specialists
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
              Meet Our Expert Doctors
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              Experienced consultants available for in-person consultations at Madhapur
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(content.doctors || []).map((doctor, idx) => (
              <div
                key={idx}
                className="bg-white rounded-3xl p-6 shadow-md hover:shadow-2xl transition-all duration-300 border border-slate-200 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start gap-4">
                    <img
                      src={doctor.avatar || "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=300&q=80"}
                      alt={doctor.name}
                      className="w-20 h-20 rounded-2xl object-cover shadow border border-slate-100 shrink-0 group-hover:scale-105 transition-transform"
                    />
                    <div>
                      <span className="inline-block px-2.5 py-0.5 text-[10px] font-bold text-blue-700 bg-blue-50 rounded-full mb-1">
                        {doctor.department}
                      </span>
                      <h3 className="font-extrabold text-slate-900 text-lg group-hover:text-blue-600 transition-colors">
                        {doctor.name}
                      </h3>
                      <p className="text-xs text-slate-500 font-semibold">{doctor.designation}</p>
                      <p className="text-[11px] text-emerald-700 font-bold mt-0.5">{doctor.qualification}</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 mt-4 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                    {doctor.bio}
                  </p>

                  <div className="mt-4 space-y-2 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-amber-500 shrink-0" />
                      <span className="font-semibold text-slate-800">{doctor.experience}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-blue-600 shrink-0" />
                      <span className="text-slate-700 font-medium">{doctor.availability}</span>
                    </div>
                  </div>

                  {doctor.focusAreas && (
                    <div className="mt-4 pt-3 border-t border-slate-100">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                        Clinical Focus:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {doctor.focusAreas.map((fa, fIdx) => (
                          <span
                            key={fIdx}
                            className="px-2.5 py-0.5 text-[10px] bg-blue-50/80 text-blue-700 rounded-full font-semibold border border-blue-100"
                          >
                            {fa}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2.5">
                  <a
                    href={`tel:+919518312766`}
                    className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition text-center flex items-center justify-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5 text-blue-600" /> Call
                  </a>
                  <button
                    onClick={() => openBookingForDoctor(doctor.name)}
                    className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition text-center shadow-md flex items-center justify-center gap-1.5"
                  >
                    <Calendar className="w-3.5 h-3.5" /> Book Appt
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. CLINICAL SERVICES SECTION */}
        <section id="services" className="scroll-mt-24">
          <div className="mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-100 px-3 py-1 rounded-full">
              ✦ Services & Treatments
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
              Comprehensive Medical Services
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              Full-spectrum care for acute illnesses, preventative health, and minor surgical procedures
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(content.services || []).map((service, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100 hover:border-blue-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                      <Activity className="w-6 h-6" />
                    </div>
                    <span className="px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 bg-emerald-50 rounded-full border border-emerald-200">
                      {service.tag || "Healthcare"}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-base mb-2">
                    {service.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {service.description}
                  </p>
                </div>

                <div className="mt-6 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-medium">Available Daily</span>
                  <button
                    onClick={() => setShowBookingModal(true)}
                    className="text-xs font-bold text-blue-600 hover:text-blue-800 inline-flex items-center gap-1"
                  >
                    Inquire Now →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. WHY CHOOSE US */}
        <section id="why" className="scroll-mt-24">
          <div className="bg-gradient-to-br from-blue-900 to-indigo-950 text-white rounded-3xl p-8 sm:p-12 shadow-2xl relative overflow-hidden">
            <div className="relative z-10 max-w-3xl mb-10">
              <span className="px-3 py-1 text-xs font-bold uppercase tracking-wider bg-white/10 rounded-full text-blue-200 border border-white/10">
                {content.whyChooseUs?.eyebrow || "Why Patients Choose Us"}
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-white mt-3">
                {content.whyChooseUs?.title || "Clinical Excellence With Human Warmth"}
              </h2>
              <p className="text-blue-200 text-sm sm:text-base mt-2">
                {content.whyChooseUs?.subtitle || "We believe medical care should be attentive, transparent, and built on trust."}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
              {(content.whyChooseUs?.items || []).map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/10 hover:bg-white/15 transition-all"
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-500/30 flex items-center justify-center text-yellow-300 font-bold mb-3 border border-white/10">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-white text-sm mb-1">{item.title}</h3>
                  <p className="text-xs text-blue-100/80 leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. LOCATION, WORKING HOURS & GOOGLE MAP */}
        <section id="location" className="scroll-mt-24">
          <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-lg border border-slate-100">
            <div className="mb-8">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-100 px-3 py-1 rounded-full">
                ✦ Visit Our Clinic
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
                Location & Operating Hours
              </h2>
              <p className="text-slate-500 text-sm mt-1">
                Easily accessible in Arunodaya Colony, Madhapur with open hours every day of the week
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
              {/* Left Column: Details & Hours Table */}
              <div className="space-y-6">
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-3">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">Full Clinic Address</h4>
                      <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                        {clinic.address}
                      </p>
                      <a
                        href={clinic.directionsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-800 mt-2"
                      >
                        Open in Google Maps <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-700">
                      <Phone className="w-4 h-4 text-emerald-600" />
                      <span className="font-semibold">{clinic.phoneDisplay}</span>
                    </div>
                    <a
                      href={clinic.phoneHref}
                      className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition"
                    >
                      Call Now
                    </a>
                  </div>
                </div>

                {/* Operating Hours Table */}
                <div>
                  <h4 className="font-bold text-slate-900 text-sm mb-3 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-blue-600" /> Weekly Consultation Timings
                  </h4>
                  <div className="rounded-2xl border border-slate-200 overflow-hidden divide-y divide-slate-100">
                    {(clinic.hours || []).map((h, i) => (
                      <div
                        key={i}
                        className={`flex items-center justify-between px-4 py-2.5 text-xs ${
                          h.day === 'Sunday'
                            ? 'bg-amber-50/60 font-semibold text-amber-900'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <span className="font-medium">{h.day}</span>
                        <span className="font-semibold">{h.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Embedded Google Map */}
              <div className="rounded-2xl overflow-hidden shadow-md border border-slate-200 h-[380px] bg-slate-100 relative">
                {clinic.mapsEmbedUrl ? (
                  <iframe
                    title="SVV Clinic Location"
                    src={clinic.mapsEmbedUrl}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen=""
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  ></iframe>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                    <MapPin className="w-12 h-12 text-blue-500 mb-2" />
                    <p className="font-bold text-slate-800 text-sm">{clinic.address}</p>
                    <a
                      href={clinic.directionsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold"
                    >
                      Open Directions
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 6. APPOINTMENT BOOKING BANNER / FORM */}
        <section className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-3xl p-8 sm:p-12 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <span className="px-3 py-1 text-xs font-bold uppercase bg-white/20 rounded-full text-white">
              Instant Confirmations
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold mt-3">
              Need Medical Advice Today?
            </h3>
            <p className="text-blue-100 text-sm max-w-xl mt-1">
              Book a consultation with Dr. S. Karunakar, Dr. Abhigna Jupaka, or Dr. Vamshi Krishna at S.V.V. Clinic.
            </p>
          </div>
          <button
            onClick={() => setShowBookingModal(true)}
            className="px-8 py-3.5 bg-white text-blue-900 hover:bg-blue-50 active:scale-95 font-bold text-sm rounded-full shadow-lg transition whitespace-nowrap"
          >
            Book Appointment Now
          </button>
        </section>
      </div>

      {/* 6. APPOINTMENT BOOKING MODAL (Direct to API: https://api.svvclinic.com/api/appointments) */}
      <BookingModal
        isOpen={showBookingModal}
        onClose={() => setShowBookingModal(false)}
        initialDoctor={bookingDoctor}
        doctors={content.doctors || INITIAL_API_DATA.doctors}
        services={content.services || INITIAL_API_DATA.services}
        clinicInfo={content.clinicInfo}
      />

      {/* Emergency Note Banner */}
      <div className="bg-slate-800 text-slate-300 py-4 px-4 text-center text-xs border-t border-slate-700">
        <p>{content.footer?.emergencyNote || "For severe medical emergencies, please visit the nearest hospital emergency room immediately."}</p>
      </div>

      <TimelyFooter />
    </div>
  );
};

export default ClinicDetailsPage;