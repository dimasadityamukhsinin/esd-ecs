export type CommentItem = {
  id: number
  parentId: number | null
  content: string
  createdAt: Date
  author: string
  role: string
  likes: number
  liked: boolean
  /** The viewer wrote it, or is a lecturer. */
  canDelete: boolean
}

export type Thread = CommentItem & { replies: CommentItem[] }
