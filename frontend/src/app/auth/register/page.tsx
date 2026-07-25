"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  ChevronDown,
  Check,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { registerSchema, type RegisterFormData } from "@/lib/auth-schema";
import { useAuthStore } from "@/store/auth.store";

const roles = [
  {
    value: "student" as const,
    label: "I want to learn",
    description: "Find verified tutors and grow your skills",
    icon: "🎓",
  },
  {
    value: "tutor" as const,
    label: "I want to teach",
    description: "Share your expertise and earn income",
    icon: "👨‍🏫",
  },
];

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { register: registerUser, isLoading, error, clearError } = useAuthStore();

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: "student",
      acceptTerms: false,
    },
  });

  const selectedRole = watch("role");
  const password = watch("password");

  const passwordStrength = getPasswordStrength(password || "");

  const onSubmit = async (data: RegisterFormData) => {
    clearError();
    await registerUser({
      fullName: data.fullName,
      email: data.email,
      password: data.password,
      role: data.role,
    });
    if (!useAuthStore.getState().error) {
      router.push("/dashboard");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="bg-card border rounded-2xl p-6 sm:p-8 shadow-xl shadow-emerald-500/5">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold tracking-tight">
            Create your account
          </h1>
          <p className="text-sm text-muted-foreground mt-1.5">
            Join Mentora and start your learning journey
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

        {/* Role Selector */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          {roles.map((role) => (
            <label
              key={role.value}
              className={`
                relative flex flex-col items-center text-center p-4 rounded-xl border-2 cursor-pointer
                transition-all duration-200
                ${
                  selectedRole === role.value
                    ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10"
                    : "border-border hover:border-muted-foreground/30 bg-transparent"
                }
              `}
            >
              <input
                type="radio"
                value={role.value}
                {...register("role")}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <span className="text-2xl mb-1.5">{role.icon}</span>
              <span
                className={`text-sm font-semibold ${
                  selectedRole === role.value
                    ? "text-emerald-700 dark:text-emerald-300"
                    : "text-foreground"
                }`}
              >
                {role.label}
              </span>
              <span className="text-xs text-muted-foreground mt-0.5 leading-tight">
                {role.description}
              </span>
              {selectedRole === role.value && (
                <div className="absolute top-2 right-2 size-5 rounded-full bg-emerald-500 flex items-center justify-center">
                  <Check className="size-3 text-white" />
                </div>
              )}
            </label>
          ))}
        </div>

        {/* Divider */}
        <div className="relative mb-6">
          <Separator />
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-2 text-xs text-muted-foreground">
            or sign up with email
          </span>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Full Name */}
          <div className="space-y-2">
            <Label htmlFor="fullName">Full Name</Label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                id="fullName"
                type="text"
                placeholder="John Doe"
                className="pl-10 h-11"
                {...register("fullName")}
              />
            </div>
            {errors.fullName && (
              <p className="text-xs text-destructive mt-1">
                {errors.fullName.message}
              </p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                className="pl-10 h-11"
                {...register("email")}
              />
            </div>
            {errors.email && (
              <p className="text-xs text-destructive mt-1">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Password */}
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Create a strong password"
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

            {/* Password Strength Indicator */}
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
            <Label htmlFor="confirmPassword">Confirm Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Repeat your password"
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
              {
                label: "At least 8 characters",
                met: (password || "").length >= 8,
              },
              {
                label: "One uppercase letter",
                met: /[A-Z]/.test(password || ""),
              },
              {
                label: "One lowercase letter",
                met: /[a-z]/.test(password || ""),
              },
              {
                label: "One number",
                met: /\d/.test(password || ""),
              },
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

          {/* Accept Terms */}
          <div className="flex items-start gap-2">
            <Controller
              name="acceptTerms"
              control={control}
              render={({ field }) => (
                <Checkbox
                  id="acceptTerms"
                  className="mt-0.5"
                  checked={!!field.value}
                  onCheckedChange={(val) => field.onChange(val === true)}
                />
              )}
            />
            <Label
              htmlFor="acceptTerms"
              className="text-sm font-normal text-muted-foreground leading-relaxed cursor-pointer"
            >
              I agree to the{" "}
              <Link
                href="/terms"
                className="text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                className="text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                Privacy Policy
              </Link>
            </Label>
          </div>
          {errors.acceptTerms && (
            <p className="text-xs text-destructive">
              {errors.acceptTerms.message}
            </p>
          )}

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
                Creating account...
              </div>
            ) : (
              <>
                Create Account
                <ChevronDown className="size-4 -rotate-90" />
              </>
            )}
          </Button>
        </form>

        {/* Login Link */}
        <p className="text-center text-sm text-muted-foreground mt-6">
          Already have an account?{" "}
          <Link
            href="/auth/login"
            className="text-emerald-600 dark:text-emerald-400 font-medium hover:underline"
          >
            Sign in
          </Link>
        </p>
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
