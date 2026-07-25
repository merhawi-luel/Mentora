"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Send, Loader2, FileText, Plus, X, Star, ShieldCheck, Clock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { api, ApiError } from "@/lib/api";

type Requirements = {
  minExperience?: number;
  requiredSubjects?: string[];
  verificationRequired?: boolean;
  minRating?: number;
  customRequirements?: string;
};

export default function PostRequestPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [budget, setBudget] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Requirements state
  const [showRequirements, setShowRequirements] = useState(false);
  const [minExperience, setMinExperience] = useState("");
  const [requiredSubjects, setRequiredSubjects] = useState<string[]>([]);
  const [newRequiredSubject, setNewRequiredSubject] = useState("");
  const [verificationRequired, setVerificationRequired] = useState(false);
  const [minRating, setMinRating] = useState("");
  const [customRequirements, setCustomRequirements] = useState("");

  const handleAddSubject = () => {
    const trimmed = newRequiredSubject.trim();
    if (trimmed && !requiredSubjects.includes(trimmed)) {
      setRequiredSubjects([...requiredSubjects, trimmed]);
      setNewRequiredSubject("");
    }
  };

  const handleRemoveSubject = (subject: string) => {
    setRequiredSubjects(requiredSubjects.filter((s) => s !== subject));
  };

  const handleSubmit = async () => {
    if (!title.trim() || !subject.trim() || !description.trim()) return;
    setSubmitting(true);
    setError(null);

    const requirements: Requirements = {};
    if (showRequirements) {
      if (minExperience) requirements.minExperience = Number(minExperience);
      if (requiredSubjects.length > 0) requirements.requiredSubjects = requiredSubjects;
      if (verificationRequired) requirements.verificationRequired = true;
      if (minRating) requirements.minRating = Number(minRating);
      if (customRequirements.trim()) requirements.customRequirements = customRequirements.trim();
    }

    try {
      await api.post(
        "/api/requests",
        {
          title: title.trim(),
          subject: subject.trim(),
          description: description.trim(),
          budget: budget ? Number(budget) : undefined,
          requirements: Object.keys(requirements).length > 0 ? requirements : undefined,
        },
        true
      );
      router.push("/dashboard/requests/mine");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to post request");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-2xl mx-auto space-y-6"
    >
      <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="size-4" />
        Back
      </button>

      <Card>
        <CardContent className="pt-6 space-y-5">
          <div className="flex items-center gap-3">
            <FileText className="size-5 text-emerald-500" />
            <div>
              <CardTitle>Post a Tutor Request</CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                Describe what you need and set requirements for eligible tutors
              </p>
            </div>
          </div>
          <Separator />

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Title</label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Need help with Python for data science"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Subject</label>
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Python, Math, English, Physics"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what you're looking for in a tutor, your goals, schedule preferences..."
                rows={4}
                className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm focus:border-ring focus:ring-3 focus:ring-ring/50 outline-none resize-none"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Budget (per hour) <span className="text-muted-foreground font-normal">— optional</span>
              </label>
              <Input
                type="number"
                min="0"
                step="5"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="$50"
              />
            </div>
          </div>

          {/* Requirements Section */}
          <Separator />
          <div>
            <button
              onClick={() => setShowRequirements(!showRequirements)}
              className="flex items-center gap-2 text-sm font-medium text-emerald-600 hover:text-emerald-700 transition-colors"
            >
              <ShieldCheck className="size-4" />
              {showRequirements ? "Hide tutor requirements" : "Set tutor requirements"} 
              <span className="text-xs text-muted-foreground font-normal">(optional)</span>
            </button>

            {showRequirements && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                className="mt-4 space-y-4 p-4 rounded-lg bg-muted/30 border"
              >
                <p className="text-xs text-muted-foreground">
                  Set minimum qualifications. Only tutors who meet these requirements will be able to apply.
                </p>

                {/* Minimum Experience */}
                <div>
                  <label className="text-xs font-medium mb-1.5 flex items-center gap-1.5">
                    <Clock className="size-3.5 text-muted-foreground" />
                    Minimum experience
                  </label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min="0"
                      value={minExperience}
                      onChange={(e) => setMinExperience(e.target.value)}
                      placeholder="2"
                      className="w-20"
                    />
                    <span className="text-xs text-muted-foreground">years</span>
                  </div>
                </div>

                {/* Required Subjects */}
                <div>
                  <label className="text-xs font-medium mb-1.5 flex items-center gap-1.5">
                    <FileText className="size-3.5 text-muted-foreground" />
                    Required subjects / skills
                  </label>
                  <div className="flex gap-2 mb-2">
                    <Input
                      value={newRequiredSubject}
                      onChange={(e) => setNewRequiredSubject(e.target.value)}
                      placeholder="e.g., Machine Learning"
                      className="flex-1"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddSubject();
                        }
                      }}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleAddSubject}
                      disabled={!newRequiredSubject.trim()}
                    >
                      <Plus className="size-3.5" />
                    </Button>
                  </div>
                  {requiredSubjects.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {requiredSubjects.map((s) => (
                        <span
                          key={s}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs"
                        >
                          {s}
                          <button onClick={() => handleRemoveSubject(s)} className="hover:text-destructive transition-colors">
                            <X className="size-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Verification Required */}
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="verificationRequired"
                    checked={verificationRequired}
                    onCheckedChange={(checked) => setVerificationRequired(checked === true)}
                  />
                  <label htmlFor="verificationRequired" className="text-xs font-medium cursor-pointer flex items-center gap-1.5">
                    <ShieldCheck className="size-3.5" />
                    Only verified tutors can apply
                  </label>
                </div>

                {/* Minimum Rating */}
                <div>
                  <label className="text-xs font-medium mb-1.5 flex items-center gap-1.5">
                    <Star className="size-3.5 text-muted-foreground" />
                    Minimum rating
                  </label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min="0"
                      max="5"
                      step="0.1"
                      value={minRating}
                      onChange={(e) => setMinRating(e.target.value)}
                      placeholder="4.0"
                      className="w-20"
                    />
                    <span className="text-xs text-muted-foreground">/ 5.0</span>
                  </div>
                </div>

                {/* Custom Requirements */}
                <div>
                  <label className="text-xs font-medium mb-1.5">Additional requirements</label>
                  <textarea
                    value={customRequirements}
                    onChange={(e) => setCustomRequirements(e.target.value)}
                    placeholder="e.g., Must have experience teaching beginners, Must be available on weekends..."
                    rows={2}
                    className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm focus:border-ring focus:ring-3 focus:ring-ring/50 outline-none resize-none"
                  />
                </div>
              </motion.div>
            )}
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          <Button
            onClick={handleSubmit}
            disabled={!title.trim() || !subject.trim() || !description.trim() || submitting}
            className="gap-2 w-full"
          >
            {submitting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Send className="size-4" />
            )}
            Post Request
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}
