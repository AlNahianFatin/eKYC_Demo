"use server"

import Loading from "@/app/loading";
import { cookies } from "next/headers";
import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { verifyToken } from "@/utils/jwt";

interface AuthGuardProps {
  children?: ReactNode;
}

async function AuthGuardContent({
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

  return <>{children}</>
}

export default async function AuthGuard({
  children,
}: AuthGuardProps) {
  return (
    <Suspense fallback={<Loading />}>
      <AuthGuardContent>{children}</AuthGuardContent>
    </Suspense>
  )
}
