import { useQuery } from '@tanstack/react-query';
import agent from '../api/agent';

export function useDoctors(params?: URLSearchParams) {
    const doctorsQuery = useQuery({
        queryKey: ['doctors', params?.toString()],
        queryFn: () => agent.Doctors.getAll(params),
    });

    return {
        doctorsQuery,
    };
}

export function useDoctor(id: string) {
    const doctorQuery = useQuery({
        queryKey: ['doctors', id],
        queryFn: () => agent.Doctors.getById(id),
        enabled: !!id,
    });

    return {
        doctorQuery,
    };
}

export function useDoctorSpecializations() {
    const specializationsQuery = useQuery({
        queryKey: ['specializations'],
        queryFn: () => agent.DoctorSpecializations.getAll(),
    });

    return {
        specializationsQuery,
    };
}
