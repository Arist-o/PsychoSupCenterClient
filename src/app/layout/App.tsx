import { Outlet, useLocation } from "react-router";
import { Container, CssBaseline, ThemeProvider, createTheme, Box } from "@mui/material";
import { ToastContainer } from "react-toastify";
import { observer } from "mobx-react-lite";
import { useStore } from "../../lib/stores/store";
import { useEffect } from "react";
import { useAuth } from "../../lib/hooks/useAuth";
import TopHeader from "./TopHeader";
import agent from "../../lib/api/agent";

const theme = createTheme({
    palette: {
        background: {
            default: '#F9F9FB'
        }
    }
});

function App() {
    const location = useLocation();
    const { commonStore, chatStore } = useStore();
    const { userQuery } = useAuth();

    useEffect(() => {
        if (!commonStore.token) {
            commonStore.setAppLoaded();
        }
    }, [commonStore, commonStore.token]);

    useEffect(() => {
        if (commonStore.token && !userQuery.isLoading) {
            commonStore.setAppLoaded();
        }
    }, [userQuery.isLoading, commonStore, commonStore.token]);

    useEffect(() => {
        if (commonStore.token && userQuery.data) {
            chatStore.createHubConnection();
            
            // Wait slightly for connection to establish, then join all rooms for global notifications
            setTimeout(() => {
                agent.Chat.getMyRooms().then(rooms => {
                    rooms.forEach(room => chatStore.joinRoom(room.id));
                }).catch(err => console.log(err));
            }, 1000);
        } else if (!commonStore.token) {
            chatStore.stopHubConnection();
        }
    }, [commonStore.token, userQuery.data, chatStore]);

    if (!commonStore.appLoaded) return <div>Loading...</div>


    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <ToastContainer position="bottom-right" hideProgressBar theme="colored" />
            {location.pathname === '/login' || location.pathname === '/register' ? (
                <Outlet />
            ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
                    <TopHeader />
                    <Container maxWidth="xl" sx={{ mt: 4, flex: 1 }}>
                        <Outlet />
                    </Container>
                </Box>
            )}
        </ThemeProvider>
    );
}

export default observer(App);
