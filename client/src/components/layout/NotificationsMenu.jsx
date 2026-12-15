import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, ArrowRight } from 'lucide-react';
import { notificationApi } from '../../api/endpoints';
import { NOTIFICATION_META } from '../../utils/constants';
import { NOTIFICATION_ICONS } from '../../utils/icons';
import { formatRelative } from '../../utils/format';

export default function NotificationsMenu() {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState({ items: [], unreadCount: 0 });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const load = useCallback(async () => {
    try {
      const { data: res } = await notificationApi.list({ limit: 6 });
      setData(res.data);
    } catch (_err) {
      /* silent */
    }
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(load, 60000);
    return () => clearInterval(interval);
  }, [load]);

  useEffect(() => {
    if (open) load();
  }, [open, load]);

  const openItem = async (item) => {
    setOpen(false);
    if (!item.read) {
      try {
        await notificationApi.markRead(item.id || item._id);
      } catch (_err) {
        /* silent */
      }
      load();
    }
    if (item.link) navigate(item.link);
  };

  const markAll = async () => {
    try {
      await notificationApi.markAllRead();
      setData((current) => ({ items: current.items.map((n) => ({ ...n, read: true })), unreadCount: 0 }));
    } catch (_err) {
      /* silent */
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="btn-icon relative"
        aria-label={`Notifications${data.unreadCount ? `, ${data.unreadCount} unread` : ''}`}
        aria-expanded={open}
      >
        <Bell className="h-[18px] w-[18px]" />
        {data.unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-[#0a0f0b]">
            {data.unreadCount > 9 ? '9+' : data.unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="menu absolute right-0 top-12 z-50 w-[320px] max-w-[calc(100vw-2rem)] p-0">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <p className="font-display text-sm font-semibold text-ink">Notifications</p>
              {data.unreadCount > 0 && (
                <button type="button" onClick={markAll} className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand hover:underline">
                  <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                </button>
              )}
            </div>
            <div className="max-h-[360px] overflow-y-auto p-1.5">
              {data.items.length === 0 ? (
                <p className="px-3 py-8 text-center text-sm text-muted">You are all caught up.</p>
              ) : (
                data.items.map((item) => {
                  const Icon = NOTIFICATION_ICONS[item.type] || Bell;
                  const meta = NOTIFICATION_META[item.type] || NOTIFICATION_META.system;
                  return (
                    <button
                      key={item._id}
                      type="button"
                      onClick={() => openItem(item)}
                      className="menu-item items-start"
                    >
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: `${meta.color}18`, color: meta.color }}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`block truncate text-sm ${item.read ? 'font-medium text-muted' : 'font-semibold text-ink'}`}>{item.title}</span>
                        <span className="mt-0.5 block truncate text-xs text-muted">{item.message}</span>
                        <span className="mt-1 block text-[10px] text-muted">{formatRelative(item.createdAt)}</span>
                      </span>
                      {!item.read && <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />}
                    </button>
                  );
                })
              )}
            </div>
            <Link to="/notifications" onClick={() => setOpen(false)} className="flex items-center justify-center gap-1 border-t border-line px-4 py-3 text-xs font-semibold text-brand hover:bg-surface">
              View all notifications <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
