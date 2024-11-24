"use client";

import React, { useState } from "react";
import _ from "lodash";
import bs58 from "bs58";
import toast from "react-hot-toast";
import useUmi from "@/app/hooks/useUmi";
import { IUser } from "@prisma/client";
import { FiChevronRight } from "react-icons/fi";
import { generateSigner } from "@metaplex-foundation/umi";
import { createTree } from "@metaplex-foundation/mpl-bubblegum";
import Dropdown from "@/app/components/Common/Dropdown";
import authService from "@/app/services/AuthService";
import { getErrorResponseMessage } from "@/app/utils/helpers";
import { useSession } from "next-auth/react";
import LoaderTx from "@/app/components/Common/LoaderTx";

type Props = {
  user: IUser;
  handleGoNextPage: () => void;
};

const treeOptions = [
  {
    maxDepth: 3,
    maxBufferSize: 8,
    maxNumberOfCnfts: 8,
  },
  {
    maxDepth: 5,
    maxBufferSize: 8,
    maxNumberOfCnfts: 32,
  },
  {
    maxDepth: 14,
    maxBufferSize: 64,
    maxNumberOfCnfts: 16384,
  },
  {
    maxDepth: 15,
    maxBufferSize: 64,
    maxNumberOfCnfts: 32768,
  },
  {
    maxDepth: 16,
    maxBufferSize: 64,
    maxNumberOfCnfts: 65536,
  },
];

const CreateMerkleTree = ({ user, handleGoNextPage }: Props) => {
  const { data: session, update: updateSession } = useSession();
  const umi = useUmi();
  const [loading, setLoading] = useState(false);
  const [loadingTx, setLoadingTx] = useState(false);
  const [treeOption, setTreeOption] = useState(treeOptions[0].maxNumberOfCnfts);

  const handleCreateMerkleTree = async () => {
    try {
      const option = treeOptions.find((opt) => opt.maxNumberOfCnfts === treeOption);
      if (!option) return;
      setLoading(true);
      setLoadingTx(true);

      const merkleTree = generateSigner(umi);
      const builder = await createTree(umi, {
        merkleTree,
        maxDepth: option.maxDepth,
        maxBufferSize: option.maxBufferSize,
      });
      const response = await builder.sendAndConfirm(umi);

      const signature = bs58.encode(response.signature);
      console.log(signature);

      authService
        .updateMerkleTree({ id: merkleTree.publicKey.toString() })
        .then((res) => {
          const { user, message } = res.data;
          setLoading(false);
          setLoadingTx(false);
          updateSession({ ...session, user: user });
          toast.success(message);
        })
        .catch((err) => {
          console.error(err);
          setLoading(false);
          setLoadingTx(false);
          const message = getErrorResponseMessage(err);
          toast.error(message);
        });
    } catch (err: any) {
      console.log(err);
      setLoading(false);
      setLoadingTx(false);
      toast.error(err.message || "Error creating Merkle Tree!");
    }
  };

  return (
    <div>
      {loadingTx && <LoaderTx />}

      <div className="border-b border-solid border-gray-600 mb-6">
        <div className="my-10 grid grid-cols-1 lg:grid-cols-2 gap-0 lg:gap-6">
          <div></div>
          <div>
            <div className="text-xl font-semibold">Create Merkle Tree</div>
            <div className="mt-2">
              Here, NFTs are created as Compressed NFTs (cNFT). So a Merkle Tree is required. You can create a Merkle Tree by choosing the option max number of cNFTs can mint into.
              Fees will be different by option.
            </div>

            <div>
              <div className="mt-4">
                <div className="mb-2 font-semibold text-gray-200">Max number of cNFTs can be minted into</div>
                <Dropdown options={treeOptions.map((opt) => opt.maxNumberOfCnfts)} value={treeOption} setValue={setTreeOption} />
              </div>

              <div className="mt-4">
                <button onClick={handleCreateMerkleTree} disabled={loading} className="button h-auto px-3 py-3 rounded-lg cursor-pointer disabled:bg-gray-600">
                  Create Merkle Tree
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div></div>
        <button onClick={() => handleGoNextPage()} disabled={!user.merkleTree} className={"button self-end disabled:bg-gray-600"}>
          <span className="mr-2">Continue</span>
          <FiChevronRight />
        </button>
      </div>
    </div>
  );
};

export default CreateMerkleTree;
