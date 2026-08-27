import {
    DefaultNavbarLayout,
    LayoutProps,
} from "@/components/layouts";

export default function Layout(props: LayoutProps) {
    return (
        <DefaultNavbarLayout
            {...props}
        />
    );
}
