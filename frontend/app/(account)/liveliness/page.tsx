import { Suspense } from "react";
import AuthGuard from "@/components/auth/auth-guard";
import LivelinessClient from "@/components/LivelinessClient";
import RedirectToast from "@/components/auth/redirect-toast";

function LivelinessLoading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <p className="text-sm text-gray-500">
        Loading liveliness verification...
      </p>
    </div>
  );
}

async function LivelinessPageContent() {
  return (
    <AuthGuard>
      <Suspense fallback={null}>
        <RedirectToast />
      </Suspense>

      <LivelinessClient />
    </AuthGuard>
  );
}

export default function LivelinessPage() {
  return (
    <Suspense fallback={<LivelinessLoading />}>
      <LivelinessPageContent />
    </Suspense>
  );
}
