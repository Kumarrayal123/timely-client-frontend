
import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import TimelyUserModal from '../Components/TimelyUserModal'
import {
  ChevronLeft, ChevronRight,
  Play, Pause
} from 'lucide-react'
import { ScrollReveal, ScrollText, SoftBlinkBadge } from '../Components/ScrollReveal'

// Images
import heroImg from "../Images/Warm Portrait of Friendship.png"
import heroImgFallback from "../Images/female-nurse-doctors.png"
import s2 from "../Images/s2.jpg"
import s3 from "../Images/s3.jpg"
import h2 from "../Images/h2.jpg"
import we2 from "../Images/we2.jpg"
import doctorConsult from "../Images/timely-img1.jpg"
import t1 from "../Images/timely-img2.jpg"
import t2 from "../Images/timely-img4.jpg"
import t3 from "../Images/Timely-img5.jpg"
import storyShruthi from "../Images/story-shruthi.jpg"
import storyAdeeba from "../Images/story-adeeba.jpg"
import f from "../Images/fp.jpg"
import d from "../Images/dental.jpg"
import P from "../Images/Physio.jpg"
import G from "../Images/Gynaecology.jpg"
import S from "../Images/Surgery.jpg"
import H from "../Images/Hair.jpg"
import skin from "../Images/Skin.jpg"
import A from "../Images/Ayurveda.jpg"
import HH from "../Images/40467.jpg"
import d1 from "../Images/254.jpg"
import d2 from "../Images/2101.jpg"
import L from "../Images/Lab.jpg"
import MRI from "../Images/MRI.jpg"
import digital from "../Images/Digital X-Ray.jpg"
import sound from "../Images/Ultrasound.jpg"
import Mammogram from "../Images/Mammogram.jpg"
import ct from "../Images/ct.jpg"
import m1 from "../Images/mobile-1.png"
/* ─────────────── HERO SECTION ─────────────── */
const Hero = () => {
  const navigate = useNavigate()

  return (
    <section id="hero" className="relative w-full h-[44svh] sm:h-[100vh] min-h-[320px] sm:min-h-[600px] overflow-hidden bg-[#26204A]">
      {/* Background Image — fills hero consistently across all screen sizes */}
      <img
        src={heroImg}
        onError={(e) => { e.currentTarget.src = heroImgFallback }}
        alt="Timely Health Care"
        className="absolute inset-0 w-full h-full object-cover object-center sm:object-[center_5%] select-none"
      />

      {/* Base overlay — even dimming across the whole image */}
      <div className="absolute inset-0 bg-black/30 z-[1] pointer-events-none" />

      {/* Focused scrim — extra darkness behind the text block only */}
      <div className="absolute inset-0 z-[1] pointer-events-none bg-[radial-gradient(ellipse_at_center,_rgba(0,0,0,0.55)_0%,_rgba(0,0,0,0.25)_45%,_rgba(0,0,0,0)_75%)]" />

      {/* Text content — absolutely positioned, vertically centered with safe mobile padding */}
      <div className="absolute inset-0 z-[2] flex flex-col items-center justify-center px-4 sm:px-6 pt-12 pb-16 sm:pt-0 sm:pb-0 text-center">
        <div className="max-w-[94%] sm:max-w-[min(1100px,65vw)] w-full flex flex-col items-center">
          <SoftBlinkBadge className="inline-block">
            <span className="text-white/85 text-[clamp(0.7rem,0.9vw,1.1rem)] font-bold tracking-[0.14em] uppercase mb-2.5 sm:mb-3 inline-block">
              INTRODUCING
            </span>
          </SoftBlinkBadge>

          <ScrollText y={18} delay={0.1} blur={4}>
            <h1 className="text-[clamp(2.15rem,5.5vw,7.5rem)] font-graphik-bold font-black text-white leading-[1.05] mb-3 sm:mb-4 tracking-[-0.035em] drop-shadow-[0_4px_18px_rgba(0,0,0,0.6)]">
              TimelyHealth
            </h1>
          </ScrollText>

          <ScrollText y={16} delay={0.16} blur={3}>
            <p className="text-[clamp(0.95rem,1.35vw,1.85rem)] text-white/95 leading-[1.5] m-0 tracking-[-0.01em] max-w-[min(92%,680px)] drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]">
              Trusted Healthcare. Covered.<br />
              Just Around the Corner.
            </p>
          </ScrollText>

        </div>
      </div>

      {/* Explore More Button */}
      <div className="absolute bottom-4 sm:bottom-[9%] left-0 right-0 z-[2] flex justify-center px-4 sm:px-6 pointer-events-none">
        <ScrollReveal y={18} delay={0.24} className="pointer-events-auto">
          <button
            type="button"
            onClick={() => document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' })}
            className="group relative overflow-hidden px-8 py-3 sm:px-10 sm:py-3.5 2xl:px-14 2xl:py-4 bg-black text-white border-0 rounded-md text-xs sm:text-sm 2xl:text-base font-bold tracking-[0.04em] cursor-pointer shadow-[0_4px_14px_rgba(0,0,0,0.35)] whitespace-nowrap transition-all duration-300 ease-out hover:bg-neutral-900 hover:scale-[1.03] hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(0,0,0,0.5)] active:translate-y-0 active:scale-[0.97]"
          >
            <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none" />
            <span className="relative z-10">Explore More</span>
          </button>
        </ScrollReveal>
      </div>
    </section>
  )
}

const ServicesSection = () => {
  const navigate = useNavigate()

  const services = [
    { title: 'Family Card', img: f, path: '/timely-doctors' },
    { title: 'Doctors',  img: d1, path: '/timely-doctors' },
    { title: 'Dental',img: d, path: '/timely-dental' },
    { title: 'Physio', img: P, path: '/timely-physio' },
    { title: 'Gynaecology', img: G, path: '/timely-gynaecology' },
    { title: 'Surgery', img: S, path: '/timely-surgery' },
    { title: 'Hair', img: H, path: '/timely-hair' },
    { title: 'Skin', img: skin, path: '/timely-skin' },
    { title: 'Ayurveda', img: A, path: '/timely-ayurveda' },
    { title: 'Homeopathy',  img: HH, path: '/timely-homeopathy' },
    { title: 'Second Opinion', img: d2, path: '/timely-second-opinion' },
    { title: 'Labs', img: L, path: '/service' },
  ]

  return (
    <section id="services" className="py-[50px] px-6 max-w-[1240px] mx-auto bg-white">
      <ScrollReveal y={20} amount={0.1}>
        <div className="grid grid-cols-2 min-[480px]:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-4 gap-y-6">
          {services.map((svc, i) => (
            <div
              key={i}
              onClick={() => navigate(svc.path)}
              className="group flex flex-col items-center cursor-pointer transition-transform duration-250 ease-out hover:-translate-y-1"
            >
              <div className={`w-full aspect-square ${svc.bg} rounded-[20px] overflow-hidden mb-3.5 flex items-end justify-center relative shadow-[0_4px_12px_rgba(38,32,74,0.04)] transition-all duration-300 group-hover:shadow-[0_8px_20px_rgba(38,32,74,0.08)]`}>
                <img
                  src={svc.img}
                  alt={svc.title}
                  className="w-[90%] h-[90%] object-cover object-top rounded-t-[20px] rounded-b-[20px] transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                />
              </div>

              <h3 className="text-[clamp(0.95rem,1.5vw,1.1rem)] font-graphik-bold font-bold text-[#26204A] text-center m-0 leading-[1.2] tracking-[-0.025em] [text-shadow:0_2px_10px_rgba(38,32,74,0.10)] transition-colors duration-200 group-hover:text-[#3A3366]">
                {svc.title}
              </h3>
            </div>
          ))}
        </div>
      </ScrollReveal>

      <div className="flex items-center justify-center mt-12 pt-6">
        <button
          onClick={() => navigate('/timely-doctors')}
          className="px-11 py-3.5 bg-[#26204A] text-white border-0 rounded-full text-[15px] font-semibold cursor-pointer shadow-[0_4px_16px_rgba(38,32,74,0.2)] transition-all duration-200 hover:bg-[#3A3366] hover:shadow-[0_8px_24px_rgba(38,32,74,0.3)] hover:scale-[1.02] active:scale-[0.99]"
        >
          Consult our Doctor
        </button>
      </div>
    </section>
  )
}

/* ─────────────── SECTION 3: WHAT MAKES Timelyhealth SUPER? ─────────────── */
const SuperFeatureCard = ({ title, subtext, hoverHeadline, hoverDetail, bg, navigate }) => {
  return (
    <div
      onClick={() => navigate('/timely-doctors')}
      className="group relative rounded-[12px] overflow-hidden w-full h-[267px] cursor-pointer shadow-[0_4px_16px_rgba(38,32,74,0.07)] transition-all duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-[0_18px_36px_rgba(38,32,74,0.2)]"
    >
      <img
        src={bg}
        alt={title}
        className="absolute inset-0 w-full h-full object-cover brightness-[0.68] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:brightness-[0.35] group-hover:blur-[2px] group-hover:scale-[1.06]"
      />

      <div className="absolute inset-0 transition-colors duration-300 bg-gradient-to-t from-[rgba(38,32,74,0.7)] via-[rgba(38,32,74,0.12)] to-[rgba(38,32,74,0.28)] group-hover:bg-[rgba(38,32,74,0.58)]" />

      <div className="absolute inset-0 flex flex-col justify-center items-center px-5 py-4 text-center z-[2]">
        {/* Hover Content */}
        <div className="hidden group-hover:flex flex-col items-center transition-all duration-200">
          <h3 className="font-graphik-bold font-bold text-white text-[clamp(17px,1.7vw,22px)] mb-1.5 leading-[1.12] tracking-[-0.035em] [text-shadow:0_4px_24px_rgba(38,32,74,0.18),0_1px_4px_rgba(38,32,74,0.12)]">
            {hoverHeadline || title}
          </h3>

          <p className="font-graphik-bold font-bold text-white/90 text-[12.5px] font-medium leading-[1.4] m-0 max-w-[320px] tracking-[-0.015em]">
            {hoverDetail}
          </p>
        </div>

        {/* Default Content */}
        <div className="group-hover:hidden flex flex-col items-center justify-center">
          <h3 className="font-graphik-bold font-bold text-white text-[clamp(17px,1.7vw,22px)] m-0 leading-[1.12] tracking-[-0.035em] [text-shadow:0_4px_24px_rgba(38,32,74,0.18),0_1px_4px_rgba(38,32,74,0.12)]">
            {title}
          </h3>

          <div className="absolute bottom-3.5 flex items-center gap-1.5 text-white/80 text-[11px] font-medium tracking-[0.01em]">
            <span className="w-[5px] h-[5px] bg-white rounded-full opacity-90" />
            {subtext || 'Hover for more details'}
          </div>
        </div>
      </div>
    </div>
  )
}

const WhatMakesSuperSection = () => {
  const navigate = useNavigate()

  const row1Cards = [
    {
      title: 'Zero Wait Time',
      hoverHeadline: 'Zero Wait Time',
      hoverDetail: 'No waiting rooms. Pre-scheduled appointments with zero queueing so you are seen the moment you arrive.',
      bg: h2,
    },
    {
      title: 'Fixed Pricing',
      hoverHeadline: 'Clear. Honest. All inclusive.',
      hoverDetail: 'No hidden costs. No surprises. Just full transparency on every surgery, scan, and consult.',
      bg: s3,
    },
    {
      title: 'Magic Discharge™',
      hoverHeadline: 'Magic Discharge™',
      hoverDetail: 'Digital, paperless discharge in under 15 minutes. Smooth recovery with complete peace of mind.',
      bg: we2,
    },
  ]

  const row2Cards = [
    {
      title: 'World-Class Infrastructure',
      hoverHeadline: 'World-Class Infrastructure',
      hoverDetail: 'Modern modular clinics designed for healing, high hygiene, and positive patient experience.',
      bg: s2,
    },
    {
      title: 'Empathetic Consultations',
      hoverHeadline: 'Doctors Who Listen',
      hoverDetail: 'In-depth 30-minute doctor visits focused on your questions and clear explanations.',
      bg: doctorConsult,
    },
  ]

  return (
    <section id="features" className="py-6 px-6 pb-7 bg-white max-w-[1240px] mx-auto">
      <div className="text-center mb-5">
        <ScrollText y={24} blur={4}>
          <h2 className="text-[clamp(2.1rem,4.2vw,3.2rem)] font-graphik-bold font-bold text-[#26204A] leading-[1.12] tracking-[-0.035em] m-0 [text-shadow:0_4px_24px_rgba(38,32,74,0.18),0_1px_4px_rgba(38,32,74,0.12)]">
            What Makes<br />
            TimelyHealth Healthy?
          </h2>
        </ScrollText>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5 w-full">
        {row1Cards.map((c, i) => (
          <ScrollReveal key={i} delay={i * 0.08} y={24} amount={0.15}>
            <SuperFeatureCard {...c} navigate={navigate} />
          </ScrollReveal>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full">
        {row2Cards.map((c, i) => (
          <ScrollReveal key={i} delay={i * 0.1} y={24} amount={0.15}>
            <SuperFeatureCard {...c} navigate={navigate} />
          </ScrollReveal>
        ))}
      </div>
    </section>
  )
}

/* ─────────────── SECTION 4: HIGH PRECISION EQUIPMENTS ─────────────── */
const EquipmentSection = () => {
  const scrollRef = useRef(null)
  const navigate = useNavigate()

  const items = [
    {
      title: 'MRI',
      desc: 'Noise-reduction technology and wide-bore design. Enhances patient comfort during imaging.',
      img: MRI,
    },
    {
      title: 'CT',
      desc: 'Faster sharper scans with low dose cardiac 160 slice CT. Designed for safety. Uses minimal radiation.',
      img: ct,
    },
    {
      title: 'Mammogram',
      desc: 'Our low dose full field digital mammography ensures highly accurate scans in under 5 minutes.',
      img:  Mammogram,
    },
    {
      title: 'Digital X-Ray',
      desc: 'Automated self adjusting X-ray for faster, smoother and easier imaging.',
      img: digital,
    },
    {
      title: 'Ultrasound',
      desc: 'Advanced imaging powered by SuperOS. Sets a high benchmark for diagnostic clarity and speed.',
      img: sound,
    },
  ]

  const scroll = (direction) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: direction * 280, behavior: 'smooth' })
    }
  }

  return (
    <section className="pt-9 px-6 pb-[60px] bg-white max-w-[1240px] mx-auto">
      <div className="text-center mb-9">
        <SoftBlinkBadge className="inline-block">
          <span className="text-[#26204A] text-[13px] font-bold tracking-[0.12em] uppercase mb-2 inline-block">
            High Precision Equipments
          </span>
        </SoftBlinkBadge>
        <ScrollText y={20} blur={4}>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-graphik-bold font-bold text-[#26204A] m-0 tracking-[-0.03em] leading-[1.15]">
            Advanced &amp; sophisticated equipments<br />
            to take care of you.
          </h2>
        </ScrollText>
      </div>

      <ScrollReveal y={26} amount={0.15}>
        <div
          ref={scrollRef}
          className="flex gap-3 overflow-x-auto pb-4 pt-1 px-1 snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((eq, idx) => (
            <div
              key={idx}
              className="group shrink-0 w-[270px] snap-start bg-white border border-[#E8E5F0] rounded-[20px] overflow-hidden flex flex-col shadow-[0_2px_10px_rgba(38,32,74,0.04)] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(38,32,74,0.09)]"
            >
              <div className="px-5 pt-5 pb-3">
                <h3 className="text-lg font-graphik-bold font-bold text-[#26204A] m-0 mb-1.5 transition-colors duration-200 group-hover:text-[#3A3366]">
                  {eq.title}
                </h3>
                <p className="text-[12.5px] font-graphik-bold font-bold text-[#6B6585] leading-[1.5] m-0">
                  {eq.desc}
                </p>
              </div>
              <div className="mt-auto px-4 pb-4">
                <div className="rounded-[14px] overflow-hidden h-[160px] bg-[#f4f2f8]">
                  <img
                    src={eq.img}
                    alt={eq.title}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </ScrollReveal>

      <div className="flex items-center justify-between mt-8 pt-4 border-t border-[#E8E5F0]">
        <div className="w-[120px] h-[3px] bg-[#26204A] rounded-[2px]" />

        <button
          onClick={() => navigate('/timely-doctors')}
          className="px-9 py-3.5 bg-[#26204A] text-white border-0 rounded-xl text-sm font-semibold cursor-pointer shadow-[0_4px_14px_rgba(38,32,74,0.18)] transition-all duration-200 hover:bg-[#3A3366] hover:shadow-[0_6px_20px_rgba(38,32,74,0.26)] hover:scale-[1.01] active:scale-[0.99]"
        >
          Consult our Doctor
        </button>

        <div className="flex gap-2.5">
          <button
            onClick={() => scroll(-1)}
            aria-label="Scroll left"
            className="w-[38px] h-[38px] rounded-full border border-[#E8E5F0] bg-white text-[#26204A] flex items-center justify-center cursor-pointer shadow-sm transition-all duration-200 hover:bg-[#f4f2f8] hover:border-[#26204A]/20 active:scale-95"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={() => scroll(1)}
            aria-label="Scroll right"
            className="w-[38px] h-[38px] rounded-full border border-[#E8E5F0] bg-white text-[#26204A] flex items-center justify-center cursor-pointer shadow-sm transition-all duration-200 hover:bg-[#f4f2f8] hover:border-[#26204A]/20 active:scale-95"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
  )
}

/* ─────────────── SECTION 5: DOCTORS WHO LISTEN MORE ─────────────── */
const DoctorsSection = () => {
  const navigate = useNavigate()

  const doctors = [
    {
      title: 'Patient-First Care',
      subtext: 'Hover for more details',
      bg: doctorConsult,
      isHighlighted: false,
    },
    {
      title: 'Evidence-Based Care',
      subtext: 'Hover for more details',
      bg: t1,
      isHighlighted: false,
    },
    {
      title: 'Preventive Health',
      subtext: 'Hover for more details',
      bg: t2,
      isHighlighted: false,
    },
    {
      title: 'Unified Care Team',
      subtext: 'Hover for more details',
      bg: t3,
      isHighlighted: false,
    },
  ]

  return (
    <section className="py-[60px] px-6 pb-[70px] bg-[#faf9fc]">
      <div className="max-w-[1240px] mx-auto">
        <ScrollText y={22} blur={4}>
          <h2 className="text-[clamp(2rem,4.5vw,3.2rem)] font-graphik-bold font-bold text-[#26204A] text-center mb-9 tracking-[-0.03em] leading-[1.15]">
            Doctors who listen more<br />
            and prescribe less.
          </h2>
        </ScrollText>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {doctors.map((doc, idx) => (
            <ScrollReveal
              key={idx}
              delay={idx * 0.08}
              y={24}
              amount={0.15}
              className="relative rounded-[22px] overflow-hidden h-[320px] shadow-[0_8px_24px_rgba(38,32,74,0.08)] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:shadow-[0_18px_40px_rgba(38,32,74,0.16)] group"
            >
              <img
                src={doc.bg}
                alt=""
                className={`absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] ${doc.isHighlighted ? 'brightness-[0.65]' : 'brightness-[0.72]'}`}
              />

              <div className="absolute inset-0 p-6 flex flex-col justify-center items-center text-center z-[2]">
                {doc.isHighlighted ? (
                  <>
                    <p className="text-white text-[15px] font-graphik-bold font-bold leading-[1.45] mb-5">
                      {doc.headline}
                    </p>
                    <button
                      onClick={() => navigate('/timely-doctors')}
                      className="px-6 py-2.5 bg-[#26204A] text-white border-0 rounded-xl text-[13px] font-semibold cursor-pointer shadow-md transition-all duration-200 hover:bg-[#3A3366] active:scale-95"
                    >
                      {doc.buttonText}
                    </button>
                  </>
                ) : (
                  <>
                    <h3 className="text-white text-[22px] font-graphik-bold font-bold m-0 drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)]">
                      {doc.title}
                    </h3>
                    <div className="absolute bottom-5 flex items-center gap-1.5 text-white/75 text-[11.5px]">
                      <span className="w-[5px] h-[5px] bg-white rounded-full opacity-90" />
                      {doc.subtext}
                    </div>
                  </>
                )}
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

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
        <div className={`h-full bg-[#26204A] rounded-[2px] transition-all duration-[6000ms] ease-linear ${playing ? 'w-full' : 'w-0'}`} />
      </div>

      <span className="text-[11.5px] font-semibold text-[#26204A] min-w-[26px] text-right">
        {duration}
      </span>
    </div>
  )
}

/* ─────────────── SECTION 6: HEALTHCARE STORIES ─────────────── */
const StoriesSection = () => {
  const scrollRef = useRef(null)

  const stories = [
    {
      type: 'quote',
      quote: '"After my surgery experience at Timelyhealth, I honestly don\'t see myself going to any other hospital."',
      patient: '',
      tag: 'KIDNEY SURGERY',
    },
    {
      type: 'photo',
      img: storyShruthi,
      quote: 'From my appointments, giving birth and discharge, everything was planned, hassle free, and smooth.',
      patient: 'B. SHRUTHI & ARJUN',
      tag: 'SUPERBIRTH',
    },
    {
      type: 'audio',
      duration: '1:01',
      quote: '"We had seen great healthcare in Sweden. Timelyhealth gave us that same sense of confidence and comfort."',
      patient: 'ASHWINIPRIYA AND CHANDRA MOHAN',
      tag: 'SUPERBIRTH',
    },
    {
      type: 'photo',
      img: storyAdeeba,
      quote: 'Timelyhealth never felt like a hospital. The team cared for me and my baby with so much warmth.',
      patient: 'ADEEBA IRSHAD',
      tag: 'SUPERBIRTH',
    },
    {
      type: 'audio',
      duration: '0:48',
      quote: '"Great doctors, kind people... such a calm, cozy experience throughout."',
      patient: 'PARITOSH & FAMILY',
      tag: 'VIP PASS',
    },
    {
      type: 'quote',
      quote: '"From the robotic precision to the empathetic nursing staff, recovery was twice as fast as my previous surgery."',
      patient: 'DR. VIKRAM NAIR',
      tag: 'SUPERSURGERY',
    },
  ]

  const scroll = (direction) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: direction * 315, behavior: 'smooth' })
    }
  }

  return (
    <section className="py-[60px] px-6 pb-20 bg-white max-w-[1240px] mx-auto">
      <div className="text-center mb-10">
        <ScrollText y={22} blur={4}>
          <h2 className="text-[clamp(2.1rem,4.4vw,3.2rem)] font-graphik-bold font-bold text-[#26204A] m-0 tracking-[-0.03em] leading-[1.15]">
            Healthcare stories that<br />
            speak for themselves
          </h2>
        </ScrollText>
      </div>

      <ScrollReveal y={26} amount={0.15}>
        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto pb-4 pt-1 px-1 snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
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
          <button
            onClick={() => scroll(-1)}
            aria-label="Scroll left"
            className="w-[38px] h-[38px] rounded-full border border-[#E8E5F0] bg-white text-[#26204A] flex items-center justify-center cursor-pointer shadow-sm transition-all duration-200 hover:bg-[#f4f2f8] hover:border-[#26204A]/20 active:scale-95"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={() => scroll(1)}
            aria-label="Scroll right"
            className="w-[38px] h-[38px] rounded-full border border-[#E8E5F0] bg-white text-[#26204A] flex items-center justify-center cursor-pointer shadow-sm transition-all duration-200 hover:bg-[#f4f2f8] hover:border-[#26204A]/20 active:scale-95"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
  )
}

/* ─────────────── HOMEPAGE MAIN COMPONENT ─────────────── */
const HomePage = () => {
  const [showUserModal, setShowUserModal] = useState(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem('timelyUser')
      const parsed = saved ? JSON.parse(saved) : null
      if (!parsed || !parsed.fullName) {
        setShowUserModal(true)
      }
    } catch {
      setShowUserModal(true)
    }
  }, [])

  return (
    <div className="font-sans antialiased bg-white text-[#26204A] selection:bg-[#26204A] selection:text-white">
      <Header />
      <TimelyUserModal
        isOpen={showUserModal}
        onClose={() => setShowUserModal(false)}
      />
      <Hero />
      <ServicesSection />
      <WhatMakesSuperSection />
      <EquipmentSection />
      <DoctorsSection />
      <StoriesSection />
      <Footer />
    </div>
  )
}

export default HomePage