import { Eye, EyeOff } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { IconButton, Input } from '@/components/ui'

/** The server has the same rule. */
const MIN_LENGTH = 8

interface Props {
  label?: string
  value: string
  onChange: (password: string) => void
  /** For choosing a password, instead of typing an existing one. */
  isNew?: boolean
  /** A link next to the label. */
  aside?: ReactNode
}

export const PasswordField = ({ label = 'Password', value, onChange, isNew, aside }: Props) => {
  const [shown, setShown] = useState(false)

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-4 text-sm">
        <label htmlFor="password" className="font-semibold">{label}</label>
        {aside}
      </div>
      <div className="relative">
        <Input
          id="password"
          required
          type={shown ? 'text' : 'password'}
          minLength={isNew ? MIN_LENGTH : undefined}
          autoComplete={isNew ? 'new-password' : 'current-password'}
          aria-describedby={isNew ? 'password-hint' : undefined}
          value={value}
          onChange={e => onChange(e.target.value)}
          className="pr-12"
        />
        <IconButton aria-label={shown ? 'Hide password' : 'Show password'} onClick={() => setShown(!shown)} className="absolute top-0.5 right-0.5">
          {shown ? <EyeOff size={20} /> : <Eye size={20} />}
        </IconButton>
      </div>
      {isNew && <p id="password-hint" className="mt-1.5 text-sm text-muted">At least {MIN_LENGTH} characters.</p>}
    </div>
  )
}
