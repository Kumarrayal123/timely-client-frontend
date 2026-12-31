import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock } from 'lucide-react';
import Header from './Header';
import { ScrollReveal, ScrollText } from '../Components/ScrollReveal';

const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=600&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=600&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=600&auto=format&fit=crop',
];

const API_URL = 'https://clientapi.timelyhealth.ai/api/doctors/getalldoctors';

/* ─────────────── TIMELY DOCTORS PAGE CONTENT ─────────────── */
const TimelyDoctors = () => {
  const navigate = useNavigate();
  const categoryBarRef = useRef(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setLoading(true);
        const response = await fetch(API_URL);
        if (!response.ok) {
          throw new Error(`Failed to fetch data (${response.status})`);
        }
        const json = await response.json();

        // API response shape: { success, message, data: [...], pagination }
        const apiDoctors = Array.isArray(json?.data) ? json.data : [];

        const mapped = apiDoctors.map((doc, index) => ({
          id: doc._id || index + 1,
          specialty: doc.specialization || doc.department || 'General',
          designation: doc.designation || '',
          name: doc.name || 'Doctor',
          qualification: doc.qualification || '',
          experience:
            doc.experience != null ? `${doc.experience} yrs experience` : null,
          availability: doc.availableTime || '',
          image: doc.image || FALLBACK_IMAGES[index % FALLBACK_IMAGES.length],
        }));

        setDoctors(mapped);
        setError(null);
      } catch (err) {
        console.error('Error fetching doctors:', err);
        setError(err.message || 'Unable to load doctors');
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  const categories = ['All', ...new Set(doctors.map((d) => d.specialty))];

  const filteredDoctors =
    activeCategory === 'All'
      ? doctors
      : doctors.filter((doc) => doc.specialty === activeCategory);

  const scrollCategories = (direction) => {
    if (categoryBarRef.current) {
      categoryBarRef.current.scrollBy({
        left: direction * 220,
        behavior: 'smooth',
      });
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans text-[#26204A] selection:bg-[#26204A] selection:text-white">
      <Header />

      <div className="mx-auto max-w-[1600px] px-6 pb-10 pt-[100px] md:px-8">
        {/* Loading / Error states */}
        {loading && (
          <p className="py-12 text-center text-base text-[#6B6585]">
            Loading doctors…
          </p>
        )}
        {error && !loading && (
          <p className="py-12 text-center text-base text-red-700">
            Unable to load doctors: {error}
          </p>
        )}

        {/* Category Filter Bar */}
        {!loading && !error && (
          <ScrollReveal y={20} amount={0.1}>
            <div className="mb-8 flex items-center gap-3">
              <button
                type="button"
                aria-label="Scroll categories left"
                onClick={() => scrollCategories(-1)}
                className="flex h-10 min-w-10 cursor-pointer items-center justify-center rounded-full border border-[#d4d0e6] bg-[#f4f2f8] text-[#26204A] transition hover:bg-[#e4e1ed]"
              >
                <ArrowLeft size={18} />
              </button>

              <div
                ref={categoryBarRef}
                className="flex items-center gap-3 overflow-x-auto pb-1 [scrollbar-width:none]"
              >
                {categories.map((cat) => {
                  const isActive = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`whitespace-nowrap rounded-3xl px-[22px] py-2.5 text-sm font-medium transition-all duration-200 ${
                        isActive
                          ? 'border border-[#26204A] bg-[#26204A] text-white shadow-sm'
                          : 'border border-[#e4e1ed] bg-[#f4f2f8] text-[#26204A] hover:bg-[#e4e1ed]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                aria-label="Scroll categories right"
                onClick={() => scrollCategories(1)}
                className="flex h-10 min-w-10 cursor-pointer items-center justify-center rounded-full border-none bg-[#26204A] text-white transition hover:bg-[#3A3366]"
              >
                <ArrowRight size={18} />
              </button>
            </div>
          </ScrollReveal>
        )}

        {/* Doctor Cards Grid */}
        {!loading && !error && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {filteredDoctors.map((doc, index) => (
              <ScrollReveal
                key={doc.id}
                delay={(index % 4) * 0.08}
                y={24}
                amount={0.15}
                className="group relative flex h-[320px] overflow-hidden rounded-2xl border border-[#e4e1ed] bg-gradient-to-br from-[#f4f2f8] to-[#e4e1ed] shadow-[0_8px_24px_rgba(38,32,74,0.06)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:shadow-[0_16px_36px_rgba(38,32,74,0.14)]"
              >
                {/* Image Container - 42% */}
                <div className="relative w-[42%] overflow-hidden rounded-l-2xl">
                  <img
                    src={doc.image}
                    alt={doc.name}
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                {/* Content Container - 58% */}
                <div className="relative flex w-[58%] flex-col px-6 pb-6 pt-7">
                  {/* Top Right Arrow Button */}
                  <button
                    type="button"
                    aria-label={`View details for ${doc.name}`}
                    onClick={() =>
                      navigate('/clinet-deatils', { state: { doctor: doc } })
                    }
                    className="absolute right-6 top-6 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-none bg-[#26204A] text-white transition-all duration-200 hover:scale-110 hover:bg-[#3A3366]"
                  >
                    <ArrowRight size={18} />
                  </button>

                  {/* Text Details */}
                  <div className="pr-10">
                    {doc.designation && (
                      <ScrollText y={10} delay={0.05} blur={3}>
                        <p className="mb-1.5 text-[13px] font-medium leading-snug text-[#6B6585]">
                          {doc.designation}
                        </p>
                      </ScrollText>
                    )}

                    <ScrollText y={12} delay={0.1} blur={3}>
                      <h3 className="mb-1.5 text-[22px] font-bold leading-tight text-[#26204A]">
                        {doc.name}
                      </h3>
                    </ScrollText>

                    {doc.qualification && (
                      <ScrollText y={12} delay={0.15} blur={2}>
                        <p className="mb-3 text-sm leading-relaxed text-[#6B6585]">
                          {doc.qualification}
                        </p>
                      </ScrollText>
                    )}

                    {doc.experience && (
                      <ScrollText y={10} delay={0.2} blur={2}>
                        <p className="mb-1.5 text-sm font-semibold text-[#26204A]">
                          {doc.experience}
                        </p>
                      </ScrollText>
                    )}

                    {doc.availability && (
                      <ScrollText y={10} delay={0.25} blur={2}>
                        <p className="m-0 flex items-center gap-1.5 text-xs text-[#6B6585]">
                          <Clock size={13} className="shrink-0 text-[#26204A]" />
                          <span>{doc.availability}</span>
                        </p>
                      </ScrollText>
                    )}
                  </div>

                  {/* Book Now Button */}
                  <button
                    type="button"
                    onClick={() =>
                      navigate('/clinet-deatils', { state: { doctor: doc } })
                    }
                    className="mt-auto w-full cursor-pointer rounded-md border-none bg-[#26204A] py-3 text-[15px] font-semibold text-white transition-all duration-200 hover:-translate-y-px hover:bg-[#3A3366]"
                  >
                    Book Now
                  </button>
                </div>
              </ScrollReveal>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && filteredDoctors.length === 0 && (
          <p className="py-12 text-center text-base text-[#6B6585]">
            No doctors found for this category.
          </p>
        )}
      </div>
    </div>
  );
};

export default TimelyDoctors;