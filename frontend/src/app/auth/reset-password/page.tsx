"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import {
  Lock,
  Eye,
  EyeOff,
  Check,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  resetPasswordSchema,
  type ResetPasswordFormData,
} from "@/lib/auth-schema";
import { api, ApiError } from "@/lib/api";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const password = watch("password");

  const passwordStrength = getPasswordStrength(password || "");

  const onSubmit = async (data: ResetPasswordFormData) => {
    if (!token) {
      setError("Invalid reset link. Please request a new one.");
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      await api.post("/api/auth/reset-password", {
        token,
        password: data.password,
        confirmPassword: data.confirmPassword,
      });
      setIsSuccess(true);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Something went wrong. Please try again.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-8"
      >
        <div className="mx-auto size-14 rounded-2xl bg-destructive/10 flex items-center justify-center mb-4">
          <AlertCircle className="size-7 text-destructive" />
        </div>
        <h2 className="text-xl font-bold tracking-tight mb-2">
          Invalid reset link
        </h2>
        <p className="text-sm text-muted-foreground leading-relaxed max-w-sm mx-auto mb-6">
          This password reset link is invalid or missing. Please request a new one.
        </p>
        <Link href="/auth/forgot-password">
          <Button>Request New Link</Button>
        </Link>
      </motion.div>
    );
  }

  if (isSuccess) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="text-center py-4"
      >
        <div className="mx-auto size-16 rounded-full bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center mb-5">
          <CheckCircle2 className="size-8 text-emerald-500" />
        </div>
        <h2 className="text-xl font-bold tracking-tight mb-2">
          Password reset successful
        </h2>
        <p className="text-sm text-muted-foreground leading-relaxed max-w-sm mx-auto mb-6">
          Your password has been updated. You can now sign in with your new password.
        </p>
        <Link href="/auth/login">
          <Button size="lg" className="gap-2">
            Sign In
            <ArrowLeft className="size-4" />
          </Button>
        </Link>
      </motion.div>
    );
  }

  return (
    <>
      <div className="text-center mb-8">
        <div className="mx-auto size-14 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center mb-4">
          <Lock className="size-7 text-emerald-500" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">
          Set new password
        </h1>
        <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed max-w-sm mx-auto">
          Enter your new password below. Make sure it&apos;s at least 8 characters
          with uppercase, lowercase, and a number.
        </p>
      </div>

      {/* Error Banner */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive"
        >
          {error}
        </motion.div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* New Password */}
        <div className="space-y-2">
          <Label htmlFor="password">New Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your new password"
              className="pl-10 pr-10 h-11"
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              tabIndex={-1}
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs text-destructive mt-1">
              {errors.password.message}
            </p>
          )}

          {/* Password Strength */}
          {password && password.length > 0 && (
            <div className="mt-2 space-y-1.5">
              <div className="flex gap-1">
                {[1, 2, 3, 4].map((level) => (
                  <div
                    key={level}
                    className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                      level <= passwordStrength.level
                        ? passwordStrength.color
                        : "bg-muted"
                    }`}
                  />
                ))}
              </div>
              <p
                className={`text-xs ${
                  passwordStrength.level <= 1
                    ? "text-destructive"
                    : passwordStrength.level <= 2
                      ? "text-amber-500"
                      : passwordStrength.level <= 3
                        ? "text-emerald-500"
                        : "text-emerald-600"
                }`}
              >
                {passwordStrength.label}
              </p>
            </div>
          )}
        </div>

        {/* Confirm Password */}
        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm New Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Repeat your new password"
              className="pl-10 pr-10 h-11"
              {...register("confirmPassword")}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              tabIndex={-1}
            >
              {showConfirmPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="text-xs text-destructive mt-1">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        {/* Password Requirements */}
        <div className="rounded-lg bg-muted/50 p-3 space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground mb-1">
            Password must contain:
          </p>
          {[
            { label: "At least 8 characters", met: (password || "").length >= 8 },
            { label: "One uppercase letter", met: /[A-Z]/.test(password || "") },
            { label: "One lowercase letter", met: /[a-z]/.test(password || "") },
            { label: "One number", met: /\d/.test(password || "") },
          ].map((req) => (
            <div key={req.label} className="flex items-center gap-2">
              <div
                className={`size-3.5 rounded-full border flex items-center justify-center transition-colors ${
                  req.met
                    ? "bg-emerald-500 border-emerald-500"
                    : "border-muted-foreground/30"
                }`}
              >
                {req.met && <Check className="size-2.5 text-white" />}
              </div>
              <span
                className={`text-xs ${
                  req.met
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-muted-foreground"
                }`}
              >
                {req.label}
              </span>
            </div>
          ))}
        </div>

        {/* Submit */}
        <Button
          type="submit"
          size="lg"
          className="w-full h-11 text-base gap-2"
          disabled={isLoading}
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <div className="size-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Resetting password...
            </div>
          ) : (
            <>
              Update Password
              <ShieldCheck className="size-4" />
            </>
          )}
        </Button>
      </form>
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="bg-card border rounded-2xl p-6 sm:p-8 shadow-xl shadow-emerald-500/5">
        <Suspense
          fallback={
            <div className="flex items-center justify-center py-16">
              <div className="size-6 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
            </div>
          }
        >
          <ResetPasswordForm />
        </Suspense>
      </div>
    </motion.div>
  );
}

function getPasswordStrength(password: string): {
  level: number;
  label: string;
  color: string;
} {
  let score = 0;

  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  if ((hasUpper && hasLower) || (hasUpper && hasDigit) || (hasLower && hasDigit)) score++;
  if (hasSpecial) score++;

  if (score <= 1)
    return { level: 1, label: "Weak", color: "bg-destructive" };
  if (score === 2)
    return { level: 2, label: "Fair", color: "bg-amber-500" };
  if (score === 3)
    return { level: 3, label: "Good", color: "bg-emerald-500" };
  return { level: 4, label: "Strong", color: "bg-emerald-600" };
}
