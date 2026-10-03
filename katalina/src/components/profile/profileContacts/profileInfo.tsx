'use client'
import { Mail, Phone, Cake, User, AlignLeft } from "lucide-react"

import { updateBio } from "@/lib/api/updateBio/updateBio"
import { updatePhone } from "@/lib/api/updatePhone/updatePhone"
import { updateBirthday } from "@/lib/api/updateBirthday/updateBirthday"
import { updateUsername } from "@/lib/api/updateUserName/updateUserName"
import { validateUsername, validateBio, validatePhone, validateBirthday } from "@/lib/helpers/profilefields/profilefields"
import ProfileInfoField from "./profileInfoField/profileContact"

interface IProfileInfo {
    isMe: boolean
    username: string
    bio?: string | null
    email?: string
    phone?: string | null
    // Сырой ISO-формат ("YYYY-MM-DD"), как отдаёт бэк — форматирование под
    // отображение (например "21 июня 1995 г.") делает сам ProfileInfoField,
    // чтобы значение в <input type="date"> при редактировании оставалось
    // валидным, а не локализованной строкой.
    birthday?: string | null
}

export type TIcon = typeof Mail | typeof Phone | typeof Cake | typeof User | typeof AlignLeft

const ProfileInfo = ({ isMe, username, bio, email, phone, birthday }: IProfileInfo) => {
    const dataInfo = [
        {
            icon: User,
            label: "Display Name",
            value: username,
            type: "text" as const,
            maxLength: 32,
            onUpdate: updateUsername,
            validate: validateUsername,
        },
        {
            icon: AlignLeft,
            label: "О себе",
            value: bio,
            type: "textarea" as const,
            maxLength: 500,
            onUpdate: updateBio,
            validate: validateBio,
        },
        {
            icon: Mail,
            label: "Email Address",
            value: email,
        },
        {
            icon: Phone,
            label: "Phone Number",
            value: phone,
            type: "tel" as const,
            onUpdate: updatePhone,
            validate: validatePhone,
        },
        {
            icon: Cake,
            label: "Birthday",
            value: birthday,
            type: "date" as const,
            onUpdate: updateBirthday,
            validate: validateBirthday,
        },
    ]

    return (
        <div className="flex flex-col gap-2">
            {
                dataInfo.map((field) => {
                    // Не-me не должен видеть чужой Display Name/bio как
                    // редактируемое поле пустышку — но Display Name у
                    // чужого профиля всё равно должен отображаться,
                    // поэтому фильтруем только по действительно пустому
                    // value, как и раньше.
                    if (!isMe && !field.value) {
                        return null
                    }
                    return (
                        <ProfileInfoField
                            key={field.label}
                            icon={field.icon}
                            label={field.label}
                            value={field.value}
                            type={field.type}
                            maxLength={field.maxLength}
                            isMe={isMe}
                            onUpdate={field.onUpdate}
                            validate={field.validate}
                        />
                    )
                })
            }
        </div>
    )
}

export default ProfileInfo