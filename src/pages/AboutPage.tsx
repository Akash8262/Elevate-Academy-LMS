import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Layers, Shield } from 'lucide-react';
import { useLms } from '../context/LmsContext';

export const AboutPage: React.FC = () => {
  const { db } = useLms();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-8 space-y-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-[#B87945]">
          About {db.settings.academyName}
        </div>
        <h1 className="text-3xl font-bold text-[#252821]">
          Designed for Coaching Institutes, Academies & Training Teams
        </h1>
        <p className="text-sm text-[#77796F] max-w-3xl leading-relaxed">
          {db.settings.academyName} is structured as a white-label learning management proof of concept.
          It demonstrates role-separated workspaces, proficiency-level access control, sequential video
          progression, quizzes, certificate generation, live sessions, and persistent data management.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-2">
          <Layers className="w-5 h-5 text-[#315C4B]" />
          <h2 className="text-base font-bold text-[#252821]">Level-Wise Curriculum</h2>
          <p className="text-xs text-[#77796F] leading-relaxed">
            Students are placed into explicit levels (Beginner, Intermediate, Advanced) so courses and live
            sessions match their stage of mastery.
          </p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-2">
          <CheckCircle2 className="w-5 h-5 text-[#315C4B]" />
          <h2 className="text-base font-bold text-[#252821]">Verified Progression</h2>
          <p className="text-xs text-[#77796F] leading-relaxed">
            Sequential lessons, quiz pass tracking, and completion certificates with unique IDs keep
            academic standards transparent.
          </p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-2">
          <Shield className="w-5 h-5 text-[#B87945]" />
          <h2 className="text-base font-bold text-[#252821]">White-Label Readiness</h2>
          <p className="text-xs text-[#77796F] leading-relaxed">
            Brand identity, color tokens, contact channels, custom domain fields, and relational
            database schemas are organized for straightforward client customization.
          </p>
        </div>
      </div>

      <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6">
        <h2 className="text-lg font-bold text-[#252821] mb-4">Faculty Roster</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {db.instructors.map((inst) => (
            <div key={inst.id} className="p-4 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] space-y-1">
              <div className="text-sm font-bold text-[#252821]">{inst.name}</div>
              <div className="text-xs font-medium text-[#315C4B]">
                {inst.headline} · {inst.yearsExperience} years experience
              </div>
              <p className="text-xs text-[#77796F] pt-1">{inst.bio}</p>
            </div>
          ))}
        </div>
        <div className="mt-6">
          <Link
            to="/contact"
            className="inline-flex items-center px-4 py-2 rounded-[6px] text-xs font-semibold text-white"
            style={{ backgroundColor: db.settings.primaryColor }}
          >
            Contact Admissions & Setup
          </Link>
        </div>
      </div>
    </div>
  );
};
