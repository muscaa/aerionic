"use client";

import { LayoutProps } from "@/components/layouts";
import {
    QueryClient,
    QueryClientProvider,
} from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";

export const queryClient = new QueryClient();

export function ClientLayout(props: LayoutProps) {
    return (
        <QueryClientProvider client={queryClient}>
            {/* the marketing pages and sign-in stay dark regardless, via `theme-dark` on their layouts */}
            <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
                {props.children}
            </ThemeProvider>
        </QueryClientProvider>
    );
}
