import type { Role } from "@prisma/client";
import { prisma } from "../lib/prisma";

export type CreateUserData = {
  fullName: string;
  email: string;
  passwordHash: string;
  role: Role;
};

export const userRepository = {
  async create(data: CreateUserData) {
    return prisma.user.create({ data });
  },

  async findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },

  async findById(id: string) {
    return prisma.user.findUnique({ where: { id } });
  },

  async findByResetToken(tokenHash: string) {
    return prisma.user.findFirst({
      where: {
        passwordResetToken: tokenHash,
      },
    });
  },

  async updateResetToken(
    id: string,
    tokenHash: string,
    expiresAt: Date
  ) {
    return prisma.user.update({
      where: { id },
      data: {
        passwordResetToken: tokenHash,
        passwordResetExpiresAt: expiresAt,
      },
    });
  },

  async updatePassword(id: string, passwordHash: string) {
    return prisma.user.update({
      where: { id },
      data: {
        passwordHash,
        passwordResetToken: null,
        passwordResetExpiresAt: null,
      },
    });
  },

  async update(id: string, data: Record<string, unknown>) {
    return prisma.user.update({ where: { id }, data });
  },
};
