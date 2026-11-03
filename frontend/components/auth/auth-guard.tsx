// "use client";

// import { verifyToken } from "@/utils/jwt";
// import { verify } from "crypto";
// import { cookies } from "next/headers";
// // import { useGetMe } from "@/hooks";
// import { useRouter } from "next/navigation";
// import { ReactNode, useEffect } from "react";
// // import AuthLoading from "./auth-loading";

// export default async function AuthGuard({ children }: { children?: ReactNode }) {
//   const router = useRouter();

//   const cookieStore = await cookies();

//   const accessToken = cookieStore.get("accessToken")?.value || null;

//   if (!accessToken) {
//     return {
//       success: false,
//       message: "User not logged in!"
//     }
//   }

//   const result = verifyToken(accessToken, process.env.ACCESS_SECRET as string);

//   if (!(await result).success) {
//     router.push("/create-account");
//     throw new Error("Invalid token. Please start the account opening process from the beginning");
//   }

//   // useEffect(() => {
//   //   if (isPending) {
//   //     return;
//   //   }
//   //   if (isError || !user) {
//   //     router.replace("/login");
//   //   }
//   // }, [isPending, isError, user]);

//   // if (isPending) {
//   //   return <AuthLoading />;
//   // }

//   // if (isError || !user) {
//   //   return <AuthLoading label="Redirecting..." />;
//   // }

//   return <>{children}</>;
// }





"use server"

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { verifyToken } from "@/utils/jwt";
// import { toast } from "sonner";

interface AuthGuardProps {
  children?: ReactNode;
}

export default async function AuthGuard({
  children,
}: AuthGuardProps) {
  const cookieStore = await cookies();

  const accessToken = cookieStore.get("accessToken")?.value;

  if (!accessToken) {
    redirect(
      "/create-account?notice=Please%20complete%20the%20account%20opening%20process%20step%20by%20step",
    );
  }

  const result = await verifyToken(
    accessToken,
    process.env.JWT_ACCESS_SECRET as string,
  );

  if (!result.success) {
    redirect(
      "/create-account?notice=Invalid%20token.%20Please%20start%20start%20the%20account%20opening%20process%20from%20the%20beginning",
    );
  }

  return <>{children}</>;
}
