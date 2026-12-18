import "./globals.css";
export const metadata = { title: "FX Dost — EUR/USD Trading Desk", description: "Personal Forex learning dashboard" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
