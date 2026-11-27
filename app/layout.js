export const metadata = { title: 'Orbittroniz - Robo OS', description: 'Fleet Management Software for Robotics' }

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: '#0B1220', fontFamily: 'Inter, system-ui, sans-serif' }}>
        {children}
      </body>
    </html>
  )
}
