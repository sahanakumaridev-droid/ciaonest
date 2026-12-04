"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/api/queryClient";
import { AuthProvider } from "@/context/AuthContext";
import { StudentDataProvider } from "@/context/StudentDataContext";
import MessageRealtimeProvider from "@/components/providers/MessageRealtimeProvider";
import WebPushRegistrar from "@/components/providers/WebPushRegistrar";

export default function AppProviders({ children }) {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MessageRealtimeProvider>
          <WebPushRegistrar />
          <StudentDataProvider>{children}</StudentDataProvider>
        </MessageRealtimeProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
