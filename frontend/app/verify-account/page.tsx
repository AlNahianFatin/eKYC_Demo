// import AuthGuard from "@/components/auth/auth-guard";
// import OTPForm from "@/components/OTPForm";
// import Steps from "@/components/Steps";
// import { decodeToken, verifyToken } from "@/utils/jwt";
// import { cookies } from "next/headers";
// import { redirect } from "next/navigation";

// const VerifyAccountPage = async () => {
//   const cookieStore = await cookies();
//   const accessToken = cookieStore.get("accessToken")?.value;

//   if (!accessToken) {
//     redirect(
//       "/create-account?notice=Please%20complete%20the%20account%20opening%20process%20step%20by%20step",
//     );
//   }

//   const result = await verifyToken(accessToken);

//   if (!result.success) {
//     redirect(
//       "/create-account?notice=Invalid%20token.%20Please%20start%20start%20the%20account%20opening%20process%20from%20the%20beginning",
//     );
//   }

//   const decodedUser = await decodeToken(accessToken);

//   if (!decodedUser.success) {
//     redirect(
//       "/create-account?notice=Invalid%20token.%20Please%20start%20start%20the%20account%20opening%20process%20from%20the%20beginning",
//     );

//   }

//   const { contactNumber } = decodedUser.data;

//   return (
//     <AuthGuard>
//       <div className="my-4 bg-white px-4 sm:px-6 lg:px-8">
//         <div className="max-w-4xl mx-auto flex flex-col items-center">
//           <Steps stepNumber={2} />

//           <div className="w-full rounded-3xl shadow-xl border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-2xl">
//             <div className="bg-linear-to-r from-emerald-300 to-teal-900 px-6 py-4 sm:px-10 text-white text-center sm:text-left flex flex-col sm:flex-row justify-center items-center gap-4">
//               <div className="flex flex-col justify-center items-center">
//                 <h1 className="text-2xl sm:text-2xl font-bold mt-1">
//                   Verify Your Account
//                 </h1>
//               </div>
//             </div>

//             <OTPForm contactNumber={contactNumber} />

//             <div className="flex flex-col items-center justify-center m-5">
//               <p className="mt-10">Did not receive the OTP?</p>
//               <button
//                 type="button"
//                 className="mt-3 rounded-lg border border-red-200 px-2 py-1 text-red-600 hover:bg-red-50 cursor-pointer"
//               >
//                 Resend OTP
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>
//     </AuthGuard>
//   );
// };

// export default VerifyAccountPage;




import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import OTPForm from "@/components/OTPForm";
import Steps from "@/components/Steps";
import { verifyToken } from "@/utils/jwt";
import Loading from "../loading";

async function VerifyAccountContent() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;

  if (!accessToken) {
    redirect(
      "/create-account?notice=Please%20complete%20the%20account%20opening%20process%20step%20by%20step",
    );
  }

  const result = await verifyToken(accessToken);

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
              <h1 className="mt-1 text-2xl font-bold">
                Verify Your Account
              </h1>
            </div>
          </div>

          <OTPForm contactNumber={contactNumber} />

          <div className="m-5 flex flex-col items-center justify-center">
            <p className="mt-10">Did not receive the OTP?</p>

            <button
              type="button"
              className="mt-3 cursor-pointer rounded-lg border border-red-200 px-2 py-1 text-red-600 hover:bg-red-50"
            >
              Resend OTP
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function VerifyAccountPage() {
  return (
    <Suspense fallback={<Loading />}>
    {/* <Suspense fallback={<VerifyAccountLoading />}> */}
      <VerifyAccountContent />
    </Suspense>
  );
}