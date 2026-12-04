import { Stack, Group, Select, Checkbox, Button, Text } from '@mantine/core';
import type { BookingFormData } from '../../types.ts';
import type {Dispatch, SetStateAction} from "react";
import { type BookingError } from "./BookingWizard.tsx";
import {useApiQuery} from "../../api/useApiQuery.ts";
import {vitaApi} from "../../api/vitaApi.ts";

interface Step1Props {
    formData: BookingFormData;
    updateFormData: (newFields: Partial<BookingFormData>) => void;
    setIsLoading: Dispatch<SetStateAction<boolean>>;
    setBookingError: Dispatch<SetStateAction<BookingError | null>>;
    onNext: () => void;
}

export default function Step1Screening({ formData, updateFormData, setIsLoading, setBookingError, onNext }: Step1Props) {
    const isComplete =
        formData.incomeRange !== null &&
        formData.ageRange !== null &&
        formData.language !== null;

    const handleSubmit = async () => {
        setIsLoading(true);
        setBookingError(null);

        try {
            const { data: eligible } = useApiQuery(() => vitaApi.checkScreening(
                {
                    overIncome: formData.incomeRange === "over_82k",
                    overAge: formData.ageRange === "60_plus",
                    englishSpeaking: formData.language !== "esl",
                    hasDisability: formData.hasDisability,
                    isVeteran: formData.isVeteran
                }
            ))

            if (eligible) {
                onNext()
            } else {
                setBookingError({
                    title: "You are not eligible for VITA services.",
                    color: "red",
                    message: "Please contact your local VITA site for more information."
                });
            }
        } catch {
            setBookingError({
                title: "Internal Server Error",
                color: "orange",
                message: "An error occurred while checking eligibility."
            });
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <Stack align="center" gap="lg" w="100%">
            <Text ta="center" c="dimmed">
                We need some quick information,<br />
                to see if you're eligible for VITA services.
            </Text>
            
            <Group grow w="100%" gap="sm">
                <Select
                    placeholder="Income"
                    aria-label="Income"
                    value={formData.incomeRange}
                    onChange={(val) => updateFormData({ incomeRange: val })}
                    data={[
                        { value: 'under_82k', label: '$82,000 or less' },
                        { value: 'over_82k', label: 'Over $82,000' },
                    ]}
                />

                <Select
                    placeholder="Age"
                    aria-label="Age"
                    value={formData.ageRange}
                    onChange={(val) => updateFormData({ ageRange: val })}
                    data={[
                        { value: 'under_60', label: 'Under 60' },
                        { value: '60_plus', label: '60 or older' },
                    ]}
                />

                <Select
                    placeholder="Language"
                    aria-label="Language"
                    value={formData.language}
                    onChange={(val) => updateFormData({ language: val })}
                    data={[
                        { value: 'english', label: 'English' },
                        { value: 'esl', label: 'Other / ESL' },
                    ]}
                />
            </Group>

            <Stack gap="sm">
                <Checkbox
                    label="Yes, I have a disability."
                    checked={formData.hasDisability}
                    onChange={(e) => updateFormData({ hasDisability: e.currentTarget.checked })}
                />
                <Checkbox
                    label="Yes, I am a veteran."
                    checked={formData.isVeteran}
                    onChange={(e) => updateFormData({ isVeteran: e.currentTarget.checked })}
                />
            </Stack>

            <Button
                size="md"
                color="#002b5c"
                px="xl"
                disabled={!isComplete}
                onClick={handleSubmit}
            >
                Submit
            </Button>
        </Stack>
    );
}