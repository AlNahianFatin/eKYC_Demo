
"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

export default function AuthRedirectToast() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    useEffect(() => {
        const notice = searchParams.get("notice");

        if (!notice) return;

        toast.error(notice);

        // Remove the notice parameter so it doesn't show again
        // when the user refreshes the page.
        const params = new URLSearchParams(searchParams.toString());
        params.delete("notice");

        const query = params.toString();

        router.replace(query ? `${pathname}?${query}` : pathname, {
            scroll: false,
        });
    }, [pathname, router, searchParams]);

    return null;
}
