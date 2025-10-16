import React from 'react'
import { Box, Heading, Text, Button, Stack, Container } from '@chakra-ui/react'
import { Link as RouterLink } from 'react-router-dom'

export default function Home() {
  return (
    <Box pt={{ base: '80px', md: '72px' }}>
      <Container maxW="container.lg" py={12}>
        <Stack direction={{ base: 'column', md: 'row' }} spacing={8} align="center">
          <Box flex="1">
            <Heading size="2xl">Help Pets Find Their Way Home 🐶🐱</Heading>
            <Text mt={4} fontSize="lg">Report lost pets, find found pets, and adopt loving companions in your area.</Text>
            <Stack direction="row" mt={6} spacing={3}>
              <Button as={RouterLink} to="/pet-request" colorScheme="teal">Report Lost Pet</Button>
              <Button as={RouterLink} to="/pets" variant="outline">Adopt a Pet</Button>
              <Button as={RouterLink} to="/register" colorScheme="blue">Register Now</Button>
            </Stack>
          </Box>
          <Box flex="1">
            {/* Placeholder image */}
            <Box bg="gray.100" h="300px" borderRadius="md" />
          </Box>
        </Stack>
      </Container>
    </Box>
  )
}
