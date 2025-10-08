import "./globals.css";

export const metadata = {
  title: "AI Canvas - Smart Canvas App",
  description: "A responsive canvas application with export functionality",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
