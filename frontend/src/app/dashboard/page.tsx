"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth.store";

export default function DashboardPage() {
  const router = useRouter();
  const { user, token, isLoading, fetchProfile } = useAuthStore();

  useEffect(() => {
    if (!token) {
      router.replace("/auth/login");
      return;
    }
    if (!user && !isLoading) {
      fetchProfile();
    }
  }, [token, user, isLoading, fetchProfile, router]);

  useEffect(() => {
    if (user) {
      switch (user.role) {
        case "student":
          router.replace("/dashboard/student");
          break;
        case "tutor":
          router.replace("/dashboard/tutor");
          break;
        case "admin":
          router.replace("/dashboard/admin");
          break;
        default:
          router.replace("/dashboard/student");
      }
    }
  }, [user, router]);

  return (
    <div className="flex items-center justify-center py-20">
      <div className="flex flex-col items-center gap-3">
        <div className="size-6 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
        <p className="text-sm text-muted-foreground">Loading your dashboard...</p>
      </div>
    </div>
  );
}
