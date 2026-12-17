import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

export type ForumCategory = "question" | "share" | "discuss" | "bug";
export type ForumSort = "latest" | "hot" | "comments";

export type ForumPostListItem = {
  id: string;
  title: string;
  content: string;
  category: ForumCategory;
  tags: string[];
  views: number;
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
  author: { id: string; name: string };
  likeCount: number;
  commentCount: number;
  likedByMe: boolean;
};

export type ForumComment = {
  id: string;
  content: string;
  userId: string;
  user: { id: string; name: string };
  parentId: string | null;
  createdAt: string;
  likeCount: number;
  likedByMe: boolean;
  replies?: ForumComment[];
};

export type ForumPostDetail = {
  id: string;
  title: string;
  content: string;
  category: ForumCategory;
  tags: string[];
  views: number;
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
  author: { id: string; name: string };
  likeCount: number;
  likedByMe: boolean;
  comments: ForumComment[];
};

export function useForumPosts(args: { category?: ForumCategory | "pinned"; tag?: string; page: number; sort: ForumSort }) {
  return useQuery({
    queryKey: ["forumPosts", args],
    queryFn: async () => {
      const qs = new URLSearchParams();
      if (args.category) qs.set("category", args.category);
      if (args.tag) qs.set("tag", args.tag);
      if (args.page) qs.set("page", String(args.page));
      if (args.sort) qs.set("sort", args.sort);
      const res = await api.get<{
        page: number;
        pageSize: number;
        total: number;
        hasMore: boolean;
        items: ForumPostListItem[];
        meta: {
          totalPosts: number;
          totalUsers: number;
          todayPosts: number;
          hotTags: Array<{ tag: string; count: number }>;
          activeUsers: Array<{ id: string; name: string; postCount: number }>;
        };
      }>(`/api/posts?${qs.toString()}`);
      return res.data;
    }
  });
}

export function useCreatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { title: string; content: string; category: ForumCategory; tags: string[] }) => {
      const res = await api.post("/api/posts", payload);
      return res.data as { id: string };
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["forumPosts"] })
  });
}

export function useForumPostDetail(id: string) {
  return useQuery({
    queryKey: ["forumPost", id],
    queryFn: async () => {
      const res = await api.get<ForumPostDetail>(`/api/posts/${id}`);
      return res.data;
    },
    enabled: !!id
  });
}

export function useLikePost(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await api.post<{ liked: boolean; likeCount: number }>(`/api/posts/${id}/like`);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["forumPosts"] });
      qc.invalidateQueries({ queryKey: ["forumPost", id] });
    }
  });
}

export function useUpdatePost(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { title: string; content: string; category: ForumCategory; tags: string[] }) => {
      const res = await api.put(`/api/posts/${id}`, payload);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["forumPosts"] });
      qc.invalidateQueries({ queryKey: ["forumPost", id] });
    }
  });
}

export function useDeletePost(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await api.delete(`/api/posts/${id}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["forumPosts"] });
      qc.invalidateQueries({ queryKey: ["forumPost", id] });
    }
  });
}

export function useCreateComment(postId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { content: string; parentId?: string | null }) => {
      const res = await api.post(`/api/posts/${postId}/comments`, payload);
      return res.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["forumPost", postId] })
  });
}

export function useLikeComment(postId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (commentId: string) => {
      const res = await api.post(`/api/comments/${commentId}/like`);
      return res.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["forumPost", postId] })
  });
}

export function useDeleteComment(postId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (commentId: string) => {
      await api.delete(`/api/comments/${commentId}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["forumPost", postId] })
  });
}

export function useForumNotifications() {
  return useQuery({
    queryKey: ["forumNotifications"],
    queryFn: async () => {
      const res = await api.get<{ items: Array<{ id: string; type: string; actorName: string; postId: string; postTitle: string; createdAt: string }>; latestAt: string | null }>(
        "/api/notifications"
      );
      return res.data;
    },
    refetchInterval: 60 * 1000
  });
}

