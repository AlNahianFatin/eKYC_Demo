import AuthGuard from "@/components/auth/auth-guard";
import RedirectToast from "@/components/auth/redirect-toast";
import NidForm from "@/components/forms/NidForm";
import Steps from "@/components/Steps";
import { Suspense } from "react";

export default async function UploadNidPage() {
  return (
    <AuthGuard>
      <Suspense fallback={null}>
        <RedirectToast />
      </Suspense>

      <div className="my-4 bg-white px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto flex flex-col items-center">
          <Steps stepNumber={3} />

          <div className="w-full rounded-3xl shadow-xl border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-2xl">
            <div className="bg-linear-to-r from-emerald-300 to-teal-900 px-6 py-4 sm:px-10 text-white text-center sm:text-left flex flex-col sm:flex-row justify-center items-center gap-4">
              <div className="flex flex-col justify-center items-center">
                <h1 className="text-2xl sm:text-2xl font-bold mt-1">
                  Upload Your NID
                </h1>
              </div>
            </div>

            <p className="text-sm text-gray-500 sm:text-base mt-5 m-3 text-center">
              Please upload clear pictures of both sides of your National
              Identity Card to continue your account verification.
            </p>

            <NidForm />
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
