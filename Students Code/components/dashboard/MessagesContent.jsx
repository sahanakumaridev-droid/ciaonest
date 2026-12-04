"use client";

import { useCallback, useEffect, useRef, useState, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { MessageCircle, Wifi, Bell, ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import {
  getNotificationPermission,
  isNotificationEnabled,
  requestNotificationPermission,
  setNotificationEnabled,
} from "@/lib/notifications/browserNotifications";
import { subscribeToWebPush } from "@/lib/notifications/pushRegistration";
import MessagesListSkeleton from "@/components/dashboard/MessagesListSkeleton";
import MessagesThreadSkeleton from "@/components/dashboard/MessagesThreadSkeleton";
import StudentMessageBubble from "@/components/dashboard/StudentMessageBubble";
import StudentMessageComposer from "@/components/dashboard/StudentMessageComposer";
import { useAuth } from "@/context/AuthContext";
import { useMessageThreadsPaginated, useMessageThread } from "@/hooks/queries/useMessages";
import ListPager from "@/components/ui/ListPager";
import {
  useSendMessage,
  useMarkThreadRead,
  useCreateMessageThread,
} from "@/hooks/mutations/useMessageMutations";
import { getSocket } from "@/lib/api/socket.client";
import messagesService from "@/lib/api/services/messages.service";
import ErrorTraits from "@/lib/traits/error.traits";
import { useThrottledSubmit } from "@/hooks/useThrottledSubmit";

function MessagesPushBanner() {
  const [permission, setPermission] = useState(() => getNotificationPermission());
  const [enabled, setEnabled] = useState(() => isNotificationEnabled());
  const [dismissed, setDismissed] = useState(false);

  if (permission === "unsupported" || dismissed) return null;
  if (permission === "granted" && enabled) return null;

  const enable = async () => {
    const result = await requestNotificationPermission();
    setPermission(result);
    if (result === "granted") {
      const pushOk = await subscribeToWebPush();
      setEnabled(true);
      toast.success(
        pushOk
          ? "Browser notifications enabled"
          : "Notifications enabled (push sync pending)",
      );
    } else if (result === "denied") {
      toast.error("Notifications blocked — enable them in Chrome site settings");
    }
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl bg-[#A51C30]/8 border border-[#A51C30]/20">
      <div className="flex items-start gap-3 flex-1 min-w-0">
        <Bell className="w-5 h-5 text-[#A51C30] shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-[#15314A]">Enable message alerts</p>
          <p className="text-xs text-[#6B7280] mt-0.5">
            Get Chrome notifications when a landlord replies, even if this tab is in the background.
          </p>
        </div>
      </div>
      <div className="flex gap-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            setNotificationEnabled(false);
            setDismissed(true);
          }}
          className="px-3 py-2 text-xs font-semibold text-[#6B7280] hover:text-[#15314A]"
        >
          Not now
        </button>
        <button
          type="button"
          onClick={enable}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[#A51C30] hover:bg-[#8e1829]"
        >
          <Bell className="w-3.5 h-3.5" />
          Enable
        </button>
      </div>
    </div>
  );
}

function MessagesInboxInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const activeId = Number(searchParams.get("thread")) || null;
  const propertyIdParam = searchParams.get("propertyId");

  const [draft, setDraft] = useState("");
  const [attachment, setAttachment] = useState(null);
  const [draftError, setDraftError] = useState("");
  const [socketConnected, setSocketConnected] = useState(false);
  const [openingProperty, setOpeningProperty] = useState(false);
  const [inboxSearch, setInboxSearch] = useState("");
  const [isWide, setIsWide] = useState(false);
  const messagesEndRef = useRef(null);
  const markReadAttemptRef = useRef({ threadId: null, unreadCount: 0 });
  const propertyHandledRef = useRef(false);

  const currentUserId = user?.id ?? null;
  const showMobileChat = !isWide && Boolean(activeId);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setIsWide(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return undefined;
    const update = () => setSocketConnected(socket.connected);
    update();
    socket.on("connect", update);
    socket.on("disconnect", update);
    return () => {
      socket.off("connect", update);
      socket.off("disconnect", update);
    };
  }, [currentUserId]);

  const {
    items: threads = [],
    isLoading: threadsLoading,
    pagination: inboxPagination,
  } = useMessageThreadsPaginated({
    currentUserId,
    search: inboxSearch,
  });

  const { data: activeThread, isLoading: threadLoading } = useMessageThread(activeId, {
    currentUserId,
    enabled: Boolean(activeId),
  });

  const sendMutation = useSendMessage();
  const markReadMutation = useMarkThreadRead();
  const { mutateAsync: createThreadAsync } = useCreateMessageThread();

  const selectThread = useCallback(
    (id) => {
      router.replace(`/dashboard/messages?thread=${id}`);
    },
    [router],
  );

  const backToList = useCallback(() => {
    router.replace("/dashboard/messages");
  }, [router]);

  useEffect(() => {
    propertyHandledRef.current = false;
  }, [propertyIdParam]);

  useEffect(() => {
    if (!propertyIdParam || propertyHandledRef.current || !currentUserId) return;
    propertyHandledRef.current = true;
    let cancelled = false;

    (async () => {
      setOpeningProperty(true);
      try {
        const { items } = await messagesService.listThreads({
          propertyId: propertyIdParam,
          paginated: "false",
        });
        if (cancelled) return;

        const existing = items.find(
          (t) => String(t.propertyId) === String(propertyIdParam),
        );
        if (existing) {
          router.replace(`/dashboard/messages?thread=${existing.id}`);
          return;
        }

        const detail = await createThreadAsync({
          propertyId: propertyIdParam,
          body: "Hi, I am interested in this listing.",
          currentUserId,
        });
        if (cancelled) return;
        router.replace(`/dashboard/messages?thread=${detail.id}`);
      } catch (error) {
        toast.error(ErrorTraits.normalize(error).message);
        propertyHandledRef.current = false;
      } finally {
        setOpeningProperty(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [propertyIdParam, currentUserId, router, createThreadAsync]);

  useEffect(() => {
    if (!isWide || !threads.length || propertyIdParam) return;
    if (activeId && threads.some((t) => t.id === activeId)) return;
    selectThread(threads[0].id);
  }, [isWide, threads, activeId, selectThread, propertyIdParam]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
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
    if (!activeId) return;
    const text = draft.trim();
    if (!text && !attachment) {
      setDraftError("Add a message or attach a file");
      return;
    }
    setDraftError("");

    try {
      await sendMutation.mutateAsync({
        threadId: activeId,
        body: text,
        file: attachment,
        currentUserId,
      });
      setDraft("");
      setAttachment(null);
    } catch (error) {
      toast.error(ErrorTraits.normalize(error).message);
    }
  }, 500);

  const totalUnread = threads.reduce((sum, t) => sum + (t.unreadCount ?? 0), 0);
  const activeMeta = threads.find((t) => t.id === activeId) ?? activeThread;
  const isStartingChat =
    openingProperty
    || (Boolean(propertyIdParam) && !activeId)
    || (Boolean(activeId) && threadLoading && !(activeThread?.messages?.length));

  const rootClassName = showMobileChat
    ? "dashboard-messages-root dashboard-messages--mobile-chat flex flex-col min-w-0 overflow-hidden"
    : "dashboard-messages-root space-y-6 min-w-0 overflow-x-hidden";

  const subtitle = isStartingChat
    ? "Starting chat…"
    : totalUnread > 0
      ? `${totalUnread} unread across your conversations`
      : "Chat with landlords about listings";

  const mobileThreadHeader = (showBack = true) => (
    <div
      className={`dashboard-messages-thread-header sticky top-0 z-10 px-3 py-2.5 sm:p-4 border-b border-[#15314A]/10 flex items-center gap-2 sm:gap-3 shrink-0 bg-white ${
        showMobileChat ? "lg:pt-2.5" : ""
      }`}
    >
      {showBack && (
        <button
          type="button"
          onClick={backToList}
          className="lg:hidden w-11 h-11 -ml-1 rounded-full flex items-center justify-center text-[#15314A] hover:bg-[#FAFBFC] active:bg-[#F3F4F6] touch-manipulation shrink-0"
          aria-label="Back to conversations"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      )}
      <div className="relative w-10 h-10 sm:w-14 sm:h-14 rounded-full sm:rounded-xl overflow-hidden shrink-0 ring-1 ring-[#15314A]/8">
        <Image
          src={
            activeThread?.propertyImage ??
            activeMeta?.propertyImage ??
            "/properties/property1.png"
          }
          alt=""
          fill
          className="object-cover"
          sizes="56px"
        />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-[#15314A] text-sm line-clamp-1">
          {activeThread?.landlordName ?? activeMeta?.landlordName ?? "Conversation"}
        </p>
        <p className="text-xs text-[#6B7280] line-clamp-1">
          {activeThread?.property ?? activeMeta?.property ?? "Loading…"}
        </p>
        {(activeThread?.propertySlug ?? activeMeta?.propertySlug) && (
          <Link
            href={`/properties/${activeThread?.propertySlug ?? activeMeta?.propertySlug}`}
            className="hidden sm:inline text-xs text-[#A51C30] font-medium hover:underline mt-0.5 touch-manipulation"
          >
            View listing
          </Link>
        )}
      </div>
      <span
        className={`hidden sm:inline-flex items-center gap-1 shrink-0 px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
          socketConnected
            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
            : "bg-amber-50 text-amber-800 border border-amber-200"
        }`}
      >
        <Wifi className={`w-3 h-3 ${socketConnected ? "" : "opacity-60"}`} />
        {socketConnected ? "Live" : "…"}
      </span>
    </div>
  );

  const pageHeader = (
    <div className="dashboard-header">
      <div className="min-w-0">
        <h1 className="text-xl sm:text-2xl font-bold text-[#15314A] font-heading leading-tight">
          Messages
        </h1>
        <p className="mt-1 text-sm text-[#6B7280]">{subtitle}</p>
      </div>
      <span
        className={`inline-flex items-center gap-1.5 shrink-0 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
          socketConnected
            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
            : "bg-amber-50 text-amber-800 border border-amber-200"
        }`}
      >
        <Wifi className={`w-3 h-3 ${socketConnected ? "" : "opacity-60"}`} />
        {socketConnected ? "Live" : "Reconnecting…"}
      </span>
    </div>
  );

  if (threadsLoading || isStartingChat) {
    return (
      <div className={rootClassName}>
        {!showMobileChat && (
          <>
            {pageHeader}
            <MessagesListSkeleton />
          </>
        )}
        {showMobileChat && (
          <div className="dashboard-card dashboard-messages-panel p-0 overflow-hidden flex flex-col flex-1 min-h-0">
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
          <MessagesPushBanner />
        </>
      )}

      <div
        className={`dashboard-card dashboard-messages-panel p-0 overflow-hidden flex flex-col lg:flex-row ${
          showMobileChat ? "flex-1 min-h-0" : ""
        }`}
      >
        <aside
          className={`w-full lg:w-[280px] xl:w-[300px] border-b lg:border-b-0 lg:border-r border-[#15314A]/10 flex flex-col min-h-0 lg:shrink-0 ${
            showMobileChat ? "hidden lg:flex" : ""
          }`}
        >
          <div className="p-3 border-b border-[#15314A]/10 shrink-0">
            <input
              type="search"
              value={inboxSearch}
              onChange={(e) => {
                setInboxSearch(e.target.value);
                inboxPagination.setPage(1);
              }}
              placeholder="Search conversations…"
              className="w-full rounded-lg border border-[#15314A]/12 px-3 py-2.5 text-sm outline-none focus:border-[#A51C30]/40 min-h-[44px]"
            />
          </div>
          <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain">
            {threads.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center p-6 text-center min-h-[12rem]">
                <MessageCircle className="w-10 h-10 text-[#A51C30]/30 mb-3" />
                <p className="text-sm text-[#6B7280]">No conversations yet</p>
                <Link
                  href="/properties"
                  className="btn-primary inline-flex mt-4 px-5 py-2.5 text-sm min-h-[44px] items-center touch-manipulation"
                >
                  <span className="relative z-10">Browse properties</span>
                </Link>
              </div>
            ) : (
              <ul>
                {threads.map((t) => {
                  const isActive = t.id === activeId;
                  return (
                    <li key={t.id}>
                      <button
                        type="button"
                        onClick={() => selectThread(t.id)}
                        className={`w-full text-left px-4 py-3.5 flex gap-3 border-b border-[#15314A]/6 transition-colors min-h-[72px] touch-manipulation active:bg-[#F3F4F6] ${
                          isActive ? "bg-[#A51C30]/8" : "hover:bg-[#FAFBFC]"
                        }`}
                      >
                        <div className="relative w-12 h-12 rounded-full overflow-hidden shrink-0 ring-1 ring-[#15314A]/8">
                          <Image
                            src={t.propertyImage}
                            alt=""
                            fill
                            className="object-cover"
                            sizes="48px"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex justify-between gap-2 items-baseline">
                            <p
                              className={`text-sm truncate ${
                                t.unread
                                  ? "font-bold text-[#15314A]"
                                  : "font-semibold text-[#15314A]"
                              }`}
                            >
                              {t.landlordName}
                            </p>
                            <span className="text-[10px] text-[#9CA3AF] shrink-0 tabular-nums">
                              {t.time}
                            </span>
                          </div>
                          <p className="text-[10px] text-[#9CA3AF] truncate mt-0.5">
                            {t.property}
                          </p>
                          <p
                            className={`text-xs truncate mt-0.5 ${
                              t.unread ? "font-medium text-[#15314A]" : "text-[#6B7280]"
                            }`}
                          >
                            {t.preview}
                          </p>
                        </div>
                        {t.unreadCount > 0 && (
                          <span className="min-w-[20px] h-5 px-1 rounded-full bg-[#A51C30] text-white text-[10px] font-bold flex items-center justify-center shrink-0 self-center">
                            {t.unreadCount > 9 ? "9+" : t.unreadCount}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          <ListPager
            page={inboxPagination.page}
            totalPages={inboxPagination.totalPages}
            total={inboxPagination.total}
            onPageChange={inboxPagination.setPage}
            suffix="threads"
          />
        </aside>

        <div
          className={`dashboard-messages-thread-column flex-1 flex flex-col min-h-0 min-w-0 overflow-hidden ${
            !activeId ? "hidden lg:flex" : "flex"
          }`}
        >
          {activeId && (activeThread || activeMeta) ? (
            <>
              {mobileThreadHeader()}

              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y p-3 sm:p-4 space-y-2 sm:space-y-3 dashboard-messages-thread-bg">
                {threadLoading && !activeThread?.messages?.length ? (
                  <MessagesThreadSkeleton />
                ) : (
                  (activeThread?.messages ?? []).map((msg) => (
                    <StudentMessageBubble
                      key={msg.id}
                      message={msg}
                      isMine={msg.from === "student"}
                    />
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              <StudentMessageComposer
                draft={draft}
                onDraftChange={setDraft}
                attachment={attachment}
                onAttachmentChange={setAttachment}
                onSend={send}
                sending={sendMutation.isPending}
                error={draftError}
              />
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <MessageCircle className="w-12 h-12 text-[#A51C30]/30 mb-4" />
              <p className="text-sm text-[#6B7280]">
                {threads.length
                  ? "Select a conversation"
                  : "Message a landlord from any listing to start chatting"}
              </p>
              {!threads.length && (
                <Link
                  href="/properties"
                  className="btn-primary inline-flex mt-4 px-5 py-2.5 text-sm"
                >
                  <span className="relative z-10">Browse properties</span>
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MessagesContent() {
  return (
    <Suspense
      fallback={
        <div className="dashboard-messages-root space-y-6 min-w-0 overflow-x-hidden">
          <div className="dashboard-header">
            <div className="min-w-0 flex-1">
              <h1 className="text-xl sm:text-2xl font-bold text-[#15314A] font-heading">Messages</h1>
              <p className="mt-1 text-sm text-[#6B7280]">Chat with landlords about listings</p>
            </div>
          </div>
          <MessagesListSkeleton />
        </div>
      }
    >
      <MessagesInboxInner />
    </Suspense>
  );
}
