"use client";
import { useState } from "react";

interface ICustomInput {
    name: string;
    labelName: string;
    idInput: string;
    placeholder: string;
    image?: React.ReactElement<React.SVGProps<SVGSVGElement>>;
    hintText?: string;
    value: string;
    setValue?: (value: string) => void;
}

const CustomInput = ({
    name,
    labelName,
    idInput,
    placeholder,
    image,
    hintText,
    value,
    setValue,
}: ICustomInput) => {
    //   const [value, setValue] = useState<string>("");
    const [errorMessage, setErrorMessage] = useState<string>("");
    return (
        <div className="w-full">
            <label
                htmlFor={idInput}
                className="text-sm font-medium text-(--color-text-secondary)"
            >
                {labelName}
            </label>

            <div className="relative w-full flex items-center">
                {image && (
                    <span className="absolute left-3 text-(--color-accent)">{image}</span>
                )}

                <input
                    name={name}
                    value={value}
                    onChange={(e) => setValue && setValue(e.target.value)}
                    id={idInput}
                    type="text"
                    placeholder={placeholder}
                    className="w-full bg-mist-900 text-(--color-accent)
                 rounded-full py-2.5 pl-10 pr-3 outline-none
                 focus:border-(--color-accent) transition-colors"
                />
            </div>

            {(hintText || errorMessage) && (
                <p
                    style={{
                        color: errorMessage && "#EA3323",
                    }}
                    className="text-xs text-(--color-text-secondary)"
                >
                    <span>{errorMessage ? errorMessage : hintText}</span>
                </p>
            )}
        </div>
    );
};

export default CustomInput;
