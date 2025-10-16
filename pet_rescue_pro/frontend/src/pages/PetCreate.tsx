import React, { useState } from 'react'
import { Box, Button, FormControl, FormLabel, Input, Switch, useToast, Image, Heading, VStack } from '@chakra-ui/react'
import api from '../lib/api'
import { useNavigate } from 'react-router-dom'

// Simple MapPicker placeholder. In a follow-up we can replace with Leaflet.
const MapPicker: React.FC<{ latitude?: number | null, longitude?: number | null, onChange: (lat: number | null, lng: number | null) => void }> = ({ latitude, longitude, onChange }) => {
  return (
    <Box borderWidth={1} borderRadius="md" p={4} mt={4} textAlign="center">
      <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <small>Map picker placeholder — click to set coordinates (not implemented)</small>
      </div>
      <Button size="sm" mt={3} onClick={() => onChange(12.9716, 77.5946)}>Set example coords (Bengaluru)</Button>
    </Box>
  )
}

export default function PetCreate() {
  const [name, setName] = useState('')
  const [petType, setPetType] = useState('')
  const [breed, setBreed] = useState('')
  const [age, setAge] = useState<number | ''>('')
  const [color, setColor] = useState('')
  const [location, setLocation] = useState('')
  const [isVaccinated, setIsVaccinated] = useState(false)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [latitude, setLatitude] = useState<number | null>(null)
  const [longitude, setLongitude] = useState<number | null>(null)
  const toast = useToast()
  const navigate = useNavigate()

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null
    setImageFile(f)
    if (f) setPreview(URL.createObjectURL(f))
    else setPreview(null)
  }

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    try {
      const form = new FormData()
      form.append('name', name)
      form.append('pet_type', petType)
      form.append('breed', breed)
      form.append('age', String(age || ''))
      form.append('color', color)
      form.append('location', location)
      form.append('is_vaccinated', String(isVaccinated))
      if (imageFile) form.append('image', imageFile)
      if (latitude !== null) form.append('latitude', String(latitude))
      if (longitude !== null) form.append('longitude', String(longitude))

      const res = await api.post('/pet/pet-request-form/', form, { headers: { 'Content-Type': 'multipart/form-data' } })
      toast({ title: 'Pet request submitted', status: 'success' })
      navigate(`/pets/${res.data.pet_id}`)
    } catch (err: any) {
      console.error(err)
      toast({ title: 'Error submitting pet request', status: 'error', description: err?.response?.data || err.message })
    }
  }

  return (
    <Box p={6}>
      <Heading>Create Pet Request</Heading>
      <form onSubmit={handleSubmit}>
        <VStack spacing={3} mt={4} maxW="md">
          <FormControl>
            <FormLabel>Name</FormLabel>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </FormControl>

          <FormControl>
            <FormLabel>Type</FormLabel>
            <Input value={petType} onChange={(e) => setPetType(e.target.value)} />
          </FormControl>

          <FormControl>
            <FormLabel>Breed</FormLabel>
            <Input value={breed} onChange={(e) => setBreed(e.target.value)} />
          </FormControl>

          <FormControl>
            <FormLabel>Age</FormLabel>
            <Input type="number" value={age} onChange={(e) => setAge(e.target.value === '' ? '' : Number(e.target.value))} />
          </FormControl>

          <FormControl>
            <FormLabel>Color</FormLabel>
            <Input value={color} onChange={(e) => setColor(e.target.value)} />
          </FormControl>

          <FormControl>
            <FormLabel>Location (address)</FormLabel>
            <Input value={location} onChange={(e) => setLocation(e.target.value)} />
          </FormControl>

          <FormControl>
            <FormLabel>Photo (optional)</FormLabel>
            <Input type="file" accept="image/*" onChange={handleFile} />
            {preview && <Image src={preview} alt="preview" mt={2} maxH="200px" />}
          </FormControl>

          <MapPicker latitude={latitude ?? undefined} longitude={longitude ?? undefined} onChange={(lat, lng) => { setLatitude(lat); setLongitude(lng) }} />

          <FormControl display="flex" alignItems="center" mt={4}>
            <FormLabel mb="0">Vaccinated</FormLabel>
            <Switch isChecked={isVaccinated} onChange={(e) => setIsVaccinated(e.target.checked)} />
          </FormControl>

          <Button type="submit" colorScheme="teal">Submit</Button>
        </VStack>
      </form>
    </Box>
  )
}
