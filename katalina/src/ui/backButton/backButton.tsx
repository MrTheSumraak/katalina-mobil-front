"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

const BackButton = () => {
    const router = useRouter();
    return (
        <button onClick={() => router.back()} className="flex items-center gap-2">
            <ArrowLeft className="w-5 h-5" />
        </button>
    );
};

export default BackButton;