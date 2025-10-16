import React, { useEffect, useState } from 'react'
import { Box, Heading, Button, SimpleGrid, Card, CardBody, Text, Stack } from '@chakra-ui/react'
import { Link as RouterLink } from 'react-router-dom'
import api from '../lib/api'
import { useAuth } from '../context/auth'

export default function MyPets() {
  const { user } = useAuth()
  const [pets, setPets] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    if (!user) return; // wait until we have a logged-in user
    setLoading(true)
    setError(null)
    api.get('/pets/my/')
      .then(res => setPets(res.data))
      .catch((err) => {
        console.error('[MyPets] fetch failed', err?.response || err)
        setError(err?.response?.data || 'Failed to load pets')
        setPets([])
      })
      .finally(() => setLoading(false))
  }, [user])

  return (
    <Box p={6}>
      <Heading>My Pets</Heading>
      <Button as={RouterLink} to="/pets/create" colorScheme="teal" mt={4}>Add Pet</Button>
      {loading ? (
        <Text mt={4}>Loading pets...</Text>
      ) : error ? (
        <Text mt={4} color="red.500">Error: {JSON.stringify(error)}</Text>
      ) : pets.length === 0 ? (
        <Text mt={4}>You have no pets yet. Click "Add Pet" to create one.</Text>
      ) : (
        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} mt={4}>
          {pets.map(p => (
            <Card key={p.id}>
              <CardBody>
                <Stack>
                  <Heading size="sm">{p.name}</Heading>
                  <Text>{p.pet_type} — {p.breed}</Text>
                  <Text>{p.location}</Text>
                  <Button as={RouterLink} to={`/pets/${p.id}/edit`} size="sm">Edit</Button>
                </Stack>
              </CardBody>
            </Card>
          ))}
        </SimpleGrid>
      )}
    </Box>
  )
}
