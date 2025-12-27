import Image from "next/image";

const Impressum = () => {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:py-12 lg:py-16">
      <h1>Impressum</h1>

      <p className="mt-8">
        <strong>Lena Gieseke</strong><br />
        Marlene-Dietrich-Allee 11<br />
        14482 Potsdam<br />
        Deutschland
      </p>

      <p>
        E-mail:
        <Image
          src="/img/email_01.png"
          alt="Email Adresse"
          width={120}
          height={120}
          className="w-42 sm:w-50 md:w-58 ml-4 h-auto inline-block"
        />
      </p>

     <h3 className="mt-8">Verantwortlich gemäß § 18 Abs. 2 MStV</h3>
        <p className="mt-8">
        Lena Gieseke<br />
        (Anschrift wie oben)
        </p>

        <h3 className="mt-8">Haftungsausschluss</h3>
        <p className="mt-8">
        Wir übernehmen keine Haftung für die Inhalte externer Links. Für den Inhalt der verlinkten Seiten sind ausschließlich deren Betreiber verantwortlich.
        </p>

        <h3 className="mt-8">Nutzungsbedingungen</h3>
        <p className="mt-8">
        Die Inhalte dieser Website dürfen nicht abgerufen, weiter verwendet, kopiert oder für das Training von Machine-Learning-Modellen oder für automatisiertes Data Mining verwendet werden.
        </p>
    </main>
  );
};

export default Impressum;