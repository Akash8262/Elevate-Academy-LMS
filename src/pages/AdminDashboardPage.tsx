import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  ClipboardCheck,
  CreditCard,
  FileText,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Mail,
  MessageSquare,
  Palette,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Users,
  Video,
  Wrench,
} from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { SAMPLE_VIDEOS } from '../data/seedData';
import { TRACK_GUIDES_LABS_IMG } from '../utils/visualAssets';
import { downloadCertificateDocument } from '../utils/certificateExport';

type AdminTab =
  | 'overview'
  | 'students'
  | 'instructors'
  | 'courses'
  | 'levels'
  | 'live_classes'
  | 'webinars'
  | 'workshops'
  | 'quizzes'
  | 'certificates'
  | 'community'
  | 'products'
  | 'orders'
  | 'coupons'
  | 'payments'
  | 'reports'
  | 'settings';

export const AdminDashboardPage: React.FC = () => {
  const {
    db,
    currentUser,
    createCourse,
    updateCourse,
    deleteCourse,
    createModule,
    createLesson,
    createLevel,
    assignStudentLevel,
    createWebinar,
    createWorkshop,
    createQuizWithQuestion,
    createProduct,
    createCoupon,
    createBlogPost,
    sendNotification,
    updatePlatformSettings,
    updateLandingSection,
    showToast,
  } = useLms();
  const navigate = useNavigate();

  const [tab, setTab] = useState<AdminTab>('overview');

  // Course creation state (Workflow 1)
  const [crsTitle, setCrsTitle] = useState('');
  const [crsSubtitle, setCrsSubtitle] = useState('');
  const [crsDesc, setCrsDesc] = useState('');
  const [crsCategory, setCrsCategory] = useState('Web Engineering');
  const [crsLevelId, setCrsLevelId] = useState(db.levels[0]?.id || 'lvl-1');
  const [crsInstructorId, setCrsInstructorId] = useState(db.instructors[0]?.id || 'inst-1');
  const [crsPrice, setCrsPrice] = useState('129');
  const [crsPublish, setCrsPublish] = useState(true);
  const [lastCreatedCourseId, setLastCreatedCourseId] = useState<string>(db.courses[0]?.id || '');

  // Module & Lesson quick-add on selected course
  const [quickModTitle, setQuickModTitle] = useState('');
  const [quickLesTitle, setQuickLesTitle] = useState('');
  const [quickLesModuleId, setQuickLesModuleId] = useState('');

  // Level creation state (Workflow 2)
  const [lvlCode, setLvlCode] = useState('L4');
  const [lvlName, setLvlName] = useState('');
  const [lvlRank, setLvlRank] = useState('4');
  const [lvlDesc, setLvlDesc] = useState('');

  // Webinar creation state (Workflow 5)
  const [webTitle, setWebTitle] = useState('');
  const [webDesc, setWebDesc] = useState('');
  const [webSpeaker, setWebSpeaker] = useState(db.instructors[0]?.name || 'Rohan Deshmukh');
  const [webLevelId, setWebLevelId] = useState(db.levels[0]?.id || 'lvl-1');
  const [webDate, setWebDate] = useState('Dec 22, 2026 · 18:00 IST');

  // Workshop creation state
  const [wsTitle, setWsTitle] = useState('');
  const [wsSummary, setWsSummary] = useState('');
  const [wsLevelId, setWsLevelId] = useState(db.levels[0]?.id || 'lvl-1');

  // Quiz question state
  const [qzCourseId, setQzCourseId] = useState(db.courses[0]?.id || '');
  const [qzPrompt, setQzPrompt] = useState('');
  const [qzOpt0, setQzOpt0] = useState('');
  const [qzOpt1, setQzOpt1] = useState('');
  const [qzOpt2, setQzOpt2] = useState('');
  const [qzOpt3, setQzOpt3] = useState('');
  const [qzCorrect, setQzCorrect] = useState(0);

  // Product & Coupon state
  const [prdTitle, setPrdTitle] = useState('');
  const [prdCategory, setPrdCategory] = useState<'E-Book' | 'Resource Pack' | 'Merchandise'>('E-Book');
  const [prdPrice, setPrdPrice] = useState('25');
  const [cpnCode, setCpnCode] = useState('');
  const [cpnDiscount, setCpnDiscount] = useState('20');

  // Blog & Notification state
  const [blgTitle, setBlgTitle] = useState('');
  const [blgExcerpt, setBlgExcerpt] = useState('');
  const [blgContent, setBlgContent] = useState('');
  const [notifChannel, setNotifChannel] = useState<'email' | 'whatsapp'>('email');
  const [notifTemplate, setNotifTemplate] = useState('Course Enrollment Message');
  const [notifRecipient, setNotifRecipient] = useState('student.cohort@elevateacademy.example');
  const [notifBody, setNotifBody] = useState('Your course materials and schedule are ready.');

  // White-label settings state
  const [academyName, setAcademyName] = useState(db.settings.academyName);
  const [tagline, setTagline] = useState(db.settings.tagline);
  const [logoText, setLogoText] = useState(db.settings.logoText);
  const [primaryColor, setPrimaryColor] = useState(db.settings.primaryColor);
  const [secondaryColor, setSecondaryColor] = useState(db.settings.secondaryColor);
  const [contactEmail, setContactEmail] = useState(db.settings.contactEmail);
  const [footerNote, setFooterNote] = useState(db.settings.footerNote);
  const [customDomain, setCustomDomain] = useState(db.settings.customDomainPlaceholder);
  const [heroHeadline, setHeroHeadline] = useState(
    db.settings.landingSections.find((s) => s.sectionKey === 'hero')?.headline || ''
  );

  const students = useMemo(() => db.users.filter((u) => u.role === 'student'), [db.users]);

  if (!currentUser || currentUser.role !== 'super_admin') {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-8 text-center space-y-3">
          <h1 className="text-xl font-bold text-[#252821]">Super Admin Access Required</h1>
          <p className="text-sm text-[#77796F]">
            This workspace is restricted to Super Admin accounts. Use the demo login screen to switch to Dr. Kavita Kulkarni (Super Admin).
          </p>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="px-4 py-2 rounded-[6px] text-xs font-semibold text-white"
            style={{ backgroundColor: db.settings.primaryColor }}
          >
            Go to Demo Login
          </button>
        </div>
      </div>
    );
  }

  const navItems: Array<{ key: AdminTab; label: string; icon: React.ReactNode }> = [
    { key: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { key: 'students', label: 'Students', icon: <Users className="w-4 h-4" /> },
    { key: 'instructors', label: 'Instructors', icon: <GraduationCap className="w-4 h-4" /> },
    { key: 'courses', label: 'Courses', icon: <BookOpen className="w-4 h-4" /> },
    { key: 'levels', label: 'Learning Levels', icon: <Layers className="w-4 h-4" /> },
    { key: 'live_classes', label: 'Live Classes', icon: <Video className="w-4 h-4" /> },
    { key: 'webinars', label: 'Webinars', icon: <Calendar className="w-4 h-4" /> },
    { key: 'workshops', label: 'Workshops', icon: <Wrench className="w-4 h-4" /> },
    { key: 'quizzes', label: 'Quizzes', icon: <ClipboardCheck className="w-4 h-4" /> },
    { key: 'certificates', label: 'Certificates', icon: <Award className="w-4 h-4" /> },
    { key: 'community', label: 'Community', icon: <MessageSquare className="w-4 h-4" /> },
    { key: 'products', label: 'Products', icon: <ShoppingBag className="w-4 h-4" /> },
    { key: 'orders', label: 'Orders', icon: <FileText className="w-4 h-4" /> },
    { key: 'coupons', label: 'Coupons', icon: <Tag className="w-4 h-4" /> },
    { key: 'payments', label: 'Payments', icon: <CreditCard className="w-4 h-4" /> },
    { key: 'reports', label: 'Reports', icon: <BarChart3 className="w-4 h-4" /> },
    { key: 'settings', label: 'Settings', icon: <Palette className="w-4 h-4" /> },
  ];

  const totalRevenue = db.orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const avgCompletion =
    db.enrollments.length > 0
      ? (
          db.enrollments.reduce((acc, e) => acc + e.progressPercent, 0) / db.enrollments.length
        ).toFixed(1)
      : '0.0';

  const selectedQuickCourseModules = db.modules.filter((m) => m.courseId === lastCreatedCourseId);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Admin Sidebar */}
        <aside className="lg:col-span-3 bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-2.5 space-y-0.5">
          <div className="px-3 py-2 border-b border-[#E5E3DC] mb-1.5">
            <div className="text-xs font-bold text-[#252821]">{db.settings.academyName} Admin</div>
            <div className="text-[11px] text-[#77796F]">{currentUser.fullName}</div>
          </div>

          {navItems.map((item) => {
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-[6px] text-xs font-medium transition-colors ${
                  active ? 'text-white font-semibold' : 'text-[#252821] hover:bg-[#F7F6F2]'
                }`}
                style={active ? { backgroundColor: db.settings.primaryColor } : undefined}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Main Admin Workspace */}
        <main className="lg:col-span-9 space-y-6">
          <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#B87945]">
                Super Administration & White-Label Control
              </div>
              <h1 className="text-xl font-bold text-[#252821] capitalize">
                {tab.replace('_', ' ')}
              </h1>
            </div>
            <span className="text-xs px-3 py-1 rounded-[4px] bg-[#F7F6F2] border border-[#E5E3DC] text-[#77796F]">
              Standard Persistent Records · No Fabricated Metrics
            </span>
          </div>

          {tab === 'overview' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-4">
                  <div className="text-xs text-[#77796F]">Students</div>
                  <div className="text-2xl font-bold text-[#252821] mt-1">{students.length}</div>
                </div>
                <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-4">
                  <div className="text-xs text-[#77796F]">Published Courses</div>
                  <div className="text-2xl font-bold text-[#315C4B] mt-1">
                    {db.courses.filter((c) => c.isPublished).length} / {db.courses.length}
                  </div>
                </div>
                <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-4">
                  <div className="text-xs text-[#77796F]">Avg Enrollment Progress</div>
                  <div className="text-2xl font-bold text-[#252821] mt-1">{avgCompletion}%</div>
                </div>
                <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-4">
                  <div className="text-xs text-[#77796F]">Standard Demo Order Volume</div>
                  <div className="text-2xl font-bold text-[#B87945] mt-1">
                    ${totalRevenue.toFixed(2)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-5 space-y-3">
                  <h2 className="text-sm font-bold text-[#252821]">Recent Enrollments</h2>
                  {db.enrollments.map((enr) => {
                    const stu = db.users.find((u) => u.id === enr.studentId);
                    const crs = db.courses.find((c) => c.id === enr.courseId);
                    return (
                      <div
                        key={enr.id}
                        className="p-3 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="font-semibold text-[#252821]">{stu?.fullName || enr.studentId}</div>
                          <div className="text-[#77796F]">{crs?.title || enr.courseId}</div>
                        </div>
                        <span className="font-semibold text-[#315C4B]">{enr.progressPercent}%</span>
                      </div>
                    );
                  })}
                </div>

                <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-5 space-y-3">
                  <h2 className="text-sm font-bold text-[#252821]">Upcoming Webinars & Form Submissions</h2>
                  {db.webinars
                    .filter((w) => w.status === 'upcoming')
                    .map((w) => (
                      <div
                        key={w.id}
                        className="p-3 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] text-xs"
                      >
                        <div className="font-semibold text-[#252821]">{w.title}</div>
                        <div className="text-[#77796F]">{w.scheduledLabel}</div>
                      </div>
                    ))}
                  <div className="text-xs text-[#77796F] pt-1">
                    Stored form inquiries/registrations: <strong>{db.formSubmissions.length}</strong>
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'students' && (
            <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4">
              <h2 className="text-base font-bold text-[#252821]">
                Students & Learning Level Assignment
              </h2>
              <p className="text-xs text-[#77796F]">
                Assigning a learning level controls which level-restricted courses, webinars, and workshops the student can access.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E5E3DC] text-[#77796F]">
                      <th className="py-2.5 pr-3">Student</th>
                      <th className="py-2.5 px-3">Email</th>
                      <th className="py-2.5 px-3">Points</th>
                      <th className="py-2.5 pl-3">Assigned Level</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E3DC]">
                    {students.map((stu) => (
                      <tr key={stu.id}>
                        <td className="py-3 pr-3 font-semibold text-[#252821]">{stu.fullName}</td>
                        <td className="py-3 px-3 text-[#77796F]">{stu.email}</td>
                        <td className="py-3 px-3 font-medium">{stu.learningPoints} pts</td>
                        <td className="py-3 pl-3">
                          <select
                            value={stu.levelId || ''}
                            onChange={(e) =>
                              assignStudentLevel(stu.id, e.target.value ? e.target.value : null)
                            }
                            className="px-2.5 py-1.5 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] text-xs font-medium"
                          >
                            <option value="">Unassigned</option>
                            {db.levels.map((lvl) => (
                              <option key={lvl.id} value={lvl.id}>
                                Level {lvl.rank}: {lvl.name}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'instructors' && (
            <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4">
              <h2 className="text-base font-bold text-[#252821]">Instructors</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {db.instructors.map((inst) => (
                  <div key={inst.id} className="p-4 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] space-y-1">
                    <div className="text-sm font-bold text-[#252821]">{inst.name}</div>
                    <div className="text-xs text-[#315C4B] font-medium">
                      {inst.headline} · {inst.specialty} ({inst.yearsExperience} yrs)
                    </div>
                    <div className="text-xs text-[#77796F]">{inst.email}</div>
                    <p className="text-xs text-[#77796F] pt-1">{inst.bio}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'courses' && (
            <div className="space-y-6">
              {/* Create Course Form (Workflow 1) */}
              <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4">
                <h2 className="text-base font-bold text-[#252821]">Create New Course</h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!crsTitle.trim()) {
                      showToast('error', 'Course title is required.');
                      return;
                    }
                    const created = createCourse({
                      title: crsTitle.trim(),
                      subtitle:
                        crsSubtitle.trim() || 'Structured curriculum with modules and lessons.',
                      description:
                        crsDesc.trim() ||
                        'Created in Elevate Academy Standard course management workspace.',
                      category: crsCategory.trim() || 'Web Engineering',
                      levelId: crsLevelId,
                      instructorId: crsInstructorId,
                      thumbnailUrl: TRACK_GUIDES_LABS_IMG,
                      coverTone: 'forest',
                      price: Math.max(0, Number(crsPrice) || 0),
                      durationHours: 10,
                      isPublished: crsPublish,
                    });
                    setLastCreatedCourseId(created.id);
                    setCrsTitle('');
                    setCrsSubtitle('');
                    setCrsDesc('');
                  }}
                  className="space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#252821] mb-1">Course Title *</label>
                      <input
                        type="text"
                        value={crsTitle}
                        onChange={(e) => setCrsTitle(e.target.value)}
                        placeholder="e.g., TypeScript Fundamentals"
                        className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#252821] mb-1">Category</label>
                      <input
                        type="text"
                        value={crsCategory}
                        onChange={(e) => setCrsCategory(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#252821] mb-1">Learning Level</label>
                      <select
                        value={crsLevelId}
                        onChange={(e) => setCrsLevelId(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                      >
                        {db.levels.map((l) => (
                          <option key={l.id} value={l.id}>{l.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#252821] mb-1">Assign Instructor</label>
                      <select
                        value={crsInstructorId}
                        onChange={(e) => setCrsInstructorId(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                      >
                        {db.instructors.map((i) => (
                          <option key={i.id} value={i.id}>{i.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#252821] mb-1">Price (USD)</label>
                      <input
                        type="number"
                        min={0}
                        value={crsPrice}
                        onChange={(e) => setCrsPrice(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#252821] mb-1">Description</label>
                    <textarea
                      rows={2}
                      value={crsDesc}
                      onChange={(e) => setCrsDesc(e.target.value)}
                      placeholder="Course overview and learning outcomes"
                      className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-[#252821]">
                      <input
                        type="checkbox"
                        checked={crsPublish}
                        onChange={(e) => setCrsPublish(e.target.checked)}
                        className="accent-[#315C4B]"
                      />
                      <span>Publish immediately to catalog</span>
                    </label>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] text-xs font-semibold text-white"
                      style={{ backgroundColor: db.settings.primaryColor }}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Create Course</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Quick Add Module & Lesson to Selected Course */}
              <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#252821]">
                    Add Module & Lesson to Course
                  </h3>
                  <select
                    value={lastCreatedCourseId}
                    onChange={(e) => {
                      setLastCreatedCourseId(e.target.value);
                      const m = db.modules.find((mod) => mod.courseId === e.target.value);
                      setQuickLesModuleId(m?.id || '');
                    }}
                    className="px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                  >
                    {db.courses.map((c) => (
                      <option key={c.id} value={c.id}>{c.title}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!quickModTitle.trim() || !lastCreatedCourseId) return;
                      const createdMod = createModule({
                        courseId: lastCreatedCourseId,
                        title: quickModTitle.trim(),
                        summary: 'Added by admin',
                        sortOrder: selectedQuickCourseModules.length + 1,
                      });
                      setQuickLesModuleId(createdMod.id);
                      setQuickModTitle('');
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      value={quickModTitle}
                      onChange={(e) => setQuickModTitle(e.target.value)}
                      placeholder="New module title..."
                      className="flex-1 px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-[6px] border border-[#E5E3DC] bg-[#F7F6F2] text-xs font-semibold"
                    >
                      + Module
                    </button>
                  </form>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!quickLesTitle.trim() || !lastCreatedCourseId) return;
                      const modId =
                        quickLesModuleId || selectedQuickCourseModules[0]?.id || 'mod-html-css';
                      const order =
                        db.lessons.filter((l) => l.courseId === lastCreatedCourseId).length + 1;
                      createLesson({
                        courseId: lastCreatedCourseId,
                        moduleId: modId,
                        title: quickLesTitle.trim(),
                        description: 'Lesson added via course builder.',
                        videoUrl: SAMPLE_VIDEOS.htmlIntro,
                        durationSeconds: 480,
                        sortOrder: order,
                        resources: [],
                      });
                      setQuickLesTitle('');
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      value={quickLesTitle}
                      onChange={(e) => setQuickLesTitle(e.target.value)}
                      placeholder="New lesson title..."
                      className="flex-1 px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-[6px] text-xs font-semibold text-white"
                      style={{ backgroundColor: db.settings.primaryColor }}
                    >
                      + Lesson
                    </button>
                  </form>
                </div>
              </div>

              {/* Existing Courses Table */}
              <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-3">
                <h3 className="text-sm font-bold text-[#252821]">All Courses ({db.courses.length})</h3>
                <div className="space-y-2.5">
                  {db.courses.map((c) => {
                    const lvl = db.levels.find((l) => l.id === c.levelId);
                    const modCnt = db.modules.filter((m) => m.courseId === c.id).length;
                    const lesCnt = db.lessons.filter((l) => l.courseId === c.id).length;
                    return (
                      <div
                        key={c.id}
                        className="p-3.5 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <div className="font-bold text-[#252821]">
                            {c.title}{' '}
                            <span className="ml-1.5 px-2 py-0.5 rounded-[4px] bg-[#FFFFFF] border border-[#E5E3DC] text-[11px] font-medium">
                              {lvl?.name || 'Level'} · {modCnt}M · {lesCnt}L
                            </span>
                          </div>
                          <div className="text-[#77796F] mt-0.5">
                            ${c.price.toFixed(2)} · Status:{' '}
                            <strong className={c.isPublished ? 'text-[#397653]' : 'text-[#B87945]'}>
                              {c.isPublished ? 'Published' : 'Draft'}
                            </strong>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => updateCourse(c.id, { isPublished: !c.isPublished })}
                            className="px-2.5 py-1.5 rounded-[6px] border border-[#E5E3DC] bg-[#FFFFFF] font-semibold"
                          >
                            {c.isPublished ? 'Unpublish' : 'Publish'}
                          </button>
                          <Link
                            to={`/learn/${c.id}`}
                            className="px-2.5 py-1.5 rounded-[6px] border border-[#E5E3DC] bg-[#FFFFFF] font-semibold text-[#315C4B]"
                          >
                            Open
                          </Link>
                          <button
                            type="button"
                            onClick={() => deleteCourse(c.id)}
                            className="p-1.5 text-[#77796F] hover:text-[#B84A43]"
                            aria-label="Delete course"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'levels' && (
            <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-5">
              <h2 className="text-base font-bold text-[#252821]">Learning Levels</h2>

              <div className="space-y-2.5">
                {db.levels.map((l) => (
                  <div
                    key={l.id}
                    className="p-3.5 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-[#252821]">
                        Level {l.rank}: {l.name} ({l.code})
                      </div>
                      <div className="text-[#77796F]">{l.description}</div>
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!lvlName.trim()) return;
                  createLevel({
                    code: lvlCode.trim() || 'L4',
                    name: lvlName.trim(),
                    rank: Number(lvlRank) || db.levels.length + 1,
                    description: lvlDesc.trim() || 'Custom learning level.',
                  });
                  setLvlName('');
                  setLvlDesc('');
                }}
                className="p-4 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] space-y-3"
              >
                <div className="text-xs font-bold text-[#252821]">Add Learning Level</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={lvlCode}
                    onChange={(e) => setLvlCode(e.target.value)}
                    placeholder="Code (e.g., L4)"
                    className="px-3 py-1.5 text-xs bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px]"
                  />
                  <input
                    type="text"
                    value={lvlName}
                    onChange={(e) => setLvlName(e.target.value)}
                    placeholder="Level Name *"
                    className="px-3 py-1.5 text-xs bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px]"
                  />
                  <input
                    type="number"
                    value={lvlRank}
                    onChange={(e) => setLvlRank(e.target.value)}
                    placeholder="Rank"
                    className="px-3 py-1.5 text-xs bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px]"
                  />
                </div>
                <input
                  type="text"
                  value={lvlDesc}
                  onChange={(e) => setLvlDesc(e.target.value)}
                  placeholder="Level scope description"
                  className="w-full px-3 py-1.5 text-xs bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-[6px] text-xs font-semibold text-white"
                  style={{ backgroundColor: db.settings.primaryColor }}
                >
                  Create Learning Level
                </button>
              </form>
            </div>
          )}

          {(tab === 'webinars' || tab === 'live_classes') && (
            <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-5">
              <h2 className="text-base font-bold text-[#252821]">
                Webinars & Live Class Integration Placeholders
              </h2>
              <p className="text-xs text-[#77796F]">
                Zoom and Webinar.gg room links below are clearly labeled demo placeholders unless live API integrations are configured.
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!webTitle.trim()) return;
                  createWebinar({
                    title: webTitle.trim(),
                    description: webDesc.trim() || 'Live academy session.',
                    instructorName: webSpeaker,
                    levelId: webLevelId || null,
                    scheduledLabel: webDate.trim() || 'Upcoming Session',
                    durationMinutes: 60,
                    providerMode: 'demo_placeholder',
                    meetingUrl: 'https://example.org/demo-webinar-link',
                    status: 'upcoming',
                  });
                  setWebTitle('');
                  setWebDesc('');
                }}
                className="p-4 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] space-y-3"
              >
                <div className="text-xs font-bold text-[#252821]">Create Webinar</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={webTitle}
                    onChange={(e) => setWebTitle(e.target.value)}
                    placeholder="Webinar title *"
                    className="px-3 py-1.5 text-xs bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px]"
                  />
                  <input
                    type="text"
                    value={webDate}
                    onChange={(e) => setWebDate(e.target.value)}
                    placeholder="Scheduled date & time"
                    className="px-3 py-1.5 text-xs bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={webSpeaker}
                    onChange={(e) => setWebSpeaker(e.target.value)}
                    className="px-3 py-1.5 text-xs bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px]"
                  >
                    {db.instructors.map((i) => (
                      <option key={i.id} value={i.name}>{i.name}</option>
                    ))}
                  </select>
                  <select
                    value={webLevelId}
                    onChange={(e) => setWebLevelId(e.target.value)}
                    className="px-3 py-1.5 text-xs bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px]"
                  >
                    {db.levels.map((l) => (
                      <option key={l.id} value={l.id}>{l.name}</option>
                    ))}
                  </select>
                </div>
                <input
                  type="text"
                  value={webDesc}
                  onChange={(e) => setWebDesc(e.target.value)}
                  placeholder="Session agenda / description"
                  className="w-full px-3 py-1.5 text-xs bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-[6px] text-xs font-semibold text-white"
                  style={{ backgroundColor: db.settings.primaryColor }}
                >
                  Save Webinar
                </button>
              </form>

              <div className="space-y-2.5">
                {db.webinars.map((w) => (
                  <div
                    key={w.id}
                    className="p-3.5 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-[#252821]">{w.title}</div>
                      <div className="text-[#77796F]">
                        {w.scheduledLabel} · {w.instructorName} · Demo Integration Placeholder
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-[4px] bg-[#FFFFFF] border border-[#E5E3DC] capitalize">
                      {w.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'workshops' && (
            <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4">
              <h2 className="text-base font-bold text-[#252821]">Workshops</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!wsTitle.trim()) return;
                  createWorkshop({
                    title: wsTitle.trim(),
                    summary: wsSummary.trim() || 'Practical workshop session.',
                    instructorName: db.instructors[0]?.name || 'Rohan Deshmukh',
                    levelId: wsLevelId,
                    sessionLabel: 'Dec 26, 2026 · 14:00 IST',
                    imageUrl: TRACK_GUIDES_LABS_IMG,
                    seatsTotal: 25,
                  });
                  setWsTitle('');
                  setWsSummary('');
                }}
                className="flex flex-wrap gap-2"
              >
                <input
                  type="text"
                  value={wsTitle}
                  onChange={(e) => setWsTitle(e.target.value)}
                  placeholder="New workshop title..."
                  className="flex-1 min-w-[200px] px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                />
                <select
                  value={wsLevelId}
                  onChange={(e) => setWsLevelId(e.target.value)}
                  className="px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                >
                  {db.levels.map((l) => (
                    <option key={l.id} value={l.id}>{l.name}</option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-[6px] text-xs font-semibold text-white"
                  style={{ backgroundColor: db.settings.primaryColor }}
                >
                  Add Workshop
                </button>
              </form>
              <div className="space-y-2">
                {db.workshops.map((ws) => (
                  <div key={ws.id} className="p-3 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] text-xs flex justify-between">
                    <span className="font-semibold">{ws.title}</span>
                    <span className="text-[#77796F]">{ws.seatsTaken}/{ws.seatsTotal} seats</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'quizzes' && (
            <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4">
              <h2 className="text-base font-bold text-[#252821]">Quizzes & Questions</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!qzPrompt.trim() || !qzOpt0.trim() || !qzOpt1.trim() || !qzOpt2.trim() || !qzOpt3.trim()) {
                    showToast('error', 'Enter question and all 4 options.');
                    return;
                  }
                  createQuizWithQuestion(
                    { courseId: qzCourseId, title: 'Course Assessment', passingScore: 70 },
                    {
                      prompt: qzPrompt.trim(),
                      options: [qzOpt0.trim(), qzOpt1.trim(), qzOpt2.trim(), qzOpt3.trim()],
                      correctOptionIndex: qzCorrect,
                      explanation: 'Added by admin.',
                      sortOrder: db.quizQuestions.length + 1,
                    }
                  );
                  setQzPrompt('');
                  setQzOpt0('');
                  setQzOpt1('');
                  setQzOpt2('');
                  setQzOpt3('');
                }}
                className="space-y-3"
              >
                <select
                  value={qzCourseId}
                  onChange={(e) => setQzCourseId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                >
                  {db.courses.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
                <input
                  type="text"
                  value={qzPrompt}
                  onChange={(e) => setQzPrompt(e.target.value)}
                  placeholder="Question prompt *"
                  className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" value={qzOpt0} onChange={(e) => setQzOpt0(e.target.value)} placeholder="Option 1" className="px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]" />
                  <input type="text" value={qzOpt1} onChange={(e) => setQzOpt1(e.target.value)} placeholder="Option 2" className="px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]" />
                  <input type="text" value={qzOpt2} onChange={(e) => setQzOpt2(e.target.value)} placeholder="Option 3" className="px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]" />
                  <input type="text" value={qzOpt3} onChange={(e) => setQzOpt3(e.target.value)} placeholder="Option 4" className="px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]" />
                </div>
                <select
                  value={qzCorrect}
                  onChange={(e) => setQzCorrect(Number(e.target.value))}
                  className="px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                >
                  <option value={0}>Correct: Option 1</option>
                  <option value={1}>Correct: Option 2</option>
                  <option value={2}>Correct: Option 3</option>
                  <option value={3}>Correct: Option 4</option>
                </select>
                <button
                  type="submit"
                  className="block px-4 py-2 rounded-[6px] text-xs font-semibold text-white"
                  style={{ backgroundColor: db.settings.primaryColor }}
                >
                  Add Quiz Question
                </button>
              </form>
            </div>
          )}

          {tab === 'certificates' && (
            <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-3">
              <h2 className="text-base font-bold text-[#252821]">Issued Certificates ({db.certificates.length})</h2>
              {db.certificates.length === 0 ? (
                <p className="text-xs text-[#77796F]">No certificates issued yet.</p>
              ) : (
                db.certificates.map((cert) => (
                  <div
                    key={cert.id}
                    className="p-3.5 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-[#252821]">{cert.studentName} — {cert.courseTitle}</div>
                      <div className="text-[#77796F]">ID: {cert.certificateCode} · {cert.issuedAt}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => downloadCertificateDocument(cert, db.settings)}
                      className="px-3 py-1.5 rounded-[6px] border border-[#E5E3DC] bg-[#FFFFFF] font-semibold"
                    >
                      Download
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'community' && (
            <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-3">
              <h2 className="text-base font-bold text-[#252821]">Community Threads ({db.communityPosts.length})</h2>
              {db.communityPosts.map((p) => (
                <div key={p.id} className="p-3.5 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] text-xs space-y-1">
                  <div className="font-bold text-[#252821]">{p.title}</div>
                  <div className="text-[#77796F]">By {p.authorName} · {p.topicCategory}</div>
                  <p className="text-[#252821]">{p.body}</p>
                </div>
              ))}
            </div>
          )}

          {tab === 'products' && (
            <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4">
              <h2 className="text-base font-bold text-[#252821]">Store Products</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!prdTitle.trim()) return;
                  createProduct({
                    title: prdTitle.trim(),
                    category: prdCategory,
                    description: 'Demo store item added in Standard.',
                    price: Math.max(1, Number(prdPrice) || 19),
                    imageUrl: TRACK_GUIDES_LABS_IMG,
                    fulfillmentNote: 'Demo record only.',
                    isDemoRecord: true,
                  });
                  setPrdTitle('');
                }}
                className="flex flex-wrap gap-2"
              >
                <input
                  type="text"
                  value={prdTitle}
                  onChange={(e) => setPrdTitle(e.target.value)}
                  placeholder="Product title..."
                  className="flex-1 min-w-[180px] px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                />
                <select
                  value={prdCategory}
                  onChange={(e) => setPrdCategory(e.target.value as 'E-Book' | 'Resource Pack' | 'Merchandise')}
                  className="px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                >
                  <option value="E-Book">E-Book</option>
                  <option value="Resource Pack">Resource Pack</option>
                  <option value="Merchandise">Merchandise</option>
                </select>
                <input
                  type="number"
                  value={prdPrice}
                  onChange={(e) => setPrdPrice(e.target.value)}
                  className="w-24 px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                />
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-[6px] text-xs font-semibold text-white"
                  style={{ backgroundColor: db.settings.primaryColor }}
                >
                  Add Product
                </button>
              </form>
              <div className="space-y-2">
                {db.products.map((pr) => (
                  <div key={pr.id} className="p-3 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] text-xs flex justify-between">
                    <span className="font-semibold">{pr.title} ({pr.category})</span>
                    <span className="font-bold">${pr.price.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'coupons' && (
            <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4">
              <h2 className="text-base font-bold text-[#252821]">Coupon Codes</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!cpnCode.trim()) return;
                  createCoupon({
                    code: cpnCode.trim().toUpperCase(),
                    discountPercent: Math.min(80, Math.max(5, Number(cpnDiscount) || 10)),
                    active: true,
                    expiresLabel: 'Standard Demo Coupon',
                  });
                  setCpnCode('');
                }}
                className="flex flex-wrap gap-2"
              >
                <input
                  type="text"
                  value={cpnCode}
                  onChange={(e) => setCpnCode(e.target.value)}
                  placeholder="Code (e.g., SAVE20)"
                  className="px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                />
                <input
                  type="number"
                  value={cpnDiscount}
                  onChange={(e) => setCpnDiscount(e.target.value)}
                  className="w-24 px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                />
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-[6px] text-xs font-semibold text-white"
                  style={{ backgroundColor: db.settings.primaryColor }}
                >
                  Create Coupon
                </button>
              </form>
              <div className="space-y-2">
                {db.coupons.map((c) => (
                  <div key={c.id} className="p-3 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] text-xs flex justify-between">
                    <span className="font-bold">{c.code}</span>
                    <span>{c.discountPercent}% off · {c.expiresLabel}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(tab === 'orders' || tab === 'payments') && (
            <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-3">
              <h2 className="text-base font-bold text-[#252821]">
                Orders & Simulated Checkout Ledger ({db.orders.length})
              </h2>
              {db.orders.map((o) => (
                <div
                  key={o.id}
                  className="p-3.5 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-bold text-[#252821]">
                      {o.orderNumber} — {o.itemTitle}
                    </div>
                    <div className="text-[#77796F]">
                      {o.userName} · {o.createdAt} · Mode: {o.paymentMode}
                    </div>
                  </div>
                  <div className="font-bold text-[#315C4B]">${o.totalAmount.toFixed(2)}</div>
                </div>
              ))}
            </div>
          )}

          {tab === 'reports' && (
            <div className="space-y-6">
              <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4">
                <h2 className="text-base font-bold text-[#252821]">
                  Reports & Stored Standard Analytics
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC]">
                    <div className="text-[#77796F]">Enrollments</div>
                    <div className="text-lg font-bold">{db.enrollments.length}</div>
                  </div>
                  <div className="p-3 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC]">
                    <div className="text-[#77796F]">Quiz Attempts</div>
                    <div className="text-lg font-bold">{db.quizAttempts.length}</div>
                  </div>
                  <div className="p-3 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC]">
                    <div className="text-[#77796F]">Webinar Regs</div>
                    <div className="text-lg font-bold">{db.webinarRegistrations.length}</div>
                  </div>
                  <div className="p-3 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC]">
                    <div className="text-[#77796F]">Certificates</div>
                    <div className="text-lg font-bold">{db.certificates.length}</div>
                  </div>
                </div>

                {/* Simple SVG Bar Chart of Course Completion */}
                <div className="pt-2">
                  <div className="text-xs font-bold text-[#252821] mb-2">
                    Enrollment Completion Progress (%)
                  </div>
                  <svg viewBox="0 0 500 130" className="w-full h-32 bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]">
                    {db.enrollments.map((enr, idx) => {
                      const stu = db.users.find((u) => u.id === enr.studentId)?.fullName.split(' ')[0] || 'Stu';
                      const barW = Math.max(4, (enr.progressPercent / 100) * 320);
                      const y = 22 + idx * 34;
                      return (
                        <g key={enr.id}>
                          <text x="14" y={y + 13} fontSize="11" fill="#252821">{stu}</text>
                          <rect x="95" y={y} width={barW} height="18" rx="3" fill={db.settings.primaryColor} />
                          <text x={102 + barW} y={y + 13} fontSize="11" fill="#77796F">{enr.progressPercent}%</text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>

              {/* Stored Public Form Submissions & Blog Publishing */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-5 space-y-3">
                  <h3 className="text-sm font-bold text-[#252821]">
                    Form Submissions ({db.formSubmissions.length})
                  </h3>
                  {db.formSubmissions.map((f) => (
                    <div key={f.id} className="p-3 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] text-xs space-y-1">
                      <div className="font-bold text-[#252821]">
                        {f.fullName} ({f.formType}) · {f.topic}
                      </div>
                      <div className="text-[#77796F]">{f.email} · {f.createdAt}</div>
                      <p className="text-[#252821]">{f.message}</p>
                    </div>
                  ))}
                </div>

                <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-5 space-y-3">
                  <h3 className="text-sm font-bold text-[#252821]">Publish Blog Article</h3>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!blgTitle.trim() || !blgContent.trim()) return;
                      createBlogPost({
                        title: blgTitle.trim(),
                        excerpt: blgExcerpt.trim() || blgContent.trim().slice(0, 110),
                        content: blgContent.trim(),
                        authorName: currentUser.fullName,
                        category: 'Academy Notes',
                        publishedAt: 'Dec 02, 2026',
                      });
                      setBlgTitle('');
                      setBlgExcerpt('');
                      setBlgContent('');
                    }}
                    className="space-y-2.5"
                  >
                    <input
                      type="text"
                      value={blgTitle}
                      onChange={(e) => setBlgTitle(e.target.value)}
                      placeholder="Article title *"
                      className="w-full px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                    />
                    <input
                      type="text"
                      value={blgExcerpt}
                      onChange={(e) => setBlgExcerpt(e.target.value)}
                      placeholder="Short excerpt"
                      className="w-full px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                    />
                    <textarea
                      rows={3}
                      value={blgContent}
                      onChange={(e) => setBlgContent(e.target.value)}
                      placeholder="Article body *"
                      className="w-full px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                    />
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-[6px] text-xs font-semibold text-white"
                      style={{ backgroundColor: db.settings.primaryColor }}
                    >
                      Publish Article
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {tab === 'settings' && (
            <div className="space-y-6">
              {/* White-Label Branding & Domain Settings */}
              <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4">
                <h2 className="text-base font-bold text-[#252821]">
                  White-Label Branding, Landing Hero & Automation
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#252821] mb-1">Academy Name</label>
                    <input
                      type="text"
                      value={academyName}
                      onChange={(e) => setAcademyName(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#252821] mb-1">Logo Badge Text</label>
                    <input
                      type="text"
                      value={logoText}
                      onChange={(e) => setLogoText(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#252821] mb-1">Contact Email</label>
                    <input
                      type="text"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#252821] mb-1">Primary Brand Color</label>
                    <input
                      type="text"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#252821] mb-1">Secondary Accent Color</label>
                    <input
                      type="text"
                      value={secondaryColor}
                      onChange={(e) => setSecondaryColor(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#252821] mb-1">Tagline</label>
                  <input
                    type="text"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#252821] mb-1">Homepage Hero Headline</label>
                  <input
                    type="text"
                    value={heroHeadline}
                    onChange={(e) => setHeroHeadline(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#252821] mb-1">Footer Note</label>
                    <input
                      type="text"
                      value={footerNote}
                      onChange={(e) => setFooterNote(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#252821] mb-1">Custom Domain Placeholder</label>
                    <input
                      type="text"
                      value={customDomain}
                      onChange={(e) => setCustomDomain(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                    />
                  </div>
                </div>

                <div className="p-3 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] text-xs text-[#77796F]">
                  <strong>Architecture Notes:</strong> {db.settings.drmBoundaryNote} Native iOS/Android/desktop apps are not delivered in this web Standard; architecture is structured for future white-label client deployment.
                </div>

                <button
                  type="button"
                  onClick={() => {
                    updatePlatformSettings({
                      academyName,
                      tagline,
                      logoText,
                      primaryColor,
                      secondaryColor,
                      contactEmail,
                      footerNote,
                      customDomainPlaceholder: customDomain,
                    });
                    const existingHero = db.settings.landingSections.find((s) => s.sectionKey === 'hero');
                    if (existingHero) {
                      updateLandingSection('hero', {
                        headline: heroHeadline,
                        subheadline: existingHero.subheadline,
                        ctaLabel: existingHero.ctaLabel,
                      });
                    }
                  }}
                  className="px-4 py-2 rounded-[6px] text-xs font-semibold text-white"
                  style={{ backgroundColor: primaryColor }}
                >
                  Save White-Label Settings
                </button>
              </div>

              {/* Communication & Automation Placeholders */}
              <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4">
                <div className="flex items-center gap-2 text-base font-bold text-[#252821]">
                  <Mail className="w-4 h-4 text-[#315C4B]" />
                  <h2>Communication & Automation Placeholders</h2>
                </div>
                <p className="text-xs text-[#77796F]">
                  Placeholder interface for Email providers, WhatsApp Business API, and CRM webhooks. Marked as Standard log until external credentials are connected.
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendNotification({
                      channel: notifChannel,
                      templateName: notifTemplate,
                      recipientLabel: notifRecipient,
                      messagePreview: notifBody,
                    });
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                >
                  <select
                    value={notifChannel}
                    onChange={(e) => setNotifChannel(e.target.value as 'email' | 'whatsapp')}
                    className="px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                  >
                    <option value="email">Email Notification (Placeholder)</option>
                    <option value="whatsapp">WhatsApp Business API (Placeholder)</option>
                  </select>
                  <select
                    value={notifTemplate}
                    onChange={(e) => setNotifTemplate(e.target.value)}
                    className="px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                  >
                    <option value="Course Enrollment Message">Course Enrollment Message</option>
                    <option value="Webinar Reminder">Webinar Reminder</option>
                    <option value="Payment Confirmation">Payment Confirmation</option>
                    <option value="Learning Reminder">Learning Reminder</option>
                  </select>
                  <input
                    type="text"
                    value={notifRecipient}
                    onChange={(e) => setNotifRecipient(e.target.value)}
                    className="px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                  />
                  <input
                    type="text"
                    value={notifBody}
                    onChange={(e) => setNotifBody(e.target.value)}
                    className="px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-2 w-fit px-4 py-2 rounded-[6px] text-xs font-semibold text-white"
                    style={{ backgroundColor: db.settings.primaryColor }}
                  >
                    Log Automation Dispatch
                  </button>
                </form>

                <div className="space-y-2 pt-2">
                  {db.notifications.slice(0, 6).map((n) => (
                    <div key={n.id} className="p-3 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] text-xs">
                      <div className="font-bold text-[#252821]">
                        [{n.channel.toUpperCase()}] {n.templateName} → {n.recipientLabel}
                      </div>
                      <div className="text-[#77796F]">{n.messagePreview} · {n.providerStatus}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
