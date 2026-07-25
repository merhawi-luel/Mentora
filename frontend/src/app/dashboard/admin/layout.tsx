"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth.store";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user, token, isLoading, fetchProfile } = useAuthStore();

  useEffect(() => {
    if (!token) {
      router.replace("/auth/login");
      return;
    }
    if (!user) {
      fetchProfile();
    }
  }, [token, user, fetchProfile, router]);

  if (!token) {
    return null;
  }

  if (!user && isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="flex flex-col items-center gap-3">
          <div className="size-6 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (user && user.role !== "admin") {
    router.replace("/dashboard");
    return null;
  }

  if (!user) {
    return null;
  }

  return <>{children}</>;
}
