import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import agent from '../api/agent';

export function useBilling(patientProfileId?: string) {
    const queryClient = useQueryClient();

    const patientBillingQuery = useQuery({
        queryKey: ['billing', patientProfileId],
        queryFn: () => agent.Billing.getByPatientId(patientProfileId!),
        enabled: !!patientProfileId,
    });

    const refundMutation = useMutation({
        mutationFn: (id: string) => agent.Billing.refund(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['billing'] })
    });

    return {
        patientBillingQuery,
        refundMutation
    };
}

export function useReviews(doctorProfileId?: string) {
    const queryClient = useQueryClient();

    const doctorReviewsQuery = useQuery({
        queryKey: ['reviews', doctorProfileId],
        queryFn: () => agent.Reviews.getByDoctorId(doctorProfileId!),
        enabled: !!doctorProfileId,
    });

    const createReviewMutation = useMutation({
        mutationFn: (review: any) => agent.Reviews.create(review),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reviews'] })
    });

    return {
        doctorReviewsQuery,
        createReviewMutation
    };
}
