import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import agent from '../api/agent';

export function useAdmin() {
    const queryClient = useQueryClient();

    const usersQuery = useQuery({
        queryKey: ['users'],
        queryFn: () => agent.Users.getAll(),
    });

    const specializationsQuery = useQuery({
        queryKey: ['specializations'],
        queryFn: () => agent.DoctorSpecializations.getAll(),
    });

    const deleteUserMutation = useMutation({
        mutationFn: (id: string) => agent.Users.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] })
    });

    const createSpecializationMutation = useMutation({
        mutationFn: (spec: any) => agent.DoctorSpecializations.create(spec),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['specializations'] })
    });

    const createAdminMutation = useMutation({
        mutationFn: (dto: any) => agent.Admin.createAdmin(dto),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] })
    });

    const deleteSpecializationMutation = useMutation({
        mutationFn: (id: string) => agent.DoctorSpecializations.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['specializations'] })
    });

    const approveDoctorMutation = useMutation({
        mutationFn: (id: string) => agent.Admin.approveDoctor(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] })
    });

    const assignDoctorSpecializationsMutation = useMutation({
        mutationFn: ({ doctorId, dto }: { doctorId: string, dto: { specializationIds: string[] } }) => agent.Doctors.assignSpecializations(doctorId, dto),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] })
    });

    return {
        usersQuery,
        specializationsQuery,
        deleteUserMutation,
        createSpecializationMutation,
        deleteSpecializationMutation,
        createAdminMutation,
        approveDoctorMutation,
        assignDoctorSpecializationsMutation
    };
}
