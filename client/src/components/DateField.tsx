import DatePicker from 'react-datepicker'
import { fieldClass } from './ui'

interface Props {
  id: string
  value: Date | null
  onChange: (date: Date) => void
  minDate?: Date
  maxDate?: Date
  /** Adds month and year menus, for dates far from today. */
  pickYear?: boolean
}

// Noon in UTC is the same calendar day in nearly every time zone, so a date never shifts by a day.
const toNoon = (date: Date): Date => new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 12))

export const DateField = ({ id, value, onChange, minDate, maxDate, pickYear }: Props) => (
  <DatePicker
    id={id}
    required
    selected={value}
    onChange={date => { if (date) onChange(toNoon(date)) }}
    minDate={minDate}
    maxDate={maxDate}
    dateFormat="d MMM yyyy"
    placeholderText="Choose a date"
    autoComplete="off"
    className={fieldClass}
    showMonthDropdown={pickYear}
    showYearDropdown={pickYear}
    dropdownMode={pickYear ? 'select' : undefined}
  />
)
