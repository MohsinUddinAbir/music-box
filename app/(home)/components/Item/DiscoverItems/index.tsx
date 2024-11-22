"use client";

import _ from "lodash";
import { ChangeEvent, useEffect, useState } from "react";
import DisplayImage from "@/app/components/Common/DisplayImage";
import useFetchData from "@/app/hooks/useFetchData";
import { FiGrid, FiList, FiMoreHorizontal, FiRefreshCw, FiSearch } from "react-icons/fi";
import { IPaginate, MarketplaceConfig } from "@/types/base-types";
import { NftData } from "@/types/nft-types";
import ItemModal from "../ItemModal";
import { useSession } from "next-auth/react";
import BuyModal from "../BuyModal";
import ListModal from "../ListModal";
import UnlistModal from "../UnlistModal";

type Props = {
  config: MarketplaceConfig;
};

export default function DiscoverItems({ config }: Props) {
  const { data: session } = useSession();
  const [viewType, setViewType] = useState(0);
  const [keywords, setKeywords] = useState("");
  const [orderType, setOrderType] = useState(0);

  const [buying, setBuying] = useState<NftData | null>(null);
  const [listing, setListing] = useState<NftData | null>(null);
  const [unlisting, setUnisting] = useState<NftData | null>(null);

  const [selected, setSelected] = useState<NftData | null>(null);
  const { data: itemsData, fetchData: fetchListings, isLoading: isLoadingItems } = useFetchData<IPaginate<NftData>>({ items: [], totalPages: 1 });

  const handleLoadListings = () => {
    fetchListings(`/api/items?keywords=${keywords}&ordertype=${orderType}`);
  };

  const handleChangeOrderType = (ev: ChangeEvent<HTMLSelectElement>) => {
    ev.preventDefault();
    setOrderType(parseInt(ev.target.value));
    handleLoadListings();
  };

  useEffect(() => {
    handleLoadListings();
  }, []);

  return (
    <div className="my-10">
      <div className="max-w-screen-xl mx-auto px-4">
        <div className="mb-6">
          <div className="block md:flex justify-between space-y-2 md:space-y-0 p-1 rounded-lg bg-gray-800 shadow">
            <div className="flex gap-2">
              <div className="flex">
                <button onClick={() => setViewType(0)} className={"p-1 rounded-l-md border border-gray-600 " + (viewType === 0 ? "bg-green-500" : "bg-gray-900")}>
                  <FiGrid size={20} />
                </button>
                <button onClick={() => setViewType(1)} className={"p-1 rounded-r-md border border-gray-600 " + (viewType === 1 ? "bg-green-500" : "bg-gray-900")}>
                  <FiList size={20} />
                </button>
              </div>
              <div className="w-full">
                <select value={orderType} onChange={handleChangeOrderType} className="px-2 py-1 w-full h-full rounded-md bg-gray-900 border border-gray-600 focus:outline-none">
                  <option value={0}>Recently listed</option>
                  <option value={1}>Price low to high</option>
                  <option value={2}>Price high to low</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2">
              <div className="flex w-full">
                <input
                  type="text"
                  onChange={(ev) => setKeywords(ev.target.value)}
                  className="w-full px-2 py-1 h-full rounded-l-md bg-gray-900 border border-gray-600 focus:outline-none"
                />

                <button onClick={() => handleLoadListings()} className="p-1 rounded-r-md bg-gray-900 border border-gray-600">
                  <FiSearch size={20} />
                </button>
              </div>
              <div>
                <button onClick={() => handleLoadListings()} className="p-1 rounded-md bg-gray-900 border border-gray-600">
                  <FiRefreshCw size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div>
          {itemsData.items.length === 0 ? (
            <>{isLoadingItems ? <div className="py-10 text-center">Loading items...</div> : <div className="py-10 text-center">No items found</div>}</>
          ) : (
            <div>
              {viewType === 0 && (
                <div className="mt-5 w-full">
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    {itemsData.items.map((item, index) => (
                      <div key={index} className="shadow-md rounded-md bg-gray-900 border border-gray-600 overflow-hidden relative">
                        <div className="w-full h-40 relative">
                          <DisplayImage src={item.image} alt="" fill className="object-cover" />
                        </div>
                        <div className="p-2">
                          <div className="mb-1 font-semibold text-base">{_.truncate(item.name, { length: 20 })}&nbsp;</div>
                          {item.listing ? (
                            <div className="font-semibold text-gray-300">{item.listing.price} SOL &nbsp;</div>
                          ) : (
                            <div className="text-gray-300">{_.truncate(item.collectionName, { length: 20 })}&nbsp;</div>
                          )}
                        </div>
                        <div className="w-full h-8 flex items-center bg-gray-800">
                          {session && session.user.wallet === item.owner ? (
                            <>
                              {item.listing ? (
                                <button onClick={() => setUnisting(item)} className="w-full h-full p-1 text-center hover:bg-yellow-500">
                                  Unlist
                                </button>
                              ) : (
                                <button onClick={() => setListing(item)} className="w-full h-full p-1 text-center hover:bg-green-500">
                                  List Now
                                </button>
                              )}
                            </>
                          ) : (
                            <>
                              {item.listing ? (
                                <button onClick={() => setBuying(item)} className="w-full h-full p-1 text-center hover:bg-green-500">
                                  Buy Now
                                </button>
                              ) : (
                                <button className="w-full h-full p-1 text-center hover:bg-gray-500">Unlisted</button>
                              )}
                            </>
                          )}
                          <button onClick={() => setSelected(item)} className="w-9 h-full flex items-center justify-center hover:bg-green-500">
                            <FiMoreHorizontal />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {viewType === 1 && (
                <div className="mt-5 w-full">
                  <div className="relative overflow-x-auto shadow-md sm:rounded-lg">
                    <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
                      <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                        <tr className="bg-white dark:bg-gray-900 border-b dark:border-gray-700">
                          <th scope="row" className="w-10 px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                            #
                          </th>
                          <th className="px-6 py-3 text-center">Image</th>
                          <th className="px-6 py-3">Name</th>
                          <th className="px-6 py-3">Collection</th>
                          <th className="px-6 py-3 text-center">Listing Price</th>
                          {/* <th className="px-6 py-3 text-center">Floor</th>
                            <th className="px-6 py-3 text-center">Last Sold</th> */}
                          <th className="px-6 py-3 text-center">Status</th>
                          <th className="px-6 py-3 text-center">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {itemsData.items.map((item, index) => (
                          <tr className="even:bg-white even:dark:bg-gray-900 odd:bg-gray-50 odd:dark:bg-gray-800 border-b dark:border-gray-700" key={index}>
                            <td className="px-6 py-4 align-middle">{index + 1}</td>
                            <td className="px-2 py-2 align-middle">
                              <div className="flex items-center justify-center">
                                <DisplayImage src={item.image} alt="" width={40} height={40} />
                              </div>
                            </td>
                            <td onClick={() => setSelected(item)} className="px-6 py-4 align-middle font-semibold cursor-pointer hover:underline">
                              {_.truncate(item.name, {
                                length: 30,
                              })}
                            </td>
                            <td className="px-6 py-3">{item.collectionName}</td>
                            <td className="px-6 py-4 align-middle text-center">{item.listing ? `${item.listing.price} SOL` : "-"}</td>
                            {/* <td className="px-6 py-4 align-middle text-center">-</td>
                              <td className="px-6 py-4 align-middle text-center">-</td> */}
                            <td className="px-6 py-4 align-middle text-center">{item.listing ? "Listed" : "Unlisted"}</td>
                            <td className="px-6 py-4 align-middle text-center">
                              <div className="mt-2">
                                {session && session.user.wallet === item.owner ? (
                                  <>
                                    {item.listing ? (
                                      <button onClick={() => setUnisting(item)} className="w-full h-full p-1 rounded text-center text-white bg-yellow-500 hover:bg-yellow-600">
                                        Unlist
                                      </button>
                                    ) : (
                                      <button onClick={() => setListing(item)} className="w-full h-full p-1 rounded text-center text-white bg-green-500 hover:bg-green-600">
                                        List Now
                                      </button>
                                    )}
                                  </>
                                ) : (
                                  <>
                                    {item.listing ? (
                                      <button onClick={() => setBuying(item)} className="w-full h-full p-1 rounded text-center text-white bg-green-500 hover:bg-green-600">
                                        Buy Now
                                      </button>
                                    ) : (
                                      <button className="w-full h-full p-1 rounded text-center text-white bg-gray-500 hover:bg-gray-600">Unlisted</button>
                                    )}
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {selected && <ItemModal config={config} n={selected} handleClose={() => setSelected(null)} handleReloadCall={handleLoadListings} />}
        {buying && <BuyModal config={config} nft={buying} handleClose={() => setBuying(null)} handleBought={handleLoadListings} />}
        {listing && <ListModal config={config} nft={listing} handleClose={() => setListing(null)} handleListed={handleLoadListings} />}
        {unlisting && <UnlistModal config={config} nft={unlisting} handleClose={() => setUnisting(null)} handleUnlisted={handleLoadListings} />}
      </div>
    </div>
  );
}
