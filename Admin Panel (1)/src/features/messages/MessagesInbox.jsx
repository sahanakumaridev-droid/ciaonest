import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronLeft, Home, Loader2, MapPin, MessageSquare } from 'lucide-react';
import MessagesInboxSkeleton from '../../components/ui/MessagesInboxSkeleton';
import ListPager from '../../components/ui/ListPager';
import { cn } from '../../lib/utils';
import { useAdminMessageThread } from '../../hooks/queries/useMessages';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import messagesService from '../../api/services/messages.service.js';
import { mapAdminThreadInbox } from '../../lib/mappers/message.mapper.js';
import queryKeys from '../../lib/queryKeys.js';
import AdminMessageBubble from '../../components/messages/AdminMessageBubble';

function ListingReferenceCard({ property }) {
  if (!property) {
    return (
      <div className="px-4 py-3 border-b border-[var(--border)] bg-amber-500/5 text-xs text-amber-700 shrink-0">
        Listing reference unavailable for this thread.
      </div>
    );
  }

  const rent = property.monthlyRent != null
    ? `PKR ${Number(property.monthlyRent).toLocaleString()}/mo`
    : null;

  return (
    <div className="px-4 py-3 border-b border-[var(--border)] bg-[var(--muted)]/25 shrink-0">
      <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)] mb-2">
        Listing reference
      </p>
      <div className="flex gap-3">
        <div className="w-14 h-14 rounded-lg bg-violet-500/10 border border-[var(--border)] overflow-hidden flex-shrink-0">
          {property.coverImageUrl ? (
            <img src={property.coverImageUrl} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-violet-600">
              <Home className="w-5 h-5" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-[var(--foreground)] truncate">{property.title}</p>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            #{property.id}
            {property.propertyType ? ` · ${property.propertyType.replace(/_/g, ' ')}` : ''}
            {property.status ? ` · ${property.status}` : ''}
          </p>
          <p className="text-xs text-theme-500 font-semibold mt-0.5 truncate">
            {property.area}, {property.city}
          </p>
          {property.address && (
            <p className="text-[10px] text-[var(--muted-foreground)] mt-1 flex items-start gap-1 line-clamp-2">
              <MapPin className="w-3 h-3 shrink-0 mt-0.5" />
              {property.address}
            </p>
          )}
          {rent && <p className="text-xs font-bold text-[var(--foreground)] mt-1">{rent}</p>}
          {property.landlordName && (
            <p className="text-[10px] text-[var(--muted-foreground)] mt-0.5">
              Landlord: {property.landlordName}
            </p>
          )}
        </div>
        <Link
          to={`/properties?highlight=${property.id}`}
          className="self-start text-[10px] font-bold text-theme-500 hover:underline flex-shrink-0"
        >
          View listing
        </Link>
      </div>
    </div>
  );
}

function ParticipantBar({ student, landlord }) {
  return (
    <div className="px-4 py-2.5 border-b border-[var(--border)] flex flex-wrap gap-4 text-xs shrink-0">
      <div>
        <span className="font-bold text-[var(--muted-foreground)] uppercase tracking-wider text-[10px]">Student</span>
        <p className="font-semibold text-[var(--foreground)]">{student?.fullName ?? '—'}</p>
        {student?.email ? <p className="text-[var(--muted-foreground)]">{student.email}</p> : null}
      </div>
      <div>
        <span className="font-bold text-[var(--muted-foreground)] uppercase tracking-wider text-[10px]">Landlord</span>
        <p className="font-semibold text-[var(--foreground)]">{landlord?.fullName ?? landlord?.businessName ?? '—'}</p>
        {landlord?.email ? <p className="text-[var(--muted-foreground)]">{landlord.email}</p> : null}
      </div>
    </div>
  );
}

export default function MessagesInbox() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [inboxSearch, setInboxSearch] = useState('');
  const [isWide, setIsWide] = useState(false);
  const messagesEndRef = useRef(null);

  const activeId = Number(searchParams.get('thread')) || null;
  const propertyFilter = searchParams.get('propertyId') ?? undefined;
  const showMobileChat = !isWide && Boolean(activeId);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsWide(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const threadFilters = useMemo(
    () => ({
      search: inboxSearch.trim() || undefined,
      propertyId: propertyFilter,
    }),
    [inboxSearch, propertyFilter],
  );

  const threadsQuery = usePaginatedList({
    queryKey: queryKeys.messages.list({ ...threadFilters, mode: 'paginated' }),
    initialLimit: 30,
    fetchPage: async ({ page, limit }) => {
      const { items, meta } = await messagesService.listThreads({
        ...threadFilters,
        page,
        limit,
        paginated: 'true',
      });
      return { items: items.map(mapAdminThreadInbox).filter(Boolean), meta };
    },
  });

  const threads = threadsQuery.items;
  const threadsLoading = threadsQuery.isLoading;
  const isError = threadsQuery.isError;
  const error = threadsQuery.error;

  const { data: activeThread, isLoading: threadLoading } = useAdminMessageThread(activeId, {
    enabled: Boolean(activeId),
  });

  const selectThread = useCallback((id) => {
    const next = new URLSearchParams(searchParams);
    next.set('thread', String(id));
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  const backToList = useCallback(() => {
    const next = new URLSearchParams(searchParams);
    next.delete('thread');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    if (!isWide || !threads.length) return;
    if (activeId && threads.some((t) => t.id === activeId)) return;
    selectThread(threads[0].id);
  }, [isWide, threads, activeId, selectThread]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.messages?.length, activeId]);

  const activeMeta = threads.find((t) => t.id === activeId);

  const rootClassName = showMobileChat
    ? 'dashboard-messages-root dashboard-messages--mobile-chat flex flex-col min-w-0 overflow-hidden'
    : 'dashboard-messages-root space-y-6 min-w-0 overflow-x-hidden';

  const mobileThreadHeader = () => (
    <div className="dashboard-messages-thread-header sticky top-0 z-10 px-3 py-2.5 sm:px-4 border-b border-[var(--border)] flex items-center gap-2 sm:gap-3 shrink-0 bg-[var(--card)]">
      <button
        type="button"
        onClick={backToList}
        className="lg:hidden w-11 h-11 -ml-1 rounded-full flex items-center justify-center text-[var(--foreground)] hover:bg-[var(--muted)] touch-manipulation shrink-0"
        aria-label="Back to conversations"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg overflow-hidden shrink-0 ring-1 ring-[var(--border)] bg-[var(--muted)]">
        {activeMeta?.propertyImage ? (
          <img src={activeMeta.propertyImage} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-theme-500">
            <Home className="w-5 h-5" />
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-[var(--foreground)] text-sm line-clamp-1">
          {activeMeta?.propertyTitle ?? activeThread?.property?.title ?? 'Conversation'}
        </p>
        <p className="text-xs text-[var(--muted-foreground)] line-clamp-1">
          {activeMeta ? `${activeMeta.studentName} ↔ ${activeMeta.landlordName}` : 'Loading…'}
        </p>
      </div>
    </div>
  );

  const pageHeader = (
    <div className="dashboard-header">
      <div className="min-w-0">
        <h1 className="text-xl sm:text-2xl font-bold text-[var(--foreground)]">Messages</h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Read-only view of student ↔ landlord chats, each tied to a listing.
        </p>
      </div>
    </div>
  );

  if (threadsLoading) {
    return (
      <div className={rootClassName}>
        {!showMobileChat && (
          <>
            {pageHeader}
            <MessagesInboxSkeleton />
          </>
        )}
        {showMobileChat && (
          <div className="messages-panel bg-[var(--card)] border border-[var(--border)] p-0 overflow-hidden flex flex-col flex-1 min-h-0">
            {mobileThreadHeader()}
            <MessagesInboxSkeleton variant="thread" className="flex-1 min-h-0" />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={rootClassName}>
      {!showMobileChat && pageHeader}

      {isError && (
        <div className="p-4 rounded-xl border border-destructive/30 bg-destructive/5 text-sm text-destructive">
          {error?.message ?? 'Failed to load conversations'}
        </div>
      )}

      {threads.length === 0 ? (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-12 text-center">
          <MessageSquare className="w-10 h-10 text-[var(--muted-foreground)] mx-auto mb-3 opacity-40" />
          <p className="text-sm font-semibold text-[var(--foreground)]">No conversations yet</p>
          <p className="text-xs text-[var(--muted-foreground)] mt-1">
            When students message landlords about a listing, threads appear here with the property attached.
          </p>
        </div>
      ) : (
        <div
          className={cn(
            'messages-panel bg-[var(--card)] border border-[var(--border)] p-0 overflow-hidden flex flex-col lg:flex-row',
            showMobileChat && 'flex-1 min-h-0 border-0 rounded-none shadow-none',
          )}
        >
          <aside
            className={cn(
              'w-full lg:w-[320px] border-b lg:border-b-0 lg:border-r border-[var(--border)] flex flex-col min-h-0 lg:shrink-0',
              showMobileChat && 'hidden lg:flex',
            )}
          >
            <div className="p-3 border-b border-[var(--border)] shrink-0">
              <input
                type="search"
                value={inboxSearch}
                onChange={(e) => {
                  setInboxSearch(e.target.value);
                  threadsQuery.pagination.setPage(1);
                }}
                placeholder="Search listing, names, email…"
                className="w-full rounded-lg border border-[var(--border)] px-3 py-2.5 text-sm bg-[var(--input-background)] outline-none focus:border-theme-500/40 min-h-[44px]"
              />
            </div>
            <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain">
              <ul>
                {threads.map((t) => {
                  const isActive = t.id === activeId;
                  return (
                    <li key={t.id}>
                      <button
                        type="button"
                        onClick={() => selectThread(t.id)}
                        className={cn(
                          'w-full text-left px-4 py-3.5 flex gap-3 border-b border-[var(--border)] transition-colors min-h-[72px] touch-manipulation active:bg-[var(--muted)]',
                          isActive ? 'bg-theme-500/8' : 'hover:bg-[var(--muted)]/50',
                        )}
                      >
                        <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 ring-1 ring-[var(--border)] bg-[var(--muted)]">
                          {t.propertyImage ? (
                            <img src={t.propertyImage} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-theme-500">
                              <Home className="w-4 h-4" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] font-bold text-theme-500 truncate">{t.propertyTitle}</p>
                          <p className="text-[10px] text-[var(--muted-foreground)] truncate">{t.propertyArea}</p>
                          <div className="flex items-center justify-between gap-2 mt-1">
                            <p className="text-xs font-bold text-[var(--foreground)] truncate">
                              {t.studentName} ↔ {t.landlordName}
                            </p>
                            <span className="text-[10px] text-[var(--muted-foreground)] shrink-0 tabular-nums">{t.time}</span>
                          </div>
                          <p className="text-xs text-[var(--muted-foreground)] truncate mt-0.5">{t.preview}</p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
            <ListPager
              page={threadsQuery.pagination.page}
              totalPages={threadsQuery.pagination.totalPages}
              total={threadsQuery.pagination.total}
              onPageChange={threadsQuery.pagination.setPage}
            />
          </aside>

          <div
            className={cn(
              'dashboard-messages-thread-column flex-1 flex flex-col min-h-0 min-w-0 overflow-hidden',
              !activeId ? 'hidden lg:flex' : 'flex',
            )}
          >
            {activeId && (activeThread || activeMeta) ? (
              <>
                {mobileThreadHeader()}

                <div className="hidden lg:block shrink-0">
                  <ListingReferenceCard property={activeThread?.property} />
                  <ParticipantBar student={activeThread?.student} landlord={activeThread?.landlord} />
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y p-3 sm:p-4 space-y-3 sm:space-y-4 dashboard-messages-thread-bg">
                  {threadLoading && !activeThread?.messages?.length ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin text-[var(--muted-foreground)]" />
                    </div>
                  ) : activeThread?.messages?.length === 0 ? (
                    <p className="text-sm text-center text-[var(--muted-foreground)] py-8">No messages in this thread.</p>
                  ) : (
                    activeThread?.messages?.map((m) => (
                      <AdminMessageBubble key={m.id} message={m} />
                    ))
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <div className="dashboard-messages-readonly-footer border-t border-[var(--border)] bg-[var(--muted)]/20 text-center text-xs text-[var(--muted-foreground)]">
                  Admin view is read-only. Messages refresh every 20 seconds.
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <MessageSquare className="w-12 h-12 text-theme-500/30 mb-4" />
                <p className="text-sm text-[var(--muted-foreground)]">Select a conversation</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
