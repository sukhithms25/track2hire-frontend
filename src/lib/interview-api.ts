import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { getSession } from "next-auth/react";
import type {
  BatchQuestionResponse,
  FeedbackResponse,
  NextQuestionResponse,
  ReportResponse,
  ResumeAnalysis,
  SessionSummary,
} from "@/types/interview";

interface RetriableConfig extends InternalAxiosRequestConfig {
  __retryCount?: number;
}

const interviewApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_INTERVIEW_API_URL || "/interview-api",
  headers: { "Content-Type": "application/json" },
  timeout: 30000,
});

// Attach Phase 1 NextAuth Bearer accessToken (same contract as lib/api.ts)
interviewApi.interceptors.request.use(async (config) => {
  if (typeof window !== "undefined") {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const session = (await getSession()) as any;
    if (session?.accessToken) {
      config.headers.Authorization = `Bearer ${session.accessToken}`;
    }
  }
  return config;
});

// Endpoint-aware retry interceptor (ported from ai-interview-prep/src/utils/api.js)
// Retries only network/502/503/504 errors on idempotent/safe endpoints.
interviewApi.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetriableConfig | undefined;
    if (!config) return Promise.reject(error);

    config.__retryCount = config.__retryCount || 0;
    const method = (config.method || "get").toLowerCase();
    const url = config.url || "";
    const status = error.response?.status;

    const isNetworkOrUnavailable =
      !error.response || [502, 503, 504].includes(status ?? 0);
    const isSafeToRetry =
      method === "get" ||
      url.includes("/batch-questions") ||
      url.includes("/report");

    if (isNetworkOrUnavailable && isSafeToRetry && config.__retryCount < 2) {
      config.__retryCount += 1;
      const delay = config.__retryCount * 1000;
      await new Promise((resolve) => setTimeout(resolve, delay));
      return interviewApi(config);
    }

    return Promise.reject(error);
  }
);

export function getInterviewErrorInfo(error: unknown): {
  status: number | null;
  message: string;
} {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status ?? null;
    if (status === 401) {
      return { status, message: "Your session expired. Please sign in again." };
    }
    if (status === 403) {
      return { status, message: "You do not have permission to access this session." };
    }
    if (status === 503) {
      return {
        status,
        message: "Interview service is temporarily unavailable. Please try again in a moment.",
      };
    }
    if (!error.response) {
      return {
        status: null,
        message: "Cannot reach the interview service. Please ensure the backend is running and retry.",
      };
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const detail = (error.response.data as any)?.detail || (error.response.data as any)?.message;
    return {
      status,
      message: typeof detail === "string" ? detail : "Something went wrong. Please try again.",
    };
  }
  return { status: null, message: "Something went wrong. Please try again." };
}

export async function analyseResume(file: File, jobRole: string): Promise<ResumeAnalysis> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("job_role", jobRole);

  const response = await interviewApi.post<ResumeAnalysis>("/analyse", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}

export async function getNextQuestion(payload: {
  session_id: string;
  question_number: number;
  last_answer_transcript?: string;
  duration_seconds?: number;
  preferred_category?: string | null;
}): Promise<NextQuestionResponse> {
  const response = await interviewApi.post<NextQuestionResponse>("/next-question", payload);
  return response.data;
}

export async function getFeedback(payload: {
  session_id: string;
  question_number: number;
  question: string;
  transcript: string;
  duration_seconds?: number;
}): Promise<FeedbackResponse> {
  const response = await interviewApi.post<FeedbackResponse>("/feedback", payload);
  return response.data;
}

export async function getBatchQuestions(payload: {
  session_id: string;
  category?: string | null;
  count?: number;
}): Promise<BatchQuestionResponse> {
  const response = await interviewApi.post<BatchQuestionResponse>("/batch-questions", payload);
  return response.data;
}

export async function getReport(sessionId: string): Promise<ReportResponse> {
  const response = await interviewApi.post<ReportResponse>("/report", {
    session_id: sessionId,
  });
  return response.data;
}

export async function getSessions(): Promise<SessionSummary[]> {
  const response = await interviewApi.get<SessionSummary[]>("/sessions");
  return response.data;
}

export async function getSessionDetail(sessionId: string): Promise<Record<string, unknown>> {
  const response = await interviewApi.get<Record<string, unknown>>(`/sessions/${sessionId}`);
  return response.data;
}

export default interviewApi;
