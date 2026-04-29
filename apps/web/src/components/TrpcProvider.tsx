"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { api, queryClient, trpcClient } from "@/lib/trpc/client";
import { Toaster } from "react-hot-toast";

export function TrpcProvider({ children }: { children: React.ReactNode }) {
  return (
    <api.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: "#111827",
              color: "#f9fafb",
              border: "1px solid rgba(255, 255, 255, 0.12)",
            },
            error: {
              duration: 5000,
            },
          }}
        />
      </QueryClientProvider>
    </api.Provider>
  );
}
