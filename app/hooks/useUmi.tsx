import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { createUmi } from "@metaplex-foundation/umi-bundle-defaults";
import { mplCore } from "@metaplex-foundation/mpl-core";
import { dasApi } from "@metaplex-foundation/digital-asset-standard-api";
import { mplCandyMachine } from "@metaplex-foundation/mpl-candy-machine";
import { mplTokenMetadata } from "@metaplex-foundation/mpl-token-metadata";
import { walletAdapterIdentity } from "@metaplex-foundation/umi-signer-wallet-adapters";
import { mplBubblegum } from "@metaplex-foundation/mpl-bubblegum";

const useUmi = () => {
  const { connection } = useConnection();
  const wallet = useWallet();
  const umi = createUmi(connection);
  umi.use(walletAdapterIdentity(wallet));
  umi.use(dasApi());
  umi.use(mplCore());
  umi.use(mplBubblegum());
  umi.use(mplCandyMachine());
  umi.use(mplTokenMetadata());
  return umi;
};

export default useUmi;
