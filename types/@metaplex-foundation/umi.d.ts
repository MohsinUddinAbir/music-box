import { DasApiInterface } from "@metaplex-foundation/digital-asset-standard-api";
import { RpcInterface } from "@metaplex-foundation/umi";

declare module "@metaplex-foundation/umi" {
  interface Umi {
    rpc: RpcInterface & DasApiInterface;
  }
}
