import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import agent from '../api/agent';

export function useAppointments(patientProfileId?: string, doctorProfileId?: string) {
    const queryClient = useQueryClient();

    const patientAppointmentsQuery = useQuery({
        queryKey: ['appointments', 'patient', patientProfileId],
        queryFn: () => agent.Appointments.getByPatientId(patientProfileId!),
        enabled: !!patientProfileId,
        refetchInterval: 15000,
    });

    const doctorAppointmentsQuery = useQuery({
        queryKey: ['appointments', 'doctor', doctorProfileId],
        queryFn: () => agent.Appointments.getByDoctorId(doctorProfileId!),
        enabled: !!doctorProfileId,
        refetchInterval: 15000,
    });

    const createAppointmentMutation = useMutation({
        mutationFn: (appointment: any) => agent.Appointments.create(appointment),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['appointments'] });
        }
    });

    const cancelAppointmentMutation = useMutation({
        mutationFn: (id: string) => agent.Appointments.cancel(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['appointments'] });
        }
    });

    const allAppointmentsQuery = useQuery({
        queryKey: ['appointments', 'all'],
        queryFn: () => agent.Appointments.getAll(),
        enabled: !!queryClient.getQueryData(['user']) && (queryClient.getQueryData(['user']) as any).role === 'Admin',
    });

    return {
        patientAppointmentsQuery,
        doctorAppointmentsQuery,
        allAppointmentsQuery,
        createAppointmentMutation,
        cancelAppointmentMutation
    };
}

export function useDoctorServices(doctorProfileId: string) {
    const servicesQuery = useQuery({
        queryKey: ['services', doctorProfileId],
        queryFn: () => agent.DoctorServices.getByDoctorId(doctorProfileId),
        enabled: !!doctorProfileId,
    });

    return { servicesQuery };
}

export function useDoctorAvailabilities(doctorProfileId: string) {
    const availabilitiesQuery = useQuery({
        queryKey: ['availabilities', doctorProfileId],
        queryFn: () => agent.DoctorAvailabilities.getByDoctorId(doctorProfileId),
        enabled: !!doctorProfileId,
    });

    return { availabilitiesQuery };
}
