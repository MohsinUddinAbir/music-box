"use client";

import bs58 from "bs58";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { useWallet } from "@solana/wallet-adapter-react";
import { getCsrfToken, signIn, signOut, useSession } from "next-auth/react";
import { SigninMessage } from "@/app/utils/SigninMessage";

function AppLoginProvider({ children }: { children: React.ReactNode }) {
  const wallet = useWallet();
  const walletModal = useWalletModal();
  const { data: session, status: authStatus } = useSession();
  const loading = useRef(false);
  const [rejected, setRejected] = useState(false);

  const handleSignIn = useCallback(async () => {
    try {
      if (!wallet.connected) {
        walletModal.setVisible(true);
      }

      const csrf = await getCsrfToken();
      if (!wallet.publicKey || !csrf || !wallet.signMessage) return;

      setRejected(false);

      const message = new SigninMessage({
        domain: window.location.host,
        publicKey: wallet.publicKey?.toBase58(),
        statement: `Sign this message to sign in to the app.`,
        nonce: csrf,
      });

      const data = new TextEncoder().encode(message.prepare());
      const signature = await wallet.signMessage(data);
      const serializedSignature = bs58.encode(signature);

      await signIn("credentials", {
        message: JSON.stringify(message),
        redirect: false,
        signature: serializedSignature,
      });
    } catch (err) {
      console.error(err);
      setRejected(true);
    }
  }, [wallet, walletModal]);

  useEffect(() => {
    const handleCheckLogin = async () => {
      if (loading.current || authStatus === "loading") return;
      if (rejected || (!wallet.connected && authStatus === "authenticated")) {
        if (wallet.connected) await wallet.disconnect();
        if (authStatus === "authenticated") await signOut({ redirect: true });
      } else if ((wallet.connected && authStatus === "unauthenticated") || (wallet.publicKey && session && session.user.wallet !== wallet.publicKey.toBase58())) {
        loading.current = true;
        await handleSignIn();
        loading.current = false;
      }
    };

    handleCheckLogin();
  }, [wallet, wallet.connected, wallet.publicKey, rejected, session, authStatus, handleSignIn]);

  return <div>{children}</div>;
}

export default AppLoginProvider;
