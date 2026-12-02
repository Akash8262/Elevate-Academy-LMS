import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  Lock,
  PlayCircle,
  Tag,
} from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { canUserAccessLevel } from '../services/lmsRepository';

export const CourseDetailPage: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const { db, currentUser, enrollInCourse, validateCoupon, showToast } = useLms();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountPercent: number;
    message: string;
  } | null>(null);

  const course = db.courses.find((c) => c.id === courseId) || db.courses[0];
  if (!course) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-8 text-center">
          <p className="text-sm font-semibold text-[#252821]">Course not found.</p>
          <Link to="/courses" className="text-xs text-[#315C4B] underline mt-2 inline-block">
            Back to courses
          </Link>
        </div>
      </div>
    );
  }

  const level = db.levels.find((l) => l.id === course.levelId);
  const instructor = db.instructors.find((i) => i.id === course.instructorId);
  const courseModules = db.modules
    .filter((m) => m.courseId === course.id)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const courseLessons = db.lessons
    .filter((l) => l.courseId === course.id)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const isEnrolled = Boolean(
    currentUser &&
      db.enrollments.some((e) => e.studentId === currentUser.id && e.courseId === course.id)
  );

  const levelCheck = canUserAccessLevel(currentUser, course.levelId, db.levels);
  const studentLevelBlocked = Boolean(
    currentUser && currentUser.role === 'student' && !levelCheck.allowed
  );

  const discountAmount = appliedCoupon
    ? Number(((course.price * appliedCoupon.discountPercent) / 100).toFixed(2))
    : 0;
  const finalPrice = Math.max(0, Number((course.price - discountAmount).toFixed(2)));

  const handleApplyCoupon = () => {
    const res = validateCoupon(couponInput);
    if (res.valid) {
      setAppliedCoupon({
        code: couponInput.trim().toUpperCase(),
        discountPercent: res.discountPercent,
        message: res.message,
      });
      showToast('success', res.message);
    } else {
      setAppliedCoupon(null);
      showToast('error', res.message);
    }
  };

  const handleEnrollOrCheckout = () => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    const res = enrollInCourse(course.id, appliedCoupon?.code);
    if (res.ok) {
      navigate(`/learn/${course.id}`);
    } else {
      showToast('error', res.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link
        to="/courses"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#77796F] hover:text-[#252821]"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Courses</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-[4px] bg-[#EBF1EE] text-[#315C4B] font-semibold">
                {course.category}
              </span>
              <span className="px-2.5 py-1 rounded-[4px] bg-[#F7F6F2] border border-[#E5E3DC] text-[#252821] font-medium">
                Level: {level?.name || 'All Levels'}
              </span>
              <span className="text-[#77796F]">
                {courseModules.length} Modules · {courseLessons.length} Lessons · {course.durationHours} Hours
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-[#252821]">{course.title}</h1>
            <p className="text-sm font-medium text-[#252821]">{course.subtitle}</p>
            <p className="text-sm text-[#77796F] leading-relaxed">{course.description}</p>

            {instructor && (
              <div className="pt-4 border-t border-[#E5E3DC] text-xs text-[#77796F]">
                Lead Instructor:{' '}
                <strong className="text-[#252821]">{instructor.name}</strong> — {instructor.headline} ({instructor.yearsExperience} yrs exp.)
              </div>
            )}
          </div>

          {/* Syllabus / Modules & Sequential Lessons */}
          <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#252821]">Course Curriculum & Modules</h2>
              <span className="text-xs text-[#77796F]">Sequential completion required</span>
            </div>

            <div className="space-y-4">
              {courseModules.map((mod) => {
                const modLessons = courseLessons.filter((l) => l.moduleId === mod.id);
                return (
                  <div key={mod.id} className="border border-[#E5E3DC] rounded-[6px] overflow-hidden">
                    <div className="px-4 py-3 bg-[#F7F6F2] border-b border-[#E5E3DC]">
                      <div className="text-sm font-bold text-[#252821]">{mod.title}</div>
                      {mod.summary && (
                        <div className="text-xs text-[#77796F] mt-0.5">{mod.summary}</div>
                      )}
                    </div>
                    <div className="divide-y divide-[#E5E3DC]">
                      {modLessons.map((les) => (
                        <div
                          key={les.id}
                          className="px-4 py-3 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex items-center gap-2.5">
                            <PlayCircle className="w-4 h-4 text-[#315C4B] shrink-0" />
                            <div>
                              <div className="font-semibold text-[#252821]">
                                {les.sortOrder}. {les.title}
                              </div>
                              <div className="text-[#77796F]">{les.description}</div>
                            </div>
                          </div>
                          <div className="text-right shrink-0 text-[#77796F]">
                            <div>{Math.round(les.durationSeconds / 60)} min</div>
                            {les.resources.length > 0 && (
                              <span className="inline-flex items-center gap-1 text-[11px] text-[#315C4B]">
                                <FileText className="w-3 h-3" /> {les.resources.length} resource
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Enrollment & Simulated Checkout Box */}
        <div className="lg:col-span-4 bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4 sticky top-20">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#77796F]">
            Enrollment & Order Summary
          </div>

          <div className="flex items-baseline justify-between border-b border-[#E5E3DC] pb-3">
            <span className="text-xs text-[#77796F]">Course Tuition</span>
            <span className="text-2xl font-bold text-[#252821]">${course.price.toFixed(2)}</span>
          </div>

          {!isEnrolled && (
            <div className="space-y-2">
              <label className="block text-xs font-medium text-[#252821]">
                Coupon Code (Try ELEVATE15 or COHORT25)
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-[#77796F] absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="ELEVATE15"
                    className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="px-3 py-1.5 rounded-[6px] border border-[#E5E3DC] text-xs font-semibold text-[#252821] hover:bg-[#F7F6F2]"
                >
                  Apply
                </button>
              </div>
              {appliedCoupon && (
                <div className="text-xs text-[#397653] font-medium">{appliedCoupon.message}</div>
              )}

              <div className="pt-2 space-y-1 text-xs bg-[#F7F6F2] p-3 rounded-[6px] border border-[#E5E3DC]">
                <div className="flex justify-between text-[#77796F]">
                  <span>Subtotal</span>
                  <span>${course.price.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[#397653]">
                  <span>Discount</span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-[#252821] pt-1 border-t border-[#E5E3DC]">
                  <span>Total (Simulated Standard Checkout)</span>
                  <span>${finalPrice.toFixed(2)}</span>
                </div>
              </div>
            </div>
          )}

          {studentLevelBlocked && (
            <div className="p-3 rounded-[6px] bg-[#F6EFE8] border border-[#E5E3DC] text-xs text-[#B87945] flex items-start gap-2">
              <Lock className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{levelCheck.reason}</span>
            </div>
          )}

          {isEnrolled ? (
            <Link
              to={`/learn/${course.id}`}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[6px] text-xs font-semibold text-white"
              style={{ backgroundColor: db.settings.primaryColor }}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Continue Learning</span>
            </Link>
          ) : (
            <button
              type="button"
              disabled={studentLevelBlocked}
              onClick={handleEnrollOrCheckout}
              className="w-full px-4 py-2.5 rounded-[6px] text-xs font-semibold text-white disabled:opacity-50"
              style={{ backgroundColor: db.settings.primaryColor }}
            >
              {currentUser ? 'Complete Demo Enrollment' : 'Sign In to Enroll'}
            </button>
          )}

          <p className="text-[11px] text-[#77796F] leading-relaxed">
            No real payment charge occurs in this Standard. Orders are logged as simulated checkout records.
          </p>
        </div>
      </div>
    </div>
  );
};
