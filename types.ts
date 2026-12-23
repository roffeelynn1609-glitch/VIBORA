export type PostCategory =
  | 'Lifestyle'
  | 'Travel'
  | 'Fashion'
  | 'Food'
  | 'Studio'
  | 'Architecture';

export const POST_CATEGORIES: PostCategory[] = [
  'Lifestyle',
  'Travel',
  'Fashion',
  'Food',
  'Studio',
  'Architecture',
];

export interface PublicUser {
  id: string;
  username: string;
  fullName: string;
  bio: string;
  location: string;
  website: string;
  avatarUrl: string;
  coverUrl: string;
  avatarTone: string;
  role: string;
  followersCount: number;
  followingCount: number;
  postsCount?: number;
  isFollowing?: boolean;
  createdAt: string;
}

export interface PublicComment {
  id: string;
  author: Pick<PublicUser, 'id' | 'username' | 'fullName' | 'avatarUrl' | 'avatarTone'>;
  text: string;
  createdAt: string;
}

export interface PublicPost {
  id: string;
  author: Pick<PublicUser, 'id' | 'username' | 'fullName' | 'avatarUrl' | 'avatarTone' | 'role'> & {
    isFollowing?: boolean;
  };
  title: string;
  caption: string;
  imageUrl: string;
  artVariant: string;
  category: PostCategory;
  location: string;
  tags: string[];
  likesCount: number;
  isLiked: boolean;
  comments: PublicComment[];
  createdAt: string;
  updatedAt: string;
}

export interface PublicNotification {
  id: string;
  actor: Pick<PublicUser, 'id' | 'username' | 'fullName' | 'avatarUrl' | 'avatarTone'>;
  type: 'like' | 'comment' | 'follow';
  postId: string | null;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface CommunityStats {
  creators: number;
  stories: number;
  likes: number;
  comments: number;
}
