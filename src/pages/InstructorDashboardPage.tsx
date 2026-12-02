import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Calendar, ClipboardCheck, Layers, Plus, Trash2, Users } from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { SAMPLE_VIDEOS } from '../data/seedData';

export const InstructorDashboardPage: React.FC = () => {
  const {
    db,
    currentUser,
    createModule,
    deleteModule,
    createLesson,
    deleteLesson,
    createQuizWithQuestion,
    createWebinar,
    showToast,
  } = useLms();
  const navigate = useNavigate();

  const [modCourseId, setModCourseId] = useState(db.courses[0]?.id || '');
  const [modTitle, setModTitle] = useState('');
  const [modSummary, setModSummary] = useState('');

  const [lesCourseId, setLesCourseId] = useState(db.courses[0]?.id || '');
  const [lesModuleId, setLesModuleId] = useState(db.modules[0]?.id || '');
  const [lesTitle, setLesTitle] = useState('');
  const [lesDesc, setLesDesc] = useState('');
  const [lesVideo, setLesVideo] = useState(SAMPLE_VIDEOS.htmlIntro);

  const [qzCourseId, setQzCourseId] = useState(db.courses[0]?.id || '');
  const [qzTitle, setQzTitle] = useState('Module Checkpoint Quiz');
  const [qPrompt, setQPrompt] = useState('');
  const [opt0, setOpt0] = useState('');
  const [opt1, setOpt1] = useState('');
  const [opt2, setOpt2] = useState('');
  const [opt3, setOpt3] = useState('');
  const [correctIdx, setCorrectIdx] = useState(0);

  const [webTitle, setWebTitle] = useState('');
  const [webSchedule, setWebSchedule] = useState('Dec 20, 2026 · 17:00 IST');
  const [webLevelId, setWebLevelId] = useState(db.levels[0]?.id || '');

  const instructorRecord = useMemo(
    () => db.instructors.find((i) => i.profileId === currentUser?.id) || db.instructors[0],
    [db.instructors, currentUser?.id]
  );

  const assignedCourses = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'super_admin') return db.courses;
    const mine = db.courses.filter((c) => c.instructorId === instructorRecord?.id);
    return mine.length > 0 ? mine : db.courses;
  }, [db.courses, currentUser, instructorRecord]);

  if (!currentUser || (currentUser.role !== 'instructor' && currentUser.role !== 'super_admin')) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-8 text-center space-y-3">
          <h1 className="text-xl font-bold text-[#252821]">Instructor Access Required</h1>
          <p className="text-sm text-[#77796F]">
            Sign in with an Instructor or Super Admin account to manage assigned courses, lessons, quizzes, and webinars.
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#B87945]">
            Instructor Workspace
          </div>
          <h1 className="text-2xl font-bold text-[#252821] mt-0.5">
            Welcome, {currentUser.fullName}
          </h1>
          <p className="text-xs text-[#77796F] mt-1">
            Manage modules, sequential lessons, quizzes, and live webinars across your assigned courses.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <div className="px-3.5 py-2 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC]">
            <div className="text-[#77796F]">Assigned Courses</div>
            <div className="text-base font-bold text-[#252821]">{assignedCourses.length}</div>
          </div>
          <div className="px-3.5 py-2 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC]">
            <div className="text-[#77796F]">Total Enrollments</div>
            <div className="text-base font-bold text-[#315C4B]">{db.enrollments.length}</div>
          </div>
        </div>
      </div>

      {/* Assigned Courses & Student Progress */}
      <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4">
        <div className="flex items-center gap-2 text-base font-bold text-[#252821]">
          <BookOpen className="w-4 h-4 text-[#315C4B]" />
          <h2>Assigned Courses & Enrolled Student Progress</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {assignedCourses.map((crs) => {
            const crsEnrollments = db.enrollments.filter((e) => e.courseId === crs.id);
            const crsLessons = db.lessons.filter((l) => l.courseId === crs.id);
            return (
              <div key={crs.id} className="p-4 rounded-[6px] bg-[#F7F6F2] border border-[#E5E3DC] space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-bold text-[#252821]">{crs.title}</div>
                  <Link
                    to={`/learn/${crs.id}`}
                    className="text-xs font-semibold text-[#315C4B] hover:underline"
                  >
                    Preview Player →
                  </Link>
                </div>
                <div className="text-xs text-[#77796F]">
                  {crsLessons.length} lessons · {crsEnrollments.length} enrolled students
                </div>
                <div className="space-y-1 pt-1">
                  {crsEnrollments.map((enr) => {
                    const stu = db.users.find((u) => u.id === enr.studentId);
                    return (
                      <div
                        key={enr.id}
                        className="px-2.5 py-1.5 rounded-[4px] bg-[#FFFFFF] border border-[#E5E3DC] flex items-center justify-between text-xs"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="w-3 h-3 text-[#77796F]" />
                          {stu?.fullName || enr.studentId}
                        </span>
                        <span className="font-semibold text-[#315C4B]">{enr.progressPercent}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Module & Add Sequential Lesson */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4">
          <div className="flex items-center gap-2 text-base font-bold text-[#252821]">
            <Layers className="w-4 h-4 text-[#315C4B]" />
            <h2>Create Course Module</h2>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!modTitle.trim() || !modCourseId) return;
              const existingMods = db.modules.filter((m) => m.courseId === modCourseId);
              const created = createModule({
                courseId: modCourseId,
                title: modTitle.trim(),
                summary: modSummary.trim(),
                sortOrder: existingMods.length + 1,
              });
              setLesCourseId(modCourseId);
              setLesModuleId(created.id);
              setModTitle('');
              setModSummary('');
            }}
            className="space-y-3"
          >
            <div>
              <label className="block text-xs font-semibold text-[#252821] mb-1">Course</label>
              <select
                value={modCourseId}
                onChange={(e) => setModCourseId(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
              >
                {assignedCourses.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252821] mb-1">Module Title *</label>
              <input
                type="text"
                value={modTitle}
                onChange={(e) => setModTitle(e.target.value)}
                placeholder="e.g., Module 4: State Management & Routing"
                className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252821] mb-1">Summary</label>
              <input
                type="text"
                value={modSummary}
                onChange={(e) => setModSummary(e.target.value)}
                placeholder="Brief learning goal for this module"
                className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] text-xs font-semibold text-white"
              style={{ backgroundColor: db.settings.primaryColor }}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Module</span>
            </button>
          </form>

          <div className="pt-3 border-t border-[#E5E3DC] space-y-1.5 max-h-48 overflow-y-auto">
            {db.modules
              .filter((m) => m.courseId === modCourseId)
              .map((m) => (
                <div
                  key={m.id}
                  className="px-3 py-2 rounded-[4px] bg-[#F7F6F2] flex items-center justify-between text-xs"
                >
                  <span className="font-medium text-[#252821]">{m.title}</span>
                  <button
                    type="button"
                    onClick={() => deleteModule(m.id)}
                    className="text-[#77796F] hover:text-[#B84A43]"
                    aria-label="Delete module"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
          </div>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4">
          <div className="flex items-center gap-2 text-base font-bold text-[#252821]">
            <Plus className="w-4 h-4 text-[#B87945]" />
            <h2>Add Sequential Lesson</h2>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!lesTitle.trim() || !lesCourseId) return;
              const targetModId =
                lesModuleId ||
                db.modules.find((m) => m.courseId === lesCourseId)?.id ||
                'mod-html-css';
              const nextOrder =
                db.lessons.filter((l) => l.courseId === lesCourseId).length + 1;
              createLesson({
                courseId: lesCourseId,
                moduleId: targetModId,
                title: lesTitle.trim(),
                description:
                  lesDesc.trim() || 'Structured lesson video and study overview.',
                videoUrl: lesVideo.trim() || SAMPLE_VIDEOS.htmlIntro,
                durationSeconds: 540,
                sortOrder: nextOrder,
                resources: [
                  {
                    id: `res-${Date.now()}`,
                    title: `${lesTitle.trim()} — Lesson Notes`,
                    fileType: 'PDF',
                    sizeLabel: '350 KB',
                    summaryText: `Reference notes for ${lesTitle.trim()}.`,
                  },
                ],
              });
              setLesTitle('');
              setLesDesc('');
            }}
            className="space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#252821] mb-1">Course</label>
                <select
                  value={lesCourseId}
                  onChange={(e) => {
                    setLesCourseId(e.target.value);
                    const firstMod = db.modules.find((m) => m.courseId === e.target.value);
                    if (firstMod) setLesModuleId(firstMod.id);
                  }}
                  className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                >
                  {assignedCourses.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#252821] mb-1">Module</label>
                <select
                  value={lesModuleId}
                  onChange={(e) => setLesModuleId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                >
                  {db.modules
                    .filter((m) => m.courseId === lesCourseId)
                    .map((m) => (
                      <option key={m.id} value={m.id}>{m.title}</option>
                    ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#252821] mb-1">Lesson Title *</label>
              <input
                type="text"
                value={lesTitle}
                onChange={(e) => setLesTitle(e.target.value)}
                placeholder="e.g., Custom Hooks & Composition"
                className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#252821] mb-1">Lesson Description</label>
              <input
                type="text"
                value={lesDesc}
                onChange={(e) => setLesDesc(e.target.value)}
                placeholder="What learners practice in this lesson"
                className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#252821] mb-1">Video Stream URL</label>
              <input
                type="text"
                value={lesVideo}
                onChange={(e) => setLesVideo(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
              />
            </div>

            <button
              type="submit"
              className="px-4 py-2 rounded-[6px] text-xs font-semibold text-white"
              style={{ backgroundColor: db.settings.primaryColor }}
            >
              Add Lesson to Sequence
            </button>
          </form>

          <div className="pt-3 border-t border-[#E5E3DC] space-y-1 max-h-40 overflow-y-auto">
            {db.lessons
              .filter((l) => l.courseId === lesCourseId)
              .sort((a, b) => a.sortOrder - b.sortOrder)
              .map((l) => (
                <div
                  key={l.id}
                  className="px-3 py-1.5 rounded-[4px] bg-[#F7F6F2] flex items-center justify-between text-xs"
                >
                  <span>
                    {l.sortOrder}. {l.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteLesson(l.id)}
                    className="text-[#77796F] hover:text-[#B84A43]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Create Quiz Question & Schedule Webinar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4">
          <div className="flex items-center gap-2 text-base font-bold text-[#252821]">
            <ClipboardCheck className="w-4 h-4 text-[#315C4B]" />
            <h2>Add Multiple-Choice Quiz Question</h2>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!qPrompt.trim() || !opt0.trim() || !opt1.trim() || !opt2.trim() || !opt3.trim()) {
                showToast('error', 'Please fill the question prompt and all 4 options.');
                return;
              }
              createQuizWithQuestion(
                {
                  courseId: qzCourseId,
                  title: qzTitle.trim() || 'Course Assessment',
                  passingScore: 70,
                },
                {
                  prompt: qPrompt.trim(),
                  options: [opt0.trim(), opt1.trim(), opt2.trim(), opt3.trim()],
                  correctOptionIndex: correctIdx,
                  explanation: 'Instructor-added assessment question.',
                  sortOrder: db.quizQuestions.length + 1,
                }
              );
              setQPrompt('');
              setOpt0('');
              setOpt1('');
              setOpt2('');
              setOpt3('');
            }}
            className="space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#252821] mb-1">Course</label>
                <select
                  value={qzCourseId}
                  onChange={(e) => setQzCourseId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                >
                  {assignedCourses.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#252821] mb-1">Quiz Title</label>
                <input
                  type="text"
                  value={qzTitle}
                  onChange={(e) => setQzTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#252821] mb-1">Question Prompt *</label>
              <input
                type="text"
                value={qPrompt}
                onChange={(e) => setQPrompt(e.target.value)}
                placeholder="Enter multiple-choice question"
                className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={opt0}
                onChange={(e) => setOpt0(e.target.value)}
                placeholder="Option 1"
                className="px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
              />
              <input
                type="text"
                value={opt1}
                onChange={(e) => setOpt1(e.target.value)}
                placeholder="Option 2"
                className="px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
              />
              <input
                type="text"
                value={opt2}
                onChange={(e) => setOpt2(e.target.value)}
                placeholder="Option 3"
                className="px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
              />
              <input
                type="text"
                value={opt3}
                onChange={(e) => setOpt3(e.target.value)}
                placeholder="Option 4"
                className="px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#252821] mb-1">Correct Option</label>
              <select
                value={correctIdx}
                onChange={(e) => setCorrectIdx(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
              >
                <option value={0}>Option 1</option>
                <option value={1}>Option 2</option>
                <option value={2}>Option 3</option>
                <option value={3}>Option 4</option>
              </select>
            </div>

            <button
              type="submit"
              className="px-4 py-2 rounded-[6px] text-xs font-semibold text-white"
              style={{ backgroundColor: db.settings.primaryColor }}
            >
              Save Quiz Question
            </button>
          </form>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5E3DC] rounded-[6px] p-6 space-y-4">
          <div className="flex items-center gap-2 text-base font-bold text-[#252821]">
            <Calendar className="w-4 h-4 text-[#B87945]" />
            <h2>Schedule Webinar Session</h2>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!webTitle.trim()) return;
              createWebinar({
                title: webTitle.trim(),
                description: 'Faculty live session and Q&A.',
                instructorName: currentUser.fullName,
                levelId: webLevelId || null,
                scheduledLabel: webSchedule.trim() || 'Upcoming Session',
                durationMinutes: 60,
                providerMode: 'demo_placeholder',
                meetingUrl: 'https://example.org/demo-webinar-room',
                status: 'upcoming',
              });
              setWebTitle('');
            }}
            className="space-y-3"
          >
            <div>
              <label className="block text-xs font-semibold text-[#252821] mb-1">Webinar Title *</label>
              <input
                type="text"
                value={webTitle}
                onChange={(e) => setWebTitle(e.target.value)}
                placeholder="e.g., Live Code Review & Debugging Clinic"
                className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#252821] mb-1">Schedule</label>
                <input
                  type="text"
                  value={webSchedule}
                  onChange={(e) => setWebSchedule(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#252821] mb-1">Target Level</label>
                <select
                  value={webLevelId}
                  onChange={(e) => setWebLevelId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#E5E3DC] rounded-[6px]"
                >
                  {db.levels.map((l) => (
                    <option key={l.id} value={l.id}>{l.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-[6px] text-xs font-semibold text-white"
              style={{ backgroundColor: db.settings.primaryColor }}
            >
              Publish Webinar
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
