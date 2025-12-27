import { Montserrat } from "next/font/google";

import Footer from "./components/Footer";
import Header from "./components/Header";

import "./globals.css";



const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-montserrat",
  display: "swap",
});

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" className={montserrat.variable}>
        <head>
            <meta name="ai-model-training" content="no" />
        </head>


        {/* Turns the whole page into a 
            vertical flexbox that spans 
            the full viewport height.
            • The header sits at the top.
            • The footer sticks to the bottom (if content is short).
            • The <main> expands (flex-grow) to fill everything in between.
        */}
        <body className="flex flex-col min-h-screen">
            <Header />
            {/* Make the main area take up all available space 
                and fill the screen width. 
            */}
            <main className="flex-grow w-full">
                {/* 
                • Centers the content (mx-auto),
                • Gives horizontal breathing room (px-* responsive padding),
                • Caps the maximum width (max-w-[min(90vw,1600px)] 
                    → no ultra-wide text lines on big monitors).
                */}
                <div className="mx-auto px-4 sm:px-6 lg:px-8 max-w-[min(90vw,1600px)]">
                    {children}
                </div>
            </main>
                
            <Footer />
        </body>
        </html>
    );
}