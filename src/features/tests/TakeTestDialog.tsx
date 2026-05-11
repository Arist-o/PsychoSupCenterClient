import { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, Box, RadioGroup, FormControlLabel, Radio, LinearProgress, CircularProgress } from '@mui/material';
import { useMutation } from '@tanstack/react-query';
import agent from '../../lib/api/agent';
import { toast } from 'react-toastify';

const phq9Questions = [
    "Little interest or pleasure in doing things",
    "Feeling down, depressed, or hopeless",
    "Trouble falling or staying asleep, or sleeping too much",
    "Feeling tired or having little energy",
    "Poor appetite or overeating",
    "Feeling bad about yourself — or that you are a failure or have let yourself or your family down",
    "Trouble concentrating on things, such as reading the newspaper or watching television",
    "Moving or speaking so slowly that other people could have noticed? Or the opposite — being so fidgety or restless that you have been moving around a lot more than usual",
    "Thoughts that you would be better off dead or of hurting yourself in some way"
];

const options = [
    { value: 0, label: "Not at all" },
    { value: 1, label: "Several days" },
    { value: 2, label: "More than half the days" },
    { value: 3, label: "Nearly every day" }
];

export default function TakeTestDialog({ test, open, onClose, appointmentId, onComplete }: { test: any, open: boolean, onClose: () => void, appointmentId?: string, onComplete: () => void }) {
    const [step, setStep] = useState(0);
    const [answers, setAnswers] = useState<Record<number, number>>({});

    const storageKey = `test_progress_${test?.id || 'default'}`;

    useEffect(() => {
        if (open) {
            const saved = localStorage.getItem(storageKey);
            if (saved) {
                const { step: s, answers: a } = JSON.parse(saved);
                setStep(s);
                setAnswers(a);
            }
        }
    }, [open, storageKey]);

    useEffect(() => {
        if (open && Object.keys(answers).length > 0) {
            localStorage.setItem(storageKey, JSON.stringify({ step, answers }));
        }
    }, [step, answers, open, storageKey]);

    const createTestMutation = useMutation({
        mutationFn: (score: number) => {
            const finalAppointmentId = appointmentId || test.appointmentId;
            if (!finalAppointmentId) {
                toast.error("Appointment ID is missing. Cannot save test.");
                throw new Error("Appointment ID is missing");
            }

            return agent.PsychologicalTests.create({
                appointmentId: finalAppointmentId,
                testType: test.type || "General",
                resultJson: JSON.stringify(answers),
                scoreTotal: score
            });
        },
        onSuccess: () => {
            toast.success("Результати тесту успішно збережено.");
            localStorage.removeItem(storageKey);
            onComplete();
            onClose();
            setStep(0);
            setAnswers({});
        },
        onError: (error: any) => {
            console.error("Test submission error:", error);
            const message = error?.response?.data || "Помилка при збереженні результатів тесту.";
            toast.error(message);
        }
    });

    if (!test) return null;

    const handleNext = () => {
        if (step < phq9Questions.length - 1) {
            setStep(step + 1);
        } else {
            const score = Object.values(answers).reduce((a, b) => a + b, 0);
            createTestMutation.mutate(score);
        }
    };

    const handleBack = () => {
        if (step > 0) setStep(step - 1);
    };

    const progress = ((step + 1) / phq9Questions.length) * 100;

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>{test.name}</Typography>
                <LinearProgress variant="determinate" value={progress} sx={{ mt: 1, mb: 1, height: 8, borderRadius: 4 }} />
                <Typography variant="caption" color="text.secondary">Question {step + 1} of {phq9Questions.length}</Typography>
            </DialogTitle>
            <DialogContent dividers>
                <Typography variant="body1" sx={{ mb: 3, fontWeight: 600, fontSize: '1.1rem' }}>
                    Over the last 2 weeks, how often have you been bothered by:
                    <br /><br />
                    "{phq9Questions[step]}"
                </Typography>
                <RadioGroup
                    value={answers[step] !== undefined ? answers[step] : null}
                    onChange={(e) => setAnswers({ ...answers, [step]: parseInt(e.target.value) })}
                >
                    {options.map((opt) => (
                        <FormControlLabel
                            key={opt.value}
                            value={opt.value}
                            control={<Radio />}
                            label={opt.label}
                            sx={{ mb: 1, p: 1, border: '1px solid', borderColor: 'divider', borderRadius: 2, '&:hover': { bgcolor: '#F8F9FA' } }}
                        />
                    ))}
                </RadioGroup>
            </DialogContent>
            <DialogActions sx={{ p: 3, pt: 2 }}>
                <Button onClick={onClose} disabled={createTestMutation.isPending}>Cancel</Button>
                <Box sx={{ flex: 1 }} />
                <Button onClick={handleBack} disabled={step === 0 || createTestMutation.isPending}>Back</Button>
                <Button 
                    variant="contained" 
                    onClick={handleNext} 
                    disabled={answers[step] === undefined || createTestMutation.isPending}
                >
                    {createTestMutation.isPending ? <CircularProgress size={24} color="inherit" /> : (step === phq9Questions.length - 1 ? 'Submit' : 'Next')}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
