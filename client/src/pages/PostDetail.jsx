import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  MessageCircle,
  Send,
  Trash2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import Avatar from '../components/ui/Avatar';
import EmptyState from '../components/ui/EmptyState';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { Skeleton } from '../components/ui/Skeleton';
import { communityApi } from '../api/endpoints';
import { apiError } from '../api';
import { useAuth } from '../context/AuthContext';
import { usePageTitle } from '../hooks/usePageTitle';
import { formatDateTime, formatRelative } from '../utils/format';

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reply, setReply] = useState('');
  const [replying, setReplying] = useState(false);
  const [liking, setLiking] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deletePostOpen, setDeletePostOpen] = useState(false);

  usePageTitle(post?.title || 'Post');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await communityApi.get(id);
      setPost(data.data.post);
    } catch (err) {
      setError(apiError(err, 'Could not load this post.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleLike = async () => {
    if (!post || liking) return;
    setLiking(true);
    const previous = post;
    setPost((current) => ({
      ...current,
      likedByMe: !current.likedByMe,
      likeCount: current.likeCount + (current.likedByMe ? -1 : 1),
    }));
    try {
      await communityApi.toggleLike(post.id);
    } catch (err) {
      setPost(previous);
      toast.error(apiError(err, 'Could not update like.'));
    } finally {
      setLiking(false);
    }
  };

  const submitReply = async (event) => {
    event.preventDefault();
    if (!reply.trim() || replying) return;
    setReplying(true);
    try {
      const { data } = await communityApi.addReply(post.id, reply.trim());
      setPost(data.data.post);
      setReply('');
      toast.success('Reply posted.');
    } catch (err) {
      toast.error(apiError(err, 'Could not post your reply.'));
    } finally {
      setReplying(false);
    }
  };

  const confirmDeleteReply = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await communityApi.removeReply(post.id, deleteTarget.id);
      setPost((current) => ({
        ...current,
        replies: current.replies.filter((item) => item.id !== deleteTarget.id),
        replyCount: Math.max(0, current.replyCount - 1),
      }));
      toast.success('Reply deleted.');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(apiError(err, 'Could not delete reply.'));
    } finally {
      setDeleting(false);
    }
  };

  const deletePost = async () => {
    setDeleting(true);
    try {
      await communityApi.remove(post.id);
      toast.success('Post deleted.');
      navigate('/community');
    } catch (err) {
      toast.error(apiError(err, 'Could not delete post.'));
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Skeleton className="h-8 w-24" />
        <div className="card card-pad space-y-4">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="card card-pad mx-auto max-w-2xl py-16 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-400">
          <RefreshCw className="h-5 w-5" />
        </span>
        <p className="mt-4 font-display font-semibold text-ink">{error || 'Post not found'}</p>
        <p className="mt-1 text-sm text-muted">It may have been deleted by its author.</p>
        <div className="mt-6 flex justify-center gap-2">
          <Button as={Link} to="/community" variant="secondary" icon={ArrowLeft}>Back to community</Button>
          <Button onClick={load} icon={RefreshCw}>Try again</Button>
        </div>
      </div>
    );
  }

  const isPostAuthor = String(post.author?.id) === String(user?.id);
  const canDeletePost = isPostAuthor || user?.role === 'admin';

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link to="/community" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to community
      </Link>

      <article className="card card-pad">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link to={post.author ? `/u/${post.author.id}` : '/community'}>
              <Avatar src={post.author?.avatar} name={post.author?.name} size="md" />
            </Link>
            <div>
              <Link to={post.author ? `/u/${post.author.id}` : '/community'} className="text-sm font-semibold text-ink hover:text-brand">
                {post.author?.name || 'PulseFit member'}
              </Link>
              <p className="text-[11px] text-muted">@{post.author?.username || 'member'} · {formatDateTime(post.createdAt)}</p>
            </div>
          </div>
          {canDeletePost && (
            <button type="button" onClick={() => setDeletePostOpen(true)} className="btn-icon h-8 w-8 hover:border-rose-500/40 hover:text-rose-400" aria-label="Delete post">
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <h1 className="mt-5 font-display text-2xl font-bold leading-tight tracking-tight text-ink">{post.title}</h1>
        <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted">{post.body}</div>

        {post.tags?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {post.tags.map((tag) => (
              <Link key={tag} to={`/community?tag=${encodeURIComponent(tag)}`} className="chip px-2 py-0.5 text-[10px]">#{tag}</Link>
            ))}
          </div>
        )}

        <div className="mt-5 flex items-center gap-4 border-t border-line pt-4">
          <button
            type="button"
            onClick={toggleLike}
            disabled={liking}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
              post.likedByMe ? 'bg-rose/10 text-rose' : 'text-muted hover:bg-elevated hover:text-ink'
            }`}
            aria-pressed={post.likedByMe}
          >
            <Heart className={`h-4 w-4 ${post.likedByMe ? 'fill-current' : ''}`} />
            {post.likeCount} {post.likeCount === 1 ? 'like' : 'likes'}
          </button>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted">
            <MessageCircle className="h-4 w-4" /> {post.replyCount} {post.replyCount === 1 ? 'reply' : 'replies'}
          </span>
        </div>
      </article>

      <section className="card card-pad">
        <h2 className="section-title text-base">Replies</h2>
        {post.replies.length === 0 ? (
          <EmptyState
            compact
            icon={MessageCircle}
            title="No replies yet"
            description="Be the first to respond. A thoughtful reply can change someone’s day."
            className="mt-4 border-0"
          />
        ) : (
          <div className="mt-4 space-y-3">
            {post.replies.map((item) => {
              const canDelete = String(item.author?.id) === String(user?.id) || isPostAuthor || user?.role === 'admin';
              return (
                <div key={item.id} className="flex gap-3 rounded-xl border border-line bg-elevated p-3.5">
                  <Link to={item.author?.id ? `/u/${item.author.id}` : '/community'}>
                    <Avatar src={item.author?.avatar} name={item.author?.name} size="sm" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-ink">
                        {item.author?.name || 'Member'}{' '}
                        <span className="font-normal text-muted">· {formatRelative(item.createdAt)}</span>
                      </p>
                      {canDelete && (
                        <button type="button" onClick={() => setDeleteTarget(item)} className="text-muted transition hover:text-rose-400" aria-label="Delete reply">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-muted">{item.body}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <form onSubmit={submitReply} className="mt-5 border-t border-line pt-4">
          <label htmlFor="reply" className="label flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-brand" /> Add your reply
          </label>
          <div className="flex items-end gap-2">
            <textarea
              id="reply"
              rows={3}
              value={reply}
              onChange={(event) => setReply(event.target.value)}
              placeholder="Share encouragement, experience or a useful question…"
              className="input resize-none"
              maxLength={1500}
            />
            <Button type="submit" loading={replying} disabled={!reply.trim()} icon={Send} className="mb-0.5 shrink-0">
              Reply
            </Button>
          </div>
          <p className="mt-1.5 flex items-center gap-1 text-[10px] text-muted">
            <ShieldCheck className="h-3 w-3" /> Keep it constructive. {1500 - reply.length} characters left.
          </p>
        </form>
      </section>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteReply}
        loading={deleting}
        title="Delete this reply?"
        description="This reply will be permanently removed from the thread."
        confirmLabel="Delete reply"
      />

      <ConfirmDialog
        open={deletePostOpen}
        onClose={() => setDeletePostOpen(false)}
        onConfirm={deletePost}
        loading={deleting}
        title="Delete this post?"
        description={`“${post.title}” and all of its replies will be permanently removed.`}
        confirmLabel="Delete post"
      />
    </div>
  );
}
