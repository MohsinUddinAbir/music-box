// import { clusterApiUrl } from '@solana/web3.js'
import { WalletAdapterNetwork } from "@solana/wallet-adapter-base";
import { WebUploader } from "@irys/web-upload";
import { WebSolana } from "@irys/web-upload-solana";
import { Connection } from "@solana/web3.js";
import { WalletContextState } from "@solana/wallet-adapter-react";

export const getIrysUploader = async (connection: Connection, wallet: WalletContextState) => {
  try {
    const irysUploader = await WebUploader(WebSolana).withRpc(connection.rpcEndpoint).withProvider(wallet);
    console.log(`Connected to Irys: ${irysUploader.address}`);
    return irysUploader;
  } catch (error) {
    console.error("Error connecting to Irys:", error);
    throw new Error("Error connecting to Irys");
  }
};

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

export const getEndpoint = (adapterNetwork: WalletAdapterNetwork, heliusApiKey: string) => {
  const solnet = Object.values(WalletAdapterNetwork).includes(adapterNetwork) ? adapterNetwork : WalletAdapterNetwork.Mainnet;
  const network = getHeliusNetwork(solnet);
  const endpoint = `https://${network}.helius-rpc.com/?api-key=${heliusApiKey}`;
  // const endpoint = clusterApiUrl(solnet);
  return endpoint;
};

export const getErrorResponseMessage = (error: any, defaultMessage?: string) => {
  let message = defaultMessage || "Something went wrong, Please try again later!.";
  if (error && error.response && error.response.data && error.response.data.message && typeof error.response.data.message == "string") {
    message = error.response.data.message;
  }
  return message;
};

export const truncateString = (fullStr: string, strLen: number, separator?: string) => {
  if (fullStr.length <= strLen) return fullStr;
  separator = separator || "...";
  let sepLen = separator.length,
    charsToShow = strLen - sepLen,
    frontChars = Math.ceil(charsToShow / 2),
    backChars = Math.floor(charsToShow / 2);
  return fullStr.substring(0, frontChars) + separator + fullStr.substring(fullStr.length - backChars);
};
