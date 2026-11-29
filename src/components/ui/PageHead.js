export default function PageHead({ label, title, children }) {
  return (
    <header className="pagehead">
      <span className="label pagehead__label">{label}</span>
      <h1 className="pagehead__title">
        <span className="l"><i>{title}</i></span>
      </h1>
      {children && <p className="pagehead__text">{children}</p>}
    </header>
  );
}
