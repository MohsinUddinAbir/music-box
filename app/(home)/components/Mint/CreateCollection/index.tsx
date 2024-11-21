"use client";

import React, { useState, ChangeEvent, useEffect, useCallback } from "react";
import _ from "lodash";
import Joi from "joi";
import bs58 from "bs58";
import toast from "react-hot-toast";
import useUmi from "@/app/hooks/useUmi";
import { IUser } from "@prisma/client";
import classNames from "classnames";
import TextInput from "@/app/components/Common/TextInput";
import { FiChevronRight, FiFilePlus } from "react-icons/fi";
import useFetchData from "@/app/hooks/useFetchData";
import { DigitalCollectionData } from "@/types/nft-types";
import DisplayImage from "@/app/components/Common/DisplayImage";
import { JsonMetadata, createV1 } from "@metaplex-foundation/mpl-token-metadata";
import { amountToNumber, createGenericFileFromBrowserFile, generateSigner, percentAmount, publicKey, sol } from "@metaplex-foundation/umi";
import { MarketplaceConfig } from "@/types/base-types";
import { transferSol } from "@metaplex-foundation/mpl-toolbox";

type CreateCollectionData = {
  collName: string;
  collDesc: string;
  collImage: File | null;
};

type Props = {
  user: IUser;
  config: MarketplaceConfig;
  collection: DigitalCollectionData | null;
  setCollection: React.Dispatch<React.SetStateAction<DigitalCollectionData | null>>;
  handleGoNextPage: () => void;
};

const CreateCollection = ({ user: u, config, collection, setCollection, handleGoNextPage }: Props) => {
  const umi = useUmi();
  const [loading, setLoading] = useState(false);
  const [storageCost, setStorateCost] = useState(0);
  const [collectionTab, setCollectionTab] = useState(0);

  const [collName, setCollName] = useState<string>("");
  const [collDesc, setCollDesc] = useState<string>("");
  const [collImage, setCollImage] = useState<File | null>(null);
  const [collImageSrc, setCollImageSrc] = useState<string | null>(null);

  const { data: collections, fetchData: fetchCollections, isLoading: isLoadingCollections } = useFetchData<Array<DigitalCollectionData>>([]);

  const loadUserCollections = () => {
    fetchCollections(`/api/u/${u.wallet}/collections`);
  };

  const handleUploadCollImage = (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    if (file) {
      if (file.size / 1024 < 2048) {
        let src = URL.createObjectURL(file);
        setCollImage(file);
        setCollImageSrc(src);
      } else {
        toast.error("Maximum file size allowed 2MB!");
        setCollImage(null);
        setCollImageSrc(null);
      }
    } else {
      setCollImage(null);
      setCollImageSrc(null);
    }
  };

  const handleDropCollImage = (ev: React.DragEvent<HTMLLabelElement>) => {
    ev.preventDefault();
    const file = ev.dataTransfer.files[0];
    if (file) {
      if (file.size / 1024 <= 2048) {
        let src = URL.createObjectURL(file);
        setCollImage(file);
        setCollImageSrc(src);
      } else {
        toast.error("Maximum file size allowed 2MB!");
        setCollImage(null);
        setCollImageSrc(null);
      }
    } else {
      setCollImage(null);
      setCollImageSrc(null);
    }
  };

  const validateCollectionData = (data: CreateCollectionData) => {
    const schema = Joi.object<CreateCollectionData>({
      collName: Joi.string().min(1).max(60).required().label("Collection Name"),
      collDesc: Joi.string().max(300).allow("").label("Collection Description"),
      collImage: Joi.required().label("Collection Image"),
    });
    return schema.validate(data);
  };

  const resetCreateCollectionData = () => {
    setCollName("");
    setCollDesc("");
    setCollImage(null);
    setCollImageSrc("");
  };

  const handleCreateCollection = async () => {
    try {
      if (!collImage) {
        toast.error("Collection image is required!");
        return;
      }
      const data: CreateCollectionData = {
        collName,
        collDesc,
        collImage,
      };
      const result = validateCollectionData(data);
      if (result.error) {
        toast.error(result.error.message);
        return;
      }
      setLoading(true);
      const genericImage = await createGenericFileFromBrowserFile(collImage);

      const [imageUrl] = await umi.uploader.upload([genericImage], {
        onProgress: (percent) => {
          console.log(percent);
        },
      });
      console.log(imageUrl);

      const metadata: JsonMetadata = {
        name: collName,
        description: collDesc,
        image: imageUrl,
        properties: {
          files: [
            {
              uri: imageUrl,
              type: collImage.type,
            },
          ],
        },
      };

      const jsonUrl = await umi.uploader.uploadJson(metadata);
      console.log(jsonUrl);

      const collectionId = generateSigner(umi);
      let builder = createV1(umi, {
        authority: umi.identity,
        mint: collectionId,
        name: collName,
        uri: jsonUrl,
        isCollection: true,
        sellerFeeBasisPoints: percentAmount(0),
      });

      if (config.collectionCreationFee > 0) {
        builder = transferSol(umi, {
          amount: sol(config.collectionCreationFee),
          destination: publicKey(config.feeDestinationAddress),
        });
      }

      const response = await builder.sendAndConfirm(umi, { send: { commitment: "finalized" } });

      const signature = bs58.encode(response.signature);
      console.log(signature);

      toast.success("Collection created successfully");
      setLoading(false);
      setCollectionTab(1);
      loadUserCollections();
      resetCreateCollectionData();
    } catch (err) {
      console.log(err);
      setLoading(false);
      toast.error("Error creating new Collection!");
    }
  };

  const getStorageCost = useCallback(async () => {
    try {
      if (collImage) {
        const genericImage = await createGenericFileFromBrowserFile(collImage);
        const price = await umi.uploader.getUploadPrice([genericImage]);
        const totalCost = amountToNumber(price);
        console.log(totalCost);
        setStorateCost(totalCost);
      } else {
        setStorateCost(0);
      }
    } catch (err) {
      console.log(err);
      setStorateCost(0);
    }
  }, [umi, collImage]);

  useEffect(() => {
    getStorageCost();
  }, [collImage, getStorageCost]);

  return (
    <div>
      <div className="border-b border-solid border-gray-600 mb-6">
        <div className="my-10 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="flex justify-center">
            <div>
              <div className="shadow-lg rounded-xl bg-gray-800">
                {collection ? (
                  <>
                    <div className="w-96 h-96 rounded-xl border border-gray-600 bg-gray-900 overflow-hidden relative">
                      {collection.image && <DisplayImage className="w-full h-full object-contain" src={collection.image} alt="" fill />}
                    </div>

                    <div className="p-4">
                      <div className="text-lg font-semibold">{collection.name}</div>
                      <div className="mt-1 text-sm text-gray-400">{collection.description}</div>
                    </div>
                  </>
                ) : (
                  <div className="w-96 h-96 p-3 rounded-xl border border-gray-600 overflow-hidden relative">
                    <div className="w-full h-full rounded-lg relative bg-gray-900"></div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div>
            <div className="text-xl font-semibold">Create collection NFT</div>
            <div className="mt-2">
              Creating a collection NFT is required to ensure your NFTs are easily searchable and grouped together in wallets and marketplaces. {config.collectionCreationFee} SOL
              fees will be charged.
            </div>

            <div className="mt-6 nav mb-3 w-full py-1 overflow-y-auto border-b border-gray-600">
              <div className="flex gap-2">
                <button
                  className={classNames("font-semibold rounded-full px-4 py-2", {
                    "bg-white text-gray-900": collectionTab === 0,
                  })}
                  onClick={() => setCollectionTab(0)}
                >
                  Create New Collection
                </button>

                <button
                  className={classNames("font-semibold rounded-full px-4 py-2", {
                    "bg-white text-gray-900": collectionTab === 1,
                  })}
                  onClick={() => {
                    loadUserCollections();
                    setCollectionTab(1);
                  }}
                >
                  Select Existing Collection
                </button>
              </div>
            </div>

            {collectionTab === 0 && (
              <div>
                <div className="mt-4 flex gap-6">
                  <div className="w-32 h-32 rounded-xl bg-gray-800 border border-gray-600 shadow overflow-hidden">
                    {collImage && collImageSrc ? (
                      // <div className="w-full h-full rounded-xl overflow-hidden bg-gray-800 relative">
                      //   <button
                      //     onClick={() => setCollImage(null)}
                      //     className="z-30 absolute top-1 right-1 text-base text-red-600 cursor-pointer flex bg-gray-50/60 border-2 border-red-600 rounded-full p-1 shadow-lg"
                      //   >
                      //     <FiX size={20} fontWeight={800} />
                      //   </button>
                      <div className="w-full h-full relative overflow-hidden">
                        <DisplayImage className="w-full h-full object-contain" src={collImageSrc} alt="" fill />
                      </div>
                    ) : (
                      // </div>
                      <label
                        htmlFor="coll_image_input"
                        className="w-full h-full flex flex-col items-center justify-center rounded-xl overflow-hidden relative bg-gray-800"
                        onDrop={handleDropCollImage}
                        onDragOver={(event) => event.preventDefault()}
                      >
                        <div className="text-center text-sm text-gray-500">
                          <FiFilePlus size="24" />
                        </div>
                        <div className="mt-3 text-center text-sm text-gray-500">JPG, PNG, GIF. Max 2MB.</div>
                      </label>
                    )}
                  </div>
                  <input id="coll_image_input" className="hidden" type="file" accept="image/*" onChange={handleUploadCollImage} />
                  <div>
                    <div className="mb-2 font-semibold text-gray-200">Collection Image (Required)</div>
                    <div className="mb-4 text-sm text-gray-500">Supported file types are JPG, PNG, GIF, and SVG.</div>

                    <label htmlFor="coll_image_input" className="button h-auto px-3 py-3 rounded-lg cursor-pointer">
                      Select
                    </label>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="mb-2 font-semibold text-gray-200">Collection Name (Required)</div>
                  <TextInput type="text" placeholder="Enter name" value={collName} onChange={(ev) => setCollName(ev.target.value)} required />
                </div>

                <div className="mt-4">
                  <div className="mb-2 font-semibold text-gray-200">Collection Description</div>
                  <TextInput multiline placeholder="Enter description" value={collDesc} onChange={(ev) => setCollDesc(ev.target.value)} />
                </div>

                <div className="mt-4">
                  <button onClick={handleCreateCollection} disabled={loading} className="button h-auto px-3 py-3 rounded-lg cursor-pointer disabled:bg-gray-600">
                    Create Collection
                  </button>
                </div>
              </div>
            )}

            {collectionTab === 1 && (
              <>
                {isLoadingCollections ? (
                  <div className="my-6 text-center">Loading your collections...</div>
                ) : (
                  <>
                    {collections.length <= 0 ? (
                      <div className="my-6 text-center">You have no collections</div>
                    ) : (
                      <>
                        {collections.map((coll, index) => (
                          <div key={index} className="mt-4 w-full p-3 flex items-center justify-between rounded-xl border border-gray-600 bg-gray-800 overflow-hidden">
                            <div className="flex gap-5">
                              <div className="w-16 h-16 rounded-lg bg-gray-800 border border-gray-600 shadow overflow-hidden">
                                <div className="w-full h-full relative overflow-hidden">
                                  {coll.image && <DisplayImage className="object-contain" src={coll.image} alt="" fill />}
                                </div>
                              </div>
                              <div>
                                <div className="mb-1 text-base font-semibold text-gray-200">{coll.name}</div>
                                <div className="text-sm text-gray-500">{coll.description}</div>
                              </div>
                            </div>
                            <div>
                              {collection && collection.mint == coll.mint ? (
                                <button onClick={() => setCollection(null)} className="button h-auto px-3 py-3 rounded-lg cursor-pointer bg-green-600 hover:bg-green-700">
                                  Selected
                                </button>
                              ) : (
                                <button onClick={() => setCollection(coll)} className="button h-auto px-3 py-3 rounded-lg cursor-pointer bg-sky-700 hover:bg-sky-800">
                                  Select
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </>
                    )}
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div></div>
        <button onClick={() => handleGoNextPage()} disabled={collection === null} className={"button self-end disabled:bg-gray-600"}>
          <span className="mr-2">Continue</span>
          <FiChevronRight />
        </button>
      </div>
    </div>
  );
};

export default CreateCollection;
