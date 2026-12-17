import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

export type CareerDetailMeta = {
  salaryCurve?: Array<{ level: string; rangeLabel: string; lowK: number; highK: number }>;
  careerPath?: Array<{ stage: string; summary: string }>;
  companies?: Array<{ name: string; tier: "big" | "mid" | "sme" }>;
  jdBullets?: string[];
  dayInLife?: string;
  faq?: Array<{ q: string; a: string }>;
  similarCareer?: {
    otherTitle: string;
    thisOneLiner: string;
    otherOneLiner: string;
    bullets: string[];
  };
};

export type Career = {
  id: string;
  title: string;
  category: string;
  languages: string[];
  avgSalary: string;
  demand: "very_high" | "high" | "medium" | "low" | string;
  description: string;
  skills: string[];
  roadmapTopic: string;
  detailMeta?: CareerDetailMeta | null;
};

export type CompetitionDetailMeta = {
  timeline?: Array<{ phase: string; timeNote: string }>;
  processSteps?: string[];
  winningProjects?: string[];
  alumniTips?: string[];
  books?: Array<{ title: string; author: string; note: string }>;
  extraLinks?: Array<{ title: string; url: string }>;
};

export type Competition = {
  id: string;
  name: string;
  shortName: string;
  level: number;
  goldValue: number;
  category: string;
  organizer: string;
  frequency: string;
  description: string;
  requirements: string;
  awards: string;
  officialUrl: string;
  tips: string;
  rank?: number;
  detailMeta?: CompetitionDetailMeta | null;
};

export type CompQuestion = {
  id: string;
  competitionId: string;
  year: number | null;
  title: string;
  content: string;
  type: "choice" | "coding" | "design" | string;
  difficulty: "easy" | "medium" | "hard" | string;
  answer: string;
  explanation: string;
  tags: string[];
};

export function useCareers(category?: string) {
  return useQuery({
    queryKey: ["careers", category ?? "all"],
    queryFn: async () => {
      const qs = category ? `?category=${encodeURIComponent(category)}` : "";
      const res = await api.get<Career[]>(`/api/careers${qs}`);
      return res.data;
    }
  });
}

export function useCareer(id: string, opts?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["career", id],
    queryFn: async () => {
      const res = await api.get<Career>(`/api/careers/${id}`);
      return res.data;
    },
    enabled: (opts?.enabled ?? true) && !!id
  });
}

export function useGenerateCareerRoadmap(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await api.post(`/api/careers/${id}/generate-roadmap`);
      return res.data as { id: string; title: string; nodes?: Array<{ label: string; estimatedDays?: number }> };
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["roadmaps"] })
  });
}

export function useCompetitions(category?: string) {
  return useQuery({
    queryKey: ["competitions", category ?? "all"],
    queryFn: async () => {
      const qs = new URLSearchParams();
      qs.set("sort", "goldValue");
      if (category && category !== "all") qs.set("category", category);
      const res = await api.get<Competition[]>(`/api/competitions?${qs.toString()}`);
      return res.data;
    }
  });
}

export function useCompetition(id: string) {
  return useQuery({
    queryKey: ["competition", id],
    queryFn: async () => {
      const res = await api.get<Competition>(`/api/competitions/${id}`);
      return res.data;
    },
    enabled: !!id
  });
}

export function useCompetitionQuestions(id: string, args?: { difficulty?: string; year?: number | "" }) {
  return useQuery({
    queryKey: ["competitionQuestions", id, args?.difficulty ?? "", args?.year ?? ""],
    queryFn: async () => {
      const qs = new URLSearchParams();
      if (args?.difficulty) qs.set("difficulty", args.difficulty);
      if (args?.year) qs.set("year", String(args.year));
      const res = await api.get<CompQuestion[]>(`/api/competitions/${id}/questions?${qs.toString()}`);
      return res.data;
    },
    enabled: !!id
  });
}

export function useGenerateCompetitionRoadmap(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await api.post(`/api/competitions/${id}/generate-roadmap`);
      return res.data as { id: string; title: string; nodes?: Array<{ label: string; estimatedDays?: number }> };
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["roadmaps"] })
  });
}

