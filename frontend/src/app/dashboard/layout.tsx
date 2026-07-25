"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  MessageCircle,
  Calendar,
  BookOpen,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  ShieldCheck,
  ClipboardCheck,
  FileText,
  Send,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { useAuthStore } from "@/store/auth.store";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

const sharedNavItems = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Contacts", href: "/dashboard/messages", icon: Users },
  { label: "Sessions", href: "/dashboard/sessions", icon: Calendar },
  { label: "Courses", href: "/dashboard/courses", icon: BookOpen },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

const studentNavItems = [
  { label: "Tutors", href: "/dashboard/tutors", icon: Users },
  { label: "Requests", href: "/dashboard/requests/mine", icon: FileText },
];

const tutorNavItems = [
  { label: "Verification", href: "/dashboard/verification", icon: ShieldCheck },
  { label: "Requests", href: "/dashboard/requests/open", icon: FileText },
  { label: "Applications", href: "/dashboard/applications", icon: Send },
];

const adminNavItems = [
  { label: "Verification Queue", href: "/dashboard/admin/verification-queue", icon: ClipboardCheck },
  { label: "All Tutors", href: "/dashboard/tutors", icon: Users },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, token, isLoading, fetchProfile, logout } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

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
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-indigo-50 dark:from-emerald-950/10 dark:via-background dark:to-indigo-950/10">
        <div className="flex flex-col items-center gap-3">
          <div className="size-8 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const initials = user.fullName
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="min-h-screen flex bg-muted/30">
      {/* Backdrop for mobile sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-card border-r flex flex-col transition-transform duration-300 md:relative md:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Sidebar Header */}
        <div className="flex h-16 items-center justify-between px-4 border-b">
          <Link href="/dashboard" className="flex items-center gap-2 group">
            <div className="size-8 rounded-lg bg-gradient-to-br from-emerald-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm transition-transform group-hover:scale-105">
              M
            </div>
            <span className="font-bold text-lg tracking-tight">Mentora</span>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden p-1.5 rounded-lg hover:bg-muted transition-colors"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {(
            user.role === "admin"
              ? adminNavItems
              : user.role === "tutor"
                ? tutorNavItems
                : studentNavItems
          )
            .concat(sharedNavItems)
            .map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                    isActive
                      ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  <Icon
                    className={cn(
                      "size-4.5 shrink-0",
                      isActive && "text-emerald-500"
                    )}
                  />
                  {item.label}
                </Link>
              );
            })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-3 border-t">
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all duration-200"
          >
            <LogOut className="size-4.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 border-b bg-card flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-1.5 rounded-lg hover:bg-muted transition-colors"
            >
              <Menu className="size-5" />
            </button>
            <div className="hidden sm:flex items-center gap-1.5 text-sm text-muted-foreground">
              <span className="text-foreground font-medium capitalize">
                {user.role === "admin" ? "Admin" : user.role === "tutor" ? "Tutor" : "Student"}
              </span>
              <span>/</span>
              <span>Dashboard</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Notifications */}
            <button className="relative p-2 rounded-lg hover:bg-muted transition-colors">
              <Bell className="size-4.5 text-muted-foreground" />
              <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-emerald-500 ring-2 ring-card" />
            </button>

            {/* User Menu */}
            <div className="flex items-center gap-2.5 pl-3 border-l">
              <Avatar size="sm">
                <AvatarFallback className="text-xs font-medium bg-gradient-to-br from-emerald-500 to-indigo-600 text-white">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="hidden sm:block">
                <p className="text-sm font-medium leading-tight">
                  {user.fullName}
                </p>
                <p className="text-xs text-muted-foreground capitalize">
                  {user.role}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
