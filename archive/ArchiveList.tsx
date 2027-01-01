import Link from "next/link";
import s from "./compact.module.css";

/* Use the archive's pre-rendered responsive images and original menu bar glyphs. */
/* eslint-disable @next/next/no-img-element */
type Project = {
  slug: string;
  title: string;
  href: string;
  subject: string;
  summary?: string;
  platform: string;
  date?: string;
  version?: string;
  demo?: string;
  image?: { src: string; alt: string };
  srcSet?: string;
};

// Convert birdhouse, Filled Lucide, ISC license in SVG. https://filledlucide.dev/icons/birdhouse/
const utilities = [
  {
    slug: "convert",
    description: "Convert files or combine them into one PDF.",
    icon: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtcnVsZT0iZXZlbm9kZCI+PHBhdGggZD0iTTE4LjE4NSAxN2gxLjgxNWExIDEgMCAxIDEgMCAyaC03djNhMSAxIDAgMSAxLTIgMHYtM2gtN2ExIDEgMCAxIDEgMC0yaDEuODE1bC0xLjM2NS04aC0xLjQ1YTEgMSAwIDAgMS0uNTgzLTEuODEybDcuODM0LTUuNjI1YTMgMyAwIDAgMSAzLjQ5OCAwbDcuODM0IDUuNjI1YTEgMSAwIDAgMS0uNTgzIDEuODEyaC0xLjQ1ek05IDEwYTMgMyAwIDEgMCA2IDAgMyAzIDAgMSAwLTYgMHoiLz48IS0tIGh0dHBzOi8vZmlsbGVkbHVjaWRlLmRldi9pY29ucy9iaXJkaG91c2UvCklTQyBMaWNlbnNlCgpDb3B5cmlnaHQgKGMpIDIwMjYgTHVjaWRlIEljb25zIGFuZCBDb250cmlidXRvcnMKQ29weXJpZ2h0IChjKSAyMDI2IExpbnVzLXNjaCAoRmlsbGVkIEx1Y2lkZSkKClBlcm1pc3Npb24gdG8gdXNlLCBjb3B5LCBtb2RpZnksIGFuZC9vciBkaXN0cmlidXRlIHRoaXMgc29mdHdhcmUgZm9yIGFueQpwdXJwb3NlIHdpdGggb3Igd2l0aG91dCBmZWUgaXMgaGVyZWJ5IGdyYW50ZWQsIHByb3ZpZGVkIHRoYXQgdGhlIGFib3ZlCmNvcHlyaWdodCBub3RpY2UgYW5kIHRoaXMgcGVybWlzc2lvbiBub3RpY2UgYXBwZWFyIGluIGFsbCBjb3BpZXMuCgpUSEUgU09GVFdBUkUgSVMgUFJPVklERUQgIkFTIElTIiBBTkQgVEhFIEFVVEhPUiBESVNDTEFJTVMgQUxMIFdBUlJBTlRJRVMKV0lUSCBSRUdBUkQgVE8gVEhJUyBTT0ZUV0FSRSBJTkNMVURJTkcgQUxMIElNUExJRUQgV0FSUkFOVElFUyBPRgpNRVJDSEFOVEFCSUxJVFkgQU5EIEZJVE5FU1MuIElOIE5PIEVWRU5UIFNIQUxMIFRIRSBBVVRIT1IgQkUgTElBQkxFIEZPUgpBTlkgU1BFQ0lBTCwgRElSRUNULCBJTkRJUkVDVCwgT1IgQ09OU0VRVUVOVElBTCBEQU1BR0VTIE9SIEFOWSBEQU1BR0VTCldIQVRTT0VWRVIgUkVTVUxUSU5HIEZST00gTE9TUyBPRiBVU0UsIERBVEEgT1IgUFJPRklUUywgV0hFVEhFUiBJTiBBTgpBQ1RJT04gT0YgQ09OVFJBQ1QsIE5FR0xJR0VOQ0UgT1IgT1RIRVIgVE9SVElPVVMgQUNUSU9OLCBBUklTSU5HIE9VVCBPRgpPUiBJTiBDT05ORUNUSU9OIFdJVEggVEhFIFVTRSBPUiBQRVJGT1JNQU5DRSBPRiBUSElTIFNPRlRXQVJFLgotLT48L3N2Zz4=",
  },
  {
    slug: "shelf",
    description: "Save project notes and chat formats.",
    icon: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMHB0IiBoZWlnaHQ9IjE4cHQiIHZpZXdCb3g9IjAgMCAyMCAxOCIgZmlsbD0iYmxhY2siIGFyaWEtaGlkZGVuPSJ0cnVlIj48cGF0aCBkPSJNNCAzLjJRNCAxIDYuMiAxaDcuNlExNiAxIDE2IDMuMnYxMi42NWMwIC45NS0uODggMS4zNi0xLjYxLjg1bC0zLjk0LTIuODNxLS40NS0uMzItLjkgMEw1LjYxIDE2LjdjLS43My41MS0xLjYxLjEwLTEuNjEtLjg1WiIvPjwvc3ZnPg==",
  },
  {
    slug: "pad",
    description: "Drag files from several folders together.",
    icon: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMHB0IiBoZWlnaHQ9IjE4cHQiIHZpZXdCb3g9IjAgMCAyMCAxOCIgZmlsbD0iYmxhY2siIGFyaWEtaGlkZGVuPSJ0cnVlIj48cGF0aCBkPSJNMi41NSA2LjE1IFY1LjUgUTIuNTUgMy4yNSA0LjggMy4yNSBIOCBROS40IDMuMjUgOS40IDQuNyBWOC45IEg0LjgyIFE0LjcyIDYuNyAyLjU1IDYuMTUgWiBNMTcuNDUgNi4xNSBWNS41IFExNy40NSAzLjI1IDE1LjIgMy4yNSBIMTIgUTEwLjYgMy4yNSAxMC42IDQuNyBWOC45IEgxNS4xOCBRMTUuMjggNi43IDE3LjQ1IDYuMTUgWiBNLjUgOC44IEExLjU4IDEuNTggMCAwIDEgMy42NiA4LjggUTMuNjYgMTAuMTUgNC45NSAxMC4xNSBIMTUuMDUgUTE2LjM0IDEwLjE1IDE2LjM0IDguOCBBMS41OCAxLjU4IDAgMCAxIDE5LjUgOC44IFYxMC45IFExOS41IDEzLjE2IDE3LjMgMTMuNDggVjE0IFExNy4zIDE0LjggMTYuNSAxNC44IEgxNS40OCBRMTQuNjggMTQuOCAxNC42OCAxNCBWMTMuNSBINS4zMiBWMTQgUTUuMzIgMTQuOCA0LjUyIDE0LjggSDMuNSBRMi43IDE0LjggMi43IDE0IFYxMy40OCBRLjUgMTMuMTYgLjUgMTAuOSBaIi8+PC9zdmc+",
  },
];

const featured = ["battery-dashboard", "memories", "cabinet", "perch"];
const captions: Record<string, string> = {
  "battery-dashboard": "Compare material prices and costs across battery chemistries.",
  memories: "Explore your photos by date or find them on a map.",
  cabinet: "Find files on offline drives and see what takes up space.",
  perch: "Open a group of apps with one click in the menu bar.",
};

export default function ArchiveList({ entries }: { entries: Project[] }) {
  const tools = utilities.flatMap(tool => {
    const entry = entries.find(item => item.slug === tool.slug);
    return entry ? [{ ...entry, ...tool }] : [];
  });
  const main = featured.flatMap(slug => entries.filter(item => item.slug === slug));
  const rest = entries.filter(entry =>
    !featured.includes(entry.slug) && !tools.some(tool => tool.slug === entry.slug)
  );
  return (
    <div className={s.collection}>
      <ul className={s.projects} aria-label="Projects">
        {[...main, ...rest].map(project => (
          <li key={project.slug} data-project={project.slug}>
            <Link href={project.href} className={s.card} prefetch={false}
              aria-label={project.title} aria-describedby={"about-" + project.slug}>
              {project.image && (
                <span className={s.art}>
                  <img src={project.image.src} alt="" srcSet={project.srcSet}
                    sizes={project.srcSet ? "(max-width: 579px) 89vw, (max-width: 1019px) 43vw, (max-width: 1240px) 22vw, 273px" : undefined} />
                </span>
              )}
              <div className={s.caption}>
                <h2 className={s.name}>{project.title}</h2>
                <span className={s.summary} id={"about-" + project.slug}>
                  {captions[project.slug] ?? project.summary ?? project.subject}
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {tools.length > 0 && (
        <section className={s.utilities} aria-labelledby="toolsTitle">
          <h2 id="toolsTitle">More menu bar tools</h2>
          <ul className={s.tools} data-menu-tools="cards" data-menu-style="minimal">
            {tools.map(tool => (
              <li key={tool.slug} data-tool={tool.slug}>
                <Link href={tool.href} className={s.tool} prefetch={false}
                  aria-label={tool.title} aria-describedby={"about-" + tool.slug}>
                  <img className={s.icon} src={tool.icon} alt="" width="23" height="23" />
                  <div className={s.text}>
                    <h3 className={s.name}>{tool.title}</h3>
                    <span className={s.summary} id={"about-" + tool.slug}>{tool.description}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
