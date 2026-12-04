import {Button, Center, Container, Paper, Stack, Title, Text, Anchor, AppShell, Group, Stepper} from "@mantine/core";
import { useState } from "react";
import { BookingWizard } from "./PublicHome/";
import {Link} from "react-router";

export default function PublicHome() {
    const [screen, setScreen] = useState<'welcome' | 'booking_wizard'>('welcome')
    const [activeStep, setActiveStep] = useState(0)
    const [highestStepVisited, setHighestStepVisited] = useState<number>(0);

    const handleStepChange = (nextStep: number) => {
        if (nextStep > 3 || nextStep < 0) return;

        setActiveStep(nextStep);
        setHighestStepVisited(((prev => Math.max(prev, nextStep))))
    }

    const shouldAllowStepSelect = (step: number) => highestStepVisited >= step && activeStep != step;

    return (
        <AppShell header={{height: "60px"}} footer={{height: "50px"}}>
            <AppShell.Header>
                <Group h="100%" px="md" justify="space-between">
                    <Group gap="lg">
                        <Anchor href="/" fw={600} underline="hover">
                            Booking
                        </Anchor>

                        <Anchor
                            href="/blah-blah"
                            target="_blank"
                            rel="noreferrer"
                            c="dimmed"
                            size="sm"
                        >
                            IRS Feed
                        </Anchor>
                    </Group>

                    <Anchor component={Link} to="/coordinator" size="sm" c="dimmed">
                        Site Coordinators: Login Here
                    </Anchor>
                </Group>
            </AppShell.Header>

            <AppShell.Main>
                <Center h="calc(100vh - 60px - 50px)">
                    {screen === 'welcome' && (
                        <Paper p="xl" radius="md" w="75vw" ta="center">
                            <Stack align="center" gap="lg">
                                <Title order={1} fw={800} lh={1.1}>
                                    VITA<br />APPOINTMENT<br />SCHEDULER
                                </Title>

                                <Text size="lg" c="dimmed">
                                    Welcome!<br />
                                    Let's get you scheduled<br />
                                    for free tax assistance!
                                </Text>

                                <Button
                                    size="lg"
                                    color="#002b5c"
                                    px="xl"
                                    onClick={() => setScreen('booking_wizard')}
                                >
                                    Begin
                                </Button>
                            </Stack>
                        </Paper>
                    )}

                    {screen === "booking_wizard" && (
                        <BookingWizard
                            activeStep={activeStep}
                            handleStepChange={handleStepChange}
                        />
                    )}
                </Center>
            </AppShell.Main>

            <AppShell.Footer h="50px">
                <Center h="50px">
                    {screen === "welcome" && (
                        <Text size="sm" c="dimmed">
                            Built by Nathaniel Moratto
                        </Text>
                    )}

                    {screen === "booking_wizard" && (
                        <Stepper
                            active={activeStep}
                            onStepClick={handleStepChange}
                            size="xs"
                            color="#002b5c"
                            w="100%"
                            maw={700}
                            styles={{
                                stepIcon: {display: "none"},
                                stepBody: {margin: 0}
                            }}
                        >
                            <Stepper.Step label="Eligibilty Screening" allowStepSelect={shouldAllowStepSelect(0)} />
                            <Stepper.Step label="Information Gathering" allowStepSelect={shouldAllowStepSelect(1)} />
                            <Stepper.Step label="Appointment Selection" allowStepSelect={shouldAllowStepSelect(2)} />
                            <Stepper.Step label="Confirmation" allowStepSelect={shouldAllowStepSelect(3)} />
                        </Stepper>
                    )}
                </Center>
            </AppShell.Footer>
        </AppShell>
    );
}