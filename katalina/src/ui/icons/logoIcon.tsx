const LogoIcon = (props: React.SVGProps<SVGSVGElement>) => {
    return (
        <svg
            width="36"
            height="36"
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            {...props}
        >
            <rect width="36" height="36" rx="10" fill="#0d0f1e" />
            <path
                d="M10 8 L10 28"
                stroke="#a78bfa"
                strokeWidth="2.5"
                strokeLinecap="round"
            />
            <path
                d="M10 18 L20 8"
                stroke="#a78bfa"
                strokeWidth="2.5"
                strokeLinecap="round"
            />
            <path
                d="M10 18 L22 28"
                stroke="#a78bfa"
                strokeWidth="2.5"
                strokeLinecap="round"
            />
            <circle
                cx="24"
                cy="18"
                r="5"
                fill="none"
                stroke="#67e8f9"
                strokeWidth="2"
            />
            <circle cx="24" cy="18" r="2" fill="#67e8f9" />
            <circle cx="10" cy="18" r="2.5" fill="#a78bfa" />
        </svg>
    );
};

export default LogoIcon;
