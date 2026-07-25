"use client";

import { useAuthStore } from "@/store/auth.store";
import Link from "next/link";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Users,
  ShieldCheck,
  Clock,
  TrendingUp,
  Target,
  Sparkles,
  ClipboardCheck,
  AlertTriangle,
  CheckCircle2,
  Ban,
  BarChart3,
} from "lucide-react";
import { motion } from "framer-motion";

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function AdminDashboard() {
  const { user } = useAuthStore();
  if (!user) return null;

  const initials = user.fullName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const stats = [
    {
      label: "Total Tutors",
      value: "8",
      icon: Users,
      trend: "+2 this month",
      color: "text-emerald-500",
      bg: "bg-emerald-50 dark:bg-emerald-500/10",
    },
    {
      label: "Pending Verifications",
      value: "0",
      icon: Clock,
      trend: "Awaiting review",
      color: "text-amber-500",
      bg: "bg-amber-50 dark:bg-amber-500/10",
    },
    {
      label: "Verified Tutors",
      value: "7",
      icon: CheckCircle2,
      trend: "87.5% verified",
      color: "text-emerald-500",
      bg: "bg-emerald-50 dark:bg-emerald-500/10",
    },
    {
      label: "Total Students",
      value: "1",
      icon: Users,
      trend: "+0 this month",
      color: "text-indigo-500",
      bg: "bg-indigo-50 dark:bg-indigo-500/10",
    },
  ];

  const quickActions = [
    {
      title: "Verification Queue",
      description: "Review pending tutor verification requests",
      icon: ClipboardCheck,
      color: "text-emerald-500",
      href: "/dashboard/admin/verification-queue",
    },
    {
      title: "All Tutors",
      description: "View and manage all registered tutors",
      icon: Users,
      color: "text-indigo-500",
      href: "/dashboard/admin/verification-queue",
    },
    {
      title: "Platform Analytics",
      description: "View platform growth and engagement",
      icon: BarChart3,
      color: "text-amber-500",
      href: "/dashboard",
    },
    {
      title: "Reports",
      description: "Review flags and platform issues",
      icon: AlertTriangle,
      color: "text-rose-500",
      href: "/dashboard/settings",
    },
  ];

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      {/* Welcome Header */}
      <motion.div variants={item}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar size="lg" className="ring-2 ring-emerald-500/20">
              <AvatarFallback className="text-base font-semibold bg-gradient-to-br from-emerald-500 to-indigo-600 text-white">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
                Welcome back, {user.fullName.split(" ")[0]}
                <Sparkles className="size-5 text-emerald-500" />
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                Here&apos;s your platform overview for today
              </p>
            </div>
          </div>
          <Badge variant="secondary" className="w-fit text-sm px-3 py-1 capitalize gap-1.5">
            <ShieldCheck className="size-3.5" />
            Admin Account
          </Badge>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} size="sm" className="group">
              <CardContent className="py-4">
                <div className="flex items-start justify-between mb-3">
                  <div className={`size-10 rounded-xl ${stat.bg} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className={`size-5 ${stat.color}`} />
                  </div>
                  <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                    {stat.trend}
                  </span>
                </div>
                <div className="text-2xl font-bold tracking-tight">{stat.value}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{stat.label}</div>
              </CardContent>
            </Card>
          );
        })}
      </motion.div>

      {/* Quick Actions */}
      <motion.div variants={item}>
        <CardTitle className="flex items-center gap-2 mb-4 px-0.5">
          <TrendingUp className="size-4 text-emerald-500" />
          Admin Actions
        </CardTitle>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link key={action.title} href={action.href} className="block group">
                <Card className="hover:shadow-md hover:border-emerald-500/20 transition-all duration-300 cursor-pointer h-full">
                  <CardContent className="py-4 flex items-center gap-3">
                    <div className="size-10 rounded-lg bg-muted flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300">
                      <Icon className={`size-5 ${action.color}`} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{action.title}</p>
                      <p className="text-xs text-muted-foreground truncate">{action.description}</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </motion.div>

      {/* Platform Summary */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Profile */}
        <motion.div variants={item} className="lg:col-span-2">
          <Card>
            <CardContent className="pt-4 space-y-4">
              <CardTitle className="flex items-center gap-2">
                <Target className="size-4 text-emerald-500" />
                Admin Profile
              </CardTitle>
              <Separator />
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Full name</p>
                  <p className="text-sm font-medium mt-1">{user.fullName}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Email</p>
                  <p className="text-sm font-medium mt-1">{user.email}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Role</p>
                  <p className="text-sm font-medium mt-1 capitalize">Administrator</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Member since</p>
                  <p className="text-sm font-medium mt-1">
                    {user.createdAt
                      ? new Date(user.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })
                      : "N/A"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Verification Summary */}
        <motion.div variants={item}>
          <CardTitle className="flex items-center gap-2 mb-3 px-0.5">
            <ShieldCheck className="size-4 text-emerald-500" />
            Verification Overview
          </CardTitle>
          <div className="space-y-2">
            {[
              { label: "Verified", count: "7", icon: CheckCircle2, color: "text-emerald-500" },
              { label: "Pending Review", count: "0", icon: Clock, color: "text-amber-500" },
              { label: "Not Started", count: "1", icon: AlertTriangle, color: "text-muted-foreground" },
              { label: "Rejected", count: "0", icon: Ban, color: "text-destructive" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.label} size="sm">
                  <CardContent className="py-3 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Icon className={`size-4 ${item.color}`} />
                      <span className="text-sm">{item.label}</span>
                    </div>
                    <span className="text-sm font-bold">{item.count}</span>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          <Link href="/dashboard/admin/verification-queue">
            <p className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline mt-3 text-center">
              View full verification queue →
            </p>
          </Link>
        </motion.div>
      </div>
    </motion.div>
  );
}
