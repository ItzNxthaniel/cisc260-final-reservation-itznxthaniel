import { Paper, Stack, Title, Button, Loader, Alert } from '@mantine/core';
import type { BookingFormData } from '../../types.ts';
import { useState } from 'react';

import Screening from './Screening.tsx';
import AppointmentSelection from "./AppointmentSelection.tsx";
import ClientInformation from './ClientInformation.tsx';
import ReviewAndSubmit from "./ReviewAndSubmit.tsx";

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
	taxYear: null
};

export interface BookingResponse {
    title: string;
    color: string;
    message: string;
}

interface BookingWizardProps {
    activeStep: number,
    handleStepChange: (step: number) => void
	resetWizard: () => void
}

export default function BookingWizard({ activeStep, handleStepChange, resetWizard }: BookingWizardProps) {
    const [ formData, setFormData ] = useState<BookingFormData>(INITIAL_FORM_DATA);
    const [ isLoading, setIsLoading ] = useState<boolean>(false);
    const [ bookingResponse, setBookingResponse ] = useState<BookingResponse | null>(null);

    const updateFormData = (newFields: Partial<BookingFormData>) => {
        setFormData((prev) => ({ ...prev, ...newFields }));
    };

	const goHome = () => {
		setFormData(INITIAL_FORM_DATA);
		resetWizard();
	}

    if (bookingResponse != null) {
        return (
            <Paper p="xl" radius="lg" w="50vw">
                <Stack align="center" gap="lg">
                    <Title order={2} ta="center">
                        VITA APPOINTMENT SCHEDULER
                    </Title>

                    <Alert color={bookingResponse.color} title={bookingResponse.title}>
	                    { bookingResponse.message }
                    </Alert>

                    <Button
                        size="sm"
                        color="#002b5c"
                        px="xl"
                        onClick={() => resetWizard()}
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
                                                        setBookingResponse={setBookingResponse}
                                                        onNext={() => handleStepChange(1)}
                                                        goHome={goHome}/>
                        }

                        {activeStep === 1 &&
                          <ClientInformation
                            formData={formData}
                            updateFormData={updateFormData}
                            onNext={() => handleStepChange(2)}
                            onBack={() => handleStepChange(0)}
                          />}

                        {activeStep === 2 &&
                          <AppointmentSelection
                            formData={formData}
                            updateFormData={updateFormData}
                            onNext={() => handleStepChange(3)}
                            onBack={() => handleStepChange(1)}
                          />}

	                    {activeStep === 3 &&
							<ReviewAndSubmit
								formData={formData}
                                setBookingResponse={setBookingResponse}
								onBack={() => handleStepChange(2)}
							/>
						}
                    </>
                )}
            </Stack>
        </Paper>
    )
}