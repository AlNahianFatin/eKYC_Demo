import { FaCheckCircle } from "react-icons/fa";
import { FaCircleCheck } from "react-icons/fa6";
import {
  LuClock3,
  LuFileCheck2,
  LuHeadset,
  LuShieldCheck,
} from "react-icons/lu";
import AuthGuard from "@/components/auth/auth-guard";
import { Suspense } from "react";
import RedirectToast from "@/components/auth/redirect-toast";

export default async function AccountCompletePage() {
  return (
    <AuthGuard>
      <Suspense fallback={null}>
        <RedirectToast />
      </Suspense>

      <div className="min-h-[calc(100vh-80px)] bg-slate-50 px-4 py-10 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="mx-auto w-full max-w-3xl">
          <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-xl hover:shadow-2xl transition duration-300">
            {/* Success Header */}
            <div className="relative overflow-hidden bg-emerald-600 px-6 py-5 text-center sm:px-12">
              {/* <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/10" /> */}
              {/* <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-white/10" /> */}

              <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white shadow-lg">
                <FaCircleCheck className="h-12 w-12 text-emerald-600" />
              </div>

              <h1 className="relative mt-6 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Application Submitted Successfully!
              </h1>

              <p className="relative mx-auto mt-3 max-w-lg text-sm leading-6 text-emerald-50 sm:text-base">
                Your account opening application has been received. Thank you
                for choosing BASIC Bank PLC.
              </p>
            </div>

            {/* Main Content */}
            <div className="px-6 py-5 sm:px-6">
              <div className="text-center">
                <h2 className="text-xl font-semibold text-gray-900">
                  What's Next?
                </h2>
                <p className="mt-2 text-sm leading-6 text-gray-500">
                  Our team will review your submitted information and documents
                  before approving your application.
                </p>
              </div>

              {/* Application Status */}
              {/* <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100">
                    <LuClock3 className="h-6 w-6 text-amber-600" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-gray-900">
                        Awaiting Approval
                      </h3>
                      <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700">
                        Under Review
                      </span>
                    </div>

                    <p className="mt-2 text-sm leading-6 text-gray-600">
                      Your application is currently awaiting verification
                      and approval from our banking team.
                    </p>
                  </div>
                </div>
              </div> */}

              {/* Process Steps */}
              <div className="space-y-6">
                <div className="flex items-start mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:p-6">
                  <div className="flex h-6 w-10 shrink-0 items-center justify-center">
                    <LuFileCheck2 className="h-5 w-5 text-emerald-600" />
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-gray-900">
                      Application Received
                    </h4>
                    <p className="mt-1 text-sm text-gray-500">
                      Your application and submitted documents have been
                      received successfully.
                    </p>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                      <FaCheckCircle className="h-3.5 w-3.5" />
                      Completed
                    </span>
                  </div>
                </div>

                <div className="flex items-start mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:p-6">
                  <div className="flex h-7 w-10 shrink-0 items-center justify-center">
                    <LuShieldCheck className="h-5 w-5 text-amber-600" />
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-gray-900">
                      Verification & Approval
                    </h4>
                    <p className="mt-1 text-sm text-gray-500">
                      Our team will verify your information and process your
                      account opening request.
                    </p>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-amber-600">
                      <LuClock3 className="h-3.5 w-3.5" />
                      In Progress
                    </span>
                  </div>
                </div>
              </div>

              {/* Important Notice */}
              <div className="mt-12 rounded-2xl border border-gray-200 bg-gray-50 p-5">
                <div className="flex items-start gap-3">
                  <LuHeadset className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />

                  <div>
                    <h4 className="text-sm font-semibold text-gray-900">
                      Need Assistance?
                    </h4>
                    <p className="mt-1 text-sm leading-6 text-gray-500">
                      The verification process may take several minutes or a few
                      business days. Please be patient. If you need assistance,
                      contact your nearest BASIC Bank branch.
                    </p>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="mt-10 border-t border-gray-100 pt-6 text-center">
                <p className="text-sm font-medium text-gray-500">
                  Thank you for banking with
                </p>

                <p className="mt-1 text-lg font-bold tracking-wide text-emerald-700">
                  BASIC Bank PLC
                </p>

                <p className="mt-2 text-xs text-gray-400">
                  Serving people for progress
                </p>
              </div>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-gray-400">
            Please keep your registered contact information accessible for any
            further communication.
          </p>
        </div>
      </div>
    </AuthGuard>
  );
}
