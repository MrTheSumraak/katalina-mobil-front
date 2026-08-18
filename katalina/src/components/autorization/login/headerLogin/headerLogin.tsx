
import Logo from "@/ui/logo/logo";
import Link from "next/link";

const HeaderLogin = () => {
    return (
        <div className="flex justify-between items-center mb-6.5">
            <Logo />

            <span className="flex flex-row gap-2 text-[13px] text-white/38">
                Нет аккаунта?
                <Link
                    href="/register"
                    className="text-[#a78bfa] no-underline hover:text-[#c4b5fd] transition-colors"
                >
                    Создать
                </Link>
            </span>
        </div>
    );
};

export default HeaderLogin;
