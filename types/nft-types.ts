import { DasApiAssetInterface, DasApiAssetCreator, DasApiAssetRoyalty } from "@metaplex-foundation/digital-asset-standard-api";
import { TokenStandard } from "@metaplex-foundation/mpl-token-metadata";
import { Listing } from "@prisma/client";

export type DigitalCollectionData = {
  mint: string;
  name: string;
  image?: string;
  symbol?: string;
  description?: string;
  updateAuthority: string;
};

export type CollectionData = {
  mint: string;
  owner: string;
  name: string;
  image: string;
  symbol: string;
  description?: string;
  royalty?: DasApiAssetRoyalty;
  interface: DasApiAssetInterface;
  attributes?: Array<{
    trait_type?: string;
    value?: string;
    [key: string]: unknown;
  }>;
};

export type NftData = {
  mint: string;
  owner: string;
  supply?: number;
  collection?: string;
  collectionName?: string;
  name: string;
  image: string;
  symbol: string;
  description?: string;
  isCompressed: boolean;
  royalty?: DasApiAssetRoyalty;
  interface: DasApiAssetInterface;
  tokenStandard: TokenStandard;
  category?: {
    type: "image" | "audio" | "video";
    url: string;
  };
  files?: Array<{
    uri?: string;
    mime?: string;
    [key: string]: unknown;
  }>;
  creators: Array<DasApiAssetCreator>;
  attributes?: Array<{
    trait_type?: string;
    value?: string;
    [key: string]: unknown;
  }>;
  listing?: Listing | null;
};

export type MeNftData = {
  mint: string;
  owner: string;
  supply: number;
  delegate?: string;
  collection?: string;
  collectionName?: string;
  name: string;
  updateAuthority: string;
  primarySaleHappened: boolean;
  sellerFeeBasisPoints: number;
  image: string;
  tokenStandard?: 1 | 2 | 3 | 4 | 5 | -1;
  animationUrl?: string;
  externalUrl?: string;
  attributes?: {
    trait_type: string;
    value: string;
  };
  properties?: {
    files: Array<{
      uri: string;
      type: string;
      cdn?: boolean;
    }>;
    category: string;
    creators: Array<{
      address?: string;
      verified?: boolean;
      share?: number;
    }>;
  };
  listStatus?: "listed" | "unlisted";
  price?: number;
  tokenAddress?: string;
  isCompressed?: boolean;
};
