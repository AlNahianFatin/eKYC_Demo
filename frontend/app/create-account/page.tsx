import MobileNumberForm from "@/components/MobileNumberForm";

const createAccountPage = () => {
  return (
    <div className="my-12 bg-linear-to-b from-gray-50 to-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto flex flex-col items-center">

        <div className="w-full bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-2xl">
          <div className="bg-linear-to-r from-emerald-300 to-teal-900 px-6 py-4 sm:px-10 text-white text-center sm:text-left flex flex-col sm:flex-row justify-center items-center gap-4">
            <div className="flex flex-col justify-center items-center">
              <h1 className="text-2xl sm:text-2xl font-bold mt-1">Account Opening Application</h1>
            </div>
          </div>
          <MobileNumberForm />
        </div>
      </div>
    </div>
  );
};

export default createAccountPage;
