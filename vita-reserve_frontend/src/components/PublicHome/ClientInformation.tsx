import type { BookingFormData } from "../../types.ts";
import {Button, Group, PhoneInput, Stack, Text, TextInput} from "@mantine/core";

interface ClientInformationProps {
    formData: BookingFormData;
    updateFormData: (newFields: Partial<BookingFormData>) => void;
    onNext: () => void;
}

export default function ClientInformation({ formData, updateFormData, onNext }: ClientInformationProps) {

    return (
        <Stack align="center" gap="lg" w="100%">
            <Text ta="center" c="dimmed">
                Next Step: Some personal information<br />
                This information isn't sent to the server, until you submit.
            </Text>

            <Group>
                <TextInput
                    label="First Name"
                    withAsterisk
                    placeholder="John"
                    value={formData.firstName}
                    onChange={(event) => updateFormData({ firstName: event.currentTarget.value })}
                />

                <TextInput
                    label="Last Name"
                    withAsterisk
                    placeholder="Doe"
                    value={formData.lastName}
                    onChange={(event) => updateFormData({ lastName: event.currentTarget.value })}
                />
            </Group>
            <Group>
                <PhoneInput
                    label="Phone Number"
                    withAsterisk
                    defaultCountry="us"
                    value={formData.phoneNumber}
                    renderFlag={(country) => (
                        <img
                            src={`https://hatscripts.github.io/circle-flags/flags/${country?.iso2 ?? 'xx'}.svg`}
                            alt={country?.name ?? 'Select Country'}
                            style={{ width: 20, height: 20, borderRadius: 20 }}
                        />
                    )}
                    onChange={(rawValue) => updateFormData({ phoneNumber: rawValue })}
                />

                <TextInput
                    label="Zip Code"
                    withAsterisk
                    placeholder="12345"
                    value={formData.zipCode}
                    onChange={(event) =>
                        updateFormData({ zipCode: event.currentTarget.value })}
                />
            </Group>

            <Button
                onClick={onNext}
                disabled={!formData.firstName || !formData.lastName || !formData.phoneNumber || !formData.zipCode}
            >
                Continue
            </Button>
        </Stack>
    )
}