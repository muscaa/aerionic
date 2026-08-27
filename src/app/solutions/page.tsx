import { Main } from "@/components/main";
import {
    SolutionsCta,
    SolutionsHeader,
    SolutionsMatchTable,
    SolutionsTiers,
} from "@/components/sections/solutions";

export default function Page() {
    return (
        <Main>
            <SolutionsHeader />
            <SolutionsTiers />
            <SolutionsMatchTable />
            <SolutionsCta />
        </Main>
    );
}
