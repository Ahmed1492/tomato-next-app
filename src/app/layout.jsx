import './globals.css'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import StoreContextProvider from '@/context/StoreContext'
import { Suspense } from 'react'
import PageLoader from '@/components/PageLoader'
import ScrollToTop from '@/components/ScrollToTop'

export const metadata = {
  title: 'Verdish - Order Your Favourite Food',
  description: 'Order delicious food online with fast delivery.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="fresh bg-white text-fresh-ink" suppressHydrationWarning>
        <StoreContextProvider>
          <Suspense fallback={null}>
            <PageLoader />
          </Suspense>
          <Suspense fallback={null}>
            <ScrollToTop />
          </Suspense>
          {/* Above the popups (z-index 9999) and below the navbar buttons */}
          <ToastContainer position="top-right" autoClose={2500} style={{ zIndex: 10000, top: 96 }} />
          {children}
        </StoreContextProvider>
      </body>
    </html>
  )
}
