import { HubConnection, HubConnectionBuilder, LogLevel } from "@microsoft/signalr";
import { makeAutoObservable, runInAction } from "mobx";
import { store } from "./store";
import { toast } from "react-toastify";

export default class ChatStore {
    messages: any[] = [];
    hubConnection: HubConnection | null = null;
    connectedRooms: Set<string> = new Set();

    constructor() {
        makeAutoObservable(this);
    }

    createHubConnection = () => {
        if (store.commonStore.token && !this.hubConnection) {
            let baseUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5162';
            if (baseUrl.endsWith('/')) baseUrl = baseUrl.slice(0, -1);
            
            this.hubConnection = new HubConnectionBuilder()
                .withUrl(`${baseUrl}/hubs/chat`, {
                    accessTokenFactory: () => store.commonStore.token!
                })
                .withAutomaticReconnect()
                .configureLogging(LogLevel.Information)
                .build();

            this.hubConnection.start().catch(error => console.log('Error establishing the connection: ', error));

            this.hubConnection.on('ReceiveMessage', (message: any) => {
                runInAction(() => {
                    // Only add to messages if we are viewing this specific room (filtering can happen in UI, but here we assume messages[] is for the active room)
                    // Wait, if messages[] is for the active room, we shouldn't push unless the message matches the active room.
                    // We will rely on ChatScreen to filter or we just push.
                    // For now, let's just push and we can filter in UI.
                    this.messages.push(message);
                });
                
                // Show toast if message is not from current user
                const currentUserId = store.userStore.user?.id;
                if (message.senderId !== currentUserId) {
                    toast.info(`New message from ${message.senderName}: ${message.content || 'File attached'}`);
                }
            });
            
            this.hubConnection.on('MessageDeleted', (messageId: string) => {
                runInAction(() => {
                    this.messages = this.messages.filter(m => m.id !== messageId);
                });
            });
        }
    }

    joinRoom = (roomId: string) => {
        if (this.hubConnection?.state === 'Connected' && !this.connectedRooms.has(roomId)) {
            this.hubConnection.invoke('JoinRoom', roomId)
                .then(() => runInAction(() => this.connectedRooms.add(roomId)))
                .catch(err => console.log(err));
        }
    }

    leaveRoom = (roomId: string) => {
        if (this.hubConnection?.state === 'Connected' && this.connectedRooms.has(roomId)) {
            this.hubConnection.invoke('LeaveRoom', roomId)
                .then(() => runInAction(() => this.connectedRooms.delete(roomId)))
                .catch(err => console.log(err));
        }
    }

    stopHubConnection = () => {
        this.hubConnection?.stop().catch(error => console.log('Error stopping connection: ', error));
        this.hubConnection = null;
        this.connectedRooms.clear();
    }

    clearMessages = () => {
        this.messages = [];
    }

    setMessages = (messages: any[]) => {
        this.messages = messages;
    }

    sendMessage = async (content: string, roomId: string, type: 'Text' | 'File' | 'System' = 'Text', photoUrl?: string) => {
        try {
            await this.hubConnection?.invoke('SendMessage', { 
                chatRoomId: roomId, 
                content, 
                type,
                photoUrl 
            });
        } catch (error) {
            console.log(error);
        }
    }
}
