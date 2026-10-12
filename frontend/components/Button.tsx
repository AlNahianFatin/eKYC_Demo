
"use client";

interface ButtonProps {
    text: string;
    disabled?: boolean;
    type?: "submit" | "reset" | "button" | undefined;
}

export const Button = ({ text, disabled = false, type = "submit" }: ButtonProps) => {
    return (
        <button
            type={type}
            disabled={disabled}
            className={`mt-3 rounded-lg px-2 py-1 text-center font-medium text-white transition ${
                disabled
                    ? "cursor-not-allowed bg-gray-400"
                    : "cursor-pointer bg-green-600 hover:bg-green-800"
            }`}
        >
            <span className="grid">{text}</span>
        </button>
    );
};
