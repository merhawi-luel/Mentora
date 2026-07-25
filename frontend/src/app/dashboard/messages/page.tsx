"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  MessageCircle,
  Send,
  Phone,
  Loader2,
  Search,
  Users,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
  ExternalLink,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { api, ApiError } from "@/lib/api";

type Tutor = {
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
};

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function ContactsPage() {
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const fetchTutors = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await api.get<{ tutors: Tutor[] }>("/api/tutors");
      // Only show verified tutors who have contact info
      setTutors(
        (result.tutors || []).filter(
          (t) =>
            t.verificationStatus === "verified" &&
            (t.telegramUsername || t.whatsappNumber)
        )
      );
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : "Failed to load contacts";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTutors();
  }, [fetchTutors]);

  const filteredTutors = tutors.filter((tutor) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      tutor.fullName.toLowerCase().includes(q) ||
      (tutor.subjects || "").toLowerCase().includes(q) ||
      (tutor.telegramUsername || "").toLowerCase().includes(q) ||
      (tutor.whatsappNumber || "").includes(q)
    );
  });

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0, transition: { duration: 0.35 } },
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-5"
    >
      {/* Header */}
      <motion.div variants={item}>
        <div className="flex items-center gap-3 mb-1">
          <Users className="size-6 text-emerald-500" />
          <h1 className="text-2xl font-bold tracking-tight">Contacts</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Reach out to verified tutors directly via Telegram or WhatsApp
        </p>
      </motion.div>

      {/* Search */}
      <motion.div variants={item}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search tutors by name, subject, or username..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-10"
          />
        </div>
      </motion.div>

      {/* Error State */}
      {error && (
        <motion.div variants={item}>
          <Card className="border-destructive/20 bg-destructive/5">
            <CardContent className="py-6 text-center">
              <p className="text-sm text-destructive mb-3">{error}</p>
              <Button variant="outline" size="sm" onClick={fetchTutors}>
                <RefreshCw className="size-3 mr-1" />
                Try again
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Loading State */}
      {isLoading && (
        <motion.div variants={item} className="py-16">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="size-6 text-emerald-500 animate-spin" />
            <p className="text-sm text-muted-foreground">Loading contacts...</p>
          </div>
        </motion.div>
      )}

      {/* Empty State */}
      {!isLoading && !error && filteredTutors.length === 0 && (
        <motion.div variants={item}>
          <Card>
            <CardContent className="py-12 text-center">
              <MessageCircle className="size-10 text-muted-foreground/40 mb-3 mx-auto" />
              <h3 className="text-base font-semibold mb-1">
                {tutors.length === 0
                  ? "No contacts available"
                  : "No tutors match your search"}
              </h3>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                {tutors.length === 0
                  ? "Verified tutors with contact info will appear here."
                  : "Try a different search term."}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Tutor Contact Grid */}
      {!isLoading && filteredTutors.length > 0 && (
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4"
        >
          {filteredTutors.map((tutor) => {
            const telegramLink = tutor.telegramUsername
              ? `https://t.me/${tutor.telegramUsername.replace("@", "")}`
              : null;
            const whatsappLink = tutor.whatsappNumber
              ? `https://wa.me/${tutor.whatsappNumber.replace(/[^0-9]/g, "")}`
              : null;

            return (
              <motion.div key={tutor.id} variants={item}>
                <Card className="group h-full hover:shadow-md hover:border-emerald-500/20 transition-all duration-300">
                  <CardContent className="pt-5 flex flex-col h-full">
                    {/* Header */}
                    <div className="flex items-start gap-3 mb-3">
                      <Avatar className="ring-2 ring-emerald-500/10 shrink-0">
                        <AvatarFallback className="text-sm font-semibold bg-gradient-to-br from-emerald-500 to-indigo-600 text-white">
                          {getInitials(tutor.fullName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-sm truncate">
                            {tutor.fullName}
                          </h3>
                          {tutor.verificationStatus === "verified" && (
                            <Badge className="text-[10px] px-1.5 py-0 h-4 shrink-0 bg-emerald-500 text-white gap-0.5">
                              <ShieldCheck className="size-2.5" />
                              Verified
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                          {tutor.subjects || "Tutor"}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                          ${tutor.hourlyRate}
                        </div>
                        <div className="text-[10px] text-muted-foreground">
                          / hour
                        </div>
                      </div>
                    </div>

                    {/* Contact Buttons */}
                    <div className="space-y-2 flex-1">
                      {telegramLink && (
                        <a
                          href={telegramLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2.5 p-2.5 rounded-lg bg-sky-50 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/20 hover:bg-sky-100 dark:hover:bg-sky-500/20 transition-colors group/btn"
                        >
                          <div className="size-8 rounded-md bg-sky-500 flex items-center justify-center shrink-0">
                            <Send className="size-4 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-sky-700 dark:text-sky-300">
                              Telegram
                            </p>
                            <p className="text-[10px] text-sky-600/70 dark:text-sky-400/70 truncate">
                              @{tutor.telegramUsername!.replace("@", "")}
                            </p>
                          </div>
                          <ExternalLink className="size-3.5 text-sky-400 opacity-0 group-hover/btn:opacity-100 transition-opacity shrink-0" />
                        </a>
                      )}

                      {whatsappLink && (
                        <a
                          href={whatsappLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2.5 p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition-colors group/btn"
                        >
                          <div className="size-8 rounded-md bg-emerald-500 flex items-center justify-center shrink-0">
                            <Phone className="size-4 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                              WhatsApp
                            </p>
                            <p className="text-[10px] text-emerald-600/70 dark:text-emerald-400/70 truncate">
                              {tutor.whatsappNumber}
                            </p>
                          </div>
                          <ExternalLink className="size-3.5 text-emerald-400 opacity-0 group-hover/btn:opacity-100 transition-opacity shrink-0" />
                        </a>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="mt-3 pt-3 border-t flex items-center justify-between">
                      <span className="text-[10px] text-muted-foreground">
                        {tutor.isAvailable ? (
                          <span className="flex items-center gap-1">
                            <span className="size-1.5 rounded-full bg-emerald-500 inline-block" />
                            Available
                          </span>
                        ) : (
                          <span className="flex items-center gap-1">
                            <span className="size-1.5 rounded-full bg-muted-foreground/30 inline-block" />
                            Away
                          </span>
                        )}
                      </span>
                      <Link
                        href={`/dashboard/tutors/${tutor.id}`}
                        className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-medium hover:bg-muted transition-colors shrink-0"
                      >
                        View Profile
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </motion.div>
  );
}
