import { useEffect, useRef } from 'react'
import Head from 'next/head'
import dynamic from 'next/dynamic'
import NavBar from '../navbar'
import { Box, Container, useColorMode } from '@chakra-ui/react'
import Footer from '../footer'
import VoxelDogLoader from '../voxel-dog-loader'

const LazyVoxelDog = dynamic(() => import('../voxel-dog'), {
  ssr: false,
  loading: () => <VoxelDogLoader />
})

const SITE_URL = 'https://maxi-g.com'
const SHARE_IMAGE = `${SITE_URL}/images/share.png`
const MINIMAL_PAGES = ['/', '/writings', '/gallery', '/kairo']

const Main = ({ children, router }) => {
  // Match on pathname: asPath includes the query, so /?fbclid=... would miss.
  const { pathname } = router
  const isIndexPage = pathname === '/'
  const isMinimalPage = MINIMAL_PAGES.includes(pathname)
  const isLegacyPage = pathname.startsWith('/legacy')
  const pageUrl = SITE_URL + router.asPath.split(/[?#]/)[0]
  const { colorMode, setColorMode } = useColorMode()
  const legacyInitializedRef = useRef(false)

  useEffect(() => {
    // Keep legacy pages dark by default, but allow user toggle.
    if (isLegacyPage) {
      if (!legacyInitializedRef.current) {
        legacyInitializedRef.current = true
        if (colorMode !== 'dark') setColorMode('dark')
      }
      return
    }

    legacyInitializedRef.current = false
    if (colorMode !== 'light') {
      setColorMode('light')
    }
  }, [colorMode, isLegacyPage, setColorMode])
  
  return (
    <Box as="main" pb={isIndexPage ? 0 : 8} bg={isLegacyPage ? undefined : isMinimalPage ? 'white' : undefined}>
      <Head>
        
        
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="Maxi's homepage" />
        <meta name="author" content="Maxwell Guillermo" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="shortcut icon" href="/favicon.ico" type="image/x-icon" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@astrofying" />
        <meta name="twitter:creator" content="@astrofying" />
        <meta name="twitter:image" content={SHARE_IMAGE} />
        <meta property="og:site_name" content="Maxi Guillermo" />
        <meta property="og:title" content="Maxi Guillermo" />
        <meta
          property="og:description"
          content="Studied computer science, becoming a registered nurse, and building Kairo, an app for remembering how each day felt."
        />
        <meta property="og:image" content={SHARE_IMAGE} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:type" content="website" />

        <title>Maxwell Guillermo</title>
      </Head>

      {!isMinimalPage && <NavBar path={router.asPath} />}

      <Container maxW={isMinimalPage ? '100%' : 'container.md'} pt={isMinimalPage ? 0 : 125} px={isMinimalPage ? 0 : undefined}>
        

        {children}
        {!isMinimalPage && <LazyVoxelDog />}
        {!isMinimalPage && <Footer />}
      </Container>
    </Box>
  )
}

export default Main;
