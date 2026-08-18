import Link from "next/link";
import LogoIcon from "../icons/logoIcon";

const Logo = () => {
    return (
        <Link
            href="/"
            className="flex items-center gap-2.25 no-underline group"
        >
            <LogoIcon />
            <span
                className="text-[18px] font-bold tracking-[-0.3px]"
                style={{
                    background: "linear-gradient(135deg, #a78bfa, #67e8f9)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                }}
            >
                Katalina
            </span>
        </Link>
    );
};

export default Logo;
