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

interface Branch {
    id: string;
    name: string;
}

interface ProductOption {
    text: string;
    value: string;
}

type AccountType = "current" | "savings";
type TransactionPlan = "simplified" | "regular";

interface ProductSelectionFormProps {
    branch: Branch[];
}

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

const CURRENT_PRODUCTS: ProductOption[] = [
    {
        text: "PERSONAL RETAIL ACCOUNT - PRA eKYC",
        value: "PERSONAL_RETAIL",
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
    const [transactionPlanError, setTransactionPlanError] =
        useState("");

    const [ownershipTypeError, setOwnershipTypeError] = useState("");
    const [selectedBranchError, setSelectedBranchError] = useState("");
    const [selectedCurrencyError, setSelectedCurrencyError] = useState("");
    const [selectedProductError, setSelectedProductError] = useState("");

    const products = useMemo<ProductOption[]>(() => {
        if (accountType === "savings") {
            return SAVINGS_PRODUCTS;
        }

        if (accountType === "current") {
            return CURRENT_PRODUCTS;
        }

        return [];
    }, [accountType]);

    // biome-ignore lint/correctness/useExhaustiveDependencies: <ignore incorrect useEffect dependency error>
    useEffect(() => {
        setSelectedProduct("");
    }, [accountType]);

    useEffect(() => {
        if (!Array.isArray(branch) || branch.length === 0) {
            toast.error(
                "Could not get branch details. Please try again later."
            );
        }
    }, [branch]);

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!accountType)
            setAccountTypeError("Please select an account type");

        if (!transactionPlan)
            setTransactionPlanError("Please select a transaction plan");

        if (!ownershipType)
            setOwnershipTypeError("Please select an ownership type");

        if (!selectedBranch)
            setSelectedBranchError("Please select your preferred branch");

        if (!selectedCurrency)
            setSelectedCurrencyError("Please select the currency");

        if (!selectedProduct)
            setSelectedProductError("Please select a product based on account type");

        if (!accountType || !transactionPlan || !ownershipType || !selectedBranch || !selectedCurrency || !selectedProduct)
            return;

        setLoading(true);

        router.push("/personal-information");
    }

    const dropdownButtonClass = (isSelected: boolean, isError: boolean) =>
        `min-w-full cursor-pointer justify-between border ${isSelected ? "border-emerald-700" : isError ? "border-red-700" : "border-input"
        } focus:border-gray-500
          focus:ring-2 focus:ring-gray-500/20
          data-[state=open]:border-gray-500`;

    const selectedProductLabel =
        products.find((item) => item.value === selectedProduct)?.text;

    return (
        <form className="m-3 rounded-2xl border-2 border-dashed border-emerald-600 p-5" onSubmit={handleSubmit}>

            <div className={`py-2 mb-2 ${accountTypeError ? "outline-2 outline-dashed rounded-lg outline-red-500 p-2 mb-5" : ""}`}>
                <FieldLegend variant="legend">
                    Select account type
                </FieldLegend>
                <RadioGroup value={accountType} onValueChange={(value) => {
                    setAccountType(value as AccountType);
                    setAccountTypeError("");
                }}
                    className="flex w-full justify-around">
                    <div className="flex items-center gap-3">
                        <RadioGroupItem value="current" id="current" />
                        <Label htmlFor="current" className="cursor-pointer text-gray-500 hover:text-black">
                            Current Account (CD)
                        </Label>
                    </div>

                    <div className="flex items-center gap-3">
                        <RadioGroupItem value="savings" id="savings" />

                        <Label htmlFor="savings" className="cursor-pointer text-gray-500 hover:text-black">
                            Savings Account (SB)
                        </Label>
                    </div>
                </RadioGroup>
                {accountTypeError ? (
                    <p className="pt-2 text-red-500">{accountTypeError}</p>
                ) : ""}
            </div>

            <div className={`py-2 mb-2 ${transactionPlanError ? "outline-2 outline-dashed rounded-lg outline-red-500 p-2 mb-5" : ""}`}>
                <FieldLegend variant="legend">
                    Select monthly expected transaction amount
                </FieldLegend>
                <RadioGroup value={transactionPlan} onValueChange={(value) => {
                    setTransactionPlan(value as TransactionPlan);
                    setTransactionPlanError("");
                }} className="w-full">
                    <FieldLabel htmlFor="simplified" className="cursor-pointer">
                        <Field orientation="horizontal">
                            <FieldContent>
                                <FieldTitle>Simplified Plan</FieldTitle>

                                <FieldDescription>
                                    Deposit/Withdrawal not exceeding BDT
                                    <span className="font-bold text-green-600">
                                        {" "}1,00,000/-
                                    </span>
                                    {" "}per month (One Lakh)
                                </FieldDescription>
                            </FieldContent>

                            <RadioGroupItem
                                value="simplified"
                                id="simplified"
                            />
                        </Field>
                    </FieldLabel>

                    <FieldLabel htmlFor="regular" className="cursor-pointer">
                        <Field orientation="horizontal">
                            <FieldContent>
                                <FieldTitle>Regular Plan</FieldTitle>

                                <FieldDescription>
                                    Deposit/Withdrawal not exceeding BDT
                                    <span className="font-bold text-red-600/90">
                                        {" "}10,00,000/-
                                    </span>
                                    {" "}per month (Ten Lakh)
                                </FieldDescription>
                            </FieldContent>

                            <RadioGroupItem
                                value="regular"
                                id="regular"
                            />
                        </Field>
                    </FieldLabel>
                </RadioGroup>
                {transactionPlanError ? (
                    <p className="pt-2 text-red-500">{transactionPlanError}</p>
                ) : ""}
            </div>

            <FieldLegend variant="legend" className="mt-5">
                Select ownership type
            </FieldLegend>
            <DropdownMenu>
                <DropdownMenuTrigger
                    render={
                        <Button
                            type="button"
                            variant="outline"
                            className={dropdownButtonClass(!!ownershipType, !!ownershipTypeError)}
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
                                setOwnershipType("Individual");
                                setOwnershipTypeError("");
                            }}
                        >
                            Individual
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>
            {ownershipTypeError ? (
                <p className="pt-2 text-red-500">{ownershipTypeError}</p>
            ) : ""}

            <FieldLegend variant="legend" className="mt-5">
                Select preferred branch
            </FieldLegend>
            <DropdownMenu>
                <DropdownMenuTrigger
                    render={
                        <Button
                            type="button"
                            variant="outline"
                            className={dropdownButtonClass(!!selectedBranch, !!selectedBranchError)}
                            disabled={!branch || branch.length === 0}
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
                                onClick={() => {
                                    setSelectedBranch(item);
                                    setSelectedBranchError("");
                                }}
                            >
                                {item.name}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>
            {selectedBranchError ? (
                <p className="pt-2 text-red-500">{selectedBranchError}</p>
            ) : ""}

            <FieldLegend variant="legend" className="mt-5">
                Currency
            </FieldLegend>

            <DropdownMenu>
                <DropdownMenuTrigger
                    render={
                        <Button
                            type="button"
                            variant="outline"
                            className={dropdownButtonClass(!!selectedCurrency, !!selectedCurrencyError)}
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
            {selectedCurrencyError ? (
                <p className="pt-2 text-red-500">{selectedCurrencyError}</p>
            ) : ""}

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
                            className={dropdownButtonClass(!!selectedProduct, !!selectedProductError)}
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

                        {
                            products.length === 0 && (
                                <DropdownMenuItem disabled className="hover:cursor-not-allowed">
                                    Select an account type first
                                </DropdownMenuItem>
                            )
                        }
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>
            {
                selectedProductError ? (
                    <p className="pt-2 text-red-500">{selectedProductError}</p>
                ) : ""
            }

            <div className="mt-5 flex justify-center">
                <CustomButton disabled={loading}
                    className='text-lg px-8 py-4'
                    preChildren=
                    {
                        loading && (<AiOutlineLoading3Quarters className="size-6 animate-spin mr-3" />)
                    }
                    text={loading ? "Proceeding..." : "Proceed"}>
                </CustomButton>
            </div>

        </form>
    );
};

export default ProductSelectionForm;
