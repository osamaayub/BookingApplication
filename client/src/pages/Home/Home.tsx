import background from '../../assets/home.jpg'
import travel from '../../assets/travel.png'
import SearchBox from '../../components/SearchBox/SearchBox'
import { usePageName } from '../../utils/Context'

const Home = () => {
  usePageName('Home')

  return (
    <div className="min-h-screen bg-[#faebd7]">
      <div
        className="relative z-[999] flex h-[300px] flex-col items-center justify-center rounded-b-[40px] bg-cover bg-center bg-no-repeat max-[700px]:p-4"
        style={{ backgroundImage: `url(${background})` }}
      >
        <SearchBox className="absolute -bottom-[120px] mx-4 bg-white" />
      </div>
      <div className="mx-auto mt-[180px] max-w-[800px]">
        <img src={travel} alt="" loading="lazy" className="w-full" />
      </div>
    </div>
  )
}

export default Home
