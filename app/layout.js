import '@fontsource/barlow-condensed/600.css';
import '@fontsource/barlow-condensed/700.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/montserrat/400.css';
import '@fontsource/montserrat/500.css';
import './globals.css';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: { default: 'ZENTURA — Wear Your Story', template: '%s — ZENTURA' },
  description: 'Zentura clothing store. Island-wide delivery in Sri Lanka.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
