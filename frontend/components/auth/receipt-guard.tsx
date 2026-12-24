"use server"

import Loading from "@/app/loading";
import { verifyToken } from "@/utils/jwt";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";

async function ReceiptGuardContent({ children }: { children: ReactNode }) {
  const token = (await cookies()).get("submissionReceipt")?.value;

  if (!token) {
    redirect(
      "/preview?notice=Please%20confirm%20your%20application%20first",
    );
  }

  const result = await verifyToken(token);

  if (!result.success) {
    redirect(
      "/create-account?notice=Invalid%20token.%20Please%20start%20start%20the%20account%20opening%20process%20from%20the%20beginning",
    );
  }

  return <>{children}</>;
}

export default async function ReceiptGuard({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<Loading />}>
      <ReceiptGuardContent>{children}</ReceiptGuardContent>
    </Suspense>
  );
}
