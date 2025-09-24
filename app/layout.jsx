import "./globals.css";

export const metadata = {
  title: "Certi-Chain",
  description: "Blockchain based certificate verification",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-blue-50">{children}</body>
    </html>
  );
}
