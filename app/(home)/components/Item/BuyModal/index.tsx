"use client";

import bs58 from "bs58";
import toast from "react-hot-toast";
import useUmi from "@/app/hooks/useUmi";
import LoaderTx from "@/app/components/Common/LoaderTx";
import { NftData } from "@/types/nft-types";
import { FormEvent, useCallback, useState } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { ParsedAccountData, PublicKey, Transaction } from "@solana/web3.js";
import { publicKey, sol, transactionBuilder } from "@metaplex-foundation/umi";
import { addMemo, createTokenIfMissing, findAssociatedTokenPda, transferSol, transferTokens } from "@metaplex-foundation/mpl-toolbox";
import Modal from "@/app/components/Common/Modal";
import DisplayImage from "@/app/components/Common/DisplayImage";

type Props = {
  nft: NftData;
  handleClose: () => void;
};

const BuyModal = ({ nft, handleClose }: Props) => {
  const umi = useUmi();
  const wallet = useWallet();
  const { connection } = useConnection();
  const [loading, setLoading] = useState(false);

  const getTokenDecimals = useCallback(
    async (mintAddress: string) => {
      const acInfo = await connection.getParsedAccountInfo(new PublicKey(mintAddress));
      const acData = acInfo.value?.data as ParsedAccountData;
      const decimals = acData.parsed.info.decimals as number;
      return decimals;
    },
    [connection]
  );

  const handleTransfer = useCallback(
    async (tokenMint: string, priceAmount: number, toPublicKey: string, ref: string, feeAmount?: number, feeToPublicKey?: string) => {
      try {
        let builder = transactionBuilder();

        if (feeAmount && feeAmount > 0 && feeToPublicKey) {
          // const feeTokenAddress = publicKey("So11111111111111111111111111111111111111112");
          const feeDestination = publicKey(feeToPublicKey);
          const builder1 = transferSol(umi, {
            destination: feeDestination,
            amount: sol(feeAmount),
          });
          builder = builder.add(builder1);
        }

        const priceTokenAddress = publicKey(tokenMint);
        const priceDestination = publicKey(toPublicKey);

        if (priceTokenAddress.toString() == "So11111111111111111111111111111111111111112") {
          const builder2 = transferSol(umi, {
            destination: priceDestination,
            amount: sol(priceAmount),
          });
          builder = builder.add(builder2);
        } else {
          const sourceTokenAccount = findAssociatedTokenPda(umi, {
            mint: priceTokenAddress,
            owner: umi.payer.publicKey,
          });

          const destinationTokenAccount = findAssociatedTokenPda(umi, {
            mint: priceTokenAddress,
            owner: priceDestination,
          });

          const decimals = await getTokenDecimals(priceTokenAddress);
          if (decimals === undefined) {
            throw new Error("Error getting token decimals!");
          }
          const integerAmount = priceAmount * Math.pow(10, decimals);

          builder = builder.add(createTokenIfMissing(umi, { mint: priceTokenAddress, owner: priceDestination }));
          builder = builder.add(
            transferTokens(umi, {
              source: sourceTokenAccount,
              destination: destinationTokenAccount,
              amount: integerAmount,
            })
          );
        }

        const builder3 = addMemo(umi, {
          memo: ref,
        });
        builder = builder.add(builder3);

        const result = await builder.sendAndConfirm(umi);
        const signature = bs58.encode(result.signature);
        return signature;
      } catch (err: any) {
        console.error("Transaction failed:", err);
        toast.error("Transaction failed: " + err.message);
        return null;
      }
    },
    [umi, getTokenDecimals]
  );

  const handleBuyItem = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    try {
      if (!nft.listing) return;
      await handleTransfer("So11111111111111111111111111111111111111112", nft.listing.price, "24tNTNDBzzYtyQ3hRbR38oQy3nW4pAtDKRVCkbwtH2R5", "");
    } catch (error) {
      console.error("Transaction error:", error);
    }
  };

  return (
    <Modal visible={true} setVisible={() => handleClose()} outerClassName="!bg-gray-900">
      <div>
        <div className="font-semibold text-2xl">Buy NFT</div>
        <form onSubmit={handleBuyItem}>
          <div className="mt-4 w-full p-3 flex items-center justify-between rounded-xl border border-gray-600 bg-gray-900 overflow-hidden">
            <div className="flex gap-5">
              <div className="w-16 h-16 rounded-lg bg-gray-800 border border-gray-600 shadow overflow-hidden">
                <div className="w-full h-full relative overflow-hidden">{nft.image && <DisplayImage className="object-contain" src={nft.image} alt="" fill />}</div>
              </div>
              <div>
                <div className="mt-1 text-base font-semibold text-gray-200">{nft.name}</div>
                <div className="mt-2 text-gray-400">{nft.collectionName}</div>
              </div>
            </div>
          </div>
          <div className="mt-6">
            <div className="mb-3 uppercase">Confirm buy item</div>
          </div>

          <div className="mt-6">
            <button type="submit" disabled={loading} className={"button w-full"}>
              List
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

export default BuyModal;
