import {
    LayoutProps,
    NavbarLayout,
} from "@/components/layouts";
import { Navbar } from "@/components/navbar";
import { TextLink } from "@/components/typography";
import { buttonVariants } from "@/components/ui/button";

export default function Layout(props: LayoutProps) {
    return (
        <NavbarLayout
            nav={(
                <Navbar
                    middle={(
                        <div className="flex items-center gap-6">
                            <TextLink href="/#promises">What you get</TextLink>
                            <TextLink href="/#showcase">Example report</TextLink>
                            <TextLink href="/#products">Products</TextLink>
                            <TextLink href="/#specialists">Specialists</TextLink>
                            <TextLink href="/#monitor">Monitor</TextLink>
                            <TextLink href="/#faq">FAQ</TextLink>
                        </div>
                    )}
                    right={(
                        <TextLink to="/orders/property" searchParams={[["type", 1]]} variant="default" className={buttonVariants({ size: "sm" })}>
                            Check income · £19.99
                        </TextLink>
                    )}
                />
            )}
            {...props}
        />
    );
}
