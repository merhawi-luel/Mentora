import path from "path";
import fs from "fs/promises";
import { prisma } from "../lib/prisma";
import { AppError } from "../lib/app-error";

const UPLOADS_DIR = path.join(__dirname, "..", "..", "uploads");

export type Requirements = {
  minExperience?: number;
  requiredSubjects?: string[];
  verificationRequired?: boolean;
  minRating?: number;
  customRequirements?: string;
};

async function ensureUploadsDir() {
  try {
    await fs.mkdir(UPLOADS_DIR, { recursive: true });
  } catch {
    // Already exists
  }
}

function parseRequirements(raw: string | null | undefined): Requirements {
  try {
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function checkEligibility(tutor: { subjects: string | null; rating: number; totalSessions: number; verificationStatus: string }, requirements: Requirements): { eligible: boolean; reasons: string[] } {
  const reasons: string[] = [];

  // Check verification required
  if (requirements.verificationRequired && tutor.verificationStatus !== "verified") {
    reasons.push("Tutor must be verified");
  }

  // Check minimum rating
  if (requirements.minRating && tutor.rating < requirements.minRating) {
    reasons.push(`Minimum rating of ${requirements.minRating} required (current: ${tutor.rating})`);
  }

  // Check minimum experience (using totalSessions as proxy for experience)
  if (requirements.minExperience) {
    const estimatedYears = tutor.totalSessions / 100; // rough proxy: ~100 sessions/year
    if (estimatedYears < requirements.minExperience) {
      reasons.push(`Minimum ${requirements.minExperience} years of experience required`);
    }
  }

  // Check required subjects
  if (requirements.requiredSubjects && requirements.requiredSubjects.length > 0) {
    const tutorSubjects = (tutor.subjects || "").toLowerCase().split(",").map((s) => s.trim());
    const missing = requirements.requiredSubjects.filter(
      (req) => !tutorSubjects.some((ts) => ts.includes(req.toLowerCase()))
    );
    if (missing.length > 0) {
      reasons.push(`Missing required subjects: ${missing.join(", ")}`);
    }
  }

  return {
    eligible: reasons.length === 0,
    reasons,
  };
}

export const requestService = {
  // ====== STUDENT: Create a tutor request ======
  async createRequest(
    studentId: string,
    data: {
      title: string;
      description: string;
      subject: string;
      budget?: number;
      requirements?: Requirements;
    }
  ) {
    const user = await prisma.user.findUnique({ where: { id: studentId } });
    if (!user || user.role !== "student") {
      throw new AppError("Only students can create tutor requests", 403);
    }

    return prisma.tutorRequest.create({
      data: {
        studentId,
        title: data.title,
        description: data.description,
        subject: data.subject,
        budget: data.budget,
        requirements: data.requirements ? JSON.stringify(data.requirements) : "{}",
      },
      include: {
        student: { select: { id: true, fullName: true } },
        _count: { select: { applications: true } },
      },
    });
  },

  // ====== STUDENT: Get my requests ======
  async getMyRequests(studentId: string) {
    return prisma.tutorRequest.findMany({
      where: { studentId },
      orderBy: { createdAt: "desc" },
      include: {
        student: { select: { id: true, fullName: true } },
        _count: { select: { applications: true } },
        applications: {
          include: {
            tutor: { select: { id: true, fullName: true, avatarUrl: true, rating: true, subjects: true, verificationStatus: true } },
            documents: { select: { id: true, originalName: true, mimeType: true, fileSize: true, claim: true, createdAt: true } },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });
  },

  // ====== TUTOR: Browse open requests ======
  async getOpenRequests(tutorId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const where = { status: "open" as const };

    const [requests, total] = await Promise.all([
      prisma.tutorRequest.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          student: { select: { id: true, fullName: true } },
          _count: { select: { applications: true } },
        },
      }),
      prisma.tutorRequest.count({ where }),
    ]);

    // Fetch tutor profile for eligibility check
    const tutor = await prisma.user.findUnique({
      where: { id: tutorId },
      select: { subjects: true, rating: true, totalSessions: true, verificationStatus: true },
    });

    // Attach eligibility info to each request
    const requestsWithEligibility = requests.map((req) => {
      const requirements = parseRequirements(req.requirements);
      const eligibility = tutor ? checkEligibility(tutor, requirements) : { eligible: true, reasons: [] };
      return {
        ...req,
        requirements,
        eligibility,
        requirementsRaw: req.requirements,
      };
    });

    return {
      requests: requestsWithEligibility,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  },

  // ====== Get a single request ======
  async getRequestById(requestId: string) {
    const request = await prisma.tutorRequest.findUnique({
      where: { id: requestId },
      include: {
        student: { select: { id: true, fullName: true } },
        _count: { select: { applications: true } },
      },
    });
    if (!request) throw new AppError("Request not found", 404);
    return request;
  },

  // ====== TUTOR: Apply to a request ======
  async applyToRequest(tutorId: string, requestId: string, message?: string) {
    const tutor = await prisma.user.findUnique({ where: { id: tutorId } });
    if (!tutor || tutor.role !== "tutor") {
      throw new AppError("Only tutors can apply to requests", 403);
    }

    const request = await prisma.tutorRequest.findUnique({ where: { id: requestId } });
    if (!request) throw new AppError("Request not found", 404);
    if (request.status !== "open") {
      throw new AppError("This request is no longer accepting applications", 400);
    }

    // Check eligibility
    const requirements = parseRequirements(request.requirements);
    const eligibility = checkEligibility(tutor, requirements);
    if (!eligibility.eligible) {
      throw new AppError(`You don't meet the requirements: ${eligibility.reasons.join("; ")}`, 403);
    }

    // Check if already applied
    const existing = await prisma.tutorApplication.findUnique({
      where: { requestId_tutorId: { requestId, tutorId } },
    });
    if (existing) throw new AppError("You have already applied to this request", 409);

    return prisma.tutorApplication.create({
      data: { requestId, tutorId, message },
      include: {
        tutor: { select: { id: true, fullName: true, avatarUrl: true, rating: true, subjects: true } },
        request: { select: { id: true, title: true } },
      },
    });
  },

  // ====== TUTOR: Upload document to an application ======
  async uploadApplicationDocument(
    tutorId: string,
    applicationId: string,
    file: Express.Multer.File,
    claim: string
  ) {
    const application = await prisma.tutorApplication.findUnique({
      where: { id: applicationId },
      include: { request: { select: { status: true } } },
    });

    if (!application) throw new AppError("Application not found", 404);
    if (application.tutorId !== tutorId) throw new AppError("Access denied", 403);
    if (application.request.status !== "open") throw new AppError("This request is no longer open", 400);

    await ensureUploadsDir();

    // Generate unique filename
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const extension = path.extname(file.originalname);
    const fileName = `app-${application.id}-${uniqueSuffix}${extension}`;
    const filePath = path.join(UPLOADS_DIR, fileName);

    await fs.writeFile(filePath, file.buffer);

    return prisma.applicationDocument.create({
      data: {
        applicationId,
        fileName,
        originalName: file.originalname,
        mimeType: file.mimetype,
        fileSize: file.size,
        claim,
      },
      select: {
        id: true,
        originalName: true,
        mimeType: true,
        fileSize: true,
        claim: true,
        createdAt: true,
      },
    });
  },

  // ====== Get application documents for a tutor's own application ======
  async getApplicationDocuments(tutorId: string, applicationId: string) {
    const application = await prisma.tutorApplication.findUnique({
      where: { id: applicationId },
      select: { tutorId: true },
    });
    if (!application) throw new AppError("Application not found", 404);
    if (application.tutorId !== tutorId) throw new AppError("Access denied", 403);

    return prisma.applicationDocument.findMany({
      where: { applicationId },
      orderBy: { createdAt: "desc" },
    });
  },

  // ====== Get document info for download ======
  async getApplicationDocumentInfo(documentId: string, userId: string) {
    const doc = await prisma.applicationDocument.findUnique({
      where: { id: documentId },
      include: {
        application: {
          select: {
            tutorId: true,
            request: { select: { studentId: true } },
          },
        },
      },
    });

    if (!doc) throw new AppError("Document not found", 404);

    // Allow the tutor who uploaded it or the student who owns the request
    if (doc.application.tutorId !== userId && doc.application.request.studentId !== userId) {
      throw new AppError("Access denied", 403);
    }

    return doc;
  },

  /** Get the file path for a document (for serving the file) */
  getDocumentFilePath(fileName: string): string {
    return path.join(UPLOADS_DIR, fileName);
  },

  // ====== TUTOR: Get my applications ======
  async getMyApplications(tutorId: string) {
    return prisma.tutorApplication.findMany({
      where: { tutorId },
      orderBy: { createdAt: "desc" },
      include: {
        request: {
          include: {
            student: { select: { id: true, fullName: true } },
          },
        },
        documents: {
          select: { id: true, originalName: true, mimeType: true, fileSize: true, claim: true, createdAt: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });
  },

  // ====== STUDENT: Update application status (accept/reject) ======
  async updateApplicationStatus(
    studentId: string,
    applicationId: string,
    status: "accepted" | "rejected"
  ) {
    const application = await prisma.tutorApplication.findUnique({
      where: { id: applicationId },
      include: { request: { select: { studentId: true } } },
    });

    if (!application) throw new AppError("Application not found", 404);
    if (application.request.studentId !== studentId) {
      throw new AppError("You can only manage applications for your own requests", 403);
    }

    return prisma.tutorApplication.update({
      where: { id: applicationId },
      data: { status },
      include: {
        tutor: { select: { id: true, fullName: true } },
        request: { select: { id: true, title: true } },
        documents: {
          select: { id: true, originalName: true, mimeType: true, fileSize: true, claim: true, createdAt: true },
        },
      },
    });
  },

  // ====== STUDENT: Close a request (mark as filled) ======
  async closeRequest(studentId: string, requestId: string) {
    const request = await prisma.tutorRequest.findUnique({ where: { id: requestId } });
    if (!request) throw new AppError("Request not found", 404);
    if (request.studentId !== studentId) throw new AppError("Access denied", 403);

    return prisma.tutorRequest.update({
      where: { id: requestId },
      data: { status: "filled" },
    });
  },
};
