import Loading from "@/app/loading";
import { getMyDataAction } from "@/app/_actions/MyData";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { Suspense, type ReactNode } from "react";
import config, { NodeEnvTypes } from "@/config";

interface StepGuardProps {
  children: ReactNode;
}

const STEP_ROUTES: Record<string, number> = {
  "/create-account": 1,
  "/verify-account": 2,
  "/upload-nid": 3,
  "/liveness": 4,
  "/product-selection": 5,
  "/contact-information": 6,
  "/personal-information": 7,
  "/account-information": 8,
  "/nominee-information": 9,
  "/upload-signature": 10,
  "/preview": 11,
};

const STEP_PATHS: Record<number, string> = Object.fromEntries(
  Object.entries(STEP_ROUTES).map(([path, step]) => [step, path]),
);

function getStepPath(step: number): string {
  return STEP_PATHS[step + 1] ?? "/create-account";
}

function redirectToStep(step: number, message: string): never {
  redirect(
    `${getStepPath(step)}?notice=${encodeURIComponent(message)}`,
  );
}

async function StepGuardContent({ children }: StepGuardProps) {
  const requestHeaders = await headers();

  const pathname = requestHeaders
    .get("x-pathname")
    ?.replace(/\/+$/, "") || "/";

  const requestedStep = STEP_ROUTES[pathname];

  if (!requestedStep || requestedStep === 1) {
    return <>{children}</>;
  }

  const result = await getMyDataAction(); 

  if (config.next_public_node_env === NodeEnvTypes.DEVELOPMENT) {
    console.log("[StepGuard]", {
      pathname,
      requestedStep,
      success: result.success,
      statusCode: result.statusCode,
      message: result.message,
      stepsCompleted: result.data?.stepsCompleted,
    });
  }

  // No valid session/application.
  if (result.statusCode === 401) {
    redirectToStep(0, result.message);
  }

  const completedStep = Number(result.data?.stepsCompleted) || 0;

  // Backend validation failure, e.g. HTTP 409.
  if (!result.success) {
    if (Number.isFinite(completedStep) && completedStep >= 0) {
      redirectToStep(
        Math.max(0, Math.min(completedStep, 11)),
        result.message,
      );
    }

    // No progress information was returned by the backend.
    // Do not pretend that step 1 is necessarily the last completed step.
    if (config.next_public_node_env === NodeEnvTypes.DEVELOPMENT) {
      console.error(
        "[StepGuard] Backend did not return stepsCompleted:",
        result,
      );
    }

    redirectToStep(
      Math.max(0, requestedStep - 1),
      result.message,
    );
  }

  if (!Number.isFinite(completedStep)) {
    redirectToStep(
      0,
      "Unable to determine your application progress.",
    );
  }

  const nextAllowedStep = completedStep + 1;

  if (requestedStep > nextAllowedStep) {
    redirectToStep(
      Math.max(0, Math.min(completedStep, 11)),
      "Please complete the previous steps first!",
    );
  }

  return <>{children}</>;
}

export default function StepGuard({ children }: StepGuardProps) {
  return (
    <Suspense fallback={<Loading />}>
      <StepGuardContent>{children}</StepGuardContent>
    </Suspense>
  );
}
