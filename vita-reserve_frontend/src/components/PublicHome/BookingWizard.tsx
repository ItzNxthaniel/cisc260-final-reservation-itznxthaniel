import { useState } from 'react';
import { Paper, Stack, Title, Button, Loader, Alert } from '@mantine/core';
import type { BookingFormData } from '../../types.ts';
import { Screening, ClientInformation } from './index.tsx';
import AppointmentSelection from "./AppointmentSelection.tsx";

const INITIAL_FORM_DATA: BookingFormData = {
    incomeRange: null,
    ageRange: null,
    language: null,
    hasDisability: false,
    isVeteran: false,
    locationId: null,
    timeBlockId: null,
    firstName: '',
    lastName: '',
    phoneNumber: '+1',
    zipCode: '',
    selectedDate: '',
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
    const [ formData, setFormData ] = useState<BookingFormData>(INITIAL_FORM_DATA);
    const [ isLoading, setIsLoading ] = useState<boolean>(false);
    const [ bookingError, setBookingError ] = useState<BookingError | null>(null);

    const updateFormData = (newFields: Partial<BookingFormData>) => {
        setFormData((prev) => ({ ...prev, ...newFields }));
    };

    if (bookingError != null) {
        return (
            <Paper p="xl" radius="lg" w="50vw">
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
                        {activeStep === 0 && <Screening formData={formData}
                                                        updateFormData={updateFormData}
                                                        setIsLoading={setIsLoading}
                                                        setBookingError={setBookingError}
                                                        onNext={() => handleStepChange(1)} />
                        }

                        {activeStep === 1 && <ClientInformation formData={formData} updateFormData={updateFormData} onNext={() => handleStepChange(2)} />}

                        {activeStep === 2 && <AppointmentSelection formData={formData} updateFormData={updateFormData} onNext={() => handleStepChange(3)} />}
                    </>
                )}
            </Stack>
        </Paper>
    )
}