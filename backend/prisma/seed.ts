import "dotenv/config";
import { PrismaClient, Role, VerificationStatus } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import bcrypt from "bcryptjs";

const dbUrl = process.env.DATABASE_URL || "file:./dev.db";
const adapter = new PrismaLibSql({ url: dbUrl });
const prisma = new PrismaClient({ adapter });

const tutors = [
  {
    fullName: "Dr. Sarah Chen",
    email: "sarah.chen@example.com",
    role: "tutor" as Role,
    verificationStatus: "verified" as VerificationStatus,
    bio: "PhD in Computer Science with 10+ years of teaching. Specializing in full-stack web development.",
    subjects: "Web Development, Algorithms, ML, Python, React",
    hourlyRate: 75,
    rating: 4.9,
    totalSessions: 1200,
    isAvailable: true,
    telegramUsername: "sarah_chen_dev",
    whatsappNumber: "+14155550101",
  },
  {
    fullName: "Marcus Johnson",
    email: "marcus.j@example.com",
    role: "tutor" as Role,
    verificationStatus: "verified" as VerificationStatus,
    bio: "Former Google engineer turned educator. Breaking down complex concepts into simple lessons.",
    subjects: "JavaScript, TypeScript, Data Structures, System Design",
    hourlyRate: 85,
    rating: 4.8,
    totalSessions: 890,
    isAvailable: true,
    telegramUsername: "marcus_codes",
    whatsappNumber: "+14155550102",
  },
  {
    fullName: "Elena Rodriguez",
    email: "elena.r@example.com",
    role: "tutor" as Role,
    verificationStatus: "verified" as VerificationStatus,
    bio: "Data scientist at a Fortune 500 company. Expert in Python, R, SQL, and visualization.",
    subjects: "Data Science, Python, SQL, Statistics, Data Viz",
    hourlyRate: 65,
    rating: 4.7,
    totalSessions: 650,
    isAvailable: true,
    telegramUsername: "elena_data",
    whatsappNumber: "+14155550103",
  },
  {
    fullName: "Alex Kim",
    email: "alex.kim@example.com",
    role: "tutor" as Role,
    verificationStatus: "verified" as VerificationStatus,
    bio: "Full-stack developer and startup founder. Teaching practical, industry-relevant skills.",
    subjects: "React, Node.js, AWS, Docker, DevOps",
    hourlyRate: 70,
    rating: 4.9,
    totalSessions: 780,
    isAvailable: true,
    telegramUsername: "alexk_dev",
    whatsappNumber: "+14155550104",
  },
  {
    fullName: "Prof. James Okafor",
    email: "james.okafor@example.com",
    role: "tutor" as Role,
    verificationStatus: "verified" as VerificationStatus,
    bio: "Professor with 15 years experience. Expert in computer networks and cybersecurity.",
    subjects: "Networks, Cybersecurity, Distributed Systems",
    hourlyRate: 90,
    rating: 4.6,
    totalSessions: 1500,
    isAvailable: true,
    telegramUsername: "prof_okafor",
    whatsappNumber: "+23455550105",
  },
  {
    fullName: "Maya Patel",
    email: "maya.patel@example.com",
    role: "tutor" as Role,
    verificationStatus: "verified" as VerificationStatus,
    bio: "UX engineer and design thinking coach. Building beautiful, user-centric applications.",
    subjects: "UI/UX Design, React, CSS, Figma",
    hourlyRate: 60,
    rating: 4.8,
    totalSessions: 430,
    isAvailable: true,
    telegramUsername: "maya_ux",
    whatsappNumber: "+14155550106",
  },
  {
    fullName: "David Park",
    email: "david.park@example.com",
    role: "tutor" as Role,
    verificationStatus: "unverified" as VerificationStatus,
    bio: "Mobile development expert with apps featured on the App Store.",
    subjects: "React Native, Flutter, iOS, Android",
    hourlyRate: 80,
    rating: 4.7,
    totalSessions: 560,
    isAvailable: false,
    telegramUsername: "david_park_mobile",
    whatsappNumber: "+14155550107",
  },
  {
    fullName: "Dr. Aisha Williams",
    email: "aisha.w@example.com",
    role: "tutor" as Role,
    verificationStatus: "verified" as VerificationStatus,
    bio: "AI researcher and published author. Deep expertise in ML, NLP, and computer vision.",
    subjects: "AI, Machine Learning, NLP, Computer Vision, Python",
    hourlyRate: 95,
    rating: 5.0,
    totalSessions: 340,
    isAvailable: true,
    telegramUsername: "dr_aisha_ai",
    whatsappNumber: "+14155550108",
  },
  {
    fullName: "Ryan Thompson",
    email: "ryan.t@example.com",
    role: "tutor" as Role,
    verificationStatus: "unverified" as VerificationStatus,
    bio: "Backend engineer specializing in scalable APIs and microservices. 7 years experience building distributed systems.",
    subjects: "Node.js, Python, Golang, PostgreSQL, Docker",
    hourlyRate: 70,
    rating: 4.5,
    totalSessions: 120,
    isAvailable: true,
    telegramUsername: "ryan_dev_backend",
    whatsappNumber: "+14155550109",
  },
  {
    fullName: "Priya Sharma",
    email: "priya.s@example.com",
    role: "tutor" as Role,
    verificationStatus: "unverified" as VerificationStatus,
    bio: "Math tutor with a Master's degree in Applied Mathematics. Helping students conquer calculus, linear algebra, and statistics.",
    subjects: "Calculus, Linear Algebra, Statistics, Discrete Math",
    hourlyRate: 55,
    rating: 4.6,
    totalSessions: 200,
    isAvailable: true,
    telegramUsername: "priya_math_tutor",
    whatsappNumber: "+917555501010",
  },
  {
    fullName: "Carlos Mendez",
    email: "carlos.m@example.com",
    role: "tutor" as Role,
    verificationStatus: "unverified" as VerificationStatus,
    bio: "Creative front-end developer and UI designer. Passionate about building beautiful, accessible web experiences with modern frameworks.",
    subjects: "HTML, CSS, JavaScript, React, Figma",
    hourlyRate: 50,
    rating: 4.4,
    totalSessions: 85,
    isAvailable: true,
    telegramUsername: "carlos_ux_dev",
    whatsappNumber: "+525555501011",
  },
  {
    fullName: "Sophie Laurent",
    email: "sophie.l@example.com",
    role: "tutor" as Role,
    verificationStatus: "unverified" as VerificationStatus,
    bio: "Data engineer with expertise in ETL pipelines, data warehousing, and cloud infrastructure. AWS certified.",
    subjects: "Python, SQL, AWS, Snowflake, Airflow",
    hourlyRate: 80,
    rating: 4.7,
    totalSessions: 150,
    isAvailable: false,
    telegramUsername: "sophie_data_eng",
    whatsappNumber: "+335555501012",
  },
];

async function main() {
  console.log("🌱 Seeding database...");
  // Delete in order to respect foreign key constraints
  await prisma.message.deleteMany();
  await prisma.tutorApplication.deleteMany();
  await prisma.tutorRequest.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.verificationDocument.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("Password123", 12);

  for (const tutor of tutors) {
    await prisma.user.create({ data: { ...tutor, passwordHash } });
  }

  // Create a test student
  await prisma.user.create({
    data: {
      fullName: "Test Student",
      email: "student@example.com",
      passwordHash,
      role: "student",
      bio: "A passionate learner exploring web development and data science.",
    },
  });

  // Create an admin user
  await prisma.user.create({
    data: {
      fullName: "Admin User",
      email: "admin@example.com",
      passwordHash,
      role: "admin",
      bio: "Platform administrator responsible for tutor verification.",
    },
  });

  // Get the created users for seed conversations
  const student = await prisma.user.findUnique({ where: { email: "student@example.com" } });
  const drSarah = await prisma.user.findUnique({ where: { email: "sarah.chen@example.com" } });
  const drAisha = await prisma.user.findUnique({ where: { email: "aisha.w@example.com" } });
  const marcus = await prisma.user.findUnique({ where: { email: "marcus.j@example.com" } });

  if (student && drSarah) {
    // Conversation 1: Student + Dr. Sarah Chen (with messages)
    const conv1 = await prisma.conversation.create({
      data: { studentId: student.id, tutorId: drSarah.id },
    });

    await prisma.message.createMany({
      data: [
        {
          conversationId: conv1.id,
          senderId: student.id,
          content:
            "Hi Dr. Chen! I'm really interested in learning web development. Do you have availability this week?",
          createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
        },
        {
          conversationId: conv1.id,
          senderId: drSarah.id,
          content:
            "Hello! Yes, I have openings on Tuesday and Thursday afternoon. Let me know what works best for you! I can help you with full-stack development from scratch.",
          createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000), // 6 days ago
          read: true,
        },
        {
          conversationId: conv1.id,
          senderId: student.id,
          content:
            "Thursday afternoon sounds great! Would 3 PM work? Also, what topics would you recommend starting with?",
          createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
          read: true,
        },
        {
          conversationId: conv1.id,
          senderId: drSarah.id,
          content:
            "3 PM Thursday is perfect! I'd suggest we start with HTML/CSS fundamentals and JavaScript basics. After that, we can move to React and Node.js. I'll send you a prep guide before our session! 🚀",
          createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
          read: true,
        },
      ],
    });

    // Update conversation timestamp to match latest message
    await prisma.conversation.update({
      where: { id: conv1.id },
      data: { updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000) },
    });
  }

  if (student && drAisha) {
    // Conversation 2: Student + Dr. Aisha Williams (newer, unread from tutor)
    const conv2 = await prisma.conversation.create({
      data: { studentId: student.id, tutorId: drAisha.id },
    });

    await prisma.message.createMany({
      data: [
        {
          conversationId: conv2.id,
          senderId: student.id,
          content: "Hi Dr. Williams! I'm looking for help with machine learning concepts. Do you tutor beginners?",
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        },
        {
          conversationId: conv2.id,
          senderId: drAisha.id,
          content:
            "Absolutely! I love teaching ML to beginners. We can start with the fundamentals — linear regression, decision trees, and work our way up to neural networks. Would you like to schedule a free 30-min intro call first?",
          createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
          read: true,
        },
        {
          conversationId: conv2.id,
          senderId: student.id,
          content: "That would be amazing! An intro call sounds great. When are you free?",
          createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
          read: true,
        },
        {
          conversationId: conv2.id,
          senderId: drAisha.id,
          content:
            "I'm free tomorrow at 2 PM or Friday at 11 AM. Let me know which suits you better! Also, here's a great beginner resource to look at in the meantime: https://developers.google.com/machine-learning/crash-course",
          createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
          read: false, // Unread message from tutor
        },
      ],
    });

    await prisma.conversation.update({
      where: { id: conv2.id },
      data: { updatedAt: new Date(Date.now() - 3 * 60 * 60 * 1000) },
    });
  }

  if (student && marcus) {
    // Conversation 3: Student + Marcus Johnson (just a brief exchange)
    const conv3 = await prisma.conversation.create({
      data: { studentId: student.id, tutorId: marcus.id },
    });

    await prisma.message.createMany({
      data: [
        {
          conversationId: conv3.id,
          senderId: student.id,
          content: "Hey Marcus! I saw you worked at Google — any tips for system design interviews?",
          createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000), // 2 days ago
          read: true,
        },
        {
          conversationId: conv3.id,
          senderId: marcus.id,
          content:
            "Hey! Great question. System design is all about practice. I have a structured curriculum that covers distributed systems, scaling patterns, and mock interviews. Want to chat more?",
          createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
          read: true,
        },
      ],
    });

    await prisma.conversation.update({
      where: { id: conv3.id },
      data: { updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    });
  }

  // Create a pending verification with documents for David Park
  const davidPark = await prisma.user.findUnique({ where: { email: "david.park@example.com" } });
  if (davidPark) {
    // Update David to pending status
    await prisma.user.update({
      where: { id: davidPark.id },
      data: { verificationStatus: "pending" },
    });

    // Create a sample document file
    const fs = await import("fs");
    const path = await import("path");
    const uploadsDir = path.default.join(__dirname, "..", "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    // Create a sample PDF-like document
    const docFileName = `${davidPark.id}-sample-credential.pdf`;
    const docContent = `MENTORA VERIFICATION DOCUMENT
Name: David Park
Email: david.park@example.com
Claim: Identity Verification

This is a sample verification document for testing purposes.
In production, this would contain scanned credentials,
photo ID, certificates, or other relevant documents.

--- END OF DOCUMENT ---`;
    fs.writeFileSync(path.default.join(uploadsDir, docFileName), docContent);

    // Create verification document record
    await prisma.verificationDocument.create({
      data: {
        userId: davidPark.id,
        fileName: docFileName,
        originalName: "David_Park_Credentials.pdf",
        mimeType: "application/pdf",
        fileSize: docContent.length,
        claim: "Identity Verification",
      },
    });

    // Create a second document (certificate)
    const certFileName = `${davidPark.id}-sample-certificate.pdf`;
    const certContent = `MENTORA CERTIFICATION DOCUMENT
Name: David Park
Credential: React Native Development Certificate
Issued by: Meta (Facebook)
Year: 2024

This is a sample certificate for testing purposes.

--- END OF CERTIFICATE ---`;
    fs.writeFileSync(path.default.join(uploadsDir, certFileName), certContent);

    await prisma.verificationDocument.create({
      data: {
        userId: davidPark.id,
        fileName: certFileName,
        originalName: "Meta_React_Native_Certificate.pdf",
        mimeType: "application/pdf",
        fileSize: certContent.length,
        claim: "Professional Certificate",
      },
    });

    console.log("   ✅ Created 2 verification documents for David Park (pending review)");
  }

  // Seed tutor requests and applications
  if (student) {
    // Get some verified tutors for applications
    const tutors_for_apps = await prisma.user.findMany({
      where: { role: "tutor", verificationStatus: "verified" },
      take: 4,
    });

    const request1 = await prisma.tutorRequest.create({
      data: {
        studentId: student.id,
        title: "Looking for Python Data Science Tutor",
        description: "I'm a beginner in data science and want to learn Python for data analysis, visualization, and machine learning. Looking for someone patient who can explain concepts clearly. I'm available evenings and weekends.",
        subject: "Python",
        budget: 60,
        status: "open",
        requirements: JSON.stringify({
          minExperience: 2,
          requiredSubjects: ["Python", "Data Science"],
          verificationRequired: true,
          minRating: 4.5,
          customRequirements: "Must have experience teaching absolute beginners. Patient and good at explaining complex topics simply.",
        }),
      },
    });

    const request2 = await prisma.tutorRequest.create({
      data: {
        studentId: student.id,
        title: "Need Help with Calculus & Linear Algebra",
        description: "College student struggling with Calculus II (integrals, series) and Linear Algebra (matrices, vector spaces). Need regular weekly sessions for the semester. Someone with teaching experience preferred.",
        subject: "Mathematics",
        budget: 45,
        status: "open",
        requirements: JSON.stringify({
          minExperience: 1,
          requiredSubjects: ["Calculus", "Linear Algebra"],
        }),
      },
    });

    const request3 = await prisma.tutorRequest.create({
      data: {
        studentId: student.id,
        title: "React Native Mobile App Development Mentor",
        description: "I have a startup idea for a mobile app and need guidance on building it with React Native. Looking for a mentor who can help with architecture decisions, state management, and deployment.",
        subject: "React Native",
        budget: 80,
        status: "open",
        requirements: JSON.stringify({
          minExperience: 3,
          requiredSubjects: ["React Native", "Mobile"],
          verificationRequired: true,
          customRequirements: "Prefer someone who has published a mobile app on App Store or Google Play.",
        }),
      },
    });

    const request4 = await prisma.tutorRequest.create({
      data: {
        studentId: student.id,
        title: "English Conversation Practice for Professional Settings",
        description: "Non-native English speaker looking for conversation practice focused on business communication, presentations, and writing professional emails. Preferably twice a week.",
        subject: "English",
        budget: 35,
        status: "open",
        requirements: JSON.stringify({
          minRating: 4.0,
          customRequirements: "Native or near-native English speaker with experience teaching ESL. Business background preferred.",
        }),
      },
    });

    console.log("   ✅ Created 4 tutor requests from student");

    // Add some applications from tutors for the first few requests
    if (tutors_for_apps.length >= 4) {
      // Dr. Sarah Chen applies to Data Science request
      await prisma.tutorApplication.create({
        data: {
          requestId: request1.id,
          tutorId: tutors_for_apps[0].id,
          message: "I have a PhD in Computer Science and specialize in Python and ML. I've taught over 1200 sessions and love helping beginners get started with data science! I'm available weekday evenings.",
        },
      });

      // Elena Rodriguez also applies to Data Science request
      await prisma.tutorApplication.create({
        data: {
          requestId: request1.id,
          tutorId: tutors_for_apps[2].id,
          message: "As a data scientist at a Fortune 500 company, I use Python daily for analysis and ML. I can help you build practical skills with real-world datasets!",
        },
      });

      // Maya Patel applies to React Native request
      await prisma.tutorApplication.create({
        data: {
          requestId: request3.id,
          tutorId: tutors_for_apps[3].id,
          message: "I'm a UI/UX engineer who builds cross-platform apps. I can guide you through React Native architecture, state management with Redux, and App Store deployment!",
        },
      });

      // Marcus Johnson applies to Calculus request
      await prisma.tutorApplication.create({
        data: {
          requestId: request2.id,
          tutorId: tutors_for_apps[1].id,
          message: "I used to tutor calculus at Google for interns. I break down complex math concepts into simple, intuitive lessons. Let's get you through this semester!",
        },
      });

      console.log("   ✅ Created 4 sample applications from tutors");
    }
  }

  console.log(`✅ Seeded ${tutors.length} tutors, 1 student, and 1 admin`);
  console.log("   ✅ Added 3 seed conversations with messages");
  console.log("   ✅ Added 4 tutor requests with sample applications");
  console.log("🔑 All accounts use password: Password123");
  console.log("   - student@example.com (student)");
  console.log("   - admin@example.com (admin)");
  console.log("   - 7 verified tutors (e.g. sarah.chen@example.com)");
  console.log("   - david.park@example.com (pending verification - has 2 test documents)");
  console.log("   - 4 unverified tutors (ryan.t@example.com, priya.s@example.com, carlos.m@example.com, sophie.l@example.com)");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
