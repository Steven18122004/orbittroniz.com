export const metadata = {
  title: "Video to Ghibli Cartoon Converter Online Free | Orbittroniz",
  description: "Apne video ko Ghibli, 3D Pixar, Anime cartoon me badlo online free. Bina editing, 30 second me.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "Arial, sans-serif", background: "#000" }}>
        {children}
      </body>
    </html>
  );
}
