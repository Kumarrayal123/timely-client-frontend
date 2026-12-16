// import { useState, useEffect, useRef } from 'react'
// import { useNavigate } from 'react-router-dom'
// import Header from './Header'
// import Footer from './Footer'
// import {
//   ChevronLeft, ChevronRight, Play, Pause
// } from 'lucide-react'
// import { ScrollReveal, ScrollText, SoftBlinkBadge } from '../Components/ScrollReveal'

// // ── IMAGE IMPORTS ──
// // import heroImg from "../Images/Tender Maternity Couple Portrait.png"
// import heroImg from "../Images/Radiant Maternity Portrait in Pink.png"
// import heroImgFallback from "../Images/female-nurse-doctors.png"
// import storyShruthi from "../Images/story-shruthi.jpg"
// import storyAdeeba from "../Images/story-adeeba.jpg"
// import img3 from "../Images/image 2.png"

// /* ─────────────── AUDIO PILL COMPONENT ─────────────── */
// const AudioPill = ({ duration = '1:01' }) => {
//   const [playing, setPlaying] = useState(false)

//   useEffect(() => {
//     let timer
//     if (playing) {
//       timer = setTimeout(() => {
//         setPlaying(false)
//       }, 6000)
//     }
//     return () => clearTimeout(timer)
//   }, [playing])

//   return (
//     <div className="bg-white rounded-[14px] px-3.5 py-2 flex items-center gap-3 shadow-[0_2px_10px_rgba(38,32,74,0.06)] w-full max-w-[240px]">
//       <button
//         onClick={(e) => {
//           e.stopPropagation()
//           setPlaying(!playing)
//         }}
//         className="w-8 h-8 rounded-full bg-[#26204A] text-white border-0 flex items-center justify-center cursor-pointer shrink-0 transition-transform duration-150 hover:scale-[1.08] active:scale-95"
//         aria-label={playing ? 'Pause' : 'Play'}
//       >
//         {playing ? (
//           <Pause size={13} fill="#ffffff" />
//         ) : (
//           <Play size={13} fill="#ffffff" className="ml-0.5" />
//         )}
//       </button>

//       <div className="flex-1 h-[3px] bg-[#e4e1ed] rounded-[2px] relative overflow-hidden">
//         <div
//           className={`h-full bg-[#26204A] rounded-[2px] transition-all duration-[6000ms] ease-linear ${
//             playing ? 'w-full' : 'w-0'
//           }`}
//         />
//       </div>

//       <span className="text-[11.5px] font-semibold text-[#26204A] min-w-[26px] text-right">
//         {duration}
//       </span>
//     </div>
//   )
// }

// /* ─────────────── GYNAECOLOGY MAIN COMPONENT ─────────────── */
// const Gynaecology = () => {
//   const navigate = useNavigate()

//   const [currentSlide, setCurrentSlide] = useState(0)
//   const scrollRef = useRef(null)

//   const slides = [
//     {
//       title: 'Getting Started',
//       step: '01',
//       heading: 'Book a Consultation',
//       description: 'Choose your gynaecologist and book an in-clinic or online consultation at a time that suits you.',
//       img: img3,
//       btnText: 'Book Consultation'
//     },
//     {
//       title: 'Getting Started',
//       step: '02',
//       heading: 'Assessment & Diagnosis',
//       description: 'Your gynaecologist reviews your history, symptoms, and concerns to build a clear picture of your health.',
//       img: img3,
//       btnText: 'Start Assessment'
//     },
//     {
//       title: 'In-Clinic Care',
//       step: '03',
//       heading: 'Scans & Diagnostic Tests',
//       description: 'Access ultrasound, blood work, and other diagnostic tests in a comfortable, women-focused environment.',
//       img: img3,
//       btnText: 'Explore Diagnostics'
//     },
//     {
//       title: 'Personalised Care',
//       step: '04',
//       heading: 'Treatment Planning',
//       description: 'Receive a personalised care plan — from hormonal management to fertility guidance and surgical options.',
//       img: img3,
//       btnText: 'View Care Plans'
//     },
//     {
//       title: 'Digital Care',
//       step: '05',
//       heading: 'Reports & Follow-Ups',
//       description: 'Access your reports digitally and stay in touch with your gynaecologist through secure follow-up consultations.',
//       img: img3,
//       btnText: 'View Reports'
//     },
//     {
//       title: 'Long-Term Wellness',
//       step: '06',
//       heading: 'Ongoing Women\'s Health',
//       description: 'From adolescence to menopause, we support every stage of your reproductive and hormonal health journey.',
//       img: img3,
//       btnText: 'Get Started'
//     }
//   ]

//   const nextSlide = () => {
//     setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1))
//   }

//   const prevSlide = () => {
//     setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1))
//   }

//   const activeData = slides[currentSlide] || slides[0] || {}

//   const scroll = (direction) => {
//     if (scrollRef.current) {
//       scrollRef.current.scrollBy({ left: direction * 320, behavior: 'smooth' })
//     }
//   }

//   const features = [
//     {
//       title: 'Women\'s Health Deserves Care Designed Around You.',
//       desc: 'Every woman\'s body, cycle, and journey is different. Our gynaecology services are built around your comfort, privacy, and individual needs.'
//     },
//     {
//       title: 'Experienced Gynaecologists',
//       desc: 'Our team includes senior gynaecologists and fertility specialists with years of clinical experience across all stages of women\'s health.'
//     },
//     {
//       title: 'Compassionate, Judgement-Free Care',
//       desc: 'From your first consultation to follow-ups, we create a safe, respectful space where you feel heard and supported.'
//     },
//     {
//       title: 'Complete Diagnostics Under One Roof',
//       desc: 'Ultrasound, lab tests, and specialist consultations — all coordinated so you don\'t have to run between centres.'
//     },
//     {
//       title: 'Care for Every Life Stage',
//       desc: 'From puberty and PCOS to pregnancy, fertility, and menopause — we walk with you through every phase of women\'s health.'
//     }
//   ]

//  const stories = [
//     {
//       type: 'quote',
//       quote: '"For years I thought my irregular cycles were just something I had to live with. My PCOS diagnosis finally made sense after my consultation — the care plan was clear, practical, and it actually worked."',
//       patient: 'S. IYER',
//       tag: 'PCOS CARE',
//     },
//     {
//       type: 'photo',
//       img: storyShruthi,
//       quote: 'From my first scan to delivery, everything was planned, calm, and reassuring. My doctor explained every step, and I felt genuinely cared for throughout my pregnancy.',
//       patient: 'B. SHRUTHI & ARJUN',
//       tag: 'PREGNANCY CARE',
//     },
//     {
//       type: 'audio',
//       duration: '1:01',
//       quote: '"We had struggled with fertility for two years. The team here gave us honest guidance, never false promises — and genuine hope. That meant everything."',
//       patient: 'A. & R. MENON',
//       tag: 'FERTILITY CARE',
//     },
//     {
//       type: 'photo',
//       img: storyAdeeba,
//       quote: 'The team managed my high-risk pregnancy with such expertise and warmth. Every concern was taken seriously, and I always felt safe in their hands.',
//       patient: 'ADEEBA IRSHAD',
//       tag: 'HIGH-RISK PREGNANCY',
//     },
//     {
//       type: 'audio',
//       duration: '0:48',
//       quote: '"Menopause care here is so much more than just hormones. They listened, explained what was happening to my body, and helped me feel like myself again."',
//       patient: 'P. NAIR',
//       tag: 'MENOPAUSE CARE',
//     },
//     {
//       type: 'quote',
//       quote: '"As a young woman with endometriosis, I finally found a doctor who took my pain seriously instead of dismissing it. Truly life-changing care."',
//       patient: 'V. SHETTY',
//       tag: 'ENDOMETRIOSIS',
//     },
//   ];

//   return (
//     <div className="font-sans antialiased bg-white text-[#26204A] selection:bg-[#26204A] selection:text-white">
//       <Header />

//       {/* ═══════════ HERO SECTION ═══════════ */}

//       {/* ═══════════ HERO SECTION ═══════════ */}
// {/* <section className="relative w-full overflow-hidden">

//   <img
//     src={heroImg}
//     onError={(e) => { e.currentTarget.src = heroImgFallback }}
//     alt="Gynaecology at Timely Health"
//     className="block w-full h-auto object-cover select-none"
//   />

//   <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/20 to-black/60 z-[1] pointer-events-none" />


//   <div className="absolute inset-0 z-[2] flex flex-col items-center justify-start pt-[92px] sm:pt-[104px] px-6 text-center">
//     <div className="max-w-[820px] flex flex-col items-center">
//       <ScrollText y={18} delay={0.08} blur={4}>
//         <h1 className="text-[clamp(2.8rem,6.2vw,5rem)] font-graphik-bold font-black text-white leading-[1.02] mb-3 tracking-[-0.035em] [text-shadow:0_6px_28px_rgba(0,0,0,0.45)]">
//           Timely Gynaecology
//         </h1>
//       </ScrollText>

//       <ScrollText y={16} delay={0.16} blur={3}>
//         <p className="text-[clamp(1rem,1.7vw,1.28rem)] text-white/95 leading-[1.4] m-0 tracking-[-0.01em] [text-shadow:0_2px_16px_rgba(0,0,0,0.45)] max-w-[560px]">
//           Compassionate, expert care for every stage of a woman's health — from PCOS and fertility to pregnancy and menopause.
//         </p>
//       </ScrollText>
//     </div>
//   </div>
// </section> */}

// {/* ═══════════ HERO SECTION ═══════════ */}
// <section className="relative h-[90vh] min-h-[600px] overflow-hidden bg-[#26204A] flex flex-col items-center justify-between pt-[92px] sm:pt-[104px] pb-14">
//   {/* Background Image */}
//   <img
//     src={heroImg}
//     onError={(e) => { e.currentTarget.src = heroImgFallback }}
//     alt="Gynaecology at Timely Health"
//     className="absolute inset-0 w-full h-full object-cover object-[center_5%] z-0 select-none"
//   />

//   {/* Lighter overlay for text readability */}
//   <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/50 z-[1] pointer-events-none" />

//   <div className="relative z-[2] text-center px-6 max-w-[820px] flex flex-col items-center">
//     <ScrollText y={18} delay={0.08} blur={4}>
//       <h1 className="text-[clamp(2.8rem,6.2vw,5rem)] font-graphik-bold font-black text-white leading-[1.02] mb-3 tracking-[-0.035em] [text-shadow:0_6px_28px_rgba(0,0,0,0.45)]">
//         TimelyBirth
//       </h1>
//     </ScrollText>

//     <ScrollText y={16} delay={0.16} blur={3}>
//       <p className="text-[clamp(1rem,1.7vw,1.28rem)] text-white/95 leading-[1.4] m-0 tracking-[-0.01em] [text-shadow:0_2px_16px_rgba(0,0,0,0.45)] max-w-[560px]">
//         Compassionate, expert care for every stage of a woman&apos;s health — from PCOS and fertility to pregnancy and menopause.
//       </p>
//     </ScrollText>
//   </div>

//   <ScrollReveal y={18} delay={0.24} className="relative z-[2] mt-8">
//     <button
//       onClick={() => navigate('/timely-doctors')}
//       className="group relative overflow-hidden px-10 py-3.5 bg-black text-white border-0 rounded-md text-sm font-bold tracking-[0.04em] cursor-pointer shadow-[0_4px_14px_rgba(0,0,0,0.35)] transition-all duration-300 ease-out hover:bg-neutral-900 hover:scale-[1.03] hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(0,0,0,0.5)] active:translate-y-0 active:scale-[0.97]"
//     >
//       <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none" />
//       <span className="relative z-10">Book Now</span>
//     </button>
//   </ScrollReveal>
// </section>

//       {/* ═══════════ WHAT MAKES TIMELY GYNAECOLOGY ═══════════ */}
//       <section className="py-20 px-6 pb-24 bg-white max-w-[800px] mx-auto">
//         <div className="text-center mb-16">
//           <ScrollText y={24} blur={4}>
//             <h2 className="text-[clamp(2.1rem,4.2vw,3.2rem)] font-graphik-bold font-black text-[#26204A] leading-[1.12] tracking-[-0.035em] m-0">
//               What makes<br />
//               TimelyBirth
//             </h2>
//           </ScrollText>
//         </div>

//         <div className="flex flex-col gap-14">
//           {features.map((item, idx) => (
//             <ScrollReveal key={idx} delay={0.05} y={24} amount={0.2} className="text-center">
//               <ScrollText y={14} blur={3}>
//                 <h3 className="text-[clamp(1.6rem,3vw,2.2rem)] font-graphik-bold font-extrabold text-[#26204A] mb-4 m-0 tracking-[-0.02em]">
//                   {item.title}
//                 </h3>
//               </ScrollText>
//               <ScrollText y={12} delay={0.08} blur={2}>
//                 <p className="text-[clamp(1rem,1.7vw,1.28rem)] text-[#26204A] leading-[1.3] m-0 tracking-[-0.01em] [text-shadow:0_2px_14px_rgba(38,32,74,0.2)] max-w-[540px] mx-auto">
//                   {item.desc}
//                 </p>
//               </ScrollText>
//             </ScrollReveal>
//           ))}
//         </div>
//       </section>

//       {/* ═══════════ GYNAECOLOGY JOURNEY SLIDER ═══════════ */}
//       <section className="relative bg-gradient-to-br from-[#f4f2f8] to-[#e4e1ed] py-[100px] pb-[150px] overflow-hidden min-h-[650px] flex flex-col justify-center">
//         <button
//           onClick={prevSlide}
//           className="absolute left-[4%] top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#26204A] text-white border-0 flex items-center justify-center cursor-pointer z-10 shadow-md transition-all duration-200 hover:bg-[#3A3366] active:scale-95"
//           aria-label="Previous slide"
//         >
//           <ChevronLeft size={20} />
//         </button>

//         <button
//           onClick={nextSlide}
//           className="absolute right-[4%] top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#26204A] text-white border-0 flex items-center justify-center cursor-pointer z-10 shadow-md transition-all duration-200 hover:bg-[#3A3366] active:scale-95"
//           aria-label="Next slide"
//         >
//           <ChevronRight size={20} />
//         </button>

//         <ScrollReveal y={24} amount={0.15}>
//           <div className="max-w-[1200px] w-full mx-auto flex flex-col md:flex-row items-center justify-center px-6 md:px-[10%] lg:px-[15%] gap-10">
//             <div className="flex-1 max-w-[480px] w-full">
//               {activeData.step && (
//                 <ScrollText y={8} blur={2}>
//                   <span className="inline-block text-[13px] font-bold tracking-[0.12em] text-[#26204A] uppercase mb-2">
//                     Step {activeData.step} • {activeData.title}
//                   </span>
//                 </ScrollText>
//               )}

//               <ScrollText y={16} blur={3}>
//                 <h2 className="text-[clamp(24px,3vw,32px)] font-graphik-bold font-extrabold text-[#26204A] leading-[1.25] mb-4 m-0 tracking-[-0.02em]">
//                   {activeData.heading || activeData.title}
//                 </h2>
//               </ScrollText>

//               {activeData.description && (
//                 <ScrollText y={12} delay={0.08} blur={2}>
//                   <p className="text-[clamp(1rem,1.7vw,1.28rem)] text-[#26204A] leading-[1.3] mb-5 m-0 tracking-[-0.01em] [text-shadow:0_2px_14px_rgba(38,32,74,0.2)] max-w-[540px]">
//                     {activeData.description}
//                   </p>
//                 </ScrollText>
//               )}
//             </div>

//             <div className="flex-1 flex justify-center relative w-full">
//               <img
//                 src={activeData.img}
//                 alt="Gynaecology care"
//                 className="w-full max-w-[380px] h-auto object-contain z-[2] drop-shadow-[0_10px_24px_rgba(38,32,74,0.14)]"
//               />
//             </div>
//           </div>
//         </ScrollReveal>

//         <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center z-[5]">
//           <div className="-mb-1 opacity-80">
//             <svg width="120" height="40" viewBox="0 0 120 40" fill="none">
//               <path d="M60 40 L60 15 M55 40 L55 25 M65 40 L65 25 M50 40 L50 30 M70 40 L70 30" stroke="#26204A" strokeWidth="1.5" strokeLinecap="round" />
//             </svg>
//           </div>

//           <button
//             onClick={() => navigate('/timely-doctors')}
//             className="px-20 md:px-24 py-3.5 bg-[#26204A] text-white border-0 rounded text-sm font-bold tracking-[0.02em] cursor-pointer shadow-[0_4px_14px_rgba(38,32,74,0.25)] whitespace-nowrap transition-all duration-200 hover:bg-[#3A3366] hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(38,32,74,0.35)] active:translate-y-0 active:scale-[0.99]"
//           >
//             {activeData.btnText}
//           </button>
//         </div>
//       </section>

//       {/* ═══════════ PATIENT STORIES ═══════════ */}
//       <section className="py-[60px] px-6 pb-20 bg-white max-w-[1240px] mx-auto">
//         <div className="text-center mb-10">
//           <ScrollText y={22} blur={4}>
//             <h2 className="text-[clamp(2.1rem,4.4vw,3.2rem)] font-graphik-bold font-black text-[#26204A] m-0 tracking-[-0.03em] leading-[1.15]">
//               Women's health stories that<br />
//               speak for themselves
//             </h2>
//           </ScrollText>
//         </div>

//         <ScrollReveal y={28} amount={0.15}>
//           <div
//             ref={scrollRef}
//             className="flex gap-5 overflow-x-auto pb-4 pt-1 px-1 snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
//           >
//             {stories.map((story, idx) => (
//               <div
//                 key={idx}
//                 className="shrink-0 w-[295px] h-[380px] snap-start bg-[#f4f2f8] rounded-[24px] overflow-hidden relative flex flex-col shadow-[0_4px_18px_rgba(38,32,74,0.05)] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:shadow-[0_14px_32px_rgba(38,32,74,0.1)] group"
//               >
//                 {story.type === 'photo' && (
//                   <>
//                     <div className="absolute top-0 left-0 right-0 h-[235px] overflow-hidden">
//                       <img
//                         src={story.img}
//                         alt=""
//                         className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
//                       />
//                       <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#f4f2f8]/85 to-[#f4f2f8]" />
//                     </div>
//                     <div className="relative z-[2] px-[22px] pb-[22px] flex flex-col h-full justify-end">
//                       <p className="text-[13.5px] font-medium text-[#26204A] leading-[1.45] mb-[18px] tracking-[-0.01em]">
//                         {story.quote}
//                       </p>
//                       <div className="flex justify-between items-center pt-3 border-t border-[#26204A]/[0.08]">
//                         <span className="text-[10.5px] font-bold tracking-[0.06em] text-[#26204A] uppercase">
//                           {story.patient}
//                         </span>
//                         <span className="text-[10.5px] font-extrabold tracking-[0.08em] text-[#26204A] uppercase">
//                           {story.tag}
//                         </span>
//                       </div>
//                     </div>
//                   </>
//                 )}

//                 {story.type === 'audio' && (
//                   <div className="p-[24px_22px_22px] flex flex-col h-full">
//                     <AudioPill duration={story.duration} />
//                     <p className="text-[15.5px] font-medium text-[#26204A] leading-[1.5] mt-6 mb-auto tracking-[-0.01em]">
//                       {story.quote}
//                     </p>
//                     <div className="flex justify-between items-center pt-3 border-t border-[#26204A]/[0.08] mt-5">
//                       <span className="text-[10.5px] font-bold tracking-[0.06em] text-[#26204A] uppercase max-w-[170px]">
//                         {story.patient}
//                       </span>
//                       <span className="text-[10.5px] font-extrabold tracking-[0.08em] text-[#26204A] uppercase">
//                         {story.tag}
//                       </span>
//                     </div>
//                   </div>
//                 )}

//                 {story.type === 'quote' && (
//                   <div className="p-[28px_22px_22px] flex flex-col h-full">
//                     <p className="text-base font-medium text-[#26204A] leading-[1.52] my-auto tracking-[-0.01em]">
//                       {story.quote}
//                     </p>
//                     <div className="flex justify-between items-center pt-3 border-t border-[#26204A]/[0.08] mt-5">
//                       <span className="text-[10.5px] font-bold tracking-[0.06em] text-[#26204A] uppercase">
//                         {story.patient}
//                       </span>
//                       <span className="text-[10.5px] font-extrabold tracking-[0.08em] text-[#26204A] uppercase">
//                         {story.tag}
//                       </span>
//                     </div>
//                   </div>
//                 )}
//               </div>
//             ))}
//           </div>
//         </ScrollReveal>

//         <div className="flex items-center justify-between mt-8 pt-4 border-t border-[#E8E5F0]">
//           <div className="w-[120px] h-[3px] bg-[#26204A] rounded-[2px]" />
//           <div className="flex gap-2.5">
//             <button
//               onClick={() => scroll(-1)}
//               className="w-[38px] h-[38px] rounded-full border border-[#E8E5F0] bg-white text-[#26204A] flex items-center justify-center cursor-pointer shadow-sm transition-all duration-200 hover:bg-[#f4f2f8] active:scale-95"
//               aria-label="Scroll left"
//             >
//               <ChevronLeft size={18} />
//             </button>
//             <button
//               onClick={() => scroll(1)}
//               className="w-[38px] h-[38px] rounded-full border border-[#E8E5F0] bg-white text-[#26204A] flex items-center justify-center cursor-pointer shadow-sm transition-all duration-200 hover:bg-[#f4f2f8] active:scale-95"
//               aria-label="Scroll right"
//             >
//               <ChevronRight size={18} />
//             </button>
//           </div>
//         </div>
//       </section>

//     <Footer/>
//     </div>
//   )
// }

// export default Gynaecology












import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import {
  ChevronLeft, ChevronRight, Play, Pause
} from 'lucide-react'
import { ScrollReveal, ScrollText, SoftBlinkBadge } from '../Components/ScrollReveal'

// ── IMAGE IMPORTS ──
import heroImg from "../Images/Radiant Maternity Portrait in Pink.png"
import heroImgFallback from "../Images/female-nurse-doctors.png"
import storyShruthi from "../Images/story-shruthi.jpg"
import storyAdeeba from "../Images/story-adeeba.jpg"

// ── NEW: Pregnancy month images (replace with your own) ──
import month1Img from "../Images/Gentle Early Pregnancy Studio Portrait.png"
import month3Img from "../Images/Gentle Expectation_ A Studio Portrait.png"
import month5Img from "../Images/Gentle Mid-Pregnancy Studio Portrait.png"
import month8Img from "../Images/Serene Minimalist Maternity Portrait.png"
import month9Img from "../Images/Radiant Eight-Month Maternity Portrait.png"

/* ─────────────── AUDIO PILL COMPONENT ─────────────── */
const AudioPill = ({ duration = '1:01' }) => {
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    let timer
    if (playing) {
      timer = setTimeout(() => {
        setPlaying(false)
      }, 6000)
    }
    return () => clearTimeout(timer)
  }, [playing])

  return (
    <div className="bg-white rounded-[14px] px-3.5 py-2 flex items-center gap-3 shadow-[0_2px_10px_rgba(38,32,74,0.06)] w-full max-w-[240px]">
      <button
        onClick={(e) => {
          e.stopPropagation()
          setPlaying(!playing)
        }}
        className="w-8 h-8 rounded-full bg-[#26204A] text-white border-0 flex items-center justify-center cursor-pointer shrink-0 transition-transform duration-150 hover:scale-[1.08] active:scale-95"
        aria-label={playing ? 'Pause' : 'Play'}
      >
        {playing ? (
          <Pause size={13} fill="#ffffff" />
        ) : (
          <Play size={13} fill="#ffffff" className="ml-0.5" />
        )}
      </button>

      <div className="flex-1 h-[3px] bg-[#e4e1ed] rounded-[2px] relative overflow-hidden">
        <div
          className={`h-full bg-[#26204A] rounded-[2px] transition-all duration-[6000ms] ease-linear ${playing ? 'w-full' : 'w-0'
            }`}
        />
      </div>

      <span className="text-[11.5px] font-semibold text-[#26204A] min-w-[26px] text-right">
        {duration}
      </span>
    </div>
  )
}

/* ─────────────── GYNAECOLOGY MAIN COMPONENT ─────────────── */
const Gynaecology = () => {
  const navigate = useNavigate()

  // ── Pregnancy month stage state ──
  const [activeMonthIdx, setActiveMonthIdx] = useState(0)

  // ── Stories scroll ref ──
  const scrollRef = useRef(null)

  // ── NEW: Pregnancy month data (1, 3, 5, 8, 9) ──
  const pregnancyMonths = [
    {
      month: '1',
      label: 'Month 1',
      // title: 'The Journey Begins',
      // description: 'Your baby is a tiny cluster of cells — the neural tube, heart, and major organs are beginning to form. Early symptoms like fatigue and nausea may start appearing.',
      img: month1Img,
      // size: '~0.1 cm',
      highlight: 'Neural tube forms'
    },
    {
      month: '3',
      label: 'Month 3',
      // title: 'First Trimester Milestone',
      // description: 'Your baby is now about the size of a lime. Fingers and toes are forming, and the heartbeat can be heard. Many women begin to feel more energetic as the first trimester ends.',
      img: month3Img,
      // size: '~6 cm',
      highlight: 'Heartbeat detectable'
    },
    {
      month: '5',
      label: 'Month 5',
      // title: 'Halfway There',
      // description: 'Your baby is around the size of a banana. You may start feeling those first flutters of movement. Hair, eyebrows, and eyelashes are beginning to grow.',
      img: month5Img,
      // size: '~25 cm',
      highlight: 'First movements felt'
    },
    {
      month: '8',
      label: 'Month 8',
      // title: 'Third Trimester Strength',
      // description: 'Your baby is rapidly gaining weight and developing strong bones. Most organs are fully formed, and you may notice more frequent, stronger kicks and movements.',
      img: month8Img,
      // size: '~42 cm',
      highlight: 'Rapid weight gain'
    },
    {
      month: '9',
      label: 'Month 9',
      // title: 'Ready to Meet You',
      // description: 'Your baby is full-term and ready for the world. The lungs are fully developed, and the baby is settling into the birth position. Every kick is a reminder of the life about to begin.',
      img: month9Img,
      // size: '~50 cm',
      highlight: 'Full-term ready'
    }
  ]

  const activeMonth = pregnancyMonths[activeMonthIdx] || pregnancyMonths[0]

  const prevMonth = () => {
    setActiveMonthIdx((prev) => (prev === 0 ? pregnancyMonths.length - 1 : prev - 1))
  }

  const nextMonth = () => {
    setActiveMonthIdx((prev) => (prev === pregnancyMonths.length - 1 ? 0 : prev + 1))
  }

  // ── Features data ──
  const features = [
    {
      title: 'Women\'s Health Deserves Care Designed Around You.',
      desc: 'Every woman\'s body, cycle, and journey is different. Our gynaecology services are built around your comfort, privacy, and individual needs.'
    },
    {
      title: 'Experienced Gynaecologists',
      desc: 'Our team includes senior gynaecologists and fertility specialists with years of clinical experience across all stages of women\'s health.'
    },
    {
      title: 'Compassionate, Judgement-Free Care',
      desc: 'From your first consultation to follow-ups, we create a safe, respectful space where you feel heard and supported.'
    },
    {
      title: 'Complete Diagnostics Under One Roof',
      desc: 'Ultrasound, lab tests, and specialist consultations — all coordinated so you don\'t have to run between centres.'
    },
    {
      title: 'Care for Every Life Stage',
      desc: 'From puberty and PCOS to pregnancy, fertility, and menopause — we walk with you through every phase of women\'s health.'
    }
  ]

  // ── Stories data ──
  const stories = [
    {
      type: 'quote',
      quote: '"For years I thought my irregular cycles were just something I had to live with. My PCOS diagnosis finally made sense after my consultation — the care plan was clear, practical, and it actually worked."',
      patient: 'S. IYER',
      tag: 'PCOS CARE',
    },
    {
      type: 'photo',
      img: storyShruthi,
      quote: 'From my first scan to delivery, everything was planned, calm, and reassuring. My doctor explained every step, and I felt genuinely cared for throughout my pregnancy.',
      patient: 'B. SHRUTHI & ARJUN',
      tag: 'PREGNANCY CARE',
    },
    {
      type: 'audio',
      duration: '1:01',
      quote: '"We had struggled with fertility for two years. The team here gave us honest guidance, never false promises — and genuine hope. That meant everything."',
      patient: 'A. & R. MENON',
      tag: 'FERTILITY CARE',
    },
    {
      type: 'photo',
      img: storyAdeeba,
      quote: 'The team managed my high-risk pregnancy with such expertise and warmth. Every concern was taken seriously, and I always felt safe in their hands.',
      patient: 'ADEEBA IRSHAD',
      tag: 'HIGH-RISK PREGNANCY',
    },
    {
      type: 'audio',
      duration: '0:48',
      quote: '"Menopause care here is so much more than just hormones. They listened, explained what was happening to my body, and helped me feel like myself again."',
      patient: 'P. NAIR',
      tag: 'MENOPAUSE CARE',
    },
    {
      type: 'quote',
      quote: '"As a young woman with endometriosis, I finally found a doctor who took my pain seriously instead of dismissing it. Truly life-changing care."',
      patient: 'V. SHETTY',
      tag: 'ENDOMETRIOSIS',
    },
  ];

  return (
    <div className="font-sans antialiased bg-white text-[#26204A] selection:bg-[#26204A] selection:text-white">
      <Header />

      {/* ═══════════ HERO SECTION ═══════════ */}
<section className="relative h-[100vh] min-h-[600px] overflow-hidden bg-[#26204A] flex flex-col items-center justify-between pt-[92px] sm:pt-[104px] pb-14">
        {/* Background Image */}
        <img
          src={heroImg}
          onError={(e) => { e.currentTarget.src = heroImgFallback }}
          alt="Gynaecology at Timely Health"
          className="absolute inset-0 w-full h-full object-cover object-[center_5%] z-0 select-none"
        />

        {/* Lighter overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/50 z-[1] pointer-events-none" />

        <div className="relative z-[2] text-center px-6 max-w-[820px] flex flex-col items-center">
          <ScrollText y={18} delay={0.08} blur={4}>
            <h1 className="text-[clamp(2.8rem,6.2vw,5rem)] font-graphik-bold font-black text-white leading-[1.02] mb-3 tracking-[-0.035em] [text-shadow:0_6px_28px_rgba(0,0,0,0.45)]">
              TimelyBirth
            </h1>
          </ScrollText>

          <ScrollText y={16} delay={0.16} blur={3}>
            <p className="text-[clamp(1rem,1.7vw,1.28rem)] text-white/95 leading-[1.4] m-0 tracking-[-0.01em] [text-shadow:0_2px_16px_rgba(0,0,0,0.45)] max-w-[560px]">
              Compassionate, expert care for every stage of a woman&apos;s health — from PCOS and fertility to pregnancy and menopause.
            </p>
          </ScrollText>
        </div>

        <ScrollReveal y={18} delay={0.24} className="relative z-[2] mt-8">
          <button
            onClick={() => navigate('/timely-doctors')}
            className="group relative overflow-hidden px-10 py-3.5 bg-black text-white border-0 rounded-md text-sm font-bold tracking-[0.04em] cursor-pointer shadow-[0_4px_14px_rgba(0,0,0,0.35)] transition-all duration-300 ease-out hover:bg-neutral-900 hover:scale-[1.03] hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(0,0,0,0.5)] active:translate-y-0 active:scale-[0.97]"
          >
            <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none" />
            <span className="relative z-10">Book Now</span>
          </button>
        </ScrollReveal>
      </section>

      {/* ═══════════ WHAT MAKES TIMELY GYNAECOLOGY ═══════════ */}
      <section className="py-20 px-6 pb-24 bg-white max-w-[800px] mx-auto">
        <div className="text-center mb-16">
          <ScrollText y={24} blur={4}>
            <h2 className="text-[clamp(2.1rem,4.2vw,3.2rem)] font-graphik-bold font-black text-[#26204A] leading-[1.12] tracking-[-0.035em] m-0">
              What makes<br />
              TimelyBirth
            </h2>
          </ScrollText>
        </div>

        <div className="flex flex-col gap-14">
          {features.map((item, idx) => (
            <ScrollReveal key={idx} delay={0.05} y={24} amount={0.2} className="text-center">
              <ScrollText y={14} blur={3}>
                <h3 className="text-[clamp(1.6rem,3vw,2.2rem)] font-graphik-bold font-extrabold text-[#26204A] mb-4 m-0 tracking-[-0.02em]">
                  {item.title}
                </h3>
              </ScrollText>
              <ScrollText y={12} delay={0.08} blur={2}>
                <p className="text-[clamp(1rem,1.7vw,1.28rem)] text-[#26204A] leading-[1.3] m-0 tracking-[-0.01em] [text-shadow:0_2px_14px_rgba(38,32,74,0.2)] max-w-[540px] mx-auto">
                  {item.desc}
                </p>
              </ScrollText>
            </ScrollReveal>
          ))}
        </div>
      </section>


      <section className="pt-4 pb-8 px-6 bg-white max-w-[800px] mx-auto">
        <div className="text-center">
          <ScrollText y={24} blur={4}>
            <h2 className="text-[clamp(2.1rem,4.2vw,3.2rem)] font-graphik-bold font-black text-[#26204A] leading-[1.12] tracking-[-0.035em] m-0">
              Pregnancy Journey
            </h2>
          </ScrollText>
          <ScrollText y={14} delay={0.08} blur={2}>
            <p className="text-[clamp(1rem,1.6vw,1.15rem)] text-[#26204A]/70 leading-[1.5] max-w-[560px] mx-auto mt-3 m-0">
              Follow the remarkable milestones of your pregnancy — from the first tiny cells to a full-term baby ready to meet you.
            </p>
          </ScrollText>
        </div>
      </section>

      {/* ═══════════ PREGNANCY MONTH STAGE (FIGURE STYLE) ═══════════ */}
      <section style={{backgroundColor:'#e5e5efe3'}} className="relative w-full aspect-video overflow-hidden select-none">
        {/* Stage Images with smooth crossfade (full-width 16:9 view) */}
        {pregnancyMonths.map((item, idx) => (
          <img
            key={item.month}
            src={item.img}
            alt={`Baby growth at ${item.label}`}
            loading={idx === 0 ? 'eager' : 'lazy'}
            decoding="async"
            className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500 ease-out ${idx === activeMonthIdx ? 'opacity-100 z-[1]' : 'opacity-0 z-0 pointer-events-none'
              }`}
          />
        ))}

        {/* Bottom readability scrim */}
        <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-black/45 via-black/15 to-transparent z-[2] pointer-events-none" />

        {/* Left & Right Circular Navigation Arrows */}
        <button
          type="button"
          onClick={prevMonth}
          aria-label="Previous month"
          className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-[4] w-10 h-10 rounded-full bg-black/75 hover:bg-black text-white border-0 flex items-center justify-center cursor-pointer shadow-[0_4px_14px_rgba(0,0,0,0.3)] transition-all duration-200 hover:scale-105 active:scale-95"
        >
          <ChevronLeft size={20} />
        </button>

        <button
          type="button"
          onClick={nextMonth}
          aria-label="Next month"
          className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-[4] w-10 h-10 rounded-full bg-black/75 hover:bg-black text-white border-0 flex items-center justify-center cursor-pointer shadow-[0_4px_14px_rgba(0,0,0,0.3)] transition-all duration-200 hover:scale-105 active:scale-95"
        >
          <ChevronRight size={20} />
        </button>

        {/* Active Month Info Pill */}


        {/* Bottom-center Circular Radial Tick Dial */}
        <div
          onClick={nextMonth}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') nextMonth() }}
          aria-label={`Current stage ${activeMonth.label}, click for next month`}
          className="absolute -bottom-[68px] left-1/2 -translate-x-1/2 z-[3] w-[180px] h-[180px] flex items-center justify-center cursor-pointer group"
        >
          <svg viewBox="0 0 180 180" className="w-full h-full">
            {Array.from({ length: 48 }).map((_, i) => {
              const angleDeg = i * 7.5 - 90
              const activeTickIndex = Math.round((activeMonthIdx / pregnancyMonths.length) * 48) % 48
              const isActive = i === activeTickIndex
              const r1 = isActive ? 68 : 74
              const r2 = 84
              const rad = (angleDeg * Math.PI) / 180
              const x1 = 90 + r1 * Math.cos(rad)
              const y1 = 90 + r1 * Math.sin(rad)
              const x2 = 90 + r2 * Math.cos(rad)
              const y2 = 90 + r2 * Math.sin(rad)
              return (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={isActive ? '#6366f1' : 'rgba(255,255,255,0.75)'}
                  strokeWidth={isActive ? 2.5 : 1.2}
                  strokeLinecap="round"
                />
              )
            })}
            {(() => {
              const activeTickIndex = Math.round((activeMonthIdx / pregnancyMonths.length) * 48) % 48
              const rad = ((activeTickIndex * 7.5 - 90) * Math.PI) / 180
              const cx = 90 + 62 * Math.cos(rad)
              const cy = 90 + 62 * Math.sin(rad)
              return <circle cx={cx} cy={cy} r="2.8" fill="#6366f1" />
            })()}
          </svg>
          <div className="absolute top-[46px] inset-x-0 text-center pointer-events-none">
            <span className="text-[11px] font-bold tracking-[0.14em] text-white uppercase drop-shadow-[0_1px_6px_rgba(0,0,0,0.6)]">
              MONTH {activeMonth.month.padStart(2, '0')}
            </span>
          </div>
        </div>
      </section>

      {/* ═══════════ PATIENT STORIES ═══════════ */}
      <section className="py-[60px] px-6 pb-20 bg-white max-w-[1240px] mx-auto">
        <div className="text-center mb-10">
          <ScrollText y={22} blur={4}>
            <h2 className="text-[clamp(2.1rem,4.4vw,3.2rem)] font-graphik-bold font-black text-[#26204A] m-0 tracking-[-0.03em] leading-[1.15]">
              Women&apos;s health stories that<br />
              speak for themselves
            </h2>
          </ScrollText>
        </div>

        <ScrollReveal y={28} amount={0.15}>
          <div
            ref={scrollRef}
            className="flex gap-5 overflow-x-auto pb-4 pt-1 px-1 snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          >
            {stories.map((story, idx) => (
              <div
                key={idx}
                className="shrink-0 w-[295px] h-[380px] snap-start bg-[#f4f2f8] rounded-[24px] overflow-hidden relative flex flex-col shadow-[0_4px_18px_rgba(38,32,74,0.05)] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:shadow-[0_14px_32px_rgba(38,32,74,0.1)] group"
              >
                {story.type === 'photo' && (
                  <>
                    <div className="absolute top-0 left-0 right-0 h-[235px] overflow-hidden">
                      <img
                        src={story.img}
                        alt=""
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#f4f2f8]/85 to-[#f4f2f8]" />
                    </div>
                    <div className="relative z-[2] px-[22px] pb-[22px] flex flex-col h-full justify-end">
                      <p className="text-[13.5px] font-medium text-[#26204A] leading-[1.45] mb-[18px] tracking-[-0.01em]">
                        {story.quote}
                      </p>
                      <div className="flex justify-between items-center pt-3 border-t border-[#26204A]/[0.08]">
                        <span className="text-[10.5px] font-bold tracking-[0.06em] text-[#26204A] uppercase">
                          {story.patient}
                        </span>
                        <span className="text-[10.5px] font-extrabold tracking-[0.08em] text-[#26204A] uppercase">
                          {story.tag}
                        </span>
                      </div>
                    </div>
                  </>
                )}

                {story.type === 'audio' && (
                  <div className="p-[24px_22px_22px] flex flex-col h-full">
                    <AudioPill duration={story.duration} />
                    <p className="text-[15.5px] font-medium text-[#26204A] leading-[1.5] mt-6 mb-auto tracking-[-0.01em]">
                      {story.quote}
                    </p>
                    <div className="flex justify-between items-center pt-3 border-t border-[#26204A]/[0.08] mt-5">
                      <span className="text-[10.5px] font-bold tracking-[0.06em] text-[#26204A] uppercase max-w-[170px]">
                        {story.patient}
                      </span>
                      <span className="text-[10.5px] font-extrabold tracking-[0.08em] text-[#26204A] uppercase">
                        {story.tag}
                      </span>
                    </div>
                  </div>
                )}

                {story.type === 'quote' && (
                  <div className="p-[28px_22px_22px] flex flex-col h-full">
                    <p className="text-base font-medium text-[#26204A] leading-[1.52] my-auto tracking-[-0.01em]">
                      {story.quote}
                    </p>
                    <div className="flex justify-between items-center pt-3 border-t border-[#26204A]/[0.08] mt-5">
                      <span className="text-[10.5px] font-bold tracking-[0.06em] text-[#26204A] uppercase">
                        {story.patient}
                      </span>
                      <span className="text-[10.5px] font-extrabold tracking-[0.08em] text-[#26204A] uppercase">
                        {story.tag}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </ScrollReveal>

        <div className="flex items-center justify-between mt-8 pt-4 border-t border-[#E8E5F0]">
          <div className="w-[120px] h-[3px] bg-[#26204A] rounded-[2px]" />
          <div className="flex gap-2.5">
            {/* <button
              onClick={() => scroll(-1)}
              className="w-[38px] h-[38px] rounded-full border border-[#E8E5F0] bg-white text-[#26204A] flex items-center justify-center cursor-pointer shadow-sm transition-all duration-200 hover:bg-[#f4f2f8] active:scale-95"
              aria-label="Scroll left"
            >
              <ChevronLeft size={18} />
            </button> */}
            {/* <button
              onClick={() => scroll(1)}
              className="w-[38px] h-[38px] rounded-full border border-[#E8E5F0] bg-white text-[#26204A] flex items-center justify-center cursor-pointer shadow-sm transition-all duration-200 hover:bg-[#f4f2f8] active:scale-95"
              aria-label="Scroll right"
            >
              <ChevronRight size={18} />
            </button> */}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

export default Gynaecology