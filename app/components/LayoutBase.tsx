"use client";

import React from "react";
import { Toaster } from "react-hot-toast";
import { SessionProvider } from "next-auth/react";
import AppWalletProvider from "@/app/components/Contexts/AppWalletProvider";
import AppThemeProvider from "@/app/components/Contexts/AppThemeProvider";
import AppLoginProvider from "./Contexts/AppLoginProvider";
import AppNetworkProvider from "./Contexts/AppNetworkProvider";

export default function LayoutBase({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AppNetworkProvider>
      <AppWalletProvider>
        <SessionProvider>
          <AppLoginProvider>
            <AppThemeProvider>
              <Toaster />
              {children}
            </AppThemeProvider>
          </AppLoginProvider>
        </SessionProvider>
      </AppWalletProvider>
    </AppNetworkProvider>
  );
}
