import type { FC } from 'react';

import { Button, Center, Container, Group, Text, Title } from '@mantine/core';

import { Link } from 'react-router-dom';

export const NotFound: FC = () => (
    <Center styles={{ root: { flexGrow: 1 } }}>
        <Container size="sm" ta="center">
            <Title order={1}>404 - Нет такой страницы</Title>
            <Text mt="md">Страницы по этому адресу не существует или она была перемещена.</Text>
            <Group mt="xl" justify="center">
                <Button component={Link} to="/home">
                    На главную
                </Button>
            </Group>
        </Container>
    </Center>
);
