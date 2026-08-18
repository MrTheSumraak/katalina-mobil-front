import CustomInput from "@/ui/custiomInput/custiomInput";
import { ReactElement, SVGProps } from "react";

interface IFieldGroup {
    label: string;
    delay: string;
    inputProps: {
        name: string;
        value: string;
        labelName: string;
        idInput: string;
        placeholder: string;
        image: ReactElement<SVGProps<SVGSVGElement>>;
        setValue: (value: string) => void;
    };
}

// Вспомогательная обёртка поля с лейблом
const Field = ({
    label,
    delay,
    children,
}: {
    label: string;
    delay: string;
    children: React.ReactNode;
}) => (
    <div
        className="flex flex-col gap-1.25 animate-[fadeUp_.5s_ease_both]"
        style={{ animationDelay: delay }}
    >
        <label className="text-[11px] font-semibold text-white/38 tracking-[.5px] uppercase">
            {label}
        </label>
        {children}
    </div>
);

const FieldGroup = ({ label, delay, inputProps }: IFieldGroup) => {
    return (
        <Field label={label} delay={delay}>
            <CustomInput {...inputProps} />
        </Field>
    );
};

export default FieldGroup;
