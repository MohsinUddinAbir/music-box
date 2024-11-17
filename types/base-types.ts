export interface IPaginate<T> {
  items: Array<T>;
  totalPages: number;
}

export type MarketplaceConfig = {
  treasuryAddress: string;
  feeDestinationAddress: string;
  sellerFeePercent: number;
  collectionCreationFee: number;
};
