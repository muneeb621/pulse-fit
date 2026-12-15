import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X, Dumbbell, Salad, Users, Loader2, ArrowRight } from 'lucide-react';
import Modal from '../ui/Modal';
import { searchApi } from '../../api/endpoints';
import { useDebounce } from '../../hooks/useDebounce';
import { apiError } from '../../api';
import { formatDate } from '../../utils/format';
import Avatar from '../ui/Avatar';

export default function GlobalSearch({ open, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const debounced = useDebounce(query, 300);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) {
      setQuery('');
      setResults(null);
      setError('');
    }
  }, [open]);

  useEffect(() => {
    let active = true;
    if (debounced.trim().length < 2) {
      setResults(null);
      setLoading(false);
      return undefined;
    }
    setLoading(true);
    setError('');
    searchApi
      .global(debounced.trim())
      .then(({ data }) => {
        if (active) setResults(data.data);
      })
      .catch((err) => {
        if (active) setError(apiError(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [debounced]);

  const go = (path) => {
    onClose?.();
    navigate(path);
  };

  const total = results ? results.workouts.length + results.nutrition.length + results.users.length : 0;

  return (
    <Modal open={open} onClose={onClose} size="lg" title="Search PulseFit" description="Find workouts, meals and people — all in one place.">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Try “bench”, “chicken” or “maya”…"
          className="input input-lg pl-10 pr-10"
          aria-label="Search"
        />
        {query && (
          <button type="button" onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink" aria-label="Clear search">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="mt-5 min-h-[180px]">
        {loading && (
          <div className="flex items-center gap-2 py-8 text-sm text-muted">
            <Loader2 className="h-4 w-4 animate-spin text-brand" /> Searching…
          </div>
        )}

        {!loading && error && <p className="py-8 text-sm text-rose-400">{error}</p>}

        {!loading && !error && query.trim().length >= 2 && results && total === 0 && (
          <div className="py-10 text-center">
            <p className="font-medium text-ink">No matches for “{query}”</p>
            <p className="mt-1 text-sm text-muted">Try a shorter keyword or check the spelling.</p>
          </div>
        )}

        {!loading && !error && query.trim().length < 2 && (
          <div className="py-6 text-sm text-muted">
            <p className="mb-3">Search across everything you have logged.</p>
            <div className="flex flex-wrap gap-2">
              {['bench', 'chicken', 'run', 'maya'].map((term) => (
                <button key={term} type="button" onClick={() => setQuery(term)} className="chip hover:border-brand/40 hover:text-ink">
                  {term}
                </button>
              ))}
            </div>
          </div>
        )}

        {!loading && !error && results && total > 0 && (
          <div className="space-y-5">
            {results.workouts.length > 0 && (
              <section>
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Workouts</p>
                <div className="space-y-1">
                  {results.workouts.map((item) => (
                    <button key={item.id} type="button" onClick={() => go('/workouts')} className="menu-item w-full">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/10 text-brand"><Dumbbell className="h-4 w-4" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium text-ink">{item.title}</span>
                        <span className="text-xs capitalize text-muted">{item.category} · {formatDate(item.performedAt)}</span>
                      </span>
                      <ArrowRight className="h-4 w-4 text-muted" />
                    </button>
                  ))}
                </div>
              </section>
            )}

            {results.nutrition.length > 0 && (
              <section>
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Nutrition</p>
                <div className="space-y-1">
                  {results.nutrition.map((item) => (
                    <button key={item.id} type="button" onClick={() => go('/nutrition')} className="menu-item w-full">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400/10 text-amber-400"><Salad className="h-4 w-4" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium text-ink">{item.foodName}</span>
                        <span className="text-xs capitalize text-muted">{item.mealType} · {formatDate(item.date)} · {item.calories} kcal</span>
                      </span>
                      <ArrowRight className="h-4 w-4 text-muted" />
                    </button>
                  ))}
                </div>
              </section>
            )}

            {results.users.length > 0 && (
              <section>
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">People</p>
                <div className="space-y-1">
                  {results.users.map((item) => (
                    <button key={item.id} type="button" onClick={() => go(`/u/${item.id}`)} className="menu-item w-full">
                      <Avatar src={item.avatar} name={item.name} size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium text-ink">{item.name}</span>
                        <span className="text-xs text-muted">@{item.username} · {item.followersCount} followers</span>
                      </span>
                      <ArrowRight className="h-4 w-4 text-muted" />
                    </button>
                  ))}
                </div>
              </section>
            )}

            <p className="text-center text-[11px] text-muted">Tip: press <kbd className="rounded border border-line bg-elevated px-1.5 py-0.5">Esc</kbd> to close</p>
          </div>
        )}
      </div>
    </Modal>
  );
}
