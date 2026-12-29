export interface ResumeAnalysis {
  session_id: string;
  job_role: string;
  skills_found: string[];
  experience_summary: string;
  strengths: string[];
  gaps: string[];
  overall_fit_score: number;
  suggested_focus_areas: string[];
  ai_provider?: string;
  evidence_used?: boolean;
  evidence_highlights?: string[];
}

export interface InterviewQuestionItem {
  id: string;
  question: string;
  question_type: string;
  hint?: string | null;
  difficulty?: string;
}

export interface NextQuestionResponse {
  session_id: string;
  question_number: number;
  question: string;
  question_type: string;
  hint?: string | null;
  ai_provider?: string;
  evidence_used?: boolean;
  evidence_highlights?: string[];
}

export interface BatchQuestionResponse {
  session_id: string;
  category?: string | null;
  questions: {
    question: string;
    question_type: string;
    hint?: string | null;
    difficulty: string;
  }[];
  ai_provider?: string;
}

export interface MomentAnnotation {
  quote: string;
  type: string;
  issue: string;
  suggestion: string;
}

export interface ContentScore {
  overall_score: number;
  relevance_score: number;
  depth_score: number;
  star_score: number;
  clarity_score: number;
  confidence_score?: number;
  feedback: string;
  critical_mistakes: string[];
  moment_annotations: MomentAnnotation[];
  suggestions: string[];
}

export interface FillerAnnotation {
  word: string;
  sentence: string;
  position: number;
}

export interface DeliveryScore {
  filler_count: number;
  filler_words_found: Record<string, number>;
  filler_annotations: FillerAnnotation[];
  wpm?: number | null;
  word_count: number;
  pace_assessment: string;
  sentence_count: number;
  avg_sentence_length: number;
  hedging_phrases: string[];
  hedging_count: number;
  repetition_flags: string[];
  vocabulary_richness: number;
  star_signals: Record<string, boolean>;
  structure_score: number;
  structure_notes: string;
  delivery_score: number;
}

export interface ImprovementTrends {
  sessions_compared: number;
  filler_rate_trend: string;
  content_score_trend: string;
  delivery_score_trend: string;
  confidence_trend: string;
  biggest_improvement?: string | null;
  biggest_regression?: string | null;
  filler_rate_history: number[];
  content_score_history: number[];
  delivery_score_history: number[];
  confidence_history: number[];
}

export interface FeedbackResponse {
  session_id: string;
  question_number: number;
  content_score: ContentScore;
  delivery_score: DeliveryScore;
  improvement_trends?: ImprovementTrends | null;
  ai_provider?: string;
}

export interface ReportAnswer {
  question?: string;
  answer?: string;
  scores?: Partial<ContentScore>;
  delivery_metrics?: Partial<DeliveryScore>;
}

export interface ReportResponse {
  session_id: string;
  job_role: string;
  completed_at: string;
  total_questions: number;
  average_content_score: number;
  average_delivery_score: number;
  overall_score: number;
  ai_summary: {
    executive_summary?: string;
    key_strengths?: string[];
    primary_growth_areas?: string[];
    readiness_verdict?: string;
    [key: string]: unknown;
  };
  answers: ReportAnswer[];
  improvement_trends?: ImprovementTrends | null;
  ai_provider?: string;
}

export interface SessionSummary {
  session_id: string;
  job_role?: string | null;
  status: string;
  overall_score?: number | null;
  completed_at?: string | null;
  total_questions?: number | null;
}

export interface StudentEvidence {
  studentId: string;
  name: string;
  targetRole?: string | null;
  skills: string[];
  resume: {
    summary: string;
    skills: string[];
    gaps: string[];
    fitScore: number | null;
  } | null;
  github: {
    connected: boolean;
    topRepos: string[];
    languages: string[];
    lastSyncedAt?: string | null;
  } | null;
  leetcode: {
    connected: boolean;
    username?: string | null;
    totalSolved?: number | null;
    lastSyncedAt?: string | null;
  } | null;
  employabilityScore: number | null;
  progressSummary: {
    completedTasks: number;
    totalTasks: number;
    progressPercent: number;
  } | null;
  generatedAt: string;
}
