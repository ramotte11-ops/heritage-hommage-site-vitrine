import "./polices/theme.scss";
import "@/public/assets/scss/main.scss";
import "react-toastify/dist/ReactToastify.css";
import Script from "next/script";
import { ToastContainer } from "react-toastify";
import LayoutWrapper from "@/components/common/LayoutWrapper";

// Document des pages HERITAGE publiées, commun aux trois langues. Chaque langue
// a son propre layout racine (app/(fr), app/(en), app/(es)) : la langue est
// ainsi déclarée sur <html> dès le HTML servi, et les pages restent statiques.
// Les démos du template gardent leur layout d'origine : app/(demos)/layout.js.
export default function HeritageDocument({ langue, children }) {
  return (
    <html lang={langue}>
      <body>
        <Script src="/assets/js/smooth.js" strategy="beforeInteractive" />
        <LayoutWrapper>
          <ToastContainer
            position="top-right"
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
          />
          {children}
        </LayoutWrapper>
      </body>
    </html>
  );
}
