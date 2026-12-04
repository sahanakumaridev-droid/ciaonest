"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useMemo,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { studentDataKey } from "@/lib/dashboard/storageKeys";
import { createInitialStudentData } from "@/lib/dashboard/initialStudentData";
import propertiesService from "@/lib/api/services/properties.service";
import { useSavedProperties } from "@/hooks/queries/useSavedProperties";
import { useBookingsSummary } from "@/hooks/queries/useBookingsList";
import { useMessageThreadsSummary } from "@/hooks/queries/useMessages";
import { ACTIVE_BOOKING_STATUSES } from "@/lib/mappers/booking.mapper";
import { useTrackLead } from "@/hooks/useTrackLead";
import queryKeys from "@/lib/queryKeys";
import ErrorTraits from "@/lib/traits/error.traits";

const StudentDataContext = createContext(null);

function loadData(userId) {
  try {
    const raw = localStorage.getItem(studentDataKey(userId, "data"));
    if (raw) {
      const parsed = JSON.parse(raw);
      const {
        savedPropertyIds: _saved,
        bookings: _bookings,
        messages: _messages,
        referral: _referral,
        notifications: _notifications,
        notificationPrefs: _prefs,
        activity: _activity,
        ...rest
      } = parsed;
      return { ...createInitialStudentData(), ...rest };
    }
  } catch {
    /* ignore */
  }
  return createInitialStudentData();
}

export function StudentDataProvider({ children }) {
  const { user, isAuthenticated, openAuth } = useAuth();
  const queryClient = useQueryClient();
  const { trackLead } = useTrackLead();
  const [data, setData] = useState(null);
  const [savePendingId, setSavePendingId] = useState(null);

  const {
    data: savedProperties = [],
    isLoading: savedLoading,
    isFetched: savedFetched,
  } = useSavedProperties({ enabled: isAuthenticated });

  const { data: bookingsSummary = [] } = useBookingsSummary({
    enabled: isAuthenticated,
  });

  const { data: messageThreads = [] } = useMessageThreadsSummary({
    enabled: isAuthenticated,
    currentUserId: user?.id ?? null,
  });

  const savedIdSet = useMemo(
    () => new Set(savedProperties.map((p) => p.id)),
    [savedProperties],
  );

  useEffect(() => {
    if (!user?.id) {
      setData(null);
      return;
    }
    setData(loadData(user.id));
  }, [user?.id]);

  const persist = useCallback(
    (updater) => {
      if (!user?.id) return;
      setData((prev) => {
        const base = prev ?? createInitialStudentData();
        const next = typeof updater === "function" ? updater(base) : updater;
        localStorage.setItem(studentDataKey(user.id, "data"), JSON.stringify(next));
        return next;
      });
    },
    [user?.id],
  );

  const isSaved = useCallback(
    (propertyId) => savedIdSet.has(propertyId),
    [savedIdSet],
  );

  const invalidatePropertyCaches = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.saved }),
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.all }),
    ]);
  }, [queryClient]);

  const toggleSave = useCallback(
    async (propertyId, propertyTitle) => {
      if (!isAuthenticated) {
        openAuth("signin");
        return false;
      }
      if (savePendingId != null) return isSaved(propertyId);

      const wasSaved = savedIdSet.has(propertyId);
      setSavePendingId(propertyId);

      try {
        if (wasSaved) {
          await propertiesService.unsaveProperty(propertyId);
        } else {
          await propertiesService.saveProperty(propertyId);
          trackLead({ propertyId, channel: "SAVE" });
          persist((prev) => ({
            ...prev,
            comparePropertyIds: (prev.comparePropertyIds ?? []).filter(
              (id) => id !== propertyId,
            ),
          }));
        }
        await invalidatePropertyCaches();
        return !wasSaved;
      } catch (error) {
        toast.error(ErrorTraits.normalize(error).message);
        return wasSaved;
      } finally {
        setSavePendingId(null);
      }
    },
    [
      isAuthenticated,
      openAuth,
      savePendingId,
      savedIdSet,
      isSaved,
      trackLead,
      persist,
      invalidatePropertyCaches,
    ],
  );

  const toggleCompare = useCallback(
    (propertyId) => {
      if (!savedIdSet.has(propertyId)) return;
      persist((prev) => {
        const list = prev.comparePropertyIds ?? [];
        if (list.includes(propertyId)) {
          return {
            ...prev,
            comparePropertyIds: list.filter((id) => id !== propertyId),
          };
        }
        if (list.length >= 3) return prev;
        return { ...prev, comparePropertyIds: [...list, propertyId] };
      });
    },
    [persist, savedIdSet],
  );

  const unreadMessages = useMemo(
    () => messageThreads.reduce((sum, t) => sum + (t.unreadCount ?? 0), 0),
    [messageThreads],
  );

  const activeBookings = useMemo(
    () =>
      bookingsSummary.filter((b) => ACTIVE_BOOKING_STATUSES.includes(b.statusRaw))
        .length,
    [bookingsSummary],
  );

  const value = useMemo(
    () => ({
      data: isAuthenticated ? data : null,
      savedProperties: isAuthenticated ? savedProperties : [],
      savedLoading,
      isReady: isAuthenticated && data !== null && (!savedLoading || savedFetched),
      isSaved,
      toggleSave,
      toggleCompare,
      savePendingId,
      persist,
      unreadMessages,
      hasMessages: messageThreads.length > 0,
      activeBookings,
    }),
    [
      data,
      isAuthenticated,
      savedProperties,
      savedLoading,
      savedFetched,
      isSaved,
      toggleSave,
      toggleCompare,
      savePendingId,
      persist,
      unreadMessages,
      messageThreads,
      activeBookings,
    ],
  );

  return (
    <StudentDataContext.Provider value={value}>{children}</StudentDataContext.Provider>
  );
}

const noopStudentData = {
  data: null,
  savedProperties: [],
  savedLoading: false,
  isReady: false,
  isSaved: () => false,
  toggleSave: async () => false,
  toggleCompare: () => {},
  savePendingId: null,
  persist: () => {},
  unreadMessages: 0,
  hasMessages: false,
  activeBookings: 0,
};

export function useStudentData() {
  const context = useContext(StudentDataContext);
  if (!context) {
    if (process.env.NODE_ENV === "development") {
      console.warn(
        "useStudentData called outside StudentDataProvider — using no-op defaults",
      );
    }
    return noopStudentData;
  }
  return context;
}
