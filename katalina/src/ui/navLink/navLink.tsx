"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

const NavLink = ({
    href,
    className,
    children,
}: {
    href: string;
    className?: string;
    children: React.ReactNode;
}) => {
    const pathname = usePathname();

    const isActive = pathname === href;

    return (
        <Link
            href={href}
            className={clsx(
                "w-full px-3 py-10 rounded-md transition-colors",
                isActive
                    ? "bg-[#5252E01A] text-white"
                    : "bg-transparent text-gray-400 hover:text-white",
                className,
            )}
        >
            {children}
        </Link>
    );
};

export default NavLink;