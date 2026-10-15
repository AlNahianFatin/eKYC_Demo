import { cn } from "cn"
import { AiOutlineLoading3Quarters } from "react-icons/ai"

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <AiOutlineLoading3Quarters data-slot="spinner" role="status" aria-label="Loading" className={cn("size-8 animate-spin", className)} {...props} />
  )
}

export { Spinner }
