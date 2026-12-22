






// import React, { useState, useEffect } from 'react'
// import { Link, useLocation, useNavigate } from 'react-router-dom'
// import { Menu, X, ShieldCheck, User } from 'lucide-react'

// /* ─────────────── COLOR TOKENS ─────────────── */
// // Primary: #26204A
// // PrimaryLight: #3A3366
// // OffWhite: #faf9fc
// // Muted: #6B6585
// // Border: #E8E5F0
// // White: #ffffff

// const getUserInitials = (fullName) => {
//   if (!fullName || !fullName.trim()) return 'TH'
//   const parts = fullName.trim().split(/\s+/)
//   if (parts.length >= 2) {
//     return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
//   }
//   return parts[0].slice(0, 2).toUpperCase()
// }

// const Header = () => {
//   const [mobileOpen, setMobileOpen] = useState(false)
//   const [scrolled, setScrolled] = useState(false)
//   const [timelyUser, setTimelyUser] = useState(null)
//   const location = useLocation()
//   const navigate = useNavigate()

//   useEffect(() => {
//     const loadUser = () => {
//       try {
//         const raw = localStorage.getItem('timelyUser')
//         setTimelyUser(raw ? JSON.parse(raw) : null)
//       } catch {
//         setTimelyUser(null)
//       }
//     }

//     loadUser()
//     window.addEventListener('timelyUserUpdated', loadUser)
//     window.addEventListener('storage', loadUser)
//     return () => {
//       window.removeEventListener('timelyUserUpdated', loadUser)
//       window.removeEventListener('storage', loadUser)
//     }
//   }, [])

//   const userInitials = getUserInitials(timelyUser?.fullName)

//   const navLinks = [
//     { label: 'Family Card', path: '/' },
//     { label: 'Doctors', path: '/timely-doctors' },
//     { label: 'Dental', path: '/timely-dental' },
//     { label: 'Physio', path: '/timely-physio' },
//     { label: 'Gynaecology', path: '/timely-gynaecology' },
//     { label: 'Surgery', path: '/timely-surgery' },
//     { label: 'Hair', path: '/timely-hair' },
//     { label: 'Skin', path: '/timely-skin' },
//     { label: 'Ayurveda', path: '/timely-ayurveda' },
//     { label: 'Homeopathy', path: '/timely-homeopathy' },
//     { label: 'Second Opinion', path: '/timely-second-opinion' },
//   ]

//   useEffect(() => {
//     const handleScroll = () => setScrolled(window.scrollY > 15)
//     window.addEventListener('scroll', handleScroll, { passive: true })
//     return () => window.removeEventListener('scroll', handleScroll)
//   }, [])

//   useEffect(() => {
//     setMobileOpen(false)
//   }, [location.pathname])

//   // Lock body scroll when mobile menu is open
//   useEffect(() => {
//     document.body.style.overflow = mobileOpen ? 'hidden' : ''
//     return () => { document.body.style.overflow = '' }
//   }, [mobileOpen])

//   return (
//     <>
//       {/* Floating Pill Navbar */}
//       <nav
//         className={`fixed top-3 sm:top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.5rem)] sm:w-[calc(100%-2rem)] max-w-[1240px] h-14 bg-[#faf9fc]/90 backdrop-blur-xl rounded-[22px] flex items-center justify-between px-3 sm:px-4 transition-all duration-300 ${
//           scrolled
//             ? 'border border-[#E8E5F0] shadow-[0_12px_36px_rgba(38,32,74,0.12)]'
//             : 'border border-white/80 shadow-[0_8px_32px_rgba(38,32,74,0.07)]'
//         }`}
//       >
//         {/* Brand Wordmark */}
//         <Link
//           to="/"
//           className="flex items-center gap-2 sm:gap-2.5 shrink-0 group select-none no-underline"
//         >
//           <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#26204A] to-[#3A3366] flex items-center justify-center text-white font-extrabold text-sm shadow-[0_2px_6px_rgba(38,32,74,0.25)] transition-transform duration-200 group-hover:scale-105">
//             T
//           </div>
//           <span className="font-black text-[13px] sm:text-[15px] tracking-[0.04em] text-[#26204A] uppercase font-sans flex items-center">
//             TIMELY<span className="text-[#3A3366] ml-0.5">HEALTH</span>
//           </span>
//         </Link>

//         {/* Desktop Nav Links */}
//         <div className="hidden lg:flex items-center justify-center gap-1 flex-1 min-w-0 px-4">
//           {navLinks.map((item) => {
//             const isActive = location.pathname === item.path
//             return (
//               <Link
//                 key={item.label}
//                 to={item.path}
//                 className={`px-2.5 xl:px-3 py-1.5 rounded-full text-[12.5px] xl:text-[13px] whitespace-nowrap no-underline transition-all duration-200 select-none ${
//                   isActive
//                     ? 'font-semibold text-[#26204A] bg-[#26204A]/[0.08] shadow-[inset_0_1px_2px_rgba(38,32,74,0.04)]'
//                     : 'font-medium text-[#6B6585] hover:text-[#26204A] hover:bg-[#26204A]/[0.04]'
//                 }`}
//               >
//                 {item.label}
//               </Link>
//             )
//           })}
//         </div>

//         {/* Right Action Area */}
//         <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
//           {/* Admin / TH (desktop only) -> /admin-login */}
//           <button
//             onClick={() => navigate('/employee-login')}
//             title="Admin Login"
//             aria-label="Admin Login"
//             className="hidden lg:flex items-center gap-1.5 h-9 px-3 rounded-full text-[12.5px] font-semibold text-[#26204A] bg-[#26204A]/[0.05] border border-[#26204A]/10 cursor-pointer transition-all duration-200 hover:bg-[#26204A]/[0.1] active:scale-95"
//           >
//             <ShieldCheck size={14} strokeWidth={2.2} />
//             <span>TH</span>
//           </button>

//           {/* [TH] User button (desktop only — mobile uses menu card) */}
//           <button
//             onClick={() => navigate(timelyUser ? '/timely-user' : '/employee-login')}
//             title={timelyUser?.fullName ? `${timelyUser.fullName} (Profile)` : 'Employee Login'}
//             aria-label="Employee Login or Profile"
//             className="hidden lg:flex w-9 h-9 rounded-full bg-[#26204A]/[0.07] text-[#26204A] border border-[#26204A]/10 items-center justify-center text-[11px] font-bold tracking-wider cursor-pointer shadow-sm transition-all duration-200 hover:bg-[#26204A]/[0.12] hover:scale-105 active:scale-95"
//           >
//             {userInitials}
//           </button>

//           {/* Mobile Hamburger */}
//           <button
//             onClick={() => setMobileOpen(!mobileOpen)}
//             aria-label="Toggle navigation menu"
//             aria-expanded={mobileOpen}
//             className="lg:hidden flex items-center justify-center w-9 h-9 rounded-full text-[#26204A] bg-[#26204A]/[0.06] hover:bg-[#26204A]/[0.12] transition-colors duration-200 border-0 cursor-pointer active:scale-95"
//           >
//             {mobileOpen ? <X size={20} /> : <Menu size={20} />}
//           </button>
//         </div>
//       </nav>

//       {/* Mobile Backdrop */}
//       {mobileOpen && (
//         <div
//           onClick={() => setMobileOpen(false)}
//           className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 lg:hidden"
//         />
//       )}

//       {/* Mobile Menu Card */}
//       {mobileOpen && (
//         <div className="fixed top-[68px] sm:top-[74px] left-3 right-3 sm:left-4 sm:right-4 z-50 max-w-md mx-auto bg-[#faf9fc]/98 backdrop-blur-2xl rounded-2xl border border-white/80 shadow-[0_16px_40px_rgba(38,32,74,0.15)] p-3 lg:hidden max-h-[calc(100dvh-88px)] overflow-y-auto overscroll-contain">
//           {/* Account Portal first (quick access) */}
//           <div className="flex flex-col gap-2 pb-3">
//             <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6585] px-1">
//               Account Portal
//             </span>

//             <div className="grid grid-cols-2 gap-2">
//               {/* Employee Login / My Profile */}
//               <button
//                 onClick={() => {
//                   setMobileOpen(false)
//                   navigate(timelyUser ? '/timely-user' : '/employee-login')
//                 }}
//                 className="flex items-center justify-center gap-1.5 h-11 px-2 rounded-xl bg-[#26204A]/[0.07] text-[#26204A] border border-[#26204A]/10 text-xs font-bold cursor-pointer transition-all duration-200 hover:bg-[#26204A]/[0.12] active:scale-95"
//               >
//                 <span className="w-5 h-5 rounded-full bg-[#26204A] text-white flex items-center justify-center text-[10px] font-bold shrink-0">
//                   {userInitials}
//                 </span>
//                 <span className="truncate">
//                   {timelyUser ? 'My Profile' : 'Employee Login'}
//                 </span>
//               </button>

//               {/* Admin Login */}
//               <button
//                 onClick={() => {
//                   setMobileOpen(false)
//                   navigate('/employee-login')
//                 }}
//                 className="flex items-center justify-center gap-1.5 h-11 px-2 rounded-xl bg-[#26204A] text-white border border-[#26204A] text-xs font-bold cursor-pointer transition-all duration-200 hover:bg-[#3A3366] active:scale-95"
//               >
//                 <ShieldCheck size={14} strokeWidth={2.2} />
//                 <span>TH</span>
//               </button>
//             </div>
//           </div>

//           {/* Nav Links */}
//           <div className="border-t border-[#26204A]/[0.08] pt-2 flex flex-col gap-0.5">
//             {navLinks.map((item) => {
//               const isActive = location.pathname === item.path
//               return (
//                 <Link
//                   key={item.label}
//                   to={item.path}
//                   onClick={() => setMobileOpen(false)}
//                   className={`flex items-center justify-between py-2.5 px-3 rounded-xl text-sm no-underline transition-all duration-150 ${
//                     isActive
//                       ? 'font-bold text-[#26204A] bg-[#26204A]/[0.08]'
//                       : 'font-medium text-[#6B6585] hover:text-[#26204A] hover:bg-[#26204A]/[0.04]'
//                   }`}
//                 >
//                   <span>{item.label}</span>
//                   {isActive && (
//                     <span className="w-1.5 h-1.5 rounded-full bg-[#26204A]" />
//                   )}
//                 </Link>
//               )
//             })}
//           </div>
//         </div>
//       )}
//     </>
//   )
// }

// export default Header





import React, { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X, ShieldCheck, User } from 'lucide-react'

/* ─────────────── COLOR TOKENS ─────────────── */
// Primary: #26204A
// PrimaryLight: #3A3366
// OffWhite: #faf9fc
// Muted: #6B6585
// Border: #E8E5F0
// White: #ffffff

const getUserInitials = (fullName) => {
  if (!fullName || !fullName.trim()) return 'TH'
  const parts = fullName.trim().split(/\s+/)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
  }
  return parts[0].slice(0, 2).toUpperCase()
}

const Header = () => {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [timelyUser, setTimelyUser] = useState(null)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const loadUser = () => {
      try {
        const raw = localStorage.getItem('timelyUser')
        setTimelyUser(raw ? JSON.parse(raw) : null)
      } catch {
        setTimelyUser(null)
      }
    }

    loadUser()
    window.addEventListener('timelyUserUpdated', loadUser)
    window.addEventListener('storage', loadUser)
    return () => {
      window.removeEventListener('timelyUserUpdated', loadUser)
      window.removeEventListener('storage', loadUser)
    }
  }, [])

  const userInitials = getUserInitials(timelyUser?.fullName)

  const navLinks = [
    { label: 'Family Card', path: '/' },
    { label: 'Doctors', path: '/timely-doctors' },
    { label: 'Dental', path: '/timely-dental' },
    { label: 'Physio', path: '/timely-physio' },
    { label: 'Gynaecology', path: '/timely-gynaecology' },
    { label: 'Surgery', path: '/timely-surgery' },
    { label: 'Hair', path: '/timely-hair' },
    { label: 'Skin', path: '/timely-skin' },
    { label: 'Ayurveda', path: '/timely-ayurveda' },
    { label: 'Homeopathy', path: '/timely-homeopathy' },
    { label: 'Second Opinion', path: '/timely-second-opinion' },
  ]

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 15)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  const handleUserClick = () => {
    setMobileOpen(false)
    navigate(timelyUser ? '/timely-user' : '/timely-user-login')
  }

  const handlePlansClick = () => {
    setMobileOpen(false)
    navigate('/pricing')
  }

  return (
    <>
      {/* Floating Pill Navbar — xl par content ke hisaab se chipka rahega, koi extra space nahi */}
      <nav
        className={`fixed top-3 sm:top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.5rem)] xl:w-auto max-w-[calc(100%-1.5rem)] h-14 bg-white/95 backdrop-blur-xl rounded-[22px] flex items-center justify-between xl:justify-start gap-3 px-3 sm:px-4 transition-all duration-300 ${
          scrolled
            ? 'border border-[#E8E5F0] shadow-[0_12px_36px_rgba(38,32,74,0.12)]'
            : 'border border-white/80 shadow-[0_8px_32px_rgba(38,32,74,0.07)]'
        }`}
      >
        {/* Brand Wordmark */}
        <Link
          to="/"
          className="flex items-center gap-2 shrink-0 group select-none no-underline"
        >
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#26204A] to-[#3A3366] flex items-center justify-center text-white font-extrabold text-sm shadow-[0_2px_6px_rgba(38,32,74,0.25)] transition-transform duration-200 group-hover:scale-105">
            T
          </div>
          <span className="font-black text-[13px] sm:text-[14px] tracking-[0.03em] text-[#26204A] uppercase font-sans flex items-center whitespace-nowrap">
            TIMELY<span className="text-[#3A3366] ml-0.5">HEALTH</span>
          </span>
        </Link>

        {/* Desktop Nav Links — bina flex-1 ke, brand ke bilkul paas */}
        <div className="hidden xl:flex items-center gap-0.5 2xl:gap-1">
          {navLinks.map((item) => {
            const isActive = location.pathname === item.path
            return (
              <Link
                key={item.label}
                to={item.path}
                title={item.label}
                className={`px-2 2xl:px-2.5 py-1.5 rounded-full text-[11.5px] 2xl:text-[12.5px] whitespace-nowrap no-underline transition-all duration-200 select-none ${
                  isActive
                    ? 'font-semibold text-[#26204A] bg-[#26204A]/[0.08] shadow-[inset_0_1px_2px_rgba(38,32,74,0.04)]'
                    : 'font-medium text-[#6B6585] hover:text-[#26204A] hover:bg-[#26204A]/[0.04]'
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </div>

        {/* Right Action Area */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 xl:ml-0">
          {/* ADMIN / STAFF */}
          <button
            onClick={() => navigate('/employee-login')}
            title="Admin / Staff Login"
            aria-label="Admin or Staff Login"
            className="hidden xl:flex items-center gap-1.5 h-8 2xl:h-9 px-2.5 2xl:px-3 rounded-full text-[12px] font-semibold text-[#26204A] bg-[#26204A]/[0.05] border border-[#26204A]/10 cursor-pointer transition-all duration-200 hover:bg-[#26204A]/[0.1] active:scale-95 whitespace-nowrap"
          >
            <ShieldCheck size={14} strokeWidth={2.2} />
            <span>TH</span>
          </button>

          {/* PLANS */}
          <button
            onClick={handlePlansClick}
            title="Plans"
            aria-label="Plans and Pricing"
            className={`hidden xl:flex items-center h-8 2xl:h-9 px-3 2xl:px-3.5 rounded-full text-[12px] font-semibold cursor-pointer transition-all duration-200 active:scale-95 whitespace-nowrap ${
              location.pathname === '/pricing'
                ? 'text-[#26204A] bg-[#26204A]/[0.12] border border-[#26204A]/20'
                : 'text-[#26204A] bg-[#26204A]/[0.05] border border-[#26204A]/10 hover:bg-[#26204A]/[0.1]'
            }`}
          >
            Plans
          </button>

          {/* NORMAL USER BUTTON */}
          <button
            onClick={handleUserClick}
            title={
              timelyUser?.fullName
                ? `${timelyUser.fullName} (My Profile)`
                : 'User Login / Create Account'
            }
            aria-label="User Login or Profile"
            className="flex w-9 h-9 rounded-full bg-[#26204A]/[0.07] text-[#26204A] border border-[#26204A]/10 items-center justify-center text-[11px] font-bold tracking-wider cursor-pointer shadow-sm transition-all duration-200 hover:bg-[#26204A]/[0.12] hover:scale-105 active:scale-95 shrink-0"
          >
            {timelyUser ? (
              userInitials
            ) : (
              <User size={16} strokeWidth={2.4} />
            )}
          </button>

          {/* Mobile / Laptop Hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="xl:hidden flex items-center justify-center w-9 h-9 rounded-full text-[#26204A] bg-[#26204A]/[0.06] hover:bg-[#26204A]/[0.12] transition-colors duration-200 border-0 cursor-pointer active:scale-95 shrink-0"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 xl:hidden"
        />
      )}

      {/* Mobile Menu Card */}
      {mobileOpen && (
        <div className="fixed top-[68px] sm:top-[74px] left-3 right-3 sm:left-4 sm:right-4 z-50 max-w-md mx-auto bg-white backdrop-blur-2xl rounded-2xl border border-[#E8E5F0] shadow-[0_16px_40px_rgba(38,32,74,0.15)] p-3 xl:hidden max-h-[calc(100dvh-88px)] overflow-y-auto overscroll-contain">
          {/* Account Portal */}
          <div className="flex flex-col gap-2 pb-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6585] px-1">
              Account Portal
            </span>

            {/* Normal User */}
            <button
              onClick={handleUserClick}
              className="flex items-center gap-3 w-full h-12 px-3 rounded-xl bg-[#26204A]/[0.07] text-[#26204A] border border-[#26204A]/10 text-sm font-bold cursor-pointer transition-all duration-200 hover:bg-[#26204A]/[0.12] active:scale-[0.98]"
            >
              <span className="w-8 h-8 rounded-full bg-[#26204A] text-white flex items-center justify-center text-[11px] font-bold shrink-0">
                {timelyUser ? userInitials : <User size={15} strokeWidth={2.4} />}
              </span>
              <span className="flex flex-col items-start leading-tight">
                <span>
                  {timelyUser
                    ? timelyUser.fullName || 'My Profile'
                    : 'User Login / Sign Up'}
                </span>
                <span className="text-[10px] font-medium text-[#6B6585]">
                  {timelyUser ? 'View your profile' : 'Create account or login'}
                </span>
              </span>
            </button>

            {/* Admin / Staff */}
            <button
              onClick={() => {
                setMobileOpen(false)
                navigate('/employee-login')
              }}
              className="flex items-center gap-3 w-full h-12 px-3 rounded-xl bg-[#26204A] text-white border border-[#26204A] text-sm font-bold cursor-pointer transition-all duration-200 hover:bg-[#3A3366] active:scale-[0.98]"
            >
              <span className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                <ShieldCheck size={15} strokeWidth={2.2} />
              </span>
              <span className="flex flex-col items-start leading-tight">
                <span>Admin / Staff</span>
                <span className="text-[10px] font-medium text-white/70">
                  Employee portal login
                </span>
              </span>
            </button>

            {/* PLANS */}
            <button
              onClick={handlePlansClick}
              className={`flex items-center gap-3 w-full h-12 px-3 rounded-xl text-sm font-bold cursor-pointer transition-all duration-200 active:scale-[0.98] ${
                location.pathname === '/pricing'
                  ? 'bg-[#26204A]/[0.12] text-[#26204A] border border-[#26204A]/20'
                  : 'bg-[#26204A]/[0.05] text-[#26204A] border border-[#26204A]/10 hover:bg-[#26204A]/[0.1]'
              }`}
            >
              <span className="w-8 h-8 rounded-full bg-[#26204A] text-white flex items-center justify-center shrink-0 text-[13px] font-bold">
                ₹
              </span>
              <span className="flex flex-col items-start leading-tight">
                <span>Plans</span>
                <span className="text-[10px] font-medium text-[#6B6585]">
                  View pricing plans
                </span>
              </span>
            </button>
          </div>

          {/* Nav Links */}
          <div className="border-t border-[#26204A]/[0.08] pt-2 flex flex-col gap-0.5">
            {navLinks.map((item) => {
              const isActive = location.pathname === item.path
              return (
                <Link
                  key={item.label}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between py-2.5 px-3 rounded-xl text-sm no-underline transition-all duration-150 ${
                    isActive
                      ? 'font-bold text-[#26204A] bg-[#26204A]/[0.08]'
                      : 'font-medium text-[#6B6585] hover:text-[#26204A] hover:bg-[#26204A]/[0.04]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#26204A]" />
                  )}
                </Link>
              )
            })}
          </div>
        </div>
      )}
    </>
  )
}

export default Header