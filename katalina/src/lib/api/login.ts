export const login = async (email: string, password: string) => {
    console.log("login data", email, password);
    const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
        console.error(res);
        throw new Error("Failed to login");
    }

    const { data: responseData } = await res.json();
    console.log("responseData", responseData);
    return responseData;
};
