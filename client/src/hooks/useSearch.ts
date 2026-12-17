import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";

export type SearchResults = {
  roadmaps: { items: { id: string; title: string; nodeCount: number }[]; total: number };
  questions: { items: { id: string; title: string; language: string; difficulty: string }[]; total: number };
  projects: { items: { id: string; title: string; language: string; difficulty: string }[]; total: number };
  posts: { items: { id: string; title: string; category: string; createdAt: string; userName: string }[]; total: number };
};

export function useSearch(q: string, enabled = true) {
  return useQuery({
    queryKey: ["search", q],
    queryFn: async () => {
      const res = await api.get<SearchResults>(`/api/search?q=${encodeURIComponent(q)}`);
      return res.data;
    },
    enabled: enabled && q.length > 0
  });
}
