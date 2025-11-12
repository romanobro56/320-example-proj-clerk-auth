import '@/styles/globals.css';
import type { AppProps } from 'next/app';
import { ensurePackageName } from '@/utils/globals';

// Ensure packageName is globally available
const packageName = ensurePackageName();

export default function App({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
} 