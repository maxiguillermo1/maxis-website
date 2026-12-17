import { useState } from 'react'
import NextLink from 'next/link'
import Head from 'next/head'
import {
  Box,
  Container,
  Heading,
  HStack,
  Link,
  Text,
  VStack
} from '@chakra-ui/react'
import PhotoViewer from '../components/photo-viewer'
import { getServerSideProps as getChakraProps } from '../components/chakra'
import galleryPhotos from '../lib/gallery-photos.json'

const ROOT = '/images_optimized'
const CATEGORIES = Object.keys(galleryPhotos)

const Gallery = ({ photosByCategory }) => {
  const [category, setCategory] = useState(CATEGORIES[0])
  const [openIndex, setOpenIndex] = useState(null)
  const photos = photosByCategory[category]

  return (
    <>
      <Head>
        <title>Gallery - Maxwell Guillermo</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="Gallery by Maxwell Guillermo" />
      </Head>

      <Box minH="100vh" w="100%" bg="white" color="black" pt={20}>
        <Container
          maxW="container.lg"
          px={{ base: 4, md: 8 }}
          py={8}
          fontFamily="sans-serif"
        >
          <VStack spacing={6} align="flex-start">
            <Link
              as={NextLink}
              href="/"
              fontSize={{ base: 'sm', md: 'md' }}
              color="blue.600"
              textDecoration="none"
              _hover={{ textDecoration: 'underline' }}
            >
              Home
            </Link>

            <Heading
              as="h1"
              fontSize={{ base: '3xl', md: '4xl', lg: '5xl' }}
              fontWeight="700"
              lineHeight="1.2"
              fontFamily="sans-serif"
            >
              Gallery
            </Heading>

            <Text fontSize={{ base: 'sm', md: 'md' }} fontStyle="italic">
              A collection of my favorite photographs
            </Text>

            <HStack role="group" aria-label="Photo category" spacing={5}>
              {CATEGORIES.map(name => (
                <Box
                  as="button"
                  type="button"
                  key={name}
                  aria-pressed={name === category}
                  onClick={() => setCategory(name)}
                  py={2}
                  fontWeight={name === category ? '700' : '400'}
                  borderBottom="2px solid"
                  borderColor={name === category ? 'black' : 'transparent'}
                >
                  {name}{' '}
                  <Text as="span" fontWeight="400" color="gray.600">
                    {photosByCategory[name].length}
                  </Text>
                </Box>
              ))}
            </HStack>

            <Box
              key={category}
              w="100%"
              sx={{ columnCount: [2, 2, 3], columnGap: '12px' }}
            >
              {photos.map((photo, index) => (
                <Box
                  as="button"
                  type="button"
                  key={photo.src}
                  onClick={() => setOpenIndex(index)}
                  aria-label={`Open ${photo.alt}`}
                  display="block"
                  w="100%"
                  mb="12px"
                  borderRadius="8px"
                  overflow="hidden"
                  bg="gray.100"
                  cursor="zoom-in"
                  sx={{ breakInside: 'avoid' }}
                  _focusVisible={{ boxShadow: 'outline' }}
                >
                  {/* A plain img: Chakra would turn width and height into CSS,
                      and without them every photo is 0px tall until it loads,
                      so lazy loading would fetch them all at once. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.thumb}
                    alt=""
                    width={photo.width}
                    height={photo.height}
                    loading="lazy"
                    decoding="async"
                    style={{ display: 'block', width: '100%', height: 'auto' }}
                  />
                </Box>
              ))}
            </Box>
          </VStack>
        </Container>
      </Box>

      <PhotoViewer
        photos={photos}
        index={openIndex}
        onChange={setOpenIndex}
        onClose={() => setOpenIndex(null)}
      />
    </>
  )
}

const shuffle = items => {
  const array = items.slice()
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[array[i], array[j]] = [array[j], array[i]]
  }
  return array
}

// A new order each visit. Shuffling here, not in the component, means the
// server's HTML and the browser agree on it.
export async function getServerSideProps(context) {
  const { props } = await getChakraProps(context)
  const photosByCategory = Object.fromEntries(
    CATEGORIES.map(category => [
      category,
      shuffle(galleryPhotos[category]).map(({ name, width, height }, i) => ({
        src: `${ROOT}/${category}/${name}`,
        thumb: `${ROOT}/thumbs/${category}/${name}`,
        alt: `${category} photo ${i + 1}`,
        width,
        height
      }))
    ])
  )
  return { props: { ...props, photosByCategory } }
}

export default Gallery
