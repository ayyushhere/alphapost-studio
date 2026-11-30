export interface ToolItem {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: ToolCategory;
  categoryName: string;
  badge?: string;
  color: string;
  icon: string;
  features: string[];
  stats: { label: string; value: string }[];
  path: string;
  appRoute?: string;
}

export type ToolCategory =
  | 'community'
  | 'blogging'
  | 'social'
  | 'video'
  | 'pinterest'
  | 'seo'
  | 'utility';

export interface CommunityPost {
  id: string;
  title: string;
  author: {
    name: string;
    avatar?: string;
    accentColor?: string;
    badge?: string;
    tier?: string;
  };
  category: string;
  excerpt: string;
  content?: string;
  timestamp: string;
  repliesCount: number;
  likesCount: number;
  viewsCount: number;
  isPinned?: boolean;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  date: string;
  readTime: string;
  category: string;
  coverImage?: string;
  content: string;
}
