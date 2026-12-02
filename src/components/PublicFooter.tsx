import React from 'react';
import { Link } from 'react-router-dom';
import { useLms } from '../context/LmsContext';

export const PublicFooter: React.FC = () => {
  const { db } = useLms();
  const { settings } = db;

  return (
    <footer className="bg-[#214E42] text-[#FAF8F3] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-[6px] bg-[#F2C66D] text-[#252720] flex items-center justify-center text-xs font-bold">
                {settings.logoText}
              </span>
              <span className="font-bold text-lg text-white">{settings.academyName}</span>
            </div>
            <p className="text-sm text-[#FAF8F3]/85 max-w-md leading-relaxed">
              {settings.tagline}
            </p>
            <div className="text-xs text-[#8BBED0] pt-1 space-y-0.5">
              <div>{settings.contactEmail} · {settings.contactPhone}</div>
              <div>{settings.addressLine}</div>
            </div>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F2C66D]">
              Learning &amp; Events
            </h3>
            <ul className="space-y-2 text-sm text-[#FAF8F3]/90">
              <li><Link to="/courses" className="hover:text-[#F2C66D]">Courses Catalog</Link></li>
              <li><Link to="/webinars" className="hover:text-[#F2C66D]">Live Classes &amp; Webinars</Link></li>
              <li><Link to="/workshops" className="hover:text-[#F2C66D]">Workshops</Link></li>
              <li><Link to="/store" className="hover:text-[#F2C66D]">Digital Store</Link></li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F2C66D]">
              Academy &amp; Portals
            </h3>
            <ul className="space-y-2 text-sm text-[#FAF8F3]/90">
              <li><Link to="/about" className="hover:text-[#F2C66D]">About &amp; Learning Levels</Link></li>
              <li><Link to="/blog" className="hover:text-[#F2C66D]">Editorial Blog</Link></li>
              <li><Link to="/contact" className="hover:text-[#F2C66D]">Contact Admissions</Link></li>
              <li><Link to="/login" className="hover:text-[#F2C66D]">Student / Instructor / Admin Sign In</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#FAF8F3]/75">
          <span>{settings.footerNote}</span>
          <span>© {new Date().getFullYear()} {settings.academyName}. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
};
