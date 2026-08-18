import { useRef, useState, useEffect } from "react";

interface IToggle {
    active: boolean;
    onChange: (value: boolean) => void;
}

const Toggle = ({ active, onChange }: IToggle) => {
    const trackRef = useRef<HTMLButtonElement>(null);
    const [thumbLeft, setThumbLeft] = useState(0);

    useEffect(() => {
        if (!trackRef.current) return;

        const trackWidth = trackRef.current.offsetWidth;
        const trackHeight = trackRef.current.offsetHeight;

        const offset = 2;
        const thumbSize = trackHeight - offset * 2;

        const maxLeft = trackWidth - thumbSize - offset;

        setThumbLeft(active ? maxLeft : offset);
    }, [active]);

    return (
        <button
            ref={trackRef}
            type="button"
            onClick={() => onChange(!active)}
            className={`
                relative block shrink-0 p-0
                h-[clamp(0.9rem,1.8vw,1.5rem)]
                w-[clamp(1.6rem,6vw,2rem)]
                min-[500px]:w-[clamp(2.2rem,4vw,2.75rem)]
                rounded-full transition-colors duration-300
                ${active ? "bg-[#5252e0ff] hover:bg-[#5252e0ff]" : "bg-(--color-border) hover:bg-(--color-border)"}
            `}
        >
            <span
                style={{ left: thumbLeft }}
                className={`
                    absolute
                    top-1/2 -translate-y-1/2

                    h-[calc(100%-4px)]
                    aspect-square
                    rounded-full bg-white shadow transition-all duration-300
                `}
            ></span>
        </button>
    );
};

export default Toggle;
