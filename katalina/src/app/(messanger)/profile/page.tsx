import { Camera, Image as ImageIcon, FileText, Link as LinkIcon, User, Pencil, Mail, Phone, LogOut } from "lucide-react";

export default function ProfilePage() {
    return (
        <div className="flex flex-col h-full bg-bg">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border shrink-0">
                <h1 className="text-sm font-medium">My Profile</h1>
                <button className="text-sm text-primary">Save</button>
            </div>

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto px-4 py-5 flex flex-col gap-5">
                {/* Avatar */}
                <div className="flex flex-col items-center gap-2">
                    <div className="relative">
                        <div className="w-20 h-20 rounded-full bg-surface-2 border-2 border-primary" />
                        <button className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                            <Camera size={12} className="text-white" />
                        </button>
                    </div>
                    <p className="text-sm font-medium">@katalina_storm</p>
                    <span className="text-xs text-primary">Premium Member</span>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-2">
                    {[
                        { icon: ImageIcon, value: "1.2k", label: "Media" },
                        { icon: FileText, value: "458", label: "Files" },
                        { icon: LinkIcon, value: "89", label: "Links" },
                    ].map(({ icon: Icon, value, label }) => (
                        <div key={label} className="bg-surface-2 rounded-xl py-3 flex flex-col items-center gap-1">
                            <Icon size={16} className="text-primary" />
                            <span className="text-sm font-semibold">{value}</span>
                            <span className="text-[10px] text-text-muted">{label}</span>
                        </div>
                    ))}
                </div>

                {/* Display name */}
                <div className="flex flex-col gap-1.5">
                    <span className="text-[10px] text-text-muted tracking-wide">DISPLAY NAME</span>
                    <div className="flex items-center justify-between bg-surface-2 rounded-xl px-3 py-2.5">
                        <span className="text-sm">Katalina Storm</span>
                        <User size={14} className="text-text-muted" />
                    </div>
                </div>

                {/* About */}
                <div className="flex flex-col gap-1.5">
                    <span className="text-[10px] text-text-muted tracking-wide">ABOUT ME</span>
                    <div className="flex items-center justify-between bg-surface-2 rounded-xl px-3 py-2.5">
                        <span className="text-sm text-text-muted">Designing the future of privacy.</span>
                        <Pencil size={14} className="text-text-muted shrink-0 ml-2" />
                    </div>
                </div>

                {/* Account info */}
                <div className="flex flex-col gap-1.5">
                    <span className="text-[10px] text-text-muted tracking-wide">ACCOUNT INFO</span>

                    <div className="flex items-center gap-3 bg-surface-2 rounded-xl px-3 py-2.5">
                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                            <Mail size={14} className="text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-[10px] text-text-muted">Email Address</p>
                            <p className="text-sm truncate">katalina.storm@messenger.io</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 bg-surface-2 rounded-xl px-3 py-2.5">
                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                            <Phone size={14} className="text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-[10px] text-text-muted">Phone Number</p>
                            <p className="text-sm">+1 (555) 012-3456</p>
                        </div>
                    </div>
                </div>

                {/* Logout */}
                <button className="flex items-center justify-center gap-2 border border-red-500/30 text-red-400 rounded-xl py-2.5 text-sm">
                    <LogOut size={14} />
                    Logout from Katalina
                </button>

                <p className="text-center text-[10px] text-text-muted">
                    Joined Katalina on October 24, 2023
                </p>
            </div>
        </div>
    );
}