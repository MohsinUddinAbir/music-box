import { DasApiAsset } from "@metaplex-foundation/digital-asset-standard-api";
import { umi } from "./umi";
import { publicKey } from "@metaplex-foundation/umi";

type SPLToken = DasApiAsset & {
  token_info?: {
    symbol?: string;
    supply?: number;
    decimals?: number;
    token_program: string;
    mint_authority?: string;
    freeze_authority?: string;
    price_info?: { price_per_token: number; currency: string };
  };
};

export const getTokenPriceUSD = async (mintAddress: string) => {
  try {
    const assetId = publicKey(mintAddress);
    const asset = await umi.rpc.getAsset(assetId);
    const token = asset as SPLToken;
    if (token.token_info?.price_info?.price_per_token) {
      return token.token_info?.price_info?.price_per_token;
    }
    return null;
  } catch (err) {
    console.log(err);
    return null;
  }
};

export const getTokenConversation = async (fromMint: string, toMint: string, amount: number) => {
  const fromPirce = await getTokenPriceUSD(fromMint);
  const toPrice = await getTokenPriceUSD(toMint);
  if (fromPirce && toPrice) {
    const price = fromPirce / toPrice;
    return price * amount;
  } else {
    return null;
  }
};
