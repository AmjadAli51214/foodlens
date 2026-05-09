import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'FoodLens — AI Food Detector',
  description: 'Upload any food photo and AI will identify it instantly',
  icons: {
    icon: 'https://notsoseriouseats.com/wp-content/uploads/2017/07/cropped-favicon-2.png',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
