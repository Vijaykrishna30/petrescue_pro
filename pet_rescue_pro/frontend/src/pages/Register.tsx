import React, { useState } from 'react';
import { Box, Heading, Input, Button, FormControl, FormLabel, VStack, useToast } from '@chakra-ui/react';
import { useAuth } from '../context/auth';
import { useNavigate } from 'react-router-dom';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    phone: '',
    address: '',
  });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    // Basic client-side validation
    if (!form.email || !form.password) {
      toast({ title: 'Validation', description: 'Email and password are required', status: 'warning' });
      return;
    }
    if (form.password.length < 6) {
      toast({ title: 'Validation', description: 'Password must be at least 6 characters', status: 'warning' });
      return;
    }

    try {
      // ensure backend username matches email so users can login using email
      const payload = { ...form, username: form.email };
      await register(payload);
      toast({ title: 'Registered successfully', status: 'success' });
      navigate('/login');
    } catch (err: any) {
      // The backend often returns a dict of field errors. Normalize it for display.
      const data = err?.response?.data;
      let description = 'Registration failed';
      if (data) {
        if (typeof data === 'string') description = data;
        else if (data.detail) description = data.detail;
        else if (typeof data === 'object') {
          // convert { field: [errors] } into readable lines
          const parts: string[] = [];
          Object.entries(data).forEach(([k, v]) => {
            if (Array.isArray(v)) parts.push(`${k}: ${v.join(', ')}`);
            else parts.push(`${k}: ${String(v)}`);
          });
          description = parts.join(' \n ');
        } else description = JSON.stringify(data);
      }

      toast({ title: 'Error', description, status: 'error', duration: 9000, isClosable: true });
    }
  }

  return (
    <Box p={6} maxW="lg" mx="auto">
      <Heading>Register</Heading>
      <form onSubmit={submit}>
        <VStack spacing={3} mt={4} maxW="md">
          <FormControl>
            <FormLabel>Username (optional)</FormLabel>
            <Input
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
            />
          </FormControl>
          <FormControl>
            <FormLabel>Email</FormLabel>
            <Input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </FormControl>
          <FormControl>
            <FormLabel>Password</FormLabel>
            <Input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </FormControl>
          <FormControl>
            <FormLabel>Phone</FormLabel>
            <Input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </FormControl>
          <FormControl>
            <FormLabel>Address</FormLabel>
            <Input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </FormControl>
          <Button type="submit" colorScheme="teal">
            Register
          </Button>
        </VStack>
      </form>
    </Box>
  );
}
