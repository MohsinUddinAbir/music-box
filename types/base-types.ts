export interface IPaginate<T> {
  items: Array<T>;
  totalPages: number;
}

export type MarketplaceConfig = {
  merkleTree: string;
  vaultAddress: string;
};
