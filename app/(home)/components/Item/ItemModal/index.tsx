"use client";

import _ from "lodash";
import { useEffect, useState } from "react";
import BuyModal from "../BuyModal";
import ListModal from "../ListModal";
import UnlistModal from "../UnlistModal";
import useFetchData from "@/app/hooks/useFetchData";
import DisplayImage from "@/app/components/Common/DisplayImage";
import { truncateString } from "@/app/utils/helpers";
import { NftData } from "@/types/nft-types";
import { FiExternalLink, FiRefreshCw, FiX } from "react-icons/fi";
import { TokenStandard } from "@metaplex-foundation/mpl-token-metadata";
import { useSession } from "next-auth/react";
import { MarketplaceConfig } from "@/types/base-types";

type Props = {
  n: NftData;
  config: MarketplaceConfig;
  handleClose: () => void;
  handleReloadCall: () => void;
};

const ItemModal = ({ n, config, handleClose, handleReloadCall }: Props) => {
  const { data: session } = useSession();
  const { data: nft, fetchData: fetchNft, isLoading: isLoadingNft } = useFetchData<NftData>(n);
  const [buying, setBuying] = useState<NftData | null>(null);
  const [listing, setListing] = useState<NftData | null>(null);
  const [unlisting, setUnisting] = useState<NftData | null>(null);

  const getTokenStandard = (tokenStandard: TokenStandard) => {
    switch (tokenStandard) {
      case TokenStandard.NonFungible:
        return "NonFungible";
      case TokenStandard.FungibleAsset:
        return "FungibleAsset";
      case TokenStandard.Fungible:
        return "Fungible";
      case TokenStandard.NonFungibleEdition:
        return "NonFungibleEdition";
      case TokenStandard.ProgrammableNonFungible:
        return "ProgrammableNonFungible";
      case TokenStandard.ProgrammableNonFungibleEdition:
        return "ProgrammableNonFungibleEdition";
    }
  };

  const handleReloadNft = () => {
    fetchNft(`/api/items/${n.mint}`);
    handleReloadCall();
  };

  const handleReloadItem = () => {
    handleReloadNft();
    handleReloadCall();
  };

  useEffect(() => {
    handleReloadNft();
  }, []);

  return (
    <div className="z-50 flex fixed top-0 left-0 w-full h-full overflow-x-hidden overflow-y-auto backdrop-blur-sm">
      <div className="max-w-screen-lg mx-auto w-full">
        <div className="w-full px-5 py-10">
          <div className="relative bg-gray-900 p-5 rounded-xl border border-gray-600 shadow-xl">
            <div className="absolute top-3 right-4 flex gap-4">
              <button className={"text-gray-300 flex items-center justify-center"} onClick={() => handleReloadNft()}>
                <FiRefreshCw size={16} />
              </button>
              <a href={`/items/${nft.mint}`} target="_blank" className={"text-gray-300 flex items-center justify-center"}>
                <FiExternalLink size={16} />
              </a>
              <button className={"text-gray-300 flex items-center justify-center"} onClick={() => handleClose()}>
                <FiX size={20} />
              </button>
            </div>

            {nft ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="w-full">
                  <div>
                    <h3 className="text-2xl font-semibold">{nft.name}&nbsp;</h3>
                    <div className="mt-1 font-semibold text-base text-blue-400">{nft.collectionName}&nbsp;</div>
                    <div className="mt-1">
                      <span className="mr-2">Owned by</span>
                      <span className="text-blue-400">
                        <a href={`/u/${nft.owner}`}>{truncateString(nft.owner, 21)}</a>
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 w-full h-96 relative rounded-lg overflow-hidden bg-gray-800 border border-gray-600">
                    <DisplayImage src={nft.image} alt="" fill className="object-cover" />
                  </div>

                  <div className="w-full mt-2">
                    {nft.category ? (
                      <div>
                        {nft.category.type === "audio" && (
                          <div className="w-full mt-4">
                            <div className="mb-2 font-semibold text-gray-200">Audio File</div>

                            <div>
                              <div className="w-full h-20 p-3 rounded-xl border border-gray-600 bg-gray-800 overflow-hidden relative">
                                <div className="w-full h-full flex items-center">
                                  <audio src={nft.category.url} controls className="w-full object-contain"></audio>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {nft.category.type === "video" && (
                          <div className="w-full mt-4">
                            <div className="mb-2 font-semibold text-gray-200">Video File</div>

                            <div>
                              <div className="w-full h-72 rounded-xl border border-gray-600 bg-gray-800 overflow-hidden relative">
                                <div className="w-full h-full flex items-center">
                                  <video src={nft.category.url} controls className="w-full h-full object-contain"></video>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : null}
                  </div>
                </div>

                <div className="w-full">
                  <div className="mt-0 lg:mt-6 rounded-lg bg-gray-800 border border-gray-600 p-2">
                    <div className="text-base font-semibold py-1 border-b border-gray-600">Listing</div>

                    <div className="">
                      <div className="mt-2 py-2 w-full text-base font-semibold flex justify-between">
                        <div>Status: {nft.listing ? "Listed" : "Unlisted"}</div>
                        <div>{nft.listing ? `${nft.listing.price} SOL` : ""}</div>
                      </div>

                      <div className="mt-2">
                        {session && session.user.wallet === nft.owner ? (
                          <>
                            {nft.listing ? (
                              <button onClick={() => setUnisting(nft)} className="px-3 py-2 w-full font-semibold rounded bg-yellow-600 hover:bg-yellow-700">
                                Unlist
                              </button>
                            ) : (
                              <button onClick={() => setListing(nft)} className="px-3 py-2 w-full font-semibold rounded bg-sky-600 hover:bg-sky-700">
                                List
                              </button>
                            )}
                          </>
                        ) : (
                          <>
                            {nft.listing ? (
                              <button onClick={() => setBuying(nft)} className="px-3 py-2 w-full font-semibold rounded bg-green-600 hover:bg-green-500">
                                Buy Now
                              </button>
                            ) : (
                              <button disabled className="px-3 py-2 w-full font-semibold rounded bg-gray-600">
                                Unlisted
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 rounded-lg bg-gray-800 border border-gray-600 p-2">
                    <div className="text-base font-semibold py-1 border-b border-gray-600">Details</div>

                    <div className="mt-1">
                      <div className="flex justify-between">
                        <div>Mint</div>
                        <div>
                          <a target="_blank" href={`https://solscan.io/token/${nft.mint}`} className="hover:underline">
                            {truncateString(nft.mint, 19)}
                          </a>
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <div>Owner</div>
                        <div>
                          <a target="_blank" href={`https://solscan.io/account/${nft.owner}`} className="hover:underline">
                            {truncateString(nft.owner, 19)}
                          </a>
                        </div>
                      </div>
                      {nft.collection && (
                        <div className="flex justify-between">
                          <div>On-chain Collection</div>
                          <div>
                            <a target="_blank" href={`https://solscan.io/token/${nft.collection}`} className="hover:underline">
                              {truncateString(nft.collection, 19)}
                            </a>
                          </div>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <div>Token Standard</div>
                        <div>{getTokenStandard(nft.tokenStandard)}</div>
                      </div>
                      {nft.royalty && (
                        <div className="flex justify-between">
                          <div>Royalties</div>
                          <div>{(nft.royalty.basis_points / 100).toFixed(2)}%</div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 rounded-lg bg-gray-800 border border-gray-600 p-2">
                    <div className="text-base font-semibold">Attributes</div>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {nft.attributes?.map((attr, index) => (
                        <div key={index} className="px-3 py-2 shadow rounded-md bg-gray-700">
                          <div className="font-semibold">{attr.value}</div>
                          <div className="mb-1 text-sm text-gray-300">{attr.trait_type}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <>{isLoadingNft ? <div className="text-center">Loading item details</div> : <div className="text-center">Error loading item details</div>}</>
            )}
          </div>
        </div>
      </div>
      {buying && <BuyModal config={config} nft={buying} handleClose={() => setBuying(null)} handleBought={handleReloadItem} />}
      {listing && <ListModal config={config} nft={listing} handleClose={() => setListing(null)} handleListed={handleReloadItem} />}
      {unlisting && <UnlistModal config={config} nft={unlisting} handleClose={() => setUnisting(null)} handleUnlisted={handleReloadItem} />}
    </div>
  );
};

export default ItemModal;
