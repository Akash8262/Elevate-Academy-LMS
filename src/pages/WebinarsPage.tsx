import React, { useState } from 'react';
import { Calendar, CheckCircle2, Clock, ExternalLink, Lock, Video } from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { canUserAccessLevel } from '../services/lmsRepository';

export const WebinarsPage: React.FC = () => {
  const { db, currentUser, registerForWebinar, showToast } = useLms();
  const [tab, setTab] = useState<'upcoming' | 'history'>('upcoming');

  const items = db.webinars.filter((w) =>
    tab === 'upcoming' ? w.status === 'upcoming' : w.status === 'completed'
  );

  const handleRegister = (webinarId: string) => {
    const res = registerForWebinar(webinarId);
    if (res.ok) {
      showToast('success', res.message);
    } else {
      showToast('error', res.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#252821]">Webinars & Live Sessions</h1>
          <p className="text-sm text-[#77796F] mt-1">
            Scheduled faculty walkthroughs and archive recordings. Zoom & Webinar.gg slots shown are demo placeholders unless API credentials are configured.
          </p>
        </div>

        <div className="inline-flex rounded-[6px] border border-[#E5E3DC] bg-[#F7F6F2] p-1">
          <button
            type="button"
            onClick={() => setTab('upcoming')}
            className={`px-3.5 py-1.5 rounded-[4px] text-xs font-semibold ${
              tab === 'upcoming' ? 'bg-[#FFFFFF] text-[#252821]' : 'text-[#77796F]'
            }`}
          >
            Upcoming ({db.webinars.filter((w) => w.status === 'upcoming').length})
          </button>
          <button
            type="button"
            onClick={() => setTab('history')}
            className={`px-3.5 py-1.5 rounded-[4px] text-xs font-semibold ${
              tab === 'history' ? 'bg-[#FFFFFF] text-[#252821]' : 'text-[#77796F]'
            }`}
          >
            History ({db.webinars.filter((w) => w.status === 'completed').length})
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {items.map((web) => {
          const level = db.levels.find((l) => l.id === web.levelId);
          const access = canUserAccessLevel(currentUser, web.levelId, db.levels);
          const restricted = Boolean(currentUser && currentUser.role === 'student' && !access.allowed);
          const isRegistered = Boolean(
            currentUser &&
              db.webinarRegistrations.some(
                (r) => r.webinarId === web.id && r.studentId === currentUser.id
              )
          );

          return (
            <div
              key={web.id}
              className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#252821]">
                    <Calendar className="w-3.5 h-3.5 text-[#315C4B]" />
                    {web.scheduledLabel}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#77796F]">
                    <Clock className="w-3.5 h-3.5" />
                    {web.durationMinutes} mins
                  </span>
                </div>

                <div className="flex items-center gap-2 text-[11px]">
                  <span className="px-2 py-0.5 rounded-[4px] bg-[#EBF1EE] text-[#315C4B] font-semibold">
                    {level ? `${level.name} (${level.code})` : 'Open Level'}
                  </span>
                  <span className="px-2 py-0.5 rounded-[4px] bg-[#F7F6F2] border border-[#E5E3DC] text-[#77796F]">
                    Demo Integration Link (Zoom / Webinar.gg Placeholder)
                  </span>
                </div>

                <h2 className="text-lg font-bold text-[#252821]">{web.title}</h2>
                <p className="text-xs text-[#77796F] leading-relaxed">{web.description}</p>
                <div className="text-xs text-[#252821]">
                  Instructor: <span className="font-medium">{web.instructorName}</span>
                </div>

                {restricted && (
                  <div className="p-2.5 rounded-[4px] bg-[#F6EFE8] border border-[#E5E3DC] text-xs text-[#B87945] flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>{access.reason}</span>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-[#E5E3DC] flex flex-wrap items-center justify-between gap-3">
                {web.status === 'upcoming' ? (
                  <button
                    type="button"
                    disabled={restricted || isRegistered}
                    onClick={() => handleRegister(web.id)}
                    className="px-4 py-2 rounded-[6px] text-xs font-semibold text-white disabled:opacity-50"
                    style={{ backgroundColor: db.settings.primaryColor }}
                  >
                    {isRegistered ? 'Registered' : 'Register for Webinar'}
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#77796F]">
                    <Video className="w-3.5 h-3.5" /> Completed Session
                  </span>
                )}

                <a
                  href={web.meetingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] border border-[#E5E3DC] text-xs font-semibold text-[#252821] hover:bg-[#F7F6F2]"
                >
                  <span>Join Demo Room</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#77796F]" />
                </a>
              </div>

              {isRegistered && (
                <div className="text-xs text-[#397653] inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>You are registered for this session.</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
