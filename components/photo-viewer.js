import { useEffect, useRef } from 'react'
import {
  Box,
  Flex,
  IconButton,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  Text
} from '@chakra-ui/react'
import { ChevronLeftIcon, ChevronRightIcon } from '@chakra-ui/icons'

const SWIPE_PX = 50

// Full-screen view of one photo. `index` is null when closed.
const PhotoViewer = ({ photos, index, onChange, onClose }) => {
  const touchStart = useRef(null)
  const isOpen = index !== null
  const photo = isOpen ? photos[index] : null

  const step = by => onChange((index + by + photos.length) % photos.length)

  // Fetch the neighbors so the next step is instant.
  useEffect(() => {
    if (index === null) return
    for (const by of [1, -1]) {
      const neighbor = new window.Image()
      neighbor.src = photos[(index + by + photos.length) % photos.length].src
    }
  }, [index, photos])

  const onKeyDown = event => {
    if (event.key === 'ArrowRight') step(1)
    if (event.key === 'ArrowLeft') step(-1)
  }

  const onTouchStart = event => {
    // Two fingers means pinch-zoom, not a swipe.
    touchStart.current =
      event.touches.length === 1
        ? { x: event.touches[0].clientX, y: event.touches[0].clientY }
        : null
  }

  const onTouchEnd = event => {
    const start = touchStart.current
    touchStart.current = null
    if (!start) return
    const dx = event.changedTouches[0].clientX - start.x
    const dy = event.changedTouches[0].clientY - start.y
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) {
      step(dx < 0 ? 1 : -1)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="full" motionPreset="none">
      <ModalContent
        bg="white"
        color="black"
        h="100dvh"
        minH="0"
        aria-label="Photo viewer"
        onKeyDown={onKeyDown}
      >
        <ModalCloseButton size="lg" zIndex={1} />
        <ModalBody
          display="flex"
          flexDirection="column"
          minH="0"
          px={{ base: 3, md: 8 }}
          pt={14}
          pb={4}
        >
          {photo && (
            <Box
              flex="1"
              minH="0"
              onTouchStart={onTouchStart}
              onTouchEnd={onTouchEnd}
            >
              {/* The thumbnail is already loaded, so it stands in until the
                  full photo arrives on top of it. */}
              <Box
                as="img"
                key={photo.src}
                src={photo.src}
                alt={photo.alt}
                w="100%"
                h="100%"
                objectFit="contain"
                draggable={false}
                sx={{
                  background: `url(${photo.thumb}) center / contain no-repeat`
                }}
              />
            </Box>
          )}
          <Flex align="center" justify="center" gap={4} pt={4}>
            <IconButton
              aria-label="Previous photo"
              icon={<ChevronLeftIcon boxSize={6} />}
              variant="outline"
              borderColor="gray.300"
              color="black"
              isRound
              onClick={() => step(-1)}
            />
            <Text
              minW="4.5em"
              textAlign="center"
              fontSize="sm"
              aria-live="polite"
              sx={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {isOpen ? `${index + 1} / ${photos.length}` : ''}
            </Text>
            <IconButton
              aria-label="Next photo"
              icon={<ChevronRightIcon boxSize={6} />}
              variant="outline"
              borderColor="gray.300"
              color="black"
              isRound
              onClick={() => step(1)}
            />
          </Flex>
        </ModalBody>
      </ModalContent>
    </Modal>
  )
}

export default PhotoViewer
