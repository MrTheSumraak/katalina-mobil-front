type TRegisterData = {
    firstName: string;
    lastName: string;
    userName: string;
    email: string;
    password: string;
};

export const register = async (data: TRegisterData) => {
    console.log("register data", data);
    const res = await fetch("/api/register", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            firstName: data.firstName,
            lastName: data.lastName,
            userName: data.userName,
            email: data.email,
            password: data.password,
        }),
    });

    if (!res.ok) {
        console.error(res);
        throw new Error("Failed to register");
    }
    const { data: responseData } = await res.json();
    console.log('responseData', responseData);
    return responseData;
};
