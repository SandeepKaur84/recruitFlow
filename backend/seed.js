import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { config } from "dotenv";

import User from "./src/models/User.model.js";
import Company from "./src/models/Company.model.js";
import RecruitmentRequest from "./src/models/RecruitmentRequest.model.js";
import HiringHistory from "./src/models/HiringHistory.model.js";
import EmploymentHistory from "./src/models/EmploymentHistory.model.js";
import JobApplication from "./src/models/JobApplication.model.js";

// ── env ───────────────────────────────────────────────────────────────────────
config();

const MONGO_URI   = process.env.MONGO_URI  || "mongodb://localhost:27017/recruitment";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL?.trim().toLowerCase() || "admin@recruit.com";
const ADMIN_PASS  = process.env.ADMIN_PASS || "Admin@1234";
const DEFAULT_PASS = "Seeded@123";
// ─────────────────────────────────────────────────────────────────────────────

const daysAgo  = (n) => new Date(Date.now() - n * 86_400_000);
const daysAhead = (n) => new Date(Date.now() + n * 86_400_000);

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected to MongoDB:", mongoose.connection.host);

  const adminHash   = await bcrypt.hash(ADMIN_PASS,  12);
  const defaultHash = await bcrypt.hash(DEFAULT_PASS, 12);

  // ── wipe all collections ──────────────────────────────────────────────────
  await Promise.all([
    User.deleteMany({}),
    Company.deleteMany({}),
    RecruitmentRequest.deleteMany({}),
    HiringHistory.deleteMany({}),
    EmploymentHistory.deleteMany({}),
    JobApplication.deleteMany({}),
  ]);
  console.log("Cleared existing data");

  // ══════════════════════════════════════════════════════════════════════════
  // COMPANIES  (8 total: 6 active, 2 inactive)
  // ══════════════════════════════════════════════════════════════════════════
  const [
    techCorp,
    infosysGlobal,
    webNova,
    dataMind,
    cloudBridge,
    nexaLogic,
    defunctStartup,
    closedAgency,
  ] = await Company.insertMany([
    { name: "TechCorp Solutions",   isActive: true  },
    { name: "Infosys Global",       isActive: true  },
    { name: "WebNova Technologies", isActive: true  },
    { name: "DataMind Analytics",   isActive: true  },
    { name: "CloudBridge Systems",  isActive: true  },
    { name: "NexaLogic Labs",       isActive: true  },
    { name: "Defunct Startup Inc.", isActive: false },
    { name: "Closed Agency Ltd.",   isActive: false },
  ]);
  console.log("Companies created: 8");

  // ══════════════════════════════════════════════════════════════════════════
  // USERS
  // ══════════════════════════════════════════════════════════════════════════

  // ── Admin ─────────────────────────────────────────────────────────────────
  const admin = await User.create({
    name: "Admin",
    email: ADMIN_EMAIL,
    password: adminHash,
    role: "admin",
    skills: [],
    company: null,
    isCurrentlyHired: false,
    currentCompany: null,
    currentJobTitle: "",
    hiredAt: null,
    isActive: true,
    lastLoginAt: new Date(),
  });

  // ── Recruiters (4) ───────────────────────────────────────────────────────
  const [rec1, rec2, rec3, rec4] = await User.insertMany([
    {
      name: "Rahul Kapoor",
      email: "rahul.kapoor@recruit.com",
      password: defaultHash,
      role: "recruiter",
      skills: ["Talent Acquisition", "HR Management", "LinkedIn Sourcing"],
      company: techCorp._id,
      isCurrentlyHired: true,
      currentCompany: techCorp._id,
      currentJobTitle: "Senior Recruiter",
      hiredAt: new Date("2023-06-01"),
      isActive: true,
      lastLoginAt: new Date(),
    },
    {
      name: "Sunita Batra",
      email: "sunita.batra@recruit.com",
      password: defaultHash,
      role: "recruiter",
      skills: ["Technical Screening", "Campus Recruitment", "ATS Tools"],
      company: infosysGlobal._id,
      isCurrentlyHired: true,
      currentCompany: infosysGlobal._id,
      currentJobTitle: "HR Recruiter",
      hiredAt: new Date("2022-09-15"),
      isActive: true,
      lastLoginAt: new Date(),
    },
    {
      name: "Arjun Mehta",
      email: "arjun.mehta@recruit.com",
      password: defaultHash,
      role: "recruiter",
      skills: ["Executive Search", "Mass Hiring", "Salary Negotiation"],
      company: webNova._id,
      isCurrentlyHired: true,
      currentCompany: webNova._id,
      currentJobTitle: "Recruitment Lead",
      hiredAt: new Date("2024-01-10"),
      isActive: true,
      lastLoginAt: null,
    },
    {
      name: "Pooja Desai",
      email: "pooja.desai@recruit.com",
      password: defaultHash,
      role: "recruiter",
      skills: ["HRMS", "Bulk Hiring", "Behavioural Interviews"],
      company: nexaLogic._id,
      isCurrentlyHired: true,
      currentCompany: nexaLogic._id,
      currentJobTitle: "Talent Partner",
      hiredAt: new Date("2024-03-01"),
      isActive: true,
      lastLoginAt: daysAgo(2),
    },
  ]);

  // ── Candidates (12) ───────────────────────────────────────────────────────
  //
  //  Group A  – Currently hired (joined via Recruitment Request)
  //  Group B  – Currently hired (joined via Job Application)
  //  Group C  – Available / not hired
  //  Group D  – Inactive account
  //
  const [
    // Group A
    cand1,   // Priya   – TechCorp       (prev resigned WebNova)
    cand2,   // Dev     – Infosys         (prev fired DefunctStartup)
    cand3,   // Neha    – DataMind        (fresh hire)
    cand4,   // Rohan   – CloudBridge     (prev resigned Infosys)
    // Group B
    cand5,   // Anjali  – WebNova         (hired via JobApplication)
    cand6,   // Vikram  – NexaLogic       (hired via JobApplication; prev resigned ClosedAgency)
    // Group C
    cand7,   // Meera   – not hired       (has pending recruitment request + pending job apps)
    cand8,   // Karthik – not hired       (has rejected job application + open recruitment request)
    cand9,   // Divya   – not hired       (fresh, no activity yet)
    // Group D
    cand10,  // Karan   – inactive
    cand11,  // Sonal   – inactive
    cand12,  // Raj     – active but no skills / empty profile
  ] = await User.insertMany([
    // ── Group A ──────────────────────────────────────────────────────────
    {
      name: "Priya Sharma",
      email: "priya.sharma@gmail.com",
      password: defaultHash,
      role: "user",
      skills: ["React", "Node.js", "MongoDB", "TypeScript"],
      company: null,
      isCurrentlyHired: true,
      currentCompany: techCorp._id,
      currentJobTitle: "Frontend Developer",
      hiredAt: daysAgo(60),
      isActive: true,
      lastLoginAt: new Date(),
    },
    {
      name: "Dev Malhotra",
      email: "dev.malhotra@gmail.com",
      password: defaultHash,
      role: "user",
      skills: ["Python", "Django", "PostgreSQL", "AWS"],
      company: null,
      isCurrentlyHired: true,
      currentCompany: infosysGlobal._id,
      currentJobTitle: "Backend Engineer",
      hiredAt: daysAgo(80),
      isActive: true,
      lastLoginAt: new Date(),
    },
    {
      name: "Neha Joshi",
      email: "neha.joshi@gmail.com",
      password: defaultHash,
      role: "user",
      skills: ["Data Analysis", "Python", "Power BI", "SQL"],
      company: null,
      isCurrentlyHired: true,
      currentCompany: dataMind._id,
      currentJobTitle: "Data Analyst",
      hiredAt: daysAgo(50),
      isActive: true,
      lastLoginAt: new Date(),
    },
    {
      name: "Rohan Verma",
      email: "rohan.verma@gmail.com",
      password: defaultHash,
      role: "user",
      skills: ["Java", "Spring Boot", "Microservices", "Docker"],
      company: null,
      isCurrentlyHired: true,
      currentCompany: cloudBridge._id,
      currentJobTitle: "Software Engineer",
      hiredAt: daysAgo(40),
      isActive: true,
      lastLoginAt: new Date(),
    },
    // ── Group B ──────────────────────────────────────────────────────────
    {
      name: "Anjali Singh",
      email: "anjali.singh@gmail.com",
      password: defaultHash,
      role: "user",
      skills: ["React Native", "JavaScript", "Firebase", "Redux"],
      company: null,
      isCurrentlyHired: true,
      currentCompany: webNova._id,
      currentJobTitle: "Mobile App Developer",
      hiredAt: daysAgo(20),
      isActive: true,
      lastLoginAt: new Date(),
    },
    {
      name: "Vikram Nair",
      email: "vikram.nair@gmail.com",
      password: defaultHash,
      role: "user",
      skills: ["DevOps", "Kubernetes", "Terraform", "CI/CD", "AWS"],
      company: null,
      isCurrentlyHired: true,
      currentCompany: nexaLogic._id,
      currentJobTitle: "DevOps Engineer",
      hiredAt: daysAgo(10),
      isActive: true,
      lastLoginAt: daysAgo(1),
    },
    // ── Group C ──────────────────────────────────────────────────────────
    {
      name: "Meera Iyer",
      email: "meera.iyer@gmail.com",
      password: defaultHash,
      role: "user",
      skills: ["UI/UX Design", "Figma", "Adobe XD", "HTML", "CSS"],
      company: null,
      isCurrentlyHired: false,
      currentCompany: null,
      currentJobTitle: "",
      hiredAt: null,
      isActive: true,
      lastLoginAt: new Date(),
    },
    {
      name: "Karthik Rajan",
      email: "karthik.rajan@gmail.com",
      password: defaultHash,
      role: "user",
      skills: ["Go", "gRPC", "Redis", "PostgreSQL"],
      company: null,
      isCurrentlyHired: false,
      currentCompany: null,
      currentJobTitle: "",
      hiredAt: null,
      isActive: true,
      lastLoginAt: daysAgo(3),
    },
    {
      name: "Divya Menon",
      email: "divya.menon@gmail.com",
      password: defaultHash,
      role: "user",
      skills: ["Machine Learning", "TensorFlow", "Scikit-learn", "Python"],
      company: null,
      isCurrentlyHired: false,
      currentCompany: null,
      currentJobTitle: "",
      hiredAt: null,
      isActive: true,
      lastLoginAt: daysAgo(7),
    },
    // ── Group D ──────────────────────────────────────────────────────────
    {
      name: "Karan Bose",
      email: "karan.bose@gmail.com",
      password: defaultHash,
      role: "user",
      skills: ["PHP", "Laravel", "MySQL"],
      company: null,
      isCurrentlyHired: false,
      currentCompany: null,
      currentJobTitle: "",
      hiredAt: null,
      isActive: false,
      lastLoginAt: null,
    },
    {
      name: "Sonal Gupta",
      email: "sonal.gupta@gmail.com",
      password: defaultHash,
      role: "user",
      skills: ["Ruby", "Rails", "RSpec"],
      company: null,
      isCurrentlyHired: false,
      currentCompany: null,
      currentJobTitle: "",
      hiredAt: null,
      isActive: false,
      lastLoginAt: null,
    },
    {
      name: "Raj Kumar",
      email: "raj.kumar@gmail.com",
      password: defaultHash,
      role: "user",
      skills: [],
      company: null,
      isCurrentlyHired: false,
      currentCompany: null,
      currentJobTitle: "",
      hiredAt: null,
      isActive: true,
      lastLoginAt: null,
    },
  ]);

  console.log("Users created: 17 (admin×1, recruiter×4, candidate×12)");

  // ══════════════════════════════════════════════════════════════════════════
  // RECRUITMENT REQUESTS  (10 total)
  // ══════════════════════════════════════════════════════════════════════════
  const [
    reqA, reqB, reqC, reqD,   // accepted → led to hire
    reqE, reqF,               // rejected
    reqG, reqH,               // pending (candidate not yet replied)
    reqI, reqJ,               // additional: one pending for cand8, one rejected for cand9
  ] = await RecruitmentRequest.insertMany([
    // ── Accepted ─────────────────────────────────────────────────────────
    {
      recruiter: rec1._id,
      candidate: cand1._id,
      company: techCorp._id,
      jobTitle: "Frontend Developer",
      requiredSkills: ["React", "JavaScript", "CSS", "MongoDB"],
      message:
        "Hi Priya, we have an exciting Frontend Developer role at TechCorp. Your React and Node.js background is a great fit. Please review and respond.",
      status: "accepted",
      respondedAt: daysAgo(60),
    },
    {
      recruiter: rec2._id,
      candidate: cand2._id,
      company: infosysGlobal._id,
      jobTitle: "Backend Engineer",
      requiredSkills: ["Python", "Django", "REST APIs", "PostgreSQL"],
      message:
        "Dev, we're looking for a Backend Engineer with strong Python skills. Your profile stands out. Would love to discuss this opportunity.",
      status: "accepted",
      respondedAt: daysAgo(80),
    },
    {
      recruiter: rec1._id,
      candidate: cand3._id,
      company: dataMind._id,
      jobTitle: "Data Analyst",
      requiredSkills: ["Python", "SQL", "Power BI", "Data Visualization"],
      message:
        "Neha, DataMind is hiring a Data Analyst. Your Power BI and Python skills match exactly what they need.",
      status: "accepted",
      respondedAt: daysAgo(50),
    },
    {
      recruiter: rec3._id,
      candidate: cand4._id,
      company: cloudBridge._id,
      jobTitle: "Software Engineer",
      requiredSkills: ["Java", "Spring Boot", "Docker", "Kubernetes"],
      message:
        "Rohan, CloudBridge Systems has an opening for a Software Engineer. Your Java microservices experience is a perfect match.",
      status: "accepted",
      respondedAt: daysAgo(40),
    },
    // ── Rejected ─────────────────────────────────────────────────────────
    {
      recruiter: rec2._id,
      candidate: cand7._id,
      company: infosysGlobal._id,
      jobTitle: "UI Designer",
      requiredSkills: ["Figma", "Adobe XD", "Prototyping"],
      message:
        "Meera, Infosys Global is expanding its design team. Your Figma expertise caught our attention.",
      status: "rejected",
      respondedAt: daysAgo(25),
    },
    {
      recruiter: rec3._id,
      candidate: cand9._id,
      company: webNova._id,
      jobTitle: "ML Engineer",
      requiredSkills: ["Python", "TensorFlow", "Model Deployment"],
      message:
        "Divya, WebNova is building an AI-powered product and needs an ML Engineer. Your TensorFlow background fits perfectly.",
      status: "rejected",
      respondedAt: daysAgo(18),
    },
    // ── Pending ───────────────────────────────────────────────────────────
    {
      recruiter: rec1._id,
      candidate: cand7._id,
      company: techCorp._id,
      jobTitle: "UI/UX Designer",
      requiredSkills: ["Figma", "Adobe XD", "Prototyping", "User Research"],
      message:
        "Meera, TechCorp is looking for a talented UI/UX Designer to join the product team. Your design portfolio impressed us.",
      status: "pending",
      respondedAt: null,
    },
    {
      recruiter: rec4._id,
      candidate: cand8._id,
      company: nexaLogic._id,
      jobTitle: "Backend Engineer (Go)",
      requiredSkills: ["Go", "gRPC", "Redis", "Microservices"],
      message:
        "Karthik, NexaLogic Labs is expanding its platform team. Your Go and gRPC expertise is exactly what we need.",
      status: "pending",
      respondedAt: null,
    },
    {
      recruiter: rec2._id,
      candidate: cand9._id,
      company: infosysGlobal._id,
      jobTitle: "Data Scientist",
      requiredSkills: ["Python", "Machine Learning", "Scikit-learn", "SQL"],
      message:
        "Divya, we have a Data Scientist opening at Infosys Global that matches your ML skills very well.",
      status: "pending",
      respondedAt: null,
    },
    {
      recruiter: rec4._id,
      candidate: cand12._id,
      company: nexaLogic._id,
      jobTitle: "Junior Developer",
      requiredSkills: [],
      message:
        "Raj, we noticed your profile and would like to discuss a Junior Developer position that could be a great start for your career.",
      status: "pending",
      respondedAt: null,
    },
  ]);

  console.log("Recruitment Requests created: 10 (accepted×4, rejected×2, pending×4)");

  // ══════════════════════════════════════════════════════════════════════════
  // HIRING HISTORY
  //   • reqA–reqD  → hired via recruitment request
  //   • Anjali & Vikram → hired via accepted JobApplication (recruitmentRequest: null)
  // ══════════════════════════════════════════════════════════════════════════
  await HiringHistory.insertMany([
    // Via recruitment request
    {
      candidate: cand1._id,
      recruiter: rec1._id,
      company: techCorp._id,
      recruitmentRequest: reqA._id,
      jobTitle: "Frontend Developer",
      hiredAt: daysAgo(60),
    },
    {
      candidate: cand2._id,
      recruiter: rec2._id,
      company: infosysGlobal._id,
      recruitmentRequest: reqB._id,
      jobTitle: "Backend Engineer",
      hiredAt: daysAgo(80),
    },
    {
      candidate: cand3._id,
      recruiter: rec1._id,
      company: dataMind._id,
      recruitmentRequest: reqC._id,
      jobTitle: "Data Analyst",
      hiredAt: daysAgo(50),
    },
    {
      candidate: cand4._id,
      recruiter: rec3._id,
      company: cloudBridge._id,
      recruitmentRequest: reqD._id,
      jobTitle: "Software Engineer",
      hiredAt: daysAgo(40),
    },
    // Via job application (recruiter is the admin/reviewer; no recruitmentRequest)
    {
      candidate: cand5._id,
      recruiter: null,
      company: webNova._id,
      recruitmentRequest: null,
      jobTitle: "Mobile App Developer",
      hiredAt: daysAgo(20),
    },
    {
      candidate: cand6._id,
      recruiter: null,
      company: nexaLogic._id,
      recruitmentRequest: null,
      jobTitle: "DevOps Engineer",
      hiredAt: daysAgo(10),
    },
  ]);

  console.log("Hiring History created: 6");

  // ══════════════════════════════════════════════════════════════════════════
  // EMPLOYMENT HISTORY  (past jobs — resigned / fired)
  //
  //  Priya   resigned from WebNova  before joining TechCorp
  //  Dev     was fired  from DefunctStartup before joining Infosys
  //  Rohan   resigned from Infosys  before joining CloudBridge
  //  Vikram  resigned from ClosedAgency before joining NexaLogic
  //  Karan   was fired  from TechCorp (inactive candidate, old record)
  // ══════════════════════════════════════════════════════════════════════════
  await EmploymentHistory.insertMany([
    {
      candidate: cand1._id,
      company: webNova._id,
      jobTitle: "Junior Frontend Developer",
      type: "resigned",
      performedBy: null,          // self-initiated
      reason: "Better opportunity and higher compensation at TechCorp.",
      date: daysAgo(75),
    },
    {
      candidate: cand2._id,
      company: defunctStartup._id,
      jobTitle: "Python Developer",
      type: "fired",
      performedBy: admin._id,    // admin performed the termination (company closed)
      reason: "Company shut down operations. All employees were let go.",
      date: daysAgo(100),
    },
    {
      candidate: cand4._id,
      company: infosysGlobal._id,
      jobTitle: "Associate Software Engineer",
      type: "resigned",
      performedBy: null,
      reason: "Seeking a more specialised role in cloud-native technologies.",
      date: daysAgo(50),
    },
    {
      candidate: cand6._id,
      company: closedAgency._id,
      jobTitle: "Systems Administrator",
      type: "resigned",
      performedBy: null,
      reason: "Agency closure; relocated to a DevOps-focused position.",
      date: daysAgo(20),
    },
    {
      candidate: cand10._id,             // Karan (inactive)
      company: techCorp._id,
      jobTitle: "PHP Developer",
      type: "fired",
      performedBy: rec1._id,
      reason: "Repeated performance issues and attendance violations.",
      date: daysAgo(180),
    },
  ]);

  console.log("Employment History created: 5");

  // ══════════════════════════════════════════════════════════════════════════
  // JOB APPLICATIONS  (12 total)
  //
  //  Anjali  → WebNova   accepted  (led to hire)
  //  Vikram  → NexaLogic accepted  (led to hire)
  //  Meera   → TechCorp  pending
  //  Meera   → DataMind  pending
  //  Karthik → TechCorp  rejected
  //  Karthik → CloudBridge pending
  //  Divya   → DataMind  pending
  //  Divya   → NexaLogic rejected
  //  Priya   → NexaLogic rejected  (was available before current hire; historical)
  //  Karan   → WebNova   rejected  (inactive candidate)
  //  Raj     → TechCorp  pending
  //  Raj     → Infosys   pending
  // ══════════════════════════════════════════════════════════════════════════
  await JobApplication.insertMany([
    // ── Accepted (these candidates are now hired) ─────────────────────────
    {
      applicant: cand5._id,
      company: webNova._id,
      jobTitle: "Mobile App Developer",
      skills: ["React Native", "JavaScript", "Firebase", "Redux"],
      coverLetter:
        "I have 3 years of experience building cross-platform mobile apps. I am very excited about the opportunity to join WebNova's product team and contribute to your mobile-first strategy.",
      status: "accepted",
      reviewedBy: admin._id,
      reviewedAt: daysAgo(20),
      adminRemark: "Strong portfolio, React Native skills are a perfect fit.",
    },
    {
      applicant: cand6._id,
      company: nexaLogic._id,
      jobTitle: "DevOps Engineer",
      skills: ["Kubernetes", "Terraform", "CI/CD", "AWS", "DevOps"],
      coverLetter:
        "With hands-on experience in Kubernetes orchestration and Terraform IaC, I am confident I can strengthen NexaLogic's infrastructure and CI/CD pipelines significantly.",
      status: "accepted",
      reviewedBy: admin._id,
      reviewedAt: daysAgo(10),
      adminRemark: "Exceptional DevOps background, approved for immediate onboarding.",
    },
    // ── Pending ───────────────────────────────────────────────────────────
    {
      applicant: cand7._id,
      company: techCorp._id,
      jobTitle: "UI/UX Designer",
      skills: ["Figma", "Adobe XD", "Prototyping", "User Research"],
      coverLetter:
        "Design is my passion. I have led end-to-end UX projects for e-commerce and SaaS products. I would love to bring that experience to TechCorp's product team.",
      status: "pending",
      reviewedBy: null,
      reviewedAt: null,
      adminRemark: "",
    },
    {
      applicant: cand7._id,
      company: dataMind._id,
      jobTitle: "Product Designer",
      skills: ["Figma", "CSS", "HTML", "User Research"],
      coverLetter:
        "I am applying for the Product Designer role at DataMind. My background in data-heavy dashboards and analytics interfaces makes me a strong candidate for this position.",
      status: "pending",
      reviewedBy: null,
      reviewedAt: null,
      adminRemark: "",
    },
    {
      applicant: cand8._id,
      company: cloudBridge._id,
      jobTitle: "Platform Engineer",
      skills: ["Go", "gRPC", "PostgreSQL", "Redis"],
      coverLetter:
        "I specialise in high-throughput backend systems using Go and gRPC. I believe my skills can directly support CloudBridge's infrastructure scaling goals.",
      status: "pending",
      reviewedBy: null,
      reviewedAt: null,
      adminRemark: "",
    },
    {
      applicant: cand9._id,
      company: dataMind._id,
      jobTitle: "ML Engineer",
      skills: ["Python", "TensorFlow", "Scikit-learn", "Machine Learning"],
      coverLetter:
        "My research and production experience with deep learning and classical ML methods makes me a great fit for DataMind's analytics-driven environment.",
      status: "pending",
      reviewedBy: null,
      reviewedAt: null,
      adminRemark: "",
    },
    {
      applicant: cand12._id,
      company: techCorp._id,
      jobTitle: "Junior Software Developer",
      skills: [],
      coverLetter:
        "I am a fresher looking to start my career in software development. I am a quick learner and highly motivated.",
      status: "pending",
      reviewedBy: null,
      reviewedAt: null,
      adminRemark: "",
    },
    {
      applicant: cand12._id,
      company: infosysGlobal._id,
      jobTitle: "Trainee Developer",
      skills: [],
      coverLetter:
        "I am eager to begin my software career and believe Infosys Global's training programme is the best place to grow.",
      status: "pending",
      reviewedBy: null,
      reviewedAt: null,
      adminRemark: "",
    },
    // ── Rejected ──────────────────────────────────────────────────────────
    {
      applicant: cand8._id,
      company: techCorp._id,
      jobTitle: "Senior Go Developer",
      skills: ["Go", "Redis", "gRPC"],
      coverLetter:
        "Keen to apply my Go expertise to TechCorp's backend platform.",
      status: "rejected",
      reviewedBy: admin._id,
      reviewedAt: daysAgo(12),
      adminRemark:
        "Candidate lacks the required 5+ years of experience for a senior-level role.",
    },
    {
      applicant: cand9._id,
      company: nexaLogic._id,
      jobTitle: "Data Scientist",
      skills: ["Python", "Machine Learning", "TensorFlow"],
      coverLetter:
        "I believe NexaLogic's data initiatives align perfectly with my research background in ML and AI.",
      status: "rejected",
      reviewedBy: admin._id,
      reviewedAt: daysAgo(30),
      adminRemark:
        "Position already filled internally. Application kept on record for future openings.",
    },
    {
      applicant: cand1._id,              // Priya — historical, before current hire
      company: nexaLogic._id,
      jobTitle: "React Developer",
      skills: ["React", "TypeScript", "Node.js"],
      coverLetter:
        "I am an experienced React developer looking for a challenging new opportunity.",
      status: "rejected",
      reviewedBy: admin._id,
      reviewedAt: daysAgo(70),
      adminRemark: "Candidate accepted another offer before interview could be scheduled.",
    },
    {
      applicant: cand10._id,             // Karan — inactive candidate
      company: webNova._id,
      jobTitle: "PHP Developer",
      skills: ["PHP", "Laravel", "MySQL"],
      coverLetter:
        "I have solid PHP and Laravel experience and would love to join WebNova.",
      status: "rejected",
      reviewedBy: admin._id,
      reviewedAt: daysAgo(200),
      adminRemark: "Account deactivated; application auto-rejected.",
    },
  ]);

  console.log("Job Applications created: 12 (accepted×2, pending×6, rejected×4)");

  // ══════════════════════════════════════════════════════════════════════════
  // BACKDATE createdAt so the UI shows a realistic timeline
  // (Mongoose timestamps would otherwise stamp everything as "today").
  // Writes go through the raw collection so timestamps aren't re-applied.
  // ══════════════════════════════════════════════════════════════════════════
  const DAY = 86_400_000;
  const backdate = async (Model, pick) => {
    const docs = await Model.find({}).lean();
    await Promise.all(
      docs.map((doc, i) => {
        const { createdAt, updatedAt } = pick(doc, i);
        return Model.collection.updateOne(
          { _id: doc._id },
          { $set: { createdAt, updatedAt: updatedAt || createdAt } }
        );
      })
    );
  };

  await backdate(Company, (_, i) => ({ createdAt: daysAgo(400 - i * 20) }));
  await backdate(User, (u, i) => ({
    createdAt: u.role === "admin" ? daysAgo(420) : u.role === "recruiter" ? daysAgo(300 - i * 7) : daysAgo(180 - i * 6),
  }));
  // Requests: sent a few days before they were answered; pending ones sent recently.
  await backdate(RecruitmentRequest, (r, i) => ({
    createdAt: r.respondedAt ? new Date(new Date(r.respondedAt).getTime() - (3 + (i % 4)) * DAY) : daysAgo(1 + (i % 6)),
    updatedAt: r.respondedAt || undefined,
  }));
  // Applications: submitted a few days before review; pending ones recently.
  await backdate(JobApplication, (a, i) => ({
    createdAt: a.reviewedAt ? new Date(new Date(a.reviewedAt).getTime() - (4 + (i % 5)) * DAY) : daysAgo(1 + (i % 9)),
    updatedAt: a.reviewedAt || undefined,
  }));
  await backdate(HiringHistory, (h) => ({ createdAt: h.hiredAt || daysAgo(30) }));
  await backdate(EmploymentHistory, (e) => ({ createdAt: e.date || daysAgo(30) }));
  console.log("Backdated createdAt for a realistic timeline");

  // ══════════════════════════════════════════════════════════════════════════
  // SUMMARY
  // ══════════════════════════════════════════════════════════════════════════
  console.log("");
  console.log("═══════════════════════════════════════════════════════════════════════");
  console.log("  Seeding complete");
  console.log("═══════════════════════════════════════════════════════════════════════");
  console.log("");
  console.log("  Credentials");
  console.log("  ─────────────────────────────────────────────────────────────────────");
  console.log(`  ${ ADMIN_EMAIL.padEnd(40) } admin      pw: (value of ADMIN_PASS)`);
  console.log(`  ${"rahul.kapoor@recruit.com".padEnd(40)} recruiter  pw: ${DEFAULT_PASS}`);
  console.log(`  ${"sunita.batra@recruit.com".padEnd(40)} recruiter  pw: ${DEFAULT_PASS}`);
  console.log(`  ${"arjun.mehta@recruit.com".padEnd(40)} recruiter  pw: ${DEFAULT_PASS}`);
  console.log(`  ${"pooja.desai@recruit.com".padEnd(40)} recruiter  pw: ${DEFAULT_PASS}`);
  console.log(`  ${"priya.sharma@gmail.com".padEnd(40)} candidate  pw: ${DEFAULT_PASS}  [hired @ TechCorp]`);
  console.log(`  ${"dev.malhotra@gmail.com".padEnd(40)} candidate  pw: ${DEFAULT_PASS}  [hired @ Infosys]`);
  console.log(`  ${"neha.joshi@gmail.com".padEnd(40)} candidate  pw: ${DEFAULT_PASS}  [hired @ DataMind]`);
  console.log(`  ${"rohan.verma@gmail.com".padEnd(40)} candidate  pw: ${DEFAULT_PASS}  [hired @ CloudBridge]`);
  console.log(`  ${"anjali.singh@gmail.com".padEnd(40)} candidate  pw: ${DEFAULT_PASS}  [hired @ WebNova via JobApp]`);
  console.log(`  ${"vikram.nair@gmail.com".padEnd(40)} candidate  pw: ${DEFAULT_PASS}  [hired @ NexaLogic via JobApp]`);
  console.log(`  ${"meera.iyer@gmail.com".padEnd(40)} candidate  pw: ${DEFAULT_PASS}  [available]`);
  console.log(`  ${"karthik.rajan@gmail.com".padEnd(40)} candidate  pw: ${DEFAULT_PASS}  [available]`);
  console.log(`  ${"divya.menon@gmail.com".padEnd(40)} candidate  pw: ${DEFAULT_PASS}  [available]`);
  console.log(`  ${"raj.kumar@gmail.com".padEnd(40)} candidate  pw: ${DEFAULT_PASS}  [available, no skills]`);
  console.log(`  ${"karan.bose@gmail.com".padEnd(40)} candidate  pw: ${DEFAULT_PASS}  [INACTIVE]`);
  console.log(`  ${"sonal.gupta@gmail.com".padEnd(40)} candidate  pw: ${DEFAULT_PASS}  [INACTIVE]`);
  console.log("");
  console.log("  Seed totals");
  console.log("  ─────────────────────────────────────────────────────────────────────");
  console.log("  Companies            : 8  (active×6, inactive×2)");
  console.log("  Users                : 17 (admin×1, recruiter×4, candidate×12)");
  console.log("  Recruitment Requests : 10 (accepted×4, rejected×2, pending×4)");
  console.log("  Hiring History       : 6  (via rec-request×4, via job-app×2)");
  console.log("  Employment History   : 5  (resigned×3, fired×2)");
  console.log("  Job Applications     : 12 (accepted×2, pending×6, rejected×4)");
  console.log("═══════════════════════════════════════════════════════════════════════");
  console.log("");

  await mongoose.disconnect();
  console.log("  Disconnected. Done.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});