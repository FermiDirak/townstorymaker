export interface PopularSong {
  title: string;
  artist: string;
  length: string;
  url: string;
}

/** Sites that turn a YouTube link into a music file. */
export const converterSites = [
  { name: 'savemp3.net', url: 'https://savemp3.net/' },
  { name: 'youtube-mp4.com', url: 'https://youtube-mp4.com/youtube-to-mp3/' },
];

/** Songs people often use in these kinds of shorts. */
export const popularSongs: PopularSong[] = [
  {
    title: 'In this Town background music', artist: 'SamBeCookin', length: '3:02', url: 'https://www.youtube.com/watch?v=Ja7Ffpio8ng',
  },
  {
    title: '7 Weeks 3 Days (Backrooms Version)', artist: 'DJ Kartier', length: '2:46', url: 'https://www.youtube.com/watch?v=67ktSmxCniA',
  },
  {
    title: 'Hero (Prod. by Primary) (Inst.)', artist: 'Meego', length: '3:56', url: 'https://www.youtube.com/watch?v=o2OD9viHZaY',
  },
  {
    title: 'Fallen Down', artist: 'Toby Fox', length: '0:58', url: 'https://www.youtube.com/watch?v=qH5hM1ILuFQ',
  },
  {
    title: 'Hide (Raw)', artist: 'Dorian Concept', length: '1:00', url: 'https://www.youtube.com/watch?v=xnWY3YRZlfc',
  },
  {
    title: 'hey kids (instrumental) slowed+reverb', artist: 'mehekthefirst', length: '2:18', url: 'https://www.youtube.com/watch?v=mT_-CrVgUPA',
  },
  {
    title: "It's just a burning memory", artist: 'The Caretaker', length: '3:32', url: 'https://www.youtube.com/watch?v=xADSDapqn9o',
  },
  {
    title: 'Cry', artist: 'Cigarettes After Sex', length: '4:17', url: 'https://www.youtube.com/watch?v=ozQd4AxOtLI',
  },
];
