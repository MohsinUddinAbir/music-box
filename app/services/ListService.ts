import { NftData } from "@/types/nft-types";
import ApiClient from "./ApiClient";
import { Listing } from "@prisma/client";

class ListService {
  initListing = async (data: { mint: string; price: number }) => {
    return ApiClient.post<{
      nft: NftData;
      refId: string;
      treasuryAddress: string;
    }>(`/items/${data.mint}/list`, data);
  };

  sendListingTx = async (signature: string) => {
    return ApiClient.get<{ listing: Listing; message: string }>(`/tx/${signature}/list`);
  };

  getListing = async (nftId: string) => {
    return ApiClient.post<{
      refId: string;
      treasuryMint: string;
      itemPrice: number;
      treasuryAddress: string;
      feeAmount: number;
      feeDestinationAddress: string;
    }>(`/items/${nftId}/buy`);
  };

  sendBuyingTx = async (signature: string) => {
    return ApiClient.get<{ message: string }>(`/tx/${signature}/buy`);
  };

  unlistItem = async (data: { id: string; message: string; signature: string }) => {
    return ApiClient.post<{ message: string }>(`/items/${data.id}/unlist`, data);
  };
}

const listService = new ListService();

export default listService;
