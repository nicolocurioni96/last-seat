import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Last Seat",
  description: "Claim an appointment that just opened up.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
