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
  MapPin,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Pencil,
  CreditCard
} from 'lucide-react';

const SLOTS_API = 'https://clientapi.timelyhealth.ai/api/appointment-slots/doctorslots';
const BOOKING_API = 'https://clientapi.timelyhealth.ai/api/appointment-slots/book-online';
const RAZORPAY_KEY_ID = 'rzp_test_TQkLWUaBkiSKBY';

const BookingModal = ({
  isOpen,
  onClose,
  initialDoctor = '',
  initialSpecialty = '',
  initialDate = '',
  initialSlot = null,
  doctorId = '',
  doctors = [],
  services = [],
  clinicInfo = null
}) => {
  const [selectedDoctor, setSelectedDoctor] = useState(initialDoctor || '');
  const [patientTitle, setPatientTitle] = useState('Mr.');
  const [patientName, setPatientName] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [patientGender, setPatientGender] = useState('Male');
  const [patientMobile, setPatientMobile] = useState('');
  const [appointmentDate, setAppointmentDate] = useState(initialDate || '');
  const [selectedSlot, setSelectedSlot] = useState(initialSlot || null);
  const [selectedReason, setSelectedReason] = useState('General Medicine & Checkup');
  const [notes, setNotes] = useState('');

  // Slot fetching states
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState('');

  // UI toggle for expanding slot list
  const [showAllSlots, setShowAllSlots] = useState(false);

  // Submission states
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [bookingResponse, setBookingResponse] = useState(null);

  const todayStr = new Date().toISOString().split('T')[0];

  // Load Razorpay script dynamically
  useEffect(() => {
    if (isOpen && !window.Razorpay) {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.body.appendChild(script);
    }
  }, [isOpen]);

  // Set default date only if none provided
  useEffect(() => {
    if (!appointmentDate) {
      setAppointmentDate(todayStr);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep selectedDoctor in sync
  useEffect(() => {
    if (initialDoctor) {
      setSelectedDoctor(initialDoctor);
    } else if (doctors && doctors.length > 0 && !selectedDoctor) {
      setSelectedDoctor(doctors[0].name);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialDoctor, doctors]);

  // Sync initialSlot when it changes from parent
  useEffect(() => {
    if (initialSlot) {
      setSelectedSlot(initialSlot);
    }
  }, [initialSlot]);

  // Fetch slots whenever date / doctorId changes (and modal is open)
  useEffect(() => {
    if (!isOpen || !appointmentDate || !doctorId) return;

    const fetchSlots = async () => {
      setSlotsLoading(true);
      setSlotsError('');

      try {
        const res = await fetch(
          `${SLOTS_API}/${doctorId}?date=${appointmentDate}`
        );
        const data = await res.json();

        if (data && data.success) {
          const fetchedSlots = data.slots || [];
          setSlots(fetchedSlots);

          setSelectedSlot((prev) => {
            if (!prev) return null;
            const prevId = prev.slotId || prev._id;
            const matched = fetchedSlots.find(
              (s) => (s.slotId || s._id) === prevId
            );
            return matched || prev;
          });

          if (fetchedSlots.length === 0) {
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, appointmentDate, doctorId]);

  // Reset states when modal closes
  useEffect(() => {
    if (!isOpen) {
      setBookingResponse(null);
      setErrorMsg('');
      setSubmitting(false);
      setShowAllSlots(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Group slots by shift
  const groupedSlots = slots.reduce((acc, slot) => {
    const shift = slot.shift || 'Other';
    if (!acc[shift]) acc[shift] = [];
    acc[shift].push(slot);
    return acc;
  }, {});

  // Slot is booked/unavailable?
  const isSlotBooked = (slot) =>
    slot.isBooked === true ||
    slot.isAvailable === false ||
    slot.status === 'booked' ||
    slot.status === 'unavailable';

  const displayDoctorName =
    slots[0]?.doctorName || selectedDoctor || 'Doctor';
  const displayDoctorSpecialty =
    slots[0]?.doctorSpecialization ||
    initialSpecialty ||
    'General Physician';

  // ✅ Resolve clientId from slot response (fallback to selectedSlot / fallback '')
  const resolvedClientId =
    slots[0]?.clientId ||
    selectedSlot?.clientId ||
    '';

  // ---------- BUILD FORM-DATA ----------
  const buildFormData = (extra = {}) => {
    const consultationFee = Number(selectedSlot?.consultationFee) || 0;

    const fd = new FormData();

    // ✅ Client ID (from slot response)
    fd.append('clientId', resolvedClientId || '');

    // Slot fields
    fd.append('_id', selectedSlot?._id || '');
    fd.append('slotId', selectedSlot?.slotId || '');
    fd.append('dayOfWeek', selectedSlot?.dayOfWeek || '');
    fd.append('date', appointmentDate);
    fd.append('appointmentDate', appointmentDate);
    fd.append('startTime', selectedSlot?.startTime || '');
    fd.append('endTime', selectedSlot?.endTime || '');
    fd.append('startTime24', selectedSlot?.startTime24 || '');
    fd.append('endTime24', selectedSlot?.endTime24 || '');

    // Doctor fields
    fd.append('doctorId', selectedSlot?.doctorId || doctorId || '');
    fd.append(
      'doctorName',
      selectedSlot?.doctorName || selectedDoctor || ''
    );
    fd.append(
      'doctorSpecialization',
      selectedSlot?.doctorSpecialization || initialSpecialty || ''
    );

    // Clinic fields
    fd.append('clinicId', clinicInfo?.clinicId || '');
    fd.append('clinicName', clinicInfo?.name || 'S.V.V. Clinic');

    // Patient fields
    fd.append('patientTitle', patientTitle || 'Mr.');
    fd.append('patientName', patientName.trim());
    fd.append('patientAge', patientAge.trim());
    fd.append('patientGender', patientGender || 'Male');
    fd.append('patientPhone', patientMobile.trim());

    // Reason / purpose
    fd.append('purpose', selectedReason || 'General Consultation');
    fd.append('symptoms', notes.trim());

    // Payment fields
    fd.append('paymentType', 'online');
    fd.append('paymentStatus', 'Pending');
    fd.append('appointmentType', 'Online Consultation');
    fd.append('priority', 'Normal');

    // Services — sirf name, price, quantity
    const servicesArr = [
      {
        name: selectedReason || 'Doctor Consultation',
        price: consultationFee,
        quantity: 1
      }
    ];

    fd.append('serviceItems', JSON.stringify(servicesArr));
    fd.append('services', JSON.stringify(servicesArr));

    // Financials (amountPaid / balanceAmount backend khud calculate karega)
    fd.append('subtotal', String(consultationFee));
    fd.append('finalPayable', String(consultationFee));
    fd.append('finalPayableAmount', String(consultationFee));
    fd.append('grandTotal', String(consultationFee));
    fd.append('totalAmount', String(consultationFee));
    fd.append('discount', '0');
    fd.append('discountType', '₹');
    fd.append('commissionAmount', '0');

    // Extra fields (razorpay transaction etc.)
    Object.entries(extra).forEach(([k, v]) => {
      if (v !== undefined && v !== null) fd.append(k, String(v));
    });

    return fd;
  };

  // ---------- STEP 1 & 2: Razorpay order + checkout ----------
  const createRazorpayOrderAndPay = async () => {
    const fd = buildFormData();
    const res = await fetch(BOOKING_API, { method: 'POST', body: fd });
    const data = await res.json();

    if (!res.ok || !data?.success) {
      throw new Error(data?.message || 'Failed to create Razorpay order.');
    }

    if (!data.requiresPayment || !data.razorpayOrder) {
      return { skippedPayment: true, data };
    }

    const { razorpayOrder } = data;

    return new Promise((resolve, reject) => {
      if (!window.Razorpay) {
        reject(
          new Error('Razorpay SDK not loaded. Please refresh and try again.')
        );
        return;
      }

      const options = {
        key: razorpayOrder.keyId || RAZORPAY_KEY_ID,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency || 'INR',
        name: clinicInfo?.name || 'S.V.V. Clinic',
        description: `${displayDoctorName} • ${selectedSlot?.startTime || ''}`,
        order_id: razorpayOrder.id,
        prefill: {
          name: patientName.trim(),
          contact: patientMobile.trim()
        },
        theme: { color: '#26204A' },
        handler: async (rzpResp) => {
          try {
            const verifyFd = buildFormData({
              transactionId: rzpResp.razorpay_payment_id,
              razorpayOrderId: rzpResp.razorpay_order_id || razorpayOrder.id,
              razorpaySignature: rzpResp.razorpay_signature || ''
            });
            const verifyRes = await fetch(BOOKING_API, {
              method: 'POST',
              body: verifyFd
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData?.success) {
              throw new Error(
                verifyData?.message || 'Payment verification failed.'
              );
            }
            resolve({ verified: true, data: verifyData });
          } catch (err) {
            reject(err);
          }
        },
        modal: {
          ondismiss: () => {
            reject(new Error('Payment cancelled by user.'));
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        reject(
          new Error(
            resp?.error?.description || 'Payment failed. Please try again.'
          )
        );
      });
      rzp.open();
    });
  };

  // ---------- SUBMIT ----------
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!patientName.trim()) {
      setErrorMsg('Please enter the patient full name.');
      return;
    }

    if (!patientAge || Number(patientAge) <= 0) {
      setErrorMsg('Please enter a valid age.');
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

    try {
      const result = await createRazorpayOrderAndPay();
      const finalBooking = result.data;

      if (!finalBooking?.success) {
        throw new Error(
          finalBooking?.message || 'Booking could not be completed.'
        );
      }

      setBookingResponse(finalBooking);
    } catch (err) {
      console.error('Booking flow error:', err);
      setErrorMsg(
        err.message ||
          'Unable to complete booking. Please try again or call the clinic.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setBookingResponse(null);
    setPatientName('');
    setPatientAge('');
    setPatientMobile('');
    setNotes('');
    setErrorMsg('');
    setSelectedSlot(null);
    setShowAllSlots(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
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
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-bold uppercase tracking-wider text-white bg-[#26204A] px-2.5 py-1 rounded-full flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> TIMELY HEALTH
              </span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> Secure Booking
              </span>
              <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                <MapPin className="w-3 h-3" /> Madhapur, Hyderabad
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-3">
              Book Doctor Consultation
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select your date, pick an available slot, pay securely & confirm instantly.
            </p>
          </div>
        )}

        {/* SUCCESS STATE */}
        {bookingResponse ? (
          <div className="py-4 text-center">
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
                  {bookingResponse.appointment?._id ||
                    'TH-' + Date.now().toString().slice(-6)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">
                    Patient Name
                  </span>
                  <span className="font-bold text-slate-800 text-sm">
                    {bookingResponse.appointment?.patientTitle
                      ? `${bookingResponse.appointment.patientTitle} `
                      : ''}
                    {bookingResponse.appointment?.patientName || patientName}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">
                    Mobile
                  </span>
                  <span className="font-bold text-slate-800 text-sm">
                    {bookingResponse.appointment?.patientPhone || patientMobile}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">
                    Doctor
                  </span>
                  <span className="font-bold text-[#26204A]">
                    {bookingResponse.appointment?.slotDetails?.doctorName ||
                      displayDoctorName}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">
                    Slot & Date
                  </span>
                  <span className="font-bold text-emerald-800">
                    {bookingResponse.appointment?.appointmentDate ||
                      appointmentDate}{' '}
                    •{' '}
                    {bookingResponse.appointment?.slotDetails?.startTime ||
                      selectedSlot?.startTime}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-slate-600">
                <span className="flex items-center gap-1.5 text-[11px]">
                  <MapPin className="w-3.5 h-3.5 text-[#26204A]" />
                  S.V.V. Clinic, Madhapur
                </span>
                <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full">
                  Status: {bookingResponse.appointment?.status || 'Confirmed'}
                </span>
              </div>
            </div>

            <div className="mt-6">
              <button
                onClick={handleResetAndClose}
                className="w-full py-3 bg-[#26204A] hover:bg-[#3A3366] text-white font-bold text-xs rounded-xl shadow-md transition"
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

            {/* CONSULTING DOCTOR CARD */}
            <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#26204A] text-white flex items-center justify-center shrink-0">
                  <Stethoscope className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Consulting Doctor
                  </span>
                  <span className="text-sm font-extrabold text-slate-900">
                    {displayDoctorName}
                  </span>
                </div>
              </div>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full whitespace-nowrap">
                {displayDoctorSpecialty}
              </span>
            </div>

            {/* DATE */}
            <div>
              <label className="font-bold text-slate-800 block mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#26204A]" /> Appointment Date
              </label>
              <div className="flex gap-2">
                <input
                  type="date"
                  min={todayStr}
                  value={appointmentDate}
                  onChange={(e) => setAppointmentDate(e.target.value)}
                  className="flex-1 p-2.5 rounded-xl border border-slate-200 text-slate-800 text-xs focus:ring-2 focus:ring-[#26204A] focus:outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setAppointmentDate(todayStr)}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-[#26204A] text-white hover:bg-[#3A3366] transition"
                >
                  Today
                </button>
              </div>
            </div>

            {/* SLOT SECTION */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#26204A]" /> Available Time Slot:
                </label>
                {selectedSlot && !slotsLoading && !slotsError && (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                    Slot Selected ✓
                  </span>
                )}
              </div>

              {slotsLoading ? (
                <div className="flex items-center justify-center py-6 text-slate-500 gap-2 bg-slate-50 rounded-2xl border border-slate-200">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Loading available slots…</span>
                </div>
              ) : slotsError ? (
                <div className="text-rose-600 text-[11px] py-3 text-center bg-slate-50 rounded-2xl border border-slate-200">
                  {slotsError}
                </div>
              ) : slots.length === 0 ? (
                <div className="text-slate-500 text-[11px] py-3 text-center bg-slate-50 rounded-2xl border border-slate-200">
                  No slots available for this date.
                </div>
              ) : (
                <>
                  {/* COMPACT: Selected slot card */}
                  {selectedSlot && !showAllSlots && (
                    <div className="p-3.5 rounded-2xl bg-[#f4f2f8] border border-[#d4d0e6] flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#26204A] text-white flex items-center justify-center shrink-0">
                          <Clock className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-sm font-extrabold text-slate-900 block">
                            {selectedSlot.startTime} – {selectedSlot.endTime}
                          </span>
                          <span className="text-[10px] text-slate-500 block mt-0.5">
                            {appointmentDate} • {selectedSlot.duration} min • ₹
                            {selectedSlot.consultationFee}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowAllSlots(true)}
                        className="text-[11px] font-bold text-slate-700 bg-white border border-slate-300 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition flex items-center gap-1 shrink-0"
                      >
                        <Pencil className="w-3 h-3" /> Change
                      </button>
                    </div>
                  )}

                  {/* EXPANDED: All slots grid */}
                  {showAllSlots && (
                    <div className="space-y-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-200 max-h-60 overflow-y-auto">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                          Pick a new slot
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowAllSlots(false)}
                          className="text-[10px] font-bold text-slate-600 hover:text-slate-900 flex items-center gap-0.5"
                        >
                          Hide <ChevronUp className="w-3 h-3" />
                        </button>
                      </div>

                      {Object.entries(groupedSlots).map(([shift, shiftSlots]) => (
                        <div key={shift}>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                            {shift}
                          </span>
                          <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                            {shiftSlots.map((slot) => {
                              const slotKey = slot.slotId || slot._id;
                              const selectedKey =
                                selectedSlot?.slotId || selectedSlot?._id;
                              const isSelected = selectedKey === slotKey;
                              const isBooked = isSlotBooked(slot);

                              return (
                                <button
                                  key={slotKey}
                                  type="button"
                                  disabled={isBooked}
                                  onClick={() => {
                                    setSelectedSlot(slot);
                                    setShowAllSlots(false);
                                  }}
                                  className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold transition text-center ${
                                    isBooked
                                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed line-through'
                                      : isSelected
                                      ? 'bg-[#26204A] text-white shadow-sm ring-2 ring-[#d4d0e6]'
                                      : 'bg-white text-slate-700 hover:bg-[#f4f2f8] border border-slate-200'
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
                  )}
                </>
              )}
            </div>

            {/* PATIENT DETAILS — NAME + MOBILE */}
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
                    className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-xs focus:ring-2 focus:ring-[#26204A] focus:outline-none"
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
                    className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-xs focus:ring-2 focus:ring-[#26204A] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* TITLE / AGE / GENDER */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Title *
                </label>
                <select
                  value={patientTitle}
                  onChange={(e) => setPatientTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs focus:ring-2 focus:ring-[#26204A] focus:outline-none"
                >
                  <option value="Mr.">Mr.</option>
                  <option value="Mrs.">Mrs.</option>
                  <option value="Ms.">Ms.</option>
                  <option value="Master">Master</option>
                  <option value="Baby">Baby</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Age *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  max={120}
                  placeholder="e.g. 48"
                  value={patientAge}
                  onChange={(e) => setPatientAge(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-slate-800 text-xs focus:ring-2 focus:ring-[#26204A] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Gender *
                </label>
                <select
                  value={patientGender}
                  onChange={(e) => setPatientGender(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs focus:ring-2 focus:ring-[#26204A] focus:outline-none"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            {/* REASON */}
            <div>
              <label className="font-bold text-slate-800 block mb-1 flex items-center gap-1.5">
                <Stethoscope className="w-3.5 h-3.5 text-[#26204A]" /> Consultation
                Reason / Department *
              </label>
              <select
                value={selectedReason}
                onChange={(e) => setSelectedReason(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs focus:ring-2 focus:ring-[#26204A] focus:outline-none"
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
                className="py-3 px-5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting || !selectedSlot}
                className="flex-1 py-3 px-4 bg-[#26204A] hover:bg-[#3A3366] active:scale-[0.98] text-white font-bold text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing payment & booking...</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" />
                    <span>
                      Pay ₹{selectedSlot?.consultationFee || 0} & Book Appointment
                    </span>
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