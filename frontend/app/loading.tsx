import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";

const loading = () => {
  return (
    <div className="flex min-h-[calc(100vh-10rem)] w-full items-center justify-center">
      <Empty className="w-full">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Spinner color="green" />
          </EmptyMedia>
          <EmptyTitle color="green">Processing your request</EmptyTitle>
          <EmptyDescription className="text-gray-400">
            Please wait while we process your request. Do not refresh the page.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          {/* <Button variant="outline" size="sm">
          Cancel
        </Button> */}
        </EmptyContent>
      </Empty>
    </div>
  );
};

export default loading;
