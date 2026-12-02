export type UserRole = 'super_admin' | 'instructor' | 'student';

export interface LearningLevel {
  id: string;
  code: string;
  name: string;
  rank: number;
  description: string;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  levelId: string | null;
  avatarInitials: string;
  bio: string;
  learningPoints: number;
  badges: string[];
  isActive: boolean;
  demoPasswordHint?: string;
}

export interface InstructorRecord {
  id: string;
  profileId: string;
  name: string;
  email: string;
  headline: string;
  specialty: string;
  yearsExperience: number;
  bio: string;
  isSampleDemo?: boolean;
}

export interface LessonResource {
  id: string;
  title: string;
  fileType: 'PDF' | 'Workbook' | 'Cheatsheet';
  sizeLabel: string;
  summaryText: string;
}

export interface Lesson {
  id: string;
  moduleId: string;
  courseId: string;
  title: string;
  description: string;
  videoUrl: string;
  durationSeconds: number;
  sortOrder: number;
  resources: LessonResource[];
}

export interface CourseModule {
  id: string;
  courseId: string;
  title: string;
  summary: string;
  sortOrder: number;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  levelId: string;
  instructorId: string;
  thumbnailUrl: string;
  coverTone: 'forest' | 'coral' | 'yellow' | 'sky';
  featured?: boolean;
  price: number;
  durationHours: number;
  isPublished: boolean;
  createdAt: string;
}

export interface Enrollment {
  id: string;
  studentId: string;
  courseId: string;
  status: 'active' | 'completed';
  progressPercent: number;
  enrolledAt: string;
  completedAt?: string;
}

export interface LessonProgress {
  id: string;
  studentId: string;
  lessonId: string;
  courseId: string;
  watchedPercent: number;
  lastPositionSeconds: number;
  isCompleted: boolean;
  completedAt?: string;
}

export interface QuizQuestion {
  id: string;
  quizId: string;
  prompt: string;
  options: [string, string, string, string];
  correctOptionIndex: number;
  explanation: string;
  sortOrder: number;
}

export interface Quiz {
  id: string;
  courseId: string;
  moduleId?: string;
  title: string;
  passingScore: number;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  courseId: string;
  studentId: string;
  scorePercent: number;
  passed: boolean;
  answers: Record<string, number>;
  submittedAt: string;
}

export interface CertificateRecord {
  id: string;
  certificateCode: string;
  studentId: string;
  courseId: string;
  studentName: string;
  courseTitle: string;
  issuedAt: string;
}

export interface Webinar {
  id: string;
  title: string;
  description: string;
  instructorName: string;
  levelId: string | null;
  scheduledLabel: string;
  durationMinutes: number;
  providerMode: 'demo_placeholder' | 'zoom_planned' | 'webinar_gg_planned';
  meetingUrl: string;
  status: 'upcoming' | 'completed';
}

export interface WebinarRegistration {
  id: string;
  webinarId: string;
  studentId: string;
  registeredAt: string;
}

export interface Workshop {
  id: string;
  title: string;
  summary: string;
  instructorName: string;
  levelId: string | null;
  sessionLabel: string;
  imageUrl: string;
  seatsTotal: number;
  seatsTaken: number;
  registeredStudentIds: string[];
}

export interface CommunityComment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  body: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  topicCategory: string;
  title: string;
  body: string;
  createdAt: string;
  isDemoRecord: boolean;
}

export interface MembershipPlan {
  id: string;
  studentId: string;
  planName: string;
  billingCycle: 'Monthly' | 'Annual';
  status: 'active' | 'paused';
  renewsOn: string;
  price: number;
}

export interface StoreProduct {
  id: string;
  slug: string;
  title: string;
  category: 'E-Book' | 'Resource Pack' | 'Merchandise';
  description: string;
  imageUrl: string;
  price: number;
  fulfillmentNote: string;
  isDemoRecord: boolean;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface Coupon {
  id: string;
  code: string;
  discountPercent: number;
  active: boolean;
  expiresLabel: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId: string;
  userName: string;
  itemType: 'course' | 'product';
  itemId: string;
  itemTitle: string;
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  couponCode?: string;
  paymentMode: 'simulated_checkout' | 'razorpay_test_mode';
  status: 'completed_demo' | 'refunded_demo';
  createdAt: string;
}

export interface NotificationLog {
  id: string;
  channel: 'email' | 'whatsapp' | 'system';
  templateName: string;
  recipientLabel: string;
  messagePreview: string;
  providerStatus: string;
  createdAt: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  authorName: string;
  category: string;
  publishedAt: string;
}

export interface FormSubmission {
  id: string;
  formType: 'contact' | 'inquiry' | 'registration';
  fullName: string;
  email: string;
  topic: string;
  message: string;
  createdAt: string;
}

export interface LandingSectionConfig {
  id: string;
  sectionKey: 'hero' | 'process' | 'faq';
  headline: string;
  subheadline: string;
  ctaLabel: string;
}

export interface PlatformSettings {
  academyName: string;
  tagline: string;
  logoText: string;
  primaryColor: string;
  secondaryColor: string;
  contactEmail: string;
  contactPhone: string;
  addressLine: string;
  footerNote: string;
  customDomainPlaceholder: string;
  drmBoundaryNote: string;
  landingSections: LandingSectionConfig[];
}

export interface LmsDatabaseState {
  levels: LearningLevel[];
  users: UserProfile[];
  instructors: InstructorRecord[];
  courses: Course[];
  modules: CourseModule[];
  lessons: Lesson[];
  enrollments: Enrollment[];
  lessonProgress: LessonProgress[];
  quizzes: Quiz[];
  quizQuestions: QuizQuestion[];
  quizAttempts: QuizAttempt[];
  certificates: CertificateRecord[];
  webinars: Webinar[];
  webinarRegistrations: WebinarRegistration[];
  workshops: Workshop[];
  communityPosts: CommunityPost[];
  communityComments: CommunityComment[];
  memberships: MembershipPlan[];
  products: StoreProduct[];
  coupons: Coupon[];
  orders: OrderRecord[];
  notifications: NotificationLog[];
  blogPosts: BlogPost[];
  formSubmissions: FormSubmission[];
  settings: PlatformSettings;
}
