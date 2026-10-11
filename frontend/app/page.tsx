import Link from "next/link";
import { Button } from "../components/Button";
import { CiBank } from "react-icons/ci";

export default function Home() {
  return (
    <main className="flex min-h-[calc(100vh-5rem)] flex-col items-center px-4 py-10">
      <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-green-800">
        <CiBank size={30} />
      </div>
      <h3 className="text-center text-lg sm:text-xl">
        Welcome to
      </h3>

      <h2 className="text-center text-xl sm:text-2xl md:text-3xl font-semibold">
        Customer On-Boarding Platform
      </h2>

      {/* Centers the card within the row */}
      <div className="flex w-full justify-center px-2 sm:px-4">
        <div className="my-8 w-full max-w-2xl rounded-2xl border-2 border-dashed border-green-700 p-5 text-center sm:p-8">
          <p className="mb-4 text-3xl font-bold">
            Have small plan?
          </p>

          <p className="mx-auto mb-3 w-full max-w-65 rounded-xl bg-green-600 px-4 py-3 font-medium text-gray-50">
            Continue with Simplified eKYC
          </p>

          <p className="text-sm text-gray-500 sm:text-base">
            Deposit/Withdrawal not exceeding BDT 1,00,000/- per month
            (One Lakh)
          </p>

          <p className="mt-8 mb-4 space-y-3 pl-2 text-left text-xl">Follow these simple steps to get started...</p>
          <ol className="list-decimal space-y-3 pl-6 text-left text-gray-700">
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
    </main>
  );
}