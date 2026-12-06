import type { BookingFormData } from "../../types.ts";
import { Button, Stack, Text, Title } from "@mantine/core";
import { DatePicker } from "@mantine/dates";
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
    tomorrow.setDate(tomorrow.getDate() + 2);
    const april15th = getNextApril15th();

    return (
        <Stack align="center" gap="xs" w="100%">
            <Text ta="center" c="dimmed">
                Next Step: Let's choose an appointment time.<br />
                <Text span size="xs">As a note: Personal Information still hasn't been sent to the server.</Text>
            </Text>

            {view === "date" && (
                <>
                    <Title order={4}>First: Let's choose a date.</Title>
                    <DatePicker
                        bg={"#f5f5f5"}
                        bdrs={10}
                        firstDayOfWeek={0}
                        highlightToday
                        hideOutsideDates
                        size="xl"
                        minDate={tomorrow}
                        maxDate={april15th}
                        value={formData.selectedDate}
                        onChange={(event) => updateFormData({ selectedDate: event })}
                    />

                    <Button
                        size="md"
                        color="#002b5c"
                        px="xl"
                        onClick={() => {setView("location")}}
                    >
                        Submit
                    </Button>
                </>
            )}

            {view === "location" && (
                <>
                    <Title order={4}>Second: Let's choose a location.</Title>
                </>
            )}
        </Stack>
    )
}
