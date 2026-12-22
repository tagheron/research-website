import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <main className="site-page academic-home">
      <header className="profile">
        <Image
          src="/theo-headshot.jpg"
          alt="Theo Heron"
          width={128}
          height={128}
          className="profile-photo"
          priority
          unoptimized
        />
        <div className="profile-info">
          <h1>Theo Heron</h1>
          <p className="profile-affiliation">
            M.S. Chemical Engineering Student,{" "}
            <span className="columbia">Columbia University</span>
          </p>
          <nav className="profile-links" aria-label="Contact and profiles">
            <a href="mailto:th3251@columbia.edu">Email</a>
            <a href="/cv.pdf">CV</a>
            <a href="https://www.linkedin.com/in/theo-heron/" target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
            <a href="https://github.com/tagheron" target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </nav>
        </div>
      </header>

      <section className="content-section">
        <h2>About</h2>
        <p>
          I&apos;m a master&apos;s student in Chemical Engineering at Columbia University, where I work
          in the Steingart Lab. Before moving to New York, I studied Materials Physics at UC San
          Diego, where I worked on solid electrolytes in the Shpyrko Group.
        </p>
      </section>

      <section className="content-section research-section">
        <h2>Research</h2>
        <article className="research-entry">

          <h3>Solid-State Sulfur Electrolytes</h3>
          <p className="research-question">
            How much stack pressure does a solid-state battery need?
          </p>
          <p>
            Many solid-state batteries require high stack pressure to keep the electrodes in
            contact with the solid electrolyte so ions can move between them. In the Steingart
            Lab, I’m studying how much we can lower that pressure during cycling by improving
            adhesion at the electrode–electrolyte interface.
          </p>
        </article>

        <article className="research-entry">
          <h3>Pressure and Ionic Conductivity</h3>
          <p className="research-question">
            Does pressing a solid electrolyte into a pellet permanently change its ionic conductivity?
          </p>
          <p>
            At UC San Diego, I studied how the crystal lattice responds to compression. I used Rietveld
            refinement to track changes in lattice dimensions from powder X-ray diffraction data
            collected between 0 and 400 MPa.
          </p>
        </article>

        <article className="research-entry research-columns">
          <div className="research-copy">
            <h3>Ion Dynamics in Solid Electrolytes</h3>
            <p className="research-question">
              Do sodium ions hop independently between lattice sites, or do they move in correlated
              groups?
            </p>
            <p>
              In the Shpyrko Group at UC San Diego, we studied solid electrolytes for sodium batteries. We
              used X-ray photon correlation spectroscopy (XPCS) at Argonne’s Advanced Photon Source to see
              how the dynamics changed as we heated the samples.
            </p>
          </div>
          <figure className="research-figure">
            <a href="/xpcs-diagram.png" target="_blank" rel="noopener noreferrer" aria-label="View full-size XPCS schematic">
              <Image
                src="/xpcs-diagram.png"
                alt="XPCS experimental schematic"
                width={777}
                height={376}
                unoptimized
              />
            </a>
            <figcaption>XPCS schematic</figcaption>
          </figure>
        </article>

        <article className="research-entry research-columns">
          <div className="research-copy">
            <h3>Cathode Thickness and Areal Capacity</h3>
            <p className="research-question">
              If we double the thickness of a cathode, do we get twice the capacity?
            </p>
            <p>
              At the University of Chicago, I cast LMFP cathodes of varying
              thicknesses and cycled 40 coin cells. By adjusting the thickness, I increased the capacity
              per unit area by <strong>33%</strong>.
            </p>
          </div>
          <figure className="research-figure">
            <a href="/cathode-capacity.png" target="_blank" rel="noopener noreferrer" aria-label="View full-size cathode capacity figure">
              <Image
                src="/cathode-capacity.png"
                alt="Cathode thickness versus areal capacity"
                width={1834}
                height={1374}
                unoptimized
              />
            </a>
            <figcaption>Cathode thickness vs. capacity</figcaption>
          </figure>
        </article>

      </section>

      <section className="content-section">
        <h2>To What End?</h2>
        <p>
          I hope to develop technologies that improve people&apos;s lives. My interest lies in making
          batteries safer, faster to charge, and longer lasting while exploring lower-cost materials
          and more sustainable cathodes and binders for civilian applications, from grid-scale energy
          storage and electric vehicles to hybrid-electric airplanes.
        </p>
      </section>

      <section className="content-section archive-teaser">
        <h2><Link href="/archive">Project Archive <span aria-hidden="true">→</span></Link></h2>
      </section>
    </main>
  );
}
