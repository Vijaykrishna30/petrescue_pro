import React, { useEffect, useState } from 'react'
import { Box, Heading, Input, Button, FormControl, FormLabel, VStack, useToast } from '@chakra-ui/react'
import api from '../lib/api'
import { useAuth } from '../context/auth'
import { useNavigate, useParams } from 'react-router-dom'

export default function PetEdit() {
  const { id } = useParams()
  const [form, setForm] = useState<any>(null)
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  useEffect(() => {
    if (!user) return
    api.get(`/pets/${id}/`).then(res => setForm(res.data)).catch(() => setForm(null))
  }, [id, user])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    try {
      await api.put(`/pets/${id}/`, form)
      toast({ title: 'Pet updated', status: 'success' })
      navigate('/pets')
    } catch (err: any) {
      toast({ title: 'Error', description: err?.response?.data || 'Failed', status: 'error' })
    }
  }

  if (!form) return <Box p={6}>Loading...</Box>

  return (
    <Box p={6}>
      <Heading>Edit Pet</Heading>
      <form onSubmit={submit}>
        <VStack spacing={3} mt={4} maxW="md">
          <FormControl>
            <FormLabel>Name</FormLabel>
            <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </FormControl>
          <FormControl>
            <FormLabel>Type</FormLabel>
            <Input value={form.pet_type} onChange={e => setForm({ ...form, pet_type: e.target.value })} />
          </FormControl>
          <FormControl>
            <FormLabel>Breed</FormLabel>
            <Input value={form.breed} onChange={e => setForm({ ...form, breed: e.target.value })} />
          </FormControl>
          <Button type="submit" colorScheme="teal">Update</Button>
        </VStack>
      </form>
    </Box>
  )
}
