import { Main } from "@/components/main";
import {
    HomeCapabilities,
    HomeChain,
    HomeCta,
    HomeHero,
    HomeIndustries,
    HomePlatform,
} from "@/components/sections/home";

export default function Page() {
    return (
        <Main>
            <HomeHero />
            <HomeChain />
            <HomePlatform />
            <HomeCapabilities />
            <HomeIndustries />
            <HomeCta />
        </Main>
    );
}
