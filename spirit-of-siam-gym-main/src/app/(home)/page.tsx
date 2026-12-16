import Script from "next/script";
import { homeMarkup } from "./home-markup";

// The homepage is the original static site, migrated as-is:
// - markup: ./home-markup.ts (the old <body>)
// - styles: ./home.css (the old <style>)
// - behaviour: /public/home.js (the old <script>: nav, EN/ES switcher, shop section, etc.)
// The script runs once after the page loads, exactly like the old inline script.
export default function HomePage() {
  return (
    <>
      <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: homeMarkup }} />
      <Script src="/home.js" strategy="afterInteractive" />
    </>
  );
}
