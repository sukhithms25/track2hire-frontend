"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { jsPDF } from "jspdf";
import { Download, Loader2, ArrowLeft, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScoreChart } from "@/components/interview/ScoreChart";
import { ReportTimeline } from "@/components/interview/ReportTimeline";
import { ErrorBanner } from "@/components/interview/ErrorBanner";
import { useInterview } from "@/hooks/interview/useInterview";
import { getInterviewErrorInfo, getReport } from "@/lib/interview-api";
import type { ReportResponse } from "@/types/interview";

export default function InterviewReportPage() {
  const router = useRouter();
  const interview = useInterview();
  const [report, setReport] = useState<ReportResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReport = useCallback(async () => {
    if (!interview.sessionId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await getReport(interview.sessionId);
      setReport(data);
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
  }, [interview.sessionId, router]);

  useEffect(() => {
    if (interview.hydrated) {
      loadReport();
    }
  }, [interview.hydrated, loadReport]);

  const handleDownloadPdf = () => {
    if (!report) return;
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Track2Hire Interview Report", 14, 20);
    doc.setFontSize(11);
    doc.text(`Role: ${report.job_role}`, 14, 30);
    doc.text(`Overall Score: ${Math.round(report.overall_score)}/100`, 14, 38);
    doc.text(`Content Average: ${Math.round(report.average_content_score)}/100`, 14, 46);
    doc.text(`Delivery Average: ${Math.round(report.average_delivery_score)}/100`, 14, 54);
    doc.text(`Questions Answered: ${report.total_questions}`, 14, 62);

    const summary = report.ai_summary?.executive_summary || "";
    if (summary) {
      doc.setFontSize(12);
      doc.text("Summary:", 14, 76);
      doc.setFontSize(10);
      const lines = doc.splitTextToSize(summary, 180);
      doc.text(lines, 14, 84);
    }

    doc.save(`track2hire-report-${report.session_id.slice(0, 8)}.pdf`);
  };

  if (!interview.hydrated || loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-blue-400 animate-spin" />
      </div>
    );
  }

  if (!interview.sessionId) {
    return (
      <div className="glass rounded-3xl p-10 text-center space-y-4">
        <h2 className="text-2xl font-bold text-white">No Session Selected</h2>
        <p className="text-gray-400">
          Complete an interview session or view your past sessions in Progress.
        </p>
        <div className="flex justify-center gap-3">
          <Button className="bg-blue-600 hover:bg-blue-500 text-white" asChild>
            <Link href="/interview/setup">Start New Interview</Link>
          </Button>
          <Button variant="outline" className="border-white/10 text-gray-200" asChild>
            <Link href="/interview/progress">View Progress</Link>
          </Button>
        </div>
      </div>
    );
  }

  const chartData = (report?.answers || []).map((a, idx) => ({
    label: `Q${idx + 1}`,
    content: Math.round(a.scores?.overall_score ?? 0),
    delivery: Math.round(a.delivery_metrics?.delivery_score ?? 0),
  }));

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <Link
            href="/interview/progress"
            className="text-xs text-blue-400 hover:text-blue-300 inline-flex items-center gap-1 mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Sessions
          </Link>
          <h1 className="text-3xl font-bold text-white">Interview Report</h1>
          {report && <p className="text-gray-400">{report.job_role}</p>}
        </div>

        <div className="flex gap-3">
          {report && (
            <Button
              variant="outline"
              className="border-white/15 text-white hover:bg-white/10"
              onClick={handleDownloadPdf}
            >
              <Download className="h-4 w-4 mr-2" />
              Export PDF
            </Button>
          )}
          <Button className="bg-blue-600 hover:bg-blue-500 text-white" asChild>
            <Link href="/interview/setup">New Interview</Link>
          </Button>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadReport} />}

      {report && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="glass rounded-3xl p-6">
              <p className="text-xs text-gray-400">Overall Score</p>
              <p className="text-4xl font-bold text-white mt-2">
                {Math.round(report.overall_score)}
                <span className="text-lg text-gray-500">/100</span>
              </p>
            </div>
            <div className="glass rounded-3xl p-6">
              <p className="text-xs text-gray-400">Content Average</p>
              <p className="text-4xl font-bold text-blue-400 mt-2">
                {Math.round(report.average_content_score)}
                <span className="text-lg text-gray-500">/100</span>
              </p>
            </div>
            <div className="glass rounded-3xl p-6">
              <p className="text-xs text-gray-400">Delivery Average</p>
              <p className="text-4xl font-bold text-emerald-400 mt-2">
                {Math.round(report.average_delivery_score)}
                <span className="text-lg text-gray-500">/100</span>
              </p>
            </div>
          </div>

          <div className="glass rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Executive Summary</h2>
              {report.ai_summary?.readiness_verdict && (
                <Badge className="bg-indigo-500/15 text-indigo-300 border border-indigo-500/20">
                  {String(report.ai_summary.readiness_verdict)}
                </Badge>
              )}
            </div>
            <p className="text-sm text-gray-300 leading-relaxed">
              {report.ai_summary?.executive_summary ||
                "Complete more questions to receive detailed feedback trends."}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="rounded-2xl bg-white/[0.03] border border-white/5 p-4 space-y-2">
                <div className="flex items-center gap-2 text-emerald-400 text-sm font-medium">
                  <CheckCircle2 className="h-4 w-4" />
                  Key Strengths
                </div>
                <ul className="space-y-1 text-xs text-gray-300 list-disc pl-4">
                  {(report.ai_summary?.key_strengths || []).map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl bg-white/[0.03] border border-white/5 p-4 space-y-2">
                <div className="flex items-center gap-2 text-amber-400 text-sm font-medium">
                  <AlertCircle className="h-4 w-4" />
                  Growth Areas
                </div>
                <ul className="space-y-1 text-xs text-gray-300 list-disc pl-4">
                  {(report.ai_summary?.primary_growth_areas || []).map((g, i) => (
                    <li key={i}>{g}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="glass rounded-3xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">Score Progression</h2>
            <ScoreChart data={chartData} />
          </div>

          <div className="glass rounded-3xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">Question Breakdown</h2>
            <ReportTimeline answers={report.answers} />
          </div>
        </>
      )}
    </div>
  );
}
