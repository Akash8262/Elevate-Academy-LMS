import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  COMPLETION_THRESHOLD_PERCENT,
  isRazorpayTestConfigured,
  issueCertificateIfEligible,
  loadState,
  recordLessonWatchProgress,
  resetDemoDatabase,
  saveState,
} from '../services/lmsRepository';
import {
  BlogPost,
  CartItem,
  CertificateRecord,
  Course,
  CourseModule,
  FormSubmission,
  LearningLevel,
  Lesson,
  LmsDatabaseState,
  OrderRecord,
  PlatformSettings,
  CommunityPost,
  Quiz,
  QuizAttempt,
  QuizQuestion,
  UserProfile,
  UserRole,
  Webinar,
  Workshop,
} from '../types/lms';

interface ToastBanner {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface LmsContextValue {
  db: LmsDatabaseState;
  currentUser: UserProfile | null;
  cart: CartItem[];
  toasts: ToastBanner[];
  showToast: (type: ToastBanner['type'], message: string) => void;
  dismissToast: (id: string) => void;

  // Auth & Role Actions
  loginWithDemoAccount: (userId: string) => { ok: boolean; error?: string };
  loginWithEmail: (email: string) => { ok: boolean; error?: string };
  registerStudent: (payload: {
    fullName: string;
    email: string;
    levelId: string;
  }) => { ok: boolean; error?: string };
  logout: () => void;
  resetAllDemoData: () => void;

  // Course, Module, Lesson & Level CRUD
  createLevel: (payload: Omit<LearningLevel, 'id'>) => void;
  assignStudentLevel: (studentId: string, levelId: string | null) => void;
  createCourse: (payload: Omit<Course, 'id' | 'slug' | 'createdAt'>) => Course;
  updateCourse: (courseId: string, updates: Partial<Course>) => void;
  deleteCourse: (courseId: string) => void;
  createModule: (payload: Omit<CourseModule, 'id'>) => CourseModule;
  deleteModule: (moduleId: string) => void;
  createLesson: (payload: Omit<Lesson, 'id'>) => Lesson;
  deleteLesson: (lessonId: string) => void;

  // Student Learning, Sequential Progression, Quiz, Certificate
  enrollInCourse: (courseId: string, couponCode?: string) => { ok: boolean; message: string; order?: OrderRecord };
  updateLessonProgress: (
    lessonId: string,
    watchedPercent: number,
    positionSeconds: number
  ) => { newlyCompleted: boolean };
  submitQuizAttempt: (
    quizId: string,
    answers: Record<string, number>
  ) => { scorePercent: number; passed: boolean; totalQuestions: number; correctCount: number };
  claimCertificate: (courseId: string) => { ok: boolean; certificate?: CertificateRecord; reason?: string };

  // Webinars & Workshops
  createWebinar: (payload: Omit<Webinar, 'id'>) => void;
  registerForWebinar: (webinarId: string) => { ok: boolean; message: string };
  registerForWorkshop: (workshopId: string) => { ok: boolean; message: string };
  createWorkshop: (payload: Omit<Workshop, 'id' | 'seatsTaken' | 'registeredStudentIds'>) => void;

  // Community
  createCommunityPost: (payload: {
    topicCategory: string;
    title: string;
    body: string;
  }) => { ok: boolean; error?: string };
  addCommunityComment: (postId: string, body: string) => { ok: boolean; error?: string };

  // Store, Cart, Coupons & Checkout
  addToCart: (productId: string) => void;
  updateCartQty: (productId: string, qty: number) => void;
  clearCart: () => void;
  validateCoupon: (code: string) => { valid: boolean; discountPercent: number; message: string };
  checkoutCart: (couponCode?: string) => { ok: boolean; order?: OrderRecord; message: string };
  createProduct: (payload: Omit<LmsDatabaseState['products'][number], 'id' | 'slug'>) => void;
  createCoupon: (payload: Omit<LmsDatabaseState['coupons'][number], 'id'>) => void;

  // Content, Forms, Notifications & Settings
  submitPublicForm: (payload: Omit<FormSubmission, 'id' | 'createdAt'>) => void;
  createBlogPost: (payload: Omit<BlogPost, 'id' | 'slug'>) => void;
  sendNotification: (payload: {
    channel: 'email' | 'whatsapp';
    templateName: string;
    recipientLabel: string;
    messagePreview: string;
  }) => void;
  updatePlatformSettings: (updates: Partial<PlatformSettings>) => void;
  updateLandingSection: (
    sectionKey: 'hero' | 'process' | 'faq',
    updates: { headline: string; subheadline: string; ctaLabel: string }
  ) => void;
  createQuizWithQuestion: (
    quizPayload: Omit<Quiz, 'id'>,
    questionPayload: Omit<QuizQuestion, 'id' | 'quizId'>
  ) => void;
  updateProfileBio: (fullName: string, bio: string) => void;
}

const LmsContext = createContext<LmsContextValue | undefined>(undefined);

const SESSION_USER_KEY = 'elevate_academy_active_user_id_v1';

export const LmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<LmsDatabaseState>(() => loadState());
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const initialDb = loadState();
    const savedId = sessionStorage.getItem(SESSION_USER_KEY);
    if (!savedId) return null;
    return initialDb.users.find((u) => u.id === savedId) || null;
  });
  const [cart, setCart] = useState<CartItem[]>([]);
  const [toasts, setToasts] = useState<ToastBanner[]>([]);

  // Persist DB changes to localStorage
  useEffect(() => {
    saveState(db);
  }, [db]);

  // Keep currentUser synced if user level/points/profile changes in db
  useEffect(() => {
    if (!currentUser) return;
    const fresh = db.users.find((u) => u.id === currentUser.id);
    if (fresh) {
      setCurrentUser(fresh);
    }
  }, [db.users]);

  // Apply white-label brand colors to CSS variables
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--brand-primary', db.settings.primaryColor || '#315C4B');
    root.style.setProperty('--brand-secondary', db.settings.secondaryColor || '#B87945');
    document.title = `${db.settings.academyName} — Learning Management System`;
  }, [db.settings.primaryColor, db.settings.secondaryColor, db.settings.academyName]);

  const showToast = (type: ToastBanner['type'], message: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const loginWithDemoAccount = (userId: string): { ok: boolean; error?: string } => {
    const found = db.users.find((u) => u.id === userId);
    if (!found) {
      return { ok: false, error: 'Demo account not found.' };
    }
    if (!found.isActive) {
      return { ok: false, error: 'This account is currently suspended.' };
    }
    setCurrentUser(found);
    sessionStorage.setItem(SESSION_USER_KEY, found.id);
    showToast('success', `Signed in as ${found.fullName} (${found.role.replace('_', ' ')}).`);
    return { ok: true };
  };

  const loginWithEmail = (email: string): { ok: boolean; error?: string } => {
    const clean = email.trim().toLowerCase();
    if (!clean || !clean.includes('@')) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    const found = db.users.find((u) => u.email.toLowerCase() === clean);
    if (!found) {
      return {
        ok: false,
        error: 'No account matches that email in the local Standard store. Use one of the demo accounts or register.',
      };
    }
    if (!found.isActive) {
      return { ok: false, error: 'This account is inactive.' };
    }
    setCurrentUser(found);
    sessionStorage.setItem(SESSION_USER_KEY, found.id);
    showToast('success', `Welcome back, ${found.fullName}.`);
    return { ok: true };
  };

  const registerStudent = (payload: {
    fullName: string;
    email: string;
    levelId: string;
  }): { ok: boolean; error?: string } => {
    const fullName = payload.fullName.trim();
    const email = payload.email.trim().toLowerCase();
    if (fullName.length < 2) {
      return { ok: false, error: 'Full name must be at least 2 characters.' };
    }
    if (!email.includes('@') || !email.includes('.')) {
      return { ok: false, error: 'Please provide a valid email address.' };
    }
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const initials = fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0].toUpperCase())
      .join('');

    const newUser: UserProfile = {
      id: `usr-stu-${Date.now()}`,
      email,
      fullName,
      role: 'student',
      levelId: payload.levelId || db.levels[0]?.id || null,
      avatarInitials: initials || 'ST',
      bio: 'Newly registered learner.',
      learningPoints: 50,
      badges: ['New Learner'],
      isActive: true,
    };

    setDb((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      notifications: [
        {
          id: `notif-${Date.now()}`,
          channel: 'email',
          templateName: 'Student Registration Welcome',
          recipientLabel: email,
          messagePreview: `Welcome to ${prev.settings.academyName}, ${fullName}. Your account is ready.`,
          providerStatus: 'Simulated log (Email provider placeholder)',
          createdAt: new Date().toLocaleString(),
        },
        ...prev.notifications,
      ],
    }));

    setCurrentUser(newUser);
    sessionStorage.setItem(SESSION_USER_KEY, newUser.id);
    showToast('success', `Account created for ${fullName}.`);
    return { ok: true };
  };

  const logout = () => {
    setCurrentUser(null);
    sessionStorage.removeItem(SESSION_USER_KEY);
    showToast('info', 'Signed out of current session.');
  };

  const resetAllDemoData = () => {
    const fresh = resetDemoDatabase();
    setDb(fresh);
    setCurrentUser(null);
    sessionStorage.removeItem(SESSION_USER_KEY);
    setCart([]);
    showToast('info', 'Standard dataset restored to initial seed state.');
  };

  const createLevel = (payload: Omit<LearningLevel, 'id'>) => {
    const newLevel: LearningLevel = {
      ...payload,
      id: `lvl-${Date.now()}`,
    };
    setDb((prev) => ({ ...prev, levels: [...prev.levels, newLevel] }));
    showToast('success', `Learning level "${newLevel.name}" added.`);
  };

  const assignStudentLevel = (studentId: string, levelId: string | null) => {
    setDb((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === studentId ? { ...u, levelId } : u)),
    }));
    showToast('success', 'Student learning level updated.');
  };

  const createCourse = (payload: Omit<Course, 'id' | 'slug' | 'createdAt'>): Course => {
    const slugBase = payload.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const course: Course = {
      ...payload,
      id: `crs-${Date.now()}`,
      slug: `${slugBase || 'course'}-${Math.floor(100 + Math.random() * 900)}`,
      createdAt: new Date().toISOString(),
    };
    setDb((prev) => ({ ...prev, courses: [course, ...prev.courses] }));
    showToast('success', `Course "${course.title}" created.`);
    return course;
  };

  const updateCourse = (courseId: string, updates: Partial<Course>) => {
    setDb((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => (c.id === courseId ? { ...c, ...updates } : c)),
    }));
    showToast('success', 'Course changes saved.');
  };

  const deleteCourse = (courseId: string) => {
    setDb((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== courseId),
      modules: prev.modules.filter((m) => m.courseId !== courseId),
      lessons: prev.lessons.filter((l) => l.courseId !== courseId),
      enrollments: prev.enrollments.filter((e) => e.courseId !== courseId),
    }));
    showToast('info', 'Course and associated modules/lessons removed.');
  };

  const createModule = (payload: Omit<CourseModule, 'id'>): CourseModule => {
    const mod: CourseModule = {
      ...payload,
      id: `mod-${Date.now()}`,
    };
    setDb((prev) => ({ ...prev, modules: [...prev.modules, mod] }));
    showToast('success', `Module "${mod.title}" added.`);
    return mod;
  };

  const deleteModule = (moduleId: string) => {
    setDb((prev) => ({
      ...prev,
      modules: prev.modules.filter((m) => m.id !== moduleId),
      lessons: prev.lessons.filter((l) => l.moduleId !== moduleId),
    }));
    showToast('info', 'Module removed.');
  };

  const createLesson = (payload: Omit<Lesson, 'id'>): Lesson => {
    const lesson: Lesson = {
      ...payload,
      id: `les-${Date.now()}`,
    };
    setDb((prev) => ({ ...prev, lessons: [...prev.lessons, lesson] }));
    showToast('success', `Lesson "${lesson.title}" added.`);
    return lesson;
  };

  const deleteLesson = (lessonId: string) => {
    setDb((prev) => ({
      ...prev,
      lessons: prev.lessons.filter((l) => l.id !== lessonId),
      lessonProgress: prev.lessonProgress.filter((p) => p.lessonId !== lessonId),
    }));
    showToast('info', 'Lesson removed.');
  };

  const enrollInCourse = (
    courseId: string,
    couponCode?: string
  ): { ok: boolean; message: string; order?: OrderRecord } => {
    if (!currentUser) {
      return { ok: false, message: 'Please sign in first to enroll in a course.' };
    }
    const course = db.courses.find((c) => c.id === courseId);
    if (!course) {
      return { ok: false, message: 'Course not found.' };
    }

    if (currentUser.role === 'student' && currentUser.levelId && currentUser.levelId !== course.levelId) {
      const reqLvl = db.levels.find((l) => l.id === course.levelId)?.name ?? 'required';
      return {
        ok: false,
        message: `Access restricted: this course is assigned to ${reqLvl} level.`,
      };
    }

    const alreadyEnrolled = db.enrollments.some(
      (e) => e.studentId === currentUser.id && e.courseId === courseId
    );
    if (alreadyEnrolled) {
      return { ok: true, message: 'You are already enrolled in this course.' };
    }

    const couponValidation = couponCode ? validateCoupon(couponCode) : { valid: false, discountPercent: 0, message: '' };
    const subtotal = course.price;
    const discountAmount = couponValidation.valid
      ? Number(((subtotal * couponValidation.discountPercent) / 100).toFixed(2))
      : 0;
    const totalAmount = Math.max(0, Number((subtotal - discountAmount).toFixed(2)));

    const order: OrderRecord = {
      id: `ord-${Date.now()}`,
      orderNumber: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
      userId: currentUser.id,
      userName: currentUser.fullName,
      itemType: 'course',
      itemId: course.id,
      itemTitle: course.title,
      subtotal,
      discountAmount,
      totalAmount,
      couponCode: couponValidation.valid ? couponCode?.trim().toUpperCase() : undefined,
      paymentMode: isRazorpayTestConfigured() ? 'razorpay_test_mode' : 'simulated_checkout',
      status: 'completed_demo',
      createdAt: new Date().toLocaleString(),
    };

    setDb((prev) => ({
      ...prev,
      enrollments: [
        ...prev.enrollments,
        {
          id: `enr-${Date.now()}`,
          studentId: currentUser.id,
          courseId: course.id,
          status: 'active',
          progressPercent: 0,
          enrolledAt: new Date().toISOString(),
        },
      ],
      orders: [order, ...prev.orders],
      notifications: [
        {
          id: `notif-${Date.now()}`,
          channel: 'email',
          templateName: 'Course Enrollment & Order Confirmation',
          recipientLabel: currentUser.email,
          messagePreview: `Enrolled in ${course.title} (${order.orderNumber} — Demo Checkout $${totalAmount.toFixed(2)}).`,
          providerStatus: 'Simulated log (Email provider placeholder)',
          createdAt: new Date().toLocaleString(),
        },
        ...prev.notifications,
      ],
    }));

    showToast('success', `Enrolled in "${course.title}" (${order.orderNumber}).`);
    return { ok: true, message: `Enrolled in ${course.title}.`, order };
  };

  const updateLessonProgress = (
    lessonId: string,
    watchedPercent: number,
    positionSeconds: number
  ): { newlyCompleted: boolean } => {
    if (!currentUser) return { newlyCompleted: false };
    let newlyCompleted = false;
    setDb((prev) => {
      const res = recordLessonWatchProgress(prev, currentUser.id, lessonId, watchedPercent, positionSeconds);
      newlyCompleted = res.newlyCompleted;
      return res.nextState;
    });
    if (newlyCompleted) {
      showToast(
        'success',
        `Lesson completed (${COMPLETION_THRESHOLD_PERCENT}% Standard threshold reached). Next lesson unlocked.`
      );
    }
    return { newlyCompleted };
  };

  const submitQuizAttempt = (
    quizId: string,
    answers: Record<string, number>
  ): { scorePercent: number; passed: boolean; totalQuestions: number; correctCount: number } => {
    const quiz = db.quizzes.find((q) => q.id === quizId);
    const questions = db.quizQuestions.filter((q) => q.quizId === quizId);
    const totalQuestions = Math.max(questions.length, 1);
    let correctCount = 0;

    questions.forEach((q) => {
      if (answers[q.id] === q.correctOptionIndex) {
        correctCount += 1;
      }
    });

    const scorePercent = Number(((correctCount / totalQuestions) * 100).toFixed(1));
    const passingScore = quiz?.passingScore ?? 70;
    const passed = scorePercent >= passingScore;

    if (currentUser && quiz) {
      const attempt: QuizAttempt = {
        id: `att-${Date.now()}`,
        quizId: quiz.id,
        courseId: quiz.courseId,
        studentId: currentUser.id,
        scorePercent,
        passed,
        answers,
        submittedAt: new Date().toLocaleString(),
      };

      setDb((prev) => ({
        ...prev,
        quizAttempts: [attempt, ...prev.quizAttempts],
        users: prev.users.map((u) =>
          u.id === currentUser.id
            ? {
                ...u,
                learningPoints: u.learningPoints + (passed ? 100 : 20),
              }
            : u
        ),
      }));
    }

    return { scorePercent, passed, totalQuestions, correctCount };
  };

  const claimCertificate = (
    courseId: string
  ): { ok: boolean; certificate?: CertificateRecord; reason?: string } => {
    if (!currentUser) {
      return { ok: false, reason: 'Please sign in to claim a certificate.' };
    }
    let result: { ok: boolean; certificate?: CertificateRecord; reason?: string } = {
      ok: false,
      reason: 'Unable to verify completion.',
    };

    setDb((prev) => {
      const out = issueCertificateIfEligible(prev, currentUser.id, courseId);
      if (out.certificate) {
        result = { ok: true, certificate: out.certificate };
        return out.nextState;
      }
      result = { ok: false, reason: out.reason };
      return prev;
    });

    if (result.ok && result.certificate) {
      showToast('success', `Certificate issued: ${result.certificate.certificateCode}`);
    } else if (result.reason) {
      showToast('info', result.reason);
    }

    return result;
  };

  const createWebinar = (payload: Omit<Webinar, 'id'>) => {
    const item: Webinar = { ...payload, id: `web-${Date.now()}` };
    setDb((prev) => ({ ...prev, webinars: [item, ...prev.webinars] }));
    showToast('success', `Webinar "${item.title}" scheduled.`);
  };

  const registerForWebinar = (webinarId: string): { ok: boolean; message: string } => {
    if (!currentUser) {
      return { ok: false, message: 'Sign in as a student to register for webinars.' };
    }
    const already = db.webinarRegistrations.some(
      (r) => r.webinarId === webinarId && r.studentId === currentUser.id
    );
    if (already) {
      return { ok: true, message: 'You are already registered for this webinar.' };
    }
    const webinar = db.webinars.find((w) => w.id === webinarId);
    setDb((prev) => ({
      ...prev,
      webinarRegistrations: [
        ...prev.webinarRegistrations,
        {
          id: `wreg-${Date.now()}`,
          webinarId,
          studentId: currentUser.id,
          registeredAt: new Date().toLocaleString(),
        },
      ],
      notifications: [
        {
          id: `notif-${Date.now()}`,
          channel: 'whatsapp',
          templateName: 'Webinar Registration Reminder',
          recipientLabel: currentUser.fullName,
          messagePreview: `Registered for "${webinar?.title ?? 'Upcoming Webinar'}" (${webinar?.scheduledLabel ?? ''}).`,
          providerStatus: 'Simulated log (WhatsApp Business API placeholder)',
          createdAt: new Date().toLocaleString(),
        },
        ...prev.notifications,
      ],
    }));
    showToast('success', 'Webinar registration confirmed.');
    return { ok: true, message: 'Registration confirmed.' };
  };

  const createWorkshop = (payload: Omit<Workshop, 'id' | 'seatsTaken' | 'registeredStudentIds'>) => {
    const ws: Workshop = {
      ...payload,
      id: `wk-${Date.now()}`,
      seatsTaken: 0,
      registeredStudentIds: [],
    };
    setDb((prev) => ({ ...prev, workshops: [ws, ...prev.workshops] }));
    showToast('success', `Workshop "${ws.title}" created.`);
  };

  const registerForWorkshop = (workshopId: string): { ok: boolean; message: string } => {
    if (!currentUser) {
      return { ok: false, message: 'Sign in as a student to reserve a workshop seat.' };
    }
    const ws = db.workshops.find((w) => w.id === workshopId);
    if (!ws) return { ok: false, message: 'Workshop not found.' };
    if (ws.registeredStudentIds.includes(currentUser.id)) {
      return { ok: true, message: 'Your seat is already reserved.' };
    }
    if (ws.seatsTaken >= ws.seatsTotal) {
      return { ok: false, message: 'Workshop seats are full.' };
    }
    setDb((prev) => ({
      ...prev,
      workshops: prev.workshops.map((w) =>
        w.id === workshopId
          ? {
              ...w,
              seatsTaken: w.seatsTaken + 1,
              registeredStudentIds: [...w.registeredStudentIds, currentUser.id],
            }
          : w
      ),
    }));
    showToast('success', `Seat reserved for "${ws.title}".`);
    return { ok: true, message: 'Seat reserved.' };
  };

  const createCommunityPost = (payload: {
    topicCategory: string;
    title: string;
    body: string;
  }): { ok: boolean; error?: string } => {
    if (!currentUser) return { ok: false, error: 'Sign in to post a discussion topic.' };
    if (!payload.title.trim() || !payload.body.trim()) {
      return { ok: false, error: 'Please provide both a discussion title and message.' };
    }
    const post: CommunityPost = {
      id: `post-${Date.now()}`,
      authorId: currentUser.id,
      authorName: currentUser.fullName,
      authorRole: currentUser.role,
      topicCategory: payload.topicCategory || 'General Study',
      title: payload.title.trim(),
      body: payload.body.trim(),
      createdAt: new Date().toLocaleString(),
      isDemoRecord: false,
    };
    setDb((prev) => ({ ...prev, communityPosts: [post, ...prev.communityPosts] }));
    showToast('success', 'Discussion topic published.');
    return { ok: true };
  };

  const addCommunityComment = (postId: string, body: string): { ok: boolean; error?: string } => {
    if (!currentUser) return { ok: false, error: 'Sign in to reply.' };
    if (!body.trim()) return { ok: false, error: 'Reply cannot be empty.' };
    setDb((prev) => ({
      ...prev,
      communityComments: [
        ...prev.communityComments,
        {
          id: `cmt-${Date.now()}`,
          postId,
          authorId: currentUser.id,
          authorName: currentUser.fullName,
          body: body.trim(),
          createdAt: new Date().toLocaleString(),
        },
      ],
    }));
    showToast('success', 'Reply added.');
    return { ok: true };
  };

  const addToCart = (productId: string) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === productId);
      if (existing) {
        return prev.map((i) =>
          i.productId === productId ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { productId, quantity: 1 }];
    });
    showToast('success', 'Added item to cart.');
  };

  const updateCartQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, quantity: qty } : i))
    );
  };

  const clearCart = () => setCart([]);

  const validateCoupon = (
    code: string
  ): { valid: boolean; discountPercent: number; message: string } => {
    const clean = code.trim().toUpperCase();
    if (!clean) {
      return { valid: false, discountPercent: 0, message: 'Enter a coupon code.' };
    }
    const found = db.coupons.find((c) => c.code.toUpperCase() === clean && c.active);
    if (!found) {
      return { valid: false, discountPercent: 0, message: 'Invalid or inactive coupon code.' };
    }
    return {
      valid: true,
      discountPercent: found.discountPercent,
      message: `${found.code} applied (${found.discountPercent}% off).`,
    };
  };

  const checkoutCart = (
    couponCode?: string
  ): { ok: boolean; order?: OrderRecord; message: string } => {
    if (!currentUser) {
      return { ok: false, message: 'Sign in to complete checkout.' };
    }
    if (cart.length === 0) {
      return { ok: false, message: 'Your cart is empty.' };
    }

    const lineSummaries = cart
      .map((item) => {
        const prod = db.products.find((p) => p.id === item.productId);
        return prod ? `${prod.title} ×${item.quantity}` : null;
      })
      .filter(Boolean) as string[];

    const subtotal = cart.reduce((sum, item) => {
      const prod = db.products.find((p) => p.id === item.productId);
      return sum + (prod ? prod.price * item.quantity : 0);
    }, 0);

    const couponRes = couponCode ? validateCoupon(couponCode) : { valid: false, discountPercent: 0, message: '' };
    const discountAmount = couponRes.valid
      ? Number(((subtotal * couponRes.discountPercent) / 100).toFixed(2))
      : 0;
    const totalAmount = Math.max(0, Number((subtotal - discountAmount).toFixed(2)));

    const order: OrderRecord = {
      id: `ord-${Date.now()}`,
      orderNumber: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
      userId: currentUser.id,
      userName: currentUser.fullName,
      itemType: 'product',
      itemId: cart[0].productId,
      itemTitle: lineSummaries.join(', ') || 'Store Order',
      subtotal,
      discountAmount,
      totalAmount,
      couponCode: couponRes.valid ? couponCode?.trim().toUpperCase() : undefined,
      paymentMode: isRazorpayTestConfigured() ? 'razorpay_test_mode' : 'simulated_checkout',
      status: 'completed_demo',
      createdAt: new Date().toLocaleString(),
    };

    setDb((prev) => ({
      ...prev,
      orders: [order, ...prev.orders],
      notifications: [
        {
          id: `notif-${Date.now()}`,
          channel: 'email',
          templateName: 'Store Order Receipt (Simulated)',
          recipientLabel: currentUser.email,
          messagePreview: `Order ${order.orderNumber} recorded for $${totalAmount.toFixed(2)} (${order.itemTitle}).`,
          providerStatus: 'Simulated checkout log',
          createdAt: new Date().toLocaleString(),
        },
        ...prev.notifications,
      ],
    }));

    setCart([]);
    showToast('success', `Simulated checkout complete (${order.orderNumber}).`);
    return { ok: true, order, message: `Order ${order.orderNumber} recorded.` };
  };

  const createProduct = (payload: Omit<LmsDatabaseState['products'][number], 'id' | 'slug'>) => {
    const prod = {
      ...payload,
      id: `prd-${Date.now()}`,
      slug: payload.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    };
    setDb((prev) => ({ ...prev, products: [prod, ...prev.products] }));
    showToast('success', `Product "${prod.title}" added to store.`);
  };

  const createCoupon = (payload: Omit<LmsDatabaseState['coupons'][number], 'id'>) => {
    const cpn = {
      ...payload,
      id: `cpn-${Date.now()}`,
      code: payload.code.trim().toUpperCase(),
    };
    setDb((prev) => ({ ...prev, coupons: [cpn, ...prev.coupons] }));
    showToast('success', `Coupon "${cpn.code}" created.`);
  };

  const submitPublicForm = (payload: Omit<FormSubmission, 'id' | 'createdAt'>) => {
    const sub: FormSubmission = {
      ...payload,
      id: `sub-${Date.now()}`,
      createdAt: new Date().toLocaleString(),
    };
    setDb((prev) => ({
      ...prev,
      formSubmissions: [sub, ...prev.formSubmissions],
    }));
    showToast('success', 'Submission saved to Standard records.');
  };

  const createBlogPost = (payload: Omit<BlogPost, 'id' | 'slug'>) => {
    const post: BlogPost = {
      ...payload,
      id: `blg-${Date.now()}`,
      slug: payload.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    };
    setDb((prev) => ({ ...prev, blogPosts: [post, ...prev.blogPosts] }));
    showToast('success', `Article "${post.title}" published.`);
  };

  const sendNotification = (payload: {
    channel: 'email' | 'whatsapp';
    templateName: string;
    recipientLabel: string;
    messagePreview: string;
  }) => {
    const log = {
      id: `notif-${Date.now()}`,
      channel: payload.channel,
      templateName: payload.templateName,
      recipientLabel: payload.recipientLabel,
      messagePreview: payload.messagePreview,
      providerStatus:
        payload.channel === 'whatsapp'
          ? 'Logged in Standard (WhatsApp Business API placeholder)'
          : 'Logged in Standard (Email provider placeholder)',
      createdAt: new Date().toLocaleString(),
    };
    setDb((prev) => ({ ...prev, notifications: [log, ...prev.notifications] }));
    showToast('success', `${payload.channel.toUpperCase()} notification queued in Standard log.`);
  };

  const updatePlatformSettings = (updates: Partial<PlatformSettings>) => {
    setDb((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...updates },
    }));
    showToast('success', 'White-label branding & settings updated.');
  };

  const updateLandingSection = (
    sectionKey: 'hero' | 'process' | 'faq',
    updates: { headline: string; subheadline: string; ctaLabel: string }
  ) => {
    setDb((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        landingSections: prev.settings.landingSections.map((sec) =>
          sec.sectionKey === sectionKey ? { ...sec, ...updates } : sec
        ),
      },
    }));
    showToast('success', `Updated "${sectionKey}" landing section.`);
  };

  const createQuizWithQuestion = (
    quizPayload: Omit<Quiz, 'id'>,
    questionPayload: Omit<QuizQuestion, 'id' | 'quizId'>
  ) => {
    const existingQuiz = db.quizzes.find((q) => q.courseId === quizPayload.courseId);
    const quizId = existingQuiz ? existingQuiz.id : `qz-${Date.now()}`;
    const question: QuizQuestion = {
      ...questionPayload,
      id: `qq-${Date.now()}`,
      quizId,
    };
    setDb((prev) => ({
      ...prev,
      quizzes: existingQuiz
        ? prev.quizzes.map((q) => (q.id === quizId ? { ...q, ...quizPayload } : q))
        : [{ ...quizPayload, id: quizId }, ...prev.quizzes],
      quizQuestions: [...prev.quizQuestions, question],
    }));
    showToast('success', 'Quiz and question saved.');
  };

  const updateProfileBio = (fullName: string, bio: string) => {
    if (!currentUser) return;
    setDb((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id ? { ...u, fullName: fullName.trim() || u.fullName, bio } : u
      ),
    }));
    showToast('success', 'Profile details updated.');
  };

  return (
    <LmsContext.Provider
      value={{
        db,
        currentUser,
        cart,
        toasts,
        showToast,
        dismissToast,
        loginWithDemoAccount,
        loginWithEmail,
        registerStudent,
        logout,
        resetAllDemoData,
        createLevel,
        assignStudentLevel,
        createCourse,
        updateCourse,
        deleteCourse,
        createModule,
        deleteModule,
        createLesson,
        deleteLesson,
        enrollInCourse,
        updateLessonProgress,
        submitQuizAttempt,
        claimCertificate,
        createWebinar,
        registerForWebinar,
        createWorkshop,
        registerForWorkshop,
        createCommunityPost,
        addCommunityComment,
        addToCart,
        updateCartQty,
        clearCart,
        validateCoupon,
        checkoutCart,
        createProduct,
        createCoupon,
        submitPublicForm,
        createBlogPost,
        sendNotification,
        updatePlatformSettings,
        updateLandingSection,
        createQuizWithQuestion,
        updateProfileBio,
      }}
    >
      {children}
    </LmsContext.Provider>
  );
};

export function useLms(): LmsContextValue {
  const ctx = useContext(LmsContext);
  if (!ctx) throw new Error('useLms must be used within LmsProvider');
  return ctx;
}

export type { UserRole };
