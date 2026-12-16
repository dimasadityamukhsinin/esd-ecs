import { AiFillLike, AiOutlineLike } from "react-icons/ai"
import { BsReply } from "react-icons/bs"
import ConfirmButton from "@/components/atoms/confirm-button"
import type { SettingData } from "@/types"
import ModulShell, { type SectionLink } from "../components/modul-shell"
import { deleteComment, toggleLike } from "./actions"
import CommentForm from "./comment-form"
import type { CommentItem, Thread } from "./types"

const date = (value: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(value)

const Avatar = ({ name }: { name: string }) => (
  <span
    aria-hidden
    className="flex size-10 shrink-0 items-center justify-center bg-blue-800 font-medium text-white"
  >
    {name.charAt(0).toUpperCase()}
  </span>
)

const Comment = ({ slug, item }: { slug: string; item: CommentItem }) => (
  <div className="flex gap-4">
    <Avatar name={item.author} />
    <div className="flex w-full flex-col gap-2">
      <div className="flex justify-between gap-4">
        <span className="font-medium">
          {item.author}
          {item.role === "lecturer" && (
            <span className="ml-2 bg-blue-50 px-1.5 py-0.5 text-xs text-blue-800">
              Lecturer
            </span>
          )}
        </span>
        <time className="text-gray-500" dateTime={item.createdAt.toISOString()}>
          {date(item.createdAt)}
        </time>
      </div>
      <p className="whitespace-pre-line">{item.content}</p>
      <div className="flex items-center gap-8">
        <form action={toggleLike.bind(null, slug)}>
          <input type="hidden" name="commentId" value={item.id} />
          <button
            type="submit"
            aria-pressed={item.liked}
            className="flex items-center gap-1 text-blue-800"
          >
            {item.liked ? (
              <AiFillLike size={20} aria-hidden />
            ) : (
              <AiOutlineLike size={20} aria-hidden />
            )}
            {item.liked ? "Liked" : "Like"} {item.likes || ""}
          </button>
        </form>
        {item.canDelete && (
          <form action={deleteComment.bind(null, slug)}>
            <input type="hidden" name="commentId" value={item.id} />
            <ConfirmButton message="Delete this comment and its replies?">
              Delete
            </ConfirmButton>
          </form>
        )}
      </div>
    </div>
  </div>
)

interface ConversationsPageProps {
  settingAPI: SettingData | null
  slug: string
  title: string
  sections: SectionLink[]
  userName: string
  threads: Thread[]
}

const ConversationsPage = ({
  settingAPI,
  slug,
  title,
  sections,
  userName,
  threads,
}: ConversationsPageProps) => (
  <ModulShell
    settingAPI={settingAPI}
    slug={slug}
    title={title}
    sections={sections}
    active="conversations"
  >
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-10 px-4 py-8 md:px-8">
      <h1 className="border-b pb-2 text-xl font-medium">Comments</h1>
      <div className="flex gap-4">
        <Avatar name={userName} />
        <div className="flex w-full flex-col gap-2">
          <span className="font-medium">{userName}</span>
          <CommentForm slug={slug} label="Write a comment" />
        </div>
      </div>
      {!threads.length && (
        <p className="text-gray-500">
          No comments yet. Start the conversation.
        </p>
      )}
      {threads.map((thread) => (
        <div key={thread.id} className="flex flex-col gap-5 border-b pb-6">
          <Comment slug={slug} item={thread} />
          <div className="flex flex-col gap-5 pl-14">
            {thread.replies.map((reply) => (
              <Comment key={reply.id} slug={slug} item={reply} />
            ))}
            <details>
              <summary className="flex w-fit cursor-pointer list-none items-center gap-1 text-blue-800">
                <BsReply size={20} aria-hidden />
                Reply
              </summary>
              <div className="mt-3">
                <CommentForm
                  slug={slug}
                  parentId={thread.id}
                  label={`Reply to ${thread.author}`}
                />
              </div>
            </details>
          </div>
        </div>
      ))}
    </div>
  </ModulShell>
)

export default ConversationsPage
