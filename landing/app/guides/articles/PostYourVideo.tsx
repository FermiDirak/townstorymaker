import Image from 'next/image';
import Link from 'next/link';
import CopyButton from '../../../components/CopyButton';
import { Sources, Step } from '../../../components/GuideParts';
import styles from './PostYourVideo.module.css';

const posts = [
  {
    law: 'In this town, buses can’t use the bridge.',
    trouble: 'Our driver wears flippers.',
    picture: 'cast-bus-driver',
    alt: 'A worried bus driver in a purple uniform and big yellow flippers',
  },
  {
    law: 'In this town, you can’t go home for things you forgot.',
    trouble: 'The new kid brought the house.',
    picture: 'cast-new-kid',
    alt: 'A small kid in a pink hoodie wearing a giant green backpack',
  },
];

interface Setting {
  /** What the app calls it. */
  name: string;
  pick: string;
  why: string;
}

const apps: { name: string; settings: Setting[] }[] = [
  {
    name: 'TikTok',
    settings: [
      { name: 'Who can see it', pick: 'Everyone', why: 'Make your account public first.' },
      { name: 'AI-generated content', pick: 'On', why: 'Under More options. Cartoons count, and it won’t hurt your reach.' },
      { name: 'Select cover', pick: 'Your best face', why: 'Do it before you post.' },
    ],
  },
  {
    name: 'YouTube Shorts',
    settings: [
      { name: 'Visibility', pick: 'Public', why: 'Under 18, it starts on Private.' },
      { name: 'Made for kids?', pick: 'Be honest', why: 'Aimed at under-13s, even partly? Yes. If not, No.' },
      { name: 'AI use', pick: 'Usually No', why: 'Cartoon towns don’t need it. AI music does. It’s in the YouTube Studio app.' },
      { name: 'Edit thumbnail', pick: 'Your best face', why: 'Also in YouTube Studio, after you post.' },
    ],
  },
  {
    name: 'Instagram Reels',
    settings: [
      { name: 'Your account', pick: 'Public', why: 'Under 16, a parent has to approve it.' },
      { name: 'Add AI label', pick: 'It depends', why: 'On for an AI song or a real-sounding AI voice. Forget, and Instagram won’t recommend it.' },
      { name: 'Edit cover', pick: 'Your best face', why: 'You can’t change it later.' },
    ],
  },
];

const checks = [
  'Watch it on your phone with the sound on.',
  'Read the words on screen. Fix any typos.',
  'Make sure your caption doesn’t spoil the twist.',
  'Look for your real name, school or street. Take them out.',
];

export default function PostYourVideo() {
  return (
    <>
      <p className="lead">You can do everything right tonight and still post to nobody.</p>
      <p>If you’re under 18, all three apps start you on private. We’ll fix that in step 4.</p>

      <Step number={1} title="Get it on your phone">
        <div className={styles.file}>
          <span className={styles.shape} aria-hidden="true">9:16</span>
          <div>
            <strong>Your exported video</strong>
            <span>1080 × 1920, MP4</span>
            <span className={styles.fits}>Fits all three. Don’t crop it.</span>
          </div>
        </div>
        <p>Click <strong>Exports</strong>, then <strong>Export video</strong>, and the app shows you the file.</p>
        <ul>
          <li><strong>Mac to iPhone:</strong> click AirDrop in Finder’s sidebar, then drag the video onto your phone.</li>
          <li><strong>Windows or Android:</strong> put it in Google Drive, then download it on your phone.</li>
        </ul>
      </Step>

      <Step number={2} title="Steal this caption">
        <p>Say the law. Say who it ruined. Stop before the twist.</p>
        <div className={styles.posts}>
          {posts.map(({ law, trouble, picture, alt }) => (
            <div key={picture} className={styles.post}>
              <Image src={`/guides/pics/${picture}.jpg`} alt={alt} width={480} height={720} sizes="(max-width: 760px) 45vw, 350px" />
              <p><strong>{law}</strong> {trouble}</p>
              <CopyButton text={`${law} ${trouble}`} label={`the caption: ${law}`} />
            </div>
          ))}
        </div>
        <p>YouTube also wants a title, 100 characters at most. Use the first sentence.</p>
      </Step>

      <Step number={3} title="Pick the panic face">
        <p>Your cover is tiny on a profile. So is this Mayor.</p>
        <div className={styles.covers}>
          <figure>
            <Image src="/guides/pics/size-wide.jpg" alt="The Mayor, small and far away in the street" width={540} height={960} sizes="150px" />
            <figcaption>Who’s that?</figcaption>
          </figure>
          <figure>
            <Image src="/guides/clips/looked.jpg" alt="The Mayor’s shocked face, close up" width={540} height={960} sizes="150px" />
            <figcaption>What did he SEE?</figcaption>
          </figure>
        </div>
      </Step>

      <Step number={4} title="Fix the sneaky settings">
        <p>Going public means strangers can watch. Under 18? Ask a parent first.</p>
        <div className={styles.apps}>
          {apps.map(({ name, settings }) => (
            <section key={name}>
              <h3>{name}</h3>
              <dl>
                {settings.map(({ name: setting, pick, why }) => (
                  <div key={setting}>
                    <dt>{setting}</dt>
                    <dd><b>{pick}</b><span>{why}</span></dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
        <p>All three are 13 and up, older in some places. Under 16, TikTok keeps you off strangers’ For You pages, even when you’re public.</p>
      </Step>

      <Step number={5} title="Last look, then post">
        <div className={styles.checks}>
          {checks.map((check) => <label key={check}><input type="checkbox" />{check}</label>)}
        </div>
        <p>Longer than three minutes isn’t a Short, and Instagram won’t show it to new people. Past one minute, a claimed song gets your Short blocked.</p>
        <p>Posted? Ask a friend who doesn’t follow you to find it. If they can’t, back to step 4.</p>
      </Step>

      <p>Only your friend watched? <Link href="/guides/no-views">Fix that here.</Link> They want another? <Link href="/guides/make-a-series">Go back to town.</Link></p>

      <Sources
        checked="December 2026"
        links={[
          ['TikTok: posting a video', 'https://support.tiktok.com/en/using-tiktok/creating-videos/making-a-post'],
          ['TikTok: covers', 'https://support.tiktok.com/en/using-tiktok/creating-videos/editing-posting-and-deleting'],
          ['TikTok: AI label', 'https://support.tiktok.com/en/using-tiktok/creating-videos/ai-generated-content'],
          ['TikTok: ages and private accounts', 'https://support.tiktok.com/en/account-and-privacy/account-privacy-settings/privacy-and-safety-settings-for-users-under-age-18'],
          ['TikTok: who can see a post', 'https://support.tiktok.com/en/account-and-privacy/account-privacy-settings/video-visibility'],
          ['TikTok: why a video isn’t recommended', 'https://www.tiktok.com/creator-academy/en/article/video-not-recommended'],
          ['YouTube: uploading a Short', 'https://support.google.com/youtube/answer/12779649?hl=en&co=GENIE.Platform%3DiOS'],
          ['YouTube: three-minute Shorts and songs', 'https://support.google.com/youtube/answer/15424877?hl=en'],
          ['YouTube: made for kids', 'https://support.google.com/youtube/answer/9528076?hl=en'],
          ['YouTube: AI use', 'https://support.google.com/youtube/answer/14328491?hl=en&co=GENIE.Platform%3DiOS'],
          ['YouTube: thumbnails', 'https://support.google.com/youtube/answer/72431?hl=en&co=GENIE.Platform%3DiOS'],
          ['Google account ages', 'https://support.google.com/accounts/answer/1350409?hl=en'],
          ['Instagram: sharing a reel', 'https://help.instagram.com/225190788256708/?cms_platform=iphone-app'],
          ['Instagram: reel sizes and covers', 'https://help.instagram.com/1038071743007909'],
          ['Instagram: AI label', 'https://help.instagram.com/761121959519495/?cms_platform=iphone-app'],
          ['Instagram: Teen Accounts', 'https://help.instagram.com/995996839195964'],
          ['Instagram: minimum ages', 'https://help.instagram.com/517920941588885'],
          ['Apple: AirDrop', 'https://support.apple.com/en-us/102538'],
          ['Google Drive: downloading', 'https://support.google.com/drive/answer/2423534?hl=en&co=GENIE.Platform%3DAndroid'],
        ]}
      />
    </>
  );
}
