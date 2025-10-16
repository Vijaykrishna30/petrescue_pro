import React, { useState } from 'react'
import { Box, Heading, Input, Button, FormControl, FormLabel, VStack, Textarea, useToast } from '@chakra-ui/react'
import api from '../lib/api'
import { useNavigate } from 'react-router-dom'

export default function PetRequestForm() {
  const [form, setForm] = useState({ name: '', pet_type: '', breed: '', age: '', color: '', is_vaccinated: false, description: '', pet_status: 'found', vaccinations: '', health_notes: '', report_location: '' })
  const toast = useToast()
  const navigate = useNavigate()

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    try {
      const res = await api.post('/pet/pet-request-form/', {
        ...form,
        age: form.age ? Number(form.age) : null
      })
      toast({ title: 'Submitted', description: `Pet id ${res.data.pet_id}`, status: 'success' })
      navigate('/dashboard')
    } catch (err: any) {
      toast({ title: 'Error', description: err?.response?.data || 'Failed', status: 'error' })
    }
  }

  return (
    <Box p={6}>
      <Heading>Pet Request Form</Heading>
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
          <FormControl>
            <FormLabel>Description</FormLabel>
            <Textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          </FormControl>
          <Button type="submit" colorScheme="teal">Submit Request</Button>
        </VStack>
      </form>
    </Box>
  )
}
