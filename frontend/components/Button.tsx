
"use client";

interface ButtonProps {
    text: string;
}

export const Button = ({ text }: ButtonProps) => {
    return (
        <button className="mt-5 rounded-lg bg-green-700 px-4 py-3 font-medium text-white transition hover:bg-green-800 cursor-pointer">
            <span className="grid">
                {text}
            </span>
        </button>
    );
};
