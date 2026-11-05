import AuthGuard from "@/components/auth/auth-guard";
import ProductSelectionForm from "@/components/ProductSelectionForm";
import Steps from "@/components/Steps";
import config from "@/config";

const ContactInformationPage = async () => {
    const backendUrl = config.backend_url;

    if (!backendUrl) {
        throw new Error("BACKEND_URL is not configured");
    }

    const res = await fetch(
        `${backendUrl.replace(/\/$/, "")}/branch`,
        {
            next: {
                revalidate: 60 * 60 * 24,
                tags: ["branches"],
            },
        }
    );

    if (res.status !== 200) {
        throw new Error(
            `Failed to fetch branches. Status: ${res.status}`
        );
    }

    const result = await res.json();

    return (
        <AuthGuard>
            <div className="my-4 bg-white px-4 sm:px-6 lg:px-8">
                <div className="max-w-4xl mx-auto flex flex-col items-center">
                    <Steps stepNumber={6} />


                    <div className="w-full rounded-3xl shadow-xl border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-2xl">
                        <div className="bg-linear-to-r from-emerald-300 to-teal-900 px-6 py-4 sm:px-10 text-white text-center sm:text-left flex flex-col sm:flex-row justify-center items-center gap-4">
                            <div className="flex flex-col justify-center items-center">
                                <h1 className="text-2xl sm:text-2xl font-bold mt-1">
                                    Contact Information
                                </h1>
                            </div>
                        </div>

                        <div className="my-5 mx-3">
                            <p className="text-sm gap-3 sm:text-base font-bold">
                                Permanent Address
                            </p>
                            <div className="border-2 border-dashed border-emerald-600 rounded-lg p-2 my-2">
                                <p>hiiiii</p>
                            </div>

                            <ProductSelectionForm branch={result?.data} />
                        </div>
                    </div>
                </div>
            </div>
        </AuthGuard>
    );
};

export default ContactInformationPage;
