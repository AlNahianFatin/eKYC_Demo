import { SpinnerEmpty } from "@/components/SpinnerEmpty";

const loading = () => {
  return (
    <div className="flex min-h-[calc(100vh-10rem)] w-full items-center justify-center">
      <SpinnerEmpty />
    </div>
  );
};

export default loading;
