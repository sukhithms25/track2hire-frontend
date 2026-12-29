"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Loader2,
  Volume2,
  VolumeX,
  Send,
  ChevronRight,
  ChevronLeft,
  Flag,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { QuestionBank } from "@/components/interview/QuestionBank";
import { SpeechButton } from "@/components/interview/SpeechButton";
import { TranscriptPane } from "@/components/interview/TranscriptPane";
import { FeedbackCard } from "@/components/interview/FeedbackCard";
import { ErrorBanner } from "@/components/interview/ErrorBanner";
import { useInterview } from "@/hooks/interview/useInterview";
import { useSpeechRecognition } from "@/hooks/interview/useSpeechRecognition";
import { useTTS } from "@/hooks/interview/useTTS";
import {
  getFeedback,
  getInterviewErrorInfo,
  getNextQuestion,
} from "@/lib/interview-api";

export default function InterviewSessionPage() {
  const router = useRouter();
  const interview = useInterview();
  const speech = useSpeechRecognition();
  const tts = useTTS();

  const [typedAnswer, setTypedAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loadingNext, setLoadingNext] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (speech.transcript) {
      setTypedAnswer(speech.transcript);
    }
  }, [speech.transcript]);

  const currentQuestion = interview.currentQuestion;
  const answeredIds = new Set(interview.answers.map((a) => a.questionId));
  const currentAnswerRecord = currentQuestion
    ? interview.answers.find((a) => a.questionId === currentQuestion.id) ?? null
    : null;

  const handleToggleSpeechStart = () => {
    speech.start();
    interview.startTimer();
  };

  const handleToggleSpeechStop = () => {
    speech.stop();
    interview.stopTimer();
  };

  const handleSubmitAnswer = async () => {
    if (!interview.sessionId || !currentQuestion) return;
    const text = typedAnswer.trim();
    if (!text) {
      setError("Please record or type an answer before submitting.");
      return;
    }

    if (speech.isListening) {
      speech.stop();
    }
    interview.stopTimer();
    setSubmitting(true);
    setError(null);

    try {
      const duration = interview.elapsed > 0 ? interview.elapsed : Math.max(10, Math.round(text.split(/\s+/).length / 2.2));
      interview.submitAnswer(currentQuestion.id, currentQuestion.question, text, duration);

      const fb = await getFeedback({
        session_id: interview.sessionId,
        question_number: interview.currentIndex + 1,
        question: currentQuestion.question,
        transcript: text,
        duration_seconds: duration,
      });

      interview.setFeedback(currentQuestion.id, fb);
      speech.reset();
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

  const handleGenerateFollowUp = async () => {
    if (!interview.sessionId) return;
    setLoadingNext(true);
    setError(null);

    try {
      const nextNum = interview.questions.length + 1;
      const nextQ = await getNextQuestion({
        session_id: interview.sessionId,
        question_number: nextNum,
        last_answer_transcript: typedAnswer.trim() || undefined,
        duration_seconds: interview.elapsed || undefined,
        preferred_category: interview.preferredCategory,
      });

      interview.addQuestion({
        id: `q-${interview.sessionId}-${nextNum}`,
        question: nextQ.question,
        question_type: nextQ.question_type,
        hint: nextQ.hint,
      });

      if (nextQ.evidence_used && nextQ.evidence_highlights?.length) {
        const merged = Array.from(
          new Set([...interview.evidenceHighlights, ...nextQ.evidence_highlights])
        );
        interview.update({ evidenceUsed: true, evidenceHighlights: merged });
      }

      interview.goToQuestion(nextNum - 1);
      setTypedAnswer("");
      speech.reset();
    } catch (err) {
      const info = getInterviewErrorInfo(err);
      if (info.status === 401) {
        router.push("/login");
        return;
      }
      setError(info.message);
    } finally {
      setLoadingNext(false);
    }
  };

  const handleFinish = () => {
    tts.cancel();
    if (speech.isListening) speech.stop();
    interview.finishSession();
    router.push("/interview/report");
  };

  if (!interview.hydrated) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-blue-400 animate-spin" />
      </div>
    );
  }

  if (!interview.sessionId || interview.questions.length === 0) {
    return (
      <div className="glass rounded-3xl p-10 text-center space-y-4">
        <h2 className="text-2xl font-bold text-white">No Active Interview Session</h2>
        <p className="text-gray-400 max-w-md mx-auto">
          Upload your resume and select a role to start an interview session.
        </p>
        <Button className="bg-blue-600 hover:bg-blue-500 text-white" asChild>
          <Link href="/interview/setup">Go to Interview Setup</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wider text-blue-400 font-semibold">
            Live Session · {interview.jobRole}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            Question {interview.currentIndex + 1} of {interview.questions.length}
          </h1>
        </div>
        <Button
          onClick={handleFinish}
          className="bg-emerald-600 hover:bg-emerald-500 text-white"
        >
          <Flag className="h-4 w-4 mr-2" />
          Finish & View Report
        </Button>
      </div>

      {interview.evidenceUsed && interview.evidenceHighlights.length > 0 && (
        <div className="glass rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-4 space-y-2">
          <div className="flex items-center gap-2 text-indigo-300 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="h-4 w-4" />
            Questions based on your verified profile
          </div>
          <div className="flex flex-wrap gap-2">
            {interview.evidenceHighlights.map((chip, idx) => (
              <Badge
                key={idx}
                className="bg-indigo-500/20 text-indigo-100 border border-indigo-400/25 text-xs"
              >
                {chip}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {error && <ErrorBanner message={error} />}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="glass rounded-3xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {currentQuestion?.question_type && (
                  <Badge className="bg-blue-500/15 text-blue-300 border-none capitalize">
                    {currentQuestion.question_type}
                  </Badge>
                )}
                {currentQuestion?.difficulty && (
                  <Badge variant="outline" className="border-white/10 text-gray-400 capitalize">
                    {currentQuestion.difficulty}
                  </Badge>
                )}
              </div>

              {tts.isSupported && currentQuestion && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="text-gray-300 hover:text-white"
                  onClick={() =>
                    tts.isSpeaking ? tts.cancel() : tts.speak(currentQuestion.question)
                  }
                >
                  {tts.isSpeaking ? (
                    <>
                      <VolumeX className="h-4 w-4 mr-1.5" />
                      Stop Audio
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4 mr-1.5" />
                      Read Aloud
                    </>
                  )}
                </Button>
              )}
            </div>

            <p className="text-lg sm:text-xl font-medium text-white leading-relaxed">
              {currentQuestion?.question}
            </p>

            {currentQuestion?.hint && (
              <p className="text-xs text-gray-400 bg-white/[0.03] border border-white/5 rounded-xl p-3">
                Hint: {currentQuestion.hint}
              </p>
            )}
          </div>

          <div className="glass rounded-3xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-white">Your Answer</h2>
              <SpeechButton
                isListening={speech.isListening}
                isSupported={speech.isSupported}
                onStart={handleToggleSpeechStart}
                onStop={handleToggleSpeechStop}
                disabled={submitting}
              />
            </div>

            {speech.error && (
              <p className="text-xs text-amber-400">Microphone notice: {speech.error}</p>
            )}

            <TranscriptPane
              value={typedAnswer}
              interimText={speech.interimTranscript}
              durationSeconds={interview.elapsed}
              onChange={setTypedAnswer}
              disabled={submitting}
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="border-white/10 text-gray-200 hover:bg-white/10"
                  disabled={interview.currentIndex === 0}
                  onClick={() => {
                    interview.prevQuestion();
                    setTypedAnswer("");
                    speech.reset();
                  }}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Prev
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="border-white/10 text-gray-200 hover:bg-white/10"
                  disabled={interview.isLastQuestion}
                  onClick={() => {
                    interview.nextQuestion();
                    setTypedAnswer("");
                    speech.reset();
                  }}
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="border-indigo-500/30 text-indigo-300 hover:bg-indigo-500/10"
                  disabled={loadingNext}
                  onClick={handleGenerateFollowUp}
                >
                  {loadingNext ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : null}
                  Follow-up Question
                </Button>

                <Button
                  type="button"
                  onClick={handleSubmitAnswer}
                  disabled={submitting || !typedAnswer.trim()}
                  className="bg-blue-600 hover:bg-blue-500 text-white"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Evaluating...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Submit Answer
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          {currentAnswerRecord?.feedback && (
            <FeedbackCard feedback={currentAnswerRecord.feedback} />
          )}
        </div>

        <div>
          <QuestionBank
            questions={interview.questions}
            currentIndex={interview.currentIndex}
            answeredIds={answeredIds}
            onSelect={(idx) => {
              interview.goToQuestion(idx);
              const existing = interview.answers.find(
                (a) => a.questionId === interview.questions[idx]?.id
              );
              setTypedAnswer(existing?.transcript || "");
              speech.reset();
            }}
          />
        </div>
      </div>
    </div>
  );
}
