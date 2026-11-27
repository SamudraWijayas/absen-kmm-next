import { AxiosError } from "axios";
import { signOut } from "next-auth/react";

interface ErrorResponseData {
  data: {
    name: string;
  };
}

const onErrorHander = async (error: Error) => {
  const { response } = error as AxiosError;
  const res = response?.data as ErrorResponseData;
  if (response && res?.data?.name === "TokenExpiredError") {
    await signOut({ redirect: false });
    if (typeof window !== "undefined") {
      window.location.replace("/auth/login");
    }
  }
};

export { onErrorHander };
