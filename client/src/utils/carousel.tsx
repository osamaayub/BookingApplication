import type { Settings } from 'react-slick'
import { cn } from '../components/ui'

interface ArrowProps {
  className?: string
  onClick?: () => void
}

// Slick passes its own class names, which hold the position and the arrow icon.
const Arrow = ({ className, onClick }: ArrowProps) => (
  <div
    className={cn(className, '!flex !h-[30px] !w-[30px] items-center justify-center rounded-full !bg-brand pt-0.5')}
    onClick={onClick}
  />
)

export const roomCarousel: Settings = {
  dots: true,
  infinite: true,
  speed: 500,
  slidesToShow: 1,
  slidesToScroll: 1,
  autoplay: true,
  nextArrow: <Arrow />,
  prevArrow: <Arrow />
}
