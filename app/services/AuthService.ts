import { IUser } from "@prisma/client";
import ApiClient from "./ApiClient";
import { CollectionData } from "@/types/nft-types";

type UpdateFields = FormData;

type UpdateResponse = { user: IUser; message: string };

type UpdateCollectionResponse = { collection: CollectionData; message: string };

class AuthService {
  async getUser() {
    return ApiClient.get<IUser>(`/user`);
  }

  async updateUser(data: UpdateFields) {
    return ApiClient.post<UpdateResponse>(`/user/update`, data, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  }

  async updateMerkleTree(data: { id: string }) {
    return ApiClient.post<UpdateResponse>(`/user/update-merkle-tree`, data);
  }

  async updateNewCollection(data: { id: string }) {
    return ApiClient.post<UpdateCollectionResponse>(`/user/update-new-collection`, data);
  }

  async disconnectTwitter() {
    return ApiClient.delete<UpdateResponse>(`/user/xauth`);
  }

  async disconnectDiscord() {
    return ApiClient.delete<UpdateResponse>(`/user/dauth`);
  }
}

const authService = new AuthService();

export default authService;
