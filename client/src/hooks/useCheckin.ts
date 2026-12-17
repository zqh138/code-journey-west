import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

export type CheckInStatus = {
  checkedIn: boolean;
  currentStreak: number;
  longestStreak: number;
  totalPoints: number;
  badge: string;
};

export type CheckInHistoryItem = {
  date: string;
  points: number;
  streak: number;
};

export function useCheckinStatus() {
  return useQuery({
    queryKey: ["checkinStatus"],
    queryFn: async () => {
      const res = await api.get<CheckInStatus>("/api/checkin/status");
      return res.data;
    }
  });
}

export function useCheckinHistory(year?: number) {
  const y = year ?? new Date().getFullYear();
  return useQuery({
    queryKey: ["checkinHistory", y],
    queryFn: async () => {
      const res = await api.get<{ items: CheckInHistoryItem[] }>(`/api/checkin/history?year=${y}`);
      return res.data.items;
    }
  });
}

export function useDoCheckin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await api.post("/api/checkin");
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["checkinStatus"] });
      qc.invalidateQueries({ queryKey: ["checkinHistory"] });
      qc.invalidateQueries({ queryKey: ["pointsMe"] });
      qc.invalidateQueries({ queryKey: ["pointsHistory"] });
      qc.invalidateQueries({ queryKey: ["meStats"] });
    }
  });
}
