import { Main } from "@/components/main";
import {
    HomeCapabilities,
    HomeCta,
    HomeHero,
    HomeIndustries,
    HomePlatform,
    HomeTimeline,
    HomeWhat,
} from "@/components/sections/home";

export default function Page() {
    return (
        <Main>
            <HomeHero />
            <HomeWhat />
            <HomeTimeline />
            <HomePlatform />
            <HomeCapabilities />
            <HomeIndustries />
            <HomeCta />
        </Main>
    );
}
