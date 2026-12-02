import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  Download,
  HelpCircle,
  LayoutDashboard,
  MessageSquare,
  PlayCircle,
  ShoppingBag,
  Trophy,
  User,
  Video,
  Wrench,
} from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { downloadCertificateDocument } from '../utils/certificateExport';
import { DoubtChatbot } from '../components/DoubtChatbot';

type StudentNavKey =
  | 'overview'
  | 'my_learning'
  | 'live_classes'
  | 'webinars'
  | 'workshops'
  | 'quizzes'
  | 'certificates'
  | 'community'
  | 'membership'
  | 'store'
  | 'profile'
  | 'support';

export const StudentDashboardPage: React.FC = () => {
  const {
    db,
    currentUser,
    registerForWebinar,
    registerForWorkshop,
    submitQuizAttempt,
    claimCertificate,
    createCommunityPost,
    addCommunityComment,
    addToCart,
    updateProfileBio,
    submitPublicForm,
    showToast,
  } = useLms();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<StudentNavKey>('overview');
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [postTitle, setPostTitle] = useState('');
  const [postCategory, setPostCategory] = useState('General Study');
  const [postBody, setPostBody] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [profileName, setProfileName] = useState(currentUser?.fullName || '');
  const [profileBio, setProfileBio] = useState(currentUser?.bio || '');
  const [supportMsg, setSupportMsg] = useState('');

  if (!currentUser) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-8 text-center space-y-3">
          <h1 className="text-xl font-bold text-[#252821]">Student Workspace Access</h1>
          <p className="text-sm text-[#77796F]">
            Please sign in to access your enrolled courses, progress, webinars, quizzes, and certificates.
          </p>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="px-4 py-2 rounded-[6px] text-xs font-semibold text-white"
            style={{ backgroundColor: db.settings.primaryColor }}
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  const studentLevel = db.levels.find((l) => l.id === currentUser.levelId);

  const myEnrollments = useMemo(
    () => db.enrollments.filter((e) => e.studentId === currentUser.id),
    [db.enrollments, currentUser.id]
  );

  const permittedCourses = useMemo(() => {
    return db.courses.filter((c) => {
      if (!c.isPublished) return false;
      if (currentUser.role !== 'student') return true;
      if (!currentUser.levelId) return true;
      return c.levelId === currentUser.levelId;
    });
  }, [db.courses, currentUser]);

  const permittedWebinars = useMemo(() => {
    return db.webinars.filter((w) => {
      if (currentUser.role !== 'student' || !currentUser.levelId || !w.levelId) return true;
      return w.levelId === currentUser.levelId;
    });
  }, [db.webinars, currentUser]);

  const permittedWorkshops = useMemo(() => {
    return db.workshops.filter((w) => {
      if (currentUser.role !== 'student' || !currentUser.levelId || !w.levelId) return true;
      return w.levelId === currentUser.levelId;
    });
  }, [db.workshops, currentUser]);

  const myCertificates = useMemo(
    () => db.certificates.filter((c) => c.studentId === currentUser.id),
    [db.certificates, currentUser.id]
  );

  const myAttempts = useMemo(
    () => db.quizAttempts.filter((a) => a.studentId === currentUser.id),
    [db.quizAttempts, currentUser.id]
  );

  const myMembership = useMemo(
    () => db.memberships.find((m) => m.studentId === currentUser.id),
    [db.memberships, currentUser.id]
  );

  const sidebarItems: Array<{ key: StudentNavKey; label: string; icon: React.ReactNode }> = [
    { key: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { key: 'my_learning', label: 'My Learning', icon: <BookOpen className="w-4 h-4" /> },
    { key: 'live_classes', label: 'Live Classes', icon: <Video className="w-4 h-4" /> },
    { key: 'webinars', label: 'Webinars', icon: <Calendar className="w-4 h-4" /> },
    { key: 'workshops', label: 'Workshops', icon: <Wrench className="w-4 h-4" /> },
    { key: 'quizzes', label: 'Assignments & Quizzes', icon: <ClipboardCheck className="w-4 h-4" /> },
    { key: 'certificates', label: 'Certificates', icon: <Award className="w-4 h-4" /> },
    { key: 'community', label: 'Community', icon: <MessageSquare className="w-4 h-4" /> },
    { key: 'membership', label: 'Membership', icon: <CreditCard className="w-4 h-4" /> },
    { key: 'store', label: 'Digital Store', icon: <ShoppingBag className="w-4 h-4" /> },
    { key: 'profile', label: 'My Profile', icon: <User className="w-4 h-4" /> },
    { key: 'support', label: 'Help & Support', icon: <HelpCircle className="w-4 h-4" /> },
  ];

  const primaryEnrollment = myEnrollments[0];
  const continueCourse = primaryEnrollment
    ? db.courses.find((c) => c.id === primaryEnrollment.courseId)
    : permittedCourses[0];

  const leaderboardUsers = [...db.users]
    .filter((u) => u.role === 'student')
    .sort((a, b) => b.learningPoints - a.learningPoints);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar */}
        <aside className="lg:col-span-3 bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-3 space-y-1">
          <div className="px-3 py-2.5 border-b border-[#E5E3DC] mb-2">
            <div className="text-xs font-bold text-[#252821]">{currentUser.fullName}</div>
            <div className="text-[11px] text-[#77796F] mt-0.5">
              {studentLevel ? `${studentLevel.name} (${studentLevel.code})` : currentUser.role} ·{' '}
              {currentUser.learningPoints} pts
            </div>
          </div>

          {sidebarItems.map((item) => {
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab(item.key)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-xs font-medium transition-colors ${
                  active
                    ? 'text-white font-semibold'
                    : 'text-[#252821] hover:bg-[#F7F6F2]'
                }`}
                style={active ? { backgroundColor: db.settings.primaryColor } : undefined}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Main Content Area */}
        <main className="lg:col-span-9 space-y-6">
          {/* Welcome Banner */}
          <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#B87945]">
                Student Learning Portal
              </div>
              <h1 className="text-2xl font-bold text-[#252821] mt-0.5">
                Welcome back, {currentUser.fullName}
              </h1>
              <p className="text-xs text-[#77796F] mt-1">
                Level access:{' '}
                <strong className="text-[#252821]">
                  {studentLevel ? `Level ${studentLevel.rank} — ${studentLevel.name}` : 'All Levels'}
                </strong>{' '}
                · Enrolled courses: <strong className="text-[#252821]">{myEnrollments.length}</strong> ·
                Certificates: <strong className="text-[#252821]">{myCertificates.length}</strong>
              </p>
            </div>

            {continueCourse && (
              <Link
                to={`/learn/${continueCourse.id}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[6px] text-xs font-semibold text-white shrink-0"
                style={{ backgroundColor: db.settings.primaryColor }}
              >
                <PlayCircle className="w-4 h-4" />
                <span>Continue Learning</span>
              </Link>
            )}
          </div>

          {activeTab === 'overview' && (
            <>
              {/* Enrolled Courses & Progress */}
              <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#252821]">
                    Currently Enrolled Courses & Progress
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('my_learning')}
                    className="text-xs font-semibold text-[#315C4B] hover:underline"
                  >
                    Manage all courses →
                  </button>
                </div>

                {myEnrollments.length === 0 ? (
                  <p className="text-xs text-[#77796F]">
                    You have no active course enrollments yet. Explore permitted courses in My Learning.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {myEnrollments.map((enr) => {
                      const crs = db.courses.find((c) => c.id === enr.courseId);
                      if (!crs) return null;
                      return (
                        <div
                          key={enr.id}
                          className="p-4 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="space-y-1.5 flex-1">
                            <div className="text-sm font-bold text-[#252821]">{crs.title}</div>
                            <div className="flex items-center gap-3 text-xs">
                              <span className="text-[#77796F]">Completion: {enr.progressPercent}%</span>
                              <span className="text-[#315C4B] font-medium capitalize">{enr.status}</span>
                            </div>
                            <div className="w-full max-w-md h-2 bg-[#FFFFFF] rounded-[4px] border border-[#E5E3DC] overflow-hidden">
                              <div
                                className="h-full"
                                style={{
                                  width: `${Math.min(100, enr.progressPercent)}%`,
                                  backgroundColor: db.settings.primaryColor,
                                }}
                              />
                            </div>
                          </div>
                          <Link
                            to={`/learn/${crs.id}`}
                            className="px-3.5 py-2 rounded-[6px] text-xs font-semibold text-white shrink-0"
                            style={{ backgroundColor: db.settings.primaryColor }}
                          >
                            Resume Lesson
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Upcoming Webinars, Pending Quizzes, Recent Activity & Certificates */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-5 space-y-3">
                  <h3 className="text-sm font-bold text-[#252821]">Upcoming Webinars (Your Level)</h3>
                  {permittedWebinars.filter((w) => w.status === 'upcoming').map((w) => (
                    <div key={w.id} className="p-3 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] text-xs space-y-1">
                      <div className="font-bold text-[#252821]">{w.title}</div>
                      <div className="text-[#77796F]">{w.scheduledLabel} · {w.instructorName}</div>
                    </div>
                  ))}
                </div>

                <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-5 space-y-3">
                  <h3 className="text-sm font-bold text-[#252821]">Pending Quizzes & Earned Certificates</h3>
                  <div className="p-3 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] text-xs flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-[#252821]">Course Assessments</div>
                      <div className="text-[#77796F]">{myAttempts.length} attempt(s) recorded</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('quizzes')}
                      className="font-semibold text-[#315C4B] hover:underline"
                    >
                      Open Quizzes →
                    </button>
                  </div>

                  <div className="p-3 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] text-xs flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-[#252821]">Earned Certificates</div>
                      <div className="text-[#77796F]">{myCertificates.length} certificate(s) issued</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('certificates')}
                      className="font-semibold text-[#315C4B] hover:underline"
                    >
                      View Certificates →
                    </button>
                  </div>
                </div>
              </div>

              {/* Recent Learning Activity */}
              <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-5 space-y-2.5">
                <h3 className="text-sm font-bold text-[#252821]">Recent Learning Activity</h3>
                {db.lessonProgress.filter((p) => p.studentId === currentUser.id).length === 0 ? (
                  <p className="text-xs text-[#77796F]">No lesson watch activity recorded yet.</p>
                ) : (
                  <div className="space-y-2">
                    {db.lessonProgress
                      .filter((p) => p.studentId === currentUser.id)
                      .map((lp) => {
                        const les = db.lessons.find((l) => l.id === lp.lessonId);
                        return (
                          <div
                            key={lp.id}
                            className="px-3.5 py-2.5 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] flex items-center justify-between text-xs"
                          >
                            <span className="font-medium text-[#252821]">
                              {les?.title || lp.lessonId}
                            </span>
                            <span className="text-[#397653] font-semibold">
                              {lp.isCompleted ? `Completed (${lp.watchedPercent}%)` : `${lp.watchedPercent}%`}
                            </span>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === 'my_learning' && (
            <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#252821]">
                Permitted Courses ({studentLevel ? studentLevel.name : 'All Levels'})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {permittedCourses.map((crs) => {
                  const enr = myEnrollments.find((e) => e.courseId === crs.id);
                  return (
                    <div
                      key={crs.id}
                      className="p-4 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="text-sm font-bold text-[#252821]">{crs.title}</div>
                        <p className="text-xs text-[#77796F] mt-1">{crs.description}</p>
                        <div className="text-xs text-[#315C4B] font-semibold mt-2">
                          {enr ? `Progress: ${enr.progressPercent}%` : 'Available for your level'}
                        </div>
                      </div>
                      <Link
                        to={`/learn/${crs.id}`}
                        className="inline-flex items-center justify-center px-3.5 py-2 rounded-[6px] text-xs font-semibold text-white"
                        style={{ backgroundColor: db.settings.primaryColor }}
                      >
                        {enr ? 'Continue Learning' : 'Open Course Player'}
                      </Link>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {(activeTab === 'live_classes' || activeTab === 'webinars') && (
            <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#252821]">
                {activeTab === 'live_classes' ? 'Live Classes & Room Access' : 'Level-Permitted Webinars'}
              </h2>
              <div className="space-y-3">
                {permittedWebinars.map((w) => {
                  const registered = db.webinarRegistrations.some(
                    (r) => r.webinarId === w.id && r.studentId === currentUser.id
                  );
                  return (
                    <div
                      key={w.id}
                      className="p-4 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="text-sm font-bold text-[#252821]">{w.title}</div>
                        <div className="text-xs text-[#77796F]">
                          {w.scheduledLabel} · Instructor: {w.instructorName} · Demo room link placeholder
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {w.status === 'upcoming' && (
                          <button
                            type="button"
                            disabled={registered}
                            onClick={() => {
                              const r = registerForWebinar(w.id);
                              showToast(r.ok ? 'success' : 'error', r.message);
                            }}
                            className="px-3 py-1.5 rounded-[6px] text-xs font-semibold text-white disabled:opacity-60"
                            style={{ backgroundColor: db.settings.primaryColor }}
                          >
                            {registered ? 'Registered' : 'Register'}
                          </button>
                        )}
                        <a
                          href={w.meetingUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-1.5 rounded-[6px] border border-[#E5E3DC] bg-[#FFFFFF] text-xs font-semibold text-[#252821]"
                        >
                          Join Demo Link
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'workshops' && (
            <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#252821]">Workshops for Your Level</h2>
              <div className="space-y-3">
                {permittedWorkshops.map((ws) => {
                  const reserved = ws.registeredStudentIds.includes(currentUser.id);
                  return (
                    <div
                      key={ws.id}
                      className="p-4 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="text-sm font-bold text-[#252821]">{ws.title}</div>
                        <div className="text-xs text-[#77796F]">
                          {ws.sessionLabel} · {ws.seatsTaken}/{ws.seatsTotal} seats
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={reserved}
                        onClick={() => {
                          const r = registerForWorkshop(ws.id);
                          showToast(r.ok ? 'success' : 'error', r.message);
                        }}
                        className="px-3.5 py-1.5 rounded-[6px] text-xs font-semibold text-white disabled:opacity-60"
                        style={{ backgroundColor: db.settings.primaryColor }}
                      >
                        {reserved ? 'Seat Reserved' : 'Reserve Seat'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'quizzes' && (
            <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-5">
              <h2 className="text-lg font-bold text-[#252821]">Assignments & Quizzes</h2>
              {db.quizzes.map((qz) => {
                const qs = db.quizQuestions.filter((q) => q.quizId === qz.id);
                const courseTitle = db.courses.find((c) => c.id === qz.courseId)?.title || '';
                const past = myAttempts.filter((a) => a.quizId === qz.id);

                return (
                  <div key={qz.id} className="p-4 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-[#252821]">{qz.title}</div>
                        <div className="text-xs text-[#77796F]">
                          Course: {courseTitle} · Pass mark: {qz.passingScore}% · Attempts: {past.length}
                        </div>
                      </div>
                      {past[0] && (
                        <span
                          className={`px-2.5 py-1 rounded-[4px] text-xs font-semibold ${
                            past[0].passed ? 'bg-[#EBF1EE] text-[#397653]' : 'bg-[#F6EFE8] text-[#B87945]'
                          }`}
                        >
                          Last Score: {past[0].scorePercent}% ({past[0].passed ? 'Passed' : 'Failed'})
                        </span>
                      )}
                    </div>

                    {qs.map((q, idx) => (
                      <div key={q.id} className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-3 space-y-1.5">
                        <div className="text-xs font-semibold text-[#252821]">
                          {idx + 1}. {q.prompt}
                        </div>
                        {q.options.map((opt, oIdx) => (
                          <label key={oIdx} className="flex items-center gap-2 text-xs text-[#252821]">
                            <input
                              type="radio"
                              name={`dash-${q.id}`}
                              checked={quizAnswers[q.id] === oIdx}
                              onChange={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                              className="accent-[#315C4B]"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => {
                        const res = submitQuizAttempt(qz.id, quizAnswers);
                        showToast(
                          res.passed ? 'success' : 'info',
                          `Submitted ${qz.title}: ${res.scorePercent}% (${res.passed ? 'Passed' : 'Not Passed'})`
                        );
                      }}
                      className="px-4 py-2 rounded-[6px] text-xs font-semibold text-white"
                      style={{ backgroundColor: db.settings.primaryColor }}
                    >
                      Submit Assessment
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'certificates' && (
            <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-5">
              <h2 className="text-lg font-bold text-[#252821]">Certificates</h2>

              {myCertificates.length === 0 ? (
                <p className="text-xs text-[#77796F]">
                  No certificates issued yet. Complete all lessons in a course and pass its quiz to unlock your certificate.
                </p>
              ) : (
                <div className="space-y-3">
                  {myCertificates.map((cert) => (
                    <div
                      key={cert.id}
                      className="p-4 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="text-sm font-bold text-[#252821]">{cert.courseTitle}</div>
                        <div className="text-xs text-[#77796F]">
                          Recipient: {cert.studentName} · ID: <strong>{cert.certificateCode}</strong> · Issued: {cert.issuedAt}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => downloadCertificateDocument(cert, db.settings)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] text-xs font-semibold text-white"
                        style={{ backgroundColor: db.settings.primaryColor }}
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download / Print Certificate</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-4 border-t border-[#E5E3DC] space-y-2">
                <div className="text-xs font-bold text-[#252821]">Check Eligibility for Enrolled Courses</div>
                {myEnrollments.map((enr) => {
                  const crs = db.courses.find((c) => c.id === enr.courseId);
                  if (!crs) return null;
                  return (
                    <div
                      key={enr.id}
                      className="flex items-center justify-between text-xs py-2 border-b border-[#E5E3DC]"
                    >
                      <span>{crs.title} ({enr.progressPercent}% complete)</span>
                      <button
                        type="button"
                        onClick={() => claimCertificate(crs.id)}
                        className="font-semibold text-[#315C4B] hover:underline"
                      >
                        Verify & Issue Certificate
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'community' && (
            <div className="space-y-6">
              {/* Points, Badges & Leaderboard */}
              <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-[#252821]">
                    Community, Points & Leaderboard (Demo Data)
                  </h2>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B87945]">
                    <Trophy className="w-4 h-4" /> Your Points: {currentUser.learningPoints}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {currentUser.badges.map((b) => (
                    <span
                      key={b}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[4px] bg-[#EBF1EE] text-[#315C4B] text-xs font-semibold"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> {b}
                    </span>
                  ))}
                </div>

                <div className="border-t border-[#E5E3DC] pt-3">
                  <div className="text-xs font-bold text-[#252821] mb-2">Student Leaderboard (Demo)</div>
                  <div className="space-y-1.5">
                    {leaderboardUsers.map((lu, idx) => (
                      <div
                        key={lu.id}
                        className="px-3 py-2 rounded-[4px] bg-[#F7F6F2] flex items-center justify-between text-xs"
                      >
                        <span>
                          #{idx + 1} <strong>{lu.fullName}</strong>
                        </span>
                        <span className="font-bold text-[#315C4B]">{lu.learningPoints} pts</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Discussion Board */}
              <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4">
                <h3 className="text-base font-bold text-[#252821]">Discussion Topics</h3>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const res = createCommunityPost({
                      topicCategory: postCategory,
                      title: postTitle,
                      body: postBody,
                    });
                    if (res.ok) {
                      setPostTitle('');
                      setPostBody('');
                    } else if (res.error) {
                      showToast('error', res.error);
                    }
                  }}
                  className="p-4 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={postTitle}
                      onChange={(e) => setPostTitle(e.target.value)}
                      placeholder="Discussion topic title..."
                      className="sm:col-span-2 px-3 py-2 text-xs bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px]"
                    />
                    <select
                      value={postCategory}
                      onChange={(e) => setPostCategory(e.target.value)}
                      className="px-3 py-2 text-xs bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px]"
                    >
                      <option value="General Study">General Study</option>
                      <option value="HTML & CSS">HTML & CSS</option>
                      <option value="JavaScript">JavaScript</option>
                      <option value="React & State">React & State</option>
                    </select>
                  </div>
                  <textarea
                    rows={2}
                    value={postBody}
                    onChange={(e) => setPostBody(e.target.value)}
                    placeholder="Ask a question or share a learning note..."
                    className="w-full px-3 py-2 text-xs bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-[6px] text-xs font-semibold text-white"
                    style={{ backgroundColor: db.settings.primaryColor }}
                  >
                    Post Topic
                  </button>
                </form>

                <div className="space-y-3">
                  {db.communityPosts.map((post) => {
                    const comments = db.communityComments.filter((c) => c.postId === post.id);
                    return (
                      <div key={post.id} className="p-4 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] space-y-2.5">
                        <div className="flex items-center justify-between text-xs text-[#77796F]">
                          <span>
                            <strong className="text-[#252821]">{post.authorName}</strong> · {post.topicCategory}
                          </span>
                          <span>{post.createdAt}</span>
                        </div>
                        <div className="text-sm font-bold text-[#252821]">{post.title}</div>
                        <p className="text-xs text-[#252821]">{post.body}</p>

                        <div className="space-y-1.5 pl-3 border-l-2 border-[#E5E3DC]">
                          {comments.map((cmt) => (
                            <div key={cmt.id} className="text-xs bg-[#FFFFFF] p-2 rounded-[4px]">
                              <strong>{cmt.authorName}:</strong> {cmt.body}
                            </div>
                          ))}
                        </div>

                        <div className="flex gap-2 pt-1">
                          <input
                            type="text"
                            value={replyDrafts[post.id] || ''}
                            onChange={(e) =>
                              setReplyDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                            }
                            placeholder="Write a reply..."
                            className="flex-1 px-2.5 py-1.5 text-xs bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const r = addCommunityComment(post.id, replyDrafts[post.id] || '');
                              if (r.ok) {
                                setReplyDrafts((prev) => ({ ...prev, [post.id]: '' }));
                              } else if (r.error) {
                                showToast('error', r.error);
                              }
                            }}
                            className="px-3 py-1.5 rounded-[6px] border border-[#E5E3DC] bg-[#FFFFFF] text-xs font-semibold text-[#252821]"
                          >
                            Reply
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'membership' && (
            <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-3">
              <h2 className="text-lg font-bold text-[#252821]">Membership Plan (Standard)</h2>
              {myMembership ? (
                <div className="p-4 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] text-xs space-y-1">
                  <div className="text-sm font-bold text-[#252821]">{myMembership.planName}</div>
                  <div className="text-[#77796F]">
                    Billing: {myMembership.billingCycle} · Status: {myMembership.status} · Renews: {myMembership.renewsOn} · Rate: ${myMembership.price}/mo
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#77796F]">No active subscription plan assigned to this profile.</p>
              )}
            </div>
          )}

          {activeTab === 'store' && (
            <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#252821]">Digital Store Quick Add</h2>
                <Link to="/store" className="text-xs font-semibold text-[#315C4B] hover:underline">
                  Open Full Store & Cart →
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {db.products.map((prod) => (
                  <div key={prod.id} className="p-4 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] space-y-2">
                    <div className="text-xs font-bold text-[#252821]">{prod.title}</div>
                    <div className="text-[11px] text-[#77796F]">{prod.category} · ${prod.price.toFixed(2)}</div>
                    <button
                      type="button"
                      onClick={() => addToCart(prod.id)}
                      className="w-full py-1.5 rounded-[6px] text-xs font-semibold text-white"
                      style={{ backgroundColor: db.settings.primaryColor }}
                    >
                      Add to Cart
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4 max-w-2xl">
              <h2 className="text-lg font-bold text-[#252821]">My Profile</h2>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[#252821] mb-1">Full Name</label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252821] mb-1">Bio</label>
                  <textarea
                    rows={3}
                    value={profileBio}
                    onChange={(e) => setProfileBio(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => updateProfileBio(profileName, profileBio)}
                  className="px-4 py-2 rounded-[6px] text-xs font-semibold text-white"
                  style={{ backgroundColor: db.settings.primaryColor }}
                >
                  Save Profile
                </button>
              </div>
            </div>
          )}

          {activeTab === 'support' && (
            <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4 max-w-2xl">
              <h2 className="text-lg font-bold text-[#252821]">Help & Support</h2>
              <p className="text-xs text-[#77796F]">
                Need assistance with lesson unlocking, level placement, or certificates? Send a support note or use the Study Doubt Assistant.
              </p>
              <textarea
                rows={3}
                value={supportMsg}
                onChange={(e) => setSupportMsg(e.target.value)}
                placeholder="Describe your question or issue..."
                className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
              />
              <button
                type="button"
                onClick={() => {
                  if (!supportMsg.trim()) return;
                  submitPublicForm({
                    formType: 'inquiry',
                    fullName: currentUser.fullName,
                    email: currentUser.email,
                    topic: 'Student Support Ticket',
                    message: supportMsg.trim(),
                  });
                  setSupportMsg('');
                }}
                className="px-4 py-2 rounded-[6px] text-xs font-semibold text-white"
                style={{ backgroundColor: db.settings.primaryColor }}
              >
                Send Support Request
              </button>
            </div>
          )}
        </main>
      </div>

      <DoubtChatbot courseTitle={continueCourse?.title} />
    </div>
  );
};
