import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  PlayCircle,
  ShoppingBag,
  Users,
} from 'lucide-react';
import { useLms } from '../context/LmsContext';
import {
  HERO_LEARNING_DESK_IMG,
  TRACK_DATA_ML_IMG,
  TRACK_ENGINEERING_IMG,
  TRACK_GUIDES_LABS_IMG,
} from '../utils/visualAssets';

const FAQ_ITEMS = [
  {
    q: 'How are courses organized across Beginner, Intermediate, and Advanced levels?',
    a: 'Courses, workshops, and live sessions map to structured learning levels so students focus on topics matching their current skill level and advance smoothly.',
  },
  {
    q: 'How does sequential lesson progression work in the video player?',
    a: 'Each lesson in a course sequence unlocks once the prior lesson is completed at the 90% completion mark, helping learners build concepts in order.',
  },
  {
    q: 'Can I earn and download a certificate after finishing a course?',
    a: 'Yes. Completing all required lessons and passing the course assessment unlocks a certificate with a unique certificate ID that can be printed or downloaded.',
  },
  {
    q: 'Can I browse digital handbooks and study resources alongside courses?',
    a: 'Yes. The Digital Store includes e-books, study packs, and academy items with cart support and promotional coupon codes.',
  },
];

export const HomePage: React.FC = () => {
  const { db, addToCart } = useLms();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const heroSection =
    db.settings.landingSections.find((s) => s.sectionKey === 'hero') || db.settings.landingSections[0];
  const processSection =
    db.settings.landingSections.find((s) => s.sectionKey === 'process') || db.settings.landingSections[1];

  const publishedCourses = db.courses.filter((c) => c.isPublished);
  const featuredCourse = publishedCourses.find((c) => c.featured) || publishedCourses[0];
  const supportingCourses = publishedCourses.filter((c) => c.id !== featuredCourse?.id).slice(0, 5);
  const upcomingWebinars = db.webinars.filter((w) => w.status === 'upcoming');

  const quickCategories = [
    'Web Engineering',
    'Data Science',
    'Machine Learning',
    'Cloud Computing',
    'Java Engineering',
    'Product Design',
  ];

  const journeySteps = [
    {
      num: '01',
      title: 'Choose Your Track & Level',
      desc: 'Select a course or cohort aligned with Beginner, Intermediate, or Advanced readiness.',
      tone: 'bg-[#E8F0ED] text-[#214E42]',
    },
    {
      num: '02',
      title: 'Follow Sequential Lessons',
      desc: 'Watch focused video lessons, use attached notes, and unlock each next lesson in sequence.',
      tone: 'bg-[#FDF6E4] text-[#252720]',
    },
    {
      num: '03',
      title: 'Join Live Classes & Labs',
      desc: 'Attend scheduled webinars and practical workshops to apply concepts with instructors.',
      tone: 'bg-[#EAF4F8] text-[#214E42]',
    },
    {
      num: '04',
      title: 'Pass Quiz & Earn Certificate',
      desc: 'Complete the course quiz and claim a certificate carrying your unique certificate ID.',
      tone: 'bg-[#FDECE7] text-[#252720]',
    },
  ];

  return (
    <div className="bg-[#FAF8F3] text-[#252720]">
      <section className="bg-[#FAF8F3] border-b border-[#E4E0D5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[4px] bg-[#FDF6E4] border border-[#F2C66D] text-[#252720] text-xs font-semibold">
                <Compass className="w-3.5 h-3.5 text-[#214E42]" strokeWidth={1.8} />
                <span>Structured Courses · Live Classes · Verified Certificates</span>
              </div>

              <h1 className="text-4xl sm:text-5xl font-bold text-[#252720] leading-[1.12]">
                {heroSection?.headline || 'Make your next big skill your strongest one.'}
              </h1>

              <p className="text-base sm:text-[17px] text-[#5E6258] max-w-xl leading-relaxed">
                {heroSection?.subheadline ||
                  'Learn practical skills through structured courses, expert-led sessions and a learning experience designed to move you forward.'}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/courses"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-[6px] bg-[#F0785A] hover:bg-[#DF6446] text-white text-sm font-semibold transition-colors"
                >
                  <span>{heroSection?.ctaLabel || 'Explore Courses'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-[6px] bg-[#214E42] hover:bg-[#183A31] text-white text-sm font-semibold transition-colors"
                >
                  <span>Start Learning</span>
                </Link>
              </div>

              <div className="pt-3 border-t border-[#E4E0D5]">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5E6258] mb-2">
                  Explore Categories
                </div>
                <div className="flex flex-wrap gap-2">
                  {quickCategories.map((cat) => (
                    <Link
                      key={cat}
                      to={`/courses?category=${encodeURIComponent(cat)}`}
                      className="px-3 py-1 rounded-[4px] bg-[#FFFFFF] border border-[#E4E0D5] hover:border-[#214E42] text-xs font-medium text-[#252720] transition-colors"
                    >
                      {cat}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 relative">
              <div className="rounded-[10px] overflow-hidden border border-[#E4E0D5] bg-[#FFFFFF]">
                <img
                  src={HERO_LEARNING_DESK_IMG}
                  alt="Student studying on a laptop with structured lessons"
                  className="w-full h-[360px] sm:h-[420px] object-cover transition-transform duration-300 hover:scale-[1.015]"
                />
              </div>

              {upcomingWebinars[0] && (
                <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-5 sm:left-5 bg-[#FDF6E4] border border-[#252720]/15 rounded-[8px] p-4 max-w-xs">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#214E42]">
                    <Calendar className="w-3.5 h-3.5 text-[#F0785A]" />
                    <span>Next Live Class</span>
                  </div>
                  <div className="text-xs font-bold text-[#252720] mt-1 line-clamp-1">
                    {upcomingWebinars[0].title}
                  </div>
                  <div className="text-[11px] text-[#5E6258] mt-0.5">
                    {upcomingWebinars[0].scheduledLabel} · {upcomingWebinars[0].instructorName}
                  </div>
                </div>
              )}

              {featuredCourse && (
                <Link
                  to={`/courses/${featuredCourse.id}`}
                  className="mt-3 sm:mt-0 sm:absolute sm:-top-4 sm:right-4 bg-[#214E42] text-white rounded-[8px] px-4 py-3 max-w-[240px] hover:bg-[#183A31] transition-colors"
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#F2C66D]">
                    Featured Track
                  </div>
                  <div className="text-xs font-bold mt-0.5 leading-snug">
                    {featuredCourse.title}
                  </div>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-[4px] bg-[#EAF4F8] text-[#214E42] text-xs font-bold mb-1.5">
              Featured Learning Programs
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#252720]">
              Courses Built for Practical Mastery
            </h2>
          </div>
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#214E42] hover:text-[#F0785A]"
          >
            <span>Browse full catalog</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {featuredCourse && (
            <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#E4E0D5] rounded-[10px] overflow-hidden flex flex-col justify-between">
              <div>
                <div className="relative">
                  <img
                    src={featuredCourse.thumbnailUrl || TRACK_ENGINEERING_IMG}
                    alt={featuredCourse.title}
                    className="w-full h-56 object-cover"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-[4px] bg-[#F2C66D] text-[#252720] text-[11px] font-bold">
                    Featured Course
                  </span>
                </div>
                <div className="p-6 space-y-3">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#214E42]">
                    <span>{featuredCourse.category}</span>
                    <span>
                      {db.levels.find((l) => l.id === featuredCourse.levelId)?.name || 'Beginner'}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-[#252720]">{featuredCourse.title}</h3>
                  <p className="text-sm text-[#5E6258] leading-relaxed">
                    {featuredCourse.description}
                  </p>
                  <div className="pt-2 flex flex-wrap gap-4 text-xs text-[#5E6258]">
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5 text-[#214E42]" />
                      {db.lessons.filter((l) => l.courseId === featuredCourse.id).length} lessons
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#F0785A]" />
                      {featuredCourse.durationHours} hrs
                    </span>
                  </div>
                  <div className="text-xs text-[#252720] pt-1">
                    Instructor:{' '}
                    <span className="font-semibold">
                      {db.instructors.find((i) => i.id === featuredCourse.instructorId)?.name} (Sample)
                    </span>
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 bg-[#E8F0ED] border-t border-[#E4E0D5] flex items-center justify-between">
                <span className="text-base font-bold text-[#214E42]">
                  ${featuredCourse.price.toFixed(2)}
                </span>
                <Link
                  to={`/courses/${featuredCourse.id}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] bg-[#F0785A] hover:bg-[#DF6446] text-white text-xs font-semibold"
                >
                  <span>View Course</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          )}

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {supportingCourses.map((crs) => {
              const lvl = db.levels.find((l) => l.id === crs.levelId);
              const inst = db.instructors.find((i) => i.id === crs.instructorId);
              const lessonCnt = db.lessons.filter((l) => l.courseId === crs.id).length;
              const badgeTone =
                crs.coverTone === 'yellow'
                  ? 'bg-[#FDF6E4] text-[#252720]'
                  : crs.coverTone === 'sky'
                    ? 'bg-[#EAF4F8] text-[#214E42]'
                    : crs.coverTone === 'coral'
                      ? 'bg-[#FDECE7] text-[#252720]'
                      : 'bg-[#E8F0ED] text-[#214E42]';

              return (
                <Link
                  key={crs.id}
                  to={`/courses/${crs.id}`}
                  className="bg-[#FFFFFF] border border-[#E4E0D5] hover:border-[#214E42] rounded-[8px] overflow-hidden flex flex-col justify-between transition-colors group"
                >
                  <div>
                    <img
                      src={crs.thumbnailUrl || TRACK_DATA_ML_IMG}
                      alt={crs.title}
                      className="w-full h-36 object-cover group-hover:scale-[1.02] transition-transform duration-200"
                    />
                    <div className="p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`px-2 py-0.5 rounded-[4px] text-[11px] font-semibold ${badgeTone}`}>
                          {crs.category}
                        </span>
                        <span className="text-[11px] font-medium text-[#5E6258]">
                          {lvl?.name || 'All Levels'}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[#252720]">{crs.title}</h3>
                      <div className="text-xs text-[#5E6258]">
                        {lessonCnt} lessons · {crs.durationHours} hrs
                      </div>
                      {inst && (
                        <div className="text-[11px] text-[#5E6258]">
                          {inst.name} (Sample)
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="px-4 py-2.5 bg-[#FAF8F3] border-t border-[#E4E0D5] flex items-center justify-between text-xs">
                    <span className="font-bold text-[#252720]">${crs.price.toFixed(2)}</span>
                    <span className="font-semibold text-[#214E42]">Explore →</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-[#EAF4F8] border-y border-[#E4E0D5] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <img
              src={TRACK_GUIDES_LABS_IMG}
              alt="Structured learning experience and course milestones"
              className="w-full h-[340px] object-cover rounded-[10px] border border-[#E4E0D5]"
            />
          </div>
          <div className="lg:col-span-6 space-y-4">
            <span className="inline-block px-2.5 py-0.5 rounded-[4px] bg-[#FFFFFF] text-[#214E42] text-xs font-bold">
              Learning Experience
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#252720]">
              Calm, Focused Study Without Scattered Tools
            </h2>
            <p className="text-sm sm:text-base text-[#252720]/85 leading-relaxed">
              Every course pairs clear video lessons and downloadable notes with sequential module
              unlocking, quizzes, live faculty sessions, and completion certificates inside one
              unified workspace.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
              <div className="p-3.5 rounded-[6px] bg-[#FFFFFF] border border-[#E4E0D5]">
                <div className="font-bold text-[#214E42]">Order-Locked Lessons</div>
                <div className="text-[#5E6258] mt-0.5">
                  Progress step by step with tracked completion per lesson.
                </div>
              </div>
              <div className="p-3.5 rounded-[6px] bg-[#FFFFFF] border border-[#E4E0D5]">
                <div className="font-bold text-[#214E42]">Assessments &amp; Certificates</div>
                <div className="text-[#5E6258] mt-0.5">
                  Verify understanding with quizzes and earn ID-backed certificates.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-[4px] bg-[#FDF6E4] text-[#252720] text-xs font-bold mb-1.5">
              Live Schedule
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#252720]">Upcoming Live Classes</h2>
          </div>
          <Link to="/webinars" className="text-sm font-semibold text-[#214E42] hover:text-[#F0785A]">
            Full webinar schedule →
          </Link>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E4E0D5] rounded-[10px] divide-y divide-[#E4E0D5]">
          {upcomingWebinars.map((web) => {
            const lvl = db.levels.find((l) => l.id === web.levelId);
            return (
              <div
                key={web.id}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-[#F0785A]">{web.scheduledLabel}</span>
                    <span className="px-2 py-0.5 rounded-[4px] bg-[#E8F0ED] text-[#214E42] font-semibold">
                      {lvl?.name || 'All Levels'}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#252720]">{web.title}</h3>
                  <div className="text-xs text-[#5E6258]">
                    Instructor: {web.instructorName} · {web.durationMinutes} mins
                  </div>
                </div>
                <Link
                  to="/webinars"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] bg-[#214E42] hover:bg-[#183A31] text-white text-xs font-semibold shrink-0"
                >
                  <PlayCircle className="w-3.5 h-3.5" />
                  <span>Join / Register</span>
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-[#FFFFFF] border-y border-[#E4E0D5] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-[4px] bg-[#FDECE7] text-[#252720] text-xs font-bold mb-1.5">
                Hands-On Workshops
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#252720]">
                Applied Studio Workshops
              </h2>
            </div>
            <Link to="/workshops" className="text-sm font-semibold text-[#214E42] hover:text-[#F0785A]">
              View all workshops →
            </Link>
          </div>

          <div className="flex gap-5 overflow-x-auto pb-2">
            {db.workshops.map((ws) => (
              <div
                key={ws.id}
                className="min-w-[300px] sm:min-w-[340px] bg-[#FAF8F3] border border-[#E4E0D5] rounded-[8px] overflow-hidden shrink-0 flex flex-col justify-between"
              >
                <div>
                  <img
                    src={ws.imageUrl || TRACK_GUIDES_LABS_IMG}
                    alt={ws.title}
                    className="w-full h-40 object-cover"
                  />
                  <div className="p-4 space-y-2">
                    <div className="text-[11px] font-bold text-[#214E42]">{ws.sessionLabel}</div>
                    <h3 className="text-base font-bold text-[#252720]">{ws.title}</h3>
                    <p className="text-xs text-[#5E6258] line-clamp-2">{ws.summary}</p>
                  </div>
                </div>
                <div className="px-4 py-3 border-t border-[#E4E0D5] flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 text-[#5E6258]">
                    <Users className="w-3.5 h-3.5 text-[#214E42]" />
                    {ws.seatsTaken}/{ws.seatsTotal} seats
                  </span>
                  <Link to="/workshops" className="font-semibold text-[#F0785A]">
                    Reserve seat →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
        <div className="max-w-2xl">
          <span className="inline-block px-2.5 py-0.5 rounded-[4px] bg-[#E8F0ED] text-[#214E42] text-xs font-bold mb-1.5">
            Student Learning Journey
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#252720]">
            {processSection?.headline || 'How students progress from first lesson to certificate'}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {journeySteps.map((step) => (
            <div
              key={step.num}
              className="bg-[#FFFFFF] border border-[#E4E0D5] rounded-[8px] p-5 space-y-3"
            >
              <span className={`inline-block px-2.5 py-1 rounded-[4px] text-xs font-bold ${step.tone}`}>
                STEP {step.num}
              </span>
              <h3 className="text-base font-bold text-[#252720]">{step.title}</h3>
              <p className="text-xs text-[#5E6258] leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-[#FDF6E4] border-y border-[#E4E0D5] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-[4px] bg-[#FFFFFF] text-[#252720] text-xs font-bold mb-1.5">
                Digital Store
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#252720]">
                Handbooks, Workbooks &amp; Study Kits
              </h2>
            </div>
            <Link to="/store" className="text-sm font-semibold text-[#214E42] hover:text-[#F0785A]">
              Open store &amp; cart →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {db.products.map((prod) => (
              <div
                key={prod.id}
                className="bg-[#FFFFFF] border border-[#E4E0D5] rounded-[8px] overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <img
                    src={prod.imageUrl || TRACK_GUIDES_LABS_IMG}
                    alt={prod.title}
                    className="w-full h-40 object-cover"
                  />
                  <div className="p-4 space-y-1.5">
                    <div className="text-[11px] font-bold text-[#F0785A]">{prod.category}</div>
                    <h3 className="text-base font-bold text-[#252720]">{prod.title}</h3>
                    <p className="text-xs text-[#5E6258]">{prod.description}</p>
                  </div>
                </div>
                <div className="px-4 py-3 bg-[#FAF8F3] border-t border-[#E4E0D5] flex items-center justify-between">
                  <span className="text-sm font-bold text-[#252720]">${prod.price.toFixed(2)}</span>
                  <button
                    type="button"
                    onClick={() => addToCart(prod.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[6px] bg-[#214E42] hover:bg-[#183A31] text-white text-xs font-semibold"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Add to Cart</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
        <div>
          <span className="inline-block px-2.5 py-0.5 rounded-[4px] bg-[#E8F0ED] text-[#214E42] text-xs font-bold mb-1.5">
            FAQ
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#252720]">Frequently Asked Questions</h2>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="bg-[#FFFFFF] border border-[#E4E0D5] rounded-[8px] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 text-sm font-bold text-[#252720] hover:bg-[#FAF8F3] transition-colors"
                >
                  <span>{item.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-[#214E42] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#5E6258] shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 pt-3 border-t border-[#E4E0D5] text-xs sm:text-sm text-[#5E6258] leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
