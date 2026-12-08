import {Button, Divider, Group, Loader, Paper, SimpleGrid, Stack, Text} from "@mantine/core";
import type { BookingFormData, Location } from "../../types.ts";
import {type Dispatch, type SetStateAction, useEffect, useState} from "react";
import {ApiError, vitaApi} from "../../api/vitaApi.ts";
import type { BookingResponse } from "./BookingWizard.tsx";
import dayjs from "dayjs";
import {TimeValue} from "@mantine/dates";
import {notifications} from "@mantine/notifications";

interface ReviewAndSubmitProps {
	formData: BookingFormData;
	setBookingResponse: Dispatch<SetStateAction<BookingResponse | null>>;
	onBack: () => void;
}

export default function ReviewAndSubmit({ formData, onBack, setBookingResponse }: ReviewAndSubmitProps) {
	const [ location, setLocation ] = useState<Location | null>(null);
	const [ isLoading, setIsLoading ] = useState<boolean>(false);
	const [ isSubmitting, setIsSubmitting ] = useState<boolean>(false);

	useEffect(() => {
		if (formData.locationId === null) return;
		let cancelled = false;
		setIsLoading(true);

		vitaApi.getLocation(formData.locationId)
			.then((location) => {
				if (!cancelled) setLocation(location);
			}).catch((err) => {
				console.error(err)
				setLocation(null);
			}).finally(() => setIsLoading(false))

		return () => { cancelled = true };
	}, [formData.locationId])

	const selectedTimeBlock = location?.time_blocks
		.find((time_block) => time_block.id === formData.timeBlockId)

	const handleConfirmBooking = async () => {
		setIsSubmitting(true);

		vitaApi.scheduleAppointment({
			location_id: formData.locationId,
			time_block_id: formData.timeBlockId,
			selected_date: formData.selectedDate,
			first_name: formData.firstName,
			last_name: formData.lastName,
			phone_number: formData.phoneNumber,
			zip_code: formData.zipCode,
			tax_year: formData.taxYear,
		}).then((response) => {
			setBookingResponse({
				color: "green",
				title: "Appointment Confirmed!",
				message: `Your appointment has been confirmed! Your appointment ID is: ${response.id}.`,
			})
		}).catch((err) => {
			console.error(err);

			const code = err instanceof ApiError ? err.code : "Unknown error";
			let message = "An error occurred while scheduling your appointment.";

			if (code === 409) {
				message = err.message;
			}

			notifications.show({
				color: "red",
				title: "Error",
				message,
			})
		}).finally(() => {setIsSubmitting(false)})
	};

	return (
		<Stack align="center" gap="xs" w="100%">
			<Text ta="center" c="dimmed">
				Final Step: Review and Submit!<br />
			</Text>

			{isLoading || !location || !selectedTimeBlock ? ( <Loader color="#202020" my="xl"/> ) : (
				<Paper withBorder p="lg" radius="md" w="100%" maw={480}>
					<Stack gap="md">
						<div>
							<Text size="xs" tt="Uppercase" fw={700} c="dimmed" mb="xs">
								Appointment Details
							</Text>
							<SimpleGrid cols={2} spacing="xs">
								<Text size="sm" c="dimmed">Location</Text>
								<Text size="sm" fw={600} ta="right">{location.name}</Text>

								<Text size="sm" c="dimmed">Date</Text>
								<Text size="sm" fw={600} ta="right">
									{dayjs(formData.selectedDate).format("dddd, MMM D, YYYY")}
								</Text>

								<Text size="sm" c="dimmed">Time</Text>
								<Text size="sm" fw={600} ta="right">
									<TimeValue value={selectedTimeBlock.start_time} format="12h" />
									{" - "}
									<TimeValue value={selectedTimeBlock.end_time} format="12h" />
								</Text>
							</SimpleGrid>
						</div>

						<Divider />

						<div>
							<Text size="xs" tt="uppercase" fw={700} c="dimmed" mb="xs">
								Client &amp; Household Information
							</Text>
							<SimpleGrid cols={2} spacing="xs">
								<Text size="sm" c="dimmed">Name</Text>
								<Text size="sm" fw={600} ta="right">
									{formData.firstName} {formData.lastName}
								</Text>

								<Text size="sm" c="dimmed">Phone Number</Text>
								<Text size="sm" fw={600} ta="right">{formData.phoneNumber}</Text>

								<Text size="sm" c="dimmed">ZIP Code</Text>
								<Text size="sm" fw={600} ta="right">{formData.zipCode}</Text>
							</SimpleGrid>
						</div>
					</Stack>
				</Paper>
			)}

			<Group gap="sm">
				<Button variant="default" onClick={onBack} disabled={isSubmitting} style={{cursor: 'pointer'}}>
					Back
				</Button>
				<Button
					color="#002b5c"
					loading={isSubmitting}
					disabled={isLoading || !location || !selectedTimeBlock}
					onClick={handleConfirmBooking}
					style={{cursor: 'pointer'}}
				>
					Submit Appointment
				</Button>
			</Group>
		</Stack>
	)
}