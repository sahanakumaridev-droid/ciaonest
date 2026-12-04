import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Bell, BellOff, ChevronLeft, Loader2, MessageCircle, Wifi } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../../lib/utils';
import { useAuth } from '../../contexts/AuthContext';
import { useVerificationGate } from '../../contexts/VerificationGateContext';
import { useMessageThreadsPaginated, useMessageThread } from '../../hooks/queries/useMessages';
import { useSendMessage, useMarkThreadRead } from '../../hooks/mutations/useMessageMutations';
import ErrorTraits from '../../lib/traits/error.traits.js';
import {
  getNotificationPermission,
  isNotificationEnabled,
  requestNotificationPermission,
  setNotificationEnabled,
} from '../../lib/notifications/browserNotifications.js';
import { subscribeToWebPush } from '../../lib/notifications/pushRegistration.js';
import { getSocket } from '../../api/socket.client.js';
import { validateMessageSend } from '../../lib/validation/common.schema';
import { useThrottledSubmit } from '../../hooks/useThrottledSubmit';
import MessageBubble from '../../components/messages/MessageBubble';
import MessageComposer from '../../components/messages/MessageComposer';
import ThreadAvatar from '../../components/messages/ThreadAvatar';
import MessagesListSkeleton from '../../components/ui/MessagesListSkeleton';
import ListPager from '../../components/ui/ListPager';

function NotificationBanner() {
  const [permission, setPermission] = useState(getNotificationPermission());
  const [enabled, setEnabled] = useState(isNotificationEnabled());
  const [dismissed, setDismissed] = useState(false);

  if (permission === 'unsupported' || dismissed) return null;
  if (permission === 'granted' && enabled) return null;

  const enable = async () => {
    const result = await requestNotificationPermission();
    setPermission(result);
    if (result === 'granted') {
      const pushOk = await subscribeToWebPush();
      setEnabled(true);
      toast.success(pushOk ? 'Notifications & push enabled' : 'Notifications enabled (push unavailable)');
    } else if (result === 'denied') {
      toast.error('Notifications blocked — enable in browser settings');
    }
  };

  const skip = () => {
    setNotificationEnabled(false);
    setDismissed(true);
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl bg-theme-500/8 border border-theme-500/20">
      <div className="flex items-start gap-3 flex-1 min-w-0">
        <Bell className="w-5 h-5 text-theme-500 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-bold text-[var(--foreground)]">Enable message notifications</p>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Get notified when students reply to your listings.
          </p>
        </div>
      </div>
      <div className="flex gap-2 flex-shrink-0">
        <button
          type="button"
          onClick={skip}
          className="px-3 py-2 text-xs font-bold text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
        >
          Not now
        </button>
        <button
          type="button"
          onClick={enable}
          className="px-4 py-2 bg-theme-500 text-white text-xs font-bold rounded-lg hover:bg-theme-600 transition-colors"
        >
          Enable
        </button>
      </div>
    </div>
  );
}

export default function MessagesInbox() {
  const { user } = useAuth();
  const { guardAction } = useVerificationGate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [draft, setDraft] = useState('');
  const [attachment, setAttachment] = useState(null);
  const [draftError, setDraftError] = useState('');
  const [socketConnected, setSocketConnected] = useState(false);
  const [inboxSearch, setInboxSearch] = useState('');
  const [isWide, setIsWide] = useState(false);
  const messagesEndRef = useRef(null);
  const markReadAttemptRef = useRef({ threadId: null, unreadCount: 0 });

  const activeId = Number(searchParams.get('thread')) || null;
  const showMobileChat = !isWide && Boolean(activeId);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsWide(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return undefined;

    const update = () => setSocketConnected(socket.connected);
    update();
    socket.on('connect', update);
    socket.on('disconnect', update);
    return () => {
      socket.off('connect', update);
      socket.off('disconnect', update);
    };
  }, [user?.id]);

  const {
    items: threads = [],
    isLoading: threadsLoading,
    pagination: inboxPagination,
  } = useMessageThreadsPaginated({
    currentUserId: user?.id,
    search: inboxSearch,
  });

  const { data: activeThread, isLoading: threadLoading } = useMessageThread(activeId, {
    currentUserId: user?.id,
    enabled: Boolean(activeId),
  });

  const sendMutation = useSendMessage();
  const markReadMutation = useMarkThreadRead();

  const selectThread = useCallback((id) => {
    setSearchParams({ thread: String(id) }, { replace: true });
  }, [setSearchParams]);

  const backToList = useCallback(() => {
    setSearchParams({}, { replace: true });
  }, [setSearchParams]);

  useEffect(() => {
    if (!isWide || !threads.length) return;
    if (activeId && threads.some((t) => t.id === activeId)) return;
    selectThread(threads[0].id);
  }, [isWide, threads, activeId, selectThread]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.messages?.length, activeId]);

  useEffect(() => {
    const unread = activeThread?.unreadCount ?? 0;
    if (!activeId || unread <= 0) return;

    const last = markReadAttemptRef.current;
    if (last.threadId === activeId && last.unreadCount === unread) return;

    markReadAttemptRef.current = { threadId: activeId, unreadCount: unread };
    markReadMutation.mutate(activeId, {
      onError: () => {
        markReadAttemptRef.current = { threadId: null, unreadCount: 0 };
      },
    });
  }, [activeId, activeThread?.unreadCount, markReadMutation]);

  const send = useThrottledSubmit(async () => {
    if (!guardAction()) return;
    if (!activeId) return;
    const validated = validateMessageSend({ body: draft, file: attachment });
    if (!validated.success) {
      setDraftError(validated.error ?? 'Invalid message');
      return;
    }
    setDraftError('');

    try {
      await sendMutation.mutateAsync({
        threadId: activeId,
        body: validated.data.body,
        file: validated.data.file,
        currentUserId: user?.id,
      });
      setDraft('');
      setAttachment(null);
    } catch (error) {
      toast.error(ErrorTraits.normalize(error).message);
    }
  }, 500);

  const totalUnread = threads.reduce((sum, t) => sum + (t.unreadCount ?? 0), 0);
  const activeMeta = threads.find((t) => t.id === activeId) ?? activeThread;

  const rootClassName = showMobileChat
    ? 'dashboard-messages-root dashboard-messages--mobile-chat flex flex-col min-w-0 overflow-hidden'
    : 'dashboard-messages-root space-y-6 min-w-0 overflow-x-hidden';

  const subtitle = totalUnread > 0
    ? `${totalUnread} unread across your conversations`
    : 'Chat with students about your listings';

  const mobileThreadHeader = () => (
    <div className="dashboard-messages-thread-header sticky top-0 z-10 px-3 py-2.5 sm:p-4 border-b border-[var(--border)] flex items-center gap-2 sm:gap-3 shrink-0 bg-[var(--card)]">
      <button
        type="button"
        onClick={backToList}
        className="lg:hidden w-11 h-11 -ml-1 rounded-full flex items-center justify-center text-[var(--foreground)] hover:bg-[var(--muted)] active:bg-[var(--muted)] touch-manipulation shrink-0"
        aria-label="Back to conversations"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <ThreadAvatar
        name={activeThread?.name ?? activeMeta?.name}
        avatarUrl={activeThread?.avatarUrl ?? activeMeta?.avatarUrl}
        propertyImageUrl={activeThread?.propertyImage ?? activeMeta?.propertyImage}
        size="lg"
        className="rounded-full sm:rounded-xl"
      />
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-[var(--foreground)] text-sm line-clamp-1">
          {activeThread?.name ?? activeMeta?.name ?? 'Conversation'}
        </p>
        <p className="text-xs text-[var(--muted-foreground)] line-clamp-1">
          {activeThread?.property ?? activeMeta?.property ?? 'Loading…'}
        </p>
        {(activeThread?.propertyId ?? activeMeta?.propertyId) && (
          <Link
            to={`/listings/${activeThread?.propertyId ?? activeMeta?.propertyId}/edit`}
            className="hidden sm:inline text-xs text-theme-500 font-medium hover:underline mt-0.5 touch-manipulation"
          >
            View listing
          </Link>
        )}
      </div>
      <span
        className={cn(
          'hidden sm:inline-flex items-center gap-1 shrink-0 px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider',
          socketConnected ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600',
        )}
      >
        <Wifi className={cn('w-3 h-3', !socketConnected && 'opacity-60')} />
        {socketConnected ? 'Live' : '…'}
      </span>
    </div>
  );

  const pageHeader = (
    <div className="dashboard-header">
      <div className="min-w-0">
        <h1 className="text-xl sm:text-2xl font-bold text-[var(--foreground)] leading-tight">Messages</h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">{subtitle}</p>
      </div>
      <span
        className={cn(
          'inline-flex items-center gap-1.5 shrink-0 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider',
          socketConnected ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600',
        )}
      >
        <Wifi className={cn('w-3 h-3', !socketConnected && 'opacity-60')} />
        {socketConnected ? 'Live' : 'Reconnecting…'}
      </span>
    </div>
  );

  if (threadsLoading) {
    return (
      <div className={rootClassName}>
        {!showMobileChat && (
          <>
            {pageHeader}
            <MessagesListSkeleton />
          </>
        )}
        {showMobileChat && (
          <div className="messages-panel bg-[var(--card)] border border-[var(--border)] p-0 overflow-hidden flex flex-col flex-1 min-h-0">
            {mobileThreadHeader()}
            <MessagesListSkeleton variant="thread" className="flex-1 min-h-0" />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={rootClassName}>
      {!showMobileChat && (
        <>
          {pageHeader}
          <NotificationBanner />
        </>
      )}

      {threads.length === 0 ? (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-12 text-center">
          <BellOff className="w-10 h-10 text-[var(--muted-foreground)] mx-auto mb-3 opacity-40" />
          <p className="text-sm font-semibold text-[var(--foreground)]">No conversations yet</p>
          <p className="text-xs text-[var(--muted-foreground)] mt-1">
            When students message your listings, threads appear here.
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
              'w-full lg:w-[280px] xl:w-[300px] border-b lg:border-b-0 lg:border-r border-[var(--border)] flex flex-col min-h-0 lg:shrink-0',
              showMobileChat && 'hidden lg:flex',
            )}
          >
            <div className="p-3 border-b border-[var(--border)] shrink-0">
              <input
                type="search"
                value={inboxSearch}
                onChange={(e) => {
                  setInboxSearch(e.target.value);
                  inboxPagination.setPage(1);
                }}
                placeholder="Search conversations…"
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
                        <ThreadAvatar
                          name={t.name}
                          avatarUrl={t.avatarUrl}
                          propertyImageUrl={t.propertyImage}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex justify-between gap-2 items-baseline">
                            <p className={cn('text-sm truncate', t.unread ? 'font-bold' : 'font-semibold', 'text-[var(--foreground)]')}>
                              {t.name}
                            </p>
                            <span className="text-[10px] text-[var(--muted-foreground)] shrink-0 tabular-nums">{t.time}</span>
                          </div>
                          <p className="text-[10px] text-theme-500 truncate mt-0.5">{t.property}</p>
                          <p className={cn('text-xs truncate mt-0.5', t.unread ? 'font-medium text-[var(--foreground)]' : 'text-[var(--muted-foreground)]')}>
                            {t.preview}
                          </p>
                        </div>
                        {t.unreadCount > 0 && (
                          <span className="min-w-[20px] h-5 px-1 rounded-full bg-theme-500 text-white text-[10px] font-bold flex items-center justify-center shrink-0 self-center">
                            {t.unreadCount > 9 ? '9+' : t.unreadCount}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
            <ListPager
              page={inboxPagination.page}
              totalPages={inboxPagination.totalPages}
              total={inboxPagination.total}
              onPageChange={inboxPagination.setPage}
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

                <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y p-3 sm:p-4 space-y-2 sm:space-y-3 dashboard-messages-thread-bg">
                  {threadLoading && !activeThread?.messages?.length ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin text-[var(--muted-foreground)]" />
                    </div>
                  ) : (
                    (activeThread?.messages ?? []).map((m) => (
                      <MessageBubble key={m.id} message={m} isMine={m.from === 'landlord'} />
                    ))
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <MessageComposer
                  draft={draft}
                  onDraftChange={(value) => {
                    setDraft(value);
                    if (draftError) setDraftError('');
                  }}
                  attachment={attachment}
                  onAttachmentChange={setAttachment}
                  onSend={send}
                  sending={sendMutation.isPending}
                  error={draftError}
                />
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <MessageCircle className="w-12 h-12 text-theme-500/30 mb-4" />
                <p className="text-sm text-[var(--muted-foreground)]">Select a conversation</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
