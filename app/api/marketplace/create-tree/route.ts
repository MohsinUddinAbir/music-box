import { NextRequest, NextResponse } from "next/server";
import bs58 from "bs58";
import { umi } from "@/app/libs/umi";
import { generateSigner } from "@metaplex-foundation/umi";
import { createTree } from "@metaplex-foundation/mpl-bubblegum";

export async function GET(request: NextRequest) {
  try {
    const merkleTree = generateSigner(umi);

    const builder = await createTree(umi, {
      public: true,
      merkleTree,
      maxDepth: 14,
      maxBufferSize: 64,
    });
    const result = await builder.sendAndConfirm(umi);

    console.log(merkleTree.publicKey.toString());

    const signature = bs58.encode(result.signature);
    console.log(signature);

    return NextResponse.json({ signature, merkleTree: merkleTree.publicKey.toString() });
  } catch (error) {
    console.error("Error creating transaction:", error);
    return NextResponse.json({ error: "Error creating transaction" }, { status: 500 });
  }
}
