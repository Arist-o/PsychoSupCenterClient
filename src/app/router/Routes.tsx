import { createBrowserRouter, Navigate, RouteObject } from "react-router";
import App from "../layout/App";
import LoginForm from "../../features/account/LoginForm";
import RegisterForm from "../../features/account/RegisterForm";
import AdminLayout from "../layout/AdminLayout";
import DoctorsCatalog from "../../features/profiles/DoctorsCatalog";
import DoctorProfile from "../../features/profiles/DoctorProfile";
import ProfileSettings from "../../features/profiles/ProfileSettings";
import Dashboard from "../../features/home/Dashboard";
import ChatScreen from "../../features/chat/ChatScreen";
import PsychTestsPage from "../../features/tests/PsychTestsPage";
import AdminUsers from "../../features/admin/AdminUsers";
import AdminSpecializations from "../../features/admin/AdminSpecializations";
import AdminBilling from "../../features/admin/AdminBilling";
import AdminDashboard from "../../features/admin/AdminDashboard";
import AdminAppointments from "../../features/admin/AdminAppointments";
import RequireAuth from "./RequireAuth";

export const routes: RouteObject[] = [
    {
        path: '/',
        element: <App />,
        children: [
            { path: '', element: <Navigate replace to='dashboard' /> },
            { path: 'login', element: <LoginForm /> },
            { path: 'register', element: <RegisterForm /> },
            {
                element: <RequireAuth />,
                children: [
                    { path: 'dashboard', element: <Dashboard /> },
                    { path: 'doctors', element: <DoctorsCatalog /> },
                    { path: 'doctors/:id', element: <DoctorProfile /> },
                    { path: 'chat', element: <ChatScreen /> },
                    { path: 'tests', element: <PsychTestsPage /> },
                    { path: 'profile', element: <ProfileSettings /> },
                    { 
                        path: 'admin', 
                        element: <AdminLayout />,
                        children: [
                            { path: '', element: <Navigate replace to='analytics' /> },
                            { path: 'analytics', element: <AdminDashboard /> },
                            { path: 'users', element: <AdminUsers /> },
                            { path: 'doctors', element: <AdminUsers filterRole="Doctor" /> },
                            { path: 'patients', element: <AdminUsers filterRole="Patient" /> },
                            { path: 'appointments', element: <AdminAppointments /> },
                            { path: 'specializations', element: <AdminSpecializations /> },
                            { path: 'billing', element: <AdminBilling /> },
                        ]
                    },
                ]
            },
            { path: '*', element: <Navigate replace to='/login' /> },
        ]
    }
]

export const router = createBrowserRouter(routes);
