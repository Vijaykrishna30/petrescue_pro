import React from 'react'
import { Box, Container, Stack, Text, Link, HStack } from '@chakra-ui/react'
import { Link as RouterLink } from 'react-router-dom'

export default function Footer() {
  return (
    <Box bg="gray.50" mt={12} py={6}>
      <Container maxW="container.lg">
        <Stack direction={{ base: 'column', md: 'row' }} justify="space-between" align="center">
          <Text>© {new Date().getFullYear()} PetRescuePro</Text>
          <HStack spacing={4}>
            <Link as={RouterLink} to="/contact">Contact</Link>
            <Link as={RouterLink} to="/about">About</Link>
            <Link as={RouterLink} to="/privacy">Privacy Policy</Link>
          </HStack>
        </Stack>
      </Container>
    </Box>
  )
}
