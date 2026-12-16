import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Loader2, MapPin, Phone, Clock, Check } from 'lucide-react';
import Header from './Header';
import BookingModal from '../Components/BookingModal';

const SLOTS_API = 'https://api.timelyhealth.in/api/appointment-slots/doctorslots';
const ALL_SLOTS_API = 'https://api.timelyhealth.in/api/appointment-slots';
const CONTENT_API = 'https://api.svvclinic.com/api/content';

const normalizeDoctorName = (name = '') =>
  String(name)
    .toLowerCase()
    .replace(/\bdr\.?\s*/g, '')
    .replace(/[^a-z0-9]/g, '');

const KNOWN_DOCTOR_SLOT_IDS = {
  skarunakar: '6aad3451cad6101653510206',
  abhignajupaka: '6a8d8d3d23d85c15a9da8cd1',
  vamshikrishna: '6abf5e72956673270ad84ae1',
  vsatyavedam: '6aad334acad610165350fb7d',
  khadeer: '6ae09d127fcd590fa3e52641',
  mtbalaji: '6aba50ebada6b3376b394bf5',
  jhonpaul: '6b0041b0a7a9d09d6e3b679c',
};

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=600&auto=format&fit=crop';

const INITIAL_API_DATA = {
  clinicInfo: {
    name: 'S.V.V. Clinic',
    motto: 'The Right Choices',
    area: 'Madhapur, Hyderabad',
    tagline: 'The Right Choices for Healthcare & Family Wellness',
    phoneDisplay: '+91 95183 12766',
    phoneHref: 'tel:+919518312766',
    address:
      'H No: 1, Sri Sai Balaji Avenue, Flat No. 301, 98/9/25/P, Arunodaya Colony, Sri Sai Nagar, Madhapur, Hyderabad, Telangana 500081',
    hours: [
      { day: 'Monday', time: '9:00 AM – 9:30 PM' },
      { day: 'Tuesday', time: '9:00 AM – 9:30 PM' },
      { day: 'Wednesday', time: '9:00 AM – 9:30 PM' },
      { day: 'Thursday', time: '9:00 AM – 9:30 PM' },
      { day: 'Friday', time: '9:00 AM – 9:30 PM' },
      { day: 'Saturday', time: '9:00 AM – 9:30 PM' },
      { day: 'Sunday', time: '10:00 AM – 6:00 PM' },
    ],
  },
  about: {
    eyebrow: 'About S.V.V. Clinic',
    title: 'Dedicated to Compassionate and Quality Healthcare',
    paragraph1:
      'S.V.V. Clinic is an established multi-specialty healthcare facility located in the heart of Madhapur, Hyderabad. We provide primary healthcare, specialist doctor consultations, preventative checkups, and chronic disease management.',
    paragraph2:
      'Our clinic is led by seasoned physicians with deep clinical experience who take the time to listen, explain diagnoses thoroughly, and create personalized treatment pathways.',
    experienceYears: '15+ Years of Care',
    features: [
      'Senior Physicians with 20+ years experience',
      'Comprehensive diagnostics & lifestyle counseling',
      'Open 7 days a week including Sunday consultations',
      'Comfortable, hygienic, patient-first environment',
    ],
  },
  doctors: [],
  services: [],
};

const formatDateKey = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const ClientDetails = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const passedDoctor = location.state?.doctor || null;

  // Build 7-day date strip starting from today
  const dateOptions = useMemo(() => {
    const days = [];
    const base = new Date();
    for (let i = 0; i < 7; i += 1) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      days.push({
        key: formatDateKey(d),
        dayNum: d.getDate(),
        weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
        month: d.toLocaleDateString('en-US', { month: 'long' }),
        year: d.getFullYear(),
      });
    }
    return days;
  }, []);

  const [selectedDate, setSelectedDate] = useState(dateOptions[0].key);
  const [content, setContent] = useState(INITIAL_API_DATA);
  const [doctorSlotIdMap, setDoctorSlotIdMap] = useState(KNOWN_DOCTOR_SLOT_IDS);
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [activeTab, setActiveTab] = useState('doctor'); // 'doctor' | 'clinic'
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  // Fetch clinic content (clinicInfo + about + doctors + services)
  useEffect(() => {
    let live = true;
    fetch(CONTENT_API)
      .then((r) => r.json())
      .then((d) => {
        if (live && d?.success && d?.data) {
          setContent({
            clinicInfo: d.data.clinicInfo || INITIAL_API_DATA.clinicInfo,
            about: d.data.about || INITIAL_API_DATA.about,
            doctors: d.data.doctors || [],
            services: d.data.services || [],
          });
        }
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  // Merge passed doctor with full doctor record from API content if available
  const apiMatchedDoctor = useMemo(() => {
    if (!content.doctors || content.doctors.length === 0) return null;
    if (passedDoctor?.name) {
      return (
        content.doctors.find(
          (d) => d.name.toLowerCase() === passedDoctor.name.toLowerCase()
        ) || content.doctors[0]
      );
    }
    return content.doctors[0];
  }, [content.doctors, passedDoctor]);

  const targetDoctorName = passedDoctor?.name || apiMatchedDoctor?.name || '';
  const resolvedDoctorId = useMemo(() => {
    if (passedDoctor?.doctorId) return passedDoctor.doctorId;
    if (apiMatchedDoctor?.doctorId) return apiMatchedDoctor.doctorId;
    const key = normalizeDoctorName(targetDoctorName);
    return key ? doctorSlotIdMap[key] || '' : '';
  }, [passedDoctor, apiMatchedDoctor, targetDoctorName, doctorSlotIdMap]);

  // If doctor isn't in known map yet, discover doctorId from all appointment slots
  useEffect(() => {
    if (!targetDoctorName || resolvedDoctorId) return;
    let live = true;
    fetch(ALL_SLOTS_API)
      .then((r) => r.json())
      .then((d) => {
        if (!live || !d?.slots) return;
        const discovered = {};
        d.slots.forEach((s) => {
          if (s.doctorName && s.doctorId) {
            const k = normalizeDoctorName(s.doctorName);
            if (k && !discovered[k]) discovered[k] = s.doctorId;
          }
        });
        if (Object.keys(discovered).length > 0) {
          setDoctorSlotIdMap((prev) => ({ ...discovered, ...prev }));
        }
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [targetDoctorName, resolvedDoctorId]);

  // Fetch doctor slots whenever selectedDate or resolvedDoctorId changes
  useEffect(() => {
    if (!selectedDate) return;
    if (!resolvedDoctorId) {
      setSlots([]);
      setSelectedSlot(null);
      if (targetDoctorName) {
        setSlotsError('No slots available for this doctor on the selected date.');
      }
      return;
    }

    const fetchSlots = async () => {
      setSlotsLoading(true);
      setSlotsError('');
      setSelectedSlot(null);

      try {
        const res = await fetch(
          `${SLOTS_API}/${resolvedDoctorId}?date=${selectedDate}`
        );
        const data = await res.json();

        if (data && data.success) {
          const fetchedSlots = data.slots || [];
          setSlots(fetchedSlots);
          const firstAvailable = fetchedSlots.find(
            (s) => s.isAvailable && !s.isBooked
          );
          if (firstAvailable) {
            setSelectedSlot(firstAvailable);
          } else if (fetchedSlots.length === 0) {
            setSlotsError('No slots available for the selected date.');
          }
        } else {
          throw new Error(data?.message || 'Failed to fetch slots.');
        }
      } catch (err) {
        console.error('Slot fetch error:', err);
        setSlots([]);
        setSlotsError(err.message || 'Unable to load slots. Please try again.');
      } finally {
        setSlotsLoading(false);
      }
    };

    fetchSlots();
  }, [selectedDate, resolvedDoctorId, targetDoctorName]);

  const clinic = content.clinicInfo;
  const about = content.about;

  const activeDoctor = {
    name:
      passedDoctor?.name ||
      apiMatchedDoctor?.name ||
      slots[0]?.doctorName ||
      'Dr. Vamshi Krishna',
    designation:
      passedDoctor?.designation ||
      apiMatchedDoctor?.designation ||
      slots[0]?.doctorSpecialization ||
      'General Physician',
    specialty:
      passedDoctor?.specialty ||
      apiMatchedDoctor?.department ||
      'General Medicine',
    qualification:
      passedDoctor?.qualification || apiMatchedDoctor?.qualification || '',
    specialization:
      passedDoctor?.specialization || apiMatchedDoctor?.specialization || '',
    experience:
      passedDoctor?.experience || apiMatchedDoctor?.experience || '',
    availability:
      passedDoctor?.availability || apiMatchedDoctor?.availability || '',
    bio: passedDoctor?.bio || apiMatchedDoctor?.bio || '',
    focusAreas:
      passedDoctor?.focusAreas || apiMatchedDoctor?.focusAreas || [],
    image: passedDoctor?.image || apiMatchedDoctor?.image || FALLBACK_IMAGE,
  };

  const selectedDateObj =
    dateOptions.find((d) => d.key === selectedDate) || dateOptions[0];

  const formattedBottomDate = `${selectedDateObj.dayNum} ${selectedDateObj.weekday}, ${selectedDateObj.month} ${selectedDateObj.year}`;

  return (
    <div className="min-h-screen bg-white font-sans pb-32 text-[#26204A] selection:bg-[#26204A] selection:text-white">
      <Header />

      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 pt-24">
        {/* Go Back */}
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#6B6585] hover:text-[#26204A] transition mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Go Back</span>
        </button>

        {/* Doctor Profile Header */}
        <div className="flex items-center gap-4 mb-8">
          <img
            src={activeDoctor.image}
            alt={activeDoctor.name}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover object-top border-2 border-[#d4d0e6] shrink-0"
          />
          <div>
            <p className="text-xs text-[#6B6585] font-medium">
              {activeDoctor.specialty || activeDoctor.designation}
            </p>
            <h1 className="text-lg sm:text-xl font-bold text-[#26204A] leading-snug">
              {activeDoctor.name}
            </h1>
            <p className="text-xs text-[#6B6585] mt-0.5">
              {clinic.area}
            </p>
          </div>
        </div>

        {/* Select Date Header */}
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-semibold text-[#26204A]">Select Date</span>
          <span className="text-sm font-semibold text-[#26204A]">
            {selectedDateObj.month}
          </span>
        </div>

        {/* Date Strip */}
        <div className="flex items-center gap-3 overflow-x-auto pb-3 [scrollbar-width:none]">
          {dateOptions.map((d) => {
            const isSelected = d.key === selectedDate;
            return (
              <button
                key={d.key}
                type="button"
                onClick={() => setSelectedDate(d.key)}
                className={`flex flex-col items-center justify-center gap-1.5 min-w-[52px] py-2.5 px-2 rounded-full transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#26204A] text-white shadow-[0_4px_14px_rgba(38,32,74,0.25)]'
                    : 'bg-[#f4f2f8] text-[#26204A] border border-[#e4e1ed] hover:bg-[#e4e1ed]'
                }`}
              >
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold ${
                    isSelected
                      ? 'bg-[#3A3366] text-white'
                      : 'bg-white text-[#26204A]'
                  }`}
                >
                  {d.dayNum}
                </span>
                <span
                  className={`text-[11px] font-medium ${
                    isSelected ? 'text-[#e4e1ed]' : 'text-[#6B6585]'
                  }`}
                >
                  {d.weekday}
                </span>
              </button>
            );
          })}
        </div>

        {/* Divider */}
        <div className="border-t border-[#e4e1ed] my-5" />

        {/* Horizontal Time Slots Row */}
        <div className="mb-6">
          {slotsLoading ? (
            <div className="flex items-center gap-2 py-3 text-xs text-[#6B6585]">
              <Loader2 className="w-4 h-4 animate-spin text-[#26204A]" />
              <span>Loading available slots…</span>
            </div>
          ) : slotsError ? (
            <p className="py-2 text-xs text-rose-600">{slotsError}</p>
          ) : slots.length === 0 ? (
            <p className="py-2 text-xs text-[#6B6585]">
              No slots available for this date.
            </p>
          ) : (
            <div className="flex items-center gap-2.5 overflow-x-auto pb-2 [scrollbar-width:none]">
              {slots.map((slot) => {
                const isSelected = selectedSlot?._id === slot._id;
                const isBooked = !slot.isAvailable || slot.isBooked;

                return (
                  <button
                    key={slot._id}
                    type="button"
                    disabled={isBooked}
                    onClick={() => setSelectedSlot(slot)}
                    title={
                      isBooked
                        ? 'Already booked'
                        : `₹${slot.consultationFee} • ${slot.duration} min`
                    }
                    className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium transition-all ${
                      isBooked
                        ? 'bg-[#f4f2f8] text-[#6B6585]/50 cursor-not-allowed line-through'
                        : isSelected
                        ? 'bg-[#26204A] text-white shadow-sm cursor-pointer'
                        : 'bg-[#e4e1ed] text-[#26204A] hover:bg-[#d4d0e6] cursor-pointer'
                    }`}
                  >
                    {slot.startTime}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Tabbed About Card */}
        <div className="bg-gradient-to-br from-[#f4f2f8] to-[#e4e1ed] rounded-2xl p-6 sm:p-8 border border-[#d4d0e6]/60">
          {/* Tabs */}
          <div className="flex items-center gap-6 border-b border-[#d4d0e6] mb-6">
            <button
              type="button"
              onClick={() => setActiveTab('doctor')}
              className={`pb-2.5 text-sm transition cursor-pointer ${
                activeTab === 'doctor'
                  ? 'font-semibold text-[#26204A] border-b-2 border-[#26204A]'
                  : 'font-medium text-[#6B6585] hover:text-[#26204A]'
              }`}
            >
              About {activeDoctor.name}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('clinic')}
              className={`pb-2.5 text-sm transition cursor-pointer ${
                activeTab === 'clinic'
                  ? 'font-semibold text-[#26204A] border-b-2 border-[#26204A]'
                  : 'font-medium text-[#6B6585] hover:text-[#26204A]'
              }`}
            >
              {activeDoctor.specialty} at {clinic.name}
            </button>
          </div>

          {activeTab === 'doctor' ? (
            <div className="space-y-5 text-sm text-[#6B6585] leading-relaxed">
              <div>
                <h2 className="text-sm font-semibold text-[#26204A] mb-2">
                  About {activeDoctor.name}
                </h2>
                <p>
                  {activeDoctor.name}
                  {activeDoctor.qualification ? ` (${activeDoctor.qualification})` : ''}{' '}
                  is a {activeDoctor.designation || 'specialist'}
                  {activeDoctor.experience ? ` with ${activeDoctor.experience}` : ''}.{' '}
                  {activeDoctor.bio ||
                    `Dedicated to providing comprehensive primary care and personalized treatment pathways at ${clinic.name}, ${clinic.area}.`}
                </p>
              </div>

              {(activeDoctor.specialization ||
                (activeDoctor.focusAreas && activeDoctor.focusAreas.length > 0)) && (
                <div>
                  <h3 className="text-sm font-semibold text-[#26204A] mb-2">
                    Expertise
                  </h3>
                  {activeDoctor.specialization && (
                    <p className="mb-2">{activeDoctor.specialization}</p>
                  )}
                  {activeDoctor.focusAreas && activeDoctor.focusAreas.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {activeDoctor.focusAreas.map((area) => (
                        <span
                          key={area}
                          className="rounded-full bg-white border border-[#d4d0e6] px-3 py-1 text-xs font-medium text-[#26204A]"
                        >
                          {area}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeDoctor.availability && (
                <div className="flex items-center gap-2 text-xs text-[#6B6585] pt-1">
                  <Clock className="w-4 h-4 text-[#26204A]" />
                  <span>Availability: {activeDoctor.availability}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-5 text-sm text-[#6B6585] leading-relaxed">
              <div>
                <h2 className="text-sm font-semibold text-[#26204A] mb-2">
                  {about.title}
                </h2>
                <p className="mb-2">{about.paragraph1}</p>
                <p>{about.paragraph2}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {about.features.map((feat, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2 bg-white p-3 rounded-xl border border-[#d4d0e6]/70 text-xs text-[#26204A]"
                  >
                    <Check className="w-4 h-4 text-[#26204A] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 space-y-1.5 text-xs text-[#6B6585]">
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#26204A] shrink-0 mt-0.5" />
                  <span>{clinic.address}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#26204A] shrink-0" />
                  <a href={clinic.phoneHref} className="font-semibold text-[#26204A] hover:underline">
                    {clinic.phoneDisplay}
                  </a>
                </p>
              </div>
            </div>
          )}
        </div>

        {/* About Company Section */}
        <section className="mt-8 bg-gradient-to-br from-[#f4f2f8] to-[#e4e1ed] rounded-2xl p-6 sm:p-8 border border-[#d4d0e6]/60">
          <div className="max-w-3xl mb-6">
            <span className="text-xs font-bold uppercase tracking-wider text-[#26204A] bg-white px-3 py-1 rounded-full border border-[#d4d0e6]">
              {about.eyebrow}
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-[#26204A] mt-3">
              {about.title}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <div className="space-y-4 text-sm text-[#6B6585] leading-relaxed">
              <p>{about.paragraph1}</p>
              <p>{about.paragraph2}</p>

              <div className="pt-2 flex items-center gap-4">
                <div className="p-3 bg-white rounded-xl border border-[#d4d0e6] text-center min-w-[120px]">
                  <span className="text-lg font-bold text-[#26204A] block">
                    {about.experienceYears}
                  </span>
                  <span className="text-[11px] text-[#6B6585] font-medium">
                    Of Trusted Care
                  </span>
                </div>
                <div>
                  <h4 className="font-bold text-[#26204A] text-sm">
                    {clinic.name} — {clinic.motto}
                  </h4>
                  <p className="text-xs text-[#6B6585] mt-0.5">
                    {clinic.tagline}
                  </p>
                </div>
              </div>

              <div className="pt-2 space-y-2 text-xs text-[#6B6585]">
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#26204A] shrink-0 mt-0.5" />
                  <span>{clinic.address}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#26204A] shrink-0" />
                  <a href={clinic.phoneHref} className="font-semibold text-[#26204A] hover:underline">
                    {clinic.phoneDisplay}
                  </a>
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-[#d4d0e6]/80 space-y-5">
              <div>
                <h3 className="font-bold text-[#26204A] text-sm mb-3">
                  Key Clinical Highlights
                </h3>
                <div className="space-y-2.5">
                  {about.features.map((feat, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-2.5 text-xs text-[#26204A]"
                    >
                      <Check className="w-4 h-4 text-[#26204A] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#e4e1ed]">
                <h4 className="font-bold text-[#26204A] text-sm mb-2.5 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#26204A]" /> Consultation Hours
                </h4>
                <div className="rounded-xl border border-[#e4e1ed] overflow-hidden divide-y divide-[#f4f2f8]">
                  {clinic.hours.map((h, i) => (
                    <div
                      key={i}
                      className={`flex items-center justify-between px-3 py-2 text-xs ${
                        h.day === 'Sunday'
                          ? 'bg-[#f4f2f8] font-semibold text-[#26204A]'
                          : 'text-[#6B6585]'
                      }`}
                    >
                      <span>{h.day}</span>
                      <span className="font-semibold text-[#26204A]">{h.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Sticky Bottom Continue Bar */}
      <div className="fixed bottom-0 inset-x-0 bg-white border-t border-[#e4e1ed] py-3 px-4 z-40 shadow-[0_-4px_20px_rgba(38,32,74,0.06)]">
        <div className="max-w-md mx-auto flex flex-col items-center gap-2">
          <div className="flex items-center justify-center gap-3 text-xs">
            <span className="font-bold text-[#26204A] text-sm">
              {selectedSlot ? selectedSlot.startTime : 'Select a slot'}
            </span>
            <span className="text-[#6B6585]">{formattedBottomDate}</span>
          </div>

          <button
            type="button"
            disabled={!selectedSlot}
            onClick={() => setIsBookingModalOpen(true)}
            className="w-full py-3 rounded-lg bg-[#26204A] hover:bg-[#3A3366] text-white text-xs font-semibold transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Continue
          </button>
        </div>
      </div>

      {/* BookingModal */}
      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        initialDoctor={activeDoctor.name}
        initialSpecialty={activeDoctor.specialty || activeDoctor.designation || ''}
        initialDate={selectedDate}
        initialSlot={selectedSlot}
        doctors={content.doctors}
        services={content.services}
        clinicInfo={clinic}
      />
    </div>
  );
};

export default ClientDetails;
