"use client";

import _ from "lodash";
import cn from "classnames";
import toast from "react-hot-toast";
import { useState } from "react";
import { IUser } from "@prisma/client";
import { useSession } from "next-auth/react";
import { FiCheck, FiCopy, FiEdit, FiX } from "react-icons/fi";
import { PiDiscordLogo, PiXLogo } from "react-icons/pi";
import useFetchData from "@/app/hooks/useFetchData";
import Modal from "@/app/components/Common/Modal";
import authService from "@/app/services/AuthService";
import EditProfile from "@/app/(home)/components/Profile/EditProfile";
import DisplayImage from "@/app/components/Common/DisplayImage";
import UserItems from "./UserItems";

type Props = {
  user: IUser;
};

const Profile = ({ user: u }: Props) => {
  const { data: session, update: updateSession } = useSession();
  const { data: user, setData: setUser, fetchData: fetchUser } = useFetchData<IUser>(u);

  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [visibleEditModal, setVisibleEditModal] = useState(false);

  const copyText = (text: string) => {
    window.navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1000);
  };

  const handleReloadUser = () => {
    fetchUser(`/api/${u.wallet}`);
  };

  const getTwitterOauthUrl = () => {
    const rootUrl = "https://twitter.com/i/oauth2/authorize";
    const options = {
      redirect_uri: process.env.NEXT_PUBLIC_BASE_URL + "/api/user/xauth", // client url cannot be http://localhost:3000/ or http://127.0.0.1:3000/
      client_id: process.env.NEXT_PUBLIC_TWITTER_CLIENT_ID!,
      state: "state",
      response_type: "code",
      code_challenge: "y_SfRG4BmOES02uqWeIkIgLQAlTBggyf_G7uKT51ku8",
      code_challenge_method: "S256",
      scope: ["users.read", "tweet.read", "tweet.write"].join(" "),
    };
    const qs = new URLSearchParams(options).toString();
    return `${rootUrl}?${qs}`;
  };

  const disconnectTwitter = () => {
    authService
      .disconnectTwitter()
      .then(async (res) => {
        const { user, message } = res.data;
        toast.success(message);
        setUser(user);
        updateSession({ ...session, user: user });
      })
      .catch((err) => {
        console.log(err);
        toast.error(err?.response?.data?.message || "Failed to disconnect! Please try again!");
      });
  };

  const disconnectDiscord = () => {
    authService
      .disconnectDiscord()
      .then(async (res) => {
        const { user, message } = res.data;
        toast.success(message);
        setUser(user);
        updateSession({ ...session, user: user });
      })
      .catch((err) => {
        console.log(err);
        toast.error(err?.response?.data?.message || "Failed to disconnect! Please try again!");
      });
  };

  return (
    <div className="mb-20">
      <div className="relative mb-8 h-80">
        <div className="relative top-0 w-full h-full">
          <DisplayImage className="object-cover" src={user.banner ? user.banner : "/images/defaults/banner-dark.webp"} alt="Avatar" fill />
        </div>
        <div className="absolute top-0 w-full h-full bg-gray-900/70">
          <div className="max-w-screen-xl mx-auto px-4 py-4">
            <div className="w-full relative">
              <div className="w-28 h-28 rounded-full overflow-hidden relative ring-2 ring-blue-400">
                <DisplayImage className={"object-cover"} src={user.avatar ? user.avatar : "/images/defaults/avatar.png"} alt="Avatar" fill />
              </div>
              <div className="mt-4 text-2xl">{_.truncate(user.name, { length: 20 })}</div>
              <div className="mt-2 flex">
                <div className="mr-3">{user.wallet}</div>
                <div>
                  {copied ? (
                    <button className="text-green-400">
                      <FiCheck size={16} />
                    </button>
                  ) : (
                    <button className="hover:text-gray-300" onClick={() => copyText(user.wallet)}>
                      <FiCopy size={16} />
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-3">{user.bio}&nbsp;</div>

              {session && session.user.id === user.id ? (
                <div className="flex mt-4 gap-2">
                  <div>
                    {user.twitter ? (
                      <>
                        <a href={`https://x.com/${user.twitter.username}`} className={"button-stroke px-4 py-1 mr-2 text-white border-gray-600"} target="_blank">
                          <PiXLogo className="mr-2" color="#fff" size={18} /> {user.twitter.name}
                        </a>
                        <button title="Disconnect" className={cn("button-stroke px-4 py-1 mr-2 text-white border-gray-600")} onClick={() => disconnectTwitter()}>
                          <FiX color="#fff" size={18} />
                        </button>
                      </>
                    ) : (
                      <a href={getTwitterOauthUrl()} className={"button-stroke px-4 py-1 mr-2 text-white border-gray-600"}>
                        <PiXLogo className="mr-2" color="#fff" size={18} /> Connect X
                      </a>
                    )}
                  </div>

                  <div>
                    {user.discord ? (
                      <>
                        <a href={`https://discordapp.com/users/${user.discord.did}`} className={"button-stroke px-3 py-1 mr-2 text-white border-gray-600"} target="_blank">
                          <PiDiscordLogo className="mr-2" color="#fff" size={18} /> {user.discord.name || user.discord.username}
                        </a>
                        <button title="Disconnect" className={"button-stroke px-3 py-1 mr-2 text-white border-gray-600"} onClick={() => disconnectDiscord()}>
                          <FiX color="#fff" size={18} />
                        </button>
                      </>
                    ) : (
                      <a
                        href={`https://discord.com/oauth2/authorize?client_id=1280621117463334935&response_type=code&redirect_uri=https%3A%2F%2Fmutantsonsolanacrew.com%2Fapi%2Fuser%2Fdauth&scope=identify+email`}
                        className={"button-stroke px-4 py-1 mr-2 text-white border-gray-600"}
                      >
                        <PiDiscordLogo className="mr-2" color="#fff" size={18} /> Connect Discord
                      </a>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex mt-4 gap-2">
                  <div>
                    {user.twitter ? (
                      <a href={`https://x.com/${user.twitter.username}`} className={"button-stroke px-4 py-1 mr-2 text-white border-gray-600"} target="_blank">
                        <PiXLogo className="mr-2" color="#fff" size={18} /> {user.twitter.name}
                      </a>
                    ) : null}
                  </div>

                  <div>
                    {user.discord ? (
                      <a href={`https://discordapp.com/users/${user.discord.did}`} className={"button-stroke px-3 py-1 mr-2 text-white border-gray-600"} target="_blank">
                        <PiDiscordLogo className="mr-2" color="#fff" size={18} /> {user.discord.name || user.discord.username}
                      </a>
                    ) : null}
                  </div>
                </div>
              )}

              {session && session.user.id === user.id ? (
                <div className="absolute top-0 right-0">
                  <button
                    className="w-10 h-10 rounded-full border border-gray-400 bg-gray-100 flex justify-center items-center hover:bg-gray-50"
                    onClick={() => setVisibleEditModal(true)}
                  >
                    <FiEdit size={18} color="#000" />
                  </button>
                </div>
              ) : null}
            </div>

            {session && session.user.id === user.id ? (
              <Modal visible={visibleEditModal} setVisible={setVisibleEditModal}>
                <EditProfile
                  session={session}
                  handleClose={setVisibleEditModal}
                  handleUpdated={() => {
                    handleReloadUser();
                    setVisibleEditModal(false);
                  }}
                />
              </Modal>
            ) : null}
          </div>
        </div>
      </div>

      <div className="max-w-screen-xl mx-auto px-4">
        {/* <div className="nav mb-3 w-full py-2 overflow-y-auto">
          <div className="flex gap-2">
            {tabs.map((item, index) => (
              <button
                className={cn("bg-transparent text-gray-400 font-semibold rounded-full px-4 py-2", {
                  ["bg-white text-gray-900"]: index === activeTab,
                })}
                onClick={() => setActiveTab(index)}
                key={index}
              >
                {item}
              </button>
            ))}
          </div>
        </div> */}

        {activeTab === 0 && <UserItems user={user} />}

        {activeTab === 1 && <div></div>}
      </div>
    </div>
  );
};

export default Profile;
