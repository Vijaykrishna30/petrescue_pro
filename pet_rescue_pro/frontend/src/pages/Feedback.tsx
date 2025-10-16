import React, { useState } from 'react';
import {
  Box,
  Heading,
  FormControl,
  FormLabel,
  Textarea,
  Input,
  Button,
  VStack,
  useToast,
} from '@chakra-ui/react';
import api from '../lib/api';

export default function Feedback() {
  const [form, setForm] = useState({
    subject: '',
    message: '',
  });
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.subject || !form.message) {
      toast({
        title: 'Error',
        description: 'Please fill out all fields.',
        status: 'error',
      });
      return;
    }

    setLoading(true);
    try {
      await api.post('/feedback/', form);
      toast({
        title: 'Thank you!',
        description: 'Your feedback has been submitted successfully.',
        status: 'success',
      });
      setForm({ subject: '', message: '' });
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err?.response?.data || 'Failed to submit feedback.',
        status: 'error',
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Box p={6}>
      <Heading mb={4}>Feedback</Heading>
      <form onSubmit={handleSubmit}>
        <VStack spacing={4} align="stretch" maxW="md">
          <FormControl>
            <FormLabel>Subject</FormLabel>
            <Input
              placeholder="Feedback subject"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
            />
          </FormControl>

          <FormControl>
            <FormLabel>Message</FormLabel>
            <Textarea
              placeholder="Your feedback or suggestions..."
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
            />
          </FormControl>

          <Button
            colorScheme="teal"
            type="submit"
            isLoading={loading}
            loadingText="Submitting"
          >
            Submit Feedback
          </Button>
        </VStack>
      </form>
    </Box>
  );
}
