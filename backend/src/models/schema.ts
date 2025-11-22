import {
  pgTable,
  uuid,
  varchar,
  timestamp,
  boolean,
  text,
  pgEnum,
  integer,
  decimal,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// ============================================================================
// ENUMS
// ============================================================================

// User roles enum
export const userRoleEnum = pgEnum('user_role', ['admin', 'student']);

// Subject enum for NEET
export const subjectEnum = pgEnum('subject', ['physics', 'chemistry', 'biology']);

// Question difficulty enum
export const difficultyEnum = pgEnum('difficulty', ['easy', 'medium', 'hard']);

// Question type enum
export const questionTypeEnum = pgEnum('question_type', [
  'single_correct',
  'multiple_correct',
  'assertion_reason',
  'integer_type',
]);

// Exam status enum
export const examStatusEnum = pgEnum('exam_status', ['draft', 'published', 'archived']);

// Student exam status enum
export const studentExamStatusEnum = pgEnum('student_exam_status', [
  'not_started',
  'in_progress',
  'submitted',
  'evaluated',
]);

// Mock test type enum
export const mockTestTypeEnum = pgEnum('mock_test_type', [
  'full_test',
  'subject_wise',
  'chapter_wise',
]);

// Book upload status enum
export const bookUploadStatusEnum = pgEnum('book_upload_status', [
  'pending',
  'processing',
  'completed',
  'failed',
]);

// ============================================================================
// USERS TABLE
// ============================================================================

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password: text('password').notNull(), // bcrypt hashed password
  name: varchar('name', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 15 }),
  role: userRoleEnum('role').notNull().default('student'),
  registrationNumber: varchar('registration_number', { length: 50 }).unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  resetPasswordToken: text('reset_password_token'),
  resetPasswordExpiry: timestamp('reset_password_expiry'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ============================================================================
// PAPERS TABLE (Year-wise NEET papers)
// ============================================================================

export const papers = pgTable('papers', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: varchar('title', { length: 255 }).notNull(), // e.g., "NEET 2023"
  description: text('description'),
  year: integer('year').notNull(), // 2023, 2024, etc.
  duration: integer('duration').notNull(), // in minutes (180 for NEET)
  totalMarks: integer('total_marks').notNull().default(720), // 720 for NEET
  totalQuestions: integer('total_questions').notNull().default(180), // 180 for NEET
  status: examStatusEnum('status').notNull().default('draft'),
  publishedAt: timestamp('published_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ============================================================================
// BOOKS TABLE (PDF uploads for question extraction)
// ============================================================================

export const books = pgTable('books', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  filename: varchar('filename', { length: 500 }).notNull(), // Original filename
  filePath: text('file_path').notNull(), // Path where file is stored
  fileSize: integer('file_size').notNull(), // File size in bytes
  subject: subjectEnum('subject'), // Physics, Chemistry, or Biology
  uploadStatus: bookUploadStatusEnum('upload_status').notNull().default('pending'),
  totalQuestionsExtracted: integer('total_questions_extracted').default(0),
  uploadedBy: uuid('uploaded_by').references(() => users.id, { onDelete: 'set null' }),
  processingStartedAt: timestamp('processing_started_at'),
  processingCompletedAt: timestamp('processing_completed_at'),
  errorMessage: text('error_message'), // Error details if processing failed
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ============================================================================
// CHAPTERS TABLE (For organizing questions by chapter)
// ============================================================================

export const chapters = pgTable('chapters', {
  id: uuid('id').primaryKey().defaultRandom(),
  bookId: uuid('book_id').references(() => books.id, { onDelete: 'cascade' }),
  chapterNumber: integer('chapter_number').notNull(), // e.g., 1, 2, 3
  name: varchar('name', { length: 500 }).notNull(), // e.g., "Units and Measurements"
  subject: subjectEnum('subject').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ============================================================================
// TOPICS TABLE (For organizing questions by topic within chapters)
// ============================================================================

export const topics = pgTable('topics', {
  id: uuid('id').primaryKey().defaultRandom(),
  chapterId: uuid('chapter_id')
    .references(() => chapters.id, { onDelete: 'cascade' })
    .notNull(),
  topicNumber: integer('topic_number').notNull(), // e.g., 1, 2
  name: varchar('name', { length: 500 }).notNull(), // e.g., "Units", "Errors in Measurement and Significant Figure"
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ============================================================================
// QUESTIONS TABLE
// ============================================================================

export const questions = pgTable('questions', {
  id: uuid('id').primaryKey().defaultRandom(),
  paperId: uuid('paper_id').references(() => papers.id, { onDelete: 'cascade' }),
  bookId: uuid('book_id').references(() => books.id, { onDelete: 'set null' }), // Source book if extracted from PDF
  chapterId: uuid('chapter_id').references(() => chapters.id, { onDelete: 'set null' }), // Reference to chapter
  topicId: uuid('topic_id').references(() => topics.id, { onDelete: 'set null' }), // Reference to topic
  subject: subjectEnum('subject').notNull(),
  topic: varchar('topic', { length: 255 }).notNull(), // e.g., "Mechanics", "Organic Chemistry"
  subtopic: varchar('subtopic', { length: 255 }), // e.g., "Newton's Laws", "Alkanes"
  examYear: integer('exam_year'), // Year extracted from exam marker, e.g., 2020 from [NEET (Sep.) 2020]
  examType: varchar('exam_type', { length: 100 }), // e.g., "NEET", "CBSE AIPMT"
  questionText: text('question_text').notNull(),
  questionImage: text('question_image'), // URL to question image if any
  questionType: questionTypeEnum('question_type').notNull().default('single_correct'),
  optionA: text('option_a'),
  optionB: text('option_b'),
  optionC: text('option_c'),
  optionD: text('option_d'),
  optionAImage: text('option_a_image'),
  optionBImage: text('option_b_image'),
  optionCImage: text('option_c_image'),
  optionDImage: text('option_d_image'),
  correctAnswer: text('correct_answer').notNull(), // "A", "B", "C", "D", "AB", "1234" for integer type
  explanation: text('explanation'),
  explanationImage: text('explanation_image'),
  marksPositive: decimal('marks_positive', { precision: 4, scale: 2 }).notNull().default('4.00'), // +4 for correct
  marksNegative: decimal('marks_negative', { precision: 4, scale: 2 }).notNull().default('1.00'), // -1 for incorrect
  difficulty: difficultyEnum('difficulty').notNull().default('medium'),
  questionNumber: integer('question_number').notNull(), // Order in paper (1-180)
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ============================================================================
// MOCK TESTS TABLE
// ============================================================================

export const mockTests = pgTable('mock_tests', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  testType: mockTestTypeEnum('test_type').notNull().default('full_test'),
  subject: subjectEnum('subject'), // NULL for full test, specific for subject-wise
  duration: integer('duration').notNull(), // in minutes
  totalMarks: integer('total_marks').notNull(),
  totalQuestions: integer('total_questions').notNull(),
  status: examStatusEnum('status').notNull().default('draft'),
  publishedAt: timestamp('published_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ============================================================================
// MOCK TEST QUESTIONS (Many-to-many relationship)
// ============================================================================

export const mockTestQuestions = pgTable('mock_test_questions', {
  id: uuid('id').primaryKey().defaultRandom(),
  mockTestId: uuid('mock_test_id')
    .references(() => mockTests.id, { onDelete: 'cascade' })
    .notNull(),
  questionId: uuid('question_id')
    .references(() => questions.id, { onDelete: 'cascade' })
    .notNull(),
  questionOrder: integer('question_order').notNull(), // Order in mock test
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ============================================================================
// STUDENT EXAMS (Exam attempts by students)
// ============================================================================

export const studentExams = pgTable('student_exams', {
  id: uuid('id').primaryKey().defaultRandom(),
  studentId: uuid('student_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  paperId: uuid('paper_id').references(() => papers.id, { onDelete: 'cascade' }),
  mockTestId: uuid('mock_test_id').references(() => mockTests.id, { onDelete: 'cascade' }),
  status: studentExamStatusEnum('status').notNull().default('not_started'),
  startTime: timestamp('start_time'),
  endTime: timestamp('end_time'),
  submittedAt: timestamp('submitted_at'),
  totalScore: decimal('total_score', { precision: 6, scale: 2 }),
  correctAnswers: integer('correct_answers').default(0),
  incorrectAnswers: integer('incorrect_answers').default(0),
  unanswered: integer('unanswered').default(0),
  markedForReview: integer('marked_for_review').default(0),
  timeSpent: integer('time_spent'), // in seconds
  percentile: decimal('percentile', { precision: 5, scale: 2 }),
  rank: integer('rank'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ============================================================================
// STUDENT ANSWERS
// ============================================================================

export const studentAnswers = pgTable('student_answers', {
  id: uuid('id').primaryKey().defaultRandom(),
  studentExamId: uuid('student_exam_id')
    .references(() => studentExams.id, { onDelete: 'cascade' })
    .notNull(),
  questionId: uuid('question_id')
    .references(() => questions.id, { onDelete: 'cascade' })
    .notNull(),
  selectedAnswer: text('selected_answer'), // NULL if unanswered
  isCorrect: boolean('is_correct'),
  marksObtained: decimal('marks_obtained', { precision: 4, scale: 2 }),
  isMarkedForReview: boolean('is_marked_for_review').default(false),
  timeSpent: integer('time_spent'), // in seconds for this question
  answeredAt: timestamp('answered_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ============================================================================
// QUESTION PRACTICE (For questionwise practice tracking)
// ============================================================================

export const questionPractice = pgTable('question_practice', {
  id: uuid('id').primaryKey().defaultRandom(),
  studentId: uuid('student_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  questionId: uuid('question_id')
    .references(() => questions.id, { onDelete: 'cascade' })
    .notNull(),
  subject: subjectEnum('subject').notNull(),
  topic: varchar('topic', { length: 255 }).notNull(),
  selectedAnswer: text('selected_answer'),
  isCorrect: boolean('is_correct'),
  attemptCount: integer('attempt_count').default(1),
  lastAttemptedAt: timestamp('last_attempted_at').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ============================================================================
// CONTACT MESSAGES (For contact us page)
// ============================================================================

export const contactMessages = pgTable('contact_messages', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 15 }),
  subject: varchar('subject', { length: 255 }).notNull(),
  message: text('message').notNull(),
  isRead: boolean('is_read').default(false),
  repliedAt: timestamp('replied_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ============================================================================
// RELATIONS
// ============================================================================

export const usersRelations = relations(users, ({ many }) => ({
  studentExams: many(studentExams),
  questionPractice: many(questionPractice),
}));

export const papersRelations = relations(papers, ({ many }) => ({
  questions: many(questions),
  studentExams: many(studentExams),
}));

export const booksRelations = relations(books, ({ one, many }) => ({
  uploadedByUser: one(users, {
    fields: [books.uploadedBy],
    references: [users.id],
  }),
  chapters: many(chapters),
  questions: many(questions),
}));

export const chaptersRelations = relations(chapters, ({ one, many }) => ({
  book: one(books, {
    fields: [chapters.bookId],
    references: [books.id],
  }),
  topics: many(topics),
  questions: many(questions),
}));

export const topicsRelations = relations(topics, ({ one, many }) => ({
  chapter: one(chapters, {
    fields: [topics.chapterId],
    references: [chapters.id],
  }),
  questions: many(questions),
}));

export const questionsRelations = relations(questions, ({ one, many }) => ({
  paper: one(papers, {
    fields: [questions.paperId],
    references: [papers.id],
  }),
  book: one(books, {
    fields: [questions.bookId],
    references: [books.id],
  }),
  chapter: one(chapters, {
    fields: [questions.chapterId],
    references: [chapters.id],
  }),
  topic: one(topics, {
    fields: [questions.topicId],
    references: [topics.id],
  }),
  mockTestQuestions: many(mockTestQuestions),
  studentAnswers: many(studentAnswers),
  questionPractice: many(questionPractice),
}));

export const mockTestsRelations = relations(mockTests, ({ many }) => ({
  mockTestQuestions: many(mockTestQuestions),
  studentExams: many(studentExams),
}));

export const mockTestQuestionsRelations = relations(mockTestQuestions, ({ one }) => ({
  mockTest: one(mockTests, {
    fields: [mockTestQuestions.mockTestId],
    references: [mockTests.id],
  }),
  question: one(questions, {
    fields: [mockTestQuestions.questionId],
    references: [questions.id],
  }),
}));

export const studentExamsRelations = relations(studentExams, ({ one, many }) => ({
  student: one(users, {
    fields: [studentExams.studentId],
    references: [users.id],
  }),
  paper: one(papers, {
    fields: [studentExams.paperId],
    references: [papers.id],
  }),
  mockTest: one(mockTests, {
    fields: [studentExams.mockTestId],
    references: [mockTests.id],
  }),
  studentAnswers: many(studentAnswers),
}));

export const studentAnswersRelations = relations(studentAnswers, ({ one }) => ({
  studentExam: one(studentExams, {
    fields: [studentAnswers.studentExamId],
    references: [studentExams.id],
  }),
  question: one(questions, {
    fields: [studentAnswers.questionId],
    references: [questions.id],
  }),
}));

export const questionPracticeRelations = relations(questionPractice, ({ one }) => ({
  student: one(users, {
    fields: [questionPractice.studentId],
    references: [users.id],
  }),
  question: one(questions, {
    fields: [questionPractice.questionId],
    references: [questions.id],
  }),
}));

// ============================================================================
// TYPE EXPORTS
// ============================================================================

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Paper = typeof papers.$inferSelect;
export type NewPaper = typeof papers.$inferInsert;

export type Book = typeof books.$inferSelect;
export type NewBook = typeof books.$inferInsert;

export type Chapter = typeof chapters.$inferSelect;
export type NewChapter = typeof chapters.$inferInsert;

export type Topic = typeof topics.$inferSelect;
export type NewTopic = typeof topics.$inferInsert;

export type Question = typeof questions.$inferSelect;
export type NewQuestion = typeof questions.$inferInsert;

export type MockTest = typeof mockTests.$inferSelect;
export type NewMockTest = typeof mockTests.$inferInsert;

export type MockTestQuestion = typeof mockTestQuestions.$inferSelect;
export type NewMockTestQuestion = typeof mockTestQuestions.$inferInsert;

export type StudentExam = typeof studentExams.$inferSelect;
export type NewStudentExam = typeof studentExams.$inferInsert;

export type StudentAnswer = typeof studentAnswers.$inferSelect;
export type NewStudentAnswer = typeof studentAnswers.$inferInsert;

export type QuestionPractice = typeof questionPractice.$inferSelect;
export type NewQuestionPractice = typeof questionPractice.$inferInsert;

export type ContactMessage = typeof contactMessages.$inferSelect;
export type NewContactMessage = typeof contactMessages.$inferInsert;
