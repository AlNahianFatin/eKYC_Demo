"use client";

interface ButtonProps {
    text: string;
    disabled?: boolean;
    type?: "submit" | "reset" | "button" | undefined;
    children?: React.ReactNode;

}

export const Button = ({ text, disabled = false, type = "submit", children }: ButtonProps) => {
    return (
        <button
            type={type}
            disabled={disabled}
            className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-3 py-3 rounded-xl text-white font-semibold text-sm shadow-lg shadow-emerald-600/20 transition-all hover:scale-[1.02] active:scale-[0.98] ${disabled
                ? "cursor-not-allowed bg-gray-400 shadow-gray-400/20"
                : "cursor-pointer bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20"
                }`}
        >
            <span className="grid">{text}</span>
            {children}
        </button>
    );
};
