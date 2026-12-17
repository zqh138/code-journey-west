import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

export type QuestionLanguage = "javascript" | "python" | "java" | "go" | "cpp" | "css" | "html";
export type QuestionDifficulty = "easy" | "medium" | "hard";
export type QuestionType = "choice" | "code" | "bug_find" | "read_code" | "fill_blank" | "design";

export type QuestionListItem = {
  id: string;
  index: number;
  title: string;
  language: QuestionLanguage;
  difficulty: QuestionDifficulty;
  type: QuestionType;
  starRating: number;
  avgPassMinutes: number | null;
  tags: string[];
  videoUrl: string | null;
  solved: boolean;
  solvedLanguage: string | null;
  createdAt: string;
};

export type QuestionListResp = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  items: QuestionListItem[];
};

export type SimilarQuestion = {
  id: string;
  title: string;
  difficulty: QuestionDifficulty;
  type: QuestionType;
  starRating: number;
};

export type QuestionDetail = {
  id: string;
  title: string;
  description: string;
  language: QuestionLanguage;
  difficulty: QuestionDifficulty;
  type: QuestionType;
  options: string | null;
  explanation: string;
  starRating: number;
  avgPassMinutes: number | null;
  tags: string[];
  videoUrl: string | null;
  solved: boolean;
  solvedLanguage: string | null;
  similar: SimilarQuestion[];
  stats: {
    submissionsCount: number;
    passCount: number;
    acceptance: number;
  };
  createdAt: string;
};

export type SubmitResp = {
  isCorrect: boolean;
  judge: "accepted" | "wrong_answer" | "compile_error";
  runtime: number | null;
  language: string | null;
  firstPassCorrect: boolean;
  correctAnswer?: string;
  explanation: string;
  stats?: {
    totalSolved: number;
    easySolved: number;
    mediumSolved: number;
    hardSolved: number;
    practicePoints: number;
    dailyStreak: number;
  } | null;
  dailyBonus?: { points: number; streak: number } | null;
};

export type LeaderboardRow = {
  rank: number;
  id: string;
  name: string;
  email: string;
  createdAt: string;
  totalSolved: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  practicePoints: number;
};

export type QuestionCommentRow = {
  id: string;
  content: string;
  createdAt: string;
  user: { id: string; name: string };
};

export type DailyQuestionResp = {
  date: string;
  question: Omit<QuestionListItem, "index" | "solved" | "solvedLanguage"> | null;
  dailyStreak: number;
  practicePoints: number;
  todayCompleted: boolean;
  todayBonusGranted: boolean;
};

export function useQuestions(params: {
  language?: QuestionLanguage;
  difficulty?: QuestionDifficulty;
  type?: QuestionType;
  page: number;
}) {
  return useQuery({
    queryKey: ["questions", params],
    queryFn: async () => {
      const qs = new URLSearchParams();
      if (params.language) qs.set("language", params.language);
      if (params.difficulty) qs.set("difficulty", params.difficulty);
      if (params.type) qs.set("type", params.type);
      qs.set("page", String(params.page));
      const res = await api.get<QuestionListResp>(`/api/questions?${qs.toString()}`);
      return res.data;
    }
  });
}

export function useQuestionDetail(id: string) {
  return useQuery({
    queryKey: ["question", id],
    queryFn: async () => {
      const res = await api.get<QuestionDetail>(`/api/questions/${id}`);
      return res.data;
    },
    enabled: !!id
  });
}

export function useSubmitQuestion(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { answer?: string; language?: string; code?: string }) => {
      const res = await api.post<SubmitResp>(`/api/questions/${id}/submit`, payload);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["questions"] });
      qc.invalidateQueries({ queryKey: ["question", id] });
      qc.invalidateQueries({ queryKey: ["leaderboard"] });
      qc.invalidateQueries({ queryKey: ["meStats"] });
      qc.invalidateQueries({ queryKey: ["dailyQuestion"] });
    }
  });
}

export function useLeaderboard(limit = 20) {
  return useQuery({
    queryKey: ["leaderboard", limit],
    queryFn: async () => {
      const res = await api.get<{ items: LeaderboardRow[] }>(`/api/leaderboard?limit=${limit}`);
      return res.data.items;
    },
    refetchInterval: 60 * 60 * 1000
  });
}

export function useMeStats() {
  return useQuery({
    queryKey: ["meStats"],
    queryFn: async () => {
      const res = await api.get<{
        totalSolved: number;
        easySolved: number;
        mediumSolved: number;
        hardSolved: number;
        practicePoints: number;
        dailyStreak: number;
        submissionsCount: number;
        rank: number;
      }>("/api/users/me/stats");
      return res.data;
    }
  });
}

export function useDailyQuestion() {
  return useQuery({
    queryKey: ["dailyQuestion"],
    queryFn: async () => {
      const res = await api.get<DailyQuestionResp>("/api/questions/daily");
      return res.data;
    }
  });
}

export function useQuestionComments(questionId: string) {
  return useQuery({
    queryKey: ["questionComments", questionId],
    queryFn: async () => {
      const res = await api.get<{ items: QuestionCommentRow[] }>(`/api/questions/${questionId}/comments`);
      return res.data.items;
    },
    enabled: !!questionId
  });
}

export function useCreateQuestionComment(questionId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { content: string }) => {
      const res = await api.post<QuestionCommentRow>(`/api/questions/${questionId}/comments`, payload);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["questionComments", questionId] });
    }
  });
}

export function useDeleteQuestionComment(questionId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (commentId: string) => {
      await api.delete(`/api/questions/${questionId}/comments/${commentId}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["questionComments", questionId] });
    }
  });
}
