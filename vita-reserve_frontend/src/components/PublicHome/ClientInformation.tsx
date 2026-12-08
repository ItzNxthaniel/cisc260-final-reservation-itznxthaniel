import type { BookingFormData } from "../../types.ts";
import {Button, Group, PhoneInput, Stack, Text, TextInput} from "@mantine/core";

interface ClientInformationProps {
    formData: BookingFormData;
    updateFormData: (newFields: Partial<BookingFormData>) => void;
	onBack: () => void
    onNext: () => void;
}

export default function ClientInformation({ formData, updateFormData, onBack, onNext }: ClientInformationProps) {
    const isValidZip = /^\d{5}$/.test(formData.zipCode);
	const digitsOnlyPhone = formData.phoneNumber.replace(/\D/g, '');
	const isValidPhone = digitsOnlyPhone.length >= 10;

	const isFormValid =
		formData.firstName.trim().length > 0 &&
		formData.lastName.trim().length > 0 &&
		isValidZip &&
		isValidPhone;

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

	        <Group gap="sm">
		        {onBack && (
					<Button variant="default" onClick={onBack} style={{cursor: 'pointer'}}>
						Back to Screening
					</Button>
		        )}

		        <Button
			        color="#002b5c"
			        onClick={onNext}
			        disabled={!isFormValid}
			        style={{cursor: 'pointer'}}
		        >
			        Continue
		        </Button>
	        </Group>

        </Stack>
    )
}