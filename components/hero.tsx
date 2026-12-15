import Image from "next/image";

export function Hero() {
  return (
    <section className="sect hero">
      <h2 className="sect-head">NAME</h2>
      <div className="hero-body">
        <h1 className="hero-title">
          Rúben Sousa <em>Dinis</em>
        </h1>
        <p className="hero-lede">
          — software engineer. Ten years shipping products; currently building
          reputation primitives for builders at{" "}
          <a href="https://talent.app">Talent Protocol</a>.
        </p>
      </div>
      <figure className="portrait">
        <Image
          src="/portrait.jpg"
          alt="Rúben Sousa Dinis"
          width={220}
          height={275}
          priority
        />
        <figcaption>Lisbon.</figcaption>
      </figure>
    </section>
  );
}
