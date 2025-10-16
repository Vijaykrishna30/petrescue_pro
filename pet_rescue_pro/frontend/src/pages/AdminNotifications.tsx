import React, { useEffect, useState } from 'react';
import { Box, Heading, Text, VStack, Spinner, useToast, Table, Thead, Tbody, Tr, Th, Td } from '@chakra-ui/react';
import api from '../lib/api';

type Notification = {
  id: number;
  pet: {
    name: string;
    breed: string;
    age: number;
    color: string;
    pet_status: string;
  };
  user: {
    username: string;
    email: string;
  };
  message?: string;
  created_on: string;
};

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const toast = useToast();

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await api.get('/admin/notifications/');
        setNotifications(res.data);
      } catch (err: any) {
        setError('Failed to fetch notifications');
        toast({
          title: 'Error',
          description: err?.response?.data || 'Failed to load notifications',
          status: 'error',
        });
      } finally {
        setLoading(false);
      }
    };

    // only fetch when user is ready
    fetchNotifications();
  }, []);

  if (loading) return <Spinner size="xl" />;

  if (error) return <Text color="red.500">{error}</Text>;

  return (
    <Box p={6}>
      <Heading mb={4}>Admin Notifications</Heading>
      {notifications.length === 0 ? (
        <Text>No notifications found.</Text>
      ) : (
        <Table variant="simple">
          <Thead>
            <Tr>
              <Th>Pet Name</Th>
              <Th>Breed</Th>
              <Th>Status</Th>
              <Th>User</Th>
              <Th>Created On</Th>
            </Tr>
          </Thead>
          <Tbody>
            {notifications.map((n) => (
              <Tr key={n.id}>
                <Td>{n.pet.name}</Td>
                <Td>{n.pet.breed}</Td>
                <Td>{n.pet.pet_status}</Td>
                <Td>{n.user.username}</Td>
                <Td>{new Date(n.created_on).toLocaleString()}</Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      )}
    </Box>
  );
}
