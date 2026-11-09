import { CustomButton } from "@/components/CustomButton";
import { FaArrowRight } from "react-icons/fa";
import { Suspense } from "react";
import Link from "next/link";
import RedirectToast from "@/components/auth/redirect-toast";

export default function Home() {
  return (
    <>
      <Suspense fallback={null}>
        <RedirectToast />
      </Suspense>

      <div className="my-5 bg-white px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto flex flex-col items-center">
          {/* Header Section */}
          <div className="text-center mb-6">
            <h3 className="text-gray-500 font-medium text-base sm:text-lg">
              Welcome to
            </h3>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-gray-900 mt-1">
              Customer On-Boarding Platform
            </h1>
          </div>

          {/* Main Card */}
          <div className="w-full bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-2xl">
            {/* Card Banner / Highlight Area */}
            <div className="bg-linear-to-r from-emerald-300 to-teal-900 px-6 py-4 sm:px-10 text-white text-center sm:text-left flex flex-col sm:flex-row justify-center items-center gap-4">
              <div className="flex flex-col justify-center items-center">
                <h2 className="text-2xl sm:text-2xl font-bold mt-1">
                  How to apply?
                </h2>
              </div>
            </div>

            {/* Body Content */}
            <div className="px-6 my-3 sm:px-10">
              {/* Requirements Grid / Steps */}
              <div className="flex flex-row justify-around my-3 gap-6">
                {/* Simplified Plan Column */}
                <div className="flex flex-col gap-1.5 flex-1">
                  {/* Centered Badge */}
                  <div className="flex justify-center w-full">
                    <span className="bg-green-600 text-white text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
                      Simplified Plan
                    </span>
                  </div>
                  <span className="text-gray-500 text-sm px-3 py-1 text-center">
                    Deposit/Withdrawal not exceeding BDT
                    <span className="font-bold text-green-600">
                      {" "}
                      1,00,000/-
                    </span>{" "}
                    per month (One Lakh)
                  </span>
                  {[
                    {
                      title: "National ID (NID)",
                      desc: "Smart or Paper NID card",
                    },
                    {
                      title: "Nominee Photo",
                      desc: "Clear passport-size photograph",
                    },
                    {
                      title: "e-TIN Certificate",
                      desc: "Optional (if applicable)",
                    },
                    {
                      title: "Signature",
                      desc: "Capture or upload digital signature",
                    },
                    {
                      title: "Nominee ID",
                      desc: "NID or Birth Registration Certificate",
                    },
                  ].map((step, idx) => (
                    <div
                      // biome-ignore lint/suspicious/noArrayIndexKey: <ignore id as key error>
                      key={idx}
                      className="flex items-start gap-3.5 p-2.5 rounded-2xl bg-gray-100 border border-gray-200 transition-all hover:bg-emerald-200/35 hover:border-emerald-100"
                    >
                      <span className="shrink-0 w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center justify-center">
                        0{idx + 1}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">
                          {step.title}
                        </p>
                        <p className="text-xs text-gray-500">{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Regular Plan Column */}
                <div className="flex flex-col gap-1.5 flex-1">
                  {/* Centered Badge */}
                  <div className="flex justify-center w-full">
                    <span className="bg-red-600/90 text-white text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
                      Regular Plan
                    </span>
                  </div>
                  <span className="text-gray-500 text-sm px-3 py-1 text-center">
                    Deposit/Withdrawal not exceeding BDT
                    <span className="font-bold text-red-600/90">
                      {" "}
                      10,00,000/-
                    </span>{" "}
                    per month (Ten Lakh)
                  </span>
                  {[
                    {
                      title: "National ID (NID)",
                      desc: "Smart or Paper NID card",
                    },
                    {
                      title: "Nominee Photo",
                      desc: "Clear passport-size photograph",
                    },
                    {
                      title: "e-TIN Certificate",
                      desc: "Optional (if applicable)",
                    },
                    {
                      title: "Signature",
                      desc: "Capture or upload digital signature",
                    },
                    {
                      title: "Nominee ID",
                      desc: "NID or Birth Registration Certificate",
                    },
                    {
                      title: "Document for Address",
                      desc: "e.g. Copy of Utility Bill",
                    },
                    {
                      title: "Document for Source of Income",
                      desc: "e.g. Salary Certificate, Pay slip etc",
                    },
                  ].map((step, idx) => (
                    <div
                      // biome-ignore lint/suspicious/noArrayIndexKey: <ignore id as key error>
                      key={idx}
                      className="flex items-start gap-3.5 p-2.5 rounded-2xl bg-gray-100 border border-gray-200 transition-all hover:bg-red-200/35 hover:border-red-100"
                    >
                      <span className="shrink-0 w-7 h-7 rounded-full bg-red-100 text-red-700 font-bold text-xs flex items-center justify-center">
                        0{idx + 1}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">
                          {step.title}
                        </p>
                        <p className="text-xs text-gray-500">{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* CTA Action */}
              <div className="flex flex-col sm:flex-row justify-center pt-2 border-t border-gray-300">
                <Link href="./create-account" className="w-full sm:w-auto">
                  <CustomButton
                    text="Let's Get Started"
                    postChildren={<FaArrowRight className="w-4 h-4" />}
                    className="gap-4"
                  ></CustomButton>
                </Link>
              </div>
            </div>
          </div>

          {/* Footer Trust Badge */}
          <p className="text-xs text-gray-400 m-3 text-center">
            Protected by international-standard encryption & compliance
            regulations.
          </p>
        </div>
      </div>
    </>
  );
}
