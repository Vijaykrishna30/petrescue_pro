import React from 'react'
import { Center, Spinner } from '@chakra-ui/react'

export default function Loading() {
  return (
    <Center w="100%" h="60vh">
      <Spinner size="xl" />
    </Center>
  )
}
