import { Navigate, Outlet, useLocation } from "react-router";
import { useStore } from "../../lib/stores/store";

export default function RequireAuth() {
    const { commonStore } = useStore();
    const location = useLocation();

    if (!commonStore.token) {
        return <Navigate to='/login' state={{ from: location }} />;
    }

    return <Outlet />;
}
