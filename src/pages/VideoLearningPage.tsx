import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  ChevronRight,
  Download,
  FileText,
  Lock,
  PlayCircle,
} from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { COMPLETION_THRESHOLD_PERCENT, getLessonLockStatus } from '../services/lmsRepository';
import { DoubtChatbot } from '../components/DoubtChatbot';

export const VideoLearningPage: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const {
    db,
    currentUser,
    updateLessonProgress,
    submitQuizAttempt,
    claimCertificate,
    showToast,
  } = useLms();
  const navigate = useNavigate();

  const videoRef = useRef<HTMLVideoElement | null>(null);

  const course = useMemo(
    () => db.courses.find((c) => c.id === courseId) || db.courses[0],
    [db.courses, courseId]
  );

  const courseModules = useMemo(
    () =>
      db.modules
        .filter((m) => m.courseId === course?.id)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [db.modules, course?.id]
  );

  const courseLessons = useMemo(
    () =>
      db.lessons
        .filter((l) => l.courseId === course?.id)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [db.lessons, course?.id]
  );

  const [activeLessonId, setActiveLessonId] = useState<string>(
    () => courseLessons[0]?.id || ''
  );

  useEffect(() => {
    if (courseLessons.length > 0 && !courseLessons.some((l) => l.id === activeLessonId)) {
      setActiveLessonId(courseLessons[0].id);
    }
  }, [courseLessons, activeLessonId]);

  const activeLesson =
    courseLessons.find((l) => l.id === activeLessonId) || courseLessons[0] || null;

  const activeProgress = useMemo(() => {
    if (!currentUser || !activeLesson) return null;
    return (
      db.lessonProgress.find(
        (p) => p.studentId === currentUser.id && p.lessonId === activeLesson.id
      ) || null
    );
  }, [db.lessonProgress, currentUser, activeLesson]);

  const [manualPercent, setManualPercent] = useState<number>(0);

  useEffect(() => {
    setManualPercent(activeProgress?.watchedPercent ?? 0);
  }, [activeLesson?.id, activeProgress?.watchedPercent]);

  // Quiz state for course
  const courseQuiz = useMemo(
    () => db.quizzes.find((q) => q.courseId === course?.id) || null,
    [db.quizzes, course?.id]
  );
  const quizQuestions = useMemo(
    () =>
      courseQuiz
        ? db.quizQuestions
            .filter((q) => q.quizId === courseQuiz.id)
            .sort((a, b) => a.sortOrder - b.sortOrder)
        : [],
    [db.quizQuestions, courseQuiz]
  );
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<{
    scorePercent: number;
    passed: boolean;
    totalQuestions: number;
    correctCount: number;
  } | null>(null);

  if (!currentUser) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-8 text-center space-y-3">
          <h1 className="text-xl font-bold text-[#252821]">Sign In Required</h1>
          <p className="text-sm text-[#77796F]">
            Please sign in as a student, instructor, or admin to open the video learning workspace.
          </p>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="px-4 py-2 rounded-[6px] text-xs font-semibold text-white"
            style={{ backgroundColor: db.settings.primaryColor }}
          >
            Go to Sign In
          </button>
        </div>
      </div>
    );
  }

  if (!course || !activeLesson) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-8 text-center">
          <p className="text-sm font-semibold text-[#252821]">No lessons found for this course.</p>
          <Link to="/courses" className="text-xs text-[#315C4B] underline mt-2 inline-block">
            Return to Courses
          </Link>
        </div>
      </div>
    );
  }

  const enrollment = db.enrollments.find(
    (e) => e.studentId === currentUser.id && e.courseId === course.id
  );
  const overallProgress = enrollment?.progressPercent ?? 0;

  const existingCert = db.certificates.find(
    (c) => c.studentId === currentUser.id && c.courseId === course.id
  );

  const handleTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid || !vid.duration || Number.isNaN(vid.duration)) return;
    const pct = Number(((vid.currentTime / vid.duration) * 100).toFixed(1));
    setManualPercent((prev) => Math.max(prev, pct));
    if (pct >= COMPLETION_THRESHOLD_PERCENT) {
      updateLessonProgress(activeLesson.id, pct, vid.currentTime);
    }
  };

  const handleSaveProgress = (targetPct: number) => {
    const clamped = Math.max(0, Math.min(100, targetPct));
    setManualPercent(clamped);
    const approxSec = Math.round((clamped / 100) * activeLesson.durationSeconds);
    updateLessonProgress(activeLesson.id, clamped, approxSec);
  };

  const handleDownloadResource = (title: string, summaryText: string) => {
    const blob = new Blob(
      [`${course.title} — ${activeLesson.title}
Resource: ${title}

${summaryText}
`],
      { type: 'text/plain;charset=utf-8' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1200);
    showToast('success', `Downloaded "${title}".`);
  };

  const handleQuizSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseQuiz) return;
    const res = submitQuizAttempt(courseQuiz.id, quizAnswers);
    setQuizResult(res);
    showToast(
      res.passed ? 'success' : 'info',
      `Quiz submitted: ${res.scorePercent}% (${res.passed ? 'Passed' : 'Try again'})`
    );
  };

  const handleClaimCert = () => {
    const res = claimCertificate(course.id);
    if (!res.ok && res.reason) {
      showToast('info', res.reason);
    }
  };

  const currentIdx = courseLessons.findIndex((l) => l.id === activeLesson.id);
  const nextLesson = currentIdx >= 0 && currentIdx + 1 < courseLessons.length ? courseLessons[currentIdx + 1] : null;
  const nextLock = nextLesson
    ? getLessonLockStatus(courseLessons, nextLesson, currentUser.id, db.lessonProgress, currentUser.role)
    : { locked: true };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Course Progress Bar */}
      <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#77796F] hover:text-[#252821] mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Student Dashboard</span>
          </Link>
          <h1 className="text-xl font-bold text-[#252821]">{course.title}</h1>
          <p className="text-xs text-[#77796F]">
            Sequential progression active: lessons require {COMPLETION_THRESHOLD_PERCENT}% completion (Standard demonstration rule) to unlock the next lesson.
          </p>
        </div>

        <div className="w-full md:w-64 space-y-1.5">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-[#77796F]">Course Completion</span>
            <span className="text-[#315C4B]">{overallProgress}%</span>
          </div>
          <div className="w-full h-2.5 bg-[#F7F6F2] rounded-[4px] overflow-hidden border border-[#E5E3DC]">
            <div
              className="h-full transition-all"
              style={{
                width: `${Math.min(100, overallProgress)}%`,
                backgroundColor: db.settings.primaryColor,
              }}
            />
          </div>
        </div>
      </div>

      {/* Main Layout: Video + Details (Left) | Modules & Sequential Lessons Sidebar (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* Video Player Card */}
          <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] overflow-hidden">
            <div className="bg-[#252821] aspect-video w-full">
              <video
                ref={videoRef}
                key={activeLesson.id}
                src={activeLesson.videoUrl}
                controls
                onTimeUpdate={handleTimeUpdate}
                className="w-full h-full object-contain bg-[#252821]"
              />
            </div>

            <div className="p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-[#B87945] uppercase">
                    Lesson {activeLesson.sortOrder} of {courseLessons.length}
                  </div>
                  <h2 className="text-xl font-bold text-[#252821]">{activeLesson.title}</h2>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-[4px] text-xs font-semibold ${
                    activeProgress?.isCompleted
                      ? 'bg-[#EBF1EE] text-[#397653]'
                      : 'bg-[#F7F6F2] border border-[#E5E3DC] text-[#77796F]'
                  }`}
                >
                  {activeProgress?.isCompleted
                    ? `Completed (${activeProgress.watchedPercent}%)`
                    : `Watched: ${Math.max(activeProgress?.watchedPercent ?? 0, manualPercent)}%`}
                </span>
              </div>

              <p className="text-sm text-[#77796F] leading-relaxed">{activeLesson.description}</p>

              {/* Standard Progression Control (for testing 90% threshold smoothly in browser/sandbox) */}
              <div className="p-3.5 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#252821]">
                    Lesson Watch Progress ({COMPLETION_THRESHOLD_PERCENT}% threshold unlocks next lesson)
                  </span>
                  <span className="font-bold text-[#315C4B]">
                    {Math.max(activeProgress?.watchedPercent ?? 0, manualPercent)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.max(activeProgress?.watchedPercent ?? 0, manualPercent)}
                  onChange={(e) => handleSaveProgress(Number(e.target.value))}
                  className="w-full accent-[#315C4B]"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleSaveProgress(COMPLETION_THRESHOLD_PERCENT)}
                    className="px-3.5 py-1.5 rounded-[6px] text-xs font-semibold text-white"
                    style={{ backgroundColor: db.settings.primaryColor }}
                  >
                    Mark Lesson Complete ({COMPLETION_THRESHOLD_PERCENT}% Standard Rule)
                  </button>

                  {nextLesson && (
                    <button
                      type="button"
                      disabled={nextLock.locked}
                      onClick={() => setActiveLessonId(nextLesson.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[6px] border border-[#E5E3DC] bg-[#FFFFFF] text-xs font-semibold text-[#252821] disabled:opacity-50"
                    >
                      <span>Next: {nextLesson.title}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Attached Learning Resources */}
          <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-5 space-y-3">
            <h3 className="text-base font-bold text-[#252821]">Attached Learning Resources</h3>
            {activeLesson.resources.length === 0 ? (
              <p className="text-xs text-[#77796F]">
                No supplementary downloadable files attached to this lesson.
              </p>
            ) : (
              <div className="space-y-2.5">
                {activeLesson.resources.map((res) => (
                  <div
                    key={res.id}
                    className="p-3.5 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-2.5">
                      <FileText className="w-4 h-4 text-[#315C4B] shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-bold text-[#252821]">
                          {res.title}{' '}
                          <span className="font-normal text-[#77796F]">
                            ({res.fileType} · {res.sizeLabel})
                          </span>
                        </div>
                        <div className="text-xs text-[#77796F] mt-0.5">{res.summaryText}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDownloadResource(res.title, res.summaryText)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[6px] border border-[#E5E3DC] bg-[#FFFFFF] text-xs font-semibold text-[#252821] hover:bg-[#F7F6F2] shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Course Quiz & Certificate Claim Section */}
          {courseQuiz && quizQuestions.length > 0 && (
            <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-[#252821]">{courseQuiz.title}</h3>
                  <p className="text-xs text-[#77796F]">
                    Passing score: {courseQuiz.passingScore}%. Complete all course lessons and pass this quiz to unlock your certificate.
                  </p>
                </div>
              </div>

              <form onSubmit={handleQuizSubmit} className="space-y-4">
                {quizQuestions.map((q, qIdx) => (
                  <div
                    key={q.id}
                    className="p-4 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] space-y-2"
                  >
                    <div className="text-xs font-bold text-[#252821]">
                      {qIdx + 1}. {q.prompt}
                    </div>
                    <div className="space-y-1.5">
                      {q.options.map((opt, optIdx) => (
                        <label
                          key={optIdx}
                          className="flex items-center gap-2 text-xs text-[#252821] cursor-pointer"
                        >
                          <input
                            type="radio"
                            name={`q-${q.id}`}
                            checked={quizAnswers[q.id] === optIdx}
                            onChange={() =>
                              setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                            }
                            className="accent-[#315C4B]"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}

                <button
                  type="submit"
                  className="px-4 py-2 rounded-[6px] text-xs font-semibold text-white"
                  style={{ backgroundColor: db.settings.primaryColor }}
                >
                  Submit Quiz Answers
                </button>
              </form>

              {quizResult && (
                <div
                  className={`p-4 rounded-[6px] border text-xs space-y-1 ${
                    quizResult.passed
                      ? 'bg-[#EBF1EE] border-[#397653]/30 text-[#397653]'
                      : 'bg-[#F6EFE8] border-[#B87945]/30 text-[#B87945]'
                  }`}
                >
                  <div className="font-bold">
                    Score: {quizResult.scorePercent}% ({quizResult.correctCount}/{quizResult.totalQuestions} correct) —{' '}
                    {quizResult.passed ? 'PASSED' : 'NOT PASSED'}
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-[#E5E3DC] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-[#252821]">
                  <Award className="w-4 h-4 text-[#B87945]" />
                  <span>
                    {existingCert
                      ? `Certificate Issued: ${existingCert.certificateCode}`
                      : 'Course Certificate Eligibility Check'}
                  </span>
                </div>
                {existingCert ? (
                  <Link
                    to="/dashboard"
                    className="px-3.5 py-1.5 rounded-[6px] text-xs font-semibold text-white"
                    style={{ backgroundColor: db.settings.primaryColor }}
                  >
                    View & Download in Dashboard
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={handleClaimCert}
                    className="px-3.5 py-1.5 rounded-[6px] border border-[#E5E3DC] bg-[#F7F6F2] text-xs font-semibold text-[#252821] hover:bg-white"
                  >
                    Claim Course Certificate
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar: Modules & Sequential Lesson List */}
        <aside className="lg:col-span-4 bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-4 space-y-4 sticky top-20">
          <div className="flex items-center justify-between border-b border-[#E5E3DC] pb-3">
            <h2 className="text-sm font-bold text-[#252821]">Course Modules & Lessons</h2>
            <span className="text-xs text-[#77796F]">{overallProgress}%</span>
          </div>

          <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
            {courseModules.map((mod) => {
              const modLessons = courseLessons.filter((l) => l.moduleId === mod.id);
              return (
                <div key={mod.id} className="space-y-1.5">
                  <div className="text-xs font-bold text-[#252821] px-1">{mod.title}</div>
                  <div className="space-y-1">
                    {modLessons.map((les) => {
                      const lock = getLessonLockStatus(
                        courseLessons,
                        les,
                        currentUser.id,
                        db.lessonProgress,
                        currentUser.role
                      );
                      const prog = db.lessonProgress.find(
                        (p) => p.studentId === currentUser.id && p.lessonId === les.id
                      );
                      const isCurrent = les.id === activeLesson.id;

                      return (
                        <button
                          key={les.id}
                          type="button"
                          disabled={lock.locked}
                          onClick={() => {
                            if (lock.locked) {
                              showToast(
                                'info',
                                `Complete "${lock.prerequisiteTitle}" first to unlock this lesson.`
                              );
                              return;
                            }
                            setActiveLessonId(les.id);
                          }}
                          className={`w-full text-left px-3 py-2.5 rounded-[6px] border text-xs flex items-start justify-between gap-2 transition-colors ${
                            isCurrent
                              ? 'bg-[#EBF1EE] border-[#315C4B] text-[#252821]'
                              : lock.locked
                                ? 'bg-[#F7F6F2] border-[#E5E3DC] text-[#77796F] opacity-75 cursor-not-allowed'
                                : 'bg-[#FFFFFF] border-[#E5E3DC] text-[#252821] hover:bg-[#F7F6F2]'
                          }`}
                        >
                          <div className="flex items-start gap-2">
                            {lock.locked ? (
                              <Lock className="w-3.5 h-3.5 text-[#77796F] shrink-0 mt-0.5" />
                            ) : prog?.isCompleted ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#397653] shrink-0 mt-0.5" />
                            ) : (
                              <PlayCircle className="w-3.5 h-3.5 text-[#315C4B] shrink-0 mt-0.5" />
                            )}
                            <div>
                              <div className="font-semibold">
                                {les.sortOrder}. {les.title}
                              </div>
                              <div className="text-[11px] text-[#77796F]">
                                {lock.locked
                                  ? `Locked · Complete ${lock.prerequisiteTitle}`
                                  : prog?.isCompleted
                                    ? 'Completed'
                                    : `${prog?.watchedPercent ?? 0}% watched`}
                              </div>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      </div>

      <DoubtChatbot courseTitle={course.title} lessonTitle={activeLesson.title} />
    </div>
  );
};
