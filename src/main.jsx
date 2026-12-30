import React from 'react';
import { createRoot } from 'react-dom/client';
import { BeachRunner } from './components/BeachRunner';
import { groupPhotosByMonth } from './game/photos';
import './styles/base.css';

const monthPhotos = groupPhotosByMonth(import.meta.glob(
  '../assets/months/[01][0-9]/*.{[jJ][pP][gG],[jJ][pP][eE][gG],[pP][nN][gG],[wW][eE][bB][pP],[aA][vV][iI][fF],[gG][iI][fF]}',
  { eager: true, import: 'default', query: '?url&no-inline' },
));

const musicFiles = import.meta.glob('../assets/music/*.mp3', {
  eager: true, import: 'default', query: '?url&no-inline',
});
const musicUrl = musicFiles['../assets/music/gameplay.mp3'];
const birthdayMusicUrl = musicFiles['../assets/music/birthday.mp3'];

const currentUrl = new URL(window.location.href);
const preview = currentUrl.searchParams.get('preview') === 'my-khe';

function exitPreview() {
  currentUrl.searchParams.delete('preview');
  window.location.replace(currentUrl.href);
}

createRoot(document.getElementById('root')).render(
  <BeachRunner photosByMonth={monthPhotos} musicUrl={musicUrl} birthdayMusicUrl={birthdayMusicUrl}
    preview={preview} onExit={exitPreview} />,
);
