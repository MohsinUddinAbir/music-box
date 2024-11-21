import { getEndpoint } from "@/app/utils/helpers";
import { WalletAdapterNetwork } from "@solana/wallet-adapter-base";
import { Dispatch, ReactNode, SetStateAction, createContext, useContext, useMemo, useState } from "react";

type Props = {
   children: ReactNode;
};

type ContextTypes = {
   endpoint: string;
   network: WalletAdapterNetwork;
   setNetwork: Dispatch<SetStateAction<WalletAdapterNetwork>>;
};

const heliusApiKey = process.env.NEXT_PUBLIC_HELIUS_API_KEY as string;
const adapterNetwork = process.env.NEXT_PUBLIC_SOLANA_NETWORK as WalletAdapterNetwork;

export const AppNetworkContext = createContext<ContextTypes>({} as ContextTypes);

export function useNetworkConfig() {
   return useContext(AppNetworkContext);
}

const AppNetworkProvider = ({ children }: Props) => {
   const [network, setNetwork] = useState<WalletAdapterNetwork>(
      Object.values(WalletAdapterNetwork).includes(adapterNetwork) ? adapterNetwork : WalletAdapterNetwork.Mainnet
   );
   const endpoint = useMemo(() => getEndpoint(network, heliusApiKey), [network]);
   return <AppNetworkContext.Provider value={{ network, endpoint, setNetwork }}>{children}</AppNetworkContext.Provider>;
};

export default AppNetworkProvider;
