'use client'

import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

interface GlobalErrorProps {
    globalError: Error & { digest?: string }
    reset: () => void
}

export default function GlobalError({ globalError, reset }: GlobalErrorProps) {
    const router = useRouter()
    useEffect(() => {
        console.error('Global error:', globalError)
    }, [globalError])

    return (
        <html>
            <body className="flex flex-col justify-center items-center min-h-screen min-w-screen">
                <div className=" max-w-7xl min-w-5 max-h-7xl min-h-56 rounded-2xl text-center sm:px-8 sm:py-4">
                    <div className="text-center">
                        <h2 className='text-3xl font-semibold font-sans-serif'>Application Error</h2>
                        <p className='mt-3 text-muted-foreground text-md'>The application encountered a critical error.</p>
                        <Button onClick={() => router.refresh()}
                            className="mt-3 rounded-lg px-2 py-1 text-center font-medium text-white transition cursor-pointer bg-green-600 hover:bg-green-800">Try again</Button>
                    </div>
                </div>
            </body>
        </html>
    )
}