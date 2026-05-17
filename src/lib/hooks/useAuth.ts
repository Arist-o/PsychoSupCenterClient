import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import agent from '../api/agent';
import { useStore } from '../stores/store';
import { useNavigate } from 'react-router';
import { AuthResponseDto } from '../api/types';
import { toast } from 'react-toastify';

export function useAuth() {
    const { commonStore, userStore } = useStore();
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const handleAuthSuccess = (data: AuthResponseDto) => {
        // Backend returns AuthResponseDto
        const token = data.accessToken;
        
        if (!token) {
            toast.info('Акаунт створено. Очікуйте підтвердження адміністратором.');
            navigate('/login');
            return;
        }

        const user = {
            id: data.userId,
            email: data.email,
            firstName: data.firstName,
            lastName: data.lastName,
            role: data.role,
            doctorProfileId: data.doctorProfileId,
            patientProfileId: data.patientProfileId
        };

        if (token) {
            commonStore.setToken(token);
        }
        
        userStore.setUser(user);
        queryClient.setQueryData(['user'], user);

        if (user.role.toLowerCase() === 'admin') {
            navigate('/admin/analytics');
        } else {
            navigate('/dashboard');
        }
    };

    const loginMutation = useMutation({
        mutationFn: (creds: any) => agent.Users.login(creds),
        onSuccess: handleAuthSuccess
    });

    const registerMutation = useMutation({
        mutationFn: (creds: any) => agent.Users.register(creds),
        onSuccess: handleAuthSuccess
    });

    const logout = () => {
        commonStore.setToken(null);
        userStore.setUser(null);
        queryClient.removeQueries();
        navigate('/');
    };

    const userQuery = useQuery({
        queryKey: ['user'],
        queryFn: async () => {
            if (!commonStore.token || commonStore.token === 'undefined') {
                commonStore.setToken(null);
                throw new Error("No token");
            }
            
            const tokenParts = commonStore.token.split('.');
            if (tokenParts.length !== 3) {
                commonStore.setToken(null);
                throw new Error("Invalid token format");
            }

            // Decode the JWT payload to extract the User ID
            const payload = JSON.parse(atob(tokenParts[1]));
            const userId = payload.nameid || payload.sub || payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] || payload.Id || payload.id;
            
            if (!userId) {
                commonStore.setToken(null);
                throw new Error("User ID not found in token");
            }
            
            const user = await agent.Users.getById(userId);
            userStore.setUser(user);
            return user;
        }, 
        enabled: !!commonStore.token && commonStore.token !== 'undefined',
        retry: false
    });

    return {
        loginMutation,
        registerMutation,
        logout,
        userQuery
    };
}
