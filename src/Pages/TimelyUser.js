import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import {
  Calendar,
  User,
  Phone,
  MapPin,
  CreditCard,
  LogOut,
  Edit3,
  Check,
  X,
  Clock,
  ShieldCheck,
  Loader2,
  PlusCircle,
  Sparkles,
  ArrowRight,
  RefreshCw,
} from 'lucide-react'
import Header from './Header'
import Footer from './Footer'
import TimelyUserModal from '../Components/TimelyUserModal'
import { ScrollReveal } from '../Components/ScrollReveal'
import { API_BASE_URL } from '../config'

const getUserInitials = (fullName) => {
  if (!fullName || !fullName.trim()) return 'KU'
  const parts = fullName.trim().split(/\s+/)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
  }
  return parts[0].slice(0, 2).toUpperCase()
}

const TimelyUser = () => {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [activeTab, setActiveTab] = useState('bookings') // 'bookings' | 'personal' | 'pass'
  const [showAuthModal, setShowAuthModal] = useState(false)

  // Bookings state
  const [bookings, setBookings] = useState([])
  const [loadingBookings, setLoadingBookings] = useState(false)

  // Edit Personal Info state
  const [editing, setEditing] = useState(false)
  const [fullName, setFullName] = useState('')
  const [mobile, setMobile] = useState('')
  const [address, setAddress] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')
  const [saveError, setSaveError] = useState('')

  const loadUserFromStorage = () => {
    try {
      const raw = localStorage.getItem('timelyUser')
      const parsed = raw ? JSON.parse(raw) : null
      if (parsed && parsed.fullName) {
        setUser(parsed)
        setFullName(parsed.fullName || '')
        setMobile(parsed.mobile || '')
        setAddress(parsed.address || '')
      } else {
        setUser(null)
      }
    } catch {
      setUser(null)
    }
  }

  useEffect(() => {
    loadUserFromStorage()
    window.addEventListener('timelyUserUpdated', loadUserFromStorage)
    return () => window.removeEventListener('timelyUserUpdated', loadUserFromStorage)
  }, [])

  const fetchBookings = useCallback(async (targetMobile) => {
    const mobileToFetch = targetMobile || user?.mobile
    if (!mobileToFetch) {
      setBookings([])
      return
    }
    try {
      setLoadingBookings(true)
      const res = await axios.get(
        `${API_BASE_URL}/timely-users/bookings/${encodeURIComponent(mobileToFetch)}`
      )
      if (res.data?.success) {
        setBookings(res.data.bookings || [])
      }
    } catch (err) {
      console.error('Error loading bookings:', err)
    } finally {
      setLoadingBookings(false)
    }
  }, [user?.mobile])

  useEffect(() => {
    fetchBookings()
  }, [fetchBookings])

  useEffect(() => {
    const handleBookingsRefresh = () => {
      if (user?.mobile) {
        fetchBookings(user.mobile)
      }
    }
    window.addEventListener('timelyBookingsUpdated', handleBookingsRefresh)
    window.addEventListener('focus', handleBookingsRefresh)
    return () => {
      window.removeEventListener('timelyBookingsUpdated', handleBookingsRefresh)
      window.removeEventListener('focus', handleBookingsRefresh)
    }
  }, [user?.mobile, fetchBookings])

  const handleLogout = () => {
    localStorage.removeItem('timelyUser')
    localStorage.setItem('timelyUserLoggedOut', 'true')
    window.dispatchEvent(new Event('timelyUserUpdated'))
    setUser(null)
    navigate('/')
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSaveError('')
    setSaveMessage('')

    if (!fullName.trim() || !mobile.trim() || !address.trim()) {
      setSaveError('Name, Phone, and Address are all required.')
      return
    }

    try {
      setSaving(true)
      const res = await axios.put(`${API_BASE_URL}/timely-users/update/${user._id}`, {
        fullName: fullName.trim(),
        mobile: mobile.trim(),
        address: address.trim(),
      })

      if (res.data?.success && res.data?.user) {
        localStorage.setItem('timelyUser', JSON.stringify(res.data.user))
        window.dispatchEvent(new Event('timelyUserUpdated'))
        setUser(res.data.user)
        setEditing(false)
        setSaveMessage('Personal info updated successfully.')
      } else {
        setSaveError(res.data?.message || 'Unable to update profile.')
      }
    } catch (err) {
      setSaveError(err.response?.data?.message || 'Failed to update profile.')
    } finally {
      setSaving(false)
    }
  }

  const initials = getUserInitials(user?.fullName)
  const passCode = user?._id
    ? `TH-${user._id.slice(-6).toUpperCase()}`
    : 'TH-PASS01'

  return (
    <div className="font-sans antialiased bg-white text-[#26204A] min-h-screen flex flex-col selection:bg-[#26204A] selection:text-white">
      <Header />

      <TimelyUserModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={(createdUser, initialBookings) => {
          setUser(createdUser)
          setFullName(createdUser.fullName || '')
          setMobile(createdUser.mobile || '')
          setAddress(createdUser.address || '')
          if (Array.isArray(initialBookings)) {
            setBookings(initialBookings)
          }
        }}
      />

      {/* ═══════════ PROFILE HEADER (Matching ClientDetails Style) ═══════════ */}
      <section className="bg-white pt-24 pb-6 border-b border-[#e4e1ed]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#26204A] text-white flex items-center justify-center text-lg sm:text-xl font-bold tracking-wider border-2 border-[#d4d0e6] shrink-0">
              {initials}
            </div>
            <div>
              <p className="text-xs text-[#6B6585] font-medium">
                Timely User Portal
              </p>
              <h1 className="text-lg sm:text-xl font-bold text-[#26204A] leading-snug">
                {user ? user.fullName : 'Welcome to Timely Health'}
              </h1>
              <p className="text-xs text-[#6B6585] mt-0.5">
                {user
                  ? `${user.mobile} • Manage your bookings, personal details, and Timely Health Pass.`
                  : 'Sign in or create your Timely User account to manage bookings, profile, and your pass.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {user ? (
              <>
                <button
                  onClick={() => navigate('/timely-doctors')}
                  className="px-5 py-2.5 bg-[#26204A] hover:bg-[#3A3366] text-white border-0 rounded-lg text-xs font-semibold cursor-pointer transition flex items-center gap-1.5"
                >
                  <span>Book Appointment</span>
                  <ArrowRight size={14} />
                </button>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2.5 bg-[#f4f2f8] hover:bg-[#e4e1ed] text-rose-600 border border-[#e4e1ed] rounded-lg text-xs font-semibold cursor-pointer transition flex items-center gap-1.5"
                >
                  <LogOut size={14} />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="px-5 py-2.5 bg-[#26204A] hover:bg-[#3A3366] text-white border-0 rounded-lg text-xs font-semibold cursor-pointer transition flex items-center gap-1.5"
              >
                <User size={14} />
                <span>Create / Sign In Account</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ═══════════ MAIN CONTENT ═══════════ */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!user ? (
          <ScrollReveal y={20} amount={0.1}>
            <div className="bg-gradient-to-br from-[#f4f2f8] to-[#e4e1ed] border border-[#d4d0e6]/60 rounded-2xl p-8 text-center max-w-[520px] mx-auto">
              <div className="w-14 h-14 rounded-full bg-[#26204A] text-white flex items-center justify-center mx-auto mb-4">
                <User size={22} />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#26204A] mb-2">
                No Timely User Account Active
              </h2>
              <p className="text-sm text-[#6B6585] mb-6 leading-relaxed">
                Create your Timely User account with your Name, Phone, and Address to view your bookings, personal info, and Timely Pass.
              </p>
              <button
                onClick={() => setShowAuthModal(true)}
                className="px-6 py-3 rounded-lg bg-[#26204A] hover:bg-[#3A3366] text-white font-semibold text-xs border-0 cursor-pointer transition"
              >
                Create Timely Account
              </button>
            </div>
          </ScrollReveal>
        ) : (
          <>
            {/* Underline Tabs (Matching ClientDetails Style) */}
            <div className="flex items-center gap-6 border-b border-[#d4d0e6] mb-6">
              {[
                { id: 'bookings', label: 'My Booking', icon: Calendar },
                { id: 'personal', label: 'Personal Info', icon: User },
                { id: 'pass', label: 'Pass', icon: CreditCard },
              ].map((tab) => {
                const Icon = tab.icon
                const isActive = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 pb-2.5 text-sm cursor-pointer border-0 bg-transparent transition ${
                      isActive
                        ? 'font-semibold text-[#26204A] border-b-2 border-[#26204A]'
                        : 'font-medium text-[#6B6585] hover:text-[#26204A]'
                    }`}
                  >
                    <Icon size={15} />
                    <span>{tab.label}</span>
                  </button>
                )
              })}
            </div>

            {/* ══════════ TAB 1: MY BOOKING ══════════ */}
            {activeTab === 'bookings' && (
              <ScrollReveal y={18} amount={0.1}>
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                  <div>
                    <span className="text-xs font-medium text-[#6B6585]">
                      Appointments & Visits
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#26204A] m-0">
                      My Booking
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fetchBookings(user.mobile)}
                      disabled={loadingBookings}
                      title="Refresh bookings"
                      className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#f4f2f8] hover:bg-[#e4e1ed] text-[#26204A] border border-[#e4e1ed] text-xs font-semibold cursor-pointer transition disabled:opacity-60"
                    >
                      <RefreshCw size={14} className={loadingBookings ? 'animate-spin' : ''} />
                      <span>Refresh</span>
                    </button>
                    <button
                      onClick={() => navigate('/timely-doctors')}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#26204A] hover:bg-[#3A3366] text-white text-xs font-semibold border-0 cursor-pointer transition"
                    >
                      <PlusCircle size={14} />
                      <span>New Booking</span>
                    </button>
                  </div>
                </div>

                {loadingBookings ? (
                  <div className="bg-gradient-to-br from-[#f4f2f8] to-[#e4e1ed] border border-[#d4d0e6]/60 rounded-2xl p-12 flex flex-col items-center justify-center text-[#6B6585]">
                    <Loader2 size={24} className="animate-spin mb-2.5 text-[#26204A]" />
                    <span className="text-sm font-medium">Loading your bookings...</span>
                  </div>
                ) : bookings.length === 0 ? (
                  <div className="bg-gradient-to-br from-[#f4f2f8] to-[#e4e1ed] border border-[#d4d0e6]/60 rounded-2xl p-8 text-center">
                    <div className="w-12 h-12 rounded-full bg-white text-[#26204A] flex items-center justify-center mx-auto mb-3 border border-[#d4d0e6]">
                      <Calendar size={20} />
                    </div>
                    <h3 className="text-sm font-semibold text-[#26204A] mb-1.5">
                      No Bookings Yet
                    </h3>
                    <p className="text-sm text-[#6B6585] mb-5 max-w-[400px] mx-auto leading-relaxed">
                      You don&apos;t have any appointments booked under <strong className="text-[#26204A]">{user.mobile}</strong> yet.
                    </p>
                    <button
                      onClick={() => navigate('/timely-doctors')}
                      className="px-6 py-2.5 rounded-lg bg-[#26204A] hover:bg-[#3A3366] text-white text-xs font-semibold border-0 cursor-pointer transition"
                    >
                      Explore Doctors &amp; Services
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {bookings.map((b) => {
                      const startTime = b.slotDetails?.startTime || b.appointmentTime || ''
                      const endTime = b.slotDetails?.endTime || ''
                      const rawStatus = b.status || b.paymentStatus || 'Booked'
                      const displayStatus =
                        rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1)
                      const reasonText = b.purpose || b.symptoms || b.notes || ''

                      return (
                        <div
                          key={b._id}
                          className="bg-gradient-to-br from-[#f4f2f8] to-[#e4e1ed] border border-[#d4d0e6]/60 rounded-2xl p-6 flex flex-col gap-3 transition hover:border-[#26204A]/30"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <span className="text-xs font-medium text-[#6B6585]">
                                {b.slotDetails?.doctorSpecialization || 'Consultation'}
                              </span>
                              <h3 className="text-sm font-semibold text-[#26204A] m-0 mt-0.5">
                                {b.slotDetails?.doctorName || 'Timely Health Doctor'}
                              </h3>
                            </div>
                            <span className="px-3 py-1 rounded-full text-xs font-medium bg-white border border-[#d4d0e6] text-[#26204A]">
                              {displayStatus}
                            </span>
                          </div>

                          {(b.patientName || reasonText) && (
                            <div className="text-xs text-[#6B6585] space-y-1">
                              {b.patientName && (
                                <div className="flex items-center gap-1.5 font-semibold text-[#26204A]">
                                  <User size={13} className="text-[#26204A]" />
                                  <span>{b.patientName}</span>
                                  {b.patientPhone && (
                                    <span className="text-[#6B6585] font-normal">
                                      • {b.patientPhone}
                                    </span>
                                  )}
                                </div>
                              )}
                              {reasonText && (
                                <p className="m-0 line-clamp-2 text-[#6B6585] leading-relaxed">
                                  {reasonText}
                                </p>
                              )}
                            </div>
                          )}

                          <div className="flex flex-wrap gap-4 text-xs font-medium text-[#26204A] pt-3 mt-1 border-t border-[#d4d0e6]">
                            <div className="flex items-center gap-1.5">
                              <Calendar size={14} className="text-[#26204A]" />
                              <span>{b.appointmentDate || b.slotDetails?.date || 'Scheduled'}</span>
                            </div>
                            {(startTime || endTime) && (
                              <div className="flex items-center gap-1.5">
                                <Clock size={14} className="text-[#26204A]" />
                                <span>
                                  {startTime}
                                  {endTime ? ` - ${endTime}` : ''}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </ScrollReveal>
            )}

            {/* ══════════ TAB 2: PERSONAL INFO ══════════ */}
            {activeTab === 'personal' && (
              <ScrollReveal y={18} amount={0.1}>
                <div className="bg-gradient-to-br from-[#f4f2f8] to-[#e4e1ed] border border-[#d4d0e6]/60 rounded-2xl p-6 sm:p-8 max-w-[660px] mx-auto">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <span className="text-xs font-medium text-[#6B6585]">
                        Account Details
                      </span>
                      <h2 className="text-xl sm:text-2xl font-bold text-[#26204A] m-0">
                        Personal Info
                      </h2>
                    </div>

                    {!editing && (
                      <button
                        onClick={() => {
                          setEditing(true)
                          setSaveMessage('')
                          setSaveError('')
                        }}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white hover:bg-[#f4f2f8] text-[#26204A] border border-[#d4d0e6] text-xs font-semibold cursor-pointer transition"
                      >
                        <Edit3 size={14} />
                        <span>Edit Info</span>
                      </button>
                    )}
                  </div>

                  {saveMessage && (
                    <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                      {saveMessage}
                    </div>
                  )}
                  {saveError && (
                    <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-rose-600 text-xs font-semibold">
                      {saveError}
                    </div>
                  )}

                  {!editing ? (
                    <div className="space-y-3">
                      <div className="bg-white rounded-xl p-4 border border-[#d4d0e6]/70 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-[#f4f2f8] text-[#26204A] flex items-center justify-center shrink-0">
                          <User size={18} />
                        </div>
                        <div>
                          <div className="text-xs font-medium text-[#6B6585]">
                            Name
                          </div>
                          <div className="text-sm font-semibold text-[#26204A]">
                            {user.fullName}
                          </div>
                        </div>
                      </div>

                      <div className="bg-white rounded-xl p-4 border border-[#d4d0e6]/70 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-[#f4f2f8] text-[#26204A] flex items-center justify-center shrink-0">
                          <Phone size={18} />
                        </div>
                        <div>
                          <div className="text-xs font-medium text-[#6B6585]">
                            Phone
                          </div>
                          <div className="text-sm font-semibold text-[#26204A]">
                            {user.mobile}
                          </div>
                        </div>
                      </div>

                      <div className="bg-white rounded-xl p-4 border border-[#d4d0e6]/70 flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl bg-[#f4f2f8] text-[#26204A] flex items-center justify-center shrink-0">
                          <MapPin size={18} />
                        </div>
                        <div>
                          <div className="text-xs font-medium text-[#6B6585]">
                            Address
                          </div>
                          <div className="text-sm font-semibold text-[#26204A] leading-snug">
                            {user.address}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSaveProfile} className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#26204A] mb-1.5">
                          Name
                        </label>
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full px-4 py-2.5 text-sm text-[#26204A] bg-white border border-[#d4d0e6] rounded-xl outline-none focus:border-[#26204A]"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#26204A] mb-1.5">
                          Phone
                        </label>
                        <input
                          type="tel"
                          value={mobile}
                          onChange={(e) => setMobile(e.target.value)}
                          className="w-full px-4 py-2.5 text-sm text-[#26204A] bg-white border border-[#d4d0e6] rounded-xl outline-none focus:border-[#26204A]"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#26204A] mb-1.5">
                          Address
                        </label>
                        <textarea
                          rows={3}
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          className="w-full px-4 py-2.5 text-sm text-[#26204A] bg-white border border-[#d4d0e6] rounded-xl outline-none focus:border-[#26204A] resize-none"
                          required
                        />
                      </div>

                      <div className="flex items-center gap-2.5 pt-2">
                        <button
                          type="submit"
                          disabled={saving}
                          className="flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#26204A] hover:bg-[#3A3366] text-white text-xs font-semibold border-0 cursor-pointer transition"
                        >
                          <Check size={14} />
                          <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(false)
                            setFullName(user.fullName || '')
                            setMobile(user.mobile || '')
                            setAddress(user.address || '')
                          }}
                          className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white text-[#6B6585] border border-[#d4d0e6] text-xs font-semibold cursor-pointer transition"
                        >
                          <X size={14} />
                          <span>Cancel</span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </ScrollReveal>
            )}

            {/* ══════════ TAB 3: PASS ══════════ */}
            {activeTab === 'pass' && (
              <ScrollReveal y={18} amount={0.1}>
                <div className="max-w-[500px] mx-auto">
                  <div className="text-center mb-6">
                    <span className="text-xs font-medium text-[#6B6585]">
                      Membership Card
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#26204A] m-0">
                      Timely Health Pass
                    </h2>
                  </div>

                  <div className="relative rounded-2xl p-6 sm:p-7 bg-gradient-to-br from-[#26204A] via-[#3A3366] to-[#26204A] text-white shadow-[0_20px_48px_rgba(38,32,74,0.25)] overflow-hidden transition-transform duration-300 hover:-translate-y-1">
                    <div className="absolute -right-12 -top-12 w-44 h-44 rounded-full bg-white/10 pointer-events-none" />
                    <div className="absolute -left-12 -bottom-12 w-40 h-40 rounded-full bg-white/5 pointer-events-none" />

                    <div className="relative z-[1] flex items-center justify-between mb-6">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-white text-[#26204A] flex items-center justify-center font-bold text-sm">
                          T
                        </div>
                        <span className="font-bold text-xs tracking-wider uppercase">
                          TIMELY HEALTH PASS
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-400/20 text-emerald-200 text-xs font-semibold border border-emerald-300/30">
                        <ShieldCheck size={13} />
                        Active
                      </span>
                    </div>

                    <div className="relative z-[1] mb-6">
                      <div className="text-[11px] uppercase tracking-wider text-white/60 mb-1">
                        Pass Holder
                      </div>
                      <div className="text-lg sm:text-xl font-bold">
                        {user.fullName}
                      </div>
                      <div className="text-xs text-white/80 mt-0.5 font-medium">
                        {user.mobile}
                      </div>
                    </div>

                    <div className="relative z-[1] flex items-end justify-between pt-4 border-t border-white/15">
                      <div>
                        <div className="text-[11px] uppercase tracking-wider text-white/60">
                          Pass ID
                        </div>
                        <div className="text-sm font-semibold tracking-wider">
                          {passCode}
                        </div>
                      </div>
                      <div className="text-right max-w-[220px]">
                        <div className="text-[11px] uppercase tracking-wider text-white/60">
                          Address
                        </div>
                        <div className="text-xs text-white/90 truncate">
                          {user.address}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 bg-gradient-to-br from-[#f4f2f8] to-[#e4e1ed] border border-[#d4d0e6]/60 rounded-2xl p-4 flex items-center gap-3 text-xs text-[#26204A]">
                    <Sparkles size={16} className="text-[#26204A] shrink-0" />
                    <span>
                      Present your <strong>Timely Health Pass ({passCode})</strong> at any partner clinic for priority check-in and member benefits.
                    </span>
                  </div>
                </div>
              </ScrollReveal>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  )
}

export default TimelyUser
