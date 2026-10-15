import OTPForm from "@/components/OTPForm";

interface VerifyAccountPageProps {
  searchParams: Promise<{ number?: string }>;
}

const VerifyAccountPage = async ({
  searchParams,
}: VerifyAccountPageProps) => {
  const { number = "" } = await searchParams;

  return (
    <div className="my-12 bg-linear-to-b from-gray-50 to-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto flex flex-col items-center">

        <div className="w-full bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-2xl">
          <div className="bg-linear-to-r from-emerald-300 to-teal-900 px-6 py-4 sm:px-10 text-white text-center sm:text-left flex flex-col sm:flex-row justify-center items-center gap-4">
            <div className="flex flex-col justify-center items-center">
              <h1 className="text-2xl sm:text-2xl font-bold mt-1">Verify Your Account</h1>
            </div>
          </div>
          {/* <p className="text-sm text-gray-500 sm:text-base">
            We have sent a 6-digit OTP to +88 {maskedNumber}
          </p>
          <p className="mt-5 text-sm text-gray-500 sm:text-base">
            The validity of the OTP will expire in{" "}
            <span className="font-semibold text-green-600">
              {String(minutes).padStart(2, "0")}:
              {String(seconds).padStart(2, "0")}
            </span>
          </p>

          {timeLeft === 0 && (
            <p className="mt-2 text-center text-red-600">
              Your OTP has expired. Please request a new one.
            </p>
          )} */}

          <OTPForm number={number} />

          <div className="flex flex-col items-center justify-center m-5">
            <p className="mt-10">Did not receive the OTP?</p>
            <button
              type="button"
              className="mt-3 rounded-lg border border-red-200 px-2 py-1 text-red-600 hover:bg-red-50 cursor-pointer"
            >Resend OTP
              {/* <span className="grid">Resend OTP</span> */}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyAccountPage;
