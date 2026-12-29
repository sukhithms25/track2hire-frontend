"use client";

import { Badge } from "@/components/ui/badge";
import type { ReportAnswer } from "@/types/interview";

export function ReportTimeline({ answers }: { answers: ReportAnswer[] }) {
  if (answers.length === 0) {
    return (
      <p className="text-sm text-gray-500 italic">
        No answered questions recorded in this session.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {answers.map((ans, idx) => (
        <div
          key={idx}
          className="relative pl-6 border-l border-white/10 space-y-2 pb-4 last:pb-0"
        >
          <span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-blue-500" />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-semibold text-white">
              Q{idx + 1}: {ans.question || "Interview Question"}
            </h4>
            <div className="flex gap-2">
              {ans.scores?.overall_score != null && (
                <Badge className="bg-blue-500/15 text-blue-300 border-none text-xs">
                  Content {Math.round(ans.scores.overall_score)}
                </Badge>
              )}
              {ans.delivery_metrics?.delivery_score != null && (
                <Badge className="bg-emerald-500/15 text-emerald-300 border-none text-xs">
                  Delivery {Math.round(ans.delivery_metrics.delivery_score)}
                </Badge>
              )}
            </div>
          </div>
          {ans.answer && (
            <p className="text-xs text-gray-300 bg-white/[0.03] border border-white/5 rounded-xl p-3">
              {ans.answer}
            </p>
          )}
          {ans.scores?.feedback && (
            <p className="text-xs text-gray-400">{ans.scores.feedback}</p>
          )}
        </div>
      ))}
    </div>
  );
}
