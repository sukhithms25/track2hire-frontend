"use client";

import { Mic, MicOff } from "lucide-react";
import { Button } from "@/components/ui/button";

export function SpeechButton({
  isListening,
  isSupported,
  onStart,
  onStop,
  disabled = false,
}: {
  isListening: boolean;
  isSupported: boolean;
  onStart: () => void;
  onStop: () => void;
  disabled?: boolean;
}) {
  if (!isSupported) {
    return (
      <Button type="button" variant="outline" disabled className="border-white/10 text-gray-500">
        <MicOff className="h-4 w-4 mr-2" />
        Voice unavailable in this browser
      </Button>
    );
  }

  return (
    <Button
      type="button"
      onClick={isListening ? onStop : onStart}
      disabled={disabled}
      className={
        isListening
          ? "bg-red-600 hover:bg-red-500 text-white"
          : "bg-blue-600 hover:bg-blue-500 text-white"
      }
    >
      {isListening ? (
        <>
          <MicOff className="h-4 w-4 mr-2" />
          Stop Recording
        </>
      ) : (
        <>
          <Mic className="h-4 w-4 mr-2" />
          Start Speaking
        </>
      )}
    </Button>
  );
}
