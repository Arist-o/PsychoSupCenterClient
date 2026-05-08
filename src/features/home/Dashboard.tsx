import { useAuth } from '../../lib/hooks/useAuth';
import PatientDashboard from '../appointments/PatientDashboard';
import DoctorDashboard from '../appointments/DoctorDashboard';
import { CircularProgress } from '@mui/material';

export default function Dashboard() {
    const { userQuery } = useAuth();
    
    if (userQuery.isLoading) return <CircularProgress />;

    const role = userQuery.data?.role?.toLowerCase();

    if (role === 'doctor') {
        return <DoctorDashboard />;
    }

    return <PatientDashboard />;
}
