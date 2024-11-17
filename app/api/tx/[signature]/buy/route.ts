import { NextRequest, NextResponse } from "next/server";
import bs58 from "bs58";
import prisma from "@/app/libs/prisma";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";
import { addMemo, SPL_MEMO_PROGRAM_ID, SPL_SYSTEM_PROGRAM_ID, transferSol } from "@metaplex-foundation/mpl-toolbox";
import { getAssetWithProof, transfer } from "@metaplex-foundation/mpl-bubblegum";
import { umiAh } from "@/app/libs/umiAh";
import { publicKey, transactionBuilder } from "@metaplex-foundation/umi";
import { sol } from "@metaplex-foundation/umi";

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

const handleDistributeTokens = async (nftMint: string, nftToPubilcKey: string, priceAmount: number, priceToPublicKey: string, ref: string) => {
  try {
    const umi = await umiAh();
    if (!umi) throw new Error("Server setup problem!");

    const assetId = publicKey(nftMint);
    const nftDestination = publicKey(nftToPubilcKey);

    let builder = transactionBuilder();

    const assetWithProof = await getAssetWithProof(umi, assetId);
    const builder1 = transfer(umi, {
      ...assetWithProof,
      leafOwner: umi.identity,
      newLeafOwner: nftDestination,
    });
    builder = builder.add(builder1);

    const priceDestination = publicKey(priceToPublicKey);
    const builder2 = transferSol(umi, {
      destination: priceDestination,
      amount: sol(priceAmount),
    });
    builder = builder.add(builder2);

    const builder3 = addMemo(umi, {
      memo: ref,
    });
    builder = builder.add(builder3);

    const result = await builder.sendAndConfirm(umi);
    const signature = bs58.encode(result.signature);
    return signature;
  } catch (err: any) {
    console.error("Transaction failed:", err);
    return null;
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
      include: {
        user: {
          select: {
            id: true,
            name: true,
            wallet: true,
            avatar: true,
          },
        },
      },
    });
    if (!listing) return NextResponse.json({ message: "Listing not found!" }, { status: 404 });

    const priceTx = data.transfers.find((tx) => tx.amount === listing.price && tx.destination === umi.payer.publicKey.toString());
    if (!priceTx) return NextResponse.json({ message: "Invalid transaction!" }, { status: 404 });

    if (!["SOLD", "WITHDRAWN", "COMPLETED"].includes(listing.status)) {
      await prisma.listing.update({
        where: {
          id: listing.id,
        },
        data: {
          buyerWallet: priceTx.source,
          status: "SOLD",
          soldAt: new Date(),
          soldSignature: signature,
        },
      });

      const completeSignature = await handleDistributeTokens(listing.mint, priceTx.source, listing.price, listing.user.wallet, listing.id);

      await prisma.listing.update({
        where: {
          id: listing.id,
        },
        data: {
          buyerWallet: priceTx.source,
          status: "COMPLETED",
          completedAt: new Date(),
          completeSignature: completeSignature,
        },
      });
    }

    return NextResponse.json({ listing, message: "Item bought successfully!" });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: "Something went wrong!" }, { status: 500 });
  }
}
