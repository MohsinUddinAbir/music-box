/*
  Warnings:

  - The values [MANAGER,MODERATOR] on the enum `User_role` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the `community` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `favoritelottery` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `favoriteraffle` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `lottery` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `lotteryticket` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `member` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `pointshistory` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `purchasabletoken` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `raffle` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `raffleticket` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `redeemitem` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `sitesetting` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `specialcollection` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `swaprequest` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `trendinglottery` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `trendingraffle` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `community` DROP FOREIGN KEY `Community_userId_fkey`;

-- DropForeignKey
ALTER TABLE `favoritelottery` DROP FOREIGN KEY `FavoriteLottery_lotteryId_fkey`;

-- DropForeignKey
ALTER TABLE `favoritelottery` DROP FOREIGN KEY `FavoriteLottery_userId_fkey`;

-- DropForeignKey
ALTER TABLE `favoriteraffle` DROP FOREIGN KEY `FavoriteRaffle_raffleId_fkey`;

-- DropForeignKey
ALTER TABLE `favoriteraffle` DROP FOREIGN KEY `FavoriteRaffle_userId_fkey`;

-- DropForeignKey
ALTER TABLE `lottery` DROP FOREIGN KEY `Lottery_communityId_fkey`;

-- DropForeignKey
ALTER TABLE `lottery` DROP FOREIGN KEY `Lottery_userId_fkey`;

-- DropForeignKey
ALTER TABLE `lotteryticket` DROP FOREIGN KEY `LotteryTicket_lotteryId_fkey`;

-- DropForeignKey
ALTER TABLE `lotteryticket` DROP FOREIGN KEY `LotteryTicket_userId_fkey`;

-- DropForeignKey
ALTER TABLE `member` DROP FOREIGN KEY `Member_communityId_fkey`;

-- DropForeignKey
ALTER TABLE `member` DROP FOREIGN KEY `Member_userId_fkey`;

-- DropForeignKey
ALTER TABLE `pointshistory` DROP FOREIGN KEY `PointsHistory_userId_fkey`;

-- DropForeignKey
ALTER TABLE `raffle` DROP FOREIGN KEY `Raffle_communityId_fkey`;

-- DropForeignKey
ALTER TABLE `raffle` DROP FOREIGN KEY `Raffle_userId_fkey`;

-- DropForeignKey
ALTER TABLE `raffle` DROP FOREIGN KEY `Raffle_winnerId_fkey`;

-- DropForeignKey
ALTER TABLE `raffleticket` DROP FOREIGN KEY `RaffleTicket_raffleId_fkey`;

-- DropForeignKey
ALTER TABLE `raffleticket` DROP FOREIGN KEY `RaffleTicket_userId_fkey`;

-- DropForeignKey
ALTER TABLE `trendinglottery` DROP FOREIGN KEY `TrendingLottery_lotteryId_fkey`;

-- DropForeignKey
ALTER TABLE `trendingraffle` DROP FOREIGN KEY `TrendingRaffle_raffleId_fkey`;

-- AlterTable
ALTER TABLE `user` MODIFY `role` ENUM('USER', 'ADMIN') NOT NULL DEFAULT 'USER';

-- DropTable
DROP TABLE `community`;

-- DropTable
DROP TABLE `favoritelottery`;

-- DropTable
DROP TABLE `favoriteraffle`;

-- DropTable
DROP TABLE `lottery`;

-- DropTable
DROP TABLE `lotteryticket`;

-- DropTable
DROP TABLE `member`;

-- DropTable
DROP TABLE `pointshistory`;

-- DropTable
DROP TABLE `purchasabletoken`;

-- DropTable
DROP TABLE `raffle`;

-- DropTable
DROP TABLE `raffleticket`;

-- DropTable
DROP TABLE `redeemitem`;

-- DropTable
DROP TABLE `sitesetting`;

-- DropTable
DROP TABLE `specialcollection`;

-- DropTable
DROP TABLE `swaprequest`;

-- DropTable
DROP TABLE `trendinglottery`;

-- DropTable
DROP TABLE `trendingraffle`;
