export interface User {
    id: string;
    userName: string;
    email: string;
    token?: string;
    refreshToken?: string;
    role?: string;
    photoUrl?: string;
    firstName?: string;
    lastName?: string;
    age?: number;
    patientProfileId?: string;
    doctorProfileId?: string;
}

export interface AuthResponseDto {
    accessToken: string;
    refreshToken: string;
    userId: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    doctorProfileId?: string;
    patientProfileId?: string;
}

export interface UserResponseDto extends User {}

export interface RegisterUserCommand {
    email: string;
    password: string;
    role: string;
    firstName: string;
    lastName: string;
    age: number;
    patientType?: number;
    phoneNumber?: string;
}

export interface LoginUserCommand {
    email: string;
    password: string;
}

export interface RefreshTokenCommand {
    token: string;
    refreshToken: string;
}

export interface LogoutUserCommand {
    refreshToken: string;
}

export interface ChangePasswordDto {
    oldPassword: string;
    newPassword: string;
}

export interface UpdateUserDto {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
}

export interface AppointmentResponseDto {
    id: string;
    startTime: string;
    endTime: string;
    status: string;
    patientProfileId: string;
    doctorProfileId: string;
    doctorName?: string;
    patientName?: string;
    serviceName?: string;
    price?: number;
}

export interface CreateAppointmentDto {
    startTime: string;
    endTime: string;
    patientProfileId: string;
    doctorProfileId: string;
    doctorServiceId: string;
    notes?: string;
}

export interface UpdateAppointmentDto {
    startTime: string;
    endTime: string;
    status: string;
}

export interface BillingResponseDto {
    id: string;
    appointmentId: string;
    patientProfileId: string;
    amount: number;
    currency: string;
    paymentStatus: string;
    createdAt: string;
}

export interface CreateChatRoomDto {
    name: string;
    participantIds: string[];
}

export interface ChatRoomResponseDto {
    id: string;
    name: string;
    participants: UserResponseDto[];
    lastMessage?: ChatMessageResponseDto;
}

export interface ChatMessageResponseDto {
    id: string;
    roomId: string;
    senderId: string;
    senderName: string;
    content: string;
    sentAt: string;
}

export interface DoctorAvailabilityResponseDto {
    id: string;
    doctorProfileId: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    isAvailable: boolean;
}

export interface CreateDoctorAvailabilityDto {
    doctorProfileId: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
}

export interface UpdateDoctorAvailabilityDto {
    startTime: string;
    endTime: string;
    isAvailable: boolean;
}

export interface DoctorCertificateResponseDto {
    id: string;
    doctorProfileId: string;
    name: string;
    issuingOrganization: string;
    issueDate: string;
    expiryDate?: string;
    certificateUrl?: string;
}

export interface CreateDoctorCertificateDto {
    doctorProfileId: string;
    name: string;
    issuingOrganization: string;
    issueDate: string;
    expiryDate?: string;
}

export interface UpdateDoctorCertificateDto {
    name: string;
    issuingOrganization: string;
    issueDate: string;
    expiryDate?: string;
}

export interface DoctorServiceResponseDto {
    id: string;
    doctorProfileId: string;
    serviceName: string;
    description: string;
    price: number;
    durationMinutes: number;
    isActive: boolean;
}

export interface CreateDoctorServiceDto {
    serviceName: string;
    description: string;
    price: number;
    durationMinutes: number;
}

export interface UpdateDoctorServiceDto {
    serviceName: string;
    description: string;
    price: number;
    durationMinutes: number;
    isActive: boolean;
}

export interface DoctorSpecializationResponseDto {
    id: string;
    name: string;
    description: string;
}

export interface CreateDoctorSpecializationDto {
    name: string;
}

export interface AssignSpecializationDto {
    doctorProfileId: string;
    name: string;
}

export interface AssignSpecializationsDto {
    specializationIds: string[];
}

export interface DoctorProfileResponseDto {
    id: string;
    userId: string;
    firstName: string;
    lastName: string;
    email: string;
    age: number;
    bio: string;
    status: string;
    averageRating: number;
    photoUrl?: string;
    specializations: DoctorSpecializationResponseDto[];
    services: DoctorServiceResponseDto[];
}

export interface CreateDoctorProfileDto {
    firstName: string;
    lastName: string;
    bio: string;
}

export interface UpdateDoctorProfileDto {
    firstName: string;
    lastName: string;
    bio: string;
}

export interface PatientProfileResponseDto {
    id: string;
    userId: string;
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    patientType: number;
}

export interface CreatePatientProfileDto {
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    patientType: number;
}

export interface UpdatePatientProfileDto {
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    patientType: number;
}

export interface PsychologicalTestResponseDto {
    id: string;
    appointmentId: string;
    testType: string;
    resultJson?: string;
    scoreTotal: number;
    takenAt: string;
}

export interface CreatePsychologicalTestDto {
    appointmentId: string;
    testType: string;
    resultJson: string;
    scoreTotal: number;
}

export interface UpdatePsychologicalTestDto {
    name: string;
    description: string;
}

export interface ReviewResponseDto {
    id: string;
    doctorProfileId: string;
    patientProfileId: string;
    patientName: string;
    rating: number;
    comment: string;
    appointmentId?: string;
    isAnonymous: boolean;
    createdAt: string;
}

export interface CreateReviewDto {
    doctorProfileId: string;
    patientProfileId: string;
    rating: number;
    comment: string;
    appointmentId?: string;
    isAnonymous?: boolean;
}

export interface UpdateReviewDto {
    rating: number;
    comment: string;
}

export enum PatientType {
    Standard = 0,
    Military = 1,
    Child = 2
}

export enum DoctorStatus {
    Active = 0,
    Inactive = 1,
    Suspended = 2
}

export enum PaymentStatus {
    Pending = 0,
    Paid = 1,
    Failed = 2,
    Refunded = 3
}
