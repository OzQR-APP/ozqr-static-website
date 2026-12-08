import "../[locale]/globals.css";
import "./standalone.css";

// Same bare shell the original legal and account-deletion pages used:
// no navbar/footer, default font, English.
export default function StandaloneLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
