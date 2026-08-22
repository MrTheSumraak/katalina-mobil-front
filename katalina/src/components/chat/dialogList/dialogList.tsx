import DialogLink from "@/components/dialogLink/dialogLink"
import { GetChatsResponse } from "@/lib/types.ts/responseType"

interface IDialogList {
    dialogs: GetChatsResponse
}

const DialogList = ({ dialogs }: IDialogList) => {
    return (
        <div className="flex flex-col">
            {dialogs?.map((dialog) => (
                <DialogLink key={dialog.name} dialog={dialog} />
            ))}
        </div>
    )
}

export default DialogList