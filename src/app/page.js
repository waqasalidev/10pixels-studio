import LogoBlast from '@/components/sections/LogoBlast';
import Intro from '@/components/sections/Intro';
import Showreel from '@/components/sections/Showreel';
import Shutter from '@/components/sections/Shutter';
import StudioSection from '@/components/sections/StudioSection';
import FeaturedList from '@/components/sections/FeaturedList';
import ProcessScroll from '@/components/sections/ProcessScroll';
import Services from '@/components/sections/Services';
import NextPage from '@/components/sections/NextPage';


export default function HomePage() {
  return (
    <>
      <LogoBlast />
      <Intro />
      <Showreel />
      <Shutter />
      <StudioSection />
      <FeaturedList />
      <ProcessScroll />
      <Services />
      <NextPage />
    </>
  );
}
