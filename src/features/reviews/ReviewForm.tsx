import { useState } from 'react';
import { Box, Typography, Rating, TextField, Button, CircularProgress } from '@mui/material';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import agent from '../../lib/api/agent';
import { toast } from 'react-toastify';

export default function ReviewForm({ doctorProfileId, patientProfileId }: { doctorProfileId: string, patientProfileId: string }) {
    const queryClient = useQueryClient();
    const [rating, setRating] = useState<number | null>(5);
    const [comment, setComment] = useState('');

    const createMutation = useMutation({
        mutationFn: (data: any) => agent.Reviews.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['reviews', doctorProfileId] });
            toast.success('Thank you for your review!');
            setComment('');
            setRating(5);
        },
        onError: () => {
            toast.error('Failed to submit review.');
        }
    });

    const handleSubmit = () => {
        if (!rating) {
            toast.error('Please select a rating.');
            return;
        }
        createMutation.mutate({
            doctorProfileId,
            patientProfileId,
            rating,
            comment,
            appointmentId: null
        });
    };

    return (
        <Box sx={{ bgcolor: '#F8F9FA', p: 3, borderRadius: 4, mb: 4 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>Leave a Review</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Share your experience with this doctor to help other patients.
            </Typography>
            
            <Box sx={{ mb: 2 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>Rating</Typography>
                <Rating value={rating} onChange={(_, v) => setRating(v)} size="large" />
            </Box>

            <TextField
                label="Your comment"
                multiline
                rows={3}
                fullWidth
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                sx={{ mb: 2, bgcolor: 'white' }}
            />

            <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={createMutation.isPending || !comment.trim()}
                sx={{ borderRadius: 2 }}
            >
                {createMutation.isPending ? <CircularProgress size={24} color="inherit" /> : 'Submit Review'}
            </Button>
        </Box>
    );
}
