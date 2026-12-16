import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { X, User, Phone, MapPin, Loader2 } from 'lucide-react'
import { API_BASE_URL } from '../config'

const TimelyUserModal = ({ isOpen, onClose, onSuccess, initialMode }) => {
  const [mode, setMode] = useState('register') // 'register' | 'login'
  const [fullName, setFullName] = useState('')
  const [mobile, setMobile] = useState('')
  const [address, setAddress] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isOpen) {
      setError('')
      if (initialMode) {
        setMode(initialMode)
      } else {
        const loggedOut = localStorage.getItem('timelyUserLoggedOut') === 'true'
        setMode(loggedOut ? 'login' : 'register')
      }
    }
  }, [isOpen, initialMode])

  if (!isOpen) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const cleanMobile = mobile.trim()
    if (!cleanMobile || !/^\+?\d{7,15}$/.test(cleanMobile.replace(/[\s-]/g, ''))) {
      setError('Please enter a valid Mobile number.')
      return
    }

    if (mode === 'login') {
      try {
        setLoading(true)
        const res = await axios.post(`${API_BASE_URL}/timely-users/login`, {
          mobile: cleanMobile,
        })

        if (res.data?.success && res.data?.user) {
          localStorage.setItem('timelyUser', JSON.stringify(res.data.user))
          localStorage.removeItem('timelyUserLoggedOut')
          window.dispatchEvent(new Event('timelyUserUpdated'))
          if (onSuccess) onSuccess(res.data.user, res.data.bookings)
          onClose()
        } else {
          setError(res.data?.message || 'Unable to login. Please try again.')
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'No account found with this mobile number. Please create an account.'
        )
      } finally {
        setLoading(false)
      }
      return
    }

    if (!fullName.trim()) {
      setError('Please enter your Full Name.')
      return
    }
    if (!address.trim()) {
      setError('Please enter your Address.')
      return
    }

    try {
      setLoading(true)
      const res = await axios.post(`${API_BASE_URL}/timely-users/register`, {
        fullName: fullName.trim(),
        mobile: cleanMobile,
        address: address.trim(),
      })

      if (res.data?.success && res.data?.user) {
        localStorage.setItem('timelyUser', JSON.stringify(res.data.user))
        localStorage.removeItem('timelyUserLoggedOut')
        window.dispatchEvent(new Event('timelyUserUpdated'))
        if (onSuccess) onSuccess(res.data.user, res.data.bookings)
        onClose()
      } else {
        setError(res.data?.message || 'Unable to create account. Please try again.')
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Something went wrong while creating your account. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[100] bg-[#26204A]/45 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-[440px] bg-white rounded-[24px] border border-[#E8E5F0] shadow-[0_24px_60px_rgba(38,32,74,0.22)] overflow-hidden">
        {/* Top Header */}
        <div className="bg-[radial-gradient(circle_at_50%_36%,_#f0eef7_0%,_#e2dff0_65%,_#d4d0e6_100%)] px-6 pt-6 pb-5 border-b border-[#E8E5F0] relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-[#26204A] border border-[#E8E5F0] flex items-center justify-center cursor-pointer transition-all duration-150 active:scale-95"
          >
            <X size={16} />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#26204A] to-[#3A3366] flex items-center justify-center text-white font-extrabold text-xs shadow-sm">
              T
            </div>
            <span className="font-black text-[13px] tracking-[0.04em] text-[#26204A] uppercase">
              TIMELY<span className="text-[#3A3366] ml-0.5">HEALTH</span>
            </span>
          </div>

          <h2 className="text-xl font-bold text-[#26204A] m-0 tracking-[-0.02em]">
            {mode === 'login' ? 'Welcome Back' : 'Welcome to Timely Health'}
          </h2>
          <p className="text-xs text-[#6B6585] mt-1 mb-0">
            {mode === 'login'
              ? 'Login with your registered Mobile Number.'
              : 'Create your Timely User account to get personalised care.'}
          </p>

          {/* Mode Switcher Pill */}
          <div className="mt-4 inline-flex bg-white/75 p-1 rounded-xl border border-[#E8E5F0]">
            <button
              type="button"
              onClick={() => {
                setMode('login')
                setError('')
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border-0 cursor-pointer transition-all ${
                mode === 'login'
                  ? 'bg-[#26204A] text-white shadow-sm'
                  : 'bg-transparent text-[#6B6585] hover:text-[#26204A]'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register')
                setError('')
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border-0 cursor-pointer transition-all ${
                mode === 'register'
                  ? 'bg-[#26204A] text-white shadow-sm'
                  : 'bg-transparent text-[#6B6585] hover:text-[#26204A]'
              }`}
            >
              Create Account
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              {error}
            </div>
          )}

          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold text-[#26204A] mb-1.5">
                Full Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B6585]"
                />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Kardam Kumar"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm text-[#26204A] bg-[#faf9fc] border border-[#E8E5F0] rounded-xl outline-none focus:border-[#26204A] focus:bg-white transition-all"
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#26204A] mb-1.5">
              Mobile <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Phone
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B6585]"
              />
              <input
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="e.g. 9876543210"
                className="w-full pl-10 pr-3.5 py-2.5 text-sm text-[#26204A] bg-[#faf9fc] border border-[#E8E5F0] rounded-xl outline-none focus:border-[#26204A] focus:bg-white transition-all"
                required
              />
            </div>
          </div>

          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold text-[#26204A] mb-1.5">
                Address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <MapPin
                  size={16}
                  className="absolute left-3.5 top-3 text-[#6B6585]"
                />
                <textarea
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter your full address"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm text-[#26204A] bg-[#faf9fc] border border-[#E8E5F0] rounded-xl outline-none focus:border-[#26204A] focus:bg-white transition-all resize-none"
                  required
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#26204A] hover:bg-[#3A3366] disabled:opacity-60 text-white font-bold text-sm rounded-xl border-0 cursor-pointer shadow-[0_6px_18px_rgba(38,32,74,0.22)] transition-all duration-200 flex items-center justify-center gap-2 active:scale-[0.99]"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>{mode === 'login' ? 'Logging in...' : 'Creating Account...'}</span>
              </>
            ) : (
              <span>{mode === 'login' ? 'Login' : 'Create Account'}</span>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}

export default TimelyUserModal
