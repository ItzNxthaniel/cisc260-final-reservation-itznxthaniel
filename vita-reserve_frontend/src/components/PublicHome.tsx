import { Button, Center, Container, Paper, Stack, Title, Text, Anchor } from "@mantine/core";
import { useState } from "react";
import BookingWizard from "./PublicHome/BookingWizard.tsx";

type ActiveScreen = 'welcome' | 'booking_wizard';

export default function PublicHome() {
  const [screen, setScreen] = useState<ActiveScreen>('welcome')

  return (
    <Container size="md" py="xl">
      <Center mih="85vh">
        {screen === 'welcome' && (
          <Paper p="xl" radius="md" w="100%" ta="center">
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

              <Anchor
                component="button"
                type="button"
                size="sm"
                c="dimmed"
                mt="md"
                onClick={() => {
                  window.location.href = "/coordinator";
                }}
              >
                Site Coordinators: Login Here
              </Anchor>
            </Stack>
          </Paper>
        )}

        {screen === "booking_wizard" && (
          <BookingWizard />
        )}
      </Center>
    </Container>
  )
}