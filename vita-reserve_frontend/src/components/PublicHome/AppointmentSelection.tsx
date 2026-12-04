import type { BookingFormData } from "../../types.ts";
import { Stack, Text, Title } from "@mantine/core";
import { Calendar } from "@mantine/dates";
import { useState } from "react";

interface ClientInformationProps {
    formData: BookingFormData;
    updateFormData: (newFields: Partial<BookingFormData>) => void;
    onNext: () => void;
}

function getNextApril15th() {
    const today = new Date();
    const april15th = new Date(today.getFullYear(), 3, 15);
    if (april15th < today) {
        april15th.setFullYear(april15th.getFullYear() + 1);
    }

    return april15th;
}

export default function AppointmentSelection({ formData, updateFormData, onNext }: ClientInformationProps) {
    const [ view, setView ] = useState<'date' | 'location' | 'time'>('date');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const april15th = getNextApril15th();

    return (
        <Stack align="center" gap="lg" w="100%">
            <Text ta="center" c="dimmed">
                Next Step: Let's choose an appointment time.<br />
                <Text span size="xs">As a note: Personal Information still hasn't been sent to the server.</Text>
            </Text>

            {view === "date" && (
                <>
                    <Title order={4}>First: Let's choose a date.</Title>
                    <Calendar
                        minDate={tomorrow}
                        maxDate={april15th}
                    />
                </>
            )}
        </Stack>
    )
}
