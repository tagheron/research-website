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
    slug: "perch",
    description: "Open a group of apps at once.",
    icon: "data:image/png;base64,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",
  },
  {
    slug: "convert",
    description: "Convert, compress or merge files.",
    icon: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtcnVsZT0iZXZlbm9kZCI+PHBhdGggZD0iTTE4LjE4NSAxN2gxLjgxNWExIDEgMCAxIDEgMCAyaC03djNhMSAxIDAgMSAxLTIgMHYtM2gtN2ExIDEgMCAxIDEgMC0yaDEuODE1bC0xLjM2NS04aC0xLjQ1YTEgMSAwIDAgMS0uNTgzLTEuODEybDcuODM0LTUuNjI1YTMgMyAwIDAgMSAzLjQ5OCAwbDcuODM0IDUuNjI1YTEgMSAwIDAgMS0uNTgzIDEuODEyaC0xLjQ1ek05IDEwYTMgMyAwIDEgMCA2IDAgMyAzIDAgMSAwLTYgMHoiLz48IS0tIGh0dHBzOi8vZmlsbGVkbHVjaWRlLmRldi9pY29ucy9iaXJkaG91c2UvCklTQyBMaWNlbnNlCgpDb3B5cmlnaHQgKGMpIDIwMjYgTHVjaWRlIEljb25zIGFuZCBDb250cmlidXRvcnMKQ29weXJpZ2h0IChjKSAyMDI2IExpbnVzLXNjaCAoRmlsbGVkIEx1Y2lkZSkKClBlcm1pc3Npb24gdG8gdXNlLCBjb3B5LCBtb2RpZnksIGFuZC9vciBkaXN0cmlidXRlIHRoaXMgc29mdHdhcmUgZm9yIGFueQpwdXJwb3NlIHdpdGggb3Igd2l0aG91dCBmZWUgaXMgaGVyZWJ5IGdyYW50ZWQsIHByb3ZpZGVkIHRoYXQgdGhlIGFib3ZlCmNvcHlyaWdodCBub3RpY2UgYW5kIHRoaXMgcGVybWlzc2lvbiBub3RpY2UgYXBwZWFyIGluIGFsbCBjb3BpZXMuCgpUSEUgU09GVFdBUkUgSVMgUFJPVklERUQgIkFTIElTIiBBTkQgVEhFIEFVVEhPUiBESVNDTEFJTVMgQUxMIFdBUlJBTlRJRVMKV0lUSCBSRUdBUkQgVE8gVEhJUyBTT0ZUV0FSRSBJTkNMVURJTkcgQUxMIElNUExJRUQgV0FSUkFOVElFUyBPRgpNRVJDSEFOVEFCSUxJVFkgQU5EIEZJVE5FU1MuIElOIE5PIEVWRU5UIFNIQUxMIFRIRSBBVVRIT1IgQkUgTElBQkxFIEZPUgpBTlkgU1BFQ0lBTCwgRElSRUNULCBJTkRJUkVDVCwgT1IgQ09OU0VRVUVOVElBTCBEQU1BR0VTIE9SIEFOWSBEQU1BR0VTCldIQVRTT0VWRVIgUkVTVUxUSU5HIEZST00gTE9TUyBPRiBVU0UsIERBVEEgT1IgUFJPRklUUywgV0hFVEhFUiBJTiBBTgpBQ1RJT04gT0YgQ09OVFJBQ1QsIE5FR0xJR0VOQ0UgT1IgT1RIRVIgVE9SVElPVVMgQUNUSU9OLCBBUklTSU5HIE9VVCBPRgpPUiBJTiBDT05ORUNUSU9OIFdJVEggVEhFIFVTRSBPUiBQRVJGT1JNQU5DRSBPRiBUSElTIFNPRlRXQVJFLgotLT48L3N2Zz4=",
  },
  {
    slug: "shelf",
    description: "Save summaries and chat formats.",
    icon: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMHB0IiBoZWlnaHQ9IjE4cHQiIHZpZXdCb3g9IjAgMCAyMCAxOCIgZmlsbD0iYmxhY2siIGFyaWEtaGlkZGVuPSJ0cnVlIj48cGF0aCBkPSJNNCAzLjJRNCAxIDYuMiAxaDcuNlExNiAxIDE2IDMuMnYxMi42NWMwIC45NS0uODggMS4zNi0xLjYxLjg1bC0zLjk0LTIuODNxLS40NS0uMzItLjkgMEw1LjYxIDE2LjdjLS43My41MS0xLjYxLjEwLTEuNjEtLjg1WiIvPjwvc3ZnPg==",
  },
  {
    slug: "pad",
    description: "Gather files to drag together.",
    icon: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMHB0IiBoZWlnaHQ9IjE4cHQiIHZpZXdCb3g9IjAgMCAyMCAxOCIgZmlsbD0iYmxhY2siIGFyaWEtaGlkZGVuPSJ0cnVlIj48cGF0aCBkPSJNMi41NSA2LjE1IFY1LjUgUTIuNTUgMy4yNSA0LjggMy4yNSBIOCBROS40IDMuMjUgOS40IDQuNyBWOC45IEg0LjgyIFE0LjcyIDYuNyAyLjU1IDYuMTUgWiBNMTcuNDUgNi4xNSBWNS41IFExNy40NSAzLjI1IDE1LjIgMy4yNSBIMTIgUTEwLjYgMy4yNSAxMC42IDQuNyBWOC45IEgxNS4xOCBRMTUuMjggNi43IDE3LjQ1IDYuMTUgWiBNLjUgOC44IEExLjU4IDEuNTggMCAwIDEgMy42NiA4LjggUTMuNjYgMTAuMTUgNC45NSAxMC4xNSBIMTUuMDUgUTE2LjM0IDEwLjE1IDE2LjM0IDguOCBBMS41OCAxLjU4IDAgMCAxIDE5LjUgOC44IFYxMC45IFExOS41IDEzLjE2IDE3LjMgMTMuNDggVjE0IFExNy4zIDE0LjggMTYuNSAxNC44IEgxNS40OCBRMTQuNjggMTQuOCAxNC42OCAxNCBWMTMuNSBINS4zMiBWMTQgUTUuMzIgMTQuOCA0LjUyIDE0LjggSDMuNSBRMi43IDE0LjggMi43IDE0IFYxMy40OCBRLjUgMTMuMTYgLjUgMTAuOSBaIi8+PC9zdmc+",
  },
];

function Caption({ item, preview = false }: {item: Project; preview?: boolean}) {
  const Heading = preview ? "span" : "h2";
  return (
    <>
      {item.image && (
        <span className={s.art}>
          <img src={item.image.src} alt="" srcSet={item.srcSet}
            sizes={item.srcSet ? "(max-width: 569px) min(87vw, 420px), 260px" : undefined} />
        </span>
      )}
      <Heading className={s.name}>{item.title}</Heading>
      {item.summary && <span className={s.summary}>{item.summary}</span>}
      {(item.platform || item.date) && (
        <span className={s.meta}>{item.platform}
          {item.date && <time dateTime={item.date}>{item.date.slice(0, 4)}</time>}
        </span>
      )}
    </>
  );
}

export default function ArchiveList({ entries }: { entries: Project[] }) {
  const tools = utilities.flatMap(tool => {
    const entry = entries.find(item => item.slug === tool.slug);
    return entry ? [{ ...entry, ...tool }] : [];
  });
  const projects = entries.filter(entry => !tools.some(tool => tool.slug === entry.slug));
  return (
    <div className={s.collection}>
      <ul className={s.projects} aria-label="Projects">
        {projects.map(project => (
          <li key={project.slug} data-project={project.slug}>
            <Link href={project.href} className={s.card} prefetch={false} aria-label={project.title}>
              <Caption item={project} />
            </Link>
          </li>
        ))}
      </ul>
      {tools.length > 0 && (
        <section className={s.utilities} aria-labelledby="toolsTitle">
          <h2 id="toolsTitle">Menu bar tools</h2>
          <ul className={s.tools} data-menu-tools="strip">
            {tools.map(tool => (
              <li key={tool.slug} data-tool={tool.slug}>
                <Link href={tool.href} className={s.tool} prefetch={false} aria-label={tool.title}
                  aria-describedby={"about-" + tool.slug}>
                  <img className={s.icon} src={tool.icon} alt="" width="18" height="18" />
                  <span>{tool.title}</span>
                  <span className={s.short} id={"about-" + tool.slug}>{tool.description}</span>
                  {projects.length === 3 && tool.image && (
                    <span className={s.peek} data-menu-preview="true" data-preview-for={tool.slug} aria-hidden="true">
                      <Caption item={{ ...tool, summary: tool.description }} preview />
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
