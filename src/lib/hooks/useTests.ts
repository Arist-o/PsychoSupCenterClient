import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import agent from '../api/agent';

export function useTests(patientProfileId?: string) {
    const queryClient = useQueryClient();

    const allTestsQuery = useQuery({
        queryKey: ['tests', 'all'],
        queryFn: () => agent.PsychologicalTests.getAll(),
    });

    const patientTestsQuery = useQuery({
        queryKey: ['tests', 'patient', patientProfileId],
        queryFn: () => agent.PsychologicalTests.getByPatientId(patientProfileId!),
        enabled: !!patientProfileId,
    });

    const createTestMutation = useMutation({
        mutationFn: (testResult: any) => agent.PsychologicalTests.create(testResult),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tests'] });
        }
    });

    return {
        allTestsQuery,
        patientTestsQuery,
        createTestMutation
    };
}
