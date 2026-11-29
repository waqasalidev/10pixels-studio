import { ON_SET } from '@/lib/content';

/** The props and lights that are modelled in the 3D studio scene. */
export default function OnSet() {
  return (
    <section className="onset">
      <div className="onset__head">
        <span className="label">On set</span>
        <h2 className="h2">What is<br />in the room.</h2>
        <p className="onset__text">The lights, supports and props modelled in the 3D studio above: light, support, glass and a few things to point the camera at.</p>
      </div>
      <ul className="onset__list">
        {ON_SET.map((g) => (
          <li key={g.n} className="gear">
            <span className="label">{g.n}</span>
            <h3 className="gear__name">{g.name}</h3>
            <span className="label gear__kind">{g.kind}</span>
            <p className="gear__note">{g.note}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
