import type {
  CommunityStats,
  PostCategory,
  PublicComment,
  PublicNotification,
  PublicPost,
  PublicUser,
} from './types.ts';

let inMemoryToken: string | null = null;

export function setAuthToken(token: string | null) {
  inMemoryToken = token;
}

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers || {});
  headers.set('X-Requested-With', 'Vibora');
  if (inMemoryToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${inMemoryToken}`);
  }
  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has('Content-Type')
  ) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(path, {
    ...options,
    headers,
    credentials: 'include',
  });

  const isJson = (res.headers.get('content-type') || '').includes('application/json');
  const payload = isJson ? await res.json() : null;

  if (!res.ok) {
    throw new ApiError(
      payload?.error || 'Request could not be completed. Please try again.',
      res.status,
    );
  }
  return payload as T;
}

export const api = {
  // Auth
  register: (data: {
    fullName: string;
    username: string;
    email: string;
    password: string;
    location?: string;
    bio?: string;
  }) =>
    request<{user: PublicUser; token: string}>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  login: (data: {identifier: string; password: string}) =>
    request<{user: PublicUser; token: string}>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  logout: () =>
    request<{ok: boolean}>('/api/auth/logout', {
      method: 'POST',
    }),

  me: () => request<{user: PublicUser}>('/api/auth/me'),

  // Users & Profiles
  stats: () => request<{stats: CommunityStats}>('/api/users/stats'),

  suggestions: (limit = 6) =>
    request<{users: PublicUser[]}>(`/api/users/suggestions?limit=${encodeURIComponent(String(limit))}`),

  searchUsers: (q: string) =>
    request<{users: PublicUser[]}>(`/api/users/search?q=${encodeURIComponent(q)}`),

  getProfile: (username: string) =>
    request<{user: PublicUser; posts: PublicPost[]; likedPosts: PublicPost[]}>(
      `/api/users/${encodeURIComponent(username)}`,
    ),

  getConnections: (id: string, kind: 'followers' | 'following') =>
    request<{users: PublicUser[]}>(
      `/api/users/${encodeURIComponent(id)}/connections?kind=${kind}`,
    ),

  updateProfile: (data: {
    fullName?: string;
    bio?: string;
    location?: string;
    website?: string;
    avatarUrl?: string;
    coverUrl?: string;
    role?: string;
  }) =>
    request<{user: PublicUser}>('/api/users/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  toggleFollow: (userId: string) =>
    request<{isFollowing: boolean; followersCount: number; followingCount: number}>(
      `/api/users/${encodeURIComponent(userId)}/follow`,
      {method: 'POST'},
    ),

  // Posts
  listPosts: (params: {
    feed?: 'all' | 'following';
    category?: string;
    q?: string;
    sort?: 'recent' | 'popular';
  } = {}) => {
    const qs = new URLSearchParams();
    if (params.feed) qs.set('feed', params.feed);
    if (params.category && params.category !== 'All') qs.set('category', params.category);
    if (params.q) qs.set('q', params.q);
    if (params.sort) qs.set('sort', params.sort);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<{posts: PublicPost[]}>(`/api/posts${suffix}`);
  },

  getPost: (postId: string) =>
    request<{post: PublicPost}>(`/api/posts/${encodeURIComponent(postId)}`),

  createPost: (data: {
    title?: string;
    caption: string;
    imageUrl?: string;
    artVariant?: 'monograph-dusk' | 'palette-study' | 'grid-rhythm';
    category: PostCategory;
    location?: string;
    tags?: string[];
  }) =>
    request<{post: PublicPost}>('/api/posts', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updatePost: (
    postId: string,
    data: {
      title?: string;
      caption?: string;
      imageUrl?: string;
      category?: PostCategory;
      location?: string;
      tags?: string[];
    },
  ) =>
    request<{post: PublicPost}>(`/api/posts/${encodeURIComponent(postId)}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deletePost: (postId: string) =>
    request<{ok: boolean}>(`/api/posts/${encodeURIComponent(postId)}`, {
      method: 'DELETE',
    }),

  toggleLike: (postId: string) =>
    request<{isLiked: boolean; likesCount: number}>(
      `/api/posts/${encodeURIComponent(postId)}/like`,
      {method: 'POST'},
    ),

  addComment: (postId: string, text: string) =>
    request<{comment: PublicComment}>(
      `/api/posts/${encodeURIComponent(postId)}/comments`,
      {
        method: 'POST',
        body: JSON.stringify({text}),
      },
    ),

  deleteComment: (postId: string, commentId: string) =>
    request<{ok: boolean}>(
      `/api/posts/${encodeURIComponent(postId)}/comments/${encodeURIComponent(commentId)}`,
      {method: 'DELETE'},
    ),

  // Notifications
  listNotifications: () =>
    request<{notifications: PublicNotification[]; unreadCount: number}>('/api/notifications'),

  markNotificationRead: (id: string) =>
    request<{ok: boolean}>(`/api/notifications/${encodeURIComponent(id)}/read`, {
      method: 'POST',
    }),

  markAllNotificationsRead: () =>
    request<{ok: boolean}>('/api/notifications/read-all', {
      method: 'POST',
    }),

  // Uploads
  uploadImage: async (file: File) => {
    const form = new FormData();
    form.append('image', file);
    return request<{url: string; filename: string}>('/api/uploads', {
      method: 'POST',
      body: form,
    });
  },
};
