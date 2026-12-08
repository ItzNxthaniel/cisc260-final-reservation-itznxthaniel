import { Button, Group, Modal, NumberInput, Stack, TextInput } from "@mantine/core";
import type { BulkLocation, NewLocationPayload } from "../../../types.ts";
import { vitaApi } from "../../../api/vitaApi.ts";
import { useState } from "react";
import {notifications} from "@mantine/notifications";

interface AddLocationModalProps {
	opened: boolean;
	onClose: () => void;
	onCreated: (created: BulkLocation) => void;
}

const INITIAL_NEW_LOCATION: NewLocationPayload = {
	name: null,
	capacity: 8,
	zip_code: null
}

export default function AddLocationModal({ opened, onClose, onCreated }: AddLocationModalProps) {
	const [ newLocation, setNewLocation ] = useState<NewLocationPayload>(INITIAL_NEW_LOCATION);
	const [ isSubmitting, setIsSubmitting ] = useState<boolean>(false);

	const handleClose = () => {
		setNewLocation(INITIAL_NEW_LOCATION);
		onClose();
	}

	const handleSubmit = async () => {
		setIsSubmitting(true);

		try {
			const created = await vitaApi.newLocation(newLocation);

			if (created) {
				notifications.show({
					color: "green",
					title: "New Location Created",
					message: `${created.name} was successfully created.`
				})

				onCreated(created);
				handleClose();
			}
		} catch (err) {
			console.error(err);

			const code = err instanceof Error ? err.message : "Unknown Error";

			notifications.show({
				color: "red",
				title: `Creation Error (${code})`,
				message: "There was an error while creating the location. Please try again.",
			})
		} finally { setIsSubmitting(false); }
	}

	const isInvalid =
		!newLocation.name?.trim() ||
		!newLocation.zip_code?.trim() ||
		newLocation.capacity === null ||
		newLocation.capacity < 1;

	return (
		<Modal opened={opened} onClose={handleClose} title="Add a Location" centered>
			<Stack>
				<TextInput
					label="Location Name"
					withAsterisk
					placeholder="Location Name"
					value={newLocation.name ?? ""}
					onChange={(event) => {
						const value = event.currentTarget.value;
						setNewLocation((prev) =>
							({ ...prev, name: value }))
					}}
				/>

				<TextInput
					label="Location Zip Code"
					withAsterisk
					placeholder="13820"
					value={newLocation.zip_code ?? ""}
					onChange={(event) => {
						const value = event.currentTarget.value;
						setNewLocation((prev) =>
							({ ...prev, zip_code: value }))
					}}
				/>

				<NumberInput
					label="Default Capacity"
					withAsterisk
					min={1}
					allowDecimal={false}
					value={newLocation.capacity ?? 8}
					onChange={(value) => {
						setNewLocation((prev) => ({
							...prev,
							capacity: typeof value === 'number' ? value : 8,
						}))
					}}
				/>

				<Group justify="flex-end" mt="xs">
					<Button
						variant="default"
						disabled={isSubmitting}
						onClick={handleClose}
						style={{cursor: 'pointer'}}
					>
						Cancel
					</Button>

					<Button
						variant="filled"
						color="green"
						loading={isSubmitting}
						disabled={isInvalid}
						onClick={handleSubmit}
						style={{cursor: 'pointer'}}
					>
						Add Location
					</Button>
				</Group>
			</Stack>
		</Modal>
	)
}