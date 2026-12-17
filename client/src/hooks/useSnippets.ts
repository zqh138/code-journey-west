import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

export type SnippetRow = {
  id: string;
  title: string;
  code: string;
  language: string;
  tags: string[];
  description: string | null;
  sourceType: string | null;
  sourceId: string | null;
  createdAt: string;
};

export function useSnippets(params?: { language?: string; tag?: string; q?: string }) {
  return useQuery({
    queryKey: ["snippets", params],
    queryFn: async () => {
      const qs = new URLSearchParams();
      if (params?.language) qs.set("language", params.language);
      if (params?.tag) qs.set("tag", params.tag);
      if (params?.q) qs.set("q", params.q);
      const res = await api.get<{ items: SnippetRow[] }>(`/api/snippets?${qs.toString()}`);
      return res.data.items;
    }
  });
}

export function useCreateSnippet() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      title: string;
      code: string;
      language: string;
      tags?: string[];
      description?: string;
      sourceType?: string;
      sourceId?: string;
    }) => {
      const res = await api.post<SnippetRow>("/api/snippets", {
        ...payload,
        tags: payload.tags ?? []
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["snippets"] });
    }
  });
}

export function useUpdateSnippet() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: string; title?: string; code?: string; language?: string; tags?: string[]; description?: string }) => {
      const res = await api.put<SnippetRow>(`/api/snippets/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["snippets"] });
    }
  });
}

export function useDeleteSnippet() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/api/snippets/${id}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["snippets"] });
    }
  });
}
