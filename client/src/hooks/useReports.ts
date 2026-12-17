import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

export type WeeklyReportData = {
  id: string;
  weekStart: string;
  nodesCompleted: number;
  quizCorrect: number;
  projectsDone: number;
  checkInDays: number;
  pointsEarned: number;
  studyMinutes: number;
  highlights: string[];
  createdAt: string;
};

export type CurrentReportResp = {
  current: WeeklyReportData | null;
  previous: WeeklyReportData | null;
};

export function useReports() {
  return useQuery({
    queryKey: ["reports"],
    queryFn: async () => {
      const res = await api.get<{ items: WeeklyReportData[] }>("/api/reports");
      return res.data.items;
    }
  });
}

export function useCurrentReport() {
  return useQuery({
    queryKey: ["currentReport"],
    queryFn: async () => {
      const res = await api.get<CurrentReportResp>("/api/reports/current");
      return res.data;
    }
  });
}

export function useGenerateReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await api.post("/api/reports/generate");
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["reports"] });
      qc.invalidateQueries({ queryKey: ["currentReport"] });
    }
  });
}
