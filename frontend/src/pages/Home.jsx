import { HeroSection } from "../components/home/HeroSection";
import { BrandMarquee } from "../components/home/BrandMarquee";
import { CollectionGrid } from "../components/home/CollectionGrid";
import { FeaturedProducts } from "../components/home/FeaturedProducts";
import { CraftsmanshipStory } from "../components/home/CraftsmanshipStory";
import { CustomCreations } from "../components/home/CustomCreations";
import { TestimonialsSection } from "../components/home/TestimonialsSection";
import { InstagramGallery } from "../components/home/InstagramGallery";

export default function Home() {
  return (
    <>
      <HeroSection />
      <BrandMarquee />
      <CollectionGrid />
      <FeaturedProducts />
      <CraftsmanshipStory />
      <CustomCreations />
      <TestimonialsSection />
      <InstagramGallery />
    </>
  );
}
