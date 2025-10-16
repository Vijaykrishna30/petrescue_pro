import React from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/auth'
import { Box, Flex, Heading, Spacer, Button, Link, IconButton, useDisclosure, Stack, useColorMode, IconButtonProps } from '@chakra-ui/react'

export default function TopNav() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { isOpen, onOpen, onClose } = useDisclosure()

  function handleLogout() {
    logout()
    navigate('/login')
    onClose()
  }

  return (
    <Box bg="teal.600" color="white" px={4} py={3} position="fixed" top={0} left={0} right={0} zIndex={50} boxShadow="sm">
      <Flex alignItems="center" maxW="1200px" mx="auto">
        <Heading size="md">PetRescuePro</Heading>
        <Spacer />

        <Stack direction={{ base: 'column', md: 'row' }} display={{ base: 'none', md: 'flex' }} spacing={6} alignItems="center">
          <Link as={RouterLink} to="/">Home</Link>
          <Link as={RouterLink} to="/feedback">Feedback</Link>
          {user ? (
            <>
              <Link as={RouterLink} to="/dashboard">Dashboard</Link>
              <Link as={RouterLink} to="/pets">My Pets</Link>
              <Button onClick={handleLogout} colorScheme="whiteAlpha" variant="solid" bg="white" color="teal.600">Logout</Button>
            </>
          ) : (
            <>
              <Link as={RouterLink} to="/login">Login</Link>
              <Link as={RouterLink} to="/register">Register</Link>
            </>
          )}
        </Stack>

        <Box display={{ base: 'flex', md: 'none' }} alignItems="center">
          <ColorModeToggle mr={2} />
          <IconButton aria-label="Toggle menu" onClick={isOpen ? onClose : onOpen} icon={<Box as="span">{isOpen ? '✕' : '☰'}</Box>} />
        </Box>
      </Flex>

      {isOpen && (
        <Box display={{ base: 'block', md: 'none' }} bg="teal.700" mt={2} px={4} pb={3}>
          <Stack spacing={2}>
            <Link as={RouterLink} to="/" onClick={onClose}>Home</Link>
            <Link as={RouterLink} to="/feedback" onClick={onClose}>Feedback</Link>
            {user ? (
              <>
                <Link as={RouterLink} to="/dashboard" onClick={onClose}>Dashboard</Link>
                <Link as={RouterLink} to="/pets" onClick={onClose}>My Pets</Link>
                <Button onClick={handleLogout} colorScheme="whiteAlpha" variant="solid" bg="white" color="teal.600">Logout</Button>
              </>
            ) : (
              <>
                <Link as={RouterLink} to="/login" onClick={onClose}>Login</Link>
                <Link as={RouterLink} to="/register" onClick={onClose}>Register</Link>
              </>
            )}
          </Stack>
        </Box>
      )}
    </Box>
  )
}

function ColorModeToggle(props: IconButtonProps) {
  const { colorMode, toggleColorMode } = useColorMode()
  // Use simple emoji for the toggle icon to avoid adding the @chakra-ui/icons dependency
  const icon = colorMode === 'light' ? '🌙' : '☀️'
  return (
    <IconButton aria-label="Toggle color mode" onClick={toggleColorMode} icon={<Box as="span">{icon}</Box>} {...props} />
  )
}
