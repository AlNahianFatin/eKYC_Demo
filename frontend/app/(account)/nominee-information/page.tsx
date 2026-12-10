import AuthGuard from "@/components/auth/auth-guard";
import RedirectToast from "@/components/auth/redirect-toast";
import NomineeInformationForm from "@/components/forms/NomineeInformationForm";
import Steps from "@/components/Steps";
import { Suspense } from "react";

export default async function NomineeInformationPage() {
  return (
    <AuthGuard>
      <Suspense fallback={null}>
        <RedirectToast />
      </Suspense>

      <div className="my-4 bg-white px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto flex flex-col items-center">
          <Steps stepNumber={9} />

          <div className="w-full rounded-3xl shadow-xl border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-2xl">
            <div className="bg-linear-to-r from-emerald-300 to-teal-900 px-6 py-4 sm:px-10 text-white text-center sm:text-left flex flex-col sm:flex-row justify-center items-center gap-4">
              <div className="flex flex-col justify-center items-center">
                <h1 className="text-2xl sm:text-2xl font-bold mt-1">
                  Nominee Information
                </h1>
              </div>
            </div>

            <div className="my-5 mx-3">
              <NomineeInformationForm />
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
