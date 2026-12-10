import ReactGA from 'react-ga4';
import { GoogleAnalytics, YouTubeEmbed } from '@next/third-parties/google';
import YouTube from 'react-youtube';
import { Analytics } from '@vercel/analytics/react';
import { useState } from 'react';
import LiteYouTubeEmbed from 'react-lite-youtube-embed';

ReactGA.initialize('G-TEST');

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <main>
      <h1>Hello</h1>
      <img src="/hero.avif" alt="" width={1200} height={600} />
      <button onClick={() => setOpen(!open)}>{open ? 'Chiudi' : 'Apri'}</button>
      <YouTube videoId="abc" />
      <LiteYouTubeEmbed id="abc" title="Video" />
      <GoogleAnalytics gaId="G-TEST" />
      <Analytics />
    </main>
  );
}
