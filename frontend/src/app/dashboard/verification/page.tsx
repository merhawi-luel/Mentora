"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  FileText,
  X,
  CheckCircle2,
  AlertCircle,
  Clock,
  ShieldCheck,
  Loader2,
  Trash2,
  ChevronRight,
  Plus,
} from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, ApiError } from "@/lib/api";
import { useAuthStore } from "@/store/auth.store";

type Document = {
  id: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  claim: string;
  createdAt: string;
};

type VerificationStatus = {
  id: string;
  verificationStatus: "unverified" | "pending" | "verified" | "rejected";
  rejectionReason: string | null;
  documents: Document[];
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getMimeIcon(mimeType: string): string {
  if (mimeType === "application/pdf") return "📄";
  if (mimeType.startsWith("image/")) return "🖼️";
  if (mimeType.includes("word")) return "📝";
  if (mimeType.includes("excel") || mimeType.includes("sheet")) return "📊";
  return "📁";
}

export default function VerificationPage() {
  const router = useRouter();
  const { user, setUser } = useAuthStore();
  const [data, setData] = useState<VerificationStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Upload state
  const [uploading, setUploading] = useState(false);
  const [claim, setClaim] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Submit state
  const [submitting, setSubmitting] = useState(false);

  // Redirect non-tutors
  useEffect(() => {
    if (user && user.role !== "tutor") {
      router.replace("/dashboard");
    }
  }, [user, router]);

  const fetchStatus = useCallback(async () => {
    try {
      const result = await api.get<VerificationStatus>(
        "/api/verification/status",
        true
      );
      setData(result);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to load verification status"
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  // Sync verification status to auth store so tutor dashboard reflects changes
  useEffect(() => {
    if (!data || !user) return;
    if (data.verificationStatus !== user.verificationStatus) {
      setUser({ ...user, verificationStatus: data.verificationStatus });
    }
  }, [data?.verificationStatus, user, setUser]);

  // Auto-refresh when pending so tutor sees approval/rejection in real-time
  useEffect(() => {
    if (!data || data.verificationStatus !== "pending") return;
    const interval = setInterval(() => {
      fetchStatus();
    }, 5000);
    return () => clearInterval(interval);
  }, [data?.verificationStatus, fetchStatus]);

  // Also refresh when coming back to this tab
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        fetchStatus();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [fetchStatus]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ];

    if (!allowedTypes.includes(file.type)) {
      setUploadError(
        "Invalid file type. Allowed: PDF, JPEG, PNG, WebP, DOC, DOCX, XLS, XLSX"
      );
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setUploadError("File is too large. Maximum size is 10MB.");
      return;
    }

    setUploadError(null);
    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile || !claim.trim()) {
      setUploadError("Please provide a file and a description of what it proves.");
      return;
    }

    setUploading(true);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append("document", selectedFile);
      formData.append("claim", claim.trim());

      const token = localStorage.getItem("token");
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/api/verification/documents`,
        {
          method: "POST",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
        }
      );

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Upload failed");
      }

      setSelectedFile(null);
      setClaim("");
      fetchStatus();
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Upload failed. Please try again."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteDocument = async (documentId: string) => {
    try {
      await api.delete(`/api/verification/documents/${documentId}`, true);
      fetchStatus();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to delete document"
      );
    }
  };

  const handleSubmitVerification = async () => {
    setSubmitting(true);
    setError(null);

    try {
      await api.post("/api/verification/submit", {}, true);
      fetchStatus();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to submit verification"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="size-6 text-emerald-500 animate-spin" />
          <p className="text-sm text-muted-foreground">Loading verification status...</p>
        </div>
      </div>
    );
  }

  const status = data?.verificationStatus ?? "unverified";

  const statusConfig = {
    unverified: {
      icon: FileText,
      color: "text-muted-foreground",
      bg: "bg-muted",
      label: "Not Verified",
      description: "You haven't submitted verification documents yet.",
    },
    pending: {
      icon: Clock,
      color: "text-amber-500",
      bg: "bg-amber-50 dark:bg-amber-500/10",
      label: "Pending Review",
      description: "Your documents are being reviewed by our team.",
    },
    verified: {
      icon: ShieldCheck,
      color: "text-emerald-500",
      bg: "bg-emerald-50 dark:bg-emerald-500/10",
      label: "Verified",
      description: "Your identity has been verified. You're searchable by students.",
    },
    rejected: {
      icon: AlertCircle,
      color: "text-destructive",
      bg: "bg-destructive/10",
      label: "Rejected",
      description: data?.rejectionReason || "Your verification was not approved.",
    },
  };

  const config = statusConfig[status];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 max-w-3xl"
    >
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-3">
          <ShieldCheck className="size-6 text-emerald-500" />
          Tutor Verification
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Verify your identity to become searchable and bookable by students
        </p>
      </div>

      {/* Error */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive"
        >
          {error}
        </motion.div>
      )}

      {/* Status Card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div
                className={`size-14 rounded-2xl ${config.bg} flex items-center justify-center shrink-0`}
              >
                <config.icon className={`size-7 ${config.color}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-lg font-semibold">{config.label}</h3>
                  {status === "verified" && (
                    <Badge className="bg-emerald-500 text-white gap-1">
                      <ShieldCheck className="size-3" />
                      Trusted
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  {config.description}
                </p>
                {status === "rejected" && data?.rejectionReason && (
                  <div className="mt-3 p-3 rounded-lg bg-destructive/5 border border-destructive/10">
                    <p className="text-xs font-medium text-destructive mb-1">
                      Reason for rejection:
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {data.rejectionReason}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Upload Section (only when unverified or rejected) */}
      {(status === "unverified" || status === "rejected") && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <Card>
            <CardContent className="pt-5 space-y-5">
              <CardTitle className="flex items-center gap-2">
                <Upload className="size-4 text-emerald-500" />
                Upload Supporting Documents
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Upload documents that prove your qualifications. Accepted formats:
                PDF, JPEG, PNG, WebP, DOC, DOCX, XLS, XLSX (max 10MB each).
              </p>

              <Separator />

              {/* File Upload Area */}
              <div className="space-y-4">
                <div
                  className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors ${
                    selectedFile
                      ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-500/5"
                      : "border-border hover:border-muted-foreground/30"
                  }`}
                >
                  {selectedFile ? (
                    <div className="flex flex-col items-center gap-2">
                      <div className="size-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
                        <FileText className="size-5 text-emerald-500" />
                      </div>
                      <p className="text-sm font-medium">{selectedFile.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatFileSize(selectedFile.size)}
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedFile(null)}
                        className="text-destructive hover:text-destructive gap-1 mt-1"
                      >
                        <X className="size-3" />
                        Remove
                      </Button>
                    </div>
                  ) : (
                    <label className="cursor-pointer block">
                      <div className="mx-auto size-12 rounded-xl bg-muted flex items-center justify-center mb-3">
                        <Upload className="size-6 text-muted-foreground" />
                      </div>
                      <p className="text-sm font-medium mb-1">
                        Click to upload a document
                      </p>
                      <p className="text-xs text-muted-foreground">
                        PDF, JPEG, PNG, WebP, DOC, DOCX, XLS, or XLSX
                      </p>
                      <input
                        type="file"
                        className="hidden"
                        accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx"
                        onChange={handleFileChange}
                      />
                    </label>
                  )}
                </div>

                {/* Claim Description */}
                <div className="space-y-2">
                  <Label htmlFor="claim">
                    What does this document prove?
                  </Label>
                  <Input
                    id="claim"
                    placeholder="e.g., BSc Computer Science degree certificate"
                    value={claim}
                    onChange={(e) => setClaim(e.target.value)}
                    disabled={!selectedFile}
                  />
                  <p className="text-xs text-muted-foreground">
                    Describe what this document shows. Be specific so the reviewer
                    can verify your claims.
                  </p>
                </div>

                {/* Upload Button */}
                <Button
                  onClick={handleUpload}
                  disabled={!selectedFile || !claim.trim() || uploading}
                  className="gap-2"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="size-4" />
                      Upload Document
                    </>
                  )}
                </Button>

                {uploadError && (
                  <p className="text-xs text-destructive">{uploadError}</p>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Uploaded Documents */}
      {data && data.documents.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <Card>
            <CardContent className="pt-5 space-y-3">
              <CardTitle className="flex items-center gap-2">
                <FileText className="size-4 text-emerald-500" />
                Uploaded Documents ({data.documents.length})
              </CardTitle>
              <Separator />
              <div className="space-y-2">
                {data.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-lg shrink-0">
                        {getMimeIcon(doc.mimeType)}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">
                          {doc.originalName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {doc.claim} &middot; {formatFileSize(doc.fileSize)}
                        </p>
                      </div>
                    </div>
                    {(status === "unverified" || status === "rejected") && (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleDeleteDocument(doc.id)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Submit for Review */}
      {(status === "unverified" || status === "rejected") &&
        data &&
        data.documents.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
          >
            <Card className="border-emerald-500/20 bg-gradient-to-r from-emerald-50/50 to-transparent dark:from-emerald-500/5">
              <CardContent className="pt-5 flex items-start justify-between gap-4">
                <div>
                  <CardTitle className="flex items-center gap-2 mb-1">
                    <CheckCircle2 className="size-4 text-emerald-500" />
                    Ready for Review?
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Once submitted, you won&apos;t be able to modify documents until a
                    review is complete.
                  </p>
                </div>
                <Button
                  onClick={handleSubmitVerification}
                  disabled={submitting}
                  className="shrink-0 gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      Submit for Review
                      <ChevronRight className="size-4" />
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

      {/* Already Verified Info */}
      {status === "verified" && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <Card className="border-emerald-500/20">
            <CardContent className="pt-5 space-y-3">
              <CardTitle className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="size-4" />
                You&apos;re Verified
              </CardTitle>
              <Separator />
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
                <span>Students can now find you in tutor search results</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
                <span>Students can book sessions with you</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
                <span>A verified badge is displayed on your profile</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Pending Info */}
      {status === "pending" && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <Card className="border-amber-500/20">
            <CardContent className="pt-5 space-y-3">
              <CardTitle className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                <Clock className="size-4" />
                Under Review
              </CardTitle>
              <Separator />
              <p className="text-sm text-muted-foreground">
                Your documents are being reviewed by our team. This typically
                takes 1-2 business days. You'll be notified once the review is
                complete.
              </p>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}
