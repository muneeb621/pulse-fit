import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  BellOff,
  CheckCheck,
  Loader2,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import Tabs from '../components/ui/Tabs';
import EmptyState from '../components/ui/EmptyState';
import { CardSkeleton } from '../components/ui/Skeleton';
import { notificationApi } from '../api/endpoints';
import { apiError } from '../api';
import { NOTIFICATION_META } from '../utils/constants';
import { NOTIFICATION_ICONS } from '../utils/icons';
import { formatRelative } from '../utils/format';
import { usePageTitle } from '../hooks/usePageTitle';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'unread', label: 'Unread' },
];

export default function Notifications() {
  usePageTitle('Notifications');
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState('all');
  const [meta, setMeta] = useState({ page: 1, hasNext: false, total: 0 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    async (targetPage = 1, append = false) => {
      if (append) setLoadingMore(true);
      else setLoading(true);
      setError('');
      try {
        const { data } = await notificationApi.list({
          page: targetPage,
          limit: 20,
          unread: filter === 'unread' ? 'true' : undefined,
        });
        setItems((current) => (append ? [...current, ...data.data.items] : data.data.items));
        setUnreadCount(data.data.unreadCount);
        setMeta(data.meta || { page: 1, hasNext: false, total: data.data.items.length });
        setPage(targetPage);
      } catch (err) {
        setError(apiError(err, 'Could not load notifications.'));
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [filter]
  );

  useEffect(() => {
    load(1, false);
  }, [load]);

  const markAll = async () => {
    setBusy(true);
    try {
      await notificationApi.markAllRead();
      setItems((current) => current.map((item) => ({ ...item, read: true })));
      setUnreadCount(0);
      toast.success('All notifications marked as read.');
    } catch (err) {
      toast.error(apiError(err, 'Could not mark notifications as read.'));
    } finally {
      setBusy(false);
    }
  };

  const openItem = async (item) => {
    if (!item.read) {
      setItems((current) => current.map((entry) => (entry._id === item._id ? { ...entry, read: true } : entry)));
      setUnreadCount((current) => Math.max(0, current - 1));
      try {
        await notificationApi.markRead(item._id);
      } catch (_err) {
        /* silent */
      }
    }
    if (item.link) navigate(item.link);
  };

  const removeItem = async (event, item) => {
    event.stopPropagation();
    try {
      await notificationApi.remove(item._id);
      setItems((current) => current.filter((entry) => entry._id !== item._id));
      if (!item.read) setUnreadCount((current) => Math.max(0, current - 1));
      toast.success('Notification removed.');
    } catch (err) {
      toast.error(apiError(err, 'Could not remove notification.'));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Stay in the loop"
        title="Notifications"
        description="Milestones, replies, new followers and nudges — all in one quiet place."
        actions={
          unreadCount > 0 ? (
            <Button variant="secondary" icon={CheckCheck} loading={busy} onClick={markAll}>
              Mark all read
            </Button>
          ) : undefined
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs items={FILTERS} value={filter} onChange={setFilter} />
        <p className="text-xs text-muted">
          {unreadCount > 0 ? `${unreadCount} unread` : 'You are all caught up'} · {meta.total} total
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => <CardSkeleton key={index} rows={1} />)}
        </div>
      ) : error ? (
        <div className="card card-pad py-12 text-center">
          <p className="font-medium text-ink">{error}</p>
          <Button className="mt-4" variant="secondary" icon={RefreshCw} onClick={() => load(1, false)}>Try again</Button>
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={filter === 'unread' ? BellOff : Bell}
          title={filter === 'unread' ? 'No unread notifications' : 'Nothing here yet'}
          description={
            filter === 'unread'
              ? 'You have read everything. New activity will appear here.'
              : 'When you log milestones, get replies or gain followers, you will see it here.'
          }
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="divide-y divide-line">
            {items.map((item) => {
              const Icon = NOTIFICATION_ICONS[item.type] || Bell;
              const metaInfo = NOTIFICATION_META[item.type] || NOTIFICATION_META.system;
              return (
                <button
                  key={item._id}
                  type="button"
                  onClick={() => openItem(item)}
                  className={`group flex w-full items-start gap-3 px-4 py-4 text-left transition hover:bg-elevated/60 sm:px-5 ${
                    item.read ? '' : 'bg-brand/[0.03]'
                  }`}
                >
                  <span
                    className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                    style={{ backgroundColor: `${metaInfo.color}18`, color: metaInfo.color }}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className={`truncate text-sm ${item.read ? 'font-medium text-muted' : 'font-semibold text-ink'}`}>{item.title}</p>
                      {!item.read && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />}
                    </div>
                    <p className="mt-0.5 text-sm leading-relaxed text-muted">{item.message}</p>
                    <p className="mt-1 text-[10px] text-muted">{formatRelative(item.createdAt)}</p>
                  </div>
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(event) => removeItem(event, item)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        removeItem(event, item);
                      }
                    }}
                    className="mt-1 rounded-lg p-1.5 text-muted opacity-0 transition hover:bg-surface hover:text-rose-400 focus:opacity-100 group-hover:opacity-100"
                    aria-label="Delete notification"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {meta.hasNext && (
        <div className="flex justify-center">
          <Button variant="secondary" loading={loadingMore} icon={Loader2} onClick={() => load(page + 1, true)}>
            Load older notifications
          </Button>
        </div>
      )}
    </div>
  );
}
