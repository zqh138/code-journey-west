import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

export type ProjectLanguage = "javascript" | "python" | "java" | "go" | "fullstack";
export type ProjectDifficulty = "beginner" | "intermediate" | "advanced";
export type ProjectStatus = "not_started" | "in_progress" | "done";

export type ProjectBadge = { name: string; short: string; emoji: string };
export type ProjectRadar = {
  tech: number;
  volume: number;
  breadth: number;
  practicality: number;
  fun: number;
};
export type ProjectRich = {
  previewVariant: string;
  radar: ProjectRadar;
  techStackDetail: string;
  structureDiagram: string;
  codeSnippets: { title: string; lang: string; code: string }[];
  completionShowcase: string;
  badge: ProjectBadge;
};

export type ProjectListItem = {
  id: string;
  title: string;
  description: string;
  language: ProjectLanguage;
  difficulty: ProjectDifficulty;
  estimatedDays: number;
  tags: string[];
  coverEmoji: string;
  githubUrl?: string | null;
  previewUrl?: string | null;
  status: ProjectStatus;
  progress: number;
  previewVariant: string;
  badge: ProjectBadge;
  radarAvg: number;
};

export type ProjectStep = { title: string; detail: string; tip?: string };
export type ProjectDetail = {
  id: string;
  title: string;
  description: string;
  language: ProjectLanguage;
  difficulty: ProjectDifficulty;
  estimatedDays: number;
  tags: string[];
  steps: ProjectStep[];
  githubUrl?: string | null;
  previewUrl?: string | null;
  coverEmoji: string;
  status: ProjectStatus;
  completedSteps: number[];
  progress: number;
  rich: ProjectRich;
};

export function useProjects(filters: { language?: ProjectLanguage; difficulty?: ProjectDifficulty; status?: ProjectStatus }) {
  return useQuery({
    queryKey: ["projects", filters],
    queryFn: async () => {
      const qs = new URLSearchParams();
      if (filters.language) qs.set("language", filters.language);
      if (filters.difficulty) qs.set("difficulty", filters.difficulty);
      if (filters.status) qs.set("status", filters.status);
      const res = await api.get<ProjectListItem[]>(`/api/projects?${qs.toString()}`);
      return res.data;
    }
  });
}

export function useProjectDetail(id: string) {
  return useQuery({
    queryKey: ["project", id],
    queryFn: async () => {
      const res = await api.get<ProjectDetail>(`/api/projects/${id}`);
      return res.data;
    },
    enabled: !!id
  });
}

export function useUpdateProjectStatus(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (status: ProjectStatus) => {
      const res = await api.patch(`/api/projects/${id}/status`, { status });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["projects"] });
      qc.invalidateQueries({ queryKey: ["project", id] });
    }
  });
}

export function useUpdateProjectSteps(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (completedSteps: number[]) => {
      const res = await api.patch(`/api/projects/${id}/steps`, { completedSteps });
      return res.data as { status: ProjectStatus; completedSteps: number[]; progress: number };
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["projects"] });
      qc.invalidateQueries({ queryKey: ["project", id] });
    }
  });
}

