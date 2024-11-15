import bs58 from "bs58";
import axios from "axios";
import { umi } from "./umi";
import { CollectionData, NftData } from "@/types/nft-types";
import { publicKey } from "@metaplex-foundation/umi";
import { DasApiAsset } from "@metaplex-foundation/digital-asset-standard-api";
import { TokenStandard } from "@metaplex-foundation/mpl-token-metadata";
import { SigninMessage } from "@/app/utils/SigninMessage";
import { PublicKey } from "@solana/web3.js";

export const validateSignature = async (message: string, signature: string) => {
  try {
    const signinMessage = new SigninMessage(JSON.parse(message));
    const validationResult = await signinMessage.validate(signature);
    if (!validationResult) throw new Error("Could not validate the signed message");
    return signinMessage.publicKey;
  } catch (e) {
    return null;
  }
};

export const validateAccount = (account: string): boolean => {
  try {
    const key = new PublicKey(account);
    const isValid = PublicKey.isOnCurve(key.toBytes());
    return isValid;
  } catch (err) {
    return false;
  }
};

export const getAsset = async (mintAddress: string): Promise<DasApiAsset | null> => {
  try {
    const asset = await umi.rpc.getAsset(publicKey(mintAddress));
    if (!asset) return null;
    return asset;
  } catch (err) {
    console.log(err);
    return null;
  }
};

export const getAssetBatch = async (ids: Array<string>): Promise<Array<DasApiAsset>> => {
  try {
    const validIds: string[] = [];
    for (let id of ids) {
      const isValid = validateAccount(id);
      if (isValid) {
        validIds.push(id);
      }
    }
    const assets = await umi.rpc.call("getAssetBatch", [validIds]);
    if (assets && Array.isArray(assets)) {
      return assets;
    } else {
      return [];
    }
  } catch (err) {
    console.log(err);
    return [];
  }
};

export const prepareNftData = (asset: DasApiAsset) => {
  let image = "";
  let links = asset.content.links;
  if (!links) return null;
  if (Array.isArray(links)) {
    if (links.length > 0 && links[0].image && typeof links[0].image == "string") {
      image = links[0].image;
    }
  } else {
    // @ts-ignore
    if (links.image && typeof links.image == "string") {
      // @ts-ignore
      image = links.image;
    }
  }

  let tokenStandard: TokenStandard | null = null;
  let ts = asset.content.metadata.token_standard;
  if (ts) {
    switch (ts) {
      case "NonFungible":
        tokenStandard = TokenStandard.NonFungible;
        break;
      case "FungibleAsset":
        tokenStandard = TokenStandard.FungibleAsset;
        break;
      case "Fungible":
        tokenStandard = TokenStandard.Fungible;
        break;
      case "NonFungibleEdition":
        tokenStandard = TokenStandard.NonFungibleEdition;
        break;
      case "ProgrammableNonFungible":
        tokenStandard = TokenStandard.ProgrammableNonFungible;
        break;
      case "ProgrammableNonFungibleEdition":
        tokenStandard = TokenStandard.ProgrammableNonFungibleEdition;
        break;
    }
  }

  let collection: string | undefined = undefined;
  let collectionName: string | undefined = undefined;
  if (asset.grouping.length > 0) {
    if (asset.grouping[0].group_key == "collection") {
      collection = asset.grouping[0].group_value;
      collectionName = asset.content.metadata.symbol;
    }
  }

  const data: NftData = {
    mint: asset.id,
    owner: asset.ownership.owner,
    supply: 1,
    collection,
    collectionName,
    name: asset.content.metadata.name,
    image,
    symbol: asset.content.metadata.symbol,
    royalty: asset.royalty,
    description: asset.content.metadata.description,
    isCompressed: asset.compression.compressed,
    interface: asset.interface,
    tokenStandard: tokenStandard ?? 0,
    files: asset.content.files,
    creators: asset.creators,
    attributes: asset.content.metadata.attributes,
  };

  return data;
};

export const prepareMusicNftData = (asset: DasApiAsset) => {
  const files = asset.content.files;
  if (!files) return null;

  let category: {
    type: "image" | "audio" | "video";
    url: string;
  } | null = null;

  const audio = files.find((file) => file.mime?.startsWith("audio"));
  if (audio && audio.uri) {
    category = {
      type: "audio",
      url: audio.uri,
    };
  }

  const video = files.find((file) => file.mime?.startsWith("video"));
  if (video && video.uri) {
    category = {
      type: "video",
      url: video.uri,
    };
  }
  if (!category) return null;

  const links = asset.content.links;
  let image = "";
  if (!links) return null;
  if (Array.isArray(links)) {
    if (links.length > 0 && links[0].image && typeof links[0].image == "string") {
      image = links[0].image;
    }
  } else {
    // @ts-ignore
    if (links.image && typeof links.image == "string") {
      // @ts-ignore
      image = links.image;
    }
  }

  let tokenStandard: TokenStandard | null = null;
  let ts = asset.content.metadata.token_standard;
  if (ts) {
    switch (ts) {
      case "NonFungible":
        tokenStandard = TokenStandard.NonFungible;
        break;
      case "FungibleAsset":
        tokenStandard = TokenStandard.FungibleAsset;
        break;
      case "Fungible":
        tokenStandard = TokenStandard.Fungible;
        break;
      case "NonFungibleEdition":
        tokenStandard = TokenStandard.NonFungibleEdition;
        break;
      case "ProgrammableNonFungible":
        tokenStandard = TokenStandard.ProgrammableNonFungible;
        break;
      case "ProgrammableNonFungibleEdition":
        tokenStandard = TokenStandard.ProgrammableNonFungibleEdition;
        break;
    }
  }

  let collection: string | undefined = undefined;
  let collectionName: string | undefined = undefined;
  if (asset.grouping.length > 0) {
    const group = asset.grouping.find((g) => g.group_key === "collection");
    if (group) {
      collection = group.group_value;
      collectionName = asset.content.metadata.symbol;
    }
  }

  const data: NftData = {
    mint: asset.id,
    owner: asset.ownership.owner,
    supply: 1,
    collection,
    collectionName,
    name: asset.content.metadata.name,
    image,
    symbol: asset.content.metadata.symbol,
    royalty: asset.royalty,
    description: asset.content.metadata.description,
    isCompressed: asset.compression.compressed,
    interface: asset.interface,
    tokenStandard: tokenStandard ?? 0,
    files: asset.content.files,
    creators: asset.creators,
    attributes: asset.content.metadata.attributes,
    category,
  };

  return data;
};

export const prepareCollectionData = (asset: DasApiAsset) => {
  const links = asset.content.links;
  let image = "";
  if (Array.isArray(links)) {
    if (links.length > 0 && links[0].image && typeof links[0].image == "string") {
      image = links[0].image;
    }
  } else {
    // @ts-ignore
    if (links.image && typeof links.image == "string") {
      // @ts-ignore
      image = links.image;
    }
  }

  const data: CollectionData = {
    mint: asset.id,
    owner: asset.ownership.owner,
    name: asset.content.metadata.name,
    image,
    symbol: asset.content.metadata.symbol,
    royalty: asset.royalty,
    description: asset.content.metadata.description,
    interface: asset.interface,
    attributes: asset.content.metadata.attributes,
  };
  return data;
};

export const getMeAssetByMint = async (address: string) => {
  try {
    const response = await axios.get<NftData>(`https://api-mainnet.magiceden.dev/v2/tokens/${address}`);
    if (!response.data || !response.data.mint) {
      throw new Error("Asset not found");
    }
    return response.data;
  } catch (err) {
    console.log(err);
    return null;
  }
};

const collection = {
  interface: "MplCoreCollection",
  id: "4sK4zjjEooX56eFJMc1vZhiyZT8NHRTkckN7YMg314t5",
  content: {
    $schema: "https://schema.metaplex.com/nft1.0.json",
    json_uri: "https://arweave.net/FqHKrdeXmBxom5mXCe5HzsoaodUY6XZVvJ1Nc53hyyju",
    files: [
      {
        uri: "https://arweave.net/7aGuiefGH3jHtD1126f5P3zaxuLmfCCAKuVWuNSmsAk8",
        cdn_uri: "https://cdn.helius-rpc.com/cdn-cgi/image//https://arweave.net/7aGuiefGH3jHtD1126f5P3zaxuLmfCCAKuVWuNSmsAk8",
        mime: "image/png",
      },
    ],
    metadata: { description: "My test collection", name: "My Collection", symbol: "" },
    links: { image: "https://arweave.net/7aGuiefGH3jHtD1126f5P3zaxuLmfCCAKuVWuNSmsAk8" },
  },
  authorities: [{ address: "4Bc9MBNq7N4W5aaKngaMZQmm3hD7Hh3WejCkptkwRf5y", scopes: ["full"] }],
  compression: { eligible: false, compressed: false, data_hash: "", creator_hash: "", asset_hash: "", tree: "", seq: 0, leaf_id: 0 },
  grouping: [],
  royalty: { royalty_model: "creators", target: null, percent: 0, basis_points: 0, primary_sale_happened: false, locked: false },
  creators: [],
  ownership: { frozen: false, delegated: false, delegate: null, ownership_model: "single", owner: "4Bc9MBNq7N4W5aaKngaMZQmm3hD7Hh3WejCkptkwRf5y" },
  supply: null,
  mutable: true,
  burnt: false,
  plugins: {},
  mpl_core_info: { num_minted: 0, current_size: 0, plugins_json_version: 1 },
  external_plugins: [],
};
