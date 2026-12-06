import {Button, Center, Stack, Title} from "@mantine/core";

export default function NotFound() {
    return (
        <Center h="100vh">
            <Stack>
                <Title ta="center" order={1}>404</Title>
                <Title ta="center" order={4}>Page not found</Title>

                <Button
                    size="md"
                    color="#002b5c"
                    px="xl"
                    onClick={() => document.location.href = "/"}
                >
                    Go Back
                </Button>
            </Stack>
        </Center>
    )
}