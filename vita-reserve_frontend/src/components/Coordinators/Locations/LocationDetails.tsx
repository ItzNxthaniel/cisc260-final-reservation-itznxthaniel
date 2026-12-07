import type {BulkLocation, Coordinator, Location, TimeBlock} from "../../../types.ts";
import {useEffect, useState} from "react";
import {useDisclosure} from "@mantine/hooks";
import {vitaApi} from "../../../api/vitaApi.ts";
import {Group, Loader, Stack, Title, Text, Modal, Button, Tabs} from "@mantine/core";
import TimeBlocksTab from "./TimeBlocksTab.tsx";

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
			.catch((err) => console.error(err))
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
			}
		} catch (err) { console.error(err) } finally { setIsDeleting(false) }
	}

	const handleTimeBlockAdded = (created: TimeBlock) => {
		setLocationDetails((prev) => ({
			...prev,
			time_blocks: [...(prev.time_blocks ?? []), created]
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

							<Button variant="default" c="red" onClick={openConfirmation}>
								Delete Location
							</Button>
						</>
					)}

					<Button variant="default" onClick={onBack}>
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
					<Tabs.Tab value="timeblocks">Time Blocks</Tabs.Tab>
					<Tabs.Tab value="exceptions">Exceptions</Tabs.Tab>
				</Tabs.List>

				<Tabs.Panel value="timeblocks" pt="sm">
					<TimeBlocksTab
						locationId={location.id}
						timeBlocks={locationDetails?.time_blocks}
						onAdded={handleTimeBlockAdded}
					/>
				</Tabs.Panel>

			</Tabs>
		</Stack>
	)
}