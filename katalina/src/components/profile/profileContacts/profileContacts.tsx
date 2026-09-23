'use client'
import { Mail, Phone, Cake } from "lucide-react"
import ProfileContact from "./profileContact/profileContact"
import { updatePhone } from "@/lib/api/updatePhone/updatePhone"
import { updateBirthday } from "@/lib/api/updateBirthday/updateBirthday"

interface IProfileContacts {
    isMe: boolean
    email?: string
    phone?: string | null
    // Сырой ISO-формат ("YYYY-MM-DD"), как отдаёт бэк — форматирование под
    // отображение (например "21 июня 1995 г.") делает сам ProfileContact,
    // чтобы значение в <input type="date"> при редактировании оставалось
    // валидным, а не локализованной строкой.
    birthday?: string | null
}

export type TIcon = typeof Mail | typeof Phone | typeof Cake

const ProfileContacts = ({ isMe, email, phone, birthday }: IProfileContacts) => {
    const dataContacts = [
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
        },
        {
            icon: Cake,
            label: "Birthday",
            value: birthday,
            type: "date" as const,
            onUpdate: updateBirthday,
        },
    ]
    return (
        <div className="flex flex-col gap-2">
            {
                dataContacts.map((contact) => {
                    if (!isMe && !contact.value) {
                        return null
                    }
                    return (
                        <ProfileContact
                            key={contact.label}
                            icon={contact.icon}
                            label={contact.label}
                            value={contact.value}
                            type={contact.type}
                            isMe={isMe}
                            onUpdate={contact.onUpdate}
                        />
                    )
                })
            }
        </div>
    )
}

export default ProfileContacts