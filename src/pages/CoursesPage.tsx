import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookOpen, Clock, Lock, Search } from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { canUserAccessLevel } from '../services/lmsRepository';

export const CoursesPage: React.FC = () => {
  const { db, currentUser } = useLms();
  const [searchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'ALL';

  const [query, setQuery] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<string>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCat);

  const categories = useMemo(
    () => Array.from(new Set(db.courses.map((c) => c.category))),
    [db.courses]
  );

  const filteredCourses = useMemo(() => {
    return db.courses.filter((course) => {
      if (!course.isPublished && currentUser?.role !== 'super_admin' && currentUser?.role !== 'instructor') {
        return false;
      }
      if (selectedLevel !== 'ALL' && course.levelId !== selectedLevel) return false;
      if (selectedCategory !== 'ALL' && course.category !== selectedCategory) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        if (!course.title.toLowerCase().includes(q) && !course.description.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [db.courses, currentUser, selectedLevel, selectedCategory, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="bg-[#FFFFFF] border border-[#E4E0D5] rounded-[10px] p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-[4px] bg-[#E8F0ED] text-[#214E42] text-xs font-bold mb-1">
              Course Catalog
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#252720]">
              Structured Programs &amp; Skill Tracks
            </h1>
          </div>
          {currentUser?.role === 'student' && (
            <div className="text-xs px-3 py-1.5 rounded-[6px] bg-[#FDF6E4] border border-[#F2C66D] text-[#252720] font-semibold">
              Level: {db.levels.find((l) => l.id === currentUser.levelId)?.name || 'All Levels'}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
          <div className="relative">
            <Search className="w-4 h-4 text-[#5E6258] absolute left-3 top-2.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search courses..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#FAF8F3] border border-[#E4E0D5] rounded-[6px] text-[#252720]"
            />
          </div>

          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="px-3 py-2 text-xs bg-[#FAF8F3] border border-[#E4E0D5] rounded-[6px] text-[#252720]"
          >
            <option value="ALL">All Learning Levels</option>
            {db.levels.map((lvl) => (
              <option key={lvl.id} value={lvl.id}>
                Level {lvl.rank}: {lvl.name}
              </option>
            ))}
          </select>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 text-xs bg-[#FAF8F3] border border-[#E4E0D5] rounded-[6px] text-[#252720]"
          >
            <option value="ALL">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCourses.map((course) => {
          const level = db.levels.find((l) => l.id === course.levelId);
          const instructor = db.instructors.find((i) => i.id === course.instructorId);
          const lessonCount = db.lessons.filter((l) => l.courseId === course.id).length;
          const access = canUserAccessLevel(currentUser, course.levelId, db.levels);
          const restricted = Boolean(currentUser && currentUser.role === 'student' && !access.allowed);

          const toneClass =
            course.coverTone === 'yellow'
              ? 'bg-[#FDF6E4] text-[#252720]'
              : course.coverTone === 'sky'
                ? 'bg-[#EAF4F8] text-[#214E42]'
                : course.coverTone === 'coral'
                  ? 'bg-[#FDECE7] text-[#252720]'
                  : 'bg-[#E8F0ED] text-[#214E42]';

          return (
            <div
              key={course.id}
              className="bg-[#FFFFFF] border border-[#E4E0D5] rounded-[10px] overflow-hidden flex flex-col justify-between group"
            >
              <div>
                <img
                  src={course.thumbnailUrl}
                  alt={course.title}
                  className="w-full h-44 object-cover group-hover:scale-[1.02] transition-transform duration-200"
                />
                <div className="p-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className={`px-2.5 py-0.5 rounded-[4px] font-semibold ${toneClass}`}>
                      {course.category}
                    </span>
                    <span className="text-[#5E6258] font-medium">
                      {level ? `${level.name} (${level.code})` : 'General'}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-[#252720]">{course.title}</h2>
                  <p className="text-xs text-[#5E6258] leading-relaxed">{course.description}</p>
                  <div className="pt-1 flex items-center gap-4 text-xs text-[#5E6258]">
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5 text-[#214E42]" />
                      {lessonCount} lessons
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#F0785A]" />
                      {course.durationHours} hrs
                    </span>
                  </div>
                  {instructor && (
                    <div className="text-xs text-[#252720] pt-1">
                      Instructor: <span className="font-semibold">{instructor.name} (Sample)</span>
                    </div>
                  )}
                  {restricted && (
                    <div className="p-2.5 rounded-[6px] bg-[#FDF6E4] border border-[#F2C66D] text-[11px] text-[#252720] flex items-start gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-[#F0785A] shrink-0 mt-0.5" />
                      <span>{access.reason}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="px-5 py-3.5 bg-[#FAF8F3] border-t border-[#E4E0D5] flex items-center justify-between">
                <span className="text-sm font-bold text-[#252720]">${course.price.toFixed(2)}</span>
                <Link
                  to={`/courses/${course.id}`}
                  className="px-3.5 py-1.5 rounded-[6px] bg-[#F0785A] hover:bg-[#DF6446] text-white text-xs font-semibold"
                >
                  Course Details
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
