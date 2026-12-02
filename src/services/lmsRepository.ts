import { INITIAL_SEED_STATE } from '../data/seedData';
import {
  BlogPost,
  CertificateRecord,
  CommunityComment,
  CommunityPost,
  Coupon,
  Course,
  CourseModule,
  Enrollment,
  FormSubmission,
  InstructorRecord,
  LearningLevel,
  Lesson,
  LessonProgress,
  LmsDatabaseState,
  NotificationLog,
  OrderRecord,
  PlatformSettings,
  Quiz,
  QuizAttempt,
  QuizQuestion,
  StoreProduct,
  UserProfile,
  UserRole,
  Webinar,
  Workshop,
} from '../types/lms';

export const COMPLETION_THRESHOLD_PERCENT = 90;
const STORAGE_KEY = 'elevate_academy_lms_v3_scenes';

export function isSupabaseConfigured(): boolean {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  return Boolean(url && key && url.trim().length > 0 && key.trim().length > 0);
}

export function isGeminiConfigured(): boolean {
  const key = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
  return Boolean(key && key.trim().length > 0);
}

export function isRazorpayTestConfigured(): boolean {
  const keyId = import.meta.env.VITE_RAZORPAY_KEY_ID as string | undefined;
  return Boolean(keyId && keyId.trim().length > 0);
}

function cloneSeed(): LmsDatabaseState {
  return JSON.parse(JSON.stringify(INITIAL_SEED_STATE)) as LmsDatabaseState;
}

export function loadState(): LmsDatabaseState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = cloneSeed();
      saveState(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw) as Partial<LmsDatabaseState>;
    const base = cloneSeed();
    return {
      ...base,
      ...parsed,
      settings: {
        ...base.settings,
        ...(parsed.settings || {}),
        landingSections:
          parsed.settings?.landingSections && parsed.settings.landingSections.length > 0
            ? parsed.settings.landingSections
            : base.settings.landingSections,
      },
    };
  } catch {
    const seeded = cloneSeed();
    saveState(seeded);
    return seeded;
  }
}

export function saveState(state: LmsDatabaseState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function resetDemoDatabase(): LmsDatabaseState {
  const seeded = cloneSeed();
  saveState(seeded);
  return seeded;
}

export function canUserAccessLevel(
  user: UserProfile | null,
  targetLevelId: string | null,
  levels: LearningLevel[]
): { allowed: boolean; reason?: string } {
  if (!user) {
    return { allowed: false, reason: 'Sign in required to verify level access.' };
  }
  if (user.role === 'super_admin' || user.role === 'instructor') {
    return { allowed: true };
  }
  if (!targetLevelId) {
    return { allowed: true };
  }
  if (!user.levelId) {
    return {
      allowed: false,
      reason: 'No learning level has been assigned to your account yet. Contact an administrator.',
    };
  }
  if (user.levelId !== targetLevelId) {
    const assigned = levels.find((l) => l.id === user.levelId);
    const required = levels.find((l) => l.id === targetLevelId);
    return {
      allowed: false,
      reason: `Restricted to ${required?.name ?? 'assigned'} level. Your current level is ${assigned?.name ?? 'unassigned'}.`,
    };
  }
  return { allowed: true };
}

export function getLessonLockStatus(
  courseLessons: Lesson[],
  targetLesson: Lesson,
  studentId: string,
  progressList: LessonProgress[],
  role: UserRole
): { locked: boolean; prerequisiteTitle?: string } {
  if (role === 'super_admin' || role === 'instructor') {
    return { locked: false };
  }
  const ordered = [...courseLessons].sort((a, b) => a.sortOrder - b.sortOrder);
  const idx = ordered.findIndex((l) => l.id === targetLesson.id);
  if (idx <= 0) {
    return { locked: false };
  }
  const prevLesson = ordered[idx - 1];
  const prevProg = progressList.find(
    (p) => p.studentId === studentId && p.lessonId === prevLesson.id
  );
  if (!prevProg || !prevProg.isCompleted) {
    return { locked: true, prerequisiteTitle: prevLesson.title };
  }
  return { locked: false };
}

export function recalculateCourseProgress(
  state: LmsDatabaseState,
  studentId: string,
  courseId: string
): LmsDatabaseState {
  const courseLessons = state.lessons.filter((l) => l.courseId === courseId);
  const totalCount = courseLessons.length;
  const completedCount = courseLessons.filter((l) =>
    state.lessonProgress.some(
      (p) => p.studentId === studentId && p.lessonId === l.id && p.isCompleted
    )
  ).length;

  const progressPercent =
    totalCount > 0 ? Number(((completedCount / totalCount) * 100).toFixed(1)) : 0;

  const existingEnrollment = state.enrollments.find(
    (e) => e.studentId === studentId && e.courseId === courseId
  );

  const updatedEnrollments: Enrollment[] = existingEnrollment
    ? state.enrollments.map((e) =>
        e.id === existingEnrollment.id
          ? {
              ...e,
              progressPercent,
              status: progressPercent >= 100 ? 'completed' : 'active',
              completedAt: progressPercent >= 100 ? e.completedAt || new Date().toISOString() : undefined,
            }
          : e
      )
    : [
        ...state.enrollments,
        {
          id: `enr-${Date.now()}`,
          studentId,
          courseId,
          status: progressPercent >= 100 ? 'completed' : 'active',
          progressPercent,
          enrolledAt: new Date().toISOString(),
        },
      ];

  return {
    ...state,
    enrollments: updatedEnrollments,
  };
}

export function recordLessonWatchProgress(
  state: LmsDatabaseState,
  studentId: string,
  lessonId: string,
  watchedPercentInput: number,
  positionSeconds: number
): { nextState: LmsDatabaseState; newlyCompleted: boolean } {
  const lesson = state.lessons.find((l) => l.id === lessonId);
  if (!lesson) return { nextState: state, newlyCompleted: false };

  const clampedPercent = Math.max(0, Math.min(100, Number(watchedPercentInput.toFixed(1))));
  const existing = state.lessonProgress.find(
    (p) => p.studentId === studentId && p.lessonId === lessonId
  );

  const prevPercent = existing?.watchedPercent ?? 0;
  const nextPercent = Math.max(prevPercent, clampedPercent);
  const meetsThreshold = nextPercent >= COMPLETION_THRESHOLD_PERCENT;
  const wasCompleted = existing?.isCompleted ?? false;
  const isCompleted = wasCompleted || meetsThreshold;
  const newlyCompleted = !wasCompleted && isCompleted;

  const updatedProgress: LessonProgress[] = existing
    ? state.lessonProgress.map((p) =>
        p.id === existing.id
          ? {
              ...p,
              watchedPercent: nextPercent,
              lastPositionSeconds: Math.max(p.lastPositionSeconds, Math.round(positionSeconds)),
              isCompleted,
              completedAt: isCompleted ? p.completedAt || new Date().toISOString() : undefined,
            }
          : p
      )
    : [
        ...state.lessonProgress,
        {
          id: `lp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          studentId,
          lessonId,
          courseId: lesson.courseId,
          watchedPercent: nextPercent,
          lastPositionSeconds: Math.round(positionSeconds),
          isCompleted,
          completedAt: isCompleted ? new Date().toISOString() : undefined,
        },
      ];

  let nextState: LmsDatabaseState = {
    ...state,
    lessonProgress: updatedProgress,
  };

  if (newlyCompleted) {
    nextState = {
      ...nextState,
      users: nextState.users.map((u) =>
        u.id === studentId
          ? {
              ...u,
              learningPoints: u.learningPoints + 50,
              badges: u.badges.includes('Lesson Completer')
                ? u.badges
                : [...u.badges, 'Lesson Completer'],
            }
          : u
      ),
    };
  }

  nextState = recalculateCourseProgress(nextState, studentId, lesson.courseId);
  return { nextState, newlyCompleted };
}

export function issueCertificateIfEligible(
  state: LmsDatabaseState,
  studentId: string,
  courseId: string
): { nextState: LmsDatabaseState; certificate?: CertificateRecord; reason?: string } {
  const existing = state.certificates.find(
    (c) => c.studentId === studentId && c.courseId === courseId
  );
  if (existing) {
    return { nextState: state, certificate: existing };
  }

  const courseLessons = state.lessons.filter((l) => l.courseId === courseId);
  const allLessonsDone =
    courseLessons.length > 0 &&
    courseLessons.every((l) =>
      state.lessonProgress.some(
        (p) => p.studentId === studentId && p.lessonId === l.id && p.isCompleted
      )
    );

  const courseQuizzes = state.quizzes.filter((q) => q.courseId === courseId);
  const quizPassed =
    courseQuizzes.length === 0 ||
    courseQuizzes.every((q) =>
      state.quizAttempts.some(
        (a) => a.studentId === studentId && a.quizId === q.id && a.passed
      )
    );

  if (!allLessonsDone) {
    return {
      nextState: state,
      reason: `Complete all course lessons (${COMPLETION_THRESHOLD_PERCENT}% threshold per lesson) before claiming your certificate.`,
    };
  }

  if (!quizPassed) {
    return {
      nextState: state,
      reason: 'Pass the course quiz to unlock certificate issuance.',
    };
  }

  const student = state.users.find((u) => u.id === studentId);
  const course = state.courses.find((c) => c.id === courseId);
  if (!student || !course) {
    return { nextState: state, reason: 'Student or course record not found.' };
  }

  const cert: CertificateRecord = {
    id: `cert-${Date.now()}`,
    certificateCode: `ELV-${course.id.slice(-3).toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`,
    studentId,
    courseId,
    studentName: student.fullName,
    courseTitle: course.title,
    issuedAt: new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }),
  };

  const nextState: LmsDatabaseState = {
    ...state,
    certificates: [cert, ...state.certificates],
    users: state.users.map((u) =>
      u.id === studentId
        ? {
            ...u,
            learningPoints: u.learningPoints + 150,
            badges: u.badges.includes('Certified Scholar')
              ? u.badges
              : [...u.badges, 'Certified Scholar'],
          }
        : u
    ),
  };

  return { nextState, certificate: cert };
}

export type {
  BlogPost,
  CommunityComment,
  CommunityPost,
  Coupon,
  Course,
  CourseModule,
  FormSubmission,
  InstructorRecord,
  LearningLevel,
  Lesson,
  NotificationLog,
  OrderRecord,
  PlatformSettings,
  Quiz,
  QuizAttempt,
  QuizQuestion,
  StoreProduct,
  UserProfile,
  Webinar,
  Workshop,
};
