"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  Loader2,
  Mic,
  ArrowRight,
  FileText,
  GitBranch,
  UserCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ResumeDropzone } from "@/components/interview/ResumeDropzone";
import { AnalysisCard } from "@/components/interview/AnalysisCard";
import { ErrorBanner } from "@/components/interview/ErrorBanner";
import {
  analyseResume,
  getBatchQuestions,
  getInterviewErrorInfo,
  getNextQuestion,
} from "@/lib/interview-api";
import { studentService } from "@/services/student.service";
import { useInterview } from "@/hooks/interview/useInterview";
import type { ResumeAnalysis, StudentEvidence } from "@/types/interview";

const CATEGORIES = [
  { id: "mixed", label: "Mixed" },
  { id: "technical", label: "Technical" },
  { id: "behavioural", label: "Behavioural" },
  { id: "hr", label: "HR" },
  { id: "situational", label: "Situational" },
  { id: "communication", label: "Communication" },
];

export default function InterviewSetupPage() {
  const router = useRouter();
  const { status: authStatus } = useSession();
  const { initSession } = useInterview();

  const [evidenceLoading, setEvidenceLoading] = useState(true);
  const [evidence, setEvidence] = useState<StudentEvidence | null>(null);
  const [evidenceError, setEvidenceError] = useState<string | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [jobRole, setJobRole] = useState("");
  const [category, setCategory] = useState("mixed");
  const [submitting, setSubmitting] = useState(false);
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadEvidence = useCallback(async () => {
    setEvidenceLoading(true);
    setEvidenceError(null);
    try {
      const res = await studentService.getEvidence();
      const data: StudentEvidence | null = res.data?.data ?? res.data ?? null;
      setEvidence(data);
      if (data?.targetRole) {
        setJobRole((prev) => prev || data.targetRole || "");
      }
    } catch (err) {
      const info = getInterviewErrorInfo(err);
      if (info.status === 401) {
        router.push("/login");
        return;
      }
      setEvidenceError("Could not verify your Phase 1 profile right now.");
      setEvidence(null);
    } finally {
      setEvidenceLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (authStatus === "unauthenticated") {
      router.push("/login");
      return;
    }
    if (authStatus === "authenticated") {
      loadEvidence();
    }
  }, [authStatus, router, loadEvidence]);

  const phase1Complete =
    !evidence ||
    Boolean(
      evidence.resume ||
        evidence.github?.connected ||
        evidence.leetcode?.connected
    );

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError("Please upload a PDF or DOCX resume to begin.");
      return;
    }
    if (!jobRole.trim()) {
      setError("Please enter a target job role.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const analysisRes = await analyseResume(file, jobRole.trim());
      setAnalysis(analysisRes);

      const preferredCategory = category === "mixed" ? null : category;
      const firstQ = await getNextQuestion({
        session_id: analysisRes.session_id,
        question_number: 1,
        preferred_category: preferredCategory,
      });

      const batchRes = await getBatchQuestions({
        session_id: analysisRes.session_id,
        category: preferredCategory,
        count: 5,
      });

      const questions = [
        {
          id: `q-${analysisRes.session_id}-1`,
          question: firstQ.question,
          question_type: firstQ.question_type || category,
          hint: firstQ.hint,
          difficulty: "medium",
        },
        ...batchRes.questions
          .filter((item) => item.question !== firstQ.question)
          .slice(0, 4)
          .map((item, idx) => ({
            id: `q-${analysisRes.session_id}-${idx + 2}`,
            question: item.question,
            question_type: item.question_type,
            hint: item.hint,
            difficulty: item.difficulty,
          })),
      ];

      const mergedHighlights = Array.from(
        new Set([
          ...(analysisRes.evidence_highlights ?? []),
          ...(firstQ.evidence_highlights ?? []),
        ])
      );

      initSession({
        sessionId: analysisRes.session_id,
        jobRole: jobRole.trim(),
        analysis: analysisRes,
        questions,
        preferredCategory,
        evidenceUsed: Boolean(analysisRes.evidence_used || firstQ.evidence_used),
        evidenceHighlights: mergedHighlights,
      });

      router.push("/interview/session");
    } catch (err) {
      const info = getInterviewErrorInfo(err);
      if (info.status === 401) {
        router.push("/login");
        return;
      }
      setError(info.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (authStatus === "loading" || evidenceLoading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-blue-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <Badge className="bg-blue-500/10 text-blue-300 border border-blue-500/20">
            <Mic className="h-3.5 w-3.5 mr-1.5" />
            AI Mock Interview
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Prepare Your Session
          </h1>
          <p className="text-gray-400">
            Upload your resume and choose a target role. Questions adapt to your verified profile when available.
          </p>
        </div>
        <Button variant="outline" className="border-white/10 text-gray-200 hover:bg-white/10" asChild>
          <Link href="/interview/progress">View Past Sessions</Link>
        </Button>
      </div>

      {evidenceError && <ErrorBanner message={evidenceError} onRetry={loadEvidence} />}
      {error && <ErrorBanner message={error} />}

      {!phase1Complete ? (
        <div className="glass rounded-3xl p-8 space-y-6 border border-amber-500/20">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-400">
              <UserCheck className="h-6 w-6" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-white">
                Complete Phase 1 Before Starting Your Interview
              </h2>
              <p className="text-sm text-gray-300 max-w-2xl">
                To tailor interview questions to your real work, upload your resume or connect your GitHub/LeetCode profile in Phase 1 first.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button className="bg-blue-600 hover:bg-blue-500 text-white" asChild>
              <Link href="/student/profile">
                <GitBranch className="h-4 w-4 mr-2" />
                Connect Profile & Integrations
              </Link>
            </Button>
            <Button variant="outline" className="border-white/15 text-white hover:bg-white/10" asChild>
              <Link href="/ai/resume">
                <FileText className="h-4 w-4 mr-2" />
                Upload & Analyze Resume
              </Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleStart} className="glass rounded-3xl p-6 space-y-6 lg:col-span-2">
            <div className="space-y-2">
              <Label htmlFor="jobRole" className="text-gray-200">
                Target Job Role
              </Label>
              <Input
                id="jobRole"
                value={jobRole}
                onChange={(e) => setJobRole(e.target.value)}
                placeholder="e.g., Full Stack Developer, Backend Engineer"
                className="bg-black/40 border-white/10 text-white placeholder:text-gray-500"
                disabled={submitting}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-gray-200">Resume (PDF or DOCX)</Label>
              <ResumeDropzone file={file} onFileChange={setFile} disabled={submitting} />
            </div>

            <div className="space-y-2">
              <Label className="text-gray-200">Question Focus</Label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    disabled={submitting}
                    onClick={() => setCategory(cat.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors ${
                      category === cat.id
                        ? "border-blue-500 bg-blue-500/20 text-blue-200"
                        : "border-white/10 bg-white/[0.03] text-gray-400 hover:text-white hover:bg-white/[0.08]"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <Button
              type="submit"
              disabled={submitting || !file || !jobRole.trim()}
              className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-500 text-white"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Analyzing Resume & Generating Questions...
                </>
              ) : (
                <>
                  Start Interview Session
                  <ArrowRight className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
          </form>

          <div className="space-y-4">
            <div className="glass rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-indigo-300 text-sm font-semibold">
                <Sparkles className="h-4 w-4" />
                Phase 1 Profile Signals
              </div>
              {evidence ? (
                <div className="space-y-3 text-xs text-gray-300">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Resume Analysis</span>
                    <span className={evidence.resume ? "text-emerald-400" : "text-gray-500"}>
                      {evidence.resume ? "Available" : "Missing"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">GitHub</span>
                    <span className={evidence.github?.connected ? "text-emerald-400" : "text-gray-500"}>
                      {evidence.github?.connected
                        ? `${evidence.github.topRepos.length} repos`
                        : "Not connected"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">LeetCode</span>
                    <span className={evidence.leetcode?.connected ? "text-emerald-400" : "text-gray-500"}>
                      {evidence.leetcode?.connected
                        ? `${evidence.leetcode.totalSolved ?? 0} solved`
                        : "Not connected"}
                    </span>
                  </div>
                  {evidence.skills.length > 0 && (
                    <div className="pt-2 border-t border-white/5 flex flex-wrap gap-1.5">
                      {evidence.skills.slice(0, 8).map((skill) => (
                        <Badge
                          key={skill}
                          variant="outline"
                          className="border-white/10 text-[10px] text-gray-300"
                        >
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-gray-400">
                  No Phase 1 evidence loaded yet. You can still start a resume-based session.
                </p>
              )}
            </div>

            {analysis && <AnalysisCard analysis={analysis} />}
          </div>
        </div>
      )}
    </div>
  );
}
