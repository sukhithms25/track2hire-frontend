"use client";

import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { ResumeAnalysis } from "@/types/interview";
import { CheckCircle2, AlertCircle, Sparkles } from "lucide-react";

export function AnalysisCard({ analysis }: { analysis: ResumeAnalysis }) {
  return (
    <div className="glass rounded-3xl p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wider text-blue-400 font-semibold">
            Resume Analysis
          </p>
          <h3 className="text-xl font-bold text-white mt-1">{analysis.job_role}</h3>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-xs text-gray-400">Role Fit Score</p>
          <p className="text-3xl font-bold text-white">
            {Math.round(analysis.overall_fit_score)}%
          </p>
        </div>
      </div>

      <Progress value={Math.min(100, Math.max(0, analysis.overall_fit_score))} className="h-2 bg-white/10" />

      {analysis.experience_summary && (
        <p className="text-sm text-gray-300 leading-relaxed">
          {analysis.experience_summary}
        </p>
      )}

      {analysis.skills_found.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            Skills Detected
          </h4>
          <div className="flex flex-wrap gap-2">
            {analysis.skills_found.map((skill) => (
              <Badge
                key={skill}
                className="bg-blue-500/10 text-blue-300 border border-blue-500/20"
              >
                {skill}
              </Badge>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white/[0.03] border border-white/5 p-4 space-y-2">
          <div className="flex items-center gap-2 text-emerald-400 text-sm font-medium">
            <CheckCircle2 className="h-4 w-4" />
            Strengths
          </div>
          {analysis.strengths.length === 0 ? (
            <p className="text-xs text-gray-500">No strengths listed yet.</p>
          ) : (
            <ul className="space-y-1 text-xs text-gray-300 list-disc pl-4">
              {analysis.strengths.map((s, idx) => (
                <li key={idx}>{s}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl bg-white/[0.03] border border-white/5 p-4 space-y-2">
          <div className="flex items-center gap-2 text-amber-400 text-sm font-medium">
            <AlertCircle className="h-4 w-4" />
            Focus Gaps
          </div>
          {analysis.gaps.length === 0 ? (
            <p className="text-xs text-gray-500">No major gaps detected.</p>
          ) : (
            <ul className="space-y-1 text-xs text-gray-300 list-disc pl-4">
              {analysis.gaps.map((g, idx) => (
                <li key={idx}>{g}</li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {analysis.evidence_used && analysis.evidence_highlights && analysis.evidence_highlights.length > 0 && (
        <div className="rounded-2xl bg-indigo-500/10 border border-indigo-500/20 p-4 space-y-2">
          <div className="flex items-center gap-2 text-indigo-300 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="h-3.5 w-3.5" />
            Verified Profile Context Used
          </div>
          <div className="flex flex-wrap gap-2">
            {analysis.evidence_highlights.map((chip, idx) => (
              <Badge
                key={idx}
                className="bg-indigo-500/20 text-indigo-200 border border-indigo-400/20 text-xs"
              >
                {chip}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
