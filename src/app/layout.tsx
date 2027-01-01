import "./style.css";
export const metadata = { title: "SnapIntent · Screenshot library" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script id="initial-theme">{`try {
          var theme = localStorage.getItem("snapintent.theme");
          if (theme === "dark" || theme === "light") document.documentElement.dataset.theme = theme;
        } catch {}`}</script>
      </head>
      <body>{children}</body>
    </html>
  );
}
