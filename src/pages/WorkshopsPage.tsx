import React from 'react';
import { Calendar, CheckCircle2, Lock, Users } from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { canUserAccessLevel } from '../services/lmsRepository';

export const WorkshopsPage: React.FC = () => {
  const { db, currentUser, registerForWorkshop, showToast } = useLms();

  const handleReserve = (id: string) => {
    const res = registerForWorkshop(id);
    if (res.ok) showToast('success', res.message);
    else showToast('error', res.message);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6">
        <h1 className="text-2xl font-bold text-[#252821]">Hands-On Workshops</h1>
        <p className="text-sm text-[#77796F] mt-1">
          Practical guided sessions with limited seat capacity and level alignment.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {db.workshops.map((ws) => {
          const level = db.levels.find((l) => l.id === ws.levelId);
          const access = canUserAccessLevel(currentUser, ws.levelId, db.levels);
          const restricted = Boolean(currentUser && currentUser.role === 'student' && !access.allowed);
          const reserved = Boolean(
            currentUser && ws.registeredStudentIds.includes(currentUser.id)
          );

          return (
            <div
              key={ws.id}
              className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#252821]">
                    <Calendar className="w-3.5 h-3.5 text-[#315C4B]" />
                    {ws.sessionLabel}
                  </span>
                  <span className="px-2 py-0.5 rounded-[4px] bg-[#EBF1EE] text-[#315C4B] font-semibold">
                    {level ? `${level.name} (${level.code})` : 'Open'}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-[#252821]">{ws.title}</h2>
                <p className="text-xs text-[#77796F] leading-relaxed">{ws.summary}</p>
                <div className="flex items-center justify-between text-xs text-[#77796F] pt-1">
                  <span>Instructor: {ws.instructorName}</span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#252821]">
                    <Users className="w-3.5 h-3.5 text-[#B87945]" />
                    {ws.seatsTaken} / {ws.seatsTotal} seats reserved
                  </span>
                </div>
                {restricted && (
                  <div className="p-2.5 rounded-[4px] bg-[#F6EFE8] border border-[#E5E3DC] text-xs text-[#B87945] flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>{access.reason}</span>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#E5E3DC] flex items-center justify-between">
                {reserved ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#397653]">
                    <CheckCircle2 className="w-4 h-4" /> Seat Reserved
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={restricted || ws.seatsTaken >= ws.seatsTotal}
                    onClick={() => handleReserve(ws.id)}
                    className="px-4 py-2 rounded-[6px] text-xs font-semibold text-white disabled:opacity-50"
                    style={{ backgroundColor: db.settings.primaryColor }}
                  >
                    Reserve Seat
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
