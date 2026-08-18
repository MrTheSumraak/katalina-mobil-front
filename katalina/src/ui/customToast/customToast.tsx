import { toast } from "react-hot-toast";

type ToastProps = {
    title: string;
    message: string;
    type?: "success" | "error" | "info";
    onClick?: () => void;
};

export const CustomToast = ({
    title,
    message,
    type = "info",
    onClick,
}: ToastProps) => {
    toast.custom((t) => (
        <div
            onClick={onClick}
            className={`
                relative flex flex-col p-4 rounded-lg shadow-lg 
                transition-all duration-300 transform
                ${t.visible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"}
                ${type === "error" ? "bg-red-500 text-white" : ""}
                ${type === "success" ? "bg-green-500 text-white" : ""}
                ${type === "info" ? "bg-gray-800 text-white" : ""}
            `}
        >
            <button
                onClick={() => toast.dismiss(t.id)}
                className="
                    absolute top-2 right-2 p-1 rounded-full
                    text-white opacity-80 hover:opacity-100
                    transition-opacity duration-200  cursor-pointer
                "
            >
                {/* <X /> */}
            </button>

            <strong className="text-sm">{title}</strong>
            <span className="text-xs opacity-90">{message}</span>
        </div>
    ));
};

export default CustomToast;
