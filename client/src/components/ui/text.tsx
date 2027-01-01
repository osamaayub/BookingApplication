import type { ChildrenProps } from '@/types'
import { styled } from './styled'

export const Heading = styled('p', 'mb-3.5 text-[26px] font-bold')
export const Text = styled('p', 'mb-3.5 text-base [&_span]:font-bold')
export const FormTitle = styled('h3', 'mb-5 text-[26px] font-semibold text-[#969696]')
export const RoomNumber = ({ children }: ChildrenProps) => (
  <span className="mx-0.5 my-1 inline-block min-w-[60px] rounded-[18px] bg-[#019a01] px-2.5 py-1 text-center font-bold text-white">
    {children}
  </span>
)
