"use client";

import { Fragment } from "react";
import { HiDotsHorizontal } from "react-icons/hi";
import { toast } from "sonner";
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

export interface Step {
    number: number;
    title: string;
    href: string;
}

export const steps: Step[] = [
    { number: 1, title: "Account Creation", href: "/create-account" },
    { number: 2, title: "Verify Account", href: "/verify-account" },
    { number: 3, title: "Upload NID", href: "/upload-nid" },
    { number: 4, title: "Check Liveliness", href: "/liveliness" },
    { number: 5, title: "Product Selection", href: "/product-selection" },
    { number: 6, title: "Contact Information", href: "/contact-information" },
    { number: 7, title: "Personal Information", href: "/personal-information" },
    { number: 8, title: "Account Information", href: "/account-information" },
    { number: 9, title: "Nominee Information", href: "/nominee-information" },
    { number: 10, title: "Applicant's Signature", href: "/upload-signature" },
    { number: 11, title: "Account Preview", href: "/preview" },
    // { number: 12, title: "Confirmation", href: "/complete" },
];

const Steps = ({ stepNumber }: { stepNumber: number }) => {
    const visibleSteps = steps.filter(
        (step) =>
            step.number === 1 ||
            step.number === steps.length ||
            Math.abs(step.number - stepNumber) <= 2
    );

    const handleBlockedNavigation = (step: Step) => {
        if (step.number > stepNumber) {
            toast.error("Please complete previous steps first!");
        }
    };

    return (
        <Breadcrumb className="my-4">
            <BreadcrumbList className="flex flex-wrap items-center gap-1.5">
                {visibleSteps.map((step, index) => {
                    const previousStep = visibleSteps[index - 1];

                    const showEllipsis =
                        previousStep !== undefined &&
                        step.number - previousStep.number > 1;

                    const isActive = step.number === stepNumber;
                    const isCompleted = step.number < stepNumber;
                    const isFuture = step.number > stepNumber;

                    return (
                        <Fragment key={step.number}>
                            {showEllipsis && (
                                <>
                                    <BreadcrumbSeparator />
                                    <BreadcrumbItem>
                                        {/** biome-ignore lint/a11y/useAriaPropsSupportedByRole: <ignore aria-label unsupported error> */}
                                        <span
                                            aria-label="Skipped steps"
                                            title="Additional steps"
                                            className="flex items-center text-gray-500"
                                        >
                                            <HiDotsHorizontal
                                                size={20}
                                                className="ml-3"
                                            />
                                        </span>
                                    </BreadcrumbItem>
                                </>
                            )}

                            {index > 0 && !showEllipsis && (
                                <BreadcrumbSeparator />
                            )}

                            <BreadcrumbItem>
                                {isActive ? (
                                    <BreadcrumbPage
                                        aria-current="step"
                                        className="flex items-center rounded-full bg-gray-200 px-3 py-1 font-medium text-emerald-700"
                                    >
                                        <span>{step.title}</span>
                                    </BreadcrumbPage>
                                ) : isFuture ? (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleBlockedNavigation(step)
                                        }
                                        className="flex items-center gap-2 rounded-full bg-white px-3 py-1 text-black transition-colors hover:bg-emerald-700 hover:text-white hover:cursor-pointer"
                                    >
                                        <span className="hidden sm:inline">
                                            {step.title}
                                        </span>
                                    </button>
                                ) : (
                                    <BreadcrumbLink href={step.href}
                                        className={`flex items-center gap-2 rounded-full px-3 py-1 transition-colors ${isCompleted
                                            ? "bg-white text-emerald-700 hover:bg-emerald-700 hover:text-white"
                                            : "bg-white text-black hover:bg-emerald-700 hover:text-white"
                                            }`}>
                                        <span className="hidden sm:inline">
                                            {step.title}
                                        </span>
                                    </BreadcrumbLink>
                                )}
                            </BreadcrumbItem>
                        </Fragment>
                    );
                })}
            </BreadcrumbList>
        </Breadcrumb>
    );
};

export default Steps;