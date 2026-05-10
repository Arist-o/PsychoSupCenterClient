import { Box, Typography, Avatar, Rating, Divider, CircularProgress } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import agent from '../../lib/api/agent';

export default function ReviewList({ doctorProfileId }: { doctorProfileId: string }) {
    const { data: reviews, isLoading } = useQuery({
        queryKey: ['reviews', doctorProfileId],
        queryFn: () => agent.Reviews.getByDoctorId(doctorProfileId),
        enabled: !!doctorProfileId
    });

    if (isLoading) return <CircularProgress size={24} />;

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>Patient Reviews</Typography>
            {(reviews || []).length === 0 && (
                <Typography color="text.secondary">No reviews yet for this doctor.</Typography>
            )}
            {(reviews || []).map((review, index) => (
                <Box key={review.id}>
                    <Box sx={{ display: 'flex', gap: 2, mb: 1 }}>
                        <Avatar sx={{ bgcolor: 'primary.light' }}>{review.patientName?.[0]}</Avatar>
                        <Box>
                            <Typography variant="body1" sx={{ fontWeight: 700 }}>{review.patientName}</Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Rating value={review.rating} readOnly size="small" />
                                <Typography variant="caption" color="text.secondary">
                                    {new Date(review.createdAt).toLocaleDateString()}
                                </Typography>
                            </Box>
                        </Box>
                    </Box>
                    <Typography variant="body2" sx={{ pl: 7 }}>
                        {review.comment}
                    </Typography>
                    {index < (reviews?.length || 0) - 1 && <Divider sx={{ mt: 3 }} />}
                </Box>
            ))}
        </Box>
    );
}
