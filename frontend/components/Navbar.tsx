"use client";

import Image from "next/image";
import Link from "next/link";

export default function Navbar() {
  const isProduction = process.env.NEXT_PUBLIC_NODE_ENV?.toLowerCase() === "production";

  return (
    <header className="fixed top-0 z-50 w-full">
      <div className="flex-col h-auto items-center justify-center w-100vw shadow-lg bg-white">
        <div className="flex flex-row items-center justify-center">
          <Link className="flex flex-row m-2" href="https://basicbankplc.com">
            <div className="relative w-fit flex">
              {/* <Image
                src={"basic_bank_limited_logo.svg"}
                className="max-w-fit"
                width={80}
                height={100}
                alt="Basic Bank Logo"
              />
              </div>
              <div className="relative flex-row">
              <h1 className="italic text-4xl text-green-600">
              BASIC Bank PLC.
              </h1>
              <p className="italic text-2xl bg-red-700 w-fit px-1">
              Serving people for progress
              </p>
              <p className="text-sm">A 100% STATE OWNED COMMERCIAL BANK</p> */}
              {/* <Image
                src={"https://iaccount.basicbanklimited.com/assets/images/onboarding/Basic_Bank_Logo.svg"}
                className="max-w-fit"
                width={250}
                height={100}
                alt="Basic Bank Logo"
              /> */}
              <Image
                src={"Basic_Bank_Logo.svg"}
                className="max-w-fit"
                width={250}
                height={100}
                loading="eager"
                alt="Basic Bank Logo"
              />

            </div>
          </Link>
        </div>
        {isProduction && (
          <div className="bg-emerald-200/50 outline-2 outline-emerald-500 w-full p-1 flex items-center justify-center animate-pulse">
            <p className="text-center">
              This is a demo mock eKYC system and does not represent any real bank application!
            </p>
          </div>
        )}
      </div>
    </header>
  );
}
