import "./globals.css";

export const metadata = {
  title: "BixoNet: em construção",
  description:
    "Um lugar para calouros se apoiarem na mudança de cidade e no ingresso na universidade.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
