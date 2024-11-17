import { WalletAdapterNetwork } from "@solana/wallet-adapter-base";

export const PLATFORM_PK = process.env.APP_PK;

export const NEXT_BASE_URL = process.env.NEXT_BASE_URL;

export const SOLANA_NETWORK = (() => {
  const network = process.env.SOLANA_NETWORK as WalletAdapterNetwork;
  if (network && Object.values(WalletAdapterNetwork).includes(network)) {
    return network;
  }
  return WalletAdapterNetwork.Mainnet;
})();

export const HELIUS_API_KEY = process.env.HELIUS_API_KEY;
export const ENCRYPT_SECRET_KEY = process.env.ENCRYPT_SECRET_KEY!;

export const MERKLE_TREE_ADDRESS = "2HduUwZ7jTRVWJmzjbdhTi2xqeNVsmUt46zrMibu59sL";
export const AUCTION_HOUSE_ID = "2dNHEx3PGLiTyMNkJKXMQMNcQ2g9bChzXFMGpKTDhSEp";
export const AUCTION_HOUSE_ADDRESS = "2dNHEx3PGLiTyMNkJKXMQMNcQ2g9bChzXFMGpKTDhSEp";
export const FEE_DESTINATION_ADDRESS = "HmByAeLgkXxeWEYeKdQRFkkXdZBK9PYUaVd7gD3ZmnR3";

export const SELLER_FEE_PERCENT = 5; // %
export const COLLECTION_CREATION_FEE = 0.05; // SOL

export const TWITTER_CLIENT_ID = process.env.TWITTER_CLIENT_ID!;
export const TWITTER_CLIENT_SECRET = process.env.TWITTER_CLIENT_SECRET!;

export const DISCORD_BOT_TOKEN = process.env.DISCORD_BOT_TOKEN!;
export const DISCORD_CLIENT_ID = process.env.DISCORD_CLIENT_ID!;
export const DISCORD_CLIENT_SECRET = process.env.DISCORD_CLIENT_SECRET!;
