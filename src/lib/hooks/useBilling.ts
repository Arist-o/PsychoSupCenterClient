import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import agent from '../api/agent';

export function useBilling(patientProfileId?: string) {
    const queryClient = useQueryClient();

    const patientBillingsQuery = useQuery({
        queryKey: ['billings', 'patient', patientProfileId],
        queryFn: () => agent.Billing.getByPatientId(patientProfileId!),
        enabled: !!patientProfileId,
    });

    const payBillingMutation = useMutation({
        mutationFn: ({ billingId, paymentMethod }: { billingId: string, paymentMethod: number }) => 
            agent.Billing.pay(billingId, paymentMethod),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['billings'] });
            queryClient.invalidateQueries({ queryKey: ['appointments'] });
            queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
        }
    });

    return {
        patientBillingsQuery,
        payBillingMutation
    };
}