"use client";

import bs58 from "bs58";
import toast from "react-hot-toast";
import useUmi from "@/app/hooks/useUmi";
import LoaderTx from "@/app/components/Common/LoaderTx";
import { NftData } from "@/types/nft-types";
import { FormEvent, useState } from "react";
import Modal from "@/app/components/Common/Modal";
import { useWallet } from "@solana/wallet-adapter-react";
import { publicKey, sol, transactionBuilder } from "@metaplex-foundation/umi";
import { addMemo, transferSol } from "@metaplex-foundation/mpl-toolbox";
import { transferV1 } from "@metaplex-foundation/mpl-token-metadata";
import { getAssetWithProof, transfer } from "@metaplex-foundation/mpl-bubblegum";
import TextInput from "@/app/components/Common/TextInput";
import DisplayImage from "@/app/components/Common/DisplayImage";

type Props = {
  nft: NftData;
  handleClose: () => void;
};

const ListModal = ({ nft, handleClose }: Props) => {
  const umi = useUmi();
  const wallet = useWallet();
  const [price, setPrice] = useState(0);
  const [loading, setLoading] = useState(false);

  const handleTransferNft = async (nft: NftData, toPublicKey: string, ref: string, feeAmount?: number, feeToPublicKey?: string) => {
    try {
      const destination = publicKey(toPublicKey);

      let builder = transactionBuilder();

      const assetId = publicKey(nft.mint);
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
          authority: umi.identity,
          tokenOwner: umi.identity.publicKey,
          destinationOwner: destination,
          tokenStandard: nft.tokenStandard,
        });
        builder = builder.add(builder1);
      }

      if (feeAmount && feeAmount > 0 && feeToPublicKey) {
        const feeDestination = publicKey(feeToPublicKey);
        const builder2 = transferSol(umi, {
          destination: feeDestination,
          amount: sol(feeAmount),
        });
        builder = builder.add(builder2);
      }

      const builder3 = addMemo(umi, {
        memo: ref,
      });
      builder = builder.add(builder3);

      const transaction = await builder.buildAndSign(umi);

      const serializedTransaction = umi.transactions.serialize(transaction);
      const base58Transaction = bs58.encode(serializedTransaction);

      const submitResponse = await fetch("/api/transactions/list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transaction: base58Transaction,
        }),
      });

      const result = await submitResponse.json();
      console.log(result);

      // const result = await builder.sendAndConfirm(umi);
      // const signature = bs58.encode(result.signature);
      // return signature;
      return result;
    } catch (err) {
      console.log(err);
      return null;
    }
  };

  const handleCreateListing = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    try {
      if (!price || price <= 0) {
        toast.error("Price is required!");
        return;
      }
      if (!wallet.publicKey || !wallet.signTransaction) return;
      setLoading(true);
      await handleTransferNft(nft, "24tNTNDBzzYtyQ3hRbR38oQy3nW4pAtDKRVCkbwtH2R5", "24tNTNDBzzYtyQ3hRbR38oQy3nW4pAtDKRVCkbwtH2R5");
      setLoading(false);
    } catch (error) {
      setLoading(false);
      toast.error("Transaction error");
      console.error(error);
    }
  };

  // const signTransaction = async () => {
  //   try {
  //     if (!price || price <= 0) {
  //       toast.error("Price is required!");
  //       return;
  //     }
  //     if (!wallet.publicKey || !wallet.signTransaction) return;

  //     const createResponse = await fetch(`/api/items/${nft.mint}/list`, {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       body: "",
  //     });
  //     const { transaction: transactionBase58 } = await createResponse.json();

  //     const transactionBuffer = bs58.decode(transactionBase58);
  //     const transaction = Transaction.from(transactionBuffer);

  //     const signedTransaction = await wallet.signTransaction(transaction);
  //     const signedTransactionBase58 = bs58.encode(signedTransaction.serialize());

  //     const submitResponse = await fetch("/api/submit-tx", {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify({
  //         transaction: signedTransactionBase58,
  //       }),
  //     });

  //     const result = await submitResponse.json();

  //     console.log(result);
  //   } catch (error) {
  //     console.error("Transaction error:", error);
  //   }
  // };

  // const createListingAH = async (mint: string) => {
  //   const auctionHouseAddress = new PublicKey("2dNHEx3PGLiTyMNkJKXMQMNcQ2g9bChzXFMGpKTDhSEp");
  //   const auctioneerAuthority = new PublicKey("24tNTNDBzzYtyQ3hRbR38oQy3nW4pAtDKRVCkbwtH2R5");

  //   const auctionHouse = await metaplex.auctionHouse().findByAddress({ address: auctionHouseAddress, auctioneerAuthority: auctioneerAuthority });

  //   const nftId = new PublicKey(mint);
  //   const tokenAccount = findAssociatedTokenPda(umi, {
  //     mint: publicKey(nftId),
  //     owner: publicKey(metaplex.identity().publicKey),
  //   });

  //   console.log(new PublicKey(tokenAccount).toBase58());

  //   const builder = metaplex
  //     .auctionHouse()
  //     .builders()
  //     .list(
  //       {
  //         auctionHouse, // A model of the Auction House related to this listing
  //         seller: metaplex.identity(), // Creator of a listing
  //         authority: metaplex.identity(), // The Auction House authority
  //         auctioneerAuthority: metaplex.identity(),
  //         mintAccount: nftId, // The mint account to create a listing for, used to find the metadata
  //         price: sol(0), // The listing price
  //       },
  //       { payer: metaplex.identity() }
  //     );

  //   const result = builder.sendAndConfirm(metaplex);

  //   console.log(result);
  // };

  return (
    <Modal visible={true} setVisible={() => handleClose()} outerClassName="!bg-gray-900">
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

export default ListModal;
