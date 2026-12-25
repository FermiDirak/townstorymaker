import Film from './Film';

export default function Phone({ name, title, rule }: { name: string; title: string; rule: string }) {
  return (
    <li className="phone-spot">
      <div className="phone">
        <div className="phone-screen">
          <span className="phone-island" aria-hidden="true" />
          <Film name={name} title={title} />
          <div className="phone-caption">
            <h3>{title}</h3>
            <p>{rule}</p>
          </div>
        </div>
      </div>
    </li>
  );
}
