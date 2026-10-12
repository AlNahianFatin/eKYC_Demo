import Link from "next/link";
import { Button } from "../components/Button";
import { CiBank } from "react-icons/ci";

export default function Home() {
  return (
    <div className="flex flex-col items-center">
      {/* min-h-[calc(100vh-5rem)] <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-green-800">
        <CiBank size={30} />
      </div> */}
      <h3 className="text-center text-lg sm:text-xl">
        Welcome to
      </h3>

      <h1 className="text-xl font-bold tracking-tight text-black sm:text-2xl">
        Customer On-Boarding Platform
      </h1>

      <div className="flex w-full justify-center">
        <div className="my-4 w-full max-w-7xl max-h-7xl rounded-2xl bg-white shadow-2xl text-center sm:px-8 sm:py-4">
          <p className="mb-4 text-xl sm:text-2xl font-bold">
            Have small plan?
          </p>

          <p className="mx-auto mb-3 w-full max-w-65 rounded-xl bg-green-600 py-2 font-medium text-gray-50">
            Continue with Simplified eKYC
          </p>

          <p className="text-sm text-gray-500 sm:text-base">
            Deposit/Withdrawal not exceeding BDT 1,00,000/- per month
            (One Lakh)
          </p>

          <p className="mt-5 mb-2 space-y-3 pl-2 text-left text-lg">Follow these simple steps to get started...</p>
          <ol className="list-decimal space-y-1 pl-6 text-left text-gray-700">
            <li>NID</li>
            <li>Nominee Photo</li>
            <li>e-TIN (if any)</li>
            <li>Capture/Upload Signature</li>
            <li>Nominee ID (NID/Birth Registration Certificate)</li>
          </ol>
          <Link href={"./create-account"}>
            <Button text="Let's Get Started" />
          </Link>
        </div>
      </div>
    </div>
  );
}