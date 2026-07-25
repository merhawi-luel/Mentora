"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  User,
  Save,
  Loader2,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Send,
  Phone,
  Lock,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { api, ApiError } from "@/lib/api";
import { useAuthStore } from "@/store/auth.store";

type Profile = {
  id: string;
  fullName: string;
  email: string;
  role: string;
  avatarUrl: string | null;
  bio: string | null;
  telegramUsername: string | null;
  whatsappNumber: string | null;
  createdAt: string;
};

export default function SettingsPage() {
  const { user, setUser } = useAuthStore();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form fields
  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");
  const [telegramUsername, setTelegramUsername] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");

  // Password fields
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Status
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await api.get<{ user: Profile }>("/api/auth/profile", true);
      setProfile(result.user);
      setFullName(result.user.fullName);
      setBio(result.user.bio || "");
      setTelegramUsername(result.user.telegramUsername || "");
      setWhatsappNumber(result.user.whatsappNumber || "");
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError ? err.message : "Failed to load profile"
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleSaveProfile = async () => {
    setSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const body: Record<string, unknown> = {
        fullName,
        bio: bio || null,
        telegramUsername: telegramUsername || null,
        whatsappNumber: whatsappNumber || null,
      };

      if (newPassword) {
        if (newPassword !== confirmPassword) {
          setErrorMsg("Passwords do not match");
          setSaving(false);
          return;
        }
        if (newPassword.length < 8) {
          setErrorMsg("New password must be at least 8 characters");
          setSaving(false);
          return;
        }
        body.currentPassword = currentPassword;
        body.newPassword = newPassword;
      }

      const result = await api.put<{ user: Profile }>(
        "/api/auth/profile",
        body,
        true
      );

      setProfile(result.user);
      // Reset password fields
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      // Update the auth store user
      if (user) {
        setUser({ ...user, fullName: result.user.fullName, bio: result.user.bio });
      }

      setSuccessMsg("Profile updated successfully!");
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError ? err.message : "Failed to update profile"
      );
    } finally {
      setSaving(false);
    }
  };

  const initials = profile
    ? profile.fullName
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="size-6 text-emerald-500 animate-spin" />
          <p className="text-sm text-muted-foreground">Loading settings...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-sm text-destructive">{errorMsg || "Unable to load settings"}</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-3xl mx-auto space-y-6"
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-1">
        <User className="size-6 text-emerald-500" />
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
      </div>
      <p className="text-sm text-muted-foreground -mt-3 mb-6">
        Manage your profile, contact info, and account security
      </p>

      {/* Success / Error Messages */}
      {successMsg && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-sm text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="size-4 shrink-0" />
          {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive">
          <AlertCircle className="size-4 shrink-0" />
          {errorMsg}
        </div>
      )}

      {/* Profile Information */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <Card>
          <CardContent className="pt-6 space-y-5">
            <div className="flex items-center gap-3">
              <User className="size-5 text-emerald-500" />
              <div>
                <CardTitle>Profile Information</CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Update your personal details
                </p>
              </div>
            </div>
            <Separator />

            <div className="flex items-center gap-4">
              <Avatar size="lg" className="size-16 ring-2 ring-emerald-500/20">
                <AvatarFallback className="text-base font-bold bg-gradient-to-br from-emerald-500 to-indigo-600 text-white">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium">{profile.fullName}</p>
                <p className="text-xs text-muted-foreground">{profile.email}</p>
                <Badge variant="secondary" className="mt-1 text-[10px] px-1.5 capitalize">
                  {profile.role}
                </Badge>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">
                  Full Name
                </label>
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">
                  Bio
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell us a bit about yourself..."
                  rows={3}
                  className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm focus:border-ring focus:ring-3 focus:ring-ring/50 outline-none resize-none"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Contact Information */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.1 }}
      >
        <Card>
          <CardContent className="pt-6 space-y-5">
            <div className="flex items-center gap-3">
              <Send className="size-5 text-emerald-500" />
              <div>
                <CardTitle>Contact Information</CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">
                  How students can reach you directly
                </p>
              </div>
            </div>
            <Separator />

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block flex items-center gap-2">
                  <Send className="size-3.5 text-sky-500" />
                  Telegram Username
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                    @
                  </span>
                  <Input
                    value={telegramUsername}
                    onChange={(e) =>
                      setTelegramUsername(e.target.value.replace("@", ""))
                    }
                    placeholder="username"
                    className="pl-7"
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Students will contact you at{" "}
                  <span className="font-mono text-sky-600 dark:text-sky-400">
                    t.me/{telegramUsername || "username"}
                  </span>
                </p>
              </div>

              <div>
                <label className="text-sm font-medium mb-1.5 block flex items-center gap-2">
                  <Phone className="size-3.5 text-emerald-500" />
                  WhatsApp Number
                </label>
                <Input
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="+1234567890"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Include country code (e.g., +1 for US)
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Password */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.2 }}
      >
        <Card>
          <CardContent className="pt-6 space-y-5">
            <div className="flex items-center gap-3">
              <Lock className="size-5 text-emerald-500" />
              <div>
                <CardTitle>Change Password</CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Leave blank to keep your current password
                </p>
              </div>
            </div>
            <Separator />

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">
                  Current Password
                </label>
                <Input
                  type={showPassword ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  disabled={!newPassword && !confirmPassword}
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">
                    New Password
                  </label>
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min. 8 characters"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">
                    Confirm New Password
                  </label>
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? (
                  <EyeOff className="size-3.5" />
                ) : (
                  <Eye className="size-3.5" />
                )}
                {showPassword ? "Hide" : "Show"} passwords
              </button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Save Button */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.3 }}
        className="flex justify-end"
      >
        <Button
          onClick={handleSaveProfile}
          disabled={saving}
          className="gap-2 min-w-[140px]"
        >
          {saving ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </motion.div>
    </motion.div>
  );
}
