// "use server";

// // import { revalidateTag } from "next/cache";
// import { cookies } from "next/headers";

// export const ClearCookies = async () => {
//   const cookieStore = await cookies();

//   cookieStore.delete("accessToken");
//   cookieStore.delete("refreshToken");

// //   revalidateTag("my-profile", "max");
// };




"use server";

import config, { NodeEnvTypes } from "@/config";
import { cookies } from "next/headers";

export async function ClearCookies() {
  const cookieStore = await cookies();

  cookieStore.set("accessToken", "", {
    httpOnly: true,
    secure: config.node_env === NodeEnvTypes.PRODUCTION,
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
  });

  cookieStore.set("refreshToken", "", {
    httpOnly: true,
    secure: config.node_env === NodeEnvTypes.PRODUCTION,
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
  });

  return { success: true };
}