import type { Umi } from "@metaplex-foundation/umi";
import { createUmi } from "@metaplex-foundation/umi-bundle-defaults";
import { walletAdapterIdentity } from "@metaplex-foundation/umi-signer-wallet-adapters";
import { dasApi } from "@metaplex-foundation/digital-asset-standard-api";
import { mplCore } from "@metaplex-foundation/mpl-core";
import { mplTokenMetadata } from "@metaplex-foundation/mpl-token-metadata";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { ReactNode } from "react";
import { createContext, useContext } from "react";
import { irysUploader } from "@metaplex-foundation/umi-uploader-irys";
import { mplBubblegum } from "@metaplex-foundation/mpl-bubblegum";

type UmiContext = {
  umi: Umi | null;
};

const DEFAULT_CONTEXT: UmiContext = {
  umi: null,
};

const AppUmiContext = createContext<UmiContext>(DEFAULT_CONTEXT);

export function useUmi(): Umi {
  const umi = useContext(AppUmiContext).umi;
  if (!umi) {
    throw new Error("Umi context was not initialized. " + "Did you forget to wrap your app with <UmiProvider />?");
  }
  return umi;
}

export const AppUmiProvider = ({ children }: { children: ReactNode }) => {
  const { connection } = useConnection();
  const wallet = useWallet();

  // Create Umi instance
  const umi = createUmi(connection);
  umi.use(walletAdapterIdentity(wallet));
  umi.use(mplCore());
  umi.use(dasApi());
  umi.use(irysUploader());
  umi.use(mplTokenMetadata());
  umi.use(mplBubblegum());

  return <AppUmiContext.Provider value={{ umi }}>{children}</AppUmiContext.Provider>;
};
