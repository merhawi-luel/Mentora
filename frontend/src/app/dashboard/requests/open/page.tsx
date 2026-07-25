"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import {
  Search,
  BookOpen,
  DollarSign,
  Users,
  Loader2,
  Send,
  Clock,
  CheckCircle2,
  ShieldCheck,
  Star,
  AlertCircle,
  Upload,
  FileText,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { api, ApiError } from "@/lib/api";

type Requirements = {
  minExperience?: number;
  requiredSubjects?: string[];
  verificationRequired?: boolean;
  minRating?: number;
  customRequirements?: string;
};

type Eligibility = {
  eligible: boolean;
  reasons: string[];
};

type RequestItem = {
  id: string;
  title: string;
  description: string;
  subject: string;
  budget: number | null;
  status: string;
  createdAt: string;
  requirements: Requirements;
  eligibility: Eligibility;
  student: { id: string; fullName: string };
  _count: { applications: number };
};

export default function OpenRequestsPage() {
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [applying, setApplying] = useState<string | null>(null);
  const [applyMsg, setApplyMsg] = useState("");
  const [showApply, setShowApply] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Document upload state
  const [uploadFiles, setUploadFiles] = useState<{ file: File; claim: string }[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchRequests = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await api.get<{ requests: RequestItem[]; pagination: unknown }>(
        "/api/requests/open",
        true
      );
      setRequests(result.requests);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load requests");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchRequests(); }, [fetchRequests]);

  const handleApply = async (requestId: string) => {
    setApplying(requestId);
    try {
      // First submit the application
      const result = await api.post<{ id: string }>(
        `/api/requests/${requestId}/apply`,
        { message: applyMsg || undefined },
        true
      );

      // Then upload documents if any
      if (uploadFiles.length > 0) {
        for (const item of uploadFiles) {
          const formData = new FormData();
          formData.append("document", item.file);
          formData.append("claim", item.claim);
          await fetch(
            `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/api/requests/applications/${result.id}/documents`,
            {
              method: "POST",
              headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
              body: formData,
            }
          );
        }
      }

      setSuccess("Application submitted successfully!");
      setShowApply(null);
      setApplyMsg("");
      setUploadFiles([]);
      fetchRequests();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to apply");
    } finally {
      setApplying(null);
    }
  };

  const handleFileAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    for (let i = 0; i < files.length; i++) {
      setUploadFiles((prev) => [...prev, { file: files[i], claim: "" }]);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleRemoveFile = (index: number) => {
    setUploadFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleClaimChange = (index: number, claim: string) => {
    setUploadFiles((prev) => prev.map((item, i) => (i === index ? { ...item, claim } : item)));
  };

  const filtered = requests.filter((r) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      r.title.toLowerCase().includes(q) ||
      r.subject.toLowerCase().includes(q) ||
      r.description.toLowerCase().includes(q)
    );
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="size-6 text-emerald-500 animate-spin" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-3">
          <BookOpen className="size-6 text-emerald-500" />
          Open Requests
        </h1>
        <p className="text-sm text-muted-foreground">Students looking for tutors — browse and apply</p>
      </div>

      {success && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 text-sm text-emerald-700">
          <CheckCircle2 className="size-4 shrink-0" />
          {success}
        </div>
      )}

      {error && (
        <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive">{error}</div>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input
          placeholder="Search by title, subject, or keywords..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {filtered.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <BookOpen className="size-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-sm font-medium">No open requests right now</p>
            <p className="text-xs text-muted-foreground">Check back later for new opportunities</p>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {filtered.map((req) => (
          <motion.div key={req.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="hover:shadow-sm transition-shadow">
              <CardContent className="pt-5 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold mb-1">{req.title}</h3>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mb-2">
                      <span className="flex items-center gap-1"><BookOpen className="size-3" /> {req.subject}</span>
                      {req.budget && <span className="flex items-center gap-1"><DollarSign className="size-3" /> ${req.budget}/hr</span>}
                      <span className="flex items-center gap-1"><Users className="size-3" /> {req._count.applications} applicant{req._count.applications !== 1 ? "s" : ""}</span>
                      <span className="flex items-center gap-1"><Clock className="size-3" /> {new Date(req.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">{req.description}</p>

                    {/* Requirements Tags */}
                    {req.requirements && Object.keys(req.requirements).length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {req.requirements.minExperience && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-200/50">
                            <Clock className="size-2.5" /> {req.requirements.minExperience}+ yrs exp
                          </span>
                        )}
                        {req.requirements.verificationRequired && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-200/50">
                            <ShieldCheck className="size-2.5" /> Verified only
                          </span>
                        )}
                        {req.requirements.minRating && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-200/50">
                            <Star className="size-2.5" /> Min {req.requirements.minRating}★
                          </span>
                        )}
                        {req.requirements.requiredSubjects?.map((s) => (
                          <span key={s} className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-200/50">
                            {s}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Eligibility Indicator */}
                    {req.eligibility && !req.eligibility.eligible && (
                      <div className="flex items-start gap-1.5 mt-2 p-2 rounded bg-destructive/5 border border-destructive/20">
                        <AlertCircle className="size-3 text-destructive shrink-0 mt-0.5" />
                        <div>
                          <p className="text-[11px] font-medium text-destructive">You don't meet the requirements</p>
                          <ul className="text-[10px] text-destructive/70 mt-0.5 space-y-0.5">
                            {req.eligibility.reasons.map((r, i) => (
                              <li key={i} className="list-disc list-inside">{r}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                  <Button
                    size="sm"
                    className="shrink-0 gap-1.5"
                    disabled={req.eligibility && !req.eligibility.eligible}
                    title={req.eligibility && !req.eligibility.eligible ? "You don't meet the requirements" : "Apply"}
                    onClick={() => setShowApply(showApply === req.id ? null : req.id)}
                  >
                    <Send className="size-3.5" />
                    Apply
                  </Button>
                </div>

                {showApply === req.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    className="space-y-3 pt-2"
                  >
                    <Separator />

                    {/* Requirements Summary */}
                    {req.requirements?.customRequirements && (
                      <div className="p-2.5 rounded-lg bg-amber-50/50 dark:bg-amber-500/5 border border-amber-200/30">
                        <p className="text-xs font-medium text-amber-700 dark:text-amber-400 mb-0.5">Additional requirements from the student:</p>
                        <p className="text-xs text-amber-600/80 dark:text-amber-300/80">{req.requirements.customRequirements}</p>
                      </div>
                    )}

                    {/* Message */}
                    <div>
                      <label className="text-xs font-medium mb-1.5 block">
                        Message to the student <span className="text-muted-foreground font-normal">(optional)</span>
                      </label>
                      <textarea
                        value={applyMsg}
                        onChange={(e) => setApplyMsg(e.target.value)}
                        placeholder="Introduce yourself and explain why you're a good fit..."
                        rows={2}
                        className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm focus:border-ring focus:ring-3 focus:ring-ring/50 outline-none resize-none"
                      />
                    </div>

                    {/* Document Upload */}
                    <div>
                      <label className="text-xs font-medium mb-1.5 flex items-center gap-1.5">
                        <Upload className="size-3.5" />
                        Attach supporting documents <span className="text-muted-foreground font-normal">(optional)</span>
                      </label>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
                        multiple
                        onChange={handleFileAdd}
                        className="hidden"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5 text-xs"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <Upload className="size-3.5" />
                        {uploadFiles.length > 0 ? `Add more (${uploadFiles.length} selected)` : "Select files"}
                      </Button>

                      {uploadFiles.length > 0 && (
                        <div className="mt-2 space-y-2">
                          {uploadFiles.map((item, index) => (
                            <div key={index} className="flex items-start gap-2 p-2 rounded bg-muted/30 border">
                              <FileText className="size-4 text-muted-foreground shrink-0 mt-1" />
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium truncate">{item.file.name}</p>
                                <p className="text-[10px] text-muted-foreground">{(item.file.size / 1024).toFixed(1)} KB</p>
                                <Input
                                  placeholder="What is this document? (e.g., Certificate, Portfolio)"
                                  value={item.claim}
                                  onChange={(e) => handleClaimChange(index, e.target.value)}
                                  className="mt-1 h-7 text-xs"
                                />
                              </div>
                              <button
                                onClick={() => handleRemoveFile(index)}
                                className="p-0.5 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                              >
                                <X className="size-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2 justify-end">
                      <Button variant="outline" size="sm" onClick={() => { setShowApply(null); setApplyMsg(""); setUploadFiles([]); }}>
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        className="gap-1.5"
                        onClick={() => handleApply(req.id)}
                        disabled={applying === req.id}
                      >
                        {applying === req.id ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
                        Submit Application
                      </Button>
                    </div>
                  </motion.div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
