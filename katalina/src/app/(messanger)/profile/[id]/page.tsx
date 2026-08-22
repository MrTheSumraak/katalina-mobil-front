import Profile from "@/components/profile/profile";

interface IProfilePage {
    params: {
        id: string;
    };
};

const ProfilePage = async ({ params }: IProfilePage) => {
    const { id } = await params
    return (
        <Profile id={id} />
    );
}

export default ProfilePage