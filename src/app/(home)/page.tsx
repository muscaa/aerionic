import { Main } from "@/components/main";
import { HeroSection } from "@/components/sections/home/hero";
import { Showcase } from "@/components/sections/home/showcase";
import { Promises } from "@/components/sections/home/promises";
import { Products } from "@/components/sections/home/products";
import { Specialists } from "@/components/sections/home/specialists";
import { RentReviewStrip, MonitorStrip } from "@/components/sections/home/strips";
import { Faq } from "@/components/sections/home/faq";
import { FinalCta } from "@/components/sections/home/final-cta";
import { HomeFooter } from "@/components/sections/home/footer";

export default function Page() {
    return (
        <Main align="center">
            <HeroSection />
            <Showcase />
            <Promises />
            <Products />
            <Specialists />
            <RentReviewStrip />
            <MonitorStrip />
            <Faq />
            <FinalCta />
            <HomeFooter />
        </Main>
    );
}
