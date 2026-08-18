import Dialog from "@/components/chat/dialog/dialog";

type Props = {
    params: {
        chatid: string;
    };
};

export default async function ChatPage({ params }: Props) {
    const { chatid } = params;
    return <Dialog chatId={chatid} />;
}