const PersonIcon = (props: React.SVGProps<SVGSVGElement>) => {
    return (
        <svg width="16" height="16" fill="currentColor" {...props}>
            <circle cx="8" cy="5" r="3" />
            <path d="M2 14c1-3 4-4 6-4s5 1 6 4" />
        </svg>
    );
};

export default PersonIcon;
