import type { BulkLocation, Coordinator, Exception, Location, TimeBlock } from "../../../types.ts";
import { Group, Loader, Stack, Title, Text, Modal, Button, Tabs } from "@mantine/core";
import { vitaApi } from "../../../api/vitaApi.ts";
import ExceptionsTab from "./ExceptionsTab.tsx";
import TimeBlocksTab from "./TimeBlocksTab.tsx";
import { useDisclosure } from "@mantine/hooks";
import { useEffect, useState } from "react";
import {notifications} from "@mantine/notifications";

interface LocationDetailProps {
    location: BulkLocation;
	coordinator: Coordinator,
	canGoBackToList: boolean;
	onBack: () => void;
	onDeleted: (id: number) => void;
}

export default function LocationDetails({
   location, coordinator, canGoBackToList, onBack, onDeleted
}: LocationDetailProps) {
	const [ locationDetails, setLocationDetails ] = useState<Location | null>(null);
	const [ isLoading, setIsLoading ] = useState<boolean>(true);
	const [ isDeleting, setIsDeleting ] = useState<boolean>(false);
	const [ confirmationOpened, { open: openConfirmation, close: closeConfirmation } ] = useDisclosure(false);

	useEffect(() => {
		let cancelled = false;
		setIsLoading(true);

		vitaApi.getLocation(location.id)
			.then((data) => {
				if (!cancelled) setLocationDetails(data);
			})
			.catch((err) => {
				console.error(err);

				const code = err instanceof Error ? err.message : "Unknown Error";

				notifications.show({
					color: "red",
					title: `Error Retrieving Location Details (${code})`,
					message: "There was an error retrieving the location details. Please try again later."
				})
			})
			.finally(() => {
				if (!cancelled) setIsLoading(false)
			});

		return () => { cancelled = true };
	}, [location.id]);

	const handleDelete = async () => {
		setIsDeleting(true);

		try {
			const success = await vitaApi.deleteLocation(location.id);
			if (success) {
				closeConfirmation()
				onDeleted(location.id);

				notifications.show({
					color: "green",
					title: "Location Deleted",
					message: "Successfully deleted the location"
				})
			}
		} catch (err) {
			console.log(err);

			const code = err instanceof Error ? err.message : "Unknown Error";

			notifications.show({
				color: "red",
				title: `Delete Location Error (${code})`,
				message: "There was an error while deleting the location. Please try again later."
			})
		} finally { setIsDeleting(false) }
	}

	const handleTimeBlockAdded = (created: TimeBlock) => {
		setLocationDetails((prev) => ({
			...prev,
			time_blocks: [...(prev.time_blocks ?? []), created]
		}))
	}

	const handleTimeBlockDeleted = (id: number) => {
		setLocationDetails((prev) => ({
			...prev,
			time_blocks: prev.time_blocks.filter((timeBlock) => timeBlock.id != id)
		}))
	}

	const handleExceptionAdded = (created: Exception) => {
		setLocationDetails((prev) => ({
			...prev,
			exceptions: [...(prev.exceptions ?? []), created]
		}))
	}

	const handleExceptionDeleted = (id: number) => {
		setLocationDetails((prev) => ({
			...prev,
			exceptions: prev.exceptions.filter((exception) => exception.id != id)
		}))
	}

	if (isLoading || !locationDetails) return <Loader ta="center" color="#202020" />

	return (
		<Stack gap="md" w="100%">
			<Group justify="space-between">
				<Title order={3}>
					Managing <Text span inherit c="#1F32C4">{locationDetails.name}</Text>
				</Title>

				<Group gap="xs">
					{coordinator.all_locations && (
						<>
							<Modal
								size="lg"
								opened={confirmationOpened}
								onClose={closeConfirmation}
								title="Confirmation"
								centered
							>
								<Stack gap="sm">
									<Title order={4}>
										Are you sure you want to delete{" "}
										<Text span inherit c="#1F32C4">{locationDetails.name}</Text>?
									</Title>

									<Group w="100%" justify="flex-end">
										<Button
											variant="filled"
											bg="red"
											loading={isDeleting}
											onClick={handleDelete}
										>
											Yes, Delete
										</Button>

										<Button variant="default" onClick={closeConfirmation} disabled={isDeleting}>
											No, Cancel
										</Button>
									</Group>
								</Stack>
							</Modal>

							<Button variant="default" c="red" onClick={openConfirmation} style={{cursor: "pointer"}}>
								Delete Location
							</Button>
						</>
					)}

					<Button variant="default" onClick={onBack} style={{cursor: "pointer"}}>
						{canGoBackToList ? "Back to All Locations" : "Back to Dashboard"}
					</Button>
				</Group>
			</Group>

			<Text c="dimmed">
				Default Capacity: {locationDetails.capacity}
				{locationDetails.zip_code ? ` • Zip Code: ${locationDetails.zip_code}` : ''}
			</Text>

			<Tabs defaultValue="timeblocks">
				<Tabs.List>
					<Tabs.Tab value="timeblocks" style={{cursor: "pointer"}}>Time Blocks</Tabs.Tab>
					<Tabs.Tab value="exceptions" style={{cursor: "pointer"}}>Exceptions</Tabs.Tab>
				</Tabs.List>

				<Tabs.Panel value="timeblocks" pt="sm">
					<TimeBlocksTab
						locationId={location.id}
						timeBlocks={locationDetails.time_blocks ?? []}
						onAdded={handleTimeBlockAdded}
						onDeleted={handleTimeBlockDeleted}
					/>
				</Tabs.Panel>
				<Tabs.Panel value="exceptions" pt="sm">
					<ExceptionsTab
						location={locationDetails}
						onAdded={handleExceptionAdded}
						onDeleted={handleExceptionDeleted}
					/>
				</Tabs.Panel>

			</Tabs>
		</Stack>
	)
}