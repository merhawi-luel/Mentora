"use client";

import { useAuthStore } from "@/store/auth.store";
import Link from "next/link";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Calendar,
  Clock,
  Star,
  Users,
  TrendingUp,
  Target,
  Sparkles,
  Search,
  BookOpen,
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

export default function StudentDashboard() {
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
      label: "Sessions Completed",
      value: "24",
      icon: Calendar,
      trend: "+12%",
      color: "text-emerald-500",
      bg: "bg-emerald-50 dark:bg-emerald-500/10",
    },
    {
      label: "Hours Learned",
      value: "48",
      icon: Clock,
      trend: "+8%",
      color: "text-indigo-500",
      bg: "bg-indigo-50 dark:bg-indigo-500/10",
    },
    {
      label: "Tutors Met",
      value: "6",
      icon: Users,
      trend: "+2",
      color: "text-amber-500",
      bg: "bg-amber-50 dark:bg-amber-500/10",
    },
    {
      label: "Average Rating",
      value: "4.9",
      icon: Star,
      trend: "Top 5%",
      color: "text-rose-500",
      bg: "bg-rose-50 dark:bg-rose-500/10",
    },
  ];

  const quickActions = [
    {
      title: "Find a Tutor",
      description: "Browse verified experts in your field",
      icon: Search,
      color: "text-emerald-500",
      href: "/dashboard/tutors",
    },
    {
      title: "Upcoming Session",
      description: "You have a session in 2 hours",
      icon: Calendar,
      color: "text-indigo-500",
      href: "/dashboard/sessions",
    },
    {
      title: "New Messages",
      description: "2 unread messages from tutors",
      icon: Star,
      color: "text-amber-500",
      href: "/dashboard/messages",
    },
    {
      title: "Browse Courses",
      description: "Explore available learning paths",
      icon: BookOpen,
      color: "text-purple-500",
      href: "/dashboard/courses",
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
                Here&apos;s your learning overview for today
              </p>
            </div>
          </div>
          <Badge variant="secondary" className="w-fit text-sm px-3 py-1 capitalize gap-1.5">
            <Users className="size-3.5" />
            Student Account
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
                  <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-full">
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

      {/* Quick Actions Grid */}
      <motion.div variants={item}>
        <CardTitle className="flex items-center gap-2 mb-4 px-0.5">
          <TrendingUp className="size-4 text-emerald-500" />
          Quick Actions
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

      {/* Profile Details */}
      <motion.div variants={item}>
        <Card>
          <CardContent className="pt-4 space-y-4">
            <CardTitle className="flex items-center gap-2">
              <Target className="size-4 text-emerald-500" />
              Profile Details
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
                <p className="text-sm font-medium mt-1 capitalize">Student</p>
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
            {user.bio && (
              <>
                <Separator />
                <div>
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">Bio</p>
                  <p className="text-sm leading-relaxed text-muted-foreground">{user.bio}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
