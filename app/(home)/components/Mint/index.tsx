"use client";

import React, { useState, ChangeEvent, useEffect, useCallback } from "react";
import _ from "lodash";
import Joi from "joi";
import bs58 from "bs58";
import classNames from "classnames";
import toast from "react-hot-toast";
import TextInput from "@/app/components/Common/TextInput";
import useUmi from "@/app/hooks/useUmi";
import { useRouter } from "next/navigation";
import { publicKey } from "@metaplex-foundation/umi";
import { FiChevronRight, FiFilePlus, FiTrash, FiX } from "react-icons/fi";
import { PiMusicNote } from "react-icons/pi";
import { AiOutlineVideoCamera } from "react-icons/ai";
import { CollectionData } from "@/types/nft-types";
import DisplayImage from "@/app/components/Common/DisplayImage";
import { JsonMetadata } from "@metaplex-foundation/mpl-token-metadata";
import { mintToCollectionV1, fetchTreeConfigFromSeeds } from "@metaplex-foundation/mpl-bubblegum";
import CreateCollection from "./CreateCollection";
import { MarketplaceConfig } from "@/types/base-types";
import CreateMerkleTree from "./CreateMerkleTree";
import { useSession } from "next-auth/react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { getIrysUploader } from "@/app/utils/helpers";
import LoaderTx from "@/app/components/Common/LoaderTx";

type CreateNftData = {
  name: string;
  desc: string;
  link: string;
  file: File | null;
  image: File | null;
  royality: number;
  properties: Array<{
    key: string;
    value: string;
  }>;
};

type Props = {
  config: MarketplaceConfig;
};

const MintNft = ({ config }: Props) => {
  const umi = useUmi();
  const wallet = useWallet();
  const { connection } = useConnection();
  const { push: navigate } = useRouter();
  const { data: session } = useSession();

  const [loading, setLoading] = useState(false);
  const [loadingTx, setLoadingTx] = useState(false);
  const [itemType, setItemType] = useState<"audio" | "video">("audio");
  const [activeTab, setActiveTab] = useState(0);
  const [detailsTab, setDetailsTab] = useState(0);
  const [storageCost, setStorateCost] = useState(0);

  const [name, setName] = useState<string>("");
  const [desc, setDesc] = useState<string>("");
  const [link, setLink] = useState<string>("");
  const [royality, setRoyality] = useState<number>(0);
  const [file, setFile] = useState<File | null>(null);
  const [fileSrc, setFileSrc] = useState<string | null>(null);
  const [image, setImage] = useState<File | null>(null);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [properties, setProperties] = useState<Array<{ key: string; value: string }>>([]);
  const [collection, setCollection] = useState<CollectionData | null>(null);
  const [checkingCapacity, setCheckingCapacity] = useState(true);
  const [merkleTreeAddress, setMerkleTreeAddress] = useState<string | null>(null);

  const handleUploadImage = (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    if (file) {
      if (file.size / 1024 < 2048) {
        let src = URL.createObjectURL(file);
        setImage(file);
        setImageSrc(src);
      } else {
        toast.error("Maximum file size allowed 2MB!");
        setImage(null);
        setImageSrc(null);
      }
    } else {
      setImage(null);
      setImageSrc(null);
    }
  };

  const handleDropImage = (ev: React.DragEvent<HTMLLabelElement>) => {
    ev.preventDefault();
    const file = ev.dataTransfer.files[0];
    if (file) {
      if (file.size / 1024 <= 2048) {
        let src = URL.createObjectURL(file);
        setImage(file);
        setImageSrc(src);
      } else {
        toast.error("Maximum file size allowed 2MB!");
        setImage(null);
        setImageSrc(null);
      }
    } else {
      setImage(null);
      setImageSrc(null);
    }
  };

  const handleUploadFile = (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    if (file) {
      if (file.size / 1024 < 1024 * 200) {
        const fileURL = URL.createObjectURL(file);
        setFile(file);
        setFileSrc(fileURL);
      } else {
        toast.error("Maximum file size allowed 200MB!");
        setFile(null);
        setFileSrc(null);
      }
    } else {
      setFile(null);
      setFileSrc(null);
    }
  };

  const handleDropFile = (ev: React.DragEvent<HTMLLabelElement>) => {
    ev.preventDefault();
    const file = ev.dataTransfer.files[0];
    if (file) {
      if (file.size / 1024 < 1024 * 200) {
        const fileURL = URL.createObjectURL(file);
        setFile(file);
        setFileSrc(fileURL);
      } else {
        toast.error("Maximum file size allowed 200MB!");
        setFile(null);
        setFileSrc(null);
      }
    } else {
      setFile(null);
      setFileSrc(null);
    }
  };

  const handleSetRoyality = (ev: ChangeEvent<HTMLInputElement>) => {
    ev.preventDefault();
    const value = parseFloat(ev.target.value);
    if (isNaN(value) || value < 0) {
      setRoyality(0);
    } else if (value > 100) {
      setRoyality(100);
    } else {
      setRoyality(value);
    }
  };

  const handleChangeCategory = (type: "audio" | "video") => {
    if (itemType !== type) {
      setFile(null);
      setItemType(type);
    }
  };

  const handleAddProperty = () => {
    setProperties((properties) => [...properties, { key: "", value: "" }]);
  };

  const handleUpdateProperty = (index: number, key: string, value: string) => {
    setProperties((properties) => {
      const p = [...properties];
      p[index] = { key, value };
      return p;
    });
  };

  const handleDeleteProperty = (index: number) => {
    setProperties((properties) => {
      const p = [...properties];
      p.splice(index, 1);
      return p;
    });
  };

  const handleGoCollectionPage = () => {
    setActiveTab(0);
  };

  const handleGoDetailsPage = () => {
    if (collection === null) {
      toast.error("A collection is required!");
      return;
    }
    setActiveTab(1);
  };

  const validateNftData = (data: CreateNftData) => {
    const schema = Joi.object<CreateNftData>({
      name: Joi.string().min(1).max(60).required().label("Name"),
      desc: Joi.string().max(300).allow("").label("Description"),
      link: Joi.string().uri().allow("").label("Link"),
      royality: Joi.number().min(0).max(100).label("Royalities"),
      file: Joi.object().required().label("Audio/Video file"),
      image: Joi.object().required().label("Display Image"),
      properties: Joi.array()
        .items(
          Joi.object({
            key: Joi.string().required(),
            value: Joi.string().required(),
          })
        )
        .label("Properties"),
    });
    return schema.validate(data);
  };

  const handleGoPreviewPage = () => {
    if (collection === null) {
      toast.error("A collection is required!");
      return;
    }
    const data: CreateNftData = {
      name,
      desc,
      link,
      royality,
      file,
      image,
      properties,
    };
    const result = validateNftData(data);
    if (result.error) {
      toast.error(result.error.message);
      return;
    }
    setActiveTab(2);
  };

  const resetCreateNftData = () => {
    setName("");
    setDesc("");
    setLink("");
    setRoyality(0);
    setFile(null);
    setFileSrc("");
    setImage(null);
    setImageSrc("");
    setProperties([]);
    setCollection(null);
  };

  const handleMintNft = async () => {
    try {
      if (!session) {
        toast.error("Please connect your wallet!");
        return;
      }
      if (!merkleTreeAddress) {
        toast.error("Merkle tree address not loaded, Please try again reloading the page!");
        return;
      }
      if (!collection) {
        toast.error("Collection is required!");
        return;
      }
      if (!image || !file) {
        toast.error("Display Image and Audio/Video file is required!");
        return;
      }

      const data: CreateNftData = {
        name,
        desc,
        link,
        royality,
        file,
        image,
        properties,
      };
      const result = validateNftData(data);
      if (result.error) {
        toast.error(result.error.message);
        return;
      }
      setLoading(true);
      setLoadingTx(true);

      const irysUploader = await getIrysUploader(connection.rpcEndpoint, wallet);

      // Get cost to upload "size" bytes
      const size = image.size + file.size;
      const price = await irysUploader.getPrice(size);
      console.log(`Uploading ${size} bytes costs ${irysUploader.utils.fromAtomic(price)} ${irysUploader.token}`);
      await irysUploader.fund(price);

      const fileRes = await irysUploader.uploadFile(file);
      const fileUrl = `https://gateway.irys.xyz/${fileRes.id}`;
      console.log(fileUrl);

      const imageRes = await irysUploader.uploadFile(image);
      const imageUrl = `https://gateway.irys.xyz/${imageRes.id}`;
      console.log(imageUrl);

      const metadata: JsonMetadata = {
        name: result.value.name,
        description: result.value.name,
        image: imageUrl,
        external_url: result.value.link,
        attributes: result.value.properties.map((p) => ({ trait_type: p.key, value: p.value })),
        properties: {
          files: [
            {
              uri: imageUrl,
              type: image.type,
            },
            {
              uri: fileUrl,
              type: file.type,
            },
          ],
          category: itemType,
        },
      };

      const tags = [{ name: "Content-Type", value: "application/json" }];
      const jsonRes = await irysUploader.upload(JSON.stringify(metadata), { tags });
      const jsonUrl = `https://gateway.irys.xyz/${jsonRes.id}`;
      console.log(jsonUrl);

      const leafOwner = umi.identity.publicKey;
      const merkleTree = publicKey(merkleTreeAddress);
      const collectionMint = publicKey(collection.mint);

      const response = await mintToCollectionV1(umi, {
        leafOwner,
        merkleTree,
        collectionMint: collectionMint,
        collectionAuthority: umi.identity,
        metadata: {
          name: name,
          uri: jsonUrl,
          sellerFeeBasisPoints: royality * 100,
          collection: { key: collectionMint, verified: false },
          creators: [{ address: umi.identity.publicKey, verified: false, share: 100 }],
          tokenStandard: 0,
        },
      }).sendAndConfirm(umi);

      const signature = bs58.encode(response.signature);
      console.log(signature);

      // const leaf = await parseLeafFromMintToCollectionV1Transaction(umi, response.signature);
      // const assetId = findLeafAssetIdPda(umi, { merkleTree, leafIndex: leaf.nonce });
      // console.log(assetId);

      // const assetWithProof = await getAssetWithProof(umi, assetId[0]);
      // await verifyCollection(umi, {
      //   ...assetWithProof,
      //   collectionMint: collectionMint,
      //   collectionAuthority: umi.identity,
      // }).sendAndConfirm(umi);

      toast.success("NFT minted successfully!");
      setLoading(false);
      setLoadingTx(false);
      setActiveTab(0);
      resetCreateNftData();
      navigate(`/u/${session.user.wallet}`);
    } catch (err: any) {
      console.log(err);
      setLoading(false);
      setLoadingTx(false);
      toast.error(err.message || "Error minting NFT!");
    }
  };

  const getStorageCost = useCallback(async () => {
    try {
      let bytes = 0;
      if (file) bytes += file.size;
      if (image) bytes += image.size;
      if (bytes > 100 * 1024) {
        const irysUploader = await getIrysUploader(connection.rpcEndpoint, wallet);
        const price = await irysUploader.getPrice(bytes);
        const totalCost = irysUploader.utils.fromAtomic(price);
        setStorateCost(totalCost.toNumber());
      } else {
        setStorateCost(0);
      }
    } catch (err) {
      console.log(err);
      setStorateCost(0);
    }
  }, [connection, file, image]);

  const checkMerkleTreeCapacity = useCallback(
    async (merkleTreeAddress: string) => {
      try {
        const merkleTree = publicKey(merkleTreeAddress);
        const treeConfig = await fetchTreeConfigFromSeeds(umi, { merkleTree });
        if (treeConfig.totalMintCapacity > treeConfig.numMinted) {
          setMerkleTreeAddress(merkleTreeAddress);
          setCheckingCapacity(false);
        } else {
          setMerkleTreeAddress(null);
          setCheckingCapacity(false);
        }
      } catch (err) {
        console.log(err);
        setMerkleTreeAddress(null);
        setCheckingCapacity(false);
      }
    },
    [umi]
  );

  useEffect(() => {
    getStorageCost();
  }, [image, file, getStorageCost]);

  useEffect(() => {
    if (session) {
      if (session.user.merkleTree) {
        checkMerkleTreeCapacity(session.user.merkleTree);
      } else {
        setCheckingCapacity(false);
      }
    }
  }, [session, checkMerkleTreeCapacity]);

  return (
    <>
      {loadingTx && <LoaderTx />}

      {session ? (
        <>
          {!checkingCapacity ? (
            <div className="max-w-screen-xl mx-auto my-10 p-4">
              <div className="text-4xl font-bold">Mint Music/Video NFT</div>

              {!merkleTreeAddress ? (
                <div className="mt-5">
                  <div className="nav mb-3 w-full py-1 overflow-y-auto border-b border-gray-600">
                    <div className="flex gap-2">
                      <button className={classNames("font-semibold rounded-full px-4 py-2 bg-white text-gray-900")}>Create Merkle Tree</button>
                    </div>
                  </div>

                  <CreateMerkleTree user={session.user} handleGoNextPage={handleGoCollectionPage} />
                </div>
              ) : (
                <div className="mt-5">
                  <div className="nav mb-3 w-full py-1 overflow-y-auto border-b border-gray-600">
                    <div className="flex gap-2">
                      <button
                        className={classNames("font-semibold rounded-full px-4 py-2", {
                          "bg-white text-gray-900": activeTab === 0,
                        })}
                        onClick={() => handleGoCollectionPage()}
                      >
                        Collection
                      </button>

                      <button
                        className={classNames("font-semibold rounded-full px-4 py-2", {
                          "bg-white text-gray-900": activeTab === 1,
                        })}
                        onClick={() => handleGoDetailsPage()}
                      >
                        Details
                      </button>

                      <button
                        className={classNames("font-semibold rounded-full px-4 py-2", {
                          "bg-white text-gray-900": activeTab === 2,
                        })}
                        onClick={() => handleGoPreviewPage()}
                      >
                        Preview
                      </button>
                    </div>
                  </div>

                  {activeTab === 0 && (
                    <CreateCollection config={config} user={session.user} collection={collection} setCollection={setCollection} handleGoNextPage={handleGoDetailsPage} />
                  )}

                  {activeTab === 1 && (
                    <div>
                      <div className="border-b border-solid border-gray-600 mb-6">
                        <div className="my-10 grid grid-cols-1 lg:grid-cols-2 gap-6">
                          <div className="w-full flex justify-center">
                            <div className="w-96">
                              <div className="w-full shadow-lg rounded-xl bg-gray-800">
                                {image && imageSrc ? (
                                  <div className="w-full h-96 rounded-xl border border-gray-600 bg-gray-800 overflow-hidden relative">
                                    <button
                                      onClick={() => setImage(null)}
                                      className="z-30 absolute top-1 right-1 text-base text-red-600 cursor-pointer flex bg-gray-50/60 border-2 border-red-600 rounded-full p-1 shadow-lg"
                                    >
                                      <FiX size={20} fontWeight={800} />
                                    </button>
                                    <div className="w-full h-full relative">
                                      <DisplayImage className="w-full h-full object-contain" src={imageSrc} alt="" fill />
                                    </div>
                                  </div>
                                ) : (
                                  <div className="w-full h-96 p-2 rounded-xl border border-gray-600 bg-gray-900">
                                    <label
                                      htmlFor="image_input"
                                      className="w-full h-full flex flex-col items-center justify-center rounded-lg overflow-hidden relative cursor-pointer bg-gray-800 hover:bg-gray-700"
                                      onDrop={handleDropImage}
                                      onDragOver={(event) => event.preventDefault()}
                                    >
                                      <input id="image_input" className="hidden" type="file" accept=".jpg,.jpeg,.png,.gif,.svg" onChange={handleUploadImage} />
                                      <div className="text-center text-sm text-gray-500">
                                        <FiFilePlus size="24" />
                                      </div>
                                      <div className="mt-3 font-semibold">Upload Display Image</div>
                                      <div className="mt-1 text-sm font-thin text-gray-400">Drag or choose your file to upload</div>{" "}
                                      <div className="mt-3 text-center text-sm text-gray-500">JPEG, PNG, GIF. Max 2MB.</div>
                                    </label>
                                  </div>
                                )}

                                <div className="p-4">
                                  <div className="mb-1 text-lg font-semibold">{name}</div>
                                  <div className="mb-1 text-sm text-gray-400">{desc}</div>
                                  <div className="mb-2 text-sm font-thin text-gray-500">{link}</div>
                                  <div className="text-sm font-thin text-gray-300">Royalities: {royality}%</div>

                                  {properties.length > 0 && (
                                    <div>
                                      <div className="mt-3 text-sm font-semibold">Properties</div>
                                      <div className="mt-2 grid grid-cols-2 gap-3">
                                        {properties.map((property, index) => (
                                          <div key={index} className="px-3 py-2 shadow rounded-md bg-gray-700">
                                            <div className="font-semibold">{property.value}</div>
                                            <div className="mb-1 text-sm text-gray-300">{property.key}</div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="w-full mt-4">
                                <div className="font-semibold text-red-300">Total Storage Cost: {storageCost} SOL</div>
                              </div>
                            </div>
                          </div>

                          <div>
                            <div className="text-xl font-semibold">Create NFT</div>
                            <div className="mt-2">
                              Enter details of the NFT. You will be prompted multiple times to sign messages when uploading Display Image, Audio/Video File, and JSON Metadata.
                            </div>

                            <div className="mt-6 overflow-y-auto">
                              <div className="w-full mb-3 py-1 font-semibold border-b border-gray-600">Select Category</div>
                              <div className="flex gap-2">
                                <button
                                  className={classNames("font-semibold rounded-xl px-4 py-2 bg-gray-700 text-gray-200 border-2 flex items-center gap-2", {
                                    "border-transparent": itemType !== "audio",
                                    "border-green-600": itemType === "audio",
                                  })}
                                  onClick={() => handleChangeCategory("audio")}
                                >
                                  <PiMusicNote size={20} /> Audio
                                </button>
                                <button
                                  className={classNames("font-semibold rounded-xl px-4 py-2 bg-gray-700 text-gray-200 border-2 flex items-center gap-2", {
                                    "border-transparent": itemType !== "video",
                                    "border-green-600": itemType === "video",
                                  })}
                                  onClick={() => handleChangeCategory("video")}
                                >
                                  <AiOutlineVideoCamera size={20} /> Video
                                </button>
                              </div>

                              {itemType === "audio" && (
                                <div className="mt-4">
                                  <div className="mb-2 font-semibold text-gray-200">Audio File (Required)</div>

                                  <div>
                                    {file && fileSrc ? (
                                      <div className="w-full h-20 p-3 rounded-xl border border-gray-600 bg-gray-800 overflow-hidden relative">
                                        <button
                                          onClick={() => setFile(null)}
                                          className="z-30 absolute top-1 right-1 text-base text-red-600 cursor-pointer flex bg-gray-50/60 border-2 border-red-600 rounded-full p-1 shadow-lg"
                                        >
                                          <FiX size={20} fontWeight={800} />
                                        </button>
                                        <div className="w-full h-full flex items-center">
                                          {file.type.startsWith("audio") ? <audio src={fileSrc} controls className="w-full object-contain"></audio> : null}
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="w-full h-20 p-2 rounded-xl border border-gray-600 bg-gray-900">
                                        <label
                                          htmlFor="file_input"
                                          className="w-full h-full flex items-center pl-3 rounded-lg overflow-hidden relative cursor-pointer bg-gray-800 hover:bg-gray-700"
                                          onDrop={handleDropFile}
                                          onDragOver={(event) => event.preventDefault()}
                                        >
                                          <input id="file_input" className="hidden" type="file" accept=".mp3" onChange={handleUploadFile} />
                                          <div className="flex items-center">
                                            <div className="text-center text-sm text-gray-500 w-12 h-12 flex items-center justify-center rounded-lg border border-gray-600 mr-3">
                                              <FiFilePlus size="24" />
                                            </div>
                                            <div>
                                              <div className="mt-1 text-sm font-thin text-gray-400">Drag or choose your file to upload</div>{" "}
                                              <div className="mt-1 text-sm text-gray-500">MP3. Max 200MB.</div>
                                            </div>
                                          </div>
                                        </label>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )}

                              {itemType === "video" && (
                                <div className="mt-4">
                                  <div className="mb-2 font-semibold text-gray-200">Video File (Required)</div>

                                  <div>
                                    {file && fileSrc ? (
                                      <div className="w-full h-80 rounded-xl border border-gray-600 bg-gray-800 overflow-hidden relative">
                                        <button
                                          onClick={() => setFile(null)}
                                          className="z-30 absolute top-1 right-1 text-base text-red-600 cursor-pointer flex bg-gray-50/60 border-2 border-red-600 rounded-full p-1 shadow-lg"
                                        >
                                          <FiX size={20} fontWeight={800} />
                                        </button>
                                        <div className="w-full h-full flex items-center">
                                          {file.type.startsWith("video") ? <video src={fileSrc} controls className="w-full h-full object-contain"></video> : null}
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="w-full h-20 p-2 rounded-xl border border-gray-600 bg-gray-900">
                                        <label
                                          htmlFor="file_input"
                                          className="w-full h-full flex items-center pl-3 rounded-lg overflow-hidden relative cursor-pointer bg-gray-800 hover:bg-gray-700"
                                          onDrop={handleDropFile}
                                          onDragOver={(event) => event.preventDefault()}
                                        >
                                          <input id="file_input" className="hidden" type="file" accept=".mp4" onChange={handleUploadFile} />
                                          <div className="flex items-center">
                                            <div className="text-center text-sm text-gray-500 w-12 h-12 flex items-center justify-center rounded-lg border border-gray-600 mr-3">
                                              <FiFilePlus size="24" />
                                            </div>
                                            <div>
                                              <div className="mt-1 text-sm font-thin text-gray-400">Drag or choose your file to upload</div>{" "}
                                              <div className="mt-1 text-sm text-gray-500">MP4. Max 200MB.</div>
                                            </div>
                                          </div>
                                        </label>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>

                            <div className="mt-6 nav mb-3 w-full py-1 overflow-y-auto border-b border-gray-600">
                              <div className="flex gap-2">
                                {["Basics", "Properties"].map((item, index) => (
                                  <button
                                    className={classNames("font-semibold rounded-full px-4 py-2", {
                                      "bg-white text-gray-900": index === detailsTab,
                                    })}
                                    onClick={() => setDetailsTab(index)}
                                    key={index}
                                  >
                                    {item}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {detailsTab === 0 && (
                              <div>
                                <div className="mt-4">
                                  <div className="mb-2 font-semibold text-gray-200">Name (Required)</div>
                                  <TextInput type="text" placeholder="Enter name" value={name} onChange={(ev) => setName(ev.target.value)} required />
                                </div>

                                <div className="mt-4">
                                  <div className="mb-2 font-semibold text-gray-200">Description</div>
                                  <TextInput multiline placeholder="Enter description" value={desc} onChange={(ev) => setDesc(ev.target.value)} />
                                </div>

                                <div className="mt-4">
                                  <div className="mb-2 font-semibold text-gray-200">Link</div>
                                  <TextInput type="url" placeholder="Enter the website or link to your project" value={link} onChange={(ev) => setLink(ev.target.value)} />
                                </div>

                                <div className="mt-4">
                                  <div className="mb-2 font-semibold text-gray-200">Secondary Sales Royalties (Required)</div>
                                  <TextInput
                                    required
                                    type="number"
                                    min={0}
                                    max={100}
                                    step={0.5}
                                    value={royality}
                                    placeholder="Enter the website or link to your project"
                                    onChange={handleSetRoyality}
                                  />
                                  <div className="mt-2 text-sm font-thin text-gray-500">The percentage of future sales that will be sent to the creators of this NFT.</div>
                                </div>
                              </div>
                            )}

                            {detailsTab === 1 && (
                              <div>
                                {properties.map((property, index) => (
                                  <div key={index} className="mt-4 flex items-end justify-between gap-4">
                                    <TextInput
                                      className="w-full"
                                      label="Key"
                                      type="text"
                                      placeholder="Enter key"
                                      value={property.key}
                                      onChange={(ev) => handleUpdateProperty(index, ev.target.value, property.value)}
                                      required
                                    />
                                    <TextInput
                                      className="w-full"
                                      label="Value"
                                      type="text"
                                      placeholder="Enter value"
                                      value={property.value}
                                      onChange={(ev) => handleUpdateProperty(index, property.key, ev.target.value)}
                                      required
                                    />

                                    <button className={"font-semibold rounded-lg px-4 py-2 bg-gray-600 text-red-600 h-[48px]"} onClick={() => handleDeleteProperty(index)}>
                                      <FiTrash size={16} />
                                    </button>
                                  </div>
                                ))}

                                <div className="mt-6 text-center">
                                  <button className={"font-semibold rounded-full px-4 py-2 bg-white text-gray-900"} onClick={() => handleAddProperty()}>
                                    Add Property
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div></div>
                        <button onClick={() => handleGoPreviewPage()} type="submit" className={"button"}>
                          <span className="mr-2">Continue</span>
                          <FiChevronRight />
                        </button>
                      </div>
                    </div>
                  )}

                  {activeTab === 2 && (
                    <div>
                      <div className="border-b border-solid border-gray-600 mb-6">
                        <div className="my-10 grid grid-cols-1 lg:grid-cols-2 gap-6">
                          <div className="flex justify-center">
                            {image && imageSrc ? (
                              <div className="w-96">
                                <div className="mb-2 font-semibold text-gray-200">Display Image</div>

                                <div className="w-full h-96 rounded-xl border border-gray-600 bg-gray-800 overflow-hidden relative shadow-lg rounded-xl">
                                  <div className="w-full h-full relative">
                                    <DisplayImage className="w-full h-full object-contain" src={imageSrc} alt="" fill />
                                  </div>
                                </div>

                                {itemType === "audio" && (
                                  <div className="w-full mt-4">
                                    <div className="mb-2 font-semibold text-gray-200">Audio File</div>

                                    <div>
                                      {file && fileSrc ? (
                                        <div className="w-full h-20 p-3 rounded-xl border border-gray-600 bg-gray-800 overflow-hidden relative">
                                          <div className="w-full h-full flex items-center">
                                            {file.type.startsWith("audio") ? <audio src={fileSrc} controls className="w-full object-contain"></audio> : null}
                                          </div>
                                        </div>
                                      ) : null}
                                    </div>
                                  </div>
                                )}

                                {itemType === "video" && (
                                  <div className="w-full mt-4">
                                    <div className="mb-2 font-semibold text-gray-200">Video File</div>

                                    <div>
                                      {file && fileSrc ? (
                                        <div className="w-full h-72 rounded-xl border border-gray-600 bg-gray-800 overflow-hidden relative">
                                          <div className="w-full h-full flex items-center">
                                            {file.type.startsWith("video") ? <video src={fileSrc} controls className="w-full h-full object-contain"></video> : null}
                                          </div>
                                        </div>
                                      ) : null}
                                    </div>
                                  </div>
                                )}

                                <div className="w-full mt-4">
                                  <div className="font-semibold text-red-300">Total Storage Cost: {storageCost} SOL</div>
                                </div>
                              </div>
                            ) : null}
                          </div>

                          <div>
                            <div className="text-xl font-semibold">Review</div>
                            <div className="mt-3">
                              Please review the details of your NFT before creating it. You will be asked to confirm a transaction in your wallet and pay fees to create the NFT on
                              the Solana blockchain.
                            </div>
                            {collection ? (
                              <div className="mt-6">
                                {/* <div className="text-sm font-semibold">Collection</div> */}
                                <div className="mt-2 flex gap-4">
                                  <div className="w-20 h-20 rounded-xl bg-gray-800 border border-gray-600 shadow overflow-hidden">
                                    <div className="w-full h-full relative overflow-hidden">
                                      {collection.image && <DisplayImage className="w-full h-full object-contain" src={collection.image} alt="" fill />}
                                    </div>
                                  </div>
                                  <div>
                                    <div className="mb-1 text-base font-semibold text-gray-200">{collection.name}</div>
                                    <div className="mb-1 text-sm font-thin text-gray-400">{collection.description}</div>
                                  </div>
                                </div>
                              </div>
                            ) : null}

                            <div className="mt-6">
                              <div className="text-lg font-semibold">{name}</div>
                              <div className="mt-1 text-sm text-gray-400">{desc}</div>
                              <div className="mt-1 text-sm font-thin text-gray-500">{link}</div>
                              <div className="mt-3 text-sm font-thin text-gray-300">Royalities: {royality}%</div>

                              {properties.length > 0 && (
                                <div className="mt-4">
                                  <div className="text-sm font-semibold">Properties</div>
                                  <div className="mt-2 grid grid-cols-3 gap-3">
                                    {properties.map((property, index) => (
                                      <div key={index} className="px-3 py-2 shadow rounded-md bg-gray-800">
                                        <div className="font-semibold">{property.value}</div>
                                        <div className="mb-1 text-sm text-gray-300">{property.key}</div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div></div>
                        <button onClick={() => handleMintNft()} disabled={loading} className={"button self-end disabled:bg-gray-600"}>
                          <span className="mr-2">Create</span>
                          <FiChevronRight />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="max-w-screen-xl mx-auto my-10 p-4">
              <div className="text-lg text-center text-yellow-500">Loading...</div>
            </div>
          )}
        </>
      ) : (
        <div className="max-w-screen-xl mx-auto my-10 p-4">
          <div className="text-lg text-center text-yellow-500">Plese connect wallet...</div>
        </div>
      )}
    </>
  );
};

export default MintNft;
