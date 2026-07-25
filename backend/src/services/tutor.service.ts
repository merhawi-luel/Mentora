import { prisma } from "../lib/prisma";

export type TutorFilters = {
  search?: string;
  subject?: string;
  minRating?: number;
  maxRate?: number;
  availableOnly?: boolean;
  sortBy?: "rating" | "price" | "sessions" | "name";
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
};

export type TutorListItem = {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  bio: string | null;
  subjects: string | null;
  hourlyRate: number | null;
  rating: number;
  totalSessions: number;
  isAvailable: boolean;
  verificationStatus: string;
};

export const tutorService = {
  async list(filters: TutorFilters) {
    const {
      search,
      subject,
      minRating,
      maxRate,
      availableOnly,
      sortBy = "rating",
      sortOrder = "desc",
      page = 1,
      limit = 12,
    } = filters;

    // Build where clause — only show verified tutors to students
    const where: Record<string, unknown> = {
      role: "tutor",
      status: "active",
      verificationStatus: "verified",
    };

    if (availableOnly) {
      where.isAvailable = true;
    }

    if (minRating !== undefined) {
      where.rating = { gte: minRating };
    }

    if (maxRate !== undefined) {
      where.hourlyRate = { lte: maxRate };
    }

    if (search) {
      where.OR = [
        { fullName: { contains: search } },
        { bio: { contains: search } },
        { subjects: { contains: search } },
      ];
    }

    if (subject) {
      where.subjects = { contains: subject };
    }

    // Build orderBy
    const orderByMap: Record<string, string> = {
      rating: "rating",
      price: "hourlyRate",
      sessions: "totalSessions",
      name: "fullName",
    };

    const orderByField = orderByMap[sortBy] || "rating";

    // Fetch tutors
    const [tutors, total] = await Promise.all([
      prisma.user.findMany({
        where,
        orderBy: { [orderByField]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          fullName: true,
          email: true,
          avatarUrl: true,
          bio: true,
          subjects: true,
          hourlyRate: true,
          rating: true,
          totalSessions: true,
          isAvailable: true,
          verificationStatus: true,
          telegramUsername: true,
          whatsappNumber: true,
        },
      }),
      prisma.user.count({ where }),
    ]);

    // Extract unique subjects for filter options
    const subjectResult = await prisma.user.findMany({
      where: {
        role: "tutor",
        status: "active",
        verificationStatus: "verified",
        subjects: { not: null },
      },
      select: { subjects: true },
    });

    const allSubjects = [
      ...new Set(
        subjectResult
          .flatMap((u) => (u.subjects ? u.subjects.split(",").map((s) => s.trim()) : []))
          .filter(Boolean)
      ),
    ].sort();

    return {
      tutors: tutors as TutorListItem[],
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      filters: {
        subjects: allSubjects,
        minRating: 0,
        maxRating: 5,
        minRate: 0,
        maxRate: 200,
      },
    };
  },

  async getById(id: string) {
    const tutor = await prisma.user.findFirst({
      where: { id, role: "tutor", status: "active" },
      select: {
        id: true,
        fullName: true,
        email: true,
        avatarUrl: true,
        bio: true,
        subjects: true,
        hourlyRate: true,
        rating: true,
        totalSessions: true,
        isAvailable: true,
        verificationStatus: true,
        telegramUsername: true,
        whatsappNumber: true,
        createdAt: true,
      },
    });

    return tutor as (TutorListItem & { createdAt: Date }) | null;
  },
};
