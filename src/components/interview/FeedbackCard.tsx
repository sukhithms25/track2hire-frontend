"use client";

import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { FeedbackResponse } from "@/types/interview";
import { CheckCircle2, Lightbulb, AlertCircle } from "lucide-react";

export function FeedbackCard({ feedback }: { feedback: FeedbackResponse }) {
  const { content_score: content, delivery_score: delivery } = feedback;

  const metricBars = [
    { label: "Content Overall", value: content.overall_score },
    { label: "Relevance", value: content.relevance_score },
    { label: "Depth", value: content.depth_score },
    { label: "Structure (STAR)", value: content.star_score },
    { label: "Clarity", value: content.clarity_score },
    { label: "Delivery", value: delivery.delivery_score },
  ];

  return (
    <div className="glass rounded-3xl p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wider text-purple-400 font-semibold">
            Answer Feedback
          </p>
          <h3 className="text-lg font-bold text-white mt-0.5">
            Question {feedback.question_number}
          </h3>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge className="bg-blue-500/15 text-blue-300 border border-blue-500/20">
            Content {Math.round(content.overall_score)}/100
          </Badge>
          <Badge className="bg-emerald-500/15 text-emerald-300 border border-emerald-500/20">
            Delivery {Math.round(delivery.delivery_score)}/100
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {metricBars.map((bar) => (
          <div key={bar.label} className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-gray-400">{bar.label}</span>
              <span className="text-white font-medium">{Math.round(bar.value)}%</span>
            </div>
            <Progress value={Math.min(100, Math.max(0, bar.value))} className="h-1.5 bg-white/10" />
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 text-xs">
        <Badge variant="outline" className="border-white/10 text-gray-300">
          Words: {delivery.word_count}
        </Badge>
        {delivery.wpm != null && (
          <Badge variant="outline" className="border-white/10 text-gray-300">
            Speech rate: {Math.round(delivery.wpm)} WPM
          </Badge>
        )}
        <Badge variant="outline" className="border-white/10 text-gray-300">
          Filler words: {delivery.filler_count}
        </Badge>
        <Badge variant="outline" className="border-white/10 text-gray-300">
          Structure score: {Math.round(delivery.structure_score)}/100
        </Badge>
      </div>

      {content.feedback && (
        <p className="text-sm text-gray-300 leading-relaxed">{content.feedback}</p>
      )}

      {content.suggestions.length > 0 && (
        <div className="rounded-2xl bg-blue-500/10 border border-blue-500/20 p-4 space-y-2">
          <div className="flex items-center gap-2 text-blue-300 text-sm font-medium">
            <Lightbulb className="h-4 w-4" />
            Actionable Next Steps
          </div>
          <ul className="space-y-1 text-xs text-gray-200 list-disc pl-4">
            {content.suggestions.map((tip, i) => (
              <li key={i}>{tip}</li>
            ))}
          </ul>
        </div>
      )}

      {content.critical_mistakes.length > 0 && (
        <div className="rounded-2xl bg-amber-500/10 border border-amber-500/20 p-4 space-y-2">
          <div className="flex items-center gap-2 text-amber-300 text-sm font-medium">
            <AlertCircle className="h-4 w-4" />
            Areas to Tighten
          </div>
          <ul className="space-y-1 text-xs text-gray-200 list-disc pl-4">
            {content.critical_mistakes.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      {delivery.structure_notes && (
        <div className="flex items-start gap-2 text-xs text-gray-400">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>{delivery.structure_notes}</span>
        </div>
      )}
    </div>
  );
}
