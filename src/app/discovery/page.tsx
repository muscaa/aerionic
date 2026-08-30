import { Main } from "@/components/main";
import {
    DiscoveryForm,
    DiscoveryHeader,
    DiscoveryRail,
} from "@/components/sections/discovery";

export default function Page() {
    return (
        <Main>
            <div className="mx-auto grid w-full max-w-wrap gap-12 px-6 py-16 lg:gap-16 lg:px-11 lg:py-24">
                <DiscoveryHeader />
                <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.6fr)] lg:gap-14">
                    <DiscoveryForm />
                    <DiscoveryRail />
                </div>
            </div>
        </Main>
    );
}
