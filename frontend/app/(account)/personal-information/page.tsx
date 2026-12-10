import AuthGuard from "@/components/auth/auth-guard";
import Steps from "@/components/Steps";
import { PersonalInformationForm } from "@/components/forms/PersonalInformationForm";
import { getNidPersonalInformationAction } from "@/app/_actions/PersonalInformationAction";
import { Suspense } from "react";
import RedirectToast from "@/components/auth/redirect-toast";
import { connection } from "next/server";

type NidResponse = {
  success: boolean;
  statusCode?: number;
  message: string;
  data: {
    nidNameEn: string;
    nidDateOfBirth: string;
    nidNumber: string;
    contactNumber: string;
  } | null;
};

export default async function PersonalInformationPage() {
  await connection();

  const result: NidResponse = await getNidPersonalInformationAction();

  return (
    <AuthGuard>
      <Suspense fallback={null}>
        <RedirectToast />
      </Suspense>

      <div className="my-4 bg-white px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto flex flex-col items-center">
          <Steps stepNumber={7} />

          <div className="w-full rounded-3xl shadow-xl border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-2xl">
            <div className="bg-linear-to-r from-emerald-300 to-teal-900 px-6 py-4 sm:px-10 text-white text-center sm:text-left flex flex-col sm:flex-row justify-center items-center gap-4">
              <div className="flex flex-col justify-center items-center">
                <h1 className="text-2xl sm:text-2xl font-bold mt-1">
                  Personal Information
                </h1>
              </div>
            </div>

            <div className="my-5 mx-3">
              <PersonalInformationForm
                nidNameEn={result.data?.nidNameEn ?? ""}
                nidDateOfBirth={result.data?.nidDateOfBirth ?? ""}
                nidNumber={result.data?.nidNumber ?? ""}
                contactNumber={result.data?.contactNumber ?? ""}
              />
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
