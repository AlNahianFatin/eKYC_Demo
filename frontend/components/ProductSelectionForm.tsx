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
import { CustomButton } from "./CustomButton";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { useRouter } from "next/navigation";
import { submitProductSelectionAction } from "@/app/_actions/ProductSelectionAction";

interface Branch {
    id: string;
    name: string;
}

interface ProductOption {
    text: string;
    value: string;
}

type AccountType = "CURRENT" | "SAVINGS";

type TransactionPlan = "SIMPLIFIED" | "REGULAR";

interface ProductSelectionFormProps {
    branch: Branch[];
}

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

const ProductSelectionForm = ({
    branch,
}: ProductSelectionFormProps) => {
    const router = useRouter();

    const [loading, setLoading] = useState(false);

    const [accountType, setAccountType] = useState<AccountType | "">("");
    const [transactionPlan, setTransactionPlan] =
        useState<TransactionPlan | "">("");

    const [ownershipType, setOwnershipType] = useState("");
    const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
    const [selectedCurrency, setSelectedCurrency] = useState("");
    const [selectedProduct, setSelectedProduct] = useState("");

    const [accountTypeError, setAccountTypeError] = useState("");
    const [transactionPlanError, setTransactionPlanError] = useState("");
    const [ownershipTypeError, setOwnershipTypeError] = useState("");
    const [selectedBranchError, setSelectedBranchError] = useState("");
    const [selectedCurrencyError, setSelectedCurrencyError] = useState("");
    const [selectedProductError, setSelectedProductError] = useState("");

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
        setSelectedProduct("");
        setSelectedProductError("");
    }, []);

    useEffect(() => {
        if (!Array.isArray(branch) || branch.length === 0) {
            toast.error(
                "Could not get branch details. Please try again later."
            );
        }
    }, [branch]);

    const handleAccountTypeChange = (value: string) => {
        if (value !== "CURRENT" && value !== "SAVINGS") return;

        setAccountType(value);
        setAccountTypeError("");
    };

    const handleTransactionPlanChange = (value: string) => {
        if (value !== "SIMPLIFIED" && value !== "REGULAR") return;

        setTransactionPlan(value);
        setTransactionPlanError("");
    };

    const handleBranchChange = (branchId: string) => {
        const branchItem = branch.find(
            (item) => item.id === branchId
        );

        if (!branchItem) return;

        setSelectedBranch(branchItem);
        setSelectedBranchError("");
    };

    const handleSubmit = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        const errors = {
            accountType: accountType
                ? ""
                : "Please select an account type",

            transactionPlan: transactionPlan
                ? ""
                : "Please select a transaction plan",

            ownershipType: ownershipType
                ? ""
                : "Please select an ownership type",

            selectedBranch: selectedBranch
                ? ""
                : "Please select your preferred branch",

            selectedCurrency: selectedCurrency
                ? ""
                : "Please select the currency",

            selectedProduct: selectedProduct
                ? ""
                : "Please select a product based on account type",
        };

        setAccountTypeError(errors.accountType);
        setTransactionPlanError(errors.transactionPlan);
        setOwnershipTypeError(errors.ownershipType);
        setSelectedBranchError(errors.selectedBranch);
        setSelectedCurrencyError(errors.selectedCurrency);
        setSelectedProductError(errors.selectedProduct);

        if (Object.values(errors).some((error) => error !== "")) {
            return;
        }

        setLoading(true);

        try {
            const formData = new FormData();

            formData.append("accountType", accountType);
            formData.append("transactionPlan", transactionPlan);
            formData.append("ownershipType", ownershipType);
            formData.append("branchId", selectedBranch?.id as string);
            formData.append("currency", selectedCurrency);
            formData.append("product", selectedProduct);

            const result = await submitProductSelectionAction(formData);

            if (!result.success) {
                toast.error(result.message);
                return;
            }

            toast.success(result.message || "Product selection completed");

            router.push("/contact-information");
        } catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Something went wrong. Please try again later";

            toast.error(message);
        }
    };

    const dropdownButtonClass = (
        isSelected: boolean,
        isError: boolean
    ) =>
        `min-w-full cursor-pointer justify-between border ${isSelected
            ? "border-emerald-700"
            : isError
                ? "border-red-700"
                : "border-input"
        } focus:border-gray-500
        focus:ring-2 focus:ring-gray-500/20
        data-[state=open]:border-gray-500`;

    const selectedProductLabel = products.find(
        (item) => item.value === selectedProduct
    )?.text;

    return (
        <form
            className="m-3 rounded-2xl border-2 border-dashed border-emerald-600 p-5"
            onSubmit={handleSubmit}
        >
            {/* Account Type */}
            <div
                className={`mb-2 py-2 ${accountTypeError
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

                {accountTypeError && (
                    <p className="pt-2 text-red-500">
                        {accountTypeError}
                    </p>
                )}
            </div>

            {/* Transaction Plan */}
            <div
                className={`mb-2 py-2 ${transactionPlanError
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

                {transactionPlanError && (
                    <p className="pt-2 text-red-500">
                        {transactionPlanError}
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
                                !!ownershipTypeError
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
                                setOwnershipTypeError("");
                            }}
                        >
                            INDIVIDUAL
                        </DropdownMenuItem>

                        <DropdownMenuItem
                            onClick={() => {
                                setOwnershipType("SHARED");
                                setOwnershipTypeError("");
                            }}
                        >
                            SHARED
                        </DropdownMenuItem>

                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>

            {ownershipTypeError && (
                <p className="pt-2 text-red-500">
                    {ownershipTypeError}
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
                                !!selectedBranchError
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

            {selectedBranchError && (
                <p className="pt-2 text-red-500">
                    {selectedBranchError}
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
                                !!selectedCurrencyError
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
                                setSelectedCurrencyError("");
                            }}
                        >
                            BDT
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>

            {selectedCurrencyError && (
                <p className="pt-2 text-red-500">
                    {selectedCurrencyError}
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
                                !!selectedProductError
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
                                    setSelectedProductError("");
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

            {selectedProductError && (
                <p className="pt-2 text-red-500">
                    {selectedProductError}
                </p>
            )}

            {/* Submit */}
            <div className="mt-5 flex justify-center">
                <CustomButton
                    disabled={loading}
                    className="px-8 py-4 text-lg"
                    preChildren={
                        loading && (
                            <AiOutlineLoading3Quarters className="mr-3 size-6 animate-spin" />
                        )
                    }
                    text={loading ? "Proceeding..." : "Proceed"}
                />
            </div>
        </form>
    );
};

export default ProductSelectionForm;
