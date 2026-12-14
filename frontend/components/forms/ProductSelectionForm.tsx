"use client";

import { useEffect, useMemo, useState } from "react";
import {
    Field,
    FieldContent,
    FieldDescription,
    FieldLabel,
    FieldLegend,
    FieldTitle,
} from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { FaChevronDown } from "react-icons/fa";
import { toast } from "sonner";
import { CustomButton } from "../CustomButton";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { useRouter } from "next/navigation";
import { submitProductSelectionAction } from "@/app/_actions/ProductSelectionAction";
import { getMyDataAction } from "@/app/_actions/MyData";
import type { Branch } from "@/types/Branch.type";
import type { Application } from "@/types/Application.type";
import { type ProductSelectionFieldErrors, ProductSelectionValidationSchema } from "@/validations/productSelectionValidation";

interface ProductOption {
    text: string;
    value: string;
}

type AccountType = "CURRENT" | "SAVINGS";
type TransactionPlan = "SIMPLIFIED" | "REGULAR";

const CURRENT_PRODUCTS: ProductOption[] = [
    {
        text: "PERSONAL RETAIL ACCOUNT - PRA eKYC",
        value: "PERSONAL_RETAIL",
    },
];

const SAVINGS_PRODUCTS: ProductOption[] = [
    {
        text: "INTEREST FREE SPECIAL E-SAVINGS DEPOSIT",
        value: "INTEREST_FREE",
    },
    {
        text: "REGULAR SAVINGS DEPOSIT (E-CONVENTIONAL)",
        value: "REGULAR",
    },
];

interface ProductSelectionFormProps {
    branch: Branch[] | null;
}

const ProductSelectionForm = ({
    branch,
}: ProductSelectionFormProps) => {
    const router = useRouter();

    const [prevData, setPrevData] =
        useState<Partial<Application> | null>(null);

    const [accountType, setAccountType] = useState<AccountType | "">("");
    const [transactionPlan, setTransactionPlan] =
        useState<TransactionPlan | "">("");

    const [ownershipType, setOwnershipType] = useState("");
    const [selectedBranch, setSelectedBranch] =
        useState<Branch | null>(null);
    const [selectedCurrency, setSelectedCurrency] = useState("");
    const [selectedProduct, setSelectedProduct] = useState("");

    const [errors, setErrors] =
        useState<ProductSelectionFieldErrors>({});

    const [isInitializing, setIsInitializing] = useState(true);
    const [loading, setLoading] = useState(false);

    const products = useMemo<ProductOption[]>(() => {
        switch (accountType) {
            case "CURRENT":
                return CURRENT_PRODUCTS;

            case "SAVINGS":
                return SAVINGS_PRODUCTS;

            default:
                return [];
        }
    }, [accountType]);

    useEffect(() => {
        let isMounted = true;

        const fetchData = async () => {
            try {
                const result = await getMyDataAction();

                if (!isMounted) return;

                if (!result.success || !result.data) {
                    setPrevData(null);
                    return;
                }

                const data = result.data;

                setPrevData(data);

                setAccountType(
                    (data.accountType as AccountType) || "",
                );

                setTransactionPlan(
                    (data.transactionPlan as TransactionPlan) || "",
                );

                setOwnershipType(data.ownershipType || "");

                setSelectedBranch(
                    (data.branch as Branch | null) ?? null,
                );

                setSelectedCurrency(data.currency || "");
                setSelectedProduct(data.product || "");
            } catch (error) {
                console.error(
                    "Failed to retrieve existing product selection information:",
                    error,
                );

                toast.error(
                    "Could not retrieve your previous product selection.",
                );
            } finally {
                if (isMounted) {
                    setIsInitializing(false);
                }
            }
        };

        void fetchData();

        return () => {
            isMounted = false;
        };
    }, []);

    useEffect(() => {
        if (!Array.isArray(branch) || branch.length === 0) {
            toast.error(
                "Could not get branch details. Please try again later.",
            );
        }
    }, [branch]);

    const clearFieldError = (
        field: keyof ProductSelectionFieldErrors,
    ) => {
        setErrors((previous) => ({
            ...previous,
            [field]: undefined,
        }));
    };

    const handleAccountTypeChange = (value: string) => {
        if (value !== "CURRENT" && value !== "SAVINGS") return;

        setAccountType(value);
        setSelectedProduct("");

        clearFieldError("accountType");
        clearFieldError("product");
    };

    const handleTransactionPlanChange = (value: string) => {
        if (value !== "SIMPLIFIED" && value !== "REGULAR") return;

        setTransactionPlan(value);
        clearFieldError("transactionPlan");
    };

    const handleBranchChange = (branchId: number) => {
        const branchItem = branch?.find(
            (item) => item.id === branchId,
        );

        if (!branchItem) return;

        setSelectedBranch(branchItem);
        clearFieldError("branchId");
    };

    const handleSubmit = async (
        e: React.FormEvent<HTMLFormElement>,
    ) => {
        e.preventDefault();

        const validationResult = ProductSelectionValidationSchema.safeParse({
            accountType,
            transactionPlan,
            ownershipType,
            branchId: selectedBranch?.id,
            currency: selectedCurrency,
            product: selectedProduct,
        });

        if (!validationResult.success) {
            const fieldErrors: ProductSelectionFieldErrors = {};

            for (const issue of validationResult.error.issues) {
                const field = issue.path[0] as
                    | keyof ProductSelectionFieldErrors
                    | undefined;

                if (field && !fieldErrors[field]) {
                    fieldErrors[field] = issue.message;
                }
            }

            setErrors(fieldErrors);
            toast.error("Please fill the marked fields first!");
            return;
        }

        setErrors({});

        const payload = validationResult.data;

        if (
            prevData?.parentAccount &&
            prevData.parentAccount.product === payload.product
        ) {
            toast.error(
                "You already have an account with us! Your second account must be of another product than the previous one.",
            );

            setErrors({
                product:
                    "Please choose another product than the selected one",
            });

            return;
        }

        setLoading(true);

        try {
            const result =
                await submitProductSelectionAction(payload);

            if (!result.success) {
                toast.error(result.message);
                return;
            }

            toast.success(
                result.message || "Product selection completed",
            );

            router.push("/contact-information");
        } catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Something went wrong. Please try again later";

            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    const dropdownButtonClass = (
        isSelected: boolean,
        isError: boolean,
    ) =>
        `min-w-full cursor-pointer justify-between border ${isSelected
            ? "border-emerald-700"
            : isError
                ? "border-red-700"
                : "border-input"
        } focus:border-gray-500 focus:ring-2 focus:ring-gray-500/20 data-[state=open]:border-gray-500`;

    const selectedProductLabel = products.find(
        (item) => item.value === selectedProduct,
    )?.text;

    return (
        <form
            className="m-3 rounded-2xl border-2 border-dashed border-emerald-600 p-5"
            onSubmit={handleSubmit}
        >
            {/* Account Type */}
            <div
                className={`mb-2 py-2 ${errors.accountType
                    ? "mb-5 rounded-lg p-2 outline-2 outline-dashed outline-red-500"
                    : ""
                    }`}
            >
                <FieldLegend variant="legend">
                    Select account type
                </FieldLegend>

                <RadioGroup
                    value={accountType}
                    onValueChange={handleAccountTypeChange}
                    className="flex w-full justify-around"
                >
                    <div className="flex items-center gap-3">
                        <RadioGroupItem
                            value="CURRENT"
                            id="CURRENT"
                        />

                        <Label
                            htmlFor="CURRENT"
                            className="cursor-pointer text-gray-500 hover:text-black"
                        >
                            Current Account (CD)
                        </Label>
                    </div>

                    <div className="flex items-center gap-3">
                        <RadioGroupItem
                            value="SAVINGS"
                            id="SAVINGS"
                        />

                        <Label
                            htmlFor="SAVINGS"
                            className="cursor-pointer text-gray-500 hover:text-black"
                        >
                            Savings Account (SB)
                        </Label>
                    </div>
                </RadioGroup>

                {errors.accountType && (
                    <p className="pt-2 text-red-500">
                        {errors.accountType}
                    </p>
                )}
            </div>

            {/* Transaction Plan */}
            <div
                className={`mb-2 py-2 ${errors.transactionPlan
                    ? "mb-5 rounded-lg p-2 outline-2 outline-dashed outline-red-500"
                    : ""
                    }`}
            >
                <FieldLegend variant="legend">
                    Select monthly expected transaction amount
                </FieldLegend>

                <RadioGroup
                    value={transactionPlan}
                    onValueChange={handleTransactionPlanChange}
                    className="w-full"
                >
                    <FieldLabel
                        htmlFor="SIMPLIFIED"
                        className="cursor-pointer"
                    >
                        <Field orientation="horizontal">
                            <FieldContent>
                                <FieldTitle>
                                    Simplified Plan
                                </FieldTitle>

                                <FieldDescription>
                                    Deposit/Withdrawal not exceeding BDT
                                    <span className="font-bold text-green-600">
                                        {" "}1,00,000/-
                                    </span>
                                    {" "}per month (One Lakh)
                                </FieldDescription>
                            </FieldContent>

                            <RadioGroupItem
                                value="SIMPLIFIED"
                                id="SIMPLIFIED"
                            />
                        </Field>
                    </FieldLabel>

                    <FieldLabel
                        htmlFor="REGULAR"
                        className="cursor-pointer"
                    >
                        <Field orientation="horizontal">
                            <FieldContent>
                                <FieldTitle>
                                    Regular Plan
                                </FieldTitle>

                                <FieldDescription>
                                    Deposit/Withdrawal not exceeding BDT
                                    <span className="font-bold text-red-600/90">
                                        {" "}10,00,000/-
                                    </span>
                                    {" "}per month (Ten Lakh)
                                </FieldDescription>
                            </FieldContent>

                            <RadioGroupItem
                                value="REGULAR"
                                id="REGULAR"
                            />
                        </Field>
                    </FieldLabel>
                </RadioGroup>

                {errors.transactionPlan && (
                    <p className="pt-2 text-red-500">
                        {errors.transactionPlan}
                    </p>
                )}
            </div>

            {/* Ownership Type */}
            <FieldLegend variant="legend" className="mt-5">
                Select ownership type
            </FieldLegend>

            <DropdownMenu>
                <DropdownMenuTrigger
                    render={
                        <Button
                            type="button"
                            variant="outline"
                            className={dropdownButtonClass(
                                !!ownershipType,
                                !!errors.ownershipType,
                            )}
                        >
                            {ownershipType || "Choose ownership type"}
                            <FaChevronDown />
                        </Button>
                    }
                />

                <DropdownMenuContent className="w-64">
                    <DropdownMenuGroup>
                        <DropdownMenuLabel>
                            Ownership Type
                        </DropdownMenuLabel>

                        <DropdownMenuItem
                            onClick={() => {
                                setOwnershipType("INDIVIDUAL");
                                clearFieldError("ownershipType");
                            }}
                        >
                            INDIVIDUAL
                        </DropdownMenuItem>

                        <DropdownMenuItem
                            onClick={() => {
                                setOwnershipType("SHARED");
                                clearFieldError("ownershipType");
                            }}
                        >
                            SHARED
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>

            {errors.ownershipType && (
                <p className="pt-2 text-red-500">
                    {errors.ownershipType}
                </p>
            )}

            {/* Preferred Branch */}
            <FieldLegend variant="legend" className="mt-5">
                Select preferred branch
            </FieldLegend>

            <DropdownMenu>
                <DropdownMenuTrigger
                    render={
                        <Button
                            type="button"
                            variant="outline"
                            disabled={!branch || branch.length === 0}
                            className={dropdownButtonClass(
                                !!selectedBranch,
                                !!errors.branchId,
                            )}
                        >
                            {selectedBranch?.name || "Choose branch"}
                            <FaChevronDown />
                        </Button>
                    }
                />

                <DropdownMenuContent className="max-h-60 w-64 overflow-y-auto">
                    <DropdownMenuGroup>
                        <DropdownMenuLabel>
                            Available Branches
                        </DropdownMenuLabel>

                        {branch?.map((item) => (
                            <DropdownMenuItem
                                key={item.id}
                                onClick={() => handleBranchChange(item.id)}
                            >
                                {item.name}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>

            {errors.branchId && (
                <p className="pt-2 text-red-500">
                    {errors.branchId}
                </p>
            )}

            {/* Currency */}
            <FieldLegend variant="legend" className="mt-5">
                Currency
            </FieldLegend>

            <DropdownMenu>
                <DropdownMenuTrigger
                    render={
                        <Button
                            type="button"
                            variant="outline"
                            className={dropdownButtonClass(
                                !!selectedCurrency,
                                !!errors.currency,
                            )}
                        >
                            {selectedCurrency || "Choose currency"}
                            <FaChevronDown />
                        </Button>
                    }
                />

                <DropdownMenuContent className="max-h-60 w-64 overflow-y-auto">
                    <DropdownMenuGroup>
                        <DropdownMenuLabel>
                            Available Currencies
                        </DropdownMenuLabel>

                        <DropdownMenuItem
                            onClick={() => {
                                setSelectedCurrency("BDT");
                                clearFieldError("currency");
                            }}
                        >
                            BDT
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>

            {errors.currency && (
                <p className="pt-2 text-red-500">
                    {errors.currency}
                </p>
            )}

            {/* Product */}
            <FieldLegend variant="legend" className="mt-5">
                Product
            </FieldLegend>

            <DropdownMenu>
                <DropdownMenuTrigger
                    render={
                        <Button
                            type="button"
                            variant="outline"
                            disabled={!accountType}
                            className={dropdownButtonClass(
                                !!selectedProduct,
                                !!errors.product,
                            )}
                        >
                            {selectedProductLabel || "Choose product"}
                            <FaChevronDown />
                        </Button>
                    }
                />

                <DropdownMenuContent className="max-h-60 w-64 overflow-y-auto">
                    <DropdownMenuGroup>
                        <DropdownMenuLabel>
                            Available Products
                        </DropdownMenuLabel>

                        {products.map((item) => (
                            <DropdownMenuItem
                                key={item.value}
                                onClick={() => {
                                    setSelectedProduct(item.value);
                                    clearFieldError("product");
                                }}
                            >
                                {item.text}
                            </DropdownMenuItem>
                        ))}

                        {products.length === 0 && (
                            <DropdownMenuItem disabled>
                                Select an account type first
                            </DropdownMenuItem>
                        )}
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>

            {errors.product && (
                <p className="pt-2 text-red-500">
                    {errors.product}
                </p>
            )}

            {/* Submit */}
            <div className="mt-5 flex justify-center">
                <CustomButton
                    disabled={isInitializing || loading}
                    className="px-8 py-4 text-lg"
                    preChildren={
                        (isInitializing || loading) && (
                            <AiOutlineLoading3Quarters className="mr-3 size-5 animate-spin" />
                        )
                    }
                    text={
                        isInitializing
                            ? "Loading..."
                            : loading
                                ? "Proceeding..."
                                : "Proceed"
                    }
                />
            </div>
        </form>
    );
};

export default ProductSelectionForm;
