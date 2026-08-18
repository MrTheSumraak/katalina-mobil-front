import PersonIcon from "@/ui/icons/personIcon";
import { ReactElement, SVGProps } from "react";

export type TFormData = {
    firstName: string;
    lastName: string;
    userName: string;
    email: string;
    password: string;
    confirmPassword: string;
};

type TInputsProps = {
    name: string;
    value: string;
    labelName: string;
    idInput: string;
    placeholder: string;
    image: ReactElement<SVGProps<SVGSVGElement>>;
    setValue: (value: string) => void;
};

export type TFieldGroup = {
    label: string;
    delay: string;
    inputProps: TInputsProps;
};


export const getFieldGroup = (
    set: (key: keyof TFormData) => (value: string) => void,
    formData: TFormData,
): TFieldGroup[] => {
    const FieldGroupArray: TFieldGroup[] = [
        {
            label: "Имя",
            delay: "0.12s",
            inputProps: {
                name: "firstName",
                value: formData.firstName,
                labelName: "",
                idInput: "first-name",
                placeholder: "Иван",
                image: <PersonIcon />,
                setValue: set("firstName"),
            },
        },
        {
            label: "Фамилия",
            delay: "0.12s",
            inputProps: {
                name: "lastName",
                value: formData.lastName,
                labelName: "",
                idInput: "last-name",
                placeholder: "Иванов",
                image: <PersonIcon />,
                setValue: set("lastName"),
            },
        },
        {
            label: "Имя пользователя",
            delay: "0.12s",
            inputProps: {
                name: "userName",
                value: formData.userName,
                labelName: "",
                idInput: "user-name",
                placeholder: "vasya_pupkin",
                image: <PersonIcon />,
                setValue: set("userName"),
            },
        },
        {
            label: "Email",
            delay: "0.12s",
            inputProps: {
                name: "email",
                value: formData.email,
                labelName: "",
                idInput: "email",
                placeholder: "qBZ6K@example.com",
                image: <PersonIcon />,
                setValue: set("email"),
            },
        },
        {
            label: "Пароль",
            delay: "0.12s",
            inputProps: {
                name: "password",
                value: formData.password,
                labelName: "",
                idInput: "password",
                placeholder: "create a strong password",
                image: <PersonIcon />,
                setValue: set("password"),
            },
        },
        {
            label: "Подтверждение пароля",
            delay: "0.12s",
            inputProps: {
                name: "confirmPassword",
                value: formData.confirmPassword,
                labelName: "",
                idInput: "confirm-password",
                placeholder: "Re-enter your password",
                image: <PersonIcon />,
                setValue: set("confirmPassword"),
            },
        },
    ];

    return FieldGroupArray;
};
