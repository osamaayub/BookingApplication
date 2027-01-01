import type { SearchParams } from '../../types'
import SearchBox from '../SearchBox/SearchBox'

const LeftSidebar = ({ params }: { params: SearchParams }) => (
  <div className="fixed z-[9] w-[460px] rounded-[10px] bg-white max-[1000px]:relative max-[1000px]:w-full">
    <SearchBox params={params} className="bg-brand/15" />
  </div>
)

export default LeftSidebar
