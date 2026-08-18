import FormLogin from "./formLogin/formLogin";
import HeaderLogin from "./headerLogin/headerLogin";

const Login = () => {
    return (
        <section
            className="relative min-h-screen w-full overflow-hidden flex items-center justify-center px-4 py-8"
            style={{
                backgroundImage: `url('https://images.unsplash.com/photo-1611606063065-ee7946f0787a?w=1600&q=80')`,
                backgroundSize: "cover",
                backgroundPosition: "center",
            }}
        >
            <div className="absolute inset-0 bg-[#060811]/75 backdrop-blur-[2px]" />

            <div className="relative z-10 w-full max-w-120 animate-[fadeUp_.55s_ease_both]">
                <div
                    className="rounded-[22px] border border-white/9 p-[30px_32px]"
                    style={{
                        background: "rgba(13,15,22,.82)",
                        backdropFilter: "blur(24px)",
                    }}
                >
                    <HeaderLogin />
                    <div className="mb-6 text-center animate-[fadeUp_.5s_ease_.08s_both]">
                        <h2 className="text-[21px] font-semibold text-white mb-1">
                            Добро пожаловать!
                        </h2>
                        <p className="text-[13px] text-white/35">
                            Войдите в Katalina, чтобы продолжить
                        </p>
                    </div>
                    <FormLogin />
                </div>
            </div>
        </section>
    );
};

export default Login;
