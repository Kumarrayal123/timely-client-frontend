import React, { useState, useEffect } from 'react';
import {
  X,
  Calendar,
  Clock,
  User,
  Phone,
  CheckCircle,
  AlertCircle,
  Loader2,
  Stethoscope,
  Sparkles,
  MapPin
} from 'lucide-react';

// Doctor fixed to the TimelyHealth API doctor
const API_DOCTOR_ID = '6abf5e72956673270ad84ae1';
const SLOTS_API = 'https://api.timelyhealth.in/api/appointment-slots/doctorslots';

const BookingModal = ({
  isOpen,
  onClose,
  initialDoctor = '',
  doctors = [],
  services = [],
  clinicInfo = null
}) => {
  const [selectedDoctor, setSelectedDoctor] = useState(initialDoctor || '');
  const [patientName, setPatientName] = useState('');
  const [patientMobile, setPatientMobile] = useState('');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(null); // full slot object
  const [selectedReason, setSelectedReason] = useState('');
  const [notes, setNotes] = useState('');

  // Slot fetching states
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState('');

  // Submission states
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [bookingResponse, setBookingResponse] = useState(null);

  const todayStr = new Date().toISOString().split('T')[0];

  // Set default date
  useEffect(() => {
    if (!appointmentDate) {
      setAppointmentDate(todayStr);
    }
  }, [todayStr]);

  // Keep selectedDoctor in sync with initialDoctor/doctors list
  useEffect(() => {
    if (initialDoctor) {
      setSelectedDoctor(initialDoctor);
    } else if (doctors && doctors.length > 0 && !selectedDoctor) {
      setSelectedDoctor(doctors[0].name);
    }
  }, [initialDoctor, doctors]);

  // Fetch slots whenever date changes (and modal is open)
  useEffect(() => {
    if (!isOpen || !appointmentDate) return;

    const fetchSlots = async () => {
      setSlotsLoading(true);
      setSlotsError('');
      setSelectedSlot(null);

      try {
        const res = await fetch(
          `${SLOTS_API}/${API_DOCTOR_ID}?date=${appointmentDate}`
        );
        const data = await res.json();

        if (data && data.success) {
          setSlots(data.slots || []);
          if (!data.slots || data.slots.length === 0) {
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
  }, [isOpen, appointmentDate]);

  if (!isOpen) return null;

  // Group slots by shift
  const groupedSlots = slots.reduce((acc, slot) => {
    const shift = slot.shift || 'Other';
    if (!acc[shift]) acc[shift] = [];
    acc[shift].push(slot);
    return acc;
  }, {});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!patientName.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }

    const cleanMobile = patientMobile.trim().replace(/\D/g, '');
    if (cleanMobile.length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (!selectedSlot) {
      setErrorMsg('Please select an available time slot.');
      return;
    }

    setSubmitting(true);

    const payload = {
      name: patientName.trim(),
      mobile: cleanMobile,
      doctor: selectedSlot.doctorName || selectedDoctor,
      doctorId: selectedSlot.doctorId || API_DOCTOR_ID,
      slotId: selectedSlot.slotId || selectedSlot._id,
      date: appointmentDate,
      time: selectedSlot.startTime,
      reason: selectedReason || 'General Consultation',
      notes: notes.trim(),
      source: 'website'
    };

    try {
      // NOTE: Replace with your real booking endpoint.
      const response = await fetch('https://api.svvclinic.com/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (data && data.success) {
        setBookingResponse(data);
      } else {
        throw new Error(
          data?.message ||
            'Failed to submit appointment. Please check details and try again.'
        );
      }
    } catch (err) {
      console.error('Booking submission error:', err);
      setErrorMsg(
        err.message ||
          'Network error submitting appointment. Please try again or call the clinic.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setBookingResponse(null);
    setPatientName('');
    setPatientMobile('');
    setNotes('');
    setErrorMsg('');
    setSelectedSlot(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl relative border border-slate-100 my-8">
        {/* Close Button */}
        <button
          onClick={handleResetAndClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 p-2 rounded-full hover:bg-slate-100 transition"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        {!bookingResponse && (
          <div className="mb-5 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> S.V.V. Clinic Appointment
              </span>
              <span className="text-[10px] text-slate-400 font-medium">
                Madhapur, Hyderabad
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-2">
              Book Doctor Consultation
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select your date, pick an available slot, and confirm your booking.
            </p>
          </div>
        )}

        {/* SUCCESS STATE */}
        {bookingResponse ? (
          <div className="py-4 text-center animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
              <CheckCircle className="w-10 h-10" />
            </div>

            <h3 className="text-2xl font-extrabold text-slate-900">
              Appointment Booked!
            </h3>
            <p className="text-xs sm:text-sm text-emerald-700 font-medium mt-1 max-w-md mx-auto">
              {bookingResponse.message ||
                'Appointment request submitted successfully. The clinic will call you to confirm.'}
            </p>

            <div className="mt-6 bg-slate-50 p-5 rounded-2xl border border-slate-200 text-left space-y-3 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <span className="text-slate-500 font-medium">Booking ID</span>
                <span className="font-mono font-bold text-slate-800 text-[11px]">
                  {bookingResponse.data?._id ||
                    'SVV-' + Date.now().toString().slice(-6)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">
                    Patient Name
                  </span>
                  <span className="font-bold text-slate-800 text-sm">
                    {bookingResponse.data?.name || patientName}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">
                    Mobile
                  </span>
                  <span className="font-bold text-slate-800 text-sm">
                    {bookingResponse.data?.mobile || patientMobile}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">
                    Doctor
                  </span>
                  <span className="font-bold text-blue-700">
                    {bookingResponse.data?.doctor ||
                      selectedSlot?.doctorName ||
                      selectedDoctor}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">
                    Slot & Date
                  </span>
                  <span className="font-bold text-emerald-800">
                    {bookingResponse.data?.date || appointmentDate} •{' '}
                    {bookingResponse.data?.time || selectedSlot?.startTime}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-slate-600">
                <span className="flex items-center gap-1.5 text-[11px]">
                  <MapPin className="w-3.5 h-3.5 text-blue-600" />
                  S.V.V. Clinic, Madhapur
                </span>
                <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full">
                  Status: {bookingResponse.data?.status || 'Pending'}
                </span>
              </div>
            </div>

            <div className="mt-6">
              <button
                onClick={handleResetAndClose}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          /* FORM */
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {errorMsg && (
              <div className="p-3 bg-rose-50 text-rose-700 rounded-xl border border-rose-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* DOCTOR (from slots API) */}
            <div>
              <label className="font-bold text-slate-800 block mb-1.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Stethoscope className="w-3.5 h-3.5 text-blue-600" /> Doctor
                </span>
                <span className="text-[10px] text-emerald-700 font-semibold">
                  {slots[0]?.doctorSpecialization || 'General Physician'}
                </span>
              </label>
              <div className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-medium text-xs">
                {slots[0]?.doctorName || 'DR VAMSHI KRISHNA'}
              </div>
            </div>

            {/* DATE */}
            <div>
              <label className="font-bold text-slate-800 block mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-blue-600" /> Appointment Date
              </label>
              <div className="flex gap-2">
                <input
                  type="date"
                  min={todayStr}
                  value={appointmentDate}
                  onChange={(e) => setAppointmentDate(e.target.value)}
                  className="flex-1 p-2.5 rounded-xl border border-slate-200 text-slate-800 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setAppointmentDate(todayStr)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                    appointmentDate === todayStr
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Today
                </button>
              </div>
            </div>

            {/* SLOTS FROM API */}
            <div>
              <label className="font-bold text-slate-800 block mb-1.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-blue-600" /> Select Available
                  Time Slot:
                </span>
                <span className="text-[11px] font-bold text-blue-700">
                  {selectedSlot
                    ? `Selected: ${selectedSlot.startTime} – ${selectedSlot.endTime}`
                    : 'Choose a slot'}
                </span>
              </label>

              <div className="space-y-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-200 max-h-56 overflow-y-auto">
                {slotsLoading && (
                  <div className="flex items-center justify-center py-6 text-slate-500 gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Loading available slots…</span>
                  </div>
                )}

                {!slotsLoading && slotsError && (
                  <div className="text-rose-600 text-[11px] py-3 text-center">
                    {slotsError}
                  </div>
                )}

                {!slotsLoading && !slotsError && slots.length === 0 && (
                  <div className="text-slate-500 text-[11px] py-3 text-center">
                    No slots available for this date.
                  </div>
                )}

                {!slotsLoading &&
                  !slotsError &&
                  Object.entries(groupedSlots).map(([shift, shiftSlots]) => (
                    <div key={shift}>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                        {shift}
                      </span>
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                        {shiftSlots.map((slot) => {
                          const isSelected = selectedSlot?._id === slot._id;
                          const isBooked = !slot.isAvailable || slot.isBooked;

                          return (
                            <button
                              key={slot._id}
                              type="button"
                              disabled={isBooked}
                              onClick={() => setSelectedSlot(slot)}
                              className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold transition text-center ${
                                isBooked
                                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed line-through'
                                  : isSelected
                                  ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-300'
                                  : 'bg-white text-slate-700 hover:bg-blue-50 border border-slate-200'
                              }`}
                              title={
                                isBooked
                                  ? 'Already booked'
                                  : `₹${slot.consultationFee} • ${slot.duration} min`
                              }
                            >
                              {slot.startTime}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
              </div>

              {selectedSlot && (
                <p className="mt-1.5 text-[10px] text-slate-500">
                  Duration: {selectedSlot.duration} min • Consultation Fee: ₹
                  {selectedSlot.consultationFee}
                </p>
              )}
            </div>

            {/* PATIENT DETAILS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Patient Full Name *
                </label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="Enter patient name"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Mobile Number *
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="10-digit mobile"
                    value={patientMobile}
                    onChange={(e) => setPatientMobile(e.target.value)}
                    className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* REASON */}
            <div>
              <label className="font-bold text-slate-800 block mb-1">
                Consultation Reason / Department
              </label>
              <select
                value={selectedReason}
                onChange={(e) => setSelectedReason(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="General Medicine & Checkup">
                  General Medicine & Checkup
                </option>
                <option value="Family Healthcare & Wellness">
                  Family Healthcare & Wellness
                </option>
                <option value="Surgical Consultation & Assessment">
                  Surgical Consultation & Assessment
                </option>
                <option value="Chronic Disease Management">
                  Chronic Disease Management
                </option>
                <option value="Diagnostic Lab Guidance">
                  Diagnostic Lab Guidance
                </option>
                <option value="Preventive Counseling">
                  Preventive Counseling
                </option>
                <option value="Second Opinion">Second Opinion</option>
              </select>
            </div>

            {/* SUBMIT */}
            <div className="pt-3 border-t border-slate-100 flex items-center gap-3">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting || !selectedSlot}
                className="flex-1 py-3 px-4 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-500/25 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Submitting Appointment to Clinic...</span>
                  </>
                ) : (
                  <>
                    <Calendar className="w-4 h-4" />
                    <span>Confirm & Book Appointment</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default BookingModal;
