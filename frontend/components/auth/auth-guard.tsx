"use server"

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { verifyToken } from "@/utils/jwt";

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

  const result = await verifyToken(accessToken);

  if (!result.success) {
    redirect(
      "/create-account?notice=Invalid%20token.%20Please%20start%20start%20the%20account%20opening%20process%20from%20the%20beginning",
    );
  }

  return <>{children}</>;
}
