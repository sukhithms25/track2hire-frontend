"use client";

import { Badge } from "@/components/ui/badge";
import { calcWPM, detectFillers, rateWPM } from "@/lib/interview/delivery";

export function TranscriptPane({
  value,
  interimText = "",
  durationSeconds = 0,
  onChange,
  disabled = false,
}: {
  value: string;
  interimText?: string;
  durationSeconds?: number;
  onChange: (next: string) => void;
  disabled?: boolean;
}) {
  const combined = value + (interimText ? ` ${interimText}` : "");
  const wordCount = combined.trim() ? combined.trim().split(/\s+/).filter(Boolean).length : 0;
  const wpm = calcWPM(combined, durationSeconds);
  const pace = durationSeconds > 0 && wordCount > 0 ? rateWPM(wpm) : null;
  const fillers = detectFillers(combined);
  const fillerTotal = fillers.reduce((sum, f) => sum + f.count, 0);

  return (
    <div className="space-y-3">
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        rows={6}
        placeholder="Speak using the microphone button or type your answer here..."
        className="w-full rounded-2xl border border-white/10 bg-black/40 p-4 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-y"
      />
      {interimText && (
        <p className="text-xs italic text-blue-300">Listening: {interimText}</p>
      )}
      <div className="flex flex-wrap items-center gap-2 text-xs text-gray-400">
        <Badge variant="outline" className="border-white/10 text-gray-300">
          {wordCount} words
        </Badge>
        {pace && (
          <Badge
            variant="outline"
            className={
              pace.status === "good"
                ? "border-emerald-500/30 text-emerald-300"
                : "border-amber-500/30 text-amber-300"
            }
          >
            {wpm} WPM · {pace.label}
          </Badge>
        )}
        <Badge variant="outline" className="border-white/10 text-gray-300">
          {fillerTotal} filler {fillerTotal === 1 ? "word" : "words"}
        </Badge>
      </div>
    </div>
  );
}
