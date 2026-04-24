export const metadata = {
  title: "Bajaj Full Stack Challenge - Node Processor",
  description: "SRM Full Stack Engineering Challenge Submision",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
