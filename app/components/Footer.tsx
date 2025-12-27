// components/Footer.tsx

import TextSmall from "./TextSmall";

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const currentDate = new Date().toLocaleDateString("de-DE", {
    year: "numeric",
    month: "short",
  });

  return (
    <footer className="site-footer">
      <div className="footer-content">
        
          <p>© {currentYear} Lena Gieseke | <a href="/impressum" className="underline">Impressum</a>
           <TextSmall text={`Zuletzt aktualisiert: ${currentDate}`} /></p>

          <p className="text-right">Bildrechte: © Maria-Christiane Gieseke. Alle Rechte vorbehalten.
            <TextSmall text={`Scraping oder Nutzung für KI-Training untersagt.`} />
          </p>
     </div>
      
    </footer>
  );
};

export default Footer;