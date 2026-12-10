import AuthGuard from "@/components/auth/auth-guard";
import ContactInformationForm from "@/components/forms/ContactInformationForm";
import Steps from "@/components/Steps";
import { getNidAddressesAction } from "@/app/_actions/ContactInformationAction";
import { Suspense } from "react";
import RedirectToast from "@/components/auth/redirect-toast";

type NidAddressesResponse = {
  success: boolean;
  statusCode?: number;
  message: string;
  data: {
    nidPermanentAddress: string;
    nidPresentAddress: string;
    nidCountry: string;
  } | null;
};

export default async function ContactInformationPage() {
  const result: NidAddressesResponse = await getNidAddressesAction();

  return (
    <AuthGuard>
      <Suspense fallback={null}>
        <RedirectToast />
      </Suspense>

      <div className="my-4 bg-white px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto flex flex-col items-center">
          <Steps stepNumber={6} />

          <div className="w-full rounded-3xl shadow-xl border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-2xl">
            <div className="bg-linear-to-r from-emerald-300 to-teal-900 px-6 py-4 sm:px-10 text-white text-center sm:text-left flex flex-col sm:flex-row justify-center items-center gap-4">
              <div className="flex flex-col justify-center items-center">
                <h1 className="text-2xl sm:text-2xl font-bold mt-1">
                  Contact Information
                </h1>
              </div>
            </div>

            <div className="my-5 mx-3">
              <ContactInformationForm
                nidPermanentAddress={result.data?.nidPermanentAddress ?? ""}
                nidPresentAddress={result.data?.nidPresentAddress ?? ""}
              />
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
