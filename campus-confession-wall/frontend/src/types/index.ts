export interface User {
  id: number
  username: string
  nickname: string
  email: string
  avatar?: string
  font_size: number
  theme_color: string
  created_at: string
}

export interface Confession {
  id: number
  user_id?: number
  content: string
  is_anonymous: boolean
  is_public: boolean
  status: 'draft' | 'scheduled' | 'published'
  scheduled_time?: string
  view_count: number
  like_count: number
  comment_count: number
  hotness_score: number
  created_at: string
  username?: string
  nickname?: string
  avatar?: string
  images?: string
}

export interface Comment {
  id: number
  confession_id: number
  user_id: number
  parent_id?: number
  content: string
  created_at: string
  username: string
  nickname: string
  avatar?: string
  replies?: Comment[]
}

export interface CreateConfessionData {
  content: string
  is_anonymous: boolean
  is_public: boolean
  scheduled_time?: string
  images?: File[]
}
