import AuthGuard from "@/components/auth/auth-guard";

export default async function AccountCompletePage() {
  return (
    <AuthGuard>
      <div className="my-4 bg-white px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto flex flex-row items-center justify-center">
          <div className="w-full rounded-3xl shadow-xl border border-gray-100 transition-all duration-300 hover:shadow-2xl flex flex-col justify-center items-center p-10 sm:mt-25 md:mt-20">
            <div className="outline-2 outline-dashed outline-emerald-600 rounded-3xl flex flex-col items-center my-10 p-10">
              <p className="text-xl mb-5">
                Thanks for banking with&nbsp;
                <span className="text-emerald-600">BASIC Bank PLC</span>
              </p>
              <p className="text-muted-foreground">
                Your application has been submitted and awaiting approval.
              </p>
              <p className="text-muted-foreground">
                {" "}
                This may take several minutes or days.
              </p>
              <p className="text-muted-foreground">
                Please have patience till then and stay with us.
              </p>
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
