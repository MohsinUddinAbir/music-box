"use client";

import bs58 from "bs58";
import toast from "react-hot-toast";
import useUmi from "@/app/hooks/useUmi";
import Modal from "@/app/components/Common/Modal";
import LoaderTx from "@/app/components/Common/LoaderTx";
import { base64 } from "@metaplex-foundation/umi/serializers";
import { NftData } from "@/types/nft-types";
import { FormEvent, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { publicKey, sol, transactionBuilder } from "@metaplex-foundation/umi";
import { addMemo, transferSol } from "@metaplex-foundation/mpl-toolbox";
import { transferV1 } from "@metaplex-foundation/mpl-token-metadata";
import { getAssetWithProof, transfer } from "@metaplex-foundation/mpl-bubblegum";
import TextInput from "@/app/components/Common/TextInput";
import DisplayImage from "@/app/components/Common/DisplayImage";
import { MarketplaceConfig } from "@/types/base-types";
import listService from "@/app/services/ListService";
import { getErrorResponseMessage } from "@/app/utils/helpers";

type Props = {
  nft: NftData;
  config: MarketplaceConfig;
  handleClose: () => void;
  handleListed: () => void;
};

const ListModal = ({ nft, config, handleClose, handleListed }: Props) => {
  const umi = useUmi();
  const [price, setPrice] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingTx, setLoadingTx] = useState(false);

  const handleTransferNft = async (nft: NftData, ref: string, toPublicKey: string) => {
    try {
      const assetId = publicKey(nft.mint);
      const destination = publicKey(toPublicKey);

      let builder = transactionBuilder();
      if (nft.isCompressed) {
        const assetWithProof = await getAssetWithProof(umi, assetId);
        const builder1 = transfer(umi, {
          ...assetWithProof,
          leafOwner: umi.identity,
          newLeafOwner: destination,
        });
        builder = builder.add(builder1);
      } else {
        const builder1 = transferV1(umi, {
          mint: assetId,
          tokenOwner: umi.identity.publicKey,
          destinationOwner: destination,
          tokenStandard: nft.tokenStandard,
        });
        builder = builder.add(builder1);
      }
      const builder3 = addMemo(umi, {
        memo: ref,
      });
      builder = builder.add(builder3);
      const result = await builder.sendAndConfirm(umi);
      const signature = bs58.encode(result.signature);
      return signature;
    } catch (err) {
      console.log(err);
      return null;
    }
  };

  const handleCreateListing = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    try {
      if (!price || price <= 0) {
        toast.error("Price must be a positive number!");
        return;
      }
      setLoadingTx(true);
      listService
        .initListing({ mint: nft.mint, price })
        .then(async (res) => {
          const { nft, refId, treasuryAddress } = res.data;
          const signature = await handleTransferNft(nft, refId, treasuryAddress);
          if (!signature) {
            setLoadingTx(false);
            toast.error("Error sending transaction!");
            return;
          }
          console.log(signature);
          listService
            .sendListingTx(signature)
            .then((res) => {
              const { message } = res.data;
              toast.success(message);
              setLoadingTx(false);
              handleClose();
              handleListed();
            })
            .catch((err) => {
              const message = getErrorResponseMessage(err);
              toast.error(message);
              setLoadingTx(false);
            });
        })
        .catch((err) => {
          const message = getErrorResponseMessage(err);
          toast.error(message);
          setLoading(false);
          setLoadingTx(false);
        });
    } catch (error) {
      toast.error("Transaction error");
      console.error(error);
      setLoadingTx(false);
    }
  };

  return (
    <>
      {loadingTx && <LoaderTx />}
      <Modal visible={true} handleClose={handleClose} outerClassName="!bg-gray-900">
        <div>
          <div className="font-semibold text-2xl">List NFT</div>
          <form onSubmit={handleCreateListing}>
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
              <div className="mb-3 uppercase">Enter price (SOL)</div>
              <TextInput type="number" value={price ?? undefined} onChange={(ev) => setPrice(parseFloat(ev.target.value))} />
              <div className="mt-2 text-sm text-gray-400">Buyers will see {config.sellerFeePercent}% fee added with price.</div>
            </div>

            <div className="mt-6">
              <button type="submit" disabled={loading || loadingTx} className={"button w-full"}>
                List
              </button>
            </div>
          </form>
        </div>
      </Modal>
    </>
  );
};

export default ListModal;
