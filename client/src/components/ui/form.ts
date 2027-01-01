import { cn } from './cn'
import { styled } from './styled'

export const fieldClass = 'w-full rounded border border-field bg-white px-3 py-2.5 text-base outline-0'
export const Input = styled('input', fieldClass)
export const TextArea = styled('textarea', cn(fieldClass, 'h-[100px] resize-none'))
export const SelectBox = styled('select', cn(fieldClass, 'w-auto'))
export const Label = styled('label', 'mb-2 block text-base font-bold')
