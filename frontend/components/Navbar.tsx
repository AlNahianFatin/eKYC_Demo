"use client";

import Image from "next/image";
import Link from "next/link";

export default function Navbar() {
  return (
    <header className="fixed top-0 z-50 w-full">
      <div className="flex-col h-auto items-center justify-center sm:px-5 w-100vw shadow-lg bg-white">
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
      </div>
    </header>
  );
}
