import { nanoid } from "nanoid";

export const createUserName = (email: string): string => {
    const userName = email.split("@")[0] + "_" + nanoid(7);
    return userName;
};
