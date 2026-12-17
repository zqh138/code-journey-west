import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

export type AchievementRow = {
  id: string;
  type: string;
  points: number;
  label: string | null;
  createdAt: string;
};

export type BadgeInfo = {
  totalPoints: number;
  badge: string;
  nextBadge: string | null;
  nextThreshold: number;
  progress: number; // 0-100
};

export type PointsLeaderboardRow = {
  rank: number;
  id: string;
  name: string;
  email: string;
  totalPoints: number;
  badge: string;
};

export function usePointsMe() {
  return useQuery({
    queryKey: ["pointsMe"],
    queryFn: async () => {
      const res = await api.get<BadgeInfo>("/api/points/me");
      return res.data;
    }
  });
}

export function usePointsHistory() {
  return useQuery({
    queryKey: ["pointsHistory"],
    queryFn: async () => {
      const res = await api.get<{ items: AchievementRow[] }>("/api/points/history");
      return res.data.items;
    }
  });
}

export function usePointsLeaderboard(limit = 20) {
  return useQuery({
    queryKey: ["pointsLeaderboard", limit],
    queryFn: async () => {
      const res = await api.get<{ items: PointsLeaderboardRow[] }>(`/api/points/leaderboard?limit=${limit}`);
      return res.data.items;
    }
  });
}

export function usePointsBadges() {
  return useQuery({
    queryKey: ["pointsBadges"],
    queryFn: async () => {
      const res = await api.get<{ items: AchievementRow[] }>("/api/points/badges");
      return res.data.items;
    }
  });
}

export function useAddPoints() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { type: string; points?: number; label?: string }) => {
      const res = await api.post("/api/points/add", payload);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pointsMe"] });
      qc.invalidateQueries({ queryKey: ["pointsHistory"] });
      qc.invalidateQueries({ queryKey: ["pointsBadges"] });
      qc.invalidateQueries({ queryKey: ["pointsLeaderboard"] });
      qc.invalidateQueries({ queryKey: ["meStats"] });
    }
  });
}
