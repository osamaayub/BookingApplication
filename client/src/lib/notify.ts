import { toast, type ToastOptions } from 'react-toastify'

const options: ToastOptions = { autoClose: 5500, pauseOnHover: true }

export const notify = {
  success: (message: string) => toast.success(message, options),
  warning: (message: string) => toast.warning(message, options),
  error: (err: unknown) => toast.error(err instanceof Error ? err.message : String(err), options)
}
