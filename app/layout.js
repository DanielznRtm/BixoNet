import "./globals.css";

export const metadata = {
  title: "Repúblicas de Sorocaba",
  description:
    "Lista de repúblicas estudantis da UNESP e da UFSCar em Sorocaba.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
