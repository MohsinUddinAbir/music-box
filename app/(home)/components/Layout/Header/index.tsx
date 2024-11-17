"use client";

import React, { useState, useCallback, useEffect } from "react";
import _ from "lodash";
import bs58 from "bs58";
import Link from "next/link";
import Image from "next/image";
import classNames from "classnames";
import useUmi from "@/app/hooks/useUmi";
import { FiPlus } from "react-icons/fi";
import { usePathname } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";
import { SigninMessage } from "@/app/utils/SigninMessage";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { getCsrfToken, signIn, signOut, useSession } from "next-auth/react";
import { amountToNumber, publicKey } from "@metaplex-foundation/umi";
import SolLogo from "@/app/assets/images/logo/solana-sol-logo.svg";
import DisplayImage from "@/app/components/Common/DisplayImage";

const Headers = () => {
  const umi = useUmi();
  const wallet = useWallet();
  const pathname = usePathname();
  const walletModal = useWalletModal();
  const [solBalance, setSolBalance] = useState(0);
  const [loading, setLoading] = useState(false);
  const [visibleNav, setVisibleNav] = useState(false);
  const [visibleUserMenu, setVisibleUserMenu] = useState(false);
  const { data: session } = useSession();

  const handleSignIn = useCallback(async () => {
    try {
      if (!wallet.connected) {
        walletModal.setVisible(true);
        return;
      }

      const csrf = await getCsrfToken();
      if (!wallet.publicKey || !csrf || !wallet.signMessage) return;

      setLoading(true);

      const message = new SigninMessage({
        domain: window.location.host,
        publicKey: wallet.publicKey?.toBase58(),
        statement: `Sign this message to sign in to the app.`,
        nonce: csrf,
      });

      const data = new TextEncoder().encode(message.prepare());
      const signature = await wallet.signMessage(data);
      const serializedSignature = bs58.encode(signature);

      await signIn("credentials", {
        message: JSON.stringify(message),
        redirect: false,
        signature: serializedSignature,
      });

      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  }, [wallet, walletModal]);

  const handleSignOut = () => {
    signOut();
  };

  const copyWallet = () => {
    if (!wallet.publicKey) return;
    window.navigator.clipboard.writeText(wallet.publicKey?.toString());
    setVisibleUserMenu(false);
  };

  // const getBalance = useCallback(async () => {
  //   try {
  //     if (!wallet.publicKey) return;
  //     const amount = await umi.rpc.getBalance(publicKey(wallet.publicKey));
  //     const balance = amountToNumber(amount);
  //     setSolBalance(balance);
  //     console.log(balance);
  //   } catch (err) {
  //     console.log(err);
  //   }
  // }, [umi, wallet]);

  // useEffect(() => {
  //   getBalance();
  // }, [wallet.publicKey, getBalance]);

  useEffect(() => {
    setVisibleNav(false);
  }, [pathname]);

  return (
    <nav className="bg-white border-gray-200 dark:bg-gray-800">
      <div className="max-w-screen-xl mx-auto px-4 py-2 flex items-center justify-between">
        <div className="flex space-x-2">
          <Link href="/" className="">
            {/* <div className="relative w-8 h-8 mr-3">
            <Image src="/logo.png" alt="Flowbite Logo" fill />
          </div> */}
            <div className="text-xl font-semibold whitespace-nowrap text-gray-100">Music Box</div>
            <div className="text-sm whitespace-nowrap text-gray-400">
              by <a href="">MOSC</a>
            </div>
          </Link>
          {/* <Link href="/" className="flex items-center text-base">
            Discover
          </Link> */}
        </div>
        <div className="flex items-center justify-end md:order-2 space-x-2">
          {session ? (
            <>
              {/* <div className="relative">
                <button
                  type="button"
                  className="pl-1 py-1 pr-3 inline-flex text-base items-center justify-center text-white rounded-full border-2 border-violet-600 hover:text-white hover:bg-violet-600 focus:outline-none"
                >
                  <div className="mr-2 w-7 h-7 p-1 rounded-full overflow-hidden border border-gray-600">
                    <SolLogo className="w-full h-full" />
                  </div>
                  <div className="">{Math.floor(solBalance * 100) / 100}</div>
                </button>
              </div> */}

              <div className="relative">
                <Link
                  href={"/mint"}
                  type="button"
                  className="px-4 h-10 inline-flex items-center justify-center text-sm text-white rounded-full border-2 border-violet-600 hover:text-white hover:bg-violet-600 focus:outline-none"
                >
                  <FiPlus className="mr-2" /> Mint
                </Link>
              </div>

              <div className="relative w-40 h-10">
                <Link
                  href={`/u/${session.user.wallet}`}
                  type="button"
                  className="absolute top-0 left-0 pl-4 pr-12 w-full h-10 inline-flex text-sm items-center justify-center text-white rounded-full border-2 border-sky-600 hover:text-white hover:bg-sky-600 focus:outline-none"
                >
                  {_.truncate(session.user.wallet, { length: 12 })}
                </Link>

                <div className="absolute top-0 right-0">
                  <button
                    type="button"
                    onClick={() => setVisibleUserMenu(!visibleUserMenu)}
                    className="relative w-10 h-10 flex text-sm bg-gray-800 rounded-full overflow-hidden ring-2 ring-sky-600 focus:ring-sky-500 focus:outline-none"
                  >
                    <DisplayImage className={"object-cover"} src={session.user.avatar ? session.user.avatar : "/images/defaults/avatar.png"} alt="Avatar" fill />
                  </button>

                  <div
                    className={classNames("z-50 absolute top-9 right-1 my-4 text-base list-none bg-white rounded-lg shadow dark:bg-gray-700", {
                      hidden: !visibleUserMenu,
                    })}
                  >
                    <div className="absolute -top-4 right-2 w-4 h-4 border-8 border-b-white border-l-transparent border-t-transparent border-r-transparent dark:border-b-gray-700"></div>
                    <Link
                      href={`/u/${session.user.wallet}`}
                      className="px-4 py-2 block whitespace-nowrap text-left mt-2 border-b border-b-gray-100 dark:border-b-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600 dark:text-gray-200 dark:hover:text-white"
                    >
                      <span className="block text-sm text-gray-900 dark:text-white">{_.truncate(session.user.name, { length: 20 })}</span>
                      {/* <span className="block text-sm  text-gray-500 truncate dark:text-gray-400">{_.truncate(session.user.wallet, { length: 20 })}</span> */}
                    </Link>
                    <ul className="py-2" aria-labelledby="user-menu-button">
                      <li>
                        <button
                          onClick={copyWallet}
                          className="block whitespace-nowrap w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 dark:text-gray-200 dark:hover:text-white"
                        >
                          Copy address
                        </button>
                      </li>
                      <li>
                        <button
                          onClick={handleSignOut}
                          className="block whitespace-nowrap w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 dark:text-gray-200 dark:hover:text-white"
                        >
                          Logout
                        </button>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="relative">
              <button
                type="button"
                onClick={handleSignIn}
                className="px-4 h-10 inline-flex items-center justify-center text-sm text-white bg-sky-600 rounded-full border-2 hover:text-white hover:bg-sky-700 border-sky-600 focus:outline-none"
              >
                Connect Wallet
              </button>
            </div>
          )}

          {/* <div className="relative">
            <button
              type="button"
              onClick={() => setVisibleNav(!visibleNav)}
              className="inline-flex items-center p-2 w-10 h-10 justify-center text-sm text-gray-500 rounded-full md:hidden hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-200 dark:text-gray-400 dark:hover:bg-gray-700 dark:focus:ring-gray-600"
            >
              <span className="sr-only">Open main menu</span>
              <svg className="w-5 h-5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 17 14">
                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M1 1h15M1 7h15M1 13h15" />
              </svg>
            </button>
          </div> */}
        </div>
        {/* <div className={classNames("items-center justify-between w-full md:flex md:w-auto md:order-1", { hidden: !visibleNav })}>
          <ul className="flex flex-col font-medium p-4 md:p-0 mt-4 border border-gray-100 rounded-lg md:space-x-8 rtl:space-x-reverse md:flex-row md:mt-0 md:border-0 dark:border-gray-700">
            <li>
              <a href="#" className="block py-2 px-3 text-white bg-blue-700 rounded md:bg-transparent md:text-blue-700 md:p-0 md:dark:text-blue-500" aria-current="page">
                Home
              </a>
            </li>
            <li>
              <a
                href="#"
                className="block py-2 px-3 text-gray-900 rounded hover:bg-gray-100 md:hover:bg-transparent md:hover:text-blue-700 md:p-0 dark:text-white md:dark:hover:text-blue-500 dark:hover:bg-gray-700 dark:hover:text-white md:dark:hover:bg-transparent dark:border-gray-700"
              >
                About
              </a>
            </li>
            <li>
              <a
                href="#"
                className="block py-2 px-3 text-gray-900 rounded hover:bg-gray-100 md:hover:bg-transparent md:hover:text-blue-700 md:p-0 dark:text-white md:dark:hover:text-blue-500 dark:hover:bg-gray-700 dark:hover:text-white md:dark:hover:bg-transparent dark:border-gray-700"
              >
                Services
              </a>
            </li>
            <li>
              <a
                href="#"
                className="block py-2 px-3 text-gray-900 rounded hover:bg-gray-100 md:hover:bg-transparent md:hover:text-blue-700 md:p-0 dark:text-white md:dark:hover:text-blue-500 dark:hover:bg-gray-700 dark:hover:text-white md:dark:hover:bg-transparent dark:border-gray-700"
              >
                Pricing
              </a>
            </li>
            <li>
              <a
                href="#"
                className="block py-2 px-3 text-gray-900 rounded hover:bg-gray-100 md:hover:bg-transparent md:hover:text-blue-700 md:p-0 dark:text-white md:dark:hover:text-blue-500 dark:hover:bg-gray-700 dark:hover:text-white md:dark:hover:bg-transparent dark:border-gray-700"
              >
                Contact
              </a>
            </li>
          </ul>
        </div> */}
      </div>
    </nav>
  );
};

export default Headers;
