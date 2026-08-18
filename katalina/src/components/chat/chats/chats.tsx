import { Search, Plus } from "lucide-react";
import DialogList from "../dialogList/dialogList";
import { mockChats } from "./data/mockData";

const Chats = () => {
    return (
        <div className="flex flex-col">
            <div className="flex items-center justify-between px-4 pt-4 pb-2">
                <h1 className="text-xl font-semibold text-primary">Katalina</h1>
                <Search size={20} className="text-text-muted" />
            </div>

            <div className="px-4 pb-3">
                <div className="bg-surface-2 rounded-xl px-3 py-2 text-sm text-text-muted">
                    Search conversations...
                </div>
            </div>

            <DialogList dialog={mockChats} />

            {/* <button className="fixed bottom-20 right-5 w-14 h-14 rounded-full bg-primary flex items-center justify-center shadow-lg">
                <Plus className="text-white" size={24} />
            </button> */}
        </div>
    );
}

export default Chats