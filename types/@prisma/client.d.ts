import { User, Lottery, LotteryTicket, Raffle, RaffleTicket, Community, Member, Listing } from "@prisma/client";
import { NftData } from "../nft-types";

declare module "@prisma/client" {
  interface IUser extends Omit<User, "password"> {
    twitter?: Twitter;
    discord?: Discord;
  }

  interface IListing extends Listing {
    nft?: NftData;
  }
}
