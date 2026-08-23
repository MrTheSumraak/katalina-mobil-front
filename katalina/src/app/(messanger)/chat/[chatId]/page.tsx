import Dialog from "@/components/chat/dialog/dialog";

type Props = {
    params: {
        chatId: string;
    };
};

export default async function ChatPage({ params }: Props) {
    const { chatId } = await params;
    return <Dialog chatId={chatId} />;
}