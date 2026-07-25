"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  FileText,
  Plus,
  Clock,
  CheckCircle2,
  XCircle,
  Users,
  Loader2,
  DollarSign,
  BookOpen,
  Star,
  Download,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { api, ApiError } from "@/lib/api";

type AppDocument = {
  id: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  claim: string;
  createdAt: string;
};

type Application = {
  id: string;
  status: "pending" | "accepted" | "rejected";
  message: string | null;
  createdAt: string;
  tutor: {
    id: string;
    fullName: string;
    avatarUrl: string | null;
    rating: number;
    subjects: string | null;
    verificationStatus: string | null;
  };
  documents: AppDocument[];
};

type RequestItem = {
  id: string;
  title: string;
  description: string;
  subject: string;
  budget: number | null;
  status: "open" | "in_progress" | "filled" | "closed";
  createdAt: string;
  _count: { applications: number };
  applications: Application[];
};

function getInitials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
}

function statusBadge(status: string) {
  switch (status) {
    case "open":
      return <Badge className="bg-emerald-500 text-white gap-1"><Clock className="size-3" /> Open</Badge>;
    case "filled":
      return <Badge variant="secondary" className="gap-1"><CheckCircle2 className="size-3" /> Filled</Badge>;
    case "closed":
      return <Badge variant="outline" className="gap-1"><XCircle className="size-3" /> Closed</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

export default function MyRequestsPage() {
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRequests = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await api.get<{ requests: RequestItem[] }>("/api/requests/my", true);
      setRequests(result.requests);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load requests");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchRequests(); }, [fetchRequests]);

  const handleStatusUpdate = async (applicationId: string, status: "accepted" | "rejected") => {
    try {
      await api.patch(`/api/requests/applications/${applicationId}`, { status }, true);
      fetchRequests();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to update application");
    }
  };

  const handleCloseRequest = async (requestId: string) => {
    try {
      await api.patch(`/api/requests/${requestId}/close`, {}, true);
      fetchRequests();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to close request");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="size-6 text-emerald-500 animate-spin" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-3">
            <FileText className="size-6 text-emerald-500" />
            My Requests
          </h1>
          <p className="text-sm text-muted-foreground">Tutor requests you've posted</p>
        </div>
        <Link href="/dashboard/requests/post">
          <Button className="gap-2">
            <Plus className="size-4" />
            New Request
          </Button>
        </Link>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive">{error}</div>
      )}

      {requests.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="size-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-sm font-medium mb-1">No requests yet</p>
            <p className="text-xs text-muted-foreground mb-4">Post a request and tutors will apply to help you</p>
            <Link href="/dashboard/requests/post">
              <Button variant="outline" size="sm" className="gap-2"><Plus className="size-3" /> Post a Request</Button>
            </Link>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {requests.map((req) => (
          <motion.div key={req.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <Card>
              <CardContent className="pt-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold">{req.title}</h3>
                      {statusBadge(req.status)}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground mb-2">
                      <span className="flex items-center gap-1"><BookOpen className="size-3" /> {req.subject}</span>
                      {req.budget && <span className="flex items-center gap-1"><DollarSign className="size-3" /> ${req.budget}/hr</span>}
                      <span className="flex items-center gap-1"><Users className="size-3" /> {req._count.applications} applicant{req._count.applications !== 1 ? "s" : ""}</span>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">{req.description}</p>
                  </div>
                  {req.status === "open" && (
                    <Button variant="outline" size="sm" onClick={() => handleCloseRequest(req.id)}>
                      Mark Filled
                    </Button>
                  )}
                </div>

                {req.applications.length > 0 && (
                  <>
                    <Separator />
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Applications</p>
                      <div className="space-y-3">
                        {req.applications.map((app) => (
                          <div key={app.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                            <Avatar className="size-9 shrink-0">
                              <AvatarFallback className="text-xs font-medium bg-gradient-to-br from-emerald-500 to-indigo-600 text-white">
                                {getInitials(app.tutor.fullName)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className="text-sm font-medium">{app.tutor.fullName}</p>
                                <div className="flex items-center gap-0.5">
                                  <Star className="size-3 fill-amber-400 text-amber-400" />
                                  <span className="text-xs">{app.tutor.rating.toFixed(1)}</span>
                                </div>
                                {app.tutor.verificationStatus === "verified" && (
                                  <span title="Verified tutor">
                                    <ShieldCheck className="size-3 text-emerald-500" />
                                  </span>
                                )}
                              </div>
                              {app.tutor.subjects && (
                                <p className="text-xs text-muted-foreground">{app.tutor.subjects.split(",").slice(0, 3).join(", ")}</p>
                              )}
                              {app.message && <p className="text-xs text-muted-foreground mt-1 italic">"{app.message}"</p>}

                              {/* Application Documents */}
                              {app.documents && app.documents.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 mt-2">
                                  {app.documents.map((doc) => (
                                    <a
                                      key={doc.id}
                                      href={`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/api/requests/applications/documents/${doc.id}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={(e) => {
                                        e.preventDefault();
                                        // Download with auth header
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
                                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-200/50 hover:bg-blue-100 dark:hover:bg-blue-500/20 transition-colors cursor-pointer"
                                    >
                                      <Download className="size-2.5" />
                                      {doc.claim || doc.originalName}
                                    </a>
                                  ))}
                                </div>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {app.status === "pending" && req.status === "open" ? (
                                <>
                                  <Button size="sm" variant="outline" className="h-7 text-xs border-destructive/30 text-destructive" onClick={() => handleStatusUpdate(app.id, "rejected")}>
                                    Decline
                                  </Button>
                                  <Button size="sm" className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700" onClick={() => handleStatusUpdate(app.id, "accepted")}>
                                    Accept
                                  </Button>
                                </>
                              ) : (
                                <Badge variant={app.status === "accepted" ? "default" : "secondary"} className="text-[10px]">
                                  {app.status}
                                </Badge>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
