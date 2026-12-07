import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";
import App from "./App.jsx";
import "./index.css";

// Create once, outside any component.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000, // don't refetch on every mount
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
      <Toaster richColors />
    </QueryClientProvider>
  </React.StrictMode>
);