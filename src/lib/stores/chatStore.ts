import { HubConnection, HubConnectionBuilder, LogLevel } from "@microsoft/signalr";
import { makeAutoObservable, runInAction } from "mobx";
import { store } from "./store";
import { toast } from "react-toastify";
import agent from "../api/agent";

export default class ChatStore {
    messages: any[] = [];
    hubConnection: HubConnection | null = null;
    connectedRooms: Set<string> = new Set();
    activeRoomId: string | null = null;
    messageUpdateTracker: number = 0;
    unreadCount: number = 0;
    notifications: any[] = [];

    constructor() {
        makeAutoObservable(this);
    }

    setActiveRoomId = (roomId: string | null) => {
        this.activeRoomId = roomId;
    }

    clearNotifications = () => {
        this.unreadCount = 0;
        this.notifications = [];
    }

    createHubConnection = () => {
        if (store.commonStore.token && !this.hubConnection) {
            let baseUrl = (import.meta as any).env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5162';
            if (baseUrl.endsWith('/')) baseUrl = baseUrl.slice(0, -1);
            
            this.hubConnection = new HubConnectionBuilder()
                .withUrl(`${baseUrl}/hubs/chat`, {
                    accessTokenFactory: () => store.commonStore.token!
                })
                .withAutomaticReconnect()
                .configureLogging(LogLevel.Information)
                .build();

            this.hubConnection.start().catch(error => console.log('Error establishing the connection: ', error));

            this.hubConnection.onreconnected(() => {
                if (this.activeRoomId) {
                    // Refetch messages when connection is restored to avoid missing anything
                    agent.Chat.getMessages(this.activeRoomId, 1, 100).then(messages => {
                        const sorted = messages.sort((a, b) => new Date(a.sentAt).getTime() - new Date(b.sentAt).getTime());
                        runInAction(() => {
                            this.setMessages(sorted);
                        });
                    }).catch(err => console.log(err));
                }
            });

            this.hubConnection.on('ReceiveMessage', (message: any) => {
                runInAction(() => {
                    this.messageUpdateTracker++;
                    const msgRoomId = message.chatRoomId.toLowerCase();
                    const activeRoomIdNormalized = this.activeRoomId?.toLowerCase();

                    // Only add to messages if we are viewing this specific room
                    if (msgRoomId === activeRoomIdNormalized) {
                        this.messages.push(message);
                        
                        // Automatically mark as read if we are actively viewing it
                        agent.Chat.MarkAsRead?.(message.chatRoomId).catch(() => {});
                    } else {
                        // Global notification logic
                        const currentUserId = store.userStore.user?.id?.toLowerCase();
                        const senderId = message.senderId.toLowerCase();

                        if (senderId !== currentUserId) {
                            this.unreadCount++;
                            this.notifications.unshift({
                                id: message.id,
                                title: `New message from ${message.senderName}`,
                                content: message.content || 'File attached',
                                time: new Date(message.sentAt).toLocaleTimeString(),
                                roomId: message.chatRoomId
                            });
                        }
                    }
                });
                
                // Show toast if message is not from current user and we are NOT in the active room
                const currentUserId = store.userStore.user?.id?.toLowerCase();
                const senderId = message.senderId.toLowerCase();
                const msgRoomId = message.chatRoomId.toLowerCase();
                const activeRoomIdNormalized = this.activeRoomId?.toLowerCase();

                if (senderId !== currentUserId && msgRoomId !== activeRoomIdNormalized) {
                    toast.info(`New message from ${message.senderName}: ${message.content || 'File attached'}`);
                }
            });

            this.hubConnection.on('MessageDeleted', (messageId: string) => {
                runInAction(() => {
                    this.messageUpdateTracker++;
                    const msgIdLower = messageId.toLowerCase();
                    this.messages = this.messages.filter(m => m.id.toLowerCase() !== msgIdLower);
                });
            });
        }
    }

    joinRoom = (roomId: string) => {
        const roomIdLower = roomId.toLowerCase();
        if (this.hubConnection?.state === 'Connected' && !this.connectedRooms.has(roomIdLower)) {
            this.hubConnection.invoke('JoinRoom', roomIdLower)
                .then(() => runInAction(() => this.connectedRooms.add(roomIdLower)))
                .catch(err => console.log(err));
        }
    }

    leaveRoom = (roomId: string) => {
        const roomIdLower = roomId.toLowerCase();
        if (this.hubConnection?.state === 'Connected' && this.connectedRooms.has(roomIdLower)) {
            this.hubConnection.invoke('LeaveRoom', roomIdLower)
                .then(() => runInAction(() => this.connectedRooms.delete(roomIdLower)))
                .catch(err => console.log(err));
        }
    }

    stopHubConnection = () => {
        this.hubConnection?.stop().catch(error => console.log('Error stopping connection: ', error));
        this.hubConnection = null;
        this.connectedRooms.clear();
        this.activeRoomId = null;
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
                senderId: store.userStore.user?.id || "00000000-0000-0000-0000-000000000000",
                content, 
                type: type === 'Text' ? 0 : type === 'System' ? 1 : 2,
                photoUrl 
            });
            runInAction(() => this.messageUpdateTracker++);
        } catch (error) {
            console.log(error);
        }
    }
}
