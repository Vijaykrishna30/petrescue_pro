import React, { useEffect, useState } from 'react';
import { Box, Heading, Text, Button, VStack, Spinner, useToast } from '@chakra-ui/react';
import api from '../lib/api';
import { useAuth } from '../context/auth';

type Pet = {
  id: number;
  name: string;
  breed: string;
  pet_status: string;
};

export default function Dashboard() {
  const { user } = useAuth();
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const toast = useToast();

  const fetchPets = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/pets/my/');
      setPets(res.data);
    } catch (err: any) {
      setError(err?.response?.data || 'Failed to fetch pets');
    } finally {
      setLoading(false);
    }
  };

  const createSamplePet = async () => {
    try {
      const payload = {
        name: 'Lucky',
        breed: 'Labrador',
        pet_status: 'found',
      };
      await api.post('/pets/', payload);
      toast({ title: 'Sample pet created', status: 'success' });
      fetchPets();
    } catch (err: any) {
      toast({ title: 'Error', description: err?.response?.data || 'Failed to create pet', status: 'error' });
    }
  };

  useEffect(() => {
    // Only fetch pets when a user is present (auth provider may still be loading)
    if (user) fetchPets();
  }, []);

  return (
    <Box p={6}>
      <Heading>Dashboard</Heading>
      <Text mt={2}>Welcome {user?.username}</Text>

      {loading ? (
        <Spinner mt={4} />
      ) : error ? (
        <Text color="red.500" mt={4}>{error}</Text>
      ) : pets.length === 0 ? (
        <Box mt={4}>
          <Text>No pets found.</Text>
          <Button mt={2} onClick={createSamplePet} colorScheme="teal">Create Sample Pet</Button>
        </Box>
      ) : (
        <VStack align="start" mt={4} spacing={2}>
          <Text>You have {pets.length} pets:</Text>
          {pets.map((pet) => (
            <Box key={pet.id} p={2} borderWidth={1} borderRadius="md" w="100%">
              <Text><strong>Name:</strong> {pet.name}</Text>
              <Text><strong>Breed:</strong> {pet.breed}</Text>
              <Text><strong>Status:</strong> {pet.pet_status}</Text>
            </Box>
          ))}
        </VStack>
      )}
    </Box>
  );
}
