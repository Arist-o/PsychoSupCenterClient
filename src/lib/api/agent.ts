import axios, { AxiosError, AxiosResponse } from 'axios';
import { toast } from 'react-toastify';
import { router } from '../../app/router/Routes';
import { store } from '../stores/store';
import { 
    AppointmentResponseDto, CreateAppointmentDto, UpdateAppointmentDto,
    BillingResponseDto, PaymentStatus,
    ChatRoomResponseDto, ChatMessageResponseDto, CreateChatRoomDto,
    DoctorAvailabilityResponseDto, CreateDoctorAvailabilityDto, UpdateDoctorAvailabilityDto,
    DoctorCertificateResponseDto, CreateDoctorCertificateDto, UpdateDoctorCertificateDto,
    DoctorServiceResponseDto, CreateDoctorServiceDto, UpdateDoctorServiceDto,
    DoctorSpecializationResponseDto, CreateDoctorSpecializationDto, AssignSpecializationDto,
    DoctorProfileResponseDto, CreateDoctorProfileDto, UpdateDoctorProfileDto, DoctorStatus,
    PatientProfileResponseDto, CreatePatientProfileDto, UpdatePatientProfileDto,
    PsychologicalTestResponseDto, CreatePsychologicalTestDto, UpdatePsychologicalTestDto,
    ReviewResponseDto, CreateReviewDto, UpdateReviewDto,
    AuthResponseDto, LoginUserCommand, RegisterUserCommand, RefreshTokenCommand, LogoutUserCommand,
    UserResponseDto, ChangePasswordDto, UpdateUserDto
} from './types';

axios.defaults.baseURL = (import.meta as any).env.VITE_API_URL || 'http://localhost:5162/api/';

const responseBody = <T>(response: AxiosResponse<T>) => response.data;

axios.interceptors.request.use(config => {
    const token = store.commonStore.token;
    if (token && config.headers) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

const extractErrorMessage = (data: any): string[] => {
    if (!data) return ['An unknown error occurred'];
    
    // 1. FluentValidation/ModelState errors (data.errors)
    if (data.errors) {
        const modalStateErrors = [];
        for (const key in data.errors) {
            if (data.errors[key]) {
                modalStateErrors.push(data.errors[key]);
            }
        }
        return modalStateErrors.flat() as string[];
    }

    // 2. ProblemDetails (data.detail) or custom data.message
    if (data.detail) return [data.detail];
    if (data.message) return [data.message];
    if (data.title) return [data.title];

    // 3. Simple string response
    if (typeof data === 'string') return [data];

    return ['An error occurred while processing your request'];
};

axios.interceptors.response.use(response => {
    return response;
}, (error: AxiosError) => {
    if (!error.response) {
        toast.error('Network error - make sure the backend API is running!');
        return Promise.reject(error);
    }
    const { data, status } = error.response as AxiosResponse;
    
    const errorMessages = extractErrorMessage(data);

    switch (status) {
        case 400:
            errorMessages.forEach(err => toast.error(err));
            if (data?.errors) throw errorMessages; // Re-throw for form handling
            break;
        case 401:
            toast.error('Session expired. Please login again.');
            store.commonStore.setToken(null);
            store.userStore.setUser(null);
            router.navigate('/login');
            break;
        case 403:
            toast.error('Access denied - you do not have permission.');
            break;
        case 404:
            toast.error(errorMessages[0] || 'Resource not found');
            break;
        case 500:
            toast.error('Server error - please contact support.');
            break;
        default:
            errorMessages.forEach(err => toast.error(err));
    }
    return Promise.reject(error);
});

const stripSlash = (url: string) => url.startsWith('/') ? url.substring(1) : url;

const requests = {
    get: <T>(url: string, params?: URLSearchParams) => axios.get<T>(stripSlash(url), { params }).then(responseBody),
    post: <T>(url: string, body: {}) => axios.post<T>(stripSlash(url), body).then(responseBody),
    put: <T>(url: string, body: {}) => axios.put<T>(stripSlash(url), body).then(responseBody),
    del: <T>(url: string) => axios.delete<T>(stripSlash(url)).then(responseBody),
    patch: <T>(url: string, body: {}) => axios.patch<T>(stripSlash(url), body).then(responseBody),
    postForm: <T>(url: string, data: Record<string, any>) => {
        let formData = new FormData();
        for (const key in data) {
            if (data[key] instanceof Blob || data[key] instanceof File) {
                formData.append(key, data[key]);
            } else {
                formData.append(key, data[key].toString());
            }
        }
        return axios.post<T>(stripSlash(url), formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        }).then(responseBody);
    }
}

const Appointments = {
    getAll: (page = 1, pageSize = 100) => requests.get<AppointmentResponseDto[]>(`/Appointments?page=${page}&pageSize=${pageSize}`),
    getById: (id: string) => requests.get<AppointmentResponseDto>(`/Appointments/${id}`),
    getByDoctorId: (doctorProfileId: string) => requests.get<AppointmentResponseDto[]>(`/Appointments/by-doctor/${doctorProfileId}`),
    getByPatientId: (patientProfileId: string) => requests.get<AppointmentResponseDto[]>(`/Appointments/by-patient/${patientProfileId}`),
    create: (appointment: CreateAppointmentDto) => requests.post<AppointmentResponseDto>('/Appointments', appointment),
    update: (id: string, appointment: UpdateAppointmentDto) => requests.put<AppointmentResponseDto>(`/Appointments/${id}`, appointment),
    delete: (id: string) => requests.del<boolean>(`/Appointments/${id}`),
    cancel: (id: string) => requests.patch<boolean>(`/Appointments/${id}/cancel`, {})
}

const Billing = {
    getAll: () => requests.get<BillingResponseDto[]>('/Billing'),
    getById: (id: string) => requests.get<BillingResponseDto>(`/Billing/${id}`),
    getByAppointmentId: (appointmentId: string) => requests.get<BillingResponseDto>(`/Billing/by-appointment/${appointmentId}`),
    getByPatientId: (patientProfileId: string) => requests.get<BillingResponseDto[]>(`/Billing/by-patient/${patientProfileId}`),
    updatePaymentStatus: (id: string, status: PaymentStatus) => requests.put<BillingResponseDto>(`/Billing/${id}/status`, status),
    refund: (id: string) => requests.post<BillingResponseDto>(`/Billing/${id}/refund`, {}),
    pay: (id: string, paymentMethod: number) => requests.post<BillingResponseDto>(`/Billing/${id}/pay`, { billingId: id, paymentMethod })
}

const Chat = {
    getRoomById: (id: string) => requests.get<ChatRoomResponseDto>(`/Chat/rooms/${id}`),
    getMyRooms: () => requests.get<ChatRoomResponseDto[]>('/Chat/rooms/my'),
    createRoom: (room: CreateChatRoomDto) => requests.post<ChatRoomResponseDto>('/Chat/rooms', room),
    deleteRoom: (id: string) => requests.del<boolean>(`/Chat/rooms/${id}`),
    getMessages: (roomId: string, page = 1, pageSize = 50) => 
        requests.get<ChatMessageResponseDto[]>(`/Chat/rooms/${roomId}/messages?page=${page}&pageSize=${pageSize}`),
    MarkAsRead: (roomId: string) => requests.post<boolean>(`/Chat/rooms/${roomId}/read`, {})
}

const DoctorAvailabilities = {
    getById: (id: string) => requests.get<DoctorAvailabilityResponseDto>(`/DoctorAvailabilities/${id}`),
    getByDoctorId: (doctorProfileId: string) => requests.get<DoctorAvailabilityResponseDto[]>(`/DoctorAvailabilities/by-doctor/${doctorProfileId}`),
    create: (availability: CreateDoctorAvailabilityDto) => requests.post<DoctorAvailabilityResponseDto>('/DoctorAvailabilities', availability),
    update: (id: string, availability: UpdateDoctorAvailabilityDto) => requests.put<DoctorAvailabilityResponseDto>(`/DoctorAvailabilities/${id}`, availability),
    delete: (id: string) => requests.del<boolean>(`/DoctorAvailabilities/${id}`),
    getAvailableSlots: (doctorProfileId: string, date: string, durationMinutes = 60) => 
        requests.get<string[]>(`/DoctorAvailabilities/slots/${doctorProfileId}?date=${date}&durationMinutes=${durationMinutes}`)
}

const DoctorCertificates = {
    getByDoctorId: (doctorProfileId: string) => requests.get<DoctorCertificateResponseDto[]>(`/DoctorCertificates/by-doctor/${doctorProfileId}`),
    getById: (id: string) => requests.get<DoctorCertificateResponseDto>(`/DoctorCertificates/${id}`),
    add: (certificate: CreateDoctorCertificateDto) => requests.post<DoctorCertificateResponseDto>('/DoctorCertificates', certificate),
    upload: (doctorProfileId: string, name: string, issuer: string, date: string, file: File) => 
        requests.postForm<DoctorCertificateResponseDto>('/DoctorCertificates/upload', {
            doctorProfileId,
            name,
            issuingOrganization: issuer,
            issueDate: date,
            File: file
        }),
    update: (id: string, certificate: UpdateDoctorCertificateDto) => requests.put<DoctorCertificateResponseDto>(`/DoctorCertificates/${id}`, certificate),
    remove: (id: string) => requests.del<boolean>(`/DoctorCertificates/${id}`)
}

const DoctorServices = {
    getAllActive: (page = 1, pageSize = 50) => requests.get<DoctorServiceResponseDto[]>(`/DoctorServices/active?page=${page}&pageSize=${pageSize}`),
    getById: (id: string) => requests.get<DoctorServiceResponseDto>(`/DoctorServices/${id}`),
    getByDoctorId: (doctorProfileId: string) => requests.get<DoctorServiceResponseDto[]>(`/DoctorServices/by-doctor/${doctorProfileId}`),
    create: (doctorProfileId: string, service: CreateDoctorServiceDto) => 
        requests.post<DoctorServiceResponseDto>(`/DoctorServices?doctorProfileId=${doctorProfileId}`, service),
    update: (id: string, service: UpdateDoctorServiceDto) => requests.put<DoctorServiceResponseDto>(`/DoctorServices/${id}`, service),
    delete: (id: string) => requests.del<boolean>(`/DoctorServices/${id}`)
}

const DoctorSpecializations = {
    getAll: () => requests.get<DoctorSpecializationResponseDto[]>('/DoctorSpecializations'),
    getById: (id: string) => requests.get<DoctorSpecializationResponseDto>(`/DoctorSpecializations/${id}`),
    create: (specialization: CreateDoctorSpecializationDto) => requests.post<DoctorSpecializationResponseDto>('/DoctorSpecializations', specialization),
    delete: (id: string) => requests.del<boolean>(`/DoctorSpecializations/${id}`),
    assignToDoctor: (dto: AssignSpecializationDto) => requests.post<boolean>('/DoctorSpecializations/assign', dto)
}

const Doctors = {
    getAll: (params?: URLSearchParams) => requests.get<DoctorProfileResponseDto[]>('/Doctors', params),
    getById: (id: string) => requests.get<DoctorProfileResponseDto>(`/Doctors/${id}`),
    getBySpecialization: (params?: URLSearchParams) => requests.get<DoctorProfileResponseDto[]>('/Doctors/by-specialization', params),
    create: (userId: string, profile: CreateDoctorProfileDto) => requests.post<DoctorProfileResponseDto>(`/Doctors/${userId}`, profile),
    update: (id: string, profile: UpdateDoctorProfileDto) => requests.put<DoctorProfileResponseDto>(`/Doctors/${id}`, profile),
    changeStatus: (id: string, status: DoctorStatus) => requests.patch<DoctorProfileResponseDto>(`/Doctors/${id}/status`, status),
    assignSpecializations: (id: string, dto: { specializationIds: string[] }) => requests.post<boolean>(`/Doctors/${id}/specializations`, dto),
    delete: (id: string) => requests.del<boolean>(`/Doctors/${id}`)
}

const Patients = {
    getAll: (params?: URLSearchParams) => requests.get<PatientProfileResponseDto[]>('/Patients', params),
    getById: (id: string) => requests.get<PatientProfileResponseDto>(`/Patients/${id}`),
    create: (userId: string, profile: CreatePatientProfileDto) => requests.post<PatientProfileResponseDto>(`/Patients/${userId}`, profile),
    update: (id: string, profile: UpdatePatientProfileDto) => requests.put<PatientProfileResponseDto>(`/Patients/${id}`, profile),
    delete: (id: string) => requests.del<boolean>(`/Patients/${id}`)
}

const PsychologicalTests = {
    getAll: (page = 1, pageSize = 20) => requests.get<PsychologicalTestResponseDto[]>(`/PsychologicalTests?page=${page}&pageSize=${pageSize}`),
    getById: (id: string) => requests.get<PsychologicalTestResponseDto>(`/PsychologicalTests/${id}`),
    getByPatientId: (patientProfileId: string) => requests.get<PsychologicalTestResponseDto[]>(`/PsychologicalTests/by-patient/${patientProfileId}`),
    create: (test: CreatePsychologicalTestDto) => requests.post<PsychologicalTestResponseDto>('/PsychologicalTests', test),
    update: (id: string, test: UpdatePsychologicalTestDto) => requests.put<PsychologicalTestResponseDto>(`/PsychologicalTests/${id}`, test),
    delete: (id: string) => requests.del<boolean>(`/PsychologicalTests/${id}`)
}

const Reviews = {
    getById: (id: string) => requests.get<ReviewResponseDto>(`/Reviews/${id}`),
    getByDoctorId: (doctorProfileId: string) => requests.get<ReviewResponseDto[]>(`/Reviews/by-doctor/${doctorProfileId}`),
    getByPatientId: (patientProfileId: string) => requests.get<ReviewResponseDto[]>(`/Reviews/by-patient/${patientProfileId}`),
    create: (review: CreateReviewDto) => requests.post<ReviewResponseDto>('/Reviews', review),
    update: (id: string, review: UpdateReviewDto) => requests.put<ReviewResponseDto>(`/Reviews/${id}`, review),
    delete: (id: string) => requests.del<boolean>(`/Reviews/${id}`)
}

const Users = {
    register: (user: RegisterUserCommand) => requests.post<AuthResponseDto>('/Users/register', user),
    login: (user: LoginUserCommand) => requests.post<AuthResponseDto>('/Users/login', user),
    refreshToken: (tokenCommand: RefreshTokenCommand) => requests.post<AuthResponseDto>('/Users/refresh-token', tokenCommand),
    logout: (logoutCommand: LogoutUserCommand) => requests.post<boolean>('/Users/logout', logoutCommand),
    changePassword: (id: string, dto: ChangePasswordDto) => requests.put<boolean>(`/Users/${id}/change-password`, dto),
    update: (id: string, user: UpdateUserDto) => requests.put<UserResponseDto>(`/Users/${id}`, user),
    delete: (id: string) => requests.del<boolean>(`/Users/${id}`),
    getAll: (params?: URLSearchParams) => requests.get<UserResponseDto[]>('/Users', params),
    getById: (id: string) => requests.get<UserResponseDto>(`/Users/${id}`),
    uploadPhoto: (id: string, file: Blob) => requests.postForm<string>(`/Users/${id}/photo`, { File: file })
}

const Admin = {
    getDashboardStats: () => requests.get<any>('/Admin/dashboard-stats'),
    createAdmin: (dto: any) => requests.post<UserResponseDto>('/Admin/create-admin', dto),
    approveDoctor: (id: string) => requests.put<boolean>(`/Admin/approve-doctor/${id}`, {})
}

const agent = {
    Admin,
    Appointments,
    Billing,
    Chat,
    DoctorAvailabilities,
    DoctorCertificates,
    DoctorServices,
    DoctorSpecializations,
    Doctors,
    Patients,
    PsychologicalTests,
    Reviews,
    Users
}

export default agent;
