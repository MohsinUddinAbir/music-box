import bs58 from "bs58";
import prisma from "@/app/libs/prisma";
import connection from "./connection";
import { AES, enc } from "crypto-js";
import { createUmi } from "@metaplex-foundation/umi-bundle-defaults";
import { dasApi } from "@metaplex-foundation/digital-asset-standard-api";
import { mplCore } from "@metaplex-foundation/mpl-core";
import { mplTokenMetadata } from "@metaplex-foundation/mpl-token-metadata";
import { mplBubblegum } from "@metaplex-foundation/mpl-bubblegum";
import { keypairIdentity } from "@metaplex-foundation/umi";
import { AUCTION_HOUSE_ID, ENCRYPT_SECRET_KEY, HELIUS_API_KEY } from "./config";

export const umiAh = async () => {
  if (!HELIUS_API_KEY || !ENCRYPT_SECRET_KEY) return null;
  const auctionHouse = await prisma.auctionHouse.findUnique({
    where: {
      id: AUCTION_HOUSE_ID,
    },
  });
  if (!auctionHouse) return null;

  const umi = createUmi(connection);
  const raffleWalletPK = AES.decrypt(auctionHouse.treasuryPK, ENCRYPT_SECRET_KEY).toString(enc.Utf8);
  const privateKey = new Uint8Array(bs58.decode(raffleWalletPK));
  const keypair = umi.eddsa.createKeypairFromSecretKey(privateKey);

  umi.use(keypairIdentity(keypair));
  umi.use(mplCore());
  umi.use(dasApi());
  umi.use(mplTokenMetadata());
  umi.use(mplBubblegum());
  return umi;
};
