"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, Plus, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScoreChart } from "@/components/interview/ScoreChart";
import { ErrorBanner } from "@/components/interview/ErrorBanner";
import { getInterviewErrorInfo, getSessions } from "@/lib/interview-api";
import { useInterview } from "@/hooks/interview/useInterview";
import type { SessionSummary } from "@/types/interview";

export default function InterviewProgressPage() {
  const router = useRouter();
  const { update } = useInterview();
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSessions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getSessions();
      setSessions(data);
    } catch (err) {
      const info = getInterviewErrorInfo(err);
      if (info.status === 401) {
        router.push("/login");
        return;
      }
      setError(info.message);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const chartData = sessions
    .filter((s) => s.overall_score != null)
    .map((s, idx) => ({
      label: `#${idx + 1}`,
      content: Math.round(s.overall_score ?? 0),
      delivery: Math.round(s.overall_score ?? 0),
    }));

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-blue-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Interview Progress</h1>
          <p className="text-gray-400">Review your past mock interviews and score trajectory.</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-500 text-white" asChild>
          <Link href="/interview/setup">
            <Plus className="h-4 w-4 mr-2" />
            Start New Session
          </Link>
        </Button>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadSessions} />}

      {sessions.length === 0 ? (
        <div className="glass rounded-3xl p-10 text-center space-y-4">
          <div className="mx-auto w-fit p-3 rounded-2xl bg-blue-500/10 text-blue-400">
            <BarChart3 className="h-7 w-7" />
          </div>
          <h2 className="text-xl font-bold text-white">No Sessions Yet</h2>
          <p className="text-sm text-gray-400">
            Complete your first AI mock interview to start tracking progress.
          </p>
          <Button className="bg-blue-600 hover:bg-blue-500 text-white" asChild>
            <Link href="/interview/setup">Start Interview</Link>
          </Button>
        </div>
      ) : (
        <>
          <div className="glass rounded-3xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">Session Score Trend</h2>
            <ScoreChart data={chartData} />
          </div>

          <div className="glass rounded-3xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">History</h2>
            <div className="space-y-3">
              {sessions.map((sess) => (
                <div
                  key={sess.session_id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-white/5 bg-white/[0.03] p-4"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-white">
                      {sess.job_role || "Interview Session"}
                    </p>
                    <div className="flex flex-wrap gap-2 text-xs text-gray-400">
                      <Badge variant="outline" className="border-white/10 text-gray-300 capitalize">
                        {sess.status}
                      </Badge>
                      <span>{sess.total_questions ?? 0} questions</span>
                      {sess.completed_at && (
                        <span>{new Date(sess.completed_at).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {sess.overall_score != null && (
                      <Badge className="bg-blue-500/15 text-blue-300 border-none">
                        {Math.round(sess.overall_score)}/100
                      </Badge>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-white/10 text-gray-200 hover:bg-white/10"
                      onClick={() => {
                        update({
                          sessionId: sess.session_id,
                          jobRole: sess.job_role || "Interview Session",
                        });
                        router.push("/interview/report");
                      }}
                    >
                      View Report
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
