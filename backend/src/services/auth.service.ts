import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { config } from "../config";
import { userRepository } from "../repositories/user.repository";
import { AppError } from "../lib/app-error";
import { resend } from "../lib/resend";
import { emailTemplates } from "../lib/emails";
import type { CreateUserData } from "../repositories/user.repository";
import type { Role } from "@prisma/client";

const SALT_ROUNDS = 12;
const RESET_TOKEN_EXPIRY_HOURS = 1;

export type AuthTokens = {
  accessToken: string;
};

export type AuthUser = {
  id: string;
  fullName: string;
  email: string;
  role: string;
};

export const authService = {
  async register(input: {
    fullName: string;
    email: string;
    password: string;
    role: Role;
  }) {
    const existing = await userRepository.findByEmail(input.email);
    if (existing) {
      throw new AppError("An account with this email already exists", 409);
    }

    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);

    const user = await userRepository.create({
      fullName: input.fullName,
      email: input.email,
      passwordHash,
      role: input.role,
    } satisfies CreateUserData);

    const accessToken = generateToken(
      { userId: user.id, role: user.role },
      false
    );

    return {
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      } satisfies AuthUser,
      accessToken,
    };
  },

  async login(input: { email: string; password: string; rememberMe?: boolean }) {
    const user = await userRepository.findByEmail(input.email);
    if (!user) {
      throw new AppError("Invalid email or password", 401);
    }

    if (user.status !== "active") {
      throw new AppError(
        "Your account has been suspended. Please contact support.",
        403
      );
    }

    const isValidPassword = await bcrypt.compare(
      input.password,
      user.passwordHash
    );
    if (!isValidPassword) {
      throw new AppError("Invalid email or password", 401);
    }

    const accessToken = generateToken(
      { userId: user.id, role: user.role },
      input.rememberMe ?? false
    );

    return {
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      } satisfies AuthUser,
      accessToken,
    };
  },

  async forgotPassword(input: { email: string }) {
    const user = await userRepository.findByEmail(input.email);

    // Always return the same message regardless of whether email exists
    const successMessage =
      "If an account with that email exists, a reset link has been sent.";

    if (!user) {
      return { message: successMessage };
    }

    // Generate a secure random token
    const rawToken = crypto.randomBytes(32).toString("hex");

    // Store a hash of the token in the database
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");

    // Set expiry (1 hour from now)
    const expiresAt = new Date(Date.now() + RESET_TOKEN_EXPIRY_HOURS * 60 * 60 * 1000);

    await userRepository.updateResetToken(user.id, tokenHash, expiresAt);

    // Send the email with the raw token
    try {
      await resend.emails.send({
        from: config.resend.fromEmail,
        to: user.email,
        subject: emailTemplates.passwordReset.subject,
        html: emailTemplates.passwordReset.html(rawToken),
      });
      console.log(`Password reset email sent to: ${input.email}`);
    } catch (error) {
      console.error("Failed to send password reset email:", error);
      // Don't reveal email send failure to the user
    }

    return { message: successMessage };
  },

  async resetPassword(input: {
    token: string;
    password: string;
  }) {
    // Hash the provided token to look it up
    const tokenHash = crypto.createHash("sha256").update(input.token).digest("hex");

    const user = await userRepository.findByResetToken(tokenHash);
    if (!user) {
      throw new AppError(
        "Invalid or expired reset token. Please request a new one.",
        400
      );
    }

    // Check if token has expired
    if (!user.passwordResetExpiresAt || user.passwordResetExpiresAt < new Date()) {
      throw new AppError(
        "This reset link has expired. Please request a new one.",
        400
      );
    }

    // Hash the new password
    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);

    // Update password and clear reset token fields
    await userRepository.updatePassword(user.id, passwordHash);

    return { message: "Password reset successfully. You can now sign in with your new password." };
  },

  async getProfile(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new AppError("User not found", 404);
    }
    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      telegramUsername: user.telegramUsername,
      whatsappNumber: user.whatsappNumber,
      createdAt: user.createdAt,
    };
  },

  async updateProfile(
    userId: string,
    data: {
      fullName?: string;
      bio?: string;
      telegramUsername?: string;
      whatsappNumber?: string;
      currentPassword?: string;
      newPassword?: string;
    }
  ) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new AppError("User not found", 404);
    }

    const updateData: Record<string, unknown> = {};

    if (data.fullName !== undefined) {
      updateData.fullName = data.fullName;
    }
    if (data.bio !== undefined) {
      updateData.bio = data.bio;
    }
    if (data.telegramUsername !== undefined) {
      updateData.telegramUsername = data.telegramUsername;
    }
    if (data.whatsappNumber !== undefined) {
      updateData.whatsappNumber = data.whatsappNumber;
    }

    // Handle password change
    if (data.newPassword) {
      if (!data.currentPassword) {
        throw new AppError("Current password is required to set a new password", 400);
      }
      const isValid = await bcrypt.compare(data.currentPassword, user.passwordHash);
      if (!isValid) {
        throw new AppError("Current password is incorrect", 401);
      }
      updateData.passwordHash = await bcrypt.hash(data.newPassword, SALT_ROUNDS);
    }

    if (Object.keys(updateData).length === 0) {
      return this.getProfile(userId);
    }

    await userRepository.update(userId, updateData);

    return this.getProfile(userId);
  },
};

function generateToken(
  payload: { userId: string; role: string },
  rememberMe: boolean
): string {
  const expiresIn = rememberMe
    ? config.jwt.rememberExpiresIn
    : config.jwt.expiresIn;

  return jwt.sign(payload, config.jwt.secret, { expiresIn } as jwt.SignOptions);
}
