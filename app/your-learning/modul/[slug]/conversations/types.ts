export type CommentItem = {
  id: number
  parentId: number | null
  content: string
  createdAt: Date
  author: string
  role: string
  likes: number
  liked: boolean
}

export type Thread = CommentItem & { replies: CommentItem[] }
