import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { fieldClass } from './ui'

interface Props {
  value: Date
  onChange: (date: Date) => void
  label: string
  /** Adds month and year menus, for dates far from today. */
  pickYear?: boolean
}

const DateField = ({ value, onChange, label, pickYear }: Props) => (
  <DatePicker
    selected={value}
    onChange={date => { if (date) onChange(date) }}
    className={fieldClass}
    showMonthDropdown={pickYear}
    showYearDropdown={pickYear}
    dropdownMode={pickYear ? 'select' : undefined}
    title={label}
  />
)

export default DateField
