import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

export type RoadmapListItem = {
  id: string;
  title: string;
  description: string | null;
  createdAt: string;
  nodeCount: number;
  doneCount: number;
  inProgressCount: number;
  pendingCount: number;
};

export type RoadmapDetail = {
  id: string;
  title: string;
  description: string | null;
  createdAt: string;
  nodes: Array<{
    id: string;
    label: string;
    description: string | null;
    status: "pending" | "in_progress" | "done" | string;
    positionX: number;
    positionY: number;
    estimatedDays?: number | null;
    resources: Array<{ id: string; title: string; url: string; type: string }>;
  }>;
};

export function useRoadmaps() {
  return useQuery({
    queryKey: ["roadmaps"],
    queryFn: async () => {
      const res = await api.get<RoadmapListItem[]>("/api/roadmaps");
      return res.data;
    }
  });
}

export function useDeleteRoadmap() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/api/roadmaps/${id}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["roadmaps"] });
      qc.invalidateQueries({ queryKey: ["dashboardStats"] });
      qc.invalidateQueries({ queryKey: ["roadmap"] });
    }
  });
}

export function useRoadmap(id: string) {
  return useQuery({
    queryKey: ["roadmap", id],
    queryFn: async () => {
      const res = await api.get<RoadmapDetail>(`/api/roadmaps/${id}`);
      return res.data;
    },
    enabled: !!id
  });
}

export function useUpdateNodeStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ nodeId, status }: { nodeId: string; status: "pending" | "in_progress" | "done" }) => {
      const res = await api.patch(`/api/nodes/${nodeId}/status`, { status });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["roadmaps"] });
      qc.invalidateQueries({ queryKey: ["roadmap"] });
    }
  });
}

export function useAIGenerate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      topic,
      level,
      context
    }: {
      topic: string;
      level: "beginner" | "intermediate" | "advanced";
      context?: string;
    }) => {
      const res = await api.post("/api/ai/generate", { topic, level, context });
      return res.data as {
        id: string;
        title: string;
        description: string | null;
        nodes?: Array<{ label: string; estimatedDays?: number | null }>;
      };
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["roadmaps"] });
    }
  });
}

export type DashboardStats = {
  roadmapsCount: number;
  doneNodesCount: number;
  registeredDays: number;
  aiUsage: number;
};

export function useDashboardStats() {
  return useQuery({
    queryKey: ["dashboardStats"],
    queryFn: async () => {
      const res = await api.get<DashboardStats>("/api/roadmaps/stats");
      return res.data;
    }
  });
}
