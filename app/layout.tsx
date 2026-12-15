import "@fontsource-variable/plus-jakarta-sans/index.css";
import "./style.css";
import { Shell } from "./ui";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{document.documentElement.dataset.theme=JSON.parse(localStorage.getItem('springpath:v1')||'{}').theme||'System'}catch{}`,
          }}
        />
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
