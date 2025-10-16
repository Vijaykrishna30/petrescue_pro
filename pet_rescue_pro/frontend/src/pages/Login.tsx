import React, { useState } from 'react';
import { Box, Heading, Input, Button, FormControl, FormLabel, VStack, useToast } from '@chakra-ui/react';
import { useAuth } from '../context/auth';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({ email: '', password: '' });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
  // backend expects username field to contain the user's email
  await login(form.email, form.password);
      toast({ title: 'Logged in successfully', status: 'success' });
      navigate('/dashboard');
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err?.response?.data?.detail || 'Login failed',
        status: 'error',
      });
    }
  }

  return (
    <Box p={6}>
      <Heading>Login</Heading>
      <form onSubmit={submit}>
        <VStack spacing={3} mt={4} maxW="md">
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
          <Button type="submit" colorScheme="teal">
            Login
          </Button>
        </VStack>
      </form>
    </Box>
  );
}
