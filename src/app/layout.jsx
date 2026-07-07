import './globals.css'

export const metadata = {
  title: 'NLAAS - Natural Language to AutoCAD Automation Script',
  description: 'AI-powered AutoCAD script generation tool.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
