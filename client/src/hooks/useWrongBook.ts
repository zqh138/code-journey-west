import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

export type WrongBookEntry = {
  submissionId: string;
  questionId: string;
  title: string;
  language: string;
  difficulty: string;
  wrongCount: number;
  reviewCount: number;
  nextReviewDate: string | null;
  status: "due_today" | "future" | "mastered";
};

export type WrongBookStats = {
  total: number;
  dueToday: number;
  mastered: number;
};

export function useWrongBook(params?: { language?: string; difficulty?: string; status?: string }) {
  return useQuery({
    queryKey: ["wrongBook", params],
    queryFn: async () => {
      const qs = new URLSearchParams();
      if (params?.language) qs.set("language", params.language);
      if (params?.difficulty) qs.set("difficulty", params.difficulty);
      if (params?.status) qs.set("status", params.status);
      const res = await api.get<{ items: WrongBookEntry[]; stats: WrongBookStats }>(`/api/wrongbook?${qs.toString()}`);
      return res.data;
    }
  });
}

export function useWrongBookStats() {
  return useQuery({
    queryKey: ["wrongBookStats"],
    queryFn: async () => {
      const res = await api.get<WrongBookStats>("/api/wrongbook/stats");
      return res.data;
    }
  });
}

export function useReviewWrongQuestion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ submissionId, isCorrect }: { submissionId: string; isCorrect: boolean }) => {
      const res = await api.post(`/api/wrongbook/${submissionId}/review`, { isCorrect });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["wrongBook"] });
      qc.invalidateQueries({ queryKey: ["wrongBookStats"] });
    }
  });
}
