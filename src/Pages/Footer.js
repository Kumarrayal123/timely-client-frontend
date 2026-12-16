import React from 'react'
import { Link } from 'react-router-dom'   // ✅ for internal routes
import { ScrollReveal } from '../Components/ScrollReveal'

/* ─────────────── SOCIAL ICONS ─────────────── */
const socialIcons = {
  instagram: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-[18px] h-[18px]">
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  ),
  facebook: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-[18px] h-[18px]">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  ),
  twitter: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-[18px] h-[18px]">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-[18px] h-[18px]">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  ),
}

/* ─────────────── FOOTER DATA ─────────────── */
// Each link can have { label, to } for internal routes (React Router)
// or { label, href } for external URLs. Optional `external: true` opens new tab.
const footerColumns = [
  {
    id: 'services-1',
    title: 'Services',
    links: [
      { label: 'Second Opinion', to: '/services/second-opinion' },
      { label: 'Doctors', to: '/doctors' },
      { label: 'Dental', to: '/services/dental' },
      { label: 'Physio', to: '/services/physio' },
      { label: 'Gynaecology', to: '/services/gynaecology' },
    ],
  },
  {
    id: 'services-2',
    title: 'Services',
    links: [
      { label: 'Surgery', to: '/services/surgery' },
      { label: 'Hair', to: '/services/hair' },
      { label: 'Skin', to: '/services/skin' },
      { label: 'Ayurveda', to: '/services/ayurveda' },
      { label: 'Homeopathy', to: '/services/homeopathy' },
    ],
  },
]

const socialLinks = [
  { name: 'Instagram', icon: socialIcons.instagram, href: 'https://instagram.com' },
  { name: 'Facebook',  icon: socialIcons.facebook,  href: 'https://facebook.com' },
  { name: 'Twitter / X', icon: socialIcons.twitter, href: 'https://twitter.com' },
  { name: 'LinkedIn',  icon: socialIcons.linkedin,  href: 'https://linkedin.com' },
]

const bottomLinks = [
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Privacy Policy (Timely ONE)',  to: '/timelyone-privacypolicy' },

]

/* ─────────────── FOOTER ─────────────── */
const Footer = () => {
  return (
    <footer className="bg-[#26204A] text-[#a39fc0] pt-[60px] px-6 pb-[30px]">
      <div className="max-w-[1240px] mx-auto">
        <ScrollReveal y={24} amount={0.1}>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-9 mb-11">
            {/* Brand column */}
            <div>
              <h3 className="text-white font-black text-lg tracking-[0.04em] mb-3 m-0">
                Timelyhealth
              </h3>
              <p className="text-[13px] leading-[1.6] text-[#a39fc0] max-w-[260px] m-0">
                Care You Can Trust. Right Where You Are. We believe healthcare should be simple, local, and always within reach — for everyone.
              </p>
            </div>

            {/* Link columns */}
            {footerColumns.map((col) => (
              <div key={col.id}>
                <h4 className="text-white font-bold text-sm mb-3.5 m-0">
                  {col.title}
                </h4>
                {col.links.map((link) => (
                  link.href ? (
                    // External link
                    <a
                      key={link.label}
                      href={link.href}
                      target={link.external ? '_blank' : undefined}
                      rel={link.external ? 'noopener noreferrer' : undefined}
                      className="block text-[13px] mb-2 cursor-pointer transition-colors duration-200 text-[#a39fc0] hover:text-white no-underline"
                    >
                      {link.label}
                    </a>
                  ) : (
                    // Internal route
                    <Link
                      key={link.label}
                      to={link.to}
                      className="block text-[13px] mb-2 cursor-pointer transition-colors duration-200 text-[#a39fc0] hover:text-white no-underline"
                    >
                      {link.label}
                    </Link>
                  )
                ))}
              </div>
            ))}

            {/* Contact & Emergency column */}
            <div>
              <h4 className="text-white font-bold text-sm mb-3.5 m-0">
                Contact Info
              </h4>

              {/* Contact info */}
              <div className="space-y-2 text-[13px] mb-4">
                <a
                  href="tel:+919010481048"
                  className="block text-[#a39fc0] hover:text-white transition-colors duration-200 no-underline"
                >
                  +91 9010481048
                </a>
                <a
                  href="mailto:hello@timelyhealth.in"
                  className="block text-[#a39fc0] hover:text-white transition-colors duration-200 no-underline"
                >
                  hello@timelyhealth.in
                </a>
                <a
                  href="https://www.timelyhealth.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-[#a39fc0] hover:text-white transition-colors duration-200 no-underline"
                >
                  www.timelyhealth.in
                </a>
                <span className="block text-[#a39fc0]">Hyderabad, India</span>
              </div>

              {/* Social icons */}
              <div className="flex gap-3">
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    className="flex items-center justify-center w-8 h-8 rounded-full bg-white/[0.06] text-[#a39fc0] hover:bg-white/[0.14] hover:text-white transition-all duration-200"
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Bottom bar */}
        <div className="border-t border-white/[0.08] pt-6 flex flex-wrap justify-between items-center text-[12.5px] text-[#7a7499]">
          <span>© 2026 Timelyhealth / Timely Health. All rights reserved.</span>
          <div className="flex gap-5">
            {bottomLinks.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                className="cursor-pointer transition-colors duration-200 hover:text-white no-underline"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer