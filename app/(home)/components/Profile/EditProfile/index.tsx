import React, { useState, useCallback } from "react";
import toast from "react-hot-toast";
import { Session } from "next-auth";
import { useSession } from "next-auth/react";
import { FiCamera } from "react-icons/fi";
import Modal from "@/app/components/Common/Modal";
import TextInput from "@/app/components/Common/TextInput";
import authService from "@/app/services/AuthService";
import { getErrorResponseMessage } from "@/app/utils/helpers";
import DisplayImage from "@/app/components/Common/DisplayImage";

type PageProps = {
  session: Session;
  handleClose: () => void;
  handleUpdated: () => void;
};

const EditProfile = ({ session, handleClose, handleUpdated }: PageProps) => {
  const [name, setName] = useState(session.user.name || "");
  const [bio, setBio] = useState(session.user.bio || "");
  const [banner, setbanner] = useState<File | null>(null);
  const [avatar, setAvatar] = useState<File | null>(null);
  const [bannerSrc, setbannerSrc] = useState<string | null>(session?.user.banner ? `/api${session.user.banner}` : null);
  const [avatarSrc, setAvatarSrc] = useState<string | null>(session?.user.avatar ? `/api${session.user.avatar}` : null);
  const [loading, setLoading] = useState(false);
  const { update: updateSession } = useSession();

  const onbannerChanged = (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    if (file) {
      if (file.size / 1024 <= 2048) {
        let src = URL.createObjectURL(file);
        setbanner(file);
        setbannerSrc(src);
      } else {
        toast.error("Maximum file size allowed 2MB!");
        setbanner(null);
        setbannerSrc(null);
      }
    } else {
      setbanner(null);
      setbannerSrc(null);
    }
  };

  const onAvatarChanged = (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    if (file) {
      if (file.size / 1024 <= 2048) {
        let src = URL.createObjectURL(file);
        setAvatar(file);
        setAvatarSrc(src);
      } else {
        toast.error("Maximum file size allowed 2MB!");
        setAvatar(null);
        setAvatarSrc(null);
      }
    } else {
      setAvatar(null);
      setAvatarSrc(null);
    }
  };

  const handleUpdateUser = useCallback(
    async (ev: React.FormEvent<HTMLFormElement>) => {
      ev.preventDefault();
      setLoading(true);
      const formData = new FormData();
      formData.append("name", name);
      formData.append("bio", bio);
      if (banner) formData.append("banner", banner);
      if (avatar) formData.append("avatar", avatar);

      authService
        .updateUser(formData)
        .then((res) => {
          const { user, message } = res.data;
          updateSession({ ...session, user: user });
          setLoading(false);
          handleUpdated();
          toast.success(message);
        })
        .catch((err) => {
          console.error(err);
          setLoading(false);
          const message = getErrorResponseMessage(err);
          toast.error(message);
        });
    },
    [name, bio, banner, avatar, session, updateSession, handleUpdated]
  );

  return (
    <Modal visible={true} handleClose={handleClose} outerClassName="!bg-gray-900">
      <div className="font-semibold text-2xl">Edit Details</div>
      <form onSubmit={handleUpdateUser}>
        <div className="mt-4">
          <div className="relative h-36">
            <div className="absolute top-0 left-0 right-0 rounded-lg h-28 w-full bg-slate-500">
              {bannerSrc && (
                <div className="absolute top-0 w-full h-full rounded-lg overflow-hidden relative">
                  <DisplayImage className="object-cover" src={bannerSrc} alt="" fill />
                </div>
              )}
              <label
                htmlFor="banner-file"
                className="absolute top-0 w-full h-full rounded-lg flex items-center opacity-0 hover:opacity-100 justify-center cursor-pointer backdrop-blur-0 hover:backdrop-blur-sm"
              >
                <input type="file" accept="image/*" id="banner-file" className="hidden" onChange={onbannerChanged} />
                <FiCamera size={28} />
              </label>
            </div>
            <div className="absolute left-4 bottom-0 rounded-full w-24 h-24 bg-gray-700">
              {avatarSrc && (
                <div className="absolute top-0 w-full h-full rounded-full overflow-hidden relative">
                  <DisplayImage className="object-cover" src={avatarSrc} alt="" fill />
                </div>
              )}
              <label
                htmlFor="avatar-file"
                className="absolute top-0 w-full h-full rounded-full opacity-0 hover:opacity-100 flex items-center justify-center cursor-pointer backdrop-blur-0 hover:backdrop-blur-sm"
              >
                <input type="file" accept="image/*" id="avatar-file" className="hidden" onChange={onAvatarChanged} />
                <FiCamera size={28} />
              </label>
            </div>
          </div>

          <div className="mt-6">
            <TextInput type="text" label="name" defaultValue={name} onChange={(ev) => setName(ev.target.value)} />
          </div>

          <div className="mt-6">
            <TextInput type="text" label="bio" defaultValue={bio} onChange={(ev) => setBio(ev.target.value)} />
          </div>
        </div>

        <div className="mt-6">
          <button type="submit" disabled={loading} className={"button w-full"}>
            Update
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default EditProfile;
