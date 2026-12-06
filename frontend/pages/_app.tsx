import type { AppProps } from 'next/app';
import { ReactElement, ReactNode } from 'react';
import DefaultLayout from '../components/Layouts/DefaultLayout';
import { Provider } from 'react-redux';
import store from '../store/index';
import Head from 'next/head';
import Script from 'next/script';
import { appWithI18Next } from 'ni18n';
import { ni18nConfig } from 'ni18n.config.ts';
import 'react-perfect-scrollbar/dist/css/styles.css';
import '../styles/tailwind.css';
import { NextPage } from 'next';
import { AuthProvider } from '@/src/context/AuthContext';

export type NextPageWithLayout<P = {}, IP = P> = NextPage<P, IP> & {
    getLayout?: (page: ReactElement) => ReactNode;
};

type AppPropsWithLayout = AppProps & {
    Component: NextPageWithLayout;
};

const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

const App = ({ Component, pageProps }: AppPropsWithLayout) => {
    const getLayout = Component.getLayout ?? ((page) => <DefaultLayout>{page}</DefaultLayout>);

    return (
        <Provider store={store}>
            <AuthProvider>
                <Head>
                    <title>SAPA KELUARGA | Aplikasi Pendataan Keluarga Puskesmas</title>
                    <meta charSet="UTF-8" />
                    <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
                    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
                    <meta name="description" content="Aplikasi PWA pendataan kesehatan keluarga oleh Kader dan monitoring Petugas Puskesmas" />
                    <link rel="icon" href="/icons/icon-192.png" />
                </Head>

                {googleClientId ? (
                    <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" />
                ) : null}

                {getLayout(<Component {...pageProps} />)}
            </AuthProvider>
        </Provider>
    );
};

export default appWithI18Next(App, ni18nConfig);
