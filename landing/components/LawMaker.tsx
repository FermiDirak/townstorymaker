'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import type LawFilm from '../town/LawFilm';
import type { Law } from '../town/LawFilm';
import runWhileVisible, { prefersStillness } from './runWhileVisible';

const IDEAS = ['whistle', 'own a ladder', 'say goodbye', 'eat soup'];
const NARRATORS = [['narrator', 'Me'], ['grandma', 'Grandma'], ['baker', 'The baker'], ['teacher', 'The teacher'], ['child', 'The kid']] as const;
const MOODS = [['day', 'Day'], ['sunset', 'Sunset'], ['night', 'Night']] as const;

export default function LawMaker() {
  const screen = useRef<HTMLDivElement>(null);
  const film = useRef<LawFilm | null>(null);
  const [draft, setDraft] = useState('whistle');
  const [law, setLaw] = useState<Law>({ rule: 'whistle', narrator: 'narrator', mood: 'day' });
  const [status, setStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  const latest = useRef(law);

  const shoot = async (next: Law) => {
    latest.current = next;
    if (!film.current) return;
    await film.current.film(next);
    if (prefersStillness()) film.current?.drawStill();
  };

  useEffect(() => {
    const element = screen.current!;
    let isGone = false;
    let stop = () => {};
    const start = async () => {
      const { default: Film } = await import('../town/LawFilm');
      if (isGone) return;
      const made = new Film();
      film.current = made;
      await shoot(latest.current);
      if (isGone) return;
      element.append(made.canvas);
      setStatus('ready');
      if (!prefersStillness()) stop = runWhileVisible(element, (seconds) => made.draw(seconds));
    };
    const observer = new IntersectionObserver(([{ isIntersecting }]) => {
      if (!isIntersecting) return;
      observer.disconnect();
      start().catch((error) => {
        console.warn('The law film could not start.', error);
        setStatus('unavailable');
      });
    }, { rootMargin: '400px' });
    observer.observe(element);
    return () => {
      isGone = true;
      observer.disconnect();
      stop();
      film.current?.canvas.remove();
      film.current?.dispose();
      film.current = null;
    };
  }, []);

  function change(changes: Partial<Law>) {
    const next = { ...law, ...changes };
    setLaw(next);
    void shoot(next);
  }

  /** On a phone, the film can be below the form. */
  function pass(rule: string) {
    change({ rule });
    screen.current!.scrollIntoView({ block: 'nearest', behavior: prefersStillness() ? 'auto' : 'smooth' });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const rule = draft.trim().replace(/\s+/g, ' ').replace(/[.!?]+$/, '');
    if (rule) pass(rule);
  }

  return (
    <div className="law">
      <form onSubmit={submit}>
        <h2 id="law">Pass a law.<br />Watch the first shot.</h2>
        <p>This is the app’s real engine, running in your browser. Finish the sentence.</p>
        <label className="law-line" htmlFor="rule">In this town, it’s illegal to</label>
        <div className="law-entry">
          <input
            id="rule"
            value={draft}
            maxLength={32}
            autoComplete="off"
            enterKeyHint="go"
            onChange={(event) => setDraft(event.target.value)}
          />
          <button type="submit" className="law-pass">Pass it</button>
        </div>
        <div className="chips" role="group" aria-label="Ideas">
          {IDEAS.map((idea) => (
            <button key={idea} type="button" onClick={() => { setDraft(idea); pass(idea); }}>{idea}</button>
          ))}
        </div>
        <Choice legend="Except for" options={NARRATORS} value={law.narrator} onChange={(narrator) => change({ narrator })} />
        <Choice legend="Time of day" options={MOODS} value={law.mood} onChange={(mood) => change({ mood })} />
      </form>
      <div className="law-screen" ref={screen} role="img" aria-label={`A short film: In this town, it’s illegal to ${law.rule}. Except for me.`}>
        {status !== 'ready' && <span>{status === 'loading' ? 'Building the street' : 'Your browser can’t show 3D, so this town stays imaginary.'}</span>}
      </div>
    </div>
  );
}

interface ChoiceProps<T extends string> {
  legend: string;
  options: readonly (readonly [T, string])[];
  value: string;
  onChange: (value: T) => void;
}

function Choice<T extends string>({ legend, options, value, onChange }: ChoiceProps<T>) {
  return (
    <fieldset className="choice">
      <legend>{legend}</legend>
      {options.map(([id, label]) => (
        <label key={id}>
          <input type="radio" name={legend} checked={value === id} onChange={() => onChange(id)} />
          <span>{label}</span>
        </label>
      ))}
    </fieldset>
  );
}
