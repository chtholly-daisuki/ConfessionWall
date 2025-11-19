export interface User {
  id: number;
  username: string;
  nickname: string;
  email: string;
  password: string;
  avatar?: string;
  font_size: number;
  theme_color: string;
  created_at: Date;
  updated_at: Date;
}

export interface Confession {
  id: number;
  user_id: number;
  content: string;
  is_anonymous: boolean;
  is_public: boolean;
  status: 'draft' | 'scheduled' | 'published';
  scheduled_time?: Date;
  view_count: number;
  like_count: number;
  comment_count: number;
  hotness_score: number;
  created_at: Date;
  updated_at: Date;
}

export interface Image {
  id: number;
  hash: string;
  filename: string;
  filepath: string;
  mimetype: string;
  size: number;
  created_at: Date;
}

export interface Comment {
  id: number;
  confession_id: number;
  user_id: number;
  parent_id?: number;
  content: string;
  created_at: Date;
  updated_at: Date;
}

export interface Like {
  id: number;
  confession_id: number;
  user_id: number;
  created_at: Date;
}

export interface Blacklist {
  id: number;
  user_id: number;
  blocked_user_id: number;
  created_at: Date;
}
