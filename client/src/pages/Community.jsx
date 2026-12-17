import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Hash,
  Loader2,
  MessageSquarePlus,
  MessagesSquare,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import Tabs from '../components/ui/Tabs';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Avatar from '../components/ui/Avatar';
import { CardSkeleton } from '../components/ui/Skeleton';
import { Input } from '../components/ui/Input';
import PostCard from '../components/community/PostCard';
import PostComposer from '../components/community/PostComposer';
import { communityApi, userApi } from '../api/endpoints';
import { apiError } from '../api';
import { useAuth } from '../context/AuthContext';
import { useDebounce } from '../hooks/useDebounce';
import { usePageTitle } from '../hooks/usePageTitle';
import { FITNESS_GOALS } from '../utils/constants';

const SORTS = [
  { value: 'latest', label: 'Latest' },
  { value: 'popular', label: 'Popular' },
];

export default function Community() {
  usePageTitle('Community');
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [posts, setPosts] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0, hasNext: false });
  const [sort, setSort] = useState('latest');
  const [tag, setTag] = useState(searchParams.get('tag') || '');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [composerOpen, setComposerOpen] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [suggested, setSuggested] = useState([]);
  const [followingId, setFollowingId] = useState(null);
  const debouncedQ = useDebounce(q, 350);

  const load = useCallback(
    async (targetPage = 1, append = false) => {
      if (append) setLoadingMore(true);
      else setLoading(true);
      setError('');
      try {
        const { data } = await communityApi.list({
          page: targetPage,
          limit: 8,
          sort,
          tag: tag || undefined,
          q: debouncedQ || undefined,
        });
        setPosts((current) => (append ? [...current, ...data.data.items] : data.data.items));
        setMeta(data.meta || { page: 1, pages: 1, total: data.data.items.length, hasNext: false });
        setPage(targetPage);
      } catch (err) {
        setError(apiError(err, 'Could not load the community feed.'));
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [sort, tag, debouncedQ]
  );

  useEffect(() => {
    load(1, false);
  }, [load]);

  useEffect(() => {
    userApi
      .suggested()
      .then(({ data }) => setSuggested(data.data.users))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const nextTag = searchParams.get('tag') || '';
    setTag(nextTag);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const popularTags = useMemo(() => {
    const counts = new Map();
    posts.forEach((post) => {
      (post.tags || []).forEach((item) => counts.set(item, (counts.get(item) || 0) + 1));
    });
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [posts]);

  const selectTag = (value) => {
    setTag(value);
    const next = new URLSearchParams(searchParams);
    if (value) next.set('tag', value);
    else next.delete('tag');
    setSearchParams(next, { replace: true });
  };

  const handleLike = async (post) => {
    setBusyId(post.id);
    setPosts((current) =>
      current.map((item) =>
        item.id === post.id
          ? {
              ...item,
              likedByMe: !item.likedByMe,
              likeCount: item.likeCount + (item.likedByMe ? -1 : 1),
            }
          : item
      )
    );
    try {
      await communityApi.toggleLike(post.id);
    } catch (err) {
      setPosts((current) =>
        current.map((item) =>
          item.id === post.id
            ? { ...item, likedByMe: post.likedByMe, likeCount: post.likeCount }
            : item
        )
      );
      toast.error(apiError(err, 'Could not update like.'));
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await communityApi.remove(deleteTarget.id);
      setPosts((current) => current.filter((post) => post.id !== deleteTarget.id));
      setMeta((current) => ({ ...current, total: Math.max(0, current.total - 1) }));
      toast.success('Post deleted.');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(apiError(err, 'Could not delete post.'));
    } finally {
      setDeleting(false);
    }
  };

  const followUser = async (person) => {
    setFollowingId(person.id);
    try {
      await userApi.follow(person.id);
      toast.success(`Now following ${person.name}.`);
      setSuggested((current) => current.filter((item) => item.id !== person.id));
    } catch (err) {
      toast.error(apiError(err, 'Could not follow this member.'));
    } finally {
      setFollowingId(null);
    }
  };

  const onCreated = (post) => {
    setPosts((current) => [post, ...current]);
    setMeta((current) => ({ ...current, total: current.total + 1 }));
  };

  const goalLabel = (value) => FITNESS_GOALS.find((goal) => goal.value === value)?.label;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Better together"
        title="Community"
        description="Share what is working, ask what is not, and cheer on people doing the work."
        actions={<Button icon={MessageSquarePlus} onClick={() => setComposerOpen(true)}>New post</Button>}
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <div className="card card-pad">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Tabs items={SORTS} value={sort} onChange={setSort} />
              <div className="flex items-center gap-2">
                <div className="relative flex-1 sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    value={q}
                    onChange={(event) => setQ(event.target.value)}
                    placeholder="Search posts…"
                    className="input py-2 pl-9 text-sm"
                    aria-label="Search community posts"
                  />
                </div>
                {tag && (
                  <button type="button" onClick={() => selectTag('')} className="chip shrink-0 border-brand/40 text-brand">
                    <Hash className="h-3 w-3" /> {tag} <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>

            {popularTags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5 border-t border-line pt-3">
                <span className="mr-1 self-center text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">Trending</span>
                {popularTags.map(([name, count]) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => selectTag(name === tag ? '' : name)}
                    className={`chip px-2 py-0.5 text-[10px] ${tag === name ? 'border-brand/40 text-brand' : ''}`}
                  >
                    #{name} <span className="text-muted">{count}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, index) => <CardSkeleton key={index} rows={3} />)}
            </div>
          ) : error ? (
            <div className="card card-pad py-12 text-center">
              <p className="font-medium text-ink">{error}</p>
              <Button className="mt-4" variant="secondary" icon={RefreshCw} onClick={() => load(1, false)}>Try again</Button>
            </div>
          ) : posts.length === 0 ? (
            <EmptyState
              icon={MessagesSquare}
              title={tag || q ? 'No posts match that search' : 'Be the first to share'}
              description={
                tag || q
                  ? 'Try a different keyword or tag — or start a conversation yourself.'
                  : 'Post a win, a question or a lesson. The community grows one honest update at a time.'
              }
              actionLabel={tag || q ? 'Clear filters' : 'Write the first post'}
              onAction={tag || q ? () => { selectTag(''); setQ(''); } : () => setComposerOpen(true)}
            />
          ) : (
            <>
              <div className="space-y-4">
                {posts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    currentUserId={user?.id}
                    onLike={handleLike}
                    onDelete={setDeleteTarget}
                    busy={busyId === post.id}
                  />
                ))}
              </div>

              {meta.hasNext && (
                <div className="flex justify-center">
                  <Button variant="secondary" onClick={() => load(page + 1, true)} loading={loadingMore} icon={Loader2}>
                    Load more posts
                  </Button>
                </div>
              )}
              <p className="text-center text-[11px] text-muted">
                Showing {posts.length} of {meta.total} posts
              </p>
            </>
          )}
        </div>

        <aside className="space-y-4">
          <div className="card card-pad">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-aqua/10 text-aqua"><Users className="h-4 w-4" /></span>
              <div>
                <h2 className="section-title text-sm">People to follow</h2>
                <p className="text-[11px] text-muted">Accountability starts here</p>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              {suggested.length === 0 ? (
                <p className="rounded-xl border border-dashed border-line px-3 py-5 text-center text-xs text-muted">
                  You are following everyone in the demo. Invite a friend!
                </p>
              ) : (
                suggested.map((person) => (
                  <div key={person.id} className="flex items-center gap-2.5 rounded-xl border border-line bg-elevated p-2.5">
                    <Link to={`/u/${person.id}`}>
                      <Avatar src={person.avatar} name={person.name} size="sm" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link to={`/u/${person.id}`} className="block truncate text-sm font-medium text-ink hover:text-brand">{person.name}</Link>
                      <p className="truncate text-[10px] text-muted">
                        {goalLabel(person.fitnessGoal) || `@${person.username}`} · {person.followersCount} followers
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => followUser(person)}
                      disabled={followingId === person.id}
                      className="btn-icon h-8 w-8 shrink-0 text-brand hover:border-brand/40 disabled:opacity-50"
                      aria-label={`Follow ${person.name}`}
                    >
                      <UserPlus className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="card card-pad">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/10 text-brand"><Sparkles className="h-4 w-4" /></span>
              <h2 className="section-title text-sm">House rules</h2>
            </div>
            <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-muted">
              {[
                'Be generous. Everyone starts somewhere.',
                'No medical advice — share experience, not prescriptions.',
                'Celebrate process, not just outcomes.',
                'Keep it kind. Progress is personal.',
              ].map((rule) => (
                <li key={rule} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand/70" />
                  {rule}
                </li>
              ))}
            </ul>
          </div>

          <div className="card card-pad">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="section-title text-sm">Your next post</h2>
                <p className="mt-0.5 text-[11px] text-muted">Small update, real accountability.</p>
              </div>
              <Badge color="#c8f751" dot>Free</Badge>
            </div>
            <Button className="mt-4 w-full" size="sm" icon={Plus} onClick={() => setComposerOpen(true)}>
              Share something
            </Button>
          </div>
        </aside>
      </div>

      <PostComposer open={composerOpen} onClose={() => setComposerOpen(false)} onCreated={onCreated} />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete this post?"
        description={deleteTarget ? `“${deleteTarget.title}” and all of its replies will be permanently removed.` : ''}
        confirmLabel="Delete post"
      />
    </div>
  );
}
