import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
    return (
        <Html lang="id">
            <Head>
                <meta name="application-name" content="SAPA KELUARGA Puskesmas" />
                <meta name="apple-mobile-web-app-capable" content="yes" />
                <meta name="apple-mobile-web-app-status-bar-style" content="default" />
                <meta name="apple-mobile-web-app-title" content="SAPA KELUARGA" />
                <meta name="theme-color" content="#4361ee" />
                <link rel="manifest" href="/manifest.webmanifest" />
                <link rel="apple-touch-icon" href="/icons/icon-192.png" />
                <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800&display=swap" />
            </Head>
            <body>
                <Main />
                <NextScript />
            </body>
        </Html>
    );
}
