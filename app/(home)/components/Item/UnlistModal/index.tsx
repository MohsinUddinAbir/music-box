"use client";

import bs58 from "bs58";
import toast from "react-hot-toast";
import useUmi from "@/app/hooks/useUmi";
import { NftData } from "@/types/nft-types";
import { FormEvent, useCallback, useState } from "react";
import { Transaction } from "@solana/web3.js";
import Modal from "@/app/components/Common/Modal";
import DisplayImage from "@/app/components/Common/DisplayImage";
import { useWallet } from "@solana/wallet-adapter-react";
import { MarketplaceConfig } from "@/types/base-types";
import { SigninMessage } from "@/app/utils/SigninMessage";
import { getCsrfToken } from "next-auth/react";
import listService from "@/app/services/ListService";

type Props = {
  nft: NftData;
  config: MarketplaceConfig;
  handleClose: () => void;
  handleUnlisted: () => void;
};

const UnlistModal = ({ config, nft, handleClose, handleUnlisted }: Props) => {
  const umi = useUmi();
  const wallet = useWallet();
  const [loading, setLoading] = useState(false);

  const handleUnlistItem = useCallback(
    async (ev: FormEvent<HTMLFormElement>) => {
      try {
        ev.preventDefault();

        const csrf = await getCsrfToken();
        if (!wallet.publicKey || !csrf || !wallet.signMessage || !nft.listing) return;
        setLoading(true);

        const message = new SigninMessage({
          domain: window.location.host,
          publicKey: wallet.publicKey?.toBase58(),
          statement: `Are you sure? you want to unlist this item?`,
          nonce: csrf,
        });

        const data = new TextEncoder().encode(message.prepare());
        const signature = await wallet.signMessage(data);
        const serializedSignature = bs58.encode(signature);

        const response = await listService.unlistItem({
          id: nft.listing.id,
          message: JSON.stringify(message),
          signature: serializedSignature,
        });
        toast.success(response.data.message);
        setLoading(false);
        handleClose();
        handleUnlisted();
      } catch (err: any) {
        console.error(err);
        toast.error(err.message || "Something went wrong! Please try again!");
        setLoading(false);
      }
    },
    [wallet, nft, handleClose, handleUnlisted]
  );

  return (
    <Modal visible={true} handleClose={handleClose} outerClassName="!bg-gray-900">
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
            <div className="mb-3 text-center text-yellow-500 text-base font-semibold">Are you sure? you want unlist this item?</div>
          </div>
          <div className="mt-6">
            <button type="submit" disabled={loading} className={"button w-full"}>
              Unlist
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

export default UnlistModal;
