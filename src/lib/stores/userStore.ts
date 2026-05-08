import { makeAutoObservable } from "mobx";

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

    setProfileDrawerOpen = (isOpen: boolean) => {
        this.isProfileDrawerOpen = isOpen;
    }
}
