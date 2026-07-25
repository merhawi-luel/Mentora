import type { Request, Response, NextFunction } from "express";
import { authService } from "../services/auth.service";

export const authController = {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const { fullName, email, password, role } = req.body;
      const result = await authService.register({
        fullName,
        email,
        password,
        role,
      });
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  },

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password, rememberMe } = req.body;
      const result = await authService.login({ email, password, rememberMe });
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  async forgotPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { email } = req.body;
      const result = await authService.forgotPassword({ email });
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  async resetPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { token, password } = req.body;
      const result = await authService.resetPassword({ token, password });
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  async profile(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await authService.getProfile(req.user!.userId);
      res.json({ user });
    } catch (error) {
      next(error);
    }
  },

  async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const { fullName, bio, telegramUsername, whatsappNumber, currentPassword, newPassword } = req.body;

      const user = await authService.updateProfile(userId, {
        fullName,
        bio,
        telegramUsername,
        whatsappNumber,
        currentPassword,
        newPassword,
      });

      res.json({ user });
    } catch (error) {
      next(error);
    }
  },
};
