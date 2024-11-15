import bs58 from "bs58";
import connection, { connectionCluster } from "./connection";
import { createUmi } from "@metaplex-foundation/umi-bundle-defaults";
import { mplCore } from "@metaplex-foundation/mpl-core";
import { dasApi } from "@metaplex-foundation/digital-asset-standard-api";
import { mplCandyMachine } from "@metaplex-foundation/mpl-candy-machine";
import { mplTokenMetadata } from "@metaplex-foundation/mpl-token-metadata";
import { mplBubblegum } from "@metaplex-foundation/mpl-bubblegum";
import { keypairIdentity } from "@metaplex-foundation/umi";
import { Metaplex, keypairIdentity as keypairIdentityJs } from "@metaplex-foundation/js";
import { PLATFORM_PK } from "./config";
import { Keypair } from "@solana/web3.js";

export const umi = createUmi(connection);
const privateKey = new Uint8Array(bs58.decode(PLATFORM_PK!));
const keypair = umi.eddsa.createKeypairFromSecretKey(privateKey);
umi.use(keypairIdentity(keypair));
umi.use(dasApi());
umi.use(mplCore());
umi.use(mplBubblegum());
umi.use(mplCandyMachine());
umi.use(mplTokenMetadata());

export const umiCluster = createUmi(connectionCluster);
umiCluster.use(keypairIdentity(keypair));
umiCluster.use(dasApi());
umiCluster.use(mplCore());
umiCluster.use(mplBubblegum());
umiCluster.use(mplCandyMachine());
umiCluster.use(mplTokenMetadata());

export const metaplex = new Metaplex(connection);
metaplex.use(keypairIdentityJs(Keypair.fromSecretKey(privateKey)));
