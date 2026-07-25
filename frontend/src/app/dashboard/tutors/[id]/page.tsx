"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowLeft,
  Star,
  ShieldCheck,
  Clock,
  Calendar,
  DollarSign,
  GraduationCap,
  Loader2,
  Users,
  Award,
  Send,
  MessageCircle,
  Phone,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { api, ApiError } from "@/lib/api";

type TutorProfile = {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  bio: string | null;
  subjects: string | null;
  hourlyRate: number | null;
  rating: number;
  totalSessions: number;
  isAvailable: boolean;
  verificationStatus: string;
  telegramUsername: string | null;
  whatsappNumber: string | null;
  createdAt: string;
};

export default function TutorProfilePage() {
  const params = useParams();
  const [tutor, setTutor] = useState<TutorProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const tutorId = params.id as string;

  const fetchTutor = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await api.get<{ tutor: TutorProfile }>(
        `/api/tutors/${tutorId}`
      );
      setTutor(result.tutor);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load tutor profile"
      );
    } finally {
      setIsLoading(false);
    }
  }, [tutorId]);

  useEffect(() => {
    fetchTutor();
  }, [fetchTutor]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="size-6 text-emerald-500 animate-spin" />
          <p className="text-sm text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error || !tutor) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <p className="text-sm text-destructive">{error || "Tutor not found"}</p>
        <Link href="/dashboard/tutors">
          <Button variant="outline" size="sm">
            <ArrowLeft className="size-4 mr-1" />
            Back to tutors
          </Button>
        </Link>
      </div>
    );
  }

  const initials = tutor.fullName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const subjectList = tutor.subjects
    ? tutor.subjects.split(",").map((s) => s.trim())
    : [];

  const telegramLink = tutor.telegramUsername
    ? `https://t.me/${tutor.telegramUsername.replace("@", "")}`
    : null;

  const whatsappLink = tutor.whatsappNumber
    ? `https://wa.me/${tutor.whatsappNumber.replace(/[^0-9]/g, "")}`
    : null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      {/* Back Button */}
      <Link
        href="/dashboard/tutors"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="size-4" />
        Back to tutors
      </Link>

      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Card className="overflow-hidden">
          <div className="h-32 bg-gradient-to-r from-emerald-500/10 via-indigo-500/10 to-emerald-500/5" />
          <CardContent className="relative pt-0 -mt-12">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <Avatar size="lg" className="ring-4 ring-card size-20 sm:size-24">
                <AvatarFallback className="text-lg font-bold bg-gradient-to-br from-emerald-500 to-indigo-600 text-white">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0 pt-2 sm:pt-0 sm:pb-1">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <h1 className="text-2xl font-bold tracking-tight">
                    {tutor.fullName}
                  </h1>
                  {tutor.verificationStatus === "verified" && (
                    <Badge className="w-fit bg-emerald-500 text-white gap-1">
                      <ShieldCheck className="size-3.5" />
                      Verified
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                  <div className="flex items-center gap-1">
                    <Star className="size-4 fill-amber-400 text-amber-400" />
                    <span className="text-sm font-medium">
                      {tutor.rating.toFixed(1)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      ({tutor.totalSessions} sessions)
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground">|</span>
                  <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    ${tutor.hourlyRate}/hr
                  </span>
                  <span className="text-xs text-muted-foreground">|</span>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <span
                      className={`size-2 rounded-full ${
                        tutor.isAvailable
                          ? "bg-emerald-500"
                          : "bg-muted-foreground/30"
                      }`}
                    />
                    {tutor.isAvailable ? "Available now" : "Currently away"}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Main Content */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column - Details */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="lg:col-span-2 space-y-6"
        >
          {/* Bio */}
          <Card>
            <CardContent className="pt-5 space-y-3">
              <CardTitle className="flex items-center gap-2">
                <Award className="size-4 text-emerald-500" />
                About
              </CardTitle>
              <Separator />
              <p className="text-sm leading-relaxed text-muted-foreground">
                {tutor.bio || "No bio provided."}
              </p>
            </CardContent>
          </Card>

          {/* Subjects */}
          {subjectList.length > 0 && (
            <Card>
              <CardContent className="pt-5 space-y-3">
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="size-4 text-emerald-500" />
                  Subjects & Expertise
                </CardTitle>
                <Separator />
                <div className="flex flex-wrap gap-2">
                  {subjectList.map((subject) => (
                    <Badge
                      key={subject}
                      variant="secondary"
                      className="px-3 py-1 text-sm"
                    >
                      {subject}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Stats */}
          <Card>
            <CardContent className="pt-5 space-y-3">
              <CardTitle className="flex items-center gap-2">
                <Users className="size-4 text-emerald-500" />
                Teaching Stats
              </CardTitle>
              <Separator />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: "Total Sessions", value: tutor.totalSessions, icon: Calendar },
                  { label: "Rating", value: tutor.rating.toFixed(1), icon: Star },
                  { label: "Hourly Rate", value: `$${tutor.hourlyRate}`, icon: DollarSign },
                  { label: "Member Since", value: new Date(tutor.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" }), icon: Clock },
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div key={stat.label} className="text-center p-3 rounded-lg bg-muted/50">
                      <Icon className="size-4 mx-auto mb-1.5 text-emerald-500" />
                      <p className="text-sm font-bold">{stat.value}</p>
                      <p className="text-[10px] text-muted-foreground">{stat.label}</p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Right Column - Contact Info */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="space-y-4"
        >
          {/* Contact Card */}
          <Card className="sticky top-20">
            <CardContent className="pt-5 space-y-4">
              <CardTitle className="flex items-center gap-2">
                <Send className="size-4 text-emerald-500" />
                Contact {tutor.fullName.split(" ")[0]}
              </CardTitle>
              <Separator />
              <p className="text-sm text-muted-foreground">
                Reach out directly via your preferred messaging app:
              </p>

              {/* Telegram */}
              {telegramLink ? (
                <a
                  href={telegramLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 rounded-xl bg-sky-50 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/20 hover:bg-sky-100 dark:hover:bg-sky-500/20 transition-colors group"
                >
                  <div className="size-10 rounded-lg bg-sky-500 flex items-center justify-center shrink-0">
                    <Send className="size-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-sky-700 dark:text-sky-300">
                      Telegram
                    </p>
                    <p className="text-xs text-sky-600/70 dark:text-sky-400/70 truncate">
                      @{tutor.telegramUsername!.replace("@", "")}
                    </p>
                  </div>
                  <MessageCircle className="size-4 text-sky-500 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                </a>
              ) : (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 border border-dashed border-muted-foreground/20 opacity-50">
                  <div className="size-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                    <Send className="size-5 text-muted-foreground" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-muted-foreground">
                      Telegram
                    </p>
                    <p className="text-xs text-muted-foreground/60">
                      Not available
                    </p>
                  </div>
                </div>
              )}

              {/* WhatsApp */}
              {whatsappLink ? (
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition-colors group"
                >
                  <div className="size-10 rounded-lg bg-emerald-500 flex items-center justify-center shrink-0">
                    <Phone className="size-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
                      WhatsApp
                    </p>
                    <p className="text-xs text-emerald-600/70 dark:text-emerald-400/70 truncate">
                      {tutor.whatsappNumber}
                    </p>
                  </div>
                  <MessageCircle className="size-4 text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                </a>
              ) : (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 border border-dashed border-muted-foreground/20 opacity-50">
                  <div className="size-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                    <Phone className="size-5 text-muted-foreground" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-muted-foreground">
                      WhatsApp
                    </p>
                    <p className="text-xs text-muted-foreground/60">
                      Not available
                    </p>
                  </div>
                </div>
              )}

              <Separator />

              {/* Quick Info */}
              <div className="space-y-2">
                {[
                  { label: "Availability", value: tutor.isAvailable ? "Available" : "Away", color: tutor.isAvailable ? "text-emerald-500" : "text-muted-foreground" },
                  { label: "Sessions Completed", value: `${tutor.totalSessions}+`, color: "" },
                ].map((info) => (
                  <div key={info.label} className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{info.label}</span>
                    <span className={`text-xs font-medium ${info.color}`}>{info.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
