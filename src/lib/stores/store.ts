import { createContext, useContext } from "react";
import CommonStore from "./commonStore";
import UserStore from "./userStore";
import ChatStore from "./chatStore";

interface Store {
    commonStore: CommonStore;
    userStore: UserStore;
    chatStore: ChatStore;
}

export const store: Store = {
    commonStore: new CommonStore(),
    userStore: new UserStore(),
    chatStore: new ChatStore(),
}

export const StoreContext = createContext(store);

export function useStore() {
    return useContext(StoreContext);
}
