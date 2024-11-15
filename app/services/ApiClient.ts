import axios from "axios";

const baseURL = process.env.NEXT_BASE_URL || process.env.NEXT_PUBLIC_BASE_URL;

const ApiClient = () => {
  const defaultOptions = {
    baseURL: baseURL + "/api",
    headers: {
      "Content-Type": "application/json",
    },
  };

  const instance = axios.create(defaultOptions);

  return instance;
};

export default ApiClient();
