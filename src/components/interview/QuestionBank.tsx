"use client";

import { Badge } from "@/components/ui/badge";
import type { InterviewQuestionItem } from "@/types/interview";
import { CheckCircle2, Circle } from "lucide-react";

export function QuestionBank({
  questions,
  currentIndex,
  answeredIds,
  onSelect,
}: {
  questions: InterviewQuestionItem[];
  currentIndex: number;
  answeredIds: Set<string>;
  onSelect: (index: number) => void;
}) {
  return (
    <div className="glass rounded-3xl p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">Question Bank</h3>
        <span className="text-xs text-gray-400">
          {answeredIds.size}/{questions.length} answered
        </span>
      </div>

      {questions.length === 0 ? (
        <p className="text-xs text-gray-500 italic py-4">
          No questions loaded yet.
        </p>
      ) : (
        <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
          {questions.map((q, idx) => {
            const isActive = idx === currentIndex;
            const isAnswered = answeredIds.has(q.id);
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => onSelect(idx)}
                className={`w-full text-left rounded-2xl p-3 border transition-colors ${
                  isActive
                    ? "border-blue-500/50 bg-blue-500/10"
                    : "border-white/5 bg-white/[0.03] hover:bg-white/[0.07]"
                }`}
              >
                <div className="flex items-start gap-2">
                  {isAnswered ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="h-4 w-4 text-gray-500 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-gray-300">
                        Q{idx + 1}
                      </span>
                      {q.question_type && (
                        <Badge
                          variant="outline"
                          className="border-white/10 text-[10px] text-gray-400 capitalize"
                        >
                          {q.question_type}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-gray-300 line-clamp-2">{q.question}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
