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
  ShieldCheck,
  DollarSign,
  BookOpen,
  AlertCircle,
  CheckCircle2,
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

export default function TutorDashboard() {
  const { user } = useAuthStore();
  if (!user) return null;

  const initials = user.fullName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const isVerified = user.verificationStatus === "verified";

  const stats = [
    {
      label: "Total Sessions",
      value: "156",
      icon: Calendar,
      trend: "+18%",
      color: "text-emerald-500",
      bg: "bg-emerald-50 dark:bg-emerald-500/10",
    },
    {
      label: "Students Taught",
      value: "42",
      icon: Users,
      trend: "+6",
      color: "text-indigo-500",
      bg: "bg-indigo-50 dark:bg-indigo-500/10",
    },
    {
      label: "Rating",
      value: "4.8",
      icon: Star,
      trend: "Top 10%",
      color: "text-amber-500",
      bg: "bg-amber-50 dark:bg-amber-500/10",
    },
    {
      label: "Earnings",
      value: "$3,240",
      icon: DollarSign,
      trend: "+$420",
      color: "text-emerald-500",
      bg: "bg-emerald-50 dark:bg-emerald-500/10",
    },
  ];

  const quickActions = [
    {
      title: "Verification",
      description: isVerified ? "Your identity is verified" : "Complete your verification",
      icon: isVerified ? CheckCircle2 : ShieldCheck,
      color: isVerified ? "text-emerald-500" : "text-amber-500",
      href: "/dashboard/verification",
    },
    {
      title: "Upcoming Sessions",
      description: "You have 3 sessions this week",
      icon: Calendar,
      color: "text-indigo-500",
      href: "/dashboard/sessions",
    },
    {
      title: "Messages",
      description: "5 unread messages from students",
      icon: Star,
      color: "text-amber-500",
      href: "/dashboard/messages",
    },
    {
      title: "Manage Courses",
      description: "Update your teaching subjects",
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
                Here&apos;s your teaching overview for today
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isVerified ? (
              <Badge className="bg-emerald-500 text-white gap-1">
                <ShieldCheck className="size-3.5" />
                Verified Tutor
              </Badge>
            ) : (
              <Badge variant="outline" className="text-amber-600 border-amber-300 gap-1">
                <AlertCircle className="size-3.5" />
                Not Verified
              </Badge>
            )}
          </div>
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

      {/* Verification Status Banner */}
      {!isVerified && (
        <motion.div variants={item}>
          <Link href="/dashboard/verification" className="block group">
            <Card className="border-amber-500/20 bg-gradient-to-r from-amber-50/50 to-transparent dark:from-amber-500/5 hover:shadow-md transition-all duration-300">
              <CardContent className="py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-xl bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center">
                    <ShieldCheck className="size-5 text-amber-500" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Get Verified to Start Teaching</p>
                    <p className="text-xs text-muted-foreground">Submit your documents to become searchable by students</p>
                  </div>
                </div>
                <Badge variant="outline" className="text-amber-600 border-amber-300 shrink-0 group-hover:bg-amber-50 transition-colors">
                  Start Verification →
                </Badge>
              </CardContent>
            </Card>
          </Link>
        </motion.div>
      )}

      {/* Quick Actions */}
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

      {/* Profile + Recent Sessions */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Profile Details */}
        <motion.div variants={item} className="lg:col-span-2">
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
                  <p className="text-sm font-medium mt-1 capitalize">Tutor</p>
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

        {/* Recent Activity */}
        <motion.div variants={item}>
          <CardTitle className="flex items-center gap-2 mb-3 px-0.5">
            <Clock className="size-4 text-emerald-500" />
            Recent Sessions
          </CardTitle>
          <div className="space-y-2">
            {[
              { name: "Alex Johnson", subject: "React", date: "Today, 2:00 PM", status: "upcoming" },
              { name: "Maria Garcia", subject: "Python", date: "Today, 4:30 PM", status: "upcoming" },
              { name: "James Wilson", subject: "Data Structures", date: "Yesterday", status: "completed" },
            ].map((session) => (
              <Card key={session.name} size="sm" className="hover:shadow-sm transition-shadow">
                <CardContent className="py-3">
                  <div className="flex items-center justify-between">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{session.name}</p>
                      <p className="text-xs text-muted-foreground">{session.subject}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-medium">{session.date}</p>
                      <Badge
                        variant={session.status === "upcoming" ? "outline" : "secondary"}
                        className={`text-[10px] px-1.5 py-0 h-4 ${
                          session.status === "upcoming"
                            ? "text-emerald-600 border-emerald-300"
                            : "text-muted-foreground"
                        }`}
                      >
                        {session.status === "upcoming" ? "Upcoming" : "Completed"}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
