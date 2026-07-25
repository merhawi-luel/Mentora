"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Search,
  ChevronLeft,
  ChevronRight,
  Loader2,
  FileText,
  Users,
  Download,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { api, ApiError } from "@/lib/api";

type ReviewDocument = {
  id: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  claim: string;
  createdAt: string;
};

type TutorForReview = {
  id: string;
  fullName: string;
  email: string;
  verificationStatus: string;
  rejectionReason: string | null;
  subjects: string | null;
  bio: string | null;
  createdAt: string;
  updatedAt: string;
  _count: {
    documents: number;
  };
  documents: ReviewDocument[];
};

type QueueResponse = {
  tutors: TutorForReview[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

const STATUS_TABS = [
  { value: "pending", label: "Pending Review", icon: Clock, color: "text-amber-500" },
  { value: "verified", label: "Verified", icon: CheckCircle2, color: "text-emerald-500" },
  { value: "rejected", label: "Rejected", icon: XCircle, color: "text-destructive" },
  { value: "unverified", label: "Unverified", icon: AlertCircle, color: "text-muted-foreground" },
] as const;

export default function AdminVerificationQueuePage() {
  const [data, setData] = useState<QueueResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>("pending");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  // Review modal state
  const [selectedTutor, setSelectedTutor] = useState<TutorForReview | null>(null);
  const [reviewAction, setReviewAction] = useState<"verified" | "rejected" | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [reviewing, setReviewing] = useState(false);
  const [downloadingDoc, setDownloadingDoc] = useState<string | null>(null);

  const handleDownloadDocument = async (docId: string, fileName: string) => {
    setDownloadingDoc(docId);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/api/verification/documents/${docId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      setError("Failed to download document");
    } finally {
      setDownloadingDoc(null);
    }
  };

  const fetchQueue = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await api.get<QueueResponse>(
        `/api/verification/admin/status/${activeTab}?page=${page}&limit=20`,
        true
      );
      setData(result);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to load verification queue"
      );
    } finally {
      setIsLoading(false);
    }
  }, [activeTab, page]);

  useEffect(() => {
    setPage(1);
  }, [activeTab]);

  useEffect(() => {
    fetchQueue();
  }, [fetchQueue]);

  const handleReview = async (tutorId: string, action?: "verified" | "rejected") => {
    const status = action || reviewAction;
    if (!status) return;

    if (status === "rejected" && !rejectionReason.trim()) {
      return;
    }

    setReviewing(true);
    try {
      await api.post(
        `/api/verification/admin/review/${tutorId}`,
        {
          status,
          rejectionReason: status === "rejected" ? rejectionReason.trim() : undefined,
        },
        true
      );
      setSelectedTutor(null);
      setReviewAction(null);
      setRejectionReason("");
      fetchQueue();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to review tutor"
      );
    } finally {
      setReviewing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="outline" className="text-amber-600 border-amber-300 bg-amber-50 dark:bg-amber-500/10 dark:border-amber-500/30 gap-1">
            <Clock className="size-3" />
            Pending
          </Badge>
        );
      case "verified":
        return (
          <Badge variant="outline" className="text-emerald-600 border-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 dark:border-emerald-500/30 gap-1">
            <CheckCircle2 className="size-3" />
            Verified
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="outline" className="text-destructive border-destructive/30 bg-destructive/5 gap-1">
            <XCircle className="size-3" />
            Rejected
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="text-muted-foreground gap-1">
            <AlertCircle className="size-3" />
            Unverified
          </Badge>
        );
    }
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.04 },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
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
          <ShieldCheck className="size-6 text-emerald-500" />
          <h1 className="text-2xl font-bold tracking-tight">
            Verification Queue
          </h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Review tutor verification requests and submitted documents
        </p>
      </motion.div>

      {/* Error */}
      {error && (
        <motion.div
          variants={item}
          className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive"
        >
          {error}
        </motion.div>
      )}

      {/* Status Tabs */}
      <motion.div variants={item}>
        <div className="flex gap-1.5 p-1 rounded-xl bg-muted/50 w-fit">
          {STATUS_TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab.value
                    ? "bg-card shadow-sm text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className={`size-3.5 ${activeTab === tab.value ? tab.color : ""}`} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Results Count + Pagination */}
      <motion.div variants={item} className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {data ? (
            <>
              <span className="font-medium text-foreground">{data.pagination.total}</span>{" "}
              tutor{data.pagination.total !== 1 ? "s" : ""}
            </>
          ) : (
            "Loading..."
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

      {/* Loading */}
      {isLoading && (
        <motion.div variants={item} className="py-12">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="size-6 text-emerald-500 animate-spin" />
            <p className="text-sm text-muted-foreground">Loading tutors...</p>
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
              <p className="text-sm text-muted-foreground">
                {activeTab === "pending"
                  ? "No pending verification requests. Great, you're all caught up!"
                  : `No tutors with "${activeTab}" status.`}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Tutor List */}
      {!isLoading && data && data.tutors.length > 0 && (
        <motion.div variants={container} className="space-y-3">
          {data.tutors.map((tutor) => (
            <motion.div key={tutor.id} variants={item}>
              <Card className="hover:shadow-sm transition-shadow">
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-sm">{tutor.fullName}</h3>
                        {getStatusBadge(tutor.verificationStatus)}
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">
                        {tutor.email}
                      </p>
                      {tutor.subjects && (
                        <div className="flex flex-wrap gap-1.5 mb-2">
                          {tutor.subjects.split(",").slice(0, 3).map((s) => (
                            <Badge
                              key={s.trim()}
                              variant="secondary"
                              className="text-[10px] px-1.5 py-0 h-4 font-normal"
                            >
                              {s.trim()}
                            </Badge>
                          ))}
                        </div>
                      )}
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <FileText className="size-3" />
                          {tutor._count.documents} document{tutor._count.documents !== 1 ? "s" : ""}
                        </span>
                        <span>
                          Joined {new Date(tutor.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {activeTab === "pending" && (
                      <Button
                        size="sm"
                        className="shrink-0 gap-1.5"
                        onClick={() => setSelectedTutor(tutor)}
                      >
                        <ShieldCheck className="size-3.5" />
                        Review
                      </Button>
                    )}
                  </div>

                  {tutor.verificationStatus === "rejected" && tutor.rejectionReason && (
                    <div className="mt-3 pt-3 border-t">
                      <p className="text-xs text-muted-foreground">
                        <span className="font-medium text-destructive">Rejection reason:</span>{" "}
                        {tutor.rejectionReason}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Review Modal */}
      {selectedTutor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            onClick={() => {
              if (!reviewing) {
                setSelectedTutor(null);
                setReviewAction(null);
                setRejectionReason("");
              }
            }}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative w-full max-w-lg mx-4"
          >
            <Card>
              <CardContent className="pt-6 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-semibold">
                      {selectedTutor.fullName}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {selectedTutor.email}
                    </p>
                  </div>
                  {getStatusBadge(selectedTutor.verificationStatus)}
                </div>

                {selectedTutor.subjects && (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedTutor.subjects.split(",").map((s) => (
                      <Badge key={s.trim()} variant="secondary">
                        {s.trim()}
                      </Badge>
                    ))}
                  </div>
                )}

                <Separator />

                <p className="text-sm text-muted-foreground">
                  This tutor has submitted <strong>{selectedTutor._count.documents}</strong> document{selectedTutor._count.documents !== 1 ? "s" : ""} for verification.
                </p>

                {/* Document List with Download Links */}
                {selectedTutor.documents && selectedTutor.documents.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Submitted Documents
                    </p>
                    <div className="space-y-1.5">
                      {selectedTutor.documents.map((doc) => {
                        const isDownloading = downloadingDoc === doc.id;
                        const fileSize =
                          doc.fileSize > 1024 * 1024
                            ? `${(doc.fileSize / (1024 * 1024)).toFixed(1)} MB`
                            : `${(doc.fileSize / 1024).toFixed(0)} KB`;

                        return (
                          <button
                            key={doc.id}
                            onClick={() =>
                              handleDownloadDocument(doc.id, doc.originalName)
                            }
                            disabled={isDownloading}
                            className="w-full flex items-center gap-3 p-2.5 rounded-lg border border-border/50 bg-muted/30 hover:bg-muted transition-colors group text-left"
                          >
                            <div className="size-8 rounded-md bg-emerald-500/10 flex items-center justify-center shrink-0">
                              {isDownloading ? (
                                <Loader2 className="size-4 text-emerald-600 dark:text-emerald-400 animate-spin" />
                              ) : (
                                <FileText className="size-4 text-emerald-600 dark:text-emerald-400" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">
                                {doc.originalName}
                              </p>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <span>{fileSize}</span>
                                <span>·</span>
                                <span className="capitalize">{doc.claim}</span>
                                <span>·</span>
                                <span>
                                  {new Date(doc.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                            <Download className="size-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                {!reviewAction ? (
                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      className="flex-1 gap-2 border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => setReviewAction("rejected")}
                    >
                      <XCircle className="size-4" />
                      Reject
                    </Button>
                    <Button
                      className="flex-1 gap-2 bg-emerald-600 hover:bg-emerald-700"
                      onClick={() => handleReview(selectedTutor.id, "verified")}
                    >
                      <CheckCircle2 className="size-4" />
                      Approve
                    </Button>
                  </div>
                ) : reviewAction === "rejected" ? (
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">
                        Reason for rejection
                      </label>
                      <textarea
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        placeholder="Explain why the verification was rejected..."
                        className="w-full min-h-[80px] rounded-lg border border-input bg-transparent px-3 py-2 text-sm focus:border-ring focus:ring-3 focus:ring-ring/50 outline-none resize-none"
                        disabled={reviewing}
                      />
                    </div>
                    <div className="flex gap-3">
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => {
                          setReviewAction(null);
                          setRejectionReason("");
                        }}
                        disabled={reviewing}
                      >
                        Cancel
                      </Button>
                      <Button
                        variant="destructive"
                        className="flex-1 gap-2"
                        onClick={() => handleReview(selectedTutor.id, "rejected")}
                        disabled={!rejectionReason.trim() || reviewing}
                      >
                        {reviewing ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <XCircle className="size-4" />
                        )}
                        Confirm Reject
                      </Button>
                    </div>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
