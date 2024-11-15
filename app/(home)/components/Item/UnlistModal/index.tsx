"use client";

import bs58 from "bs58";
import toast from "react-hot-toast";
import useUmi from "@/app/hooks/useUmi";
import { NftData } from "@/types/nft-types";
import { FormEvent, useState } from "react";
import { Transaction } from "@solana/web3.js";
import Modal from "@/app/components/Common/Modal";
import DisplayImage from "@/app/components/Common/DisplayImage";
import { useWallet } from "@solana/wallet-adapter-react";

type Props = {
  nft: NftData;
  handleClose: () => void;
};

const UnlistModal = ({ nft, handleClose }: Props) => {
  const umi = useUmi();
  const wallet = useWallet();
  const [loading, setLoading] = useState(false);

  const handleUnlistItem = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    try {
      if (!wallet.publicKey || !wallet.signTransaction) return;
      const publicKey = wallet.publicKey; // Replace with the actual public key

      const createResponse = await fetch("/api/create-tx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publicKey }),
      });
      const { transaction: transactionBase58 } = await createResponse.json();

      console.log(transactionBase58);

      // Decode and deserialize the transaction
      const transactionBuffer = bs58.decode(transactionBase58);
      const transaction = Transaction.from(transactionBuffer);

      // Request signature from the wallet (e.g., using Phantom)
      const signedTransaction = await wallet.signTransaction(transaction);

      // Send the signed transaction to the backend
      const signedTransactionBase58 = bs58.encode(signedTransaction.serialize());
      console.log(signedTransactionBase58);

      // const submitResponse = await fetch("/api/submit-tx", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify({
      //     transaction: signedTransactionBase58,
      //   }),
      // });

      // const result = await submitResponse.json();

      // console.log(result);
    } catch (error) {
      console.error("Transaction error:", error);
    }
  };

  return (
    <Modal visible={true} setVisible={() => handleClose()} outerClassName="!bg-gray-900">
      <div>
        <div className="font-semibold text-2xl">Unlist NFT</div>
        <form onSubmit={handleUnlistItem}>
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
            <div className="mb-3">Are you sure? you want unlist this item?</div>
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

export default UnlistModal;
