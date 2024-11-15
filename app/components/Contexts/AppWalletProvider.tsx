"use client";

import React, { useMemo } from "react";
import { useNetworkConfig } from "./AppNetworkProvider";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";
import { ConnectionProvider, WalletProvider } from "@solana/wallet-adapter-react";
import { PhantomWalletAdapter, SolflareWalletAdapter, LedgerWalletAdapter, MathWalletAdapter } from "@solana/wallet-adapter-wallets";
import "@solana/wallet-adapter-react-ui/styles.css";

function AppWalletProvider({ children }: { children: React.ReactNode }) {
  const { network, endpoint } = useNetworkConfig();
  // const endpoint = useMemo(() => clusterApiUrl(network), [network])
  const wallets = useMemo(
    () => [new PhantomWalletAdapter({ network }), new SolflareWalletAdapter({ network }), new MathWalletAdapter({ network }), new LedgerWalletAdapter()],
    [network]
  );

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider> {children}</WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}

export default AppWalletProvider;
