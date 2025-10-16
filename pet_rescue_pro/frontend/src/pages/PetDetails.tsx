import React, { useEffect, useState } from 'react'
import { Box, Heading, Text, Stack } from '@chakra-ui/react'
import api from '../lib/api'
import { useAuth } from '../context/auth'
import { useParams } from 'react-router-dom'

export default function PetDetails() {
  const { id } = useParams()
  const [data, setData] = useState<any>(null)
  const { user } = useAuth()

  useEffect(() => {
    if (!user) return
    api.get(`/pet/${id}/details/`).then(res => setData(res.data)).catch(() => setData(null))
  }, [id, user])

  if (!data) return <Box p={6}>Loading...</Box>

  return (
    <Box p={6}>
      <Heading>{data.pet.name}</Heading>
      <Text>Type: {data.pet.pet_type}</Text>
      <Text>Breed: {data.pet.breed}</Text>

      <Heading size="md" mt={4}>Medical History</Heading>
      <Stack>
        {data.medical_history.map((m: any) => (
          <Box key={m.id}><Text>{m.vaccinations}</Text><Text>{m.health_notes}</Text></Box>
        ))}
      </Stack>

      <Heading size="md" mt={4}>Reports</Heading>
      <Stack>
        {data.reports.map((r: any) => (
          <Box key={r.id}><Text>{r.report_type} at {r.report_location}</Text><Text>{r.description}</Text></Box>
        ))}
      </Stack>
    </Box>
  )
}
