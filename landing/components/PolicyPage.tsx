import type { ReactNode } from 'react';
import { EMAIL } from '../app/contact';
import { PRICE } from '../app/price';
import Footer from './Footer';
import TopBar from './TopBar';

interface PolicyPageProps {
  title: string;
  updated: string;
  children: ReactNode;
}

export default function PolicyPage({ title, updated, children }: PolicyPageProps) {
  return (
    <>
      <main className="guides">
        <div className="guides-top">
          <TopBar price={PRICE} />
          <div className="guides-title">
            <h1>{title}</h1>
            <p>Last changed {updated}</p>
          </div>
        </div>
        <div className="article policy">
          {children}
          <h2>Questions?</h2>
          <p>Email <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
        </div>
      </main>
      <Footer />
    </>
  );
}
