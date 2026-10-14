'use client' // Error components must be Client Components

import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'

interface ErrorProps {
    error: Error & { digest?: string }
    reset: () => void
}

export default function Error({ error, reset }: ErrorProps) {
    const router = useRouter();

    useEffect(() => {
        console.error('Route error:', error)
    }, [error])

    return (
        <div className='flex flex-col items-center justify-center min-h-100 gap-4'>
            <h2 className='text-xl font-semibold'>Something went wrong</h2>
            <p className='text-muted-foreground text-sm'>
                {error.digest ? `Error ID: ${error.digest}` : 'An unexpected error occurred'}
            </p>
            <p className='text-muted-foreground text-sm max-w-2xl'>
                {error.message ? `${error.message}` : 'An unexpected error occurred'}
            </p>
            <Button onClick={() => router.refresh()}
                className="mt-3 rounded-lg px-2 py-1 text-center font-medium text-white transition cursor-pointer bg-green-600 hover:bg-green-800">Try again</Button>
        </div>
    )
}