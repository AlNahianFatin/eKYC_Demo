import MobileNumberForm from "@/components/MobileNumberForm";
import { FaEnvelopeOpenText } from "react-icons/fa";


const createAccountPage = () => {
    return (
        <main className="flex min-h-[calc(100vh-5rem)] flex-col items-center px-4 py-10">
            <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-green-800">
                <FaEnvelopeOpenText size={30} />
            </div>
            <h3 className="text-center text-lg sm:text-xl">
                Account Opening Application
            </h3>

            <MobileNumberForm />
        </main>
    )
}

export default createAccountPage