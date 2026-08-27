import { Main } from "@/components/main";
import {
    PartnersCategories,
    PartnersCta,
    PartnersHeader,
    PartnersOpportunity,
    PartnersWhy,
} from "@/components/sections/partners";

export default function Page() {
    return (
        <Main>
            <PartnersHeader />
            <PartnersCategories />
            <PartnersOpportunity />
            <PartnersWhy />
            <PartnersCta />
        </Main>
    );
}
