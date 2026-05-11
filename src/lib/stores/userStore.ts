import { makeAutoObservable } from "mobx";
import agent from "../api/agent";

export default class UserStore {
    user: any | null = null;
    isProfileDrawerOpen = false;

    constructor() {
        makeAutoObservable(this);
    }

    get isLoggedIn() {
        return !!this.user;
    }

    setUser = (user: any | null) => {
        this.user = user;
    }

    uploadPhoto = async (file: Blob) => {
        try {
            if (!this.user) return;
            const photoUrl = await agent.Users.uploadPhoto(this.user.id, file);
            this.user.photoUrl = photoUrl;
            return photoUrl;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    setProfileDrawerOpen = (isOpen: boolean) => {
        this.isProfileDrawerOpen = isOpen;
    }
}
