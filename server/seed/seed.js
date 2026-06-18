// ============================================================
//  SkillSphere — Complete MongoDB Seed
//  Run: node server/seed.js
//  OR:  cd server && node seed.js
// ============================================================

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/skillsphere';

// ── Helpers ──────────────────────────────────────────────────
const id  = () => new mongoose.Types.ObjectId();
const now = () => new Date();
const daysAgo = (n) => new Date(Date.now() - n * 86400000);
const slug = (str) => str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// ── Schemas (inline — mirrors your models) ───────────────────
const userSchema = new mongoose.Schema({
  name: String, email: String, passwordHash: { type: String, select: false },
  role: { type: String, enum: ['student','trainer','recruiter','admin'], default: 'student' },
  avatarUrl: String, bio: String, skills: [String],
  education: [{ school: String, degree: String, field: String, startYear: Number, endYear: Number }],
  experience: [{ company: String, title: String, startDate: Date, endDate: Date, summary: String }],
  socialLinks: { linkedin: String, github: String, twitter: String },
  portfolioLinks: [String],
  company: { name: String, website: String, verified: Boolean },
  refreshTokens: [{ tokenId: String, createdAt: Date }],
  resume: { fileName: String, parsedText: String, score: Number, aiFeedback: String },
  recentViewedCourses: [{ course: mongoose.Schema.Types.ObjectId, lessonId: mongoose.Schema.Types.ObjectId, viewedAt: Date }],
  settings: { emailAnnouncements: Boolean, jobAlerts: Boolean, darkMode: Boolean },
  savedJobs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Job' }],
  enrolledCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
  isActive: { type: Boolean, default: true },
  referralCode: String, referredBy: mongoose.Schema.Types.ObjectId, referralCount: Number,
  xp: { type: Number, default: 0 },
  level: { type: Number, default: 1 },
  xpToNext: { type: Number, default: 200 },
  streak: { type: Number, default: 0 },
  badgeCount: { type: Number, default: 0 },
  lastLoginAt: Date,
}, { timestamps: true });

const courseSchema = new mongoose.Schema({
  title: String, slug: String, description: String,
  trainer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  category: String, level: { type: String, enum: ['Beginner','Intermediate','Advanced'] },
  price: { type: Number, default: 0 }, premium: Boolean,
  thumbnailUrl: String, promoVideoUrl: String,
  lessons: [{
    title: String, summary: String, videoUrl: String,
    duration: Number, durationMinutes: Number, order: Number, free: Boolean,
  }],
  tags: [String], published: Boolean,
  ratingAverage: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
  reviews: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rating: Number, headline: String, comment: String, createdAt: Date,
  }],
  enrollmentCount: { type: Number, default: 0 },
  xpReward: { type: Number, default: 100 },
}, { timestamps: true });

const jobSchema = new mongoose.Schema({
  title: String, slug: String, companyName: String,
  recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  description: String, location: String, remote: Boolean,
  jobType: { type: String, enum: ['Full-time','Part-time','Contract','Internship'] },
  salaryRange: String, skills: [String],
  status: { type: String, enum: ['pending','approved','rejected','closed'], default: 'approved' },
  applicationCount: { type: Number, default: 0 },
}, { timestamps: true });

const enrollmentSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  course:  { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  progressPercent: { type: Number, default: 0 },
  completedLessons: [mongoose.Schema.Types.ObjectId],
  lastLessonId: mongoose.Schema.Types.ObjectId,
  lastViewedAt: Date,
  certificateUrl: String,
}, { timestamps: true });

const certificateSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  certificateId: { type: String, unique: true },
  downloadUrl: String, issuedAt: { type: Date, default: Date.now },
});

const applicationSchema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  coverLetter: String, resumeUrl: String,
  status: { type: String, enum: ['pending','reviewing','accepted','rejected','withdrawn'], default: 'pending' },
}, { timestamps: true });

const codingChallengeSchema = new mongoose.Schema({
  title: String, slug: String, description: String,
  difficulty: { type: String, enum: ['easy','medium','hard'] },
  language: { type: String, enum: ['javascript','python'] },
  tags: [String], timeMinutes: Number,
  starterCode: String,
  testCases: [{ stdin: String, expectedOutput: String, hidden: Boolean }],
  published: Boolean, xpReward: Number,
}, { timestamps: true });

const forumThreadSchema = new mongoose.Schema({
  title: String, body: String,
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  category: { type: String, enum: ['Q&A','Showcase','Announcements','Help','General'], default: 'Q&A' },
  tags: [String], votes: { type: Number, default: 0 },
  answered: Boolean, pinned: Boolean,
  replies: [{
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    body: String, votes: Number, accepted: Boolean, createdAt: Date,
  }],
}, { timestamps: true });

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  type: String, title: String, body: String,
  link: String, readAt: Date,
}, { timestamps: true });

const paymentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  amount: Number, currency: { type: String, default: 'INR' },
  status: { type: String, enum: ['pending','paid','failed','refunded'], default: 'paid' },
  razorpayOrderId: String, razorpayPaymentId: String,
}, { timestamps: true });

const activityLogSchema = new mongoose.Schema({
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  action: String, entity: String, entityId: mongoose.Schema.Types.ObjectId,
  meta: mongoose.Schema.Types.Mixed,
}, { timestamps: true });

// ── Register models ───────────────────────────────────────────
let User, Course, Job, Enrollment, Certificate, Application,
    CodingChallenge, ForumThread, Notification, Payment, ActivityLog;

// ── Main seed function ────────────────────────────────────────
async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected to MongoDB:', MONGO_URI);

  // Register models
  User            = mongoose.model('User',            userSchema);
  Course          = mongoose.model('Course',          courseSchema);
  Job             = mongoose.model('Job',             jobSchema);
  Enrollment      = mongoose.model('Enrollment',      enrollmentSchema);
  Certificate     = mongoose.model('Certificate',     certificateSchema);
  Application     = mongoose.model('Application',     applicationSchema);
  CodingChallenge = mongoose.model('CodingChallenge', codingChallengeSchema);
  ForumThread     = mongoose.model('ForumThread',     forumThreadSchema);
  Notification    = mongoose.model('Notification',    notificationSchema);
  Payment         = mongoose.model('Payment',         paymentSchema);
  ActivityLog     = mongoose.model('ActivityLog',     activityLogSchema);

  // Clear all collections
  await Promise.all([
    User.deleteMany({}), Course.deleteMany({}), Job.deleteMany({}),
    Enrollment.deleteMany({}), Certificate.deleteMany({}), Application.deleteMany({}),
    CodingChallenge.deleteMany({}), ForumThread.deleteMany({}),
    Notification.deleteMany({}), Payment.deleteMany({}), ActivityLog.deleteMany({}),
  ]);
  console.log('🗑️  Cleared all collections');

  // ── 1. USERS ────────────────────────────────────────────────
  const hash = await bcrypt.hash('Password123', 12);

  const adminId     = id();
  const trainer1Id  = id();
  const trainer2Id  = id();
  const trainer3Id  = id();
  const recruiter1Id = id();
  const recruiter2Id = id();
  const student1Id  = id();
  const student2Id  = id();
  const student3Id  = id();

  const users = [
    {
      _id: adminId, name: 'Admin User', email: 'admin@skillsphere.com',
      passwordHash: hash, role: 'admin',
      avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=Admin&backgroundColor=7c3aed',
      skills: ['Platform Management', 'Analytics', 'Node.js'],
      isActive: true, xp: 5000, level: 10, streak: 30, badgeCount: 13,
      referralCode: 'ADM000001',
      settings: { emailAnnouncements: true, jobAlerts: true, darkMode: true },
      lastLoginAt: now(),
    },
    {
      _id: trainer1Id, name: 'Sarah Chen', email: 'sarah@skillsphere.com',
      passwordHash: hash, role: 'trainer',
      avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=Sarah&backgroundColor=2563eb',
      bio: 'Full-stack developer with 8 years experience. Ex-Google, Ex-Meta.',
      skills: ['React', 'Node.js', 'TypeScript', 'MongoDB', 'AWS'],
      socialLinks: { linkedin: 'https://linkedin.com/in/sarahchen', github: 'https://github.com/sarahchen' },
      company: { name: 'SkillSphere', website: 'https://skillsphere.com', verified: true },
      isActive: true, xp: 3200, level: 8, streak: 15, badgeCount: 9,
      referralCode: 'SAR001234',
      settings: { emailAnnouncements: true, jobAlerts: false, darkMode: true },
    },
    {
      _id: trainer2Id, name: 'Alex Kim', email: 'alex@skillsphere.com',
      passwordHash: hash, role: 'trainer',
      avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=Alex&backgroundColor=059669',
      bio: 'Data scientist and ML engineer. Author of 3 published courses on Python and AI.',
      skills: ['Python', 'Machine Learning', 'TensorFlow', 'SQL', 'Pandas'],
      socialLinks: { linkedin: 'https://linkedin.com/in/alexkim', github: 'https://github.com/alexkim' },
      isActive: true, xp: 2800, level: 7, streak: 10, badgeCount: 7,
      referralCode: 'ALE002345',
      settings: { emailAnnouncements: true, jobAlerts: false, darkMode: true },
    },
    {
      _id: trainer3Id, name: 'Priya Patel', email: 'priya@skillsphere.com',
      passwordHash: hash, role: 'trainer',
      avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=Priya&backgroundColor=dc2626',
      bio: 'DevOps engineer and cloud architect. AWS certified. 6 years in infrastructure.',
      skills: ['Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Linux', 'Terraform'],
      socialLinks: { github: 'https://github.com/priyapatel' },
      isActive: true, xp: 2100, level: 6, streak: 8, badgeCount: 5,
      referralCode: 'PRI003456',
      settings: { emailAnnouncements: false, jobAlerts: false, darkMode: true },
    },
    {
      _id: recruiter1Id, name: 'Priya Sharma', email: 'priya.hr@northwind.com',
      passwordHash: hash, role: 'recruiter',
      avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=PriyaS&backgroundColor=7c3aed',
      company: { name: 'Northwind Labs', website: 'https://northwindlabs.com', verified: true },
      isActive: true, xp: 400, level: 2, referralCode: 'PRI004567',
      settings: { emailAnnouncements: true, jobAlerts: true, darkMode: true },
    },
    {
      _id: recruiter2Id, name: 'Rajan Mehta', email: 'rajan@techcorp.io',
      passwordHash: hash, role: 'recruiter',
      avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=Rajan&backgroundColor=0891b2',
      company: { name: 'TechCorp India', website: 'https://techcorp.io', verified: true },
      isActive: true, xp: 200, level: 1, referralCode: 'RAJ005678',
      settings: { emailAnnouncements: true, jobAlerts: true, darkMode: true },
    },
    {
      _id: student1Id, name: 'muneeswari', email: 'ragavi@gmail.com',
      passwordHash: hash, role: 'student',
      avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=muneeswari&backgroundColor=7c3aed',
      bio: 'Aspiring full-stack developer. Learning MERN stack.',
      skills: ['HTML', 'CSS', 'JavaScript', 'React'],
      socialLinks: { github: 'https://github.com/muneeswari', linkedin: '' },
      isActive: true, xp: 185, level: 2, xpToNext: 200, streak: 2, badgeCount: 1,
      referralCode: 'MUN006789',
      settings: { emailAnnouncements: true, jobAlerts: true, darkMode: true },
      lastLoginAt: now(),
    },
    {
      _id: student2Id, name: 'Arjun Nair', email: 'arjun@gmail.com',
      passwordHash: hash, role: 'student',
      avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=Arjun&backgroundColor=2563eb',
      bio: 'CS student, passionate about data science and AI.',
      skills: ['Python', 'SQL', 'Machine Learning'],
      isActive: true, xp: 420, level: 3, streak: 5, badgeCount: 3,
      referralCode: 'ARJ007890',
      settings: { emailAnnouncements: true, jobAlerts: true, darkMode: true },
    },
    {
      _id: student3Id, name: 'Sneha Reddy', email: 'sneha@gmail.com',
      passwordHash: hash, role: 'student',
      avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=Sneha&backgroundColor=059669',
      bio: 'Backend developer exploring DevOps.',
      skills: ['Node.js', 'Python', 'Docker'],
      isActive: true, xp: 310, level: 2, streak: 3, badgeCount: 2,
      referralCode: 'SNE008901',
      settings: { emailAnnouncements: false, jobAlerts: true, darkMode: true },
    },
  ];

  await User.insertMany(users);
  console.log(`✅ Users seeded: ${users.length}`);

  // ── 2. COURSES ──────────────────────────────────────────────
  const c1Id = id(), c2Id = id(), c3Id = id(), c4Id = id(),
        c5Id = id(), c6Id = id(), c7Id = id(), c8Id = id();

  // Lesson helper
  const lessons = (titles) => titles.map((title, i) => ({
    _id: id(),
    title,
    summary: `In this lesson you will learn about ${title.toLowerCase()} with practical examples and exercises.`,
    videoUrl: `https://www.w3schools.com/html/mov_bbb.mp4`, // public sample video
    duration: 600 + i * 120,
    durationMinutes: 10 + i * 2,
    order: i + 1,
    free: i === 0,
  }));

  const courses = [
    {
      _id: c1Id,
      title: 'Complete MERN Stack Development',
      slug: 'complete-mern-stack-development',
      description: 'Master MongoDB, Express, React, and Node.js from scratch. Build 5 real-world projects including an e-commerce app, social media platform, and a SaaS dashboard. This comprehensive course covers REST APIs, authentication with JWT, state management with Redux, and deployment to AWS.',
      trainer: trainer1Id,
      category: 'Web Development',
      level: 'Intermediate',
      price: 1499,
      premium: true,
      thumbnailUrl: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80',
      promoVideoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
      lessons: lessons([
        'Introduction to MERN Stack',
        'Setting up Node.js and Express',
        'Building REST APIs',
        'MongoDB with Mongoose',
        'React Fundamentals',
        'React Router and Navigation',
        'Redux State Management',
        'Authentication with JWT',
        'File Upload with Multer',
        'Deployment to AWS EC2',
      ]),
      tags: ['MERN', 'React', 'Node.js', 'MongoDB', 'Full Stack'],
      published: true,
      ratingAverage: 4.8,
      ratingCount: 124,
      enrollmentCount: 312,
      xpReward: 150,
      reviews: [
        {
          user: student1Id,
          rating: 5, headline: 'Best MERN course out there',
          comment: 'Sarah explains everything so clearly. The projects are real-world and I built my portfolio with them.',
          createdAt: daysAgo(5),
        },
        {
          user: student2Id,
          rating: 5, headline: 'Incredible depth and clarity',
          comment: 'Covers everything from basics to deployment. Worth every rupee.',
          createdAt: daysAgo(12),
        },
      ],
    },
    {
      _id: c2Id,
      title: 'Product Analytics with SQL',
      slug: 'product-analytics-with-sql',
      description: 'Learn SQL from zero to advanced for product analytics. Covers SELECT, JOINs, CTEs, window functions, and real business analysis. You will work with actual product datasets and write queries used by data teams at top companies.',
      trainer: trainer2Id,
      category: 'Data Science',
      level: 'Beginner',
      price: 0,
      premium: false,
      thumbnailUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80',
      promoVideoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
      lessons: lessons([
        'What is Product Analytics?',
        'SQL Basics: SELECT and WHERE',
        'Filtering and Sorting Data',
        'Aggregate Functions: COUNT, SUM, AVG',
        'GROUP BY and HAVING',
        'JOINs: Inner, Left, Right',
        'Subqueries and CTEs',
        'Window Functions',
        'Building a Product Dashboard',
        'Interview Q&A for Data Roles',
      ]),
      tags: ['SQL', 'Analytics', 'Data', 'PostgreSQL'],
      published: true,
      ratingAverage: 4.6,
      ratingCount: 89,
      enrollmentCount: 540,
      xpReward: 100,
      reviews: [
        {
          user: student2Id,
          rating: 5, headline: 'Perfect for beginners',
          comment: 'I had zero SQL knowledge before this. Now I write complex queries confidently.',
          createdAt: daysAgo(8),
        },
      ],
    },
    {
      _id: c3Id,
      title: 'Python for Data Science & Machine Learning',
      slug: 'python-data-science-machine-learning',
      description: 'Comprehensive Python course covering NumPy, Pandas, Matplotlib, Scikit-learn, and TensorFlow. Build ML models for classification, regression, and clustering. Includes a capstone project on real datasets.',
      trainer: trainer2Id,
      category: 'Data Science',
      level: 'Intermediate',
      price: 1999,
      premium: true,
      thumbnailUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&q=80',
      promoVideoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
      lessons: lessons([
        'Python Environment Setup',
        'NumPy Arrays and Operations',
        'Pandas DataFrames',
        'Data Cleaning and Preprocessing',
        'Matplotlib and Seaborn Visualizations',
        'Introduction to Machine Learning',
        'Linear and Logistic Regression',
        'Decision Trees and Random Forests',
        'Clustering with K-Means',
        'Neural Networks with TensorFlow',
        'Model Evaluation and Tuning',
        'Capstone Project',
      ]),
      tags: ['Python', 'Machine Learning', 'TensorFlow', 'Data Science', 'Pandas'],
      published: true,
      ratingAverage: 4.9,
      ratingCount: 203,
      enrollmentCount: 478,
      xpReward: 200,
      reviews: [],
    },
    {
      _id: c4Id,
      title: 'Docker & Kubernetes for Developers',
      slug: 'docker-kubernetes-developers',
      description: 'Learn containerization from scratch. Understand Docker images, containers, volumes, and networking. Deploy multi-container apps with Docker Compose. Scale applications with Kubernetes pods, services, and deployments.',
      trainer: trainer3Id,
      category: 'DevOps',
      level: 'Intermediate',
      price: 1299,
      premium: true,
      thumbnailUrl: 'https://images.unsplash.com/photo-1605745341112-85968b19335b?w=800&q=80',
      promoVideoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
      lessons: lessons([
        'Why Containers?',
        'Docker Installation and Basics',
        'Building Docker Images',
        'Docker Volumes and Networks',
        'Docker Compose Multi-Service Apps',
        'Introduction to Kubernetes',
        'Pods and Deployments',
        'Services and Ingress',
        'ConfigMaps and Secrets',
        'CI/CD with GitHub Actions',
      ]),
      tags: ['Docker', 'Kubernetes', 'DevOps', 'CI/CD', 'Cloud'],
      published: true,
      ratingAverage: 4.7,
      ratingCount: 67,
      enrollmentCount: 189,
      xpReward: 150,
      reviews: [],
    },
    {
      _id: c5Id,
      title: 'React + TypeScript Masterclass',
      slug: 'react-typescript-masterclass',
      description: 'Build modern React applications with TypeScript. Covers hooks, context, custom hooks, React Query for data fetching, and advanced patterns. Fully typed from day one.',
      trainer: trainer1Id,
      category: 'Web Development',
      level: 'Advanced',
      price: 1799,
      premium: true,
      thumbnailUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80',
      promoVideoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
      lessons: lessons([
        'Why TypeScript with React?',
        'TypeScript Basics and Types',
        'Typing Props and State',
        'Custom Hooks with Types',
        'Context API Typed',
        'React Query Setup',
        'Advanced Patterns: HOC, Render Props',
        'Performance Optimization',
        'Testing with Vitest',
        'Building a Typed Dashboard',
      ]),
      tags: ['React', 'TypeScript', 'Hooks', 'Frontend'],
      published: true,
      ratingAverage: 4.8,
      ratingCount: 91,
      enrollmentCount: 267,
      xpReward: 180,
      reviews: [],
    },
    {
      _id: c6Id,
      title: 'AWS Cloud Practitioner + Solutions Architect',
      slug: 'aws-cloud-practitioner-solutions-architect',
      description: 'Prepare for AWS certifications while building real cloud infrastructure. Covers EC2, S3, RDS, Lambda, API Gateway, CloudFront, IAM, and VPC. Hands-on labs included.',
      trainer: trainer3Id,
      category: 'Cloud',
      level: 'Intermediate',
      price: 2499,
      premium: true,
      thumbnailUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=80',
      promoVideoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
      lessons: lessons([
        'AWS Overview and Account Setup',
        'IAM: Users, Roles, Policies',
        'EC2 Instances and AMIs',
        'S3: Buckets and Static Hosting',
        'RDS and DynamoDB',
        'Lambda and Serverless',
        'API Gateway',
        'CloudFront CDN',
        'VPC Networking',
        'CloudWatch and Monitoring',
        'Cost Optimization',
        'Exam Prep and Practice Questions',
      ]),
      tags: ['AWS', 'Cloud', 'Lambda', 'S3', 'DevOps'],
      published: true,
      ratingAverage: 4.6,
      ratingCount: 45,
      enrollmentCount: 134,
      xpReward: 250,
      reviews: [],
    },
    {
      _id: c7Id,
      title: 'System Design for Interviews',
      slug: 'system-design-interviews',
      description: 'Crack system design interviews at top tech companies. Covers scalability, databases, caching, message queues, microservices, and real design problems like designing Twitter, YouTube, and Uber.',
      trainer: trainer1Id,
      category: 'Career',
      level: 'Advanced',
      price: 999,
      premium: true,
      thumbnailUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=80',
      promoVideoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
      lessons: lessons([
        'System Design Framework',
        'Scalability Fundamentals',
        'Load Balancers',
        'Databases: SQL vs NoSQL',
        'Caching Strategies',
        'Message Queues (Kafka, RabbitMQ)',
        'Microservices Architecture',
        'Design: URL Shortener',
        'Design: Twitter Feed',
        'Design: YouTube',
        'Design: Uber/Ride Sharing',
        'Mock Interview Q&A',
      ]),
      tags: ['System Design', 'Interviews', 'Architecture', 'Scalability'],
      published: true,
      ratingAverage: 4.9,
      ratingCount: 156,
      enrollmentCount: 423,
      xpReward: 120,
      reviews: [],
    },
    {
      _id: c8Id,
      title: 'CSS & Tailwind UI Design Masterclass',
      slug: 'css-tailwind-ui-design',
      description: 'Build beautiful, responsive UIs with modern CSS and Tailwind CSS. Covers Flexbox, Grid, animations, dark mode, and building real component libraries from scratch.',
      trainer: trainer1Id,
      category: 'Web Development',
      level: 'Beginner',
      price: 0,
      premium: false,
      thumbnailUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80',
      promoVideoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
      lessons: lessons([
        'CSS Reset and Variables',
        'Flexbox Complete Guide',
        'CSS Grid Layout',
        'Responsive Design',
        'CSS Animations and Transitions',
        'Tailwind Setup and Config',
        'Tailwind Utility Classes',
        'Dark Mode with Tailwind',
        'Building a UI Component Library',
        'Portfolio Project',
      ]),
      tags: ['CSS', 'Tailwind', 'UI Design', 'Frontend', 'Responsive'],
      published: true,
      ratingAverage: 4.7,
      ratingCount: 178,
      enrollmentCount: 612,
      xpReward: 80,
      reviews: [],
    },
  ];

  await Course.insertMany(courses);
  console.log(`✅ Courses seeded: ${courses.length}`);

  // ── 3. ENROLLMENTS ──────────────────────────────────────────
  const c1Lessons = courses[0].lessons;
  const c2Lessons = courses[1].lessons;

  const enrollments = [
    // student1 (muneeswari) enrolled in MERN — 100% complete
    {
      _id: id(), student: student1Id, course: c1Id,
      progressPercent: 100,
      completedLessons: c1Lessons.map(l => l._id),
      lastLessonId: c1Lessons[c1Lessons.length - 1]._id,
      lastViewedAt: daysAgo(1),
    },
    // student1 enrolled in SQL — 100% (for certificate)
    {
      _id: id(), student: student1Id, course: c2Id,
      progressPercent: 100,
      completedLessons: c2Lessons.map(l => l._id),
      lastLessonId: c2Lessons[c2Lessons.length - 1]._id,
      lastViewedAt: daysAgo(3),
    },
    // student2 enrolled in Python
    {
      _id: id(), student: student2Id, course: c3Id,
      progressPercent: 58,
      completedLessons: courses[2].lessons.slice(0, 7).map(l => l._id),
      lastLessonId: courses[2].lessons[6]._id,
      lastViewedAt: daysAgo(2),
    },
    // student2 enrolled in MERN
    {
      _id: id(), student: student2Id, course: c1Id,
      progressPercent: 30,
      completedLessons: c1Lessons.slice(0, 3).map(l => l._id),
      lastLessonId: c1Lessons[2]._id,
      lastViewedAt: daysAgo(5),
    },
    // student3 enrolled in Docker
    {
      _id: id(), student: student3Id, course: c4Id,
      progressPercent: 40,
      completedLessons: courses[3].lessons.slice(0, 4).map(l => l._id),
      lastLessonId: courses[3].lessons[3]._id,
      lastViewedAt: daysAgo(4),
    },
  ];

  await Enrollment.insertMany(enrollments);
  console.log(`✅ Enrollments seeded: ${enrollments.length}`);

  // ── 4. CERTIFICATES ─────────────────────────────────────────
  const certificates = [
    {
      _id: id(), user: student1Id, course: c1Id,
      certificateId: 'SS-MUN001MERN',
      downloadUrl: '/api/certificates/SS-MUN001MERN/download',
      issuedAt: daysAgo(2),
    },
    {
      _id: id(), user: student1Id, course: c2Id,
      certificateId: 'SS-MUN001SQL',
      downloadUrl: '/api/certificates/SS-MUN001SQL/download',
      issuedAt: daysAgo(1),
    },
  ];

  await Certificate.insertMany(certificates);
  console.log(`✅ Certificates seeded: ${certificates.length}`);

  // ── 5. JOBS ─────────────────────────────────────────────────
  const j1Id = id(), j2Id = id(), j3Id = id(), j4Id = id(),
        j5Id = id(), j6Id = id();

  const jobs = [
    {
      _id: j1Id,
      title: 'Senior Frontend Engineer (React)',
      slug: 'senior-frontend-engineer-react-northwind',
      companyName: 'Northwind Labs',
      recruiter: recruiter1Id,
      description: `We are looking for a Senior Frontend Engineer to join our product team at Northwind Labs.

You will be responsible for:
• Building and maintaining our React + TypeScript frontend
• Collaborating with design and backend teams
• Writing clean, testable, and maintainable code
• Mentoring junior developers

Requirements:
• 3+ years of React experience
• Strong TypeScript skills
• Experience with Redux or Zustand
• Familiarity with REST APIs and GraphQL`,
      location: 'Remote — Worldwide',
      remote: true,
      jobType: 'Full-time',
      salaryRange: '₹12L - ₹18L',
      skills: ['React', 'TypeScript', 'Tailwind', 'Next.js'],
      status: 'approved',
      applicationCount: 0,
    },
    {
      _id: j2Id,
      title: 'Full Stack Developer (MERN)',
      slug: 'full-stack-developer-mern-techcorp',
      companyName: 'TechCorp India',
      recruiter: recruiter2Id,
      description: `TechCorp India is hiring a Full Stack Developer to work on our flagship SaaS product.

Responsibilities:
• Develop and maintain full-stack features using MERN
• Design and consume REST APIs
• Write unit and integration tests
• Participate in code reviews

Must have:
• Strong Node.js and Express knowledge
• React with Redux
• MongoDB with Mongoose
• Git and CI/CD basics`,
      location: 'Bengaluru, India',
      remote: false,
      jobType: 'Full-time',
      salaryRange: '₹8L - ₹14L',
      skills: ['Node.js', 'React', 'MongoDB', 'Express', 'Redux'],
      status: 'approved',
      applicationCount: 3,
    },
    {
      _id: j3Id,
      title: 'Data Analyst Intern',
      slug: 'data-analyst-intern-northwind',
      companyName: 'Northwind Labs',
      recruiter: recruiter1Id,
      description: `6-month internship for aspiring data analysts.

What you'll do:
• Analyze product metrics and user behavior
• Write SQL queries and build dashboards
• Present insights to the product team

What we need:
• Basic SQL knowledge
• Python or Excel
• Strong analytical thinking
• Currently pursuing or completed a degree`,
      location: 'Remote',
      remote: true,
      jobType: 'Internship',
      salaryRange: '₹15,000 - ₹25,000/month',
      skills: ['SQL', 'Python', 'Excel', 'Data Analysis'],
      status: 'approved',
      applicationCount: 7,
    },
    {
      _id: j4Id,
      title: 'DevOps Engineer',
      slug: 'devops-engineer-techcorp',
      companyName: 'TechCorp India',
      recruiter: recruiter2Id,
      description: `Looking for a DevOps Engineer to improve our CI/CD pipelines and cloud infrastructure.

Your responsibilities:
• Manage AWS infrastructure
• Set up and maintain Docker and Kubernetes clusters
• Automate deployments with GitHub Actions
• Monitor systems with CloudWatch and Datadog

Requirements:
• 2+ years DevOps experience
• Docker and Kubernetes proficiency
• AWS or GCP experience
• Strong Linux skills`,
      location: 'Hyderabad, India',
      remote: false,
      jobType: 'Full-time',
      salaryRange: '₹10L - ₹16L',
      skills: ['Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Linux'],
      status: 'approved',
      applicationCount: 2,
    },
    {
      _id: j5Id,
      title: 'Python Backend Developer',
      slug: 'python-backend-developer-northwind',
      companyName: 'Northwind Labs',
      recruiter: recruiter1Id,
      description: `Join our backend team to build scalable APIs in Python.

Role overview:
• Build and maintain FastAPI/Django REST APIs
• Design database schemas in PostgreSQL
• Write unit tests and documentation
• Optimize slow queries

Requirements:
• 2+ years Python experience
• FastAPI or Django REST Framework
• PostgreSQL or MySQL
• Basic Redis and Celery knowledge`,
      location: 'Remote — India',
      remote: true,
      jobType: 'Full-time',
      salaryRange: '₹9L - ₹15L',
      skills: ['Python', 'FastAPI', 'PostgreSQL', 'Redis', 'Docker'],
      status: 'approved',
      applicationCount: 5,
    },
    {
      _id: j6Id,
      title: 'UI/UX Designer (Contract)',
      slug: 'ui-ux-designer-contract-techcorp',
      companyName: 'TechCorp India',
      recruiter: recruiter2Id,
      description: `3-month contract role for a UI/UX Designer to redesign our customer portal.

What you'll work on:
• User research and wireframing
• High-fidelity Figma designs
• Design system documentation
• Handoff to developers

Requirements:
• Strong Figma skills
• Portfolio of web product designs
• Experience with design systems`,
      location: 'Remote',
      remote: true,
      jobType: 'Contract',
      salaryRange: '₹60,000 - ₹90,000/month',
      skills: ['Figma', 'UI Design', 'UX Research', 'Design Systems'],
      status: 'approved',
      applicationCount: 1,
    },
  ];

  await Job.insertMany(jobs);
  console.log(`✅ Jobs seeded: ${jobs.length}`);

  // ── 6. APPLICATIONS ─────────────────────────────────────────
  const applications = [
    {
      _id: id(), job: j1Id, student: student1Id,
      coverLetter: 'I am a passionate React developer who has completed the MERN Stack course on SkillSphere. I have built 3 projects using React and TypeScript and would love to contribute to Northwind Labs.',
      resumeUrl: 'https://skillsphere.com/resumes/muneeswari.pdf',
      status: 'pending',
    },
    {
      _id: id(), job: j2Id, student: student2Id,
      coverLetter: 'I have strong MERN skills and have been working on full-stack projects for the past year.',
      status: 'reviewing',
    },
    {
      _id: id(), job: j3Id, student: student2Id,
      coverLetter: 'I love data analysis and have completed the SQL course. Eager to apply my skills.',
      status: 'accepted',
    },
    {
      _id: id(), job: j4Id, student: student3Id,
      coverLetter: 'I have been learning Docker and Kubernetes through SkillSphere and have hands-on experience setting up clusters.',
      status: 'pending',
    },
  ];

  await Application.insertMany(applications);
  console.log(`✅ Applications seeded: ${applications.length}`);

  // ── 7. CODING CHALLENGES ────────────────────────────────────
  const challenges = [
    {
      _id: id(),
      title: 'Reverse a string (JS)',
      slug: 'reverse-string-js',
      description: 'Read a line from stdin and print it reversed.',
      difficulty: 'easy',
      language: 'javascript',
      tags: ['strings'],
      timeMinutes: 10,
      starterCode: `// node provides readline. Or use process.stdin
let s = require('fs').readFileSync(0,'utf8').trim();
// your code
`,
      testCases: [
        { stdin: 'hello',       expectedOutput: 'olleh',      hidden: false },
        { stdin: 'SkillSphere', expectedOutput: 'erehSplllikS', hidden: false },
        { stdin: 'racecar',     expectedOutput: 'racecar',    hidden: true },
        { stdin: 'abcde',       expectedOutput: 'edcba',      hidden: true },
      ],
      published: true,
      xpReward: 25,
    },
    {
      _id: id(),
      title: 'Two Sum (sum check)',
      slug: 'two-sum-python',
      description: "Read N, then N integers (space-separated on one line), then target T. Print 'YES' if any two distinct elements sum to T, else 'NO'.",
      difficulty: 'medium',
      language: 'python',
      tags: ['hashmap', 'array'],
      timeMinutes: 20,
      starterCode: `import sys
data = sys.stdin.read().split()
# your code
`,
      testCases: [
        { stdin: '4\n2 7 11 15\n9',  expectedOutput: 'YES', hidden: false },
        { stdin: '3\n1 2 3\n7',      expectedOutput: 'NO',  hidden: false },
        { stdin: '5\n3 5 2 8 1\n10', expectedOutput: 'YES', hidden: true },
        { stdin: '2\n4 4\n8',        expectedOutput: 'YES', hidden: true },
      ],
      published: true,
      xpReward: 50,
    },
    {
      _id: id(),
      title: 'FizzBuzz',
      slug: 'fizzbuzz-python',
      description: 'Read an integer N from stdin and print numbers 1..N, one per line, replacing multiples of 3 with "Fizz", multiples of 5 with "Buzz", and multiples of both with "FizzBuzz".',
      difficulty: 'easy',
      language: 'python',
      tags: ['loops', 'conditionals'],
      timeMinutes: 15,
      starterCode: `n = int(input())
# your code
`,
      testCases: [
        { stdin: '5',  expectedOutput: '1\n2\nFizz\n4\nBuzz', hidden: false },
        { stdin: '15', expectedOutput: '1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz', hidden: false },
        { stdin: '1',  expectedOutput: '1', hidden: true },
      ],
      published: true,
      xpReward: 20,
    },
    {
      _id: id(),
      title: 'Palindrome Check (JS)',
      slug: 'palindrome-check-js',
      description: 'Read a string and print "YES" if it is a palindrome (ignoring spaces and case), else "NO".',
      difficulty: 'easy',
      language: 'javascript',
      tags: ['strings'],
      timeMinutes: 10,
      starterCode: `let s = require('fs').readFileSync(0,'utf8').trim();
// your code
`,
      testCases: [
        { stdin: 'racecar',    expectedOutput: 'YES', hidden: false },
        { stdin: 'hello',      expectedOutput: 'NO',  hidden: false },
        { stdin: 'A man a plan a canal Panama', expectedOutput: 'YES', hidden: true },
      ],
      published: true,
      xpReward: 20,
    },
    {
      _id: id(),
      title: 'Linked List Cycle Detection',
      slug: 'linked-list-cycle-python',
      description: "Given N nodes in a linked list and a value 'tail_connects_to' (index, -1 if no cycle), print 'HAS CYCLE' or 'NO CYCLE'. Implement Floyd's algorithm.",
      difficulty: 'hard',
      language: 'python',
      tags: ['linked-list', 'two-pointers'],
      timeMinutes: 30,
      starterCode: `# Read: N, then N space-separated values, then tail_connects_to
import sys
data = sys.stdin.read().split()
# your code
`,
      testCases: [
        { stdin: '4\n3 2 0 -4\n1', expectedOutput: 'HAS CYCLE', hidden: false },
        { stdin: '2\n1 2\n-1',     expectedOutput: 'NO CYCLE',  hidden: false },
      ],
      published: true,
      xpReward: 100,
    },
  ];

  await CodingChallenge.insertMany(challenges);
  console.log(`✅ Coding challenges seeded: ${challenges.length}`);

  // ── 8. FORUM THREADS ────────────────────────────────────────
  const threads = [
    {
      _id: id(),
      title: '[seed] Welcome to SkillSphere Discussions 👋',
      body: `This is the place to ask questions, share what you're learning, post project showcases, and help fellow learners. A few quick rules:
• Be kind. We were all beginners once.
• Search before posting — your question may already be answered.
• Share wins! We love seeing your projects.

Welcome to the community!`,
      author: student2Id,
      category: 'Announcements',
      tags: ['welcome', 'community'],
      votes: 12,
      answered: false,
      pinned: true,
      replies: [
        {
          author: student1Id,
          body: 'Thanks for creating this community! Really excited to learn here.',
          votes: 5, accepted: false, createdAt: daysAgo(14),
        },
        {
          author: trainer1Id,
          body: 'Welcome everyone! Feel free to ask any questions about the courses.',
          votes: 8, accepted: false, createdAt: daysAgo(14),
        },
      ],
      createdAt: daysAgo(15),
    },
    {
      _id: id(),
      title: '[seed] Just finished the React + Hooks course — sharing my notes app',
      body: `Spent last weekend building a notes app using everything from the course. Used local storage, full CRUD, dark mode toggle, keyboard shortcuts. GitHub: https://github.com/example/notes-app

Key learnings:
1. useReducer is so much cleaner than multiple useState for complex state
2. Custom hooks let you reuse logic across components cleanly
3. React.memo and useCallback actually matter for lists

Would love feedback!`,
      author: trainer1Id,
      category: 'Showcase',
      tags: ['react', 'hooks', 'project'],
      votes: 7,
      answered: false,
      replies: [
        {
          author: student2Id,
          body: 'This is really clean! I especially like the keyboard shortcuts implementation. How did you handle the undo feature?',
          votes: 2, accepted: false, createdAt: daysAgo(14),
        },
      ],
      createdAt: daysAgo(15),
    },
    {
      _id: id(),
      title: '[seed] FastAPI background tasks vs Celery — when to choose what?',
      body: `Building an LMS-style app and I need to send emails on enrollment + run nightly aggregate jobs. Started with FastAPI's BackgroundTasks but it blocks the event loop for CPU-heavy work. Considering Celery + Redis.

Questions:
1. Is BackgroundTasks fine for sending emails (mostly I/O)?
2. For nightly jobs, is Celery Beat the right choice?
3. Any recommendations for a simple task queue that doesn't require Celery?`,
      author: trainer1Id,
      category: 'Q&A',
      tags: ['fastapi', 'celery', 'background-tasks', 'python'],
      votes: 5,
      answered: true,
      replies: [
        {
          author: trainer2Id,
          body: `Great question! Here's my recommendation:
• BackgroundTasks is fine for I/O-bound work like emails. It runs after the response is sent.
• For CPU-heavy or scheduled jobs, use Celery + Redis. Celery Beat is perfect for cron-like scheduling.
• If you want something simpler, check out arq (async job queue) — much lighter than Celery.

For your use case: emails → BackgroundTasks, nightly aggregates → Celery Beat.`,
          votes: 9, accepted: true, createdAt: daysAgo(14),
        },
      ],
      createdAt: daysAgo(15),
    },
    {
      _id: id(),
      title: '[seed] How do I correctly type a generic React component in TypeScript?',
      body: `I'm trying to build a <Select<T>> that accepts an items array of T plus a getKey/getLabel function. TypeScript keeps inferring 'unknown' instead of the passed type.

\`\`\`tsx
function Select<T>({ items, getKey, getLabel }: SelectProps<T>) { ... }
\`\`\`

The error is: "Parameter 'item' implicitly has an 'any' type". What am I missing?`,
      author: trainer1Id,
      category: 'Q&A',
      tags: ['typescript', 'react', 'generics'],
      votes: 4,
      answered: false,
      replies: [],
      createdAt: daysAgo(15),
    },
    {
      _id: id(),
      title: 'How to handle JWT refresh tokens securely in React?',
      body: `My current setup stores the access token in localStorage and refresh token in a cookie. The Axios interceptor refreshes on 401. But I'm worried about XSS. Is this setup safe? Should I move the access token to memory only?`,
      author: student1Id,
      category: 'Q&A',
      tags: ['jwt', 'security', 'react', 'auth'],
      votes: 6,
      answered: true,
      replies: [
        {
          author: trainer1Id,
          body: `Good question! The safest approach:
• Access token: memory only (in-memory variable, not localStorage/sessionStorage)
• Refresh token: httpOnly cookie (cannot be read by JS)

In practice, the SkillSphere approach (access in localStorage + refresh in httpOnly cookie) is a reasonable tradeoff for most apps. The httpOnly refresh token means an attacker can't steal it via XSS.

The real risk is if someone injects JS — but that's handled by proper CSP headers and sanitizing user input.`,
          votes: 11, accepted: true, createdAt: daysAgo(4),
        },
      ],
      createdAt: daysAgo(5),
    },
  ];

  await ForumThread.insertMany(threads);
  console.log(`✅ Forum threads seeded: ${threads.length}`);

  // ── 9. NOTIFICATIONS ────────────────────────────────────────
  const notifications = [
    {
      _id: id(), user: student1Id,
      type: 'enrollment', title: 'Enrolled in MERN Stack',
      body: 'You have successfully enrolled in Complete MERN Stack Development.',
      link: '/courses/complete-mern-stack-development',
      createdAt: daysAgo(10),
    },
    {
      _id: id(), user: student1Id,
      type: 'certificate', title: 'Certificate Issued 🎉',
      body: 'Your certificate for Product Analytics with SQL has been issued.',
      link: '/certificates',
      createdAt: daysAgo(1),
    },
    {
      _id: id(), user: student1Id,
      type: 'job', title: 'Application under review',
      body: 'Northwind Labs is reviewing your application for Senior Frontend Engineer.',
      link: '/applications',
      createdAt: daysAgo(2),
    },
    {
      _id: id(), user: student2Id,
      type: 'application', title: 'Application Accepted! 🎉',
      body: 'Congratulations! Your application for Data Analyst Intern at Northwind Labs was accepted.',
      link: '/applications',
      createdAt: daysAgo(1),
    },
    {
      _id: id(), user: student3Id,
      type: 'forum', title: 'New reply on your thread',
      body: 'Someone replied to your question about Docker networking.',
      link: '/forum',
      createdAt: daysAgo(3),
    },
  ];

  await Notification.insertMany(notifications);
  console.log(`✅ Notifications seeded: ${notifications.length}`);

  // ── 10. PAYMENTS ────────────────────────────────────────────
  const payments = [
    {
      _id: id(), user: student1Id, course: c1Id,
      amount: 149900, status: 'paid',
      razorpayOrderId: 'order_seed_001',
      razorpayPaymentId: 'pay_seed_001',
      createdAt: daysAgo(10),
    },
    {
      _id: id(), user: student2Id, course: c3Id,
      amount: 199900, status: 'paid',
      razorpayOrderId: 'order_seed_002',
      razorpayPaymentId: 'pay_seed_002',
      createdAt: daysAgo(8),
    },
    {
      _id: id(), user: student3Id, course: c4Id,
      amount: 129900, status: 'paid',
      razorpayOrderId: 'order_seed_003',
      razorpayPaymentId: 'pay_seed_003',
      createdAt: daysAgo(6),
    },
    {
      _id: id(), user: student2Id, course: c5Id,
      amount: 179900, status: 'paid',
      razorpayOrderId: 'order_seed_004',
      razorpayPaymentId: 'pay_seed_004',
      createdAt: daysAgo(3),
    },
  ];

  await Payment.insertMany(payments);
  console.log(`✅ Payments seeded: ${payments.length}`);

  // ── 11. ACTIVITY LOGS ───────────────────────────────────────
  const logs = [
    { actor: student1Id, action: 'enroll',       entity: 'Course',      entityId: c1Id, meta: { courseTitle: 'Complete MERN Stack Development' }, createdAt: daysAgo(10) },
    { actor: student1Id, action: 'complete',      entity: 'Course',      entityId: c2Id, meta: { courseTitle: 'Product Analytics with SQL' },       createdAt: daysAgo(2) },
    { actor: student1Id, action: 'apply',         entity: 'Job',         entityId: j1Id, meta: { jobTitle: 'Senior Frontend Engineer (React)' },     createdAt: daysAgo(2) },
    { actor: student2Id, action: 'enroll',        entity: 'Course',      entityId: c3Id, meta: { courseTitle: 'Python for Data Science' },           createdAt: daysAgo(8) },
    { actor: student2Id, action: 'apply',         entity: 'Job',         entityId: j3Id, meta: { jobTitle: 'Data Analyst Intern' },                  createdAt: daysAgo(3) },
    { actor: student3Id, action: 'enroll',        entity: 'Course',      entityId: c4Id, meta: { courseTitle: 'Docker & Kubernetes' },               createdAt: daysAgo(6) },
    { actor: adminId,    action: 'approve_job',   entity: 'Job',         entityId: j1Id, meta: { jobTitle: 'Senior Frontend Engineer' },             createdAt: daysAgo(14) },
    { actor: adminId,    action: 'publish_course',entity: 'Course',      entityId: c7Id, meta: { courseTitle: 'System Design for Interviews' },      createdAt: daysAgo(20) },
  ];

  await ActivityLog.insertMany(logs);
  console.log(`✅ Activity logs seeded: ${logs.length}`);

  // ── Update enrolledCourses on users ──────────────────────────
  await User.updateOne({ _id: student1Id }, { $set: { enrolledCourses: [c1Id, c2Id] } });
  await User.updateOne({ _id: student2Id }, { $set: { enrolledCourses: [c3Id, c1Id] } });
  await User.updateOne({ _id: student3Id }, { $set: { enrolledCourses: [c4Id] } });

  // ── Summary ──────────────────────────────────────────────────
  console.log('\n🎉 SkillSphere seed complete!\n');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('LOGIN CREDENTIALS (all passwords: Password123)');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('Admin:      admin@skillsphere.com');
  console.log('Trainer:    sarah@skillsphere.com');
  console.log('Trainer:    alex@skillsphere.com');
  console.log('Recruiter:  priya.hr@northwind.com');
  console.log('Student:    ragavi@gmail.com       ← muneeswari');
  console.log('Student:    arjun@gmail.com');
  console.log('Student:    sneha@gmail.com');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  console.log('DATA SUMMARY');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`Users:             ${users.length}`);
  console.log(`Courses:           ${courses.length} (with lessons & videos)`);
  console.log(`Enrollments:       ${enrollments.length}`);
  console.log(`Certificates:      ${certificates.length}`);
  console.log(`Jobs:              ${jobs.length}`);
  console.log(`Applications:      ${applications.length}`);
  console.log(`Coding Challenges: ${challenges.length}`);
  console.log(`Forum Threads:     ${threads.length}`);
  console.log(`Notifications:     ${notifications.length}`);
  console.log(`Payments:          ${payments.length}`);
  console.log(`Activity Logs:     ${logs.length}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});