import { NextRequest, NextResponse } from "next/server";
import bs58 from "bs58";
import prisma from "@/app/libs/prisma";
import { umiAh } from "@/app/libs/umiAh";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";
import { SPL_MEMO_PROGRAM_ID, SPL_SYSTEM_PROGRAM_ID } from "@metaplex-foundation/mpl-toolbox";
import { MPL_TOKEN_METADATA_PROGRAM_ID } from "@metaplex-foundation/mpl-token-metadata";
import { MPL_BUBBLEGUM_PROGRAM_ID, findLeafAssetIdPda } from "@metaplex-foundation/mpl-bubblegum";

type TxData = {
  listingId: string;
  transfers: Array<{
    source: string;
    amount: number;
    destination: string;
    tokenAddress: string;
  }>;
};

const validateSignature = async (signature: string) => {
  try {
    const umi = await umiAh();
    if (!umi) throw new Error("Server setup problem!");

    const sign = bs58.decode(signature);
    const tx = await umi.rpc.getTransaction(sign);

    if (!tx) return { success: false, message: "Transaction not found!" };

    const { message, meta } = tx;
    if (meta.err) {
      return { success: false, message: "Failed transaction!" };
    }

    const accounts = message.accounts;
    const instructions = message.instructions;

    const txData: TxData = {
      listingId: "",
      transfers: [],
    };

    for (let instruction of instructions) {
      const programId = accounts[instruction.programIndex];

      if (programId.toString() === SPL_SYSTEM_PROGRAM_ID.toString()) {
        const { accountIndexes, data } = instruction;
        const decodedData = new Uint8Array(data);

        const sourcePublicKey = accounts[accountIndexes[0]];
        const destinationPublicKey = accounts[accountIndexes[1]];
        let transferAmount = 0;

        const instructionType = decodedData[0];
        if (instructionType === 2) {
          const amount = new DataView(decodedData.buffer).getBigUint64(4, true);
          const amountSOL = Number(amount) / LAMPORTS_PER_SOL;
          transferAmount = amountSOL;
        }

        txData.transfers.push({
          amount: transferAmount,
          source: sourcePublicKey.toString(),
          destination: destinationPublicKey.toString(),
          tokenAddress: "So11111111111111111111111111111111111111112",
        });
      }

      if (programId.toString() === MPL_TOKEN_METADATA_PROGRAM_ID.toString()) {
        const { accountIndexes, data } = instruction;
        const sourcePublicKey = accounts[accountIndexes[1]];
        const destinationPublicKey = accounts[accountIndexes[3]];
        const mint = accounts[accountIndexes[4]];

        txData.transfers.push({
          amount: 1,
          source: sourcePublicKey.toString(),
          destination: destinationPublicKey.toString(),
          tokenAddress: mint.toString(),
        });
      }

      if (programId.toString() === MPL_BUBBLEGUM_PROGRAM_ID.toString()) {
        const { accountIndexes, data } = instruction;

        const sourcePublicKey = accounts[accountIndexes[1]];
        const destinationPublicKey = accounts[accountIndexes[3]];

        const nonceBytes = data.slice(104, 108);
        const nonceInt = new DataView(nonceBytes.buffer).getUint32(0, true);
        const nonce = BigInt(nonceInt);
        const merkleTree = accounts[accountIndexes[4]];
        const assetId = findLeafAssetIdPda(umi, {
          merkleTree: merkleTree,
          leafIndex: nonce,
        });
        const mint = assetId[0];

        txData.transfers.push({
          amount: 1,
          source: sourcePublicKey.toString(),
          destination: destinationPublicKey.toString(),
          tokenAddress: mint.toString(),
        });
      }

      if (programId.toString() === SPL_MEMO_PROGRAM_ID.toString()) {
        const { data } = instruction;
        let memoText = Buffer.from(data).subarray(1).toString("utf8");
        memoText = memoText.replace(/\u0000/g, "");
        memoText = memoText.replace(/[\x00-\x1F\x7F-\x9F]/g, "");
        if (memoText) {
          txData.listingId = memoText;
        }
      }
    }

    if (txData.listingId) {
      return { success: true, data: txData };
    } else {
      return { success: false, message: "Invalid transaction!" };
    }
  } catch (err) {
    console.error(err);
    return { success: false, message: "Failed to validate transaction!" };
  }
};

type Context = {
  params: Promise<{
    signature: string;
  }>;
};
export async function GET(request: NextRequest, { params }: Context) {
  try {
    const { signature } = await params;

    const umi = await umiAh();
    if (!umi) throw new Error("Server setup problem!");

    const { success, data, message } = await validateSignature(signature);

    if (!success || !data) {
      return NextResponse.json({ message: message }, { status: 400 });
    }

    const listing = await prisma.listing.findUnique({
      where: {
        id: data.listingId,
      },
    });
    if (!listing) return NextResponse.json({ message: "Listing not found!" }, { status: 404 });

    const nftTx = data.transfers.find((tx) => tx.tokenAddress === listing.mint && tx.destination === umi.payer.publicKey.toString());
    if (!nftTx) return NextResponse.json({ message: "Invalid transaction!" }, { status: 404 });

    if (listing.status === "LISTING") {
      await prisma.listing.update({
        where: {
          id: listing.id,
        },
        data: {
          status: "LISTED",
          listedAt: new Date(),
          listSignature: signature,
        },
      });
    }

    return NextResponse.json({ listing, message: "Item listed successfully!" });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: "Something went wrong!" }, { status: 500 });
  }
}
