import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import {
  ChevronLeft, ChevronRight, Play, Pause
} from 'lucide-react'
import { ScrollReveal, ScrollText, SoftBlinkBadge } from '../Components/ScrollReveal'

// ── IMAGE IMPORTS ──
import heroImg from "../Images/Confident Surgeon in Modern Operating Room.png"
import heroImgFallback from "../Images/female-nurse-doctors.png"
import storyShruthi from "../Images/story-shruthi.jpg"
import storyAdeeba from "../Images/story-adeeba.jpg"
import img4 from "../Images/dd1.png"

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
          className={`h-full bg-[#26204A] rounded-[2px] transition-all duration-[6000ms] ease-linear ${
            playing ? 'w-full' : 'w-0'
          }`}
        />
      </div>

      <span className="text-[11.5px] font-semibold text-[#26204A] min-w-[26px] text-right">
        {duration}
      </span>
    </div>
  )
}

/* ─────────────── SURGERY MAIN COMPONENT ─────────────── */
const Surgery = () => {
  const navigate = useNavigate()

  // ── Slider state ──
  const [currentSlide, setCurrentSlide] = useState(0)

  // ── Stories scroll ref ──
  const scrollRef = useRef(null)

  // ── Slider data ──
  const slides = [
    {
      title: 'Getting Started',
      step: '01',
      heading: 'Book Consultation',
      description: 'Book a consultation with an expert surgeon to discuss your condition and explore treatment options.',
      img: img4,
      btnText: 'Book Consultation'
    },
    {
      title: 'Pre-Surgery',
      step: '02',
      heading: 'Pre-Surgical Assessment',
      description: 'Comprehensive diagnostics, pre-op tests, and anaesthesia review to ensure you are ready for a safe procedure.',
      img: img4,
      btnText: 'Start Assessment'
    },
    {
      title: 'Transparent Pricing',
      step: '03',
      heading: 'Fixed-Price Package',
      description: 'Get a clear, all-inclusive surgical package with no hidden costs — so you can plan with confidence.',
      img: img4,
      btnText: 'View Packages'
    },
    {
      title: 'At the Hospital',
      step: '04',
      heading: 'Minimally Invasive Surgery',
      description: 'Advanced laparoscopic and robotic-assisted procedures performed by experienced surgeons for faster recovery.',
      img: img4,
      btnText: 'Learn About Surgery'
    },
    {
      title: 'Post-Surgery',
      step: '05',
      heading: 'Recovery & Rehab',
      description: 'Dedicated post-operative care with physiotherapy, nursing support, and follow-up monitoring for smooth healing.',
      img: img4,
      btnText: 'Recovery Support'
    },
    {
      title: 'Ongoing Support',
      step: '06',
      heading: 'Follow-up & Aftercare',
      description: 'Continued follow-ups, wound care guidance, and long-term health monitoring to support your full recovery.',
      img: img4,
      btnText: 'Get Started'
    }
  ]

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1))
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1))
  }

  const activeData = slides[currentSlide] || slides[0] || {}

  const scroll = (direction) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: direction * 320, behavior: 'smooth' })
    }
  }

  // ── WhatMakes features data ──
  const features = [
    {
      title: 'Surgical Care Should Be Transparent, Not Uncertain.',
      desc: 'When fixed pricing, expert surgeons, and clear guidance matter, surgical care should be predictable, safe, and reassuring.'
    },
    {
      title: 'Expert Surgeons, Proven Outcomes',
      desc: 'Our team of experienced surgeons specialises in minimally invasive and complex procedures with a focus on safety and recovery.'
    },
    {
      title: 'Fixed-Price Packages, No Surprises',
      desc: 'Transparent all-inclusive surgical pricing ensures you know exactly what you pay — no hidden costs, no billing anxiety.'
    },
    {
      title: 'Minimally Invasive Techniques',
      desc: 'Advanced laparoscopic and robotic-assisted approaches reduce pain, scarring, and recovery time compared to traditional surgery.'
    },
    {
      title: 'Focused on Faster Recovery',
      desc: 'From pre-surgery counselling to post-operative rehab, we support you through every stage of healing and recovery.'
    }
  ]

  // ── Stories data ──
 const stories = [
    {
      type: 'quote',
      quote: '"The fixed-price package meant no billing surprises. I knew exactly what I was paying before my hernia repair — and the final bill matched it to the rupee. Such a relief."',
      patient: 'R. SHARMA',
      tag: 'HERNIA REPAIR',
    },
    {
      type: 'photo',
      img: storyShruthi,
      quote: 'From my first consultation through surgery, admission, and discharge, everything was planned, hassle-free, and smooth. I never once felt lost in the process.',
      patient: 'B. SHRUTHI & ARJUN',
      tag: 'LAPAROSCOPIC',
    },
    {
      type: 'audio',
      duration: '1:01',
      quote: '"I had seen excellent surgical care abroad. Here I got that same standard of confidence, hygiene, and comfort — without the wait or the worry."',
      patient: 'ASHWINIPRIYA AND CHANDRA MOHAN',
      tag: 'ORTHOPAEDIC',
    },
    {
      type: 'photo',
      img: storyAdeeba,
      quote: 'The surgical team cared for me with such warmth and precision. My gallbladder surgery went exactly as explained, and recovery was smoother than I expected.',
      patient: 'ADEEBA IRSHAD',
      tag: 'GALLBLADDER',
    },
    {
      type: 'audio',
      duration: '0:48',
      quote: '"Great surgeons, kind people... my appendix surgery was calm and reassuring from the first consult to the final follow-up."',
      patient: 'PARITOSH & FAMILY',
      tag: 'APPENDIX',
    },
    {
      type: 'quote',
      quote: '"From the robotic precision to the empathetic nursing staff, my recovery was twice as fast as my previous open surgery. I was back on my feet in days."',
      patient: 'DR. VIKRAM NAIR',
      tag: 'ROBOTIC SURGERY',
    },
  ];

  /* ─────────────── MAIN RENDER ─────────────── */
  return (
    <div className="font-sans antialiased bg-white text-[#26204A] selection:bg-[#26204A] selection:text-white">
      <Header />

      {/* ═══════════ HERO SECTION ═══════════ */}
      {/* <section className="relative bg-[radial-gradient(circle_at_50%_36%,_#f0eef7_0%,_#e2dff0_45%,_#d4d0e6_100%)] overflow-hidden flex flex-col items-center justify-start pt-[100px] pb-0">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-[radial-gradient(circle,_rgba(255,255,255,0.45)_0%,_rgba(255,255,255,0)_70%)] pointer-events-none z-[1]" />

        <div className="relative z-[2] text-center px-6 max-w-[800px] flex flex-col items-center">
      

          <ScrollText y={18} delay={0.08} blur={4}>
            <h1 className="text-[clamp(2.8rem,6.2vw,5rem)] font-graphik-bold font-black text-[#26204A] leading-[1.02] mb-2.5 tracking-[-0.035em] [text-shadow:0_4px_24px_rgba(38,32,74,0.12),0_1px_3px_rgba(38,32,74,0.08)]">
              Timely Surgery<br />
            </h1>
          </ScrollText>

          <ScrollText y={16} delay={0.16} blur={3}>
            <p className="text-[clamp(1rem,1.7vw,1.28rem)] text-[#26204A] leading-[1.3] m-0 tracking-[-0.01em] [text-shadow:0_2px_14px_rgba(38,32,74,0.2)] max-w-[540px]">
              Advanced surgical care with expert surgeons, minimally invasive techniques, and transparent fixed-price packages — for safer procedures and faster recovery.
            </p>
          </ScrollText>
        </div>

        <ScrollReveal
          y={30}
          delay={0.2}
          amount={0.1}
          className="relative z-[2] w-full max-w-[720px] flex flex-col items-center justify-end mt-2.5"
        >
          <div className="absolute bottom-[25px] w-[70%] h-[35px] bg-[radial-gradient(ellipse_at_center,_rgba(38,32,74,0.22)_0%,_rgba(38,32,74,0)_70%)] rounded-[50%] pointer-events-none z-[1]" />

          <img
            src={heroImg}
            onError={(e) => { e.currentTarget.src = heroImgFallback }}
            alt="Timely Surgery"
            className="h-[clamp(320px,46vh,440px)] w-auto max-w-[92vw] object-contain object-bottom block drop-shadow-[0_14px_28px_rgba(38,32,74,0.18)] [image-rendering:-webkit-optimize-contrast] relative z-[2]"
          />
        </ScrollReveal>
      </section> */}
      {/* ═══════════ HERO SECTION ═══════════ */}
<section className="relative h-[100vh] min-h-[600px] overflow-hidden bg-[#26204A] flex flex-col items-center justify-between pt-[92px] sm:pt-[104px] pb-14">
  {/* Background Image */}
  <img
    src={heroImg}
    onError={(e) => { e.currentTarget.src = heroImgFallback }}
    alt="Timely Surgery"
    className="absolute inset-0 w-full h-full object-cover object-[center_5%] z-0 select-none"
  />

  {/* Lighter overlay for text readability */}
  <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/50 z-[1] pointer-events-none" />

  <div className="relative z-[2] text-center px-6 max-w-[820px] flex flex-col items-center">
    <ScrollText y={18} delay={0.08} blur={4}>
      <h1 className="text-[clamp(2.8rem,6.2vw,5rem)] font-graphik-bold font-black text-white leading-[1.02] mb-3 tracking-[-0.035em] [text-shadow:0_6px_28px_rgba(0,0,0,0.45)]">
        TimelySurgery
      </h1>
    </ScrollText>

    <ScrollText y={16} delay={0.16} blur={3}>
      <p className="text-[clamp(1rem,1.7vw,1.28rem)] text-white/95 leading-[1.4] m-0 tracking-[-0.01em] [text-shadow:0_2px_16px_rgba(0,0,0,0.45)] max-w-[560px]">
        Advanced surgical care with expert surgeons, minimally invasive techniques, and transparent fixed-price packages — for safer procedures and faster recovery.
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

      {/* ═══════════ WHAT MAKES TIMELY SURGERY ═══════════ */}
      <section className="py-20 px-6 pb-24 bg-white max-w-[800px] mx-auto">
        <div className="text-center mb-16">
          <ScrollText y={24} blur={4}>
            <h2 className="text-[clamp(2.1rem,4.2vw,3.2rem)] font-graphik-bold font-black text-[#26204A] leading-[1.12] tracking-[-0.035em] m-0">
              What makes<br />
              Timely Surgery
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

      {/* ═══════════ SURGERY JOURNEY SLIDER ═══════════ */}
      <section className="relative bg-gradient-to-br from-[#f4f2f8] to-[#e4e1ed] py-[100px] pb-[150px] overflow-hidden min-h-[650px] flex flex-col justify-center">
        {/* Left Arrow Button */}
        <button
          onClick={prevSlide}
          className="absolute left-[4%] top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#26204A] text-white border-0 flex items-center justify-center cursor-pointer z-10 shadow-md transition-all duration-200 hover:bg-[#3A3366] active:scale-95"
          aria-label="Previous slide"
        >
          <ChevronLeft size={20} />
        </button>

        {/* Right Arrow Button */}
        <button
          onClick={nextSlide}
          className="absolute right-[4%] top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#26204A] text-white border-0 flex items-center justify-center cursor-pointer z-10 shadow-md transition-all duration-200 hover:bg-[#3A3366] active:scale-95"
          aria-label="Next slide"
        >
          <ChevronRight size={20} />
        </button>

        {/* Main Content Container with Scroll Reveal */}
        <ScrollReveal y={24} amount={0.15}>
          <div className="max-w-[1200px] w-full mx-auto flex flex-col md:flex-row items-center justify-center px-6 md:px-[10%] lg:px-[15%] gap-10">
            {/* Left Side: Text Content */}
            <div className="flex-1 max-w-[480px] w-full">
              {activeData.step && (
                <ScrollText y={8} blur={2}>
                  <span className="inline-block text-[13px] font-bold tracking-[0.12em] text-[#26204A] uppercase mb-2">
                    Step {activeData.step} • {activeData.title}
                  </span>
                </ScrollText>
              )}

              <ScrollText y={16} blur={3}>
                <h2 className="text-[clamp(24px,3vw,32px)] font-graphik-bold font-extrabold text-[#26204A] leading-[1.25] mb-4 m-0 tracking-[-0.02em]">
                  {activeData.heading || activeData.title}
                </h2>
              </ScrollText>

              {activeData.description && (
                <ScrollText y={12} delay={0.08} blur={2}>
                  <p className="text-[clamp(1rem,1.7vw,1.28rem)] text-[#26204A] leading-[1.3] mb-5 m-0 tracking-[-0.01em] [text-shadow:0_2px_14px_rgba(38,32,74,0.2)] max-w-[540px]">
                    {activeData.description}
                  </p>
                </ScrollText>
              )}

              {Array.isArray(activeData.bullets) && activeData.bullets.length > 0 && (
                <ul className="list-disc pl-6 m-0 flex flex-col gap-3.5">
                  {activeData.bullets.map((bullet, idx) => (
                    <ScrollText key={idx} y={10} delay={idx * 0.08} blur={2} as="li" className="text-base text-[#26204A] leading-[1.5] font-normal pl-1">
                      {bullet}
                    </ScrollText>
                  ))}
                </ul>
              )}
            </div>

            {/* Right Side: Cutout Image */}
            <div className="flex-1 flex justify-center relative w-full">
              <img
                src={activeData.img}
                alt="Surgical care"
                className="w-full max-w-[380px] h-auto object-contain z-[2] drop-shadow-[0_10px_24px_rgba(38,32,74,0.14)]"
              />
            </div>
          </div>
        </ScrollReveal>

        {/* Bottom Centered Button with Radial Marks */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center z-[5]">
          <div className="-mb-1 opacity-80">
            <svg width="120" height="40" viewBox="0 0 120 40" fill="none">
              <path d="M60 40 L60 15 M55 40 L55 25 M65 40 L65 25 M50 40 L50 30 M70 40 L70 30" stroke="#26204A" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>

          <button
            onClick={() => navigate('/timely-doctors')}
            className="px-20 md:px-24 py-3.5 bg-[#26204A] text-white border-0 rounded text-sm font-bold tracking-[0.02em] cursor-pointer shadow-[0_4px_14px_rgba(38,32,74,0.25)] whitespace-nowrap transition-all duration-200 hover:bg-[#3A3366] hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(38,32,74,0.35)] active:translate-y-0 active:scale-[0.99]"
          >
            {activeData.btnText}
          </button>
        </div>
      </section>

      {/* ═══════════ SURGERY STORIES ═══════════ */}
      <section className="py-[60px] px-6 pb-20 bg-white max-w-[1240px] mx-auto">
        <div className="text-center mb-10">
          <ScrollText y={22} blur={4}>
            <h2 className="text-[clamp(2.1rem,4.4vw,3.2rem)] font-graphik-bold font-black text-[#26204A] m-0 tracking-[-0.03em] leading-[1.15]">
              Surgical stories that<br />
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
            <button
              onClick={() => scroll(-1)}
              className="w-[38px] h-[38px] rounded-full border border-[#E8E5F0] bg-white text-[#26204A] flex items-center justify-center cursor-pointer shadow-sm transition-all duration-200 hover:bg-[#f4f2f8] active:scale-95"
              aria-label="Scroll left"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={() => scroll(1)}
              className="w-[38px] h-[38px] rounded-full border border-[#E8E5F0] bg-white text-[#26204A] flex items-center justify-center cursor-pointer shadow-sm transition-all duration-200 hover:bg-[#f4f2f8] active:scale-95"
              aria-label="Scroll right"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* ═══════════ FOOTER ═══════════ */}
    <Footer/>
    </div>
  )
}

export default Surgery