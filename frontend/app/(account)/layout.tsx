import StepGuard from "@/components/auth/step-guard";
import "../globals.css";

export default function AccountLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <StepGuard>
            {children}
        </StepGuard>
    );
}
