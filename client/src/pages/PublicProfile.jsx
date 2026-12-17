import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  CalendarDays,
  Dumbbell,
  Lock,
  MapPin,
  MessageCircle,
  Pencil,
  RefreshCw,
  Scale,
  Settings,
  Sparkles,
  Target,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../components/ui/Button';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import { CardSkeleton, Skeleton } from '../components/ui/Skeleton';
import { TrendArea } from '../components/charts/Charts';
import { communityApi, userApi } from '../api/endpoints';
import { apiError } from '../api';
import { useAuth } from '../context/AuthContext';
import { usePageTitle } from '../hooks/usePageTitle';
import { ACTIVITY_LEVELS, CATEGORY_META, FITNESS_GOALS } from '../utils/constants';
import { CATEGORY_ICONS } from '../utils/icons';
import { formatDate, formatDuration, formatNumber, formatRelative } from '../utils/format';

export default function PublicProfile() {
  const { id } = useParams();
  const { user: me, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [following, setFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [followBusy, setFollowBusy] = useState(false);

  usePageTitle(profile?.user?.name || 'Profile');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await userApi.publicProfile(id);
      const payload = data.data;
      setProfile(payload);
      setFollowing(payload.isFollowing);
      setFollowersCount(payload.stats.followers);
      try {
        const postsRes = await communityApi.list({ author: id, limit: 6 });
        setPosts(postsRes.data.data.items);
      } catch (_err) {
        setPosts([]);
      }
    } catch (err) {
      setError(apiError(err, 'Could not load this profile.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleFollow = async () => {
    if (followBusy || !profile) return;
    setFollowBusy(true);
    const next = !following;
    setFollowing(next);
    setFollowersCount((current) => Math.max(0, current + (next ? 1 : -1)));
    try {
      if (next) await userApi.follow(profile.user.id);
      else await userApi.unfollow(profile.user.id);
      toast.success(next ? `Now following ${profile.user.name}.` : `Unfollowed ${profile.user.name}.`);
      if (next) updateUser((current) => current);
    } catch (err) {
      setFollowing(!next);
      setFollowersCount((current) => Math.max(0, current + (next ? -1 : 1)));
      toast.error(apiError(err, 'Could not update follow status.'));
    } finally {
      setFollowBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-28" />
        <div className="card overflow-hidden">
          <Skeleton className="h-36 w-full rounded-none" />
          <div className="card-pad space-y-4">
            <Skeleton className="h-16 w-16 rounded-full" />
            <Skeleton className="h-6 w-52" />
            <Skeleton className="h-4 w-full max-w-md" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <CardSkeleton rows={3} />
          <CardSkeleton rows={3} />
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="card card-pad mx-auto max-w-2xl py-16 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet/10 text-violet">
          <Lock className="h-5 w-5" />
        </span>
        <p className="mt-4 font-display font-semibold text-ink">{error || 'Profile unavailable'}</p>
        <p className="mt-1 text-sm text-muted">This profile may be private, or the member may have left PulseFit.</p>
        <div className="mt-6 flex justify-center gap-2">
          <Button as={Link} to="/community" variant="secondary" icon={ArrowLeft}>Back to community</Button>
          <Button onClick={load} icon={RefreshCw}>Try again</Button>
        </div>
      </div>
    );
  }

  const person = profile.user;
  const isSelf = profile.isSelf || String(person.id) === String(me?.id);
  const goal = FITNESS_GOALS.find((item) => item.value === person.fitnessGoal);
  const activity = ACTIVITY_LEVELS.find((item) => item.value === person.activityLevel);

  return (
    <div className="space-y-5">
      <Link to="/community" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to community
      </Link>

      <section className="card overflow-hidden">
        <div className="relative h-32 bg-hero-glow sm:h-44">
          <div className="absolute inset-0 grid-bg opacity-50" aria-hidden="true" />
          <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-brand/10 blur-3xl" aria-hidden="true" />
        </div>

        <div className="px-5 pb-5 sm:px-6">
          <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <Avatar src={person.avatar} name={person.name} size="xl" ring className="bg-surface" />
              <div className="pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-2xl font-bold tracking-tight text-ink">{person.name}</h1>
                  {isSelf && <Badge color="#c8f751">You</Badge>}
                </div>
                <p className="text-sm text-muted">@{person.username}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isSelf ? (
                <>
                  <Button as={Link} to="/settings" variant="secondary" size="sm" icon={Settings}>Edit profile</Button>
                  <Button as={Link} to="/dashboard" size="sm" icon={Pencil}>Dashboard</Button>
                </>
              ) : (
                <Button
                  size="sm"
                  variant={following ? 'secondary' : 'primary'}
                  icon={following ? UserCheck : UserPlus}
                  loading={followBusy}
                  onClick={toggleFollow}
                >
                  {following ? 'Following' : 'Follow'}
                </Button>
              )}
            </div>
          </div>

          {person.bio && <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">{person.bio}</p>}

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-muted">
            {goal && (
              <span className="inline-flex items-center gap-1.5">
                <Target className="h-3.5 w-3.5 text-brand" /> {goal.label}
              </span>
            )}
            {activity && (
              <span className="inline-flex items-center gap-1.5">
                <Activity className="h-3.5 w-3.5 text-aqua" /> {activity.label} activity
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5" /> Joined {formatDate(person.createdAt, 'MMM yyyy')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" /> PulseFit community
            </span>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              ['Workouts', profile.stats.workouts, Dumbbell],
              ['Posts', profile.stats.posts, MessageCircle],
              ['Followers', followersCount, Users],
              ['Following', profile.stats.following, UserCheck],
            ].map(([label, value, Icon]) => (
              <div key={label} className="rounded-xl border border-line bg-elevated p-3 text-center">
                <Icon className="mx-auto h-4 w-4 text-brand" />
                <p className="mt-1.5 font-display text-lg font-bold text-ink">{formatNumber(value)}</p>
                <p className="text-[10px] uppercase tracking-wide text-muted">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="card card-pad lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="section-title text-base">Shared progress</h2>
              <p className="mt-0.5 text-xs text-muted">
                {profile.progressSeries?.length ? 'Weight trend over the last 90 days' : 'Progress sharing is private'}
              </p>
            </div>
            <Scale className="h-4 w-4 text-aqua" />
          </div>
          {profile.progressSeries?.length ? (
            <div className="mt-4">
              <TrendArea
                data={profile.progressSeries.map((point) => ({
                  label: formatDate(point.date, 'MMM d'),
                  weightKg: point.weightKg,
                }))}
                xKey="label"
                height={240}
                series={[{ key: 'weightKg', name: 'Weight', color: '#3de1b0' }]}
                valueFormatter={(value) => `${value} kg`}
              />
            </div>
          ) : (
            <EmptyState
              compact
              icon={Lock}
              title="Private by choice"
              description="This member has not shared their body progress with the community."
              className="mt-4 border-0"
            />
          )}

          {profile.latestProgress?.weightKg && (
            <div className="mt-4 flex items-center gap-4 rounded-xl border border-line bg-elevated p-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-aqua/10 text-aqua"><Scale className="h-5 w-5" /></span>
              <div>
                <p className="text-[10px] uppercase tracking-wide text-muted">Latest check-in</p>
                <p className="font-display text-lg font-bold text-ink">
                  {profile.latestProgress.weightKg} kg
                  {profile.latestProgress.bodyFatPct ? <span className="ml-2 text-xs font-medium text-muted">{profile.latestProgress.bodyFatPct}% body fat</span> : null}
                </p>
              </div>
              <span className="ml-auto text-[11px] text-muted">{formatDate(profile.latestProgress.date, 'MMM d')}</span>
            </div>
          )}
        </div>

        <div className="card card-pad">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="section-title text-base">Recent training</h2>
              <p className="mt-0.5 text-xs text-muted">Latest logged sessions</p>
            </div>
            <Dumbbell className="h-4 w-4 text-brand" />
          </div>
          {profile.recentWorkouts.length === 0 ? (
            <EmptyState compact icon={Dumbbell} title="No workouts yet" description="Their training log is still empty." className="mt-4 border-0" />
          ) : (
            <ul className="mt-4 space-y-2">
              {profile.recentWorkouts.map((workout) => {
                const meta = CATEGORY_META[workout.category] || CATEGORY_META.other;
                const Icon = CATEGORY_ICONS[workout.category] || Dumbbell;
                return (
                  <li key={workout._id} className="flex items-center gap-2.5 rounded-xl border border-line bg-elevated p-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: `${meta.color}18`, color: meta.color }}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">{workout.title}</p>
                      <p className="text-[10px] text-muted">{formatDate(workout.performedAt, 'MMM d')} · {formatDuration(workout.durationMin)}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <div className="card card-pad">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="section-title text-base">Community posts</h2>
            <p className="mt-0.5 text-xs text-muted">What {person.name.split(' ')[0]} has been sharing</p>
          </div>
          <Sparkles className="h-4 w-4 text-violet" />
        </div>

        {posts.length === 0 ? (
          <EmptyState compact icon={MessageCircle} title="No posts yet" description="When they share an update, it will show up here." className="mt-4 border-0" />
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {posts.map((post) => (
              <Link key={post.id} to={`/community/${post.id}`} className="group rounded-xl border border-line bg-elevated p-4 transition hover:border-brand/30">
                <p className="line-clamp-2 font-display text-sm font-semibold text-ink transition group-hover:text-brand">{post.title}</p>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">{post.body}</p>
                <div className="mt-3 flex items-center gap-3 text-[10px] text-muted">
                  <span>{formatRelative(post.createdAt)}</span>
                  <span>·</span>
                  <span>{post.likeCount} likes</span>
                  <span>·</span>
                  <span>{post.replyCount} replies</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
