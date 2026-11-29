import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import Steps from "@/components/Steps";
import { verifyToken } from "@/utils/jwt";
import Loading from "../loading";
import config from "@/config";
import OtpForm from "@/components/forms/OtpForm";

async function VerifyAccountContent() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;

  if (!accessToken) {
    redirect(
      "/create-account?notice=Please%20complete%20the%20account%20opening%20process%20step%20by%20step",
    );
  }

  const result = await verifyToken(accessToken);

  const isMockProject = config.mock_project;

  if (!result.success) {
    redirect(
      "/create-account?notice=Invalid%20token.%20Please%20start%20the%20account%20opening%20process%20again",
    );
  }

  const { contactNumber } = result.data;

  return (
    <div className="my-4 bg-white px-4 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-4xl flex-col items-center">
        <Steps stepNumber={2} />

        <div className="w-full overflow-hidden rounded-3xl border border-gray-100 shadow-xl transition-all duration-300 hover:shadow-2xl">
          <div className="flex flex-col items-center justify-center gap-4 bg-linear-to-r from-emerald-300 to-teal-900 px-6 py-4 text-center text-white sm:flex-row sm:px-10 sm:text-left">
            <div className="flex flex-col items-center justify-center">
              <h1 className="mt-1 text-2xl font-bold">Verify Your Account</h1>
            </div>
          </div>

          {isMockProject ? (
            <OtpForm
              contactNumber={contactNumber}
              isMockProject={isMockProject}
            />
          ) : (
            <OtpForm contactNumber={contactNumber} />
          )}
        </div>
      </div>
    </div>
  );
}

export default function VerifyAccountPage() {
  return (
    <Suspense fallback={<Loading />}>
      <VerifyAccountContent />
    </Suspense>
  );
}
