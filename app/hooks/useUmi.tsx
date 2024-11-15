import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { createUmi } from "@metaplex-foundation/umi-bundle-defaults";
import { mplCore } from "@metaplex-foundation/mpl-core";
import { dasApi } from "@metaplex-foundation/digital-asset-standard-api";
import { mplCandyMachine } from "@metaplex-foundation/mpl-candy-machine";
import { mplTokenMetadata } from "@metaplex-foundation/mpl-token-metadata";
import { walletAdapterIdentity } from "@metaplex-foundation/umi-signer-wallet-adapters";
import { mplBubblegum } from "@metaplex-foundation/mpl-bubblegum";
import { irysUploader } from "@metaplex-foundation/umi-uploader-irys";

const useUmi = () => {
  const { connection } = useConnection();
  const wallet = useWallet();
  const umi = createUmi(connection)
    .use(dasApi())
    .use(mplCore())
    .use(irysUploader())
    .use(mplBubblegum())
    .use(mplCandyMachine())
    .use(mplTokenMetadata())
    .use(walletAdapterIdentity(wallet));
  return umi;
};

export default useUmi;
