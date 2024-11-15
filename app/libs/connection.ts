import { clusterApiUrl, Connection } from "@solana/web3.js";
import { WalletAdapterNetwork } from "@solana/wallet-adapter-base";
import { HELIUS_API_KEY, SOLANA_NETWORK } from "./config";

const getHeliusNetwork = (network: WalletAdapterNetwork) => {
  switch (network) {
    case WalletAdapterNetwork.Devnet:
      return "devnet";
    case WalletAdapterNetwork.Testnet:
      return "devnet";
    case WalletAdapterNetwork.Mainnet:
      return "mainnet";
  }
};

const endpoint = ((adapterNetwork: WalletAdapterNetwork, heliusApiKey?: string) => {
  if (heliusApiKey) {
    const heliusNetwork = getHeliusNetwork(adapterNetwork);
    return `https://${heliusNetwork}.helius-rpc.com/?api-key=${heliusApiKey}`;
  } else {
    return clusterApiUrl(adapterNetwork);
  }
})(SOLANA_NETWORK, HELIUS_API_KEY);

const connection = new Connection(endpoint, {
  commitment: "confirmed",
});

export const connectionCluster = new Connection(clusterApiUrl(SOLANA_NETWORK), {
  commitment: "confirmed",
});

export default connection;
