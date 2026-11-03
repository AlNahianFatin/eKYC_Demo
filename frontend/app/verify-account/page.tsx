import AuthGuard from "@/components/auth/auth-guard";
import OTPForm from "@/components/OTPForm";
import Steps from "@/components/Steps";

interface VerifyAccountPageProps {
  searchParams: Promise<{ number?: string }>;
}

const VerifyAccountPage = async ({ searchParams }: VerifyAccountPageProps) => {
  const { number = "" } = await searchParams;

  return (
    <AuthGuard>
      <div className="my-4 bg-white px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto flex flex-col items-center">
          <Steps stepNumber={2} />

          <div className="w-full rounded-3xl shadow-xl border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-2xl">
            <div className="bg-linear-to-r from-emerald-300 to-teal-900 px-6 py-4 sm:px-10 text-white text-center sm:text-left flex flex-col sm:flex-row justify-center items-center gap-4">
              <div className="flex flex-col justify-center items-center">
                <h1 className="text-2xl sm:text-2xl font-bold mt-1">
                  Verify Your Account
                </h1>
              </div>
            </div>

            <OTPForm number={number} />

            <div className="flex flex-col items-center justify-center m-5">
              <p className="mt-10">Did not receive the OTP?</p>
              <button
                type="button"
                className="mt-3 rounded-lg border border-red-200 px-2 py-1 text-red-600 hover:bg-red-50 cursor-pointer"
              >
                Resend OTP
              </button>
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
};

export default VerifyAccountPage;
