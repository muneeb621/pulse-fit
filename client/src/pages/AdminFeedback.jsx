import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Inbox,
  Loader2,
  MessageSquare,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Drawer from '../components/ui/Drawer';
import EmptyState from '../components/ui/EmptyState';
import { Input, Select, Textarea } from '../components/ui/Input';
import { feedbackApi } from '../api/endpoints';
import { apiError } from '../api';
import { usePageTitle } from '../hooks/usePageTitle';
import { formatDateTime, formatRelative } from '../utils/format';

const STATUS_META = {
  open: { label: 'Open', color: '#fb923c' },
  in_progress: { label: 'In progress', color: '#38bdf8' },
  resolved: { label: 'Resolved', color: '#3de1b0' },
};

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'resolved', label: 'Resolved' },
];

const STATUS_CHOICES = [
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'resolved', label: 'Resolved' },
];

const CATEGORY_META = {
  bug: { label: 'Bug', color: '#f472b6' },
  feature: { label: 'Feature', color: '#a78bfa' },
  general: { label: 'General', color: '#c8f751' },
  support: { label: 'Support', color: '#38bdf8' },
  account: { label: 'Account', color: '#fbbf24' },
};

const CATEGORY_OPTIONS = [
  { value: '', label: 'All categories' },
  { value: 'bug', label: 'Bug' },
  { value: 'feature', label: 'Feature' },
  { value: 'general', label: 'General' },
  { value: 'support', label: 'Support' },
  { value: 'account', label: 'Account' },
];

const PER_PAGE = 20;

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="card card-pad flex items-center gap-3">
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
        style={{ backgroundColor: `${color}18`, color }}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">{label}</p>
        <p className="font-display text-xl font-bold text-ink">{value}</p>
      </div>
    </div>
  );
}

export default function AdminFeedback() {
  usePageTitle('Feedback inbox');

  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, pages: 1 });
  const [counts, setCounts] = useState({ open: 0, in_progress: 0, resolved: 0 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState(null);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const [savingStatus, setSavingStatus] = useState(false);

  const load = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) setRefreshing(true);
      else setLoading(true);
      try {
        const { data } = await feedbackApi.adminList({
          page,
          limit: PER_PAGE,
          q: query || undefined,
          status: status || undefined,
          category: category || undefined,
        });
        setItems(data.data.items || []);
        setCounts(data.data.counts || { open: 0, in_progress: 0, resolved: 0 });
        setMeta(data.meta || { total: 0, page, pages: 1 });
      } catch (error) {
        toast.error(apiError(error, 'Could not load feedback.'));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, query, status, category]
  );

  useEffect(() => {
    load();
  }, [load]);

  const total = useMemo(
    () => (counts.open || 0) + (counts.in_progress || 0) + (counts.resolved || 0),
    [counts]
  );

  const applySearch = (event) => {
    event.preventDefault();
    setPage(1);
    setQuery(search.trim());
  };

  const changeStatusFilter = (event) => {
    setStatus(event.target.value);
    setPage(1);
  };

  const changeCategoryFilter = (event) => {
    setCategory(event.target.value);
    setPage(1);
  };

  const openTicket = (ticket) => {
    setSelected(ticket);
    setReply('');
  };

  const refreshSelected = (updated) => {
    setItems((current) => current.map((item) => (item._id === updated._id ? updated : item)));
    setSelected((current) => (current && current._id === updated._id ? updated : current));
  };

  const changeTicketStatus = async (nextStatus) => {
    if (!selected || selected.status === nextStatus) return;
    setSavingStatus(true);
    try {
      const { data } = await feedbackApi.setStatus(selected._id, nextStatus);
      refreshSelected(data.data.feedback);
      toast.success(`Marked as ${STATUS_META[nextStatus]?.label || nextStatus}.`);
      load({ silent: true });
    } catch (error) {
      toast.error(apiError(error, 'Could not update the ticket.'));
    } finally {
      setSavingStatus(false);
    }
  };

  const sendReply = async (event) => {
    event.preventDefault();
    if (!selected) return;
    const message = reply.trim();
    if (!message) {
      toast.error('Write a reply before sending.');
      return;
    }
    setSending(true);
    try {
      const { data } = await feedbackApi.reply(selected._id, message);
      refreshSelected(data.data.feedback);
      setReply('');
      toast.success('Reply sent to the member.');
      load({ silent: true });
    } catch (error) {
      toast.error(apiError(error, 'Could not send the reply.'));
    } finally {
      setSending(false);
    }
  };

  const selectedStatus = selected ? STATUS_META[selected.status] || STATUS_META.open : null;
  const selectedCategory = selected ? CATEGORY_META[selected.category] || CATEGORY_META.general : null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin"
        title="Feedback inbox"
        description="Review member messages, reply to tickets and keep the support queue moving."
        actions={
          <Button
            variant="secondary"
            size="sm"
            icon={RefreshCw}
            loading={refreshing}
            onClick={() => load({ silent: true })}
          >
            Refresh
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Inbox} label="Total tickets" value={total} color="#c8f751" />
        <StatCard icon={Clock} label="Open" value={counts.open || 0} color="#fb923c" />
        <StatCard icon={MessageSquare} label="In progress" value={counts.in_progress || 0} color="#38bdf8" />
        <StatCard icon={CheckCircle2} label="Resolved" value={counts.resolved || 0} color="#3de1b0" />
      </div>

      <section className="card card-pad">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1.4fr_1fr_1fr]">
          <form onSubmit={applySearch} className="flex items-end gap-2">
            <Input
              label="Search"
              placeholder="Subject, message, name or email"
              icon={Search}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              wrapperClassName="min-w-0 flex-1"
            />
            <Button type="submit" variant="secondary" size="md">
              Search
            </Button>
          </form>
          <Select
            label="Status"
            value={status}
            onChange={changeStatusFilter}
            options={STATUS_OPTIONS}
          />
          <Select
            label="Category"
            value={category}
            onChange={changeCategoryFilter}
            options={CATEGORY_OPTIONS}
          />
        </div>
      </section>

      {loading ? (
        <div className="card card-pad flex items-center justify-center gap-2 py-16 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin text-brand" /> Loading feedback…
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No tickets match"
          description={
            query || status || category
              ? 'Try clearing the search or filters to see everything in the queue.'
              : 'When members send a message through Support, it will appear here.'
          }
          actionLabel={query || status || category ? 'Clear filters' : undefined}
          onAction={() => {
            setSearch('');
            setQuery('');
            setStatus('');
            setCategory('');
            setPage(1);
          }}
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-[10px] uppercase tracking-[0.12em] text-muted">
                  <th className="px-5 py-3 font-semibold">Ticket</th>
                  <th className="px-3 py-3 font-semibold">Member</th>
                  <th className="px-3 py-3 font-semibold">Category</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                  <th className="px-3 py-3 font-semibold">Updated</th>
                  <th className="px-5 py-3 text-right font-semibold">Open</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map((ticket) => {
                  const statusMeta = STATUS_META[ticket.status] || STATUS_META.open;
                  const categoryMeta = CATEGORY_META[ticket.category] || CATEGORY_META.general;
                  const memberName = ticket.user?.name || ticket.name || 'Unknown member';
                  return (
                    <tr key={ticket._id} className="transition hover:bg-elevated/60">
                      <td className="max-w-[280px] px-5 py-3">
                        <button
                          type="button"
                          onClick={() => openTicket(ticket)}
                          className="block max-w-full truncate text-left font-medium text-ink hover:text-brand"
                        >
                          {ticket.subject}
                        </button>
                        <p className="mt-0.5 line-clamp-1 text-[11px] text-muted">{ticket.message}</p>
                        <p className="mt-1 flex items-center gap-1.5 text-[10px] text-muted">
                          <MessageSquare className="h-3 w-3" />
                          {ticket.replies?.length || 0} {ticket.replies?.length === 1 ? 'reply' : 'replies'}
                        </p>
                      </td>
                      <td className="px-3 py-3">
                        {ticket.user?._id ? (
                          <Link to={`/u/${ticket.user._id}`} className="font-medium text-ink hover:text-brand">
                            {memberName}
                          </Link>
                        ) : (
                          <span className="font-medium text-ink">{memberName}</span>
                        )}
                        <p className="mt-0.5 text-[11px] text-muted">{ticket.email}</p>
                      </td>
                      <td className="px-3 py-3">
                        <Badge color={categoryMeta.color}>{categoryMeta.label}</Badge>
                      </td>
                      <td className="px-3 py-3">
                        <Badge color={statusMeta.color} dot>
                          {statusMeta.label}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-xs text-muted">
                        {formatRelative(ticket.updatedAt || ticket.createdAt)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Button size="sm" variant="ghost" onClick={() => openTicket(ticket)}>
                          View
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!loading && meta.pages > 1 && (
        <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="text-xs text-muted">
            Page {meta.page} of {meta.pages} · {meta.total} {meta.total === 1 ? 'ticket' : 'tickets'}
          </p>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              icon={ChevronLeft}
              disabled={page <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              Previous
            </Button>
            <Button
              size="sm"
              variant="secondary"
              iconRight={ChevronRight}
              disabled={page >= meta.pages}
              onClick={() => setPage((current) => Math.min(meta.pages, current + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.subject || 'Ticket'}
        description={selected ? `${selectedCategory.label} · ${formatDateTime(selected.createdAt)}` : undefined}
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge color={selectedStatus.color} dot>
                {selectedStatus.label}
              </Badge>
              <Badge color={selectedCategory.color}>{selectedCategory.label}</Badge>
              <span className="text-[11px] text-muted">
                {selected.user?.username ? `@${selected.user.username}` : selected.email}
              </span>
            </div>

            <div className="rounded-xl border border-line bg-elevated p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">Message</p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink">{selected.message}</p>
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">Set status</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {STATUS_CHOICES.map((choice) => {
                  const choiceMeta = STATUS_META[choice.value];
                  const active = selected.status === choice.value;
                  return (
                    <button
                      key={choice.value}
                      type="button"
                      disabled={savingStatus || active}
                      onClick={() => changeTicketStatus(choice.value)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition disabled:cursor-default ${
                        active
                          ? 'border-transparent text-[#0a0f0b]'
                          : 'border-line bg-elevated text-muted hover:text-ink'
                      }`}
                      style={active ? { backgroundColor: choiceMeta.color } : undefined}
                    >
                      {choiceMeta.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                Conversation ({selected.replies?.length || 0})
              </p>
              {selected.replies?.length ? (
                <div className="mt-2 space-y-2">
                  {selected.replies.map((entry) => (
                    <div key={entry._id} className="rounded-xl border border-line bg-elevated p-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-ink">{entry.name}</p>
                        <span className="text-[10px] text-muted">{formatRelative(entry.createdAt)}</span>
                      </div>
                      <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-muted">{entry.message}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 rounded-xl border border-dashed border-line px-3 py-4 text-center text-xs text-muted">
                  No replies yet. Send the first one below.
                </p>
              )}
            </div>

            <form onSubmit={sendReply} className="space-y-3">
              <Textarea
                label="Reply to member"
                rows={4}
                value={reply}
                onChange={(event) => setReply(event.target.value)}
                placeholder="Write a clear, helpful response…"
                hint="Replies notify the member in their notification feed."
              />
              <div className="flex items-center justify-between gap-3">
                <p className="flex items-center gap-1.5 text-[11px] text-muted">
                  <ShieldCheck className="h-3.5 w-3.5 text-brand" /> Admin only
                </p>
                <Button type="submit" icon={Send} loading={sending} disabled={!reply.trim()}>
                  Send reply
                </Button>
              </div>
            </form>
          </div>
        )}
      </Drawer>
    </div>
  );
}
