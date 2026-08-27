import { Main } from "@/components/main";
import {
    IndustriesBeyond,
    IndustriesCta,
    IndustriesHeader,
    IndustriesRows,
} from "@/components/sections/industries";

export default function Page() {
    return (
        <Main>
            <IndustriesHeader />
            <IndustriesRows />
            <IndustriesBeyond />
            <IndustriesCta />
        </Main>
    );
}
