"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Send,
  BookOpen,
  DollarSign,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  Users,
  Download,
  FileText,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { api, ApiError } from "@/lib/api";

type AppDocument = {
  id: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  claim: string;
  createdAt: string;
};

type ApplicationItem = {
  id: string;
  status: "pending" | "accepted" | "rejected";
  message: string | null;
  createdAt: string;
  request: {
    id: string;
    title: string;
    subject: string;
    budget: number | null;
    description: string;
    status: string;
    student: { id: string; fullName: string };
  };
  documents: AppDocument[];
};

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchApplications = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await api.get<{ applications: ApplicationItem[] }>(
        "/api/requests/applications/my",
        true
      );
      setApplications(result.applications);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load applications");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchApplications(); }, [fetchApplications]);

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
          <Send className="size-6 text-emerald-500" />
          My Applications
        </h1>
        <p className="text-sm text-muted-foreground">Requests you've applied to</p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive">{error}</div>
      )}

      {applications.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <Send className="size-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-sm font-medium mb-1">No applications yet</p>
            <p className="text-xs text-muted-foreground">Browse open requests and apply to ones that match your expertise</p>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {applications.map((app) => (
          <motion.div key={app.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <Card>
              <CardContent className="pt-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-sm">{app.request.title}</h3>
                      <Badge
                        variant={app.status === "accepted" ? "default" : app.status === "rejected" ? "destructive" : "outline"}
                        className="text-[10px] px-1.5 py-0 h-4 gap-0.5"
                      >
                        {app.status === "accepted" && <CheckCircle2 className="size-2.5" />}
                        {app.status === "rejected" && <XCircle className="size-2.5" />}
                        {app.status === "pending" && <Clock className="size-2.5" />}
                        {app.status}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mb-1">
                      <span className="flex items-center gap-1"><BookOpen className="size-3" /> {app.request.subject}</span>
                      {app.request.budget && <span className="flex items-center gap-1"><DollarSign className="size-3" /> ${app.request.budget}/hr</span>}
                      <span className="flex items-center gap-1"><Users className="size-3" /> {app.request.student.fullName}</span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-1">{app.request.description}</p>
                    {app.message && (
                      <p className="text-xs text-muted-foreground mt-2 italic border-l-2 pl-2 border-muted">
                        Your message: "{app.message}"
                      </p>
                    )}

                    {/* Submitted Documents */}
                    {app.documents && app.documents.length > 0 && (
                      <div className="mt-3">
                        <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-1.5">
                          Attached Documents
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {app.documents.map((doc) => (
                            <button
                              key={doc.id}
                              onClick={() => {
                                fetch(
                                  `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/api/requests/applications/documents/${doc.id}`,
                                  { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
                                )
                                  .then((res) => res.blob())
                                  .then((blob) => {
                                    const url = URL.createObjectURL(blob);
                                    const a = document.createElement("a");
                                    a.href = url;
                                    a.download = doc.originalName;
                                    document.body.appendChild(a);
                                    a.click();
                                    document.body.removeChild(a);
                                    URL.revokeObjectURL(url);
                                  })
                                  .catch(() => {});
                              }}
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-200/50 hover:bg-blue-100 dark:hover:bg-blue-500/20 transition-colors"
                            >
                              <Download className="size-2.5" />
                              {doc.claim || doc.originalName}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
