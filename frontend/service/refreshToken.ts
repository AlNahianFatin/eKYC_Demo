"use server";

import { cookies } from "next/headers";
import { verifyToken } from "@/utils/jwt";
import config from "@/config";

export const getNewAccessToken = async () => {
  const cookieStore = await cookies();

  const refreshToken = cookieStore.get("refreshToken")?.value || null;

  if (!refreshToken) {
    return {
      success: false,
      message: "Refresh token not found!",
    };
  }

  const res = await fetch(
    `${config.backend_url}/api/auth/refresh-token`,
    {
      method: "POST",
      headers: {
        Cookie: `refreshToken=${refreshToken}`,
      },
      cache: "no-cache",
    },
  );

  const result = await res.json();

  return result;
};

export const isAccessTokenExist = async () => {
  const cookieStore = await cookies();

  let accessToken = cookieStore.get("accessToken")?.value || null;

  const refreshToken = cookieStore.get("refreshToken")?.value || null;

  if (!accessToken && !refreshToken) {
    return {
      success: false,
      message: "Invalid token. Please start the account opening process from the beginning",
    };
  }

  const decodedAccessToken = accessToken
    ? await verifyToken(accessToken)
    // ? await verifyToken(accessToken, config.jwt_access_secret as string)
    : null;

  const decodedRefreshToken = refreshToken
    ? await verifyToken(refreshToken, config.jwt_refresh_secret as string)
    : null;

  if (!decodedAccessToken?.success && decodedRefreshToken?.success) {
    const result = await getNewAccessToken();

    if (result.success) {
      const newAccessToken = result.data.accessToken;

      cookieStore.set("accessToken", newAccessToken, {
        httpOnly: true,
        secure: config.next_public_node_env !== "development",
        sameSite: config.next_public_node_env === "development" ? "lax" : "none",
        maxAge: 1000 * 60 * 60 * 24, // 24 hour or 1 day
      });

      accessToken = newAccessToken;
    }
  }
  return accessToken;
};
