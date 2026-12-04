import {type SetStateAction, useState, type Dispatch} from 'react';
import {Paper, Stack, Title, Button, Text, Stepper, Loader, Alert} from '@mantine/core';
import type { BookingFormData } from '../../types.ts';
import Step1Screening from './Step1Screening.tsx';

const INITIAL_FORM_DATA: BookingFormData = {
    incomeRange: null,
    ageRange: null,
    language: null,
    hasDisability: false,
    isVeteran: false,
    locationId: null,
    timeBlockId: null,
    fullName: '',
    phone: '',
    zipCode: '',
};

export interface BookingError {
    title: string;
    color: string;
    message: string;
}

interface BookingWizardProps {
    activeStep: number,
    handleStepChange: (step: number) => void
}

export default function BookingWizard({ activeStep, handleStepChange }: BookingWizardProps) {
    const [formData, setFormData] = useState<BookingFormData>(INITIAL_FORM_DATA);
    const [ isLoading, setIsLoading ] = useState<boolean>(false);
    const [ bookingError, setBookingError ] = useState<BookingError | null>(null);

    const updateFormData = (newFields: Partial<BookingFormData>) => {
        setFormData((prev) => ({ ...prev, ...newFields }));
    };

    if (bookingError != null) {
        return (
            <Paper p="xl" radius="lg" w="100%">
                <Stack align="center" gap="lg">
                    <Title order={2} ta="center">
                        VITA APPOINTMENT SCHEDULER
                    </Title>

                    <Alert color={bookingError.color} title={bookingError.title}>
                        {bookingError.message}
                    </Alert>

                    <Button
                        size="sm"
                        color="#002b5c"
                        px="xl"
                        onClick={() => window.location.href = '/'}
                    >
                        Back Home
                    </Button>
                </Stack>
            </Paper>
        )
    }

    return (
        <Paper p="xl" radius="lg" w="50vw">
            <Stack align="center" gap="lg">
                <Title order={2} ta="center">
                    VITA APPOINTMENT SCHEDULER
                </Title>

                {isLoading ? (
                    <Loader
                        ta="center"
                        color="#202020"
                    />
                ) : (
                    <>
                        {activeStep === 0 && <Step1Screening formData={formData}
                                                         updateFormData={updateFormData}
                                                         setIsLoading={setIsLoading}
                                                         setBookingError={setBookingError}
                                                         onNext={() => handleStepChange(1)} />
                        }
                        {activeStep === 1 && (
                            <Stack align="center" gap="md" w="100%">
                                <Text>Step 2: Location &amp; Time Selection (coming next)</Text>
                                <Button variant="default" onClick={() => handleStepChange(0)}>
                                    Back
                                </Button>
                            </Stack>
                        )}
                    </>
                )}

            </Stack>
        </Paper>
    )
}