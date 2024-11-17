import connection, { connectionCluster } from "./connection";
import { createUmi } from "@metaplex-foundation/umi-bundle-defaults";
import { mplCore } from "@metaplex-foundation/mpl-core";
import { dasApi } from "@metaplex-foundation/digital-asset-standard-api";
import { mplCandyMachine } from "@metaplex-foundation/mpl-candy-machine";
import { mplTokenMetadata } from "@metaplex-foundation/mpl-token-metadata";
import { mplBubblegum } from "@metaplex-foundation/mpl-bubblegum";

export const umi = createUmi(connection);
umi.use(dasApi());
umi.use(mplCore());
umi.use(mplBubblegum());
umi.use(mplCandyMachine());
umi.use(mplTokenMetadata());

export const umiCluster = createUmi(connectionCluster);
umiCluster.use(dasApi());
umiCluster.use(mplCore());
umiCluster.use(mplBubblegum());
umiCluster.use(mplCandyMachine());
umiCluster.use(mplTokenMetadata());
