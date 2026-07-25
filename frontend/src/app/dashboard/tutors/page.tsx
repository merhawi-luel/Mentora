"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Search,
  SlidersHorizontal,
  X,
  Star,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ChevronRight as ChevronRightIcon,
  Loader2,
  Users,
  ShieldCheck,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { api, ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";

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
  verificationStatus?: string;
};

type TutorsResponse = {
  tutors: Tutor[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  filters: {
    subjects: string[];
  };
};

const SORT_OPTIONS = [
  { value: "rating", label: "Highest Rated" },
  { value: "price", label: "Lowest Price" },
  { value: "sessions", label: "Most Sessions" },
  { value: "name", label: "Name A-Z" },
] as const;

export default function TutorsPage() {
  const [data, setData] = useState<TutorsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedSubject, setSelectedSubject] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("rating");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, selectedSubject, sortBy, availableOnly]);

  const fetchTutors = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (selectedSubject) params.set("subject", selectedSubject);
      if (sortBy) params.set("sortBy", sortBy);
      if (availableOnly) params.set("availableOnly", "true");
      params.set("page", String(page));

      const result = await api.get<TutorsResponse>(
        `/api/tutors?${params.toString()}`
      );
      setData(result);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Failed to load tutors. Please try again.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, selectedSubject, sortBy, availableOnly, page]);

  useEffect(() => {
    fetchTutors();
  }, [fetchTutors]);

  const initials = (name: string) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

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
          <h1 className="text-2xl font-bold tracking-tight">
            Find a Tutor
          </h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Browse verified experts who match your learning goals
        </p>
      </motion.div>

      {/* Search + Filters Bar */}
      <motion.div variants={item}>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, subject, or keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-10 pr-8"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              "h-10 gap-2",
              showFilters && "border-emerald-500 text-emerald-600"
            )}
          >
            <SlidersHorizontal className="size-4" />
            Filters
            {(selectedSubject || sortBy !== "rating" || availableOnly) && (
              <span className="size-1.5 rounded-full bg-emerald-500" />
            )}
          </Button>
        </div>

        {/* Expanded Filters */}
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mt-3 p-4 rounded-xl bg-card border"
          >
            <div className="grid sm:grid-cols-3 gap-4">
              {/* Subject Filter */}
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                  Subject
                </label>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="w-full h-9 rounded-lg border border-input bg-transparent px-3 text-sm focus:border-ring focus:ring-3 focus:ring-ring/50 outline-none"
                >
                  <option value="">All Subjects</option>
                  {data?.filters.subjects.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sort */}
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                  Sort by
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full h-9 rounded-lg border border-input bg-transparent px-3 text-sm focus:border-ring focus:ring-3 focus:ring-ring/50 outline-none"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Available Only */}
              <div className="flex items-end pb-1">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <button
                    role="checkbox"
                    aria-checked={availableOnly}
                    onClick={() => setAvailableOnly(!availableOnly)}
                    className={cn(
                      "size-4 rounded border transition-colors flex items-center justify-center",
                      availableOnly
                        ? "bg-emerald-500 border-emerald-500"
                        : "border-input hover:border-muted-foreground/50"
                    )}
                  >
                    {availableOnly && (
                      <svg className="size-3 text-white" viewBox="0 0 12 12" fill="none">
                        <path d="M2.5 6L5 8.5L9.5 3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </button>
                  <span className="text-sm">Available now only</span>
                </label>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Results Count + Pagination */}
      <motion.div variants={item} className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {data ? (
            <>
              <span className="font-medium text-foreground">
                {data.pagination.total}
              </span>
              {" "}
              tutor{data.pagination.total !== 1 ? "s" : ""} found
            </>
          ) : (
            <>&nbsp;</>
          )}
        </p>
        {data && data.pagination.totalPages > 1 && (
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={data.pagination.page <= 1}
              className="flex items-center justify-center size-7 rounded-md hover:bg-muted transition-colors disabled:opacity-30 disabled:pointer-events-none"
            >
              <ChevronLeft className="size-4" />
            </button>
            <span className="text-xs text-muted-foreground min-w-[48px] text-center">
              {data.pagination.page} / {data.pagination.totalPages}
            </span>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={data.pagination.page >= data.pagination.totalPages}
              className="flex items-center justify-center size-7 rounded-md hover:bg-muted transition-colors disabled:opacity-30 disabled:pointer-events-none"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        )}
      </motion.div>

      {/* Error State */}
      {error && (
        <motion.div variants={item}>
          <Card className="border-destructive/20 bg-destructive/5">
            <CardContent className="py-6 text-center">
              <p className="text-sm text-destructive mb-3">{error}</p>
              <Button variant="outline" size="sm" onClick={fetchTutors}>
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
            <p className="text-sm text-muted-foreground">Finding tutors...</p>
          </div>
        </motion.div>
      )}

      {/* Empty State */}
      {!isLoading && !error && data && data.tutors.length === 0 && (
        <motion.div variants={item}>
          <Card>
            <CardContent className="py-12 text-center">
              <div className="mx-auto size-12 rounded-xl bg-muted flex items-center justify-center mb-4">
                <Users className="size-6 text-muted-foreground" />
              </div>
              <h3 className="text-base font-semibold mb-1">No tutors found</h3>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                Try adjusting your search or filters to find more results.
              </p>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Tutor Grid */}
      {!isLoading && data && data.tutors.length > 0 && (
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4"
        >
          {data.tutors.map((tutor) => (
            <motion.div key={tutor.id} variants={item}>
              <Card className="group h-full hover:shadow-md hover:border-emerald-500/20 transition-all duration-300 cursor-pointer">
                <CardContent className="pt-5 flex flex-col h-full">
                  {/* Header */}
                  <div className="flex items-start gap-3 mb-3">
                    <Avatar className="ring-2 ring-emerald-500/10 shrink-0">
                      <AvatarFallback className="text-sm font-semibold bg-gradient-to-br from-emerald-500 to-indigo-600 text-white">
                        {initials(tutor.fullName)}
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
                        {!tutor.isAvailable && (
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 shrink-0">
                            Away
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <div className="flex items-center gap-0.5">
                          <Star className="size-3.5 fill-amber-400 text-amber-400" />
                          <span className="text-xs font-medium">
                            {tutor.rating.toFixed(1)}
                          </span>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          ({tutor.totalSessions} sessions)
                        </span>
                      </div>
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

                  {/* Subjects */}
                  {tutor.subjects && (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {tutor.subjects.split(",").slice(0, 4).map((subject) => (
                        <Badge
                          key={subject.trim()}
                          variant="secondary"
                          className="text-[10px] px-1.5 py-0 h-4 font-normal"
                        >
                          {subject.trim()}
                        </Badge>
                      ))}
                      {tutor.subjects.split(",").length > 4 && (
                        <Badge
                          variant="ghost"
                          className="text-[10px] px-1.5 py-0 h-4 font-normal text-muted-foreground"
                        >
                          +{tutor.subjects.split(",").length - 4}
                        </Badge>
                      )}
                    </div>
                  )}

                  {/* Bio */}
                  {tutor.bio && (
                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2 flex-1">
                      {tutor.bio}
                    </p>
                  )}

                  {/* Action */}
                  <div className="mt-4 pt-3 border-t flex items-center justify-between">
                    <span className="text-[10px] text-muted-foreground">
                      {tutor.isAvailable ? (
                        <span className="flex items-center gap-1">
                          <span className="size-1.5 rounded-full bg-emerald-500 inline-block" />
                          Available now
                        </span>
                      ) : (
                        <span className="flex items-center gap-1">
                          <span className="size-1.5 rounded-full bg-muted-foreground/30 inline-block" />
                          Currently away
                        </span>
                      )}
                    </span>
                    <Link
                      href={`/dashboard/tutors/${tutor.id}`}
                      className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-medium hover:bg-muted transition-colors shrink-0"
                    >
                      View Profile
                      <ChevronRightIcon className="size-3" />
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}
