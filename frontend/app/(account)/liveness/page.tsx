import { Suspense } from "react";
import AuthGuard from "@/components/auth/auth-guard";
import LivenessClient from "@/components/LivenessClient";
import RedirectToast from "@/components/auth/redirect-toast";

function LivenessLoading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <p className="text-sm text-gray-500">Loading liveness verification...</p>
    </div>
  );
}

async function LivenessPageContent() {
  return (
    <AuthGuard>
      <Suspense fallback={null}>
        <RedirectToast />
      </Suspense>

      <LivenessClient />
    </AuthGuard>
  );
}

export default function LivenessPage() {
  return (
    <Suspense fallback={<LivenessLoading />}>
      <LivenessPageContent />
    </Suspense>
  );
}
