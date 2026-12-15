import { Link } from 'react-router-dom';
import { Heart, MessageCircle, Trash2, ArrowUpRight } from 'lucide-react';
import Avatar from '../ui/Avatar';
import { formatRelative } from '../../utils/format';

export default function PostCard({ post, currentUserId, onLike, onDelete, busy = false }) {
  const isOwner = post.author?.id && String(post.author.id) === String(currentUserId);

  return (
    <article className="card card-pad">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to={post.author ? `/u/${post.author.id}` : '/community'} aria-label={`View ${post.author?.name || 'member'} profile`}>
            <Avatar src={post.author?.avatar} name={post.author?.name} size="sm" />
          </Link>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">
              {post.author ? (
                <Link to={`/u/${post.author.id}`} className="hover:text-brand">{post.author.name}</Link>
              ) : 'PulseFit member'}
            </p>
            <p className="text-[11px] text-muted">
              @{post.author?.username || 'member'} · {formatRelative(post.createdAt)}
            </p>
          </div>
        </div>
        {isOwner && onDelete && (
          <button type="button" onClick={() => onDelete(post)} className="btn-icon h-8 w-8 hover:border-rose-500/40 hover:text-rose-400" aria-label="Delete post">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <Link to={`/community/${post.id}`} className="group mt-4 block">
        <h3 className="font-display text-lg font-semibold leading-snug text-ink transition group-hover:text-brand">{post.title}</h3>
        <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm leading-relaxed text-muted">{post.body}</p>
      </Link>

      {post.tags?.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {post.tags.map((tag) => (
            <Link key={tag} to={`/community?tag=${encodeURIComponent(tag)}`} className="chip px-2 py-0.5 text-[10px]">#{tag}</Link>
          ))}
        </div>
      )}

      <div className="mt-4 flex items-center gap-4 border-t border-line pt-3">
        <button
          type="button"
          onClick={() => onLike?.(post)}
          disabled={busy}
          className={`inline-flex items-center gap-1.5 text-xs font-semibold transition disabled:opacity-50 ${
            post.likedByMe ? 'text-rose' : 'text-muted hover:text-ink'
          }`}
          aria-pressed={post.likedByMe}
          aria-label={post.likedByMe ? 'Unlike post' : 'Like post'}
        >
          <Heart className={`h-4 w-4 ${post.likedByMe ? 'fill-current' : ''}`} />
          {post.likeCount || 0}
        </button>
        <Link to={`/community/${post.id}`} className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-ink">
          <MessageCircle className="h-4 w-4" /> {post.replyCount || 0} {post.replyCount === 1 ? 'reply' : 'replies'}
        </Link>
        <Link to={`/community/${post.id}`} className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-brand hover:underline">
          Read more <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
