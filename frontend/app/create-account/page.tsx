import MobileNumberForm from "@/components/MobileNumberForm";
import { FaEnvelopeOpenText } from "react-icons/fa";


const createAccountPage = () => {
    return (
        <div className="flex w-full justify-center">
            <div className="my-4 w-full max-w-7xl max-h-7xl min-h-10xl rounded-2xl bg-white shadow-2xl text-center sm:px-8 sm:py-4">
                {/* <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-green-800">
                <FaEnvelopeOpenText size={30} />
            </div> */}
                <h1 className="text-xl font-bold tracking-tight text-black sm:text-2xl">
                    Account Opening Application
                </h1>
                <p className="text-sm text-gray-500 sm:text-base">
                    Enter your phone number to receive an OTP
                </p>

                <MobileNumberForm />
            </div>
        </div>
    )
}

export default createAccountPage