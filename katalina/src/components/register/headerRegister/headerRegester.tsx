import Logo from "@/ui/logo/logo";
import Link from "next/link";

const HeaderRegister = () => {
    return (
        <div className="flex justify-between items-center mb-6.5">
            {/* Логотип */}
            <Logo />

            <span className="flex flex-row gap-2 text-[13px] text-white/38">
                Уже есть аккаунт?
                <Link
                    href="/login"
                    className="text-[#a78bfa] no-underline hover:text-[#c4b5fd] transition-colors"
                >
                    Войти
                </Link>
            </span>
        </div>
    );
};


export default HeaderRegister;
