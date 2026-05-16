import "../styles/globals.css";
import Head from "next/head";
import { I18nProvider } from "../lib/i18n";

export default function App({ Component, pageProps }) {
  return (
    <I18nProvider>
      <Head>
        <title>Bravo Queue AI — Real-time Kassa Monitoring</title>
        <meta name="viewport" content="width=device-width,initial-scale=1" />
      </Head>
      <Component {...pageProps} />
    </I18nProvider>
  );
}
