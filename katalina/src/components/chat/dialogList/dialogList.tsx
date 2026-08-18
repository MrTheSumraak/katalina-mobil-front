import DialogLink from "@/components/dialogLink/dialogLink"
import { GetChatsResponse } from "@/lib/types.ts/responseType"

interface IDialogList {
    dialog: GetChatsResponse
}

const DialogList = ({ dialog }: IDialogList) => {
    return (
        <div className="flex flex-col">
            {dialog?.map((chat) => (
                <DialogLink key={chat.name} dialog={chat} />
            ))}
        </div>
    )
}

export default DialogList