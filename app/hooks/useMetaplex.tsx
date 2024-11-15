import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { Metaplex, walletAdapterIdentity } from "@metaplex-foundation/js";

const useMetaplex = () => {
  const { connection } = useConnection();
  const wallet = useWallet();
  const metaplex = new Metaplex(connection).use(walletAdapterIdentity(wallet));
  return metaplex;
};

export default useMetaplex;
