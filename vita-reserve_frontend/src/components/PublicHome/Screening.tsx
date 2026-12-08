import { Stack, Group, Select, Checkbox, Button, Text } from '@mantine/core';
import type { BookingFormData } from '../../types.ts';
import type { Dispatch, SetStateAction } from "react";
import { type BookingResponse } from "./BookingWizard.tsx";
import { vitaApi } from "../../api/vitaApi.ts";
import {notifications} from "@mantine/notifications";

interface Step1Props {
    formData: BookingFormData;
    updateFormData: (newFields: Partial<BookingFormData>) => void;
    setIsLoading: Dispatch<SetStateAction<boolean>>;
    setBookingResponse: Dispatch<SetStateAction<BookingResponse | null>>;
    onNext: () => void;
	goHome: () => void;
}

export default function Screening({ formData, updateFormData, setIsLoading, setBookingResponse, onNext, goHome }: Step1Props) {
    const isComplete =
        formData.incomeRange !== null &&
        formData.ageRange !== null &&
        formData.language !== null;

    const handleSubmit = async () => {
        setIsLoading(true);
	    setBookingResponse(null);

        try {
            const eligible  = await vitaApi.checkScreening(
                {
                    overIncome: formData.incomeRange === "over_82k",
                    overAge: formData.ageRange === "60_plus",
                    englishSpeaking: formData.language !== "esl",
                    hasDisability: formData.hasDisability,
                    isVeteran: formData.isVeteran
                }
            )

            if (eligible) {
                onNext()
            } else {
                setBookingResponse({
                    title: "You are not eligible for VITA services.",
                    color: "red",
                    message: "Please contact your local VITA site for more information."
                });
            }
        } catch (err) {
            console.log(err);

			let code = err instanceof Error ? err.message : "Unknown Error";

	        notifications.show({
		        color: "red",
		        title: `Screening Error (${code})`,
		        message: "There was an error when attempting to screen the supplied information."
	        })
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

	        <Group gap="sm">
		        <Button variant="default" onClick={goHome} style={{cursor: 'pointer'}}>
			        Back to Welcome
		        </Button>

		        <Button
			        color="#002b5c"
			        disabled={!isComplete}
			        onClick={handleSubmit}
			        style={{cursor: 'pointer'}}
		        >
			        Continue
		        </Button>
	        </Group>
        </Stack>
    );
}