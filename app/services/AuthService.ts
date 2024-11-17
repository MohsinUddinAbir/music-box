import { IUser } from "@prisma/client";
import ApiClient from "./ApiClient";

type UpdateFields = FormData;

type UpdateResponse = { user: IUser; message: string };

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

  async updateMerkleTree(data: { merkleTree: string }) {
    return ApiClient.post<UpdateResponse>(`/user/update-merkle-tree`, data);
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
