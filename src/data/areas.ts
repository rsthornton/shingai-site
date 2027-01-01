// Research areas: Theory, Mind, Society, and Technology.
// Project entries resolve against src/data/projects.ts and talks against src/data/talks.ts
// so titles, URLs, and blurbs stay in one place without drifting across pages.
import { projects, type Project } from './projects';
import { talks, monthYear } from './talks';

export type AreaSlug = 'theory' | 'mind' | 'society' | 'technology';

export interface AreaProject {
  title: string;
  blurb: string;
  href?: string;
  status?: string;
}

export interface AreaReading {
  title: string;
  href: string;
  meta: string;
}

export interface Area {
  slug: AreaSlug;
  label: string;
  /** CSS color token for the area dot. */
  dot: string;
  /** Unique <meta name="description"> for shareable link previews. */
  description: string;
  /** Lead guiding question displayed directly under the page heading. */
  question: string;
  projects: AreaProject[];
  writing: AreaReading[];
}

function projectRef(title: string): AreaProject {
  const match: Project | undefined = projects.find((p) => p.title === title);
  if (!match) throw new Error(`Unknown project in areas.ts: ${title}`);
  return { title: match.title, blurb: match.blurb, href: match.href };
}

function talkRef(title: string): AreaReading {
  const match = talks.find((t) => t.title === title);
  if (!match) throw new Error(`Unknown talk in areas.ts: ${title}`);
  return {
    title: match.title,
    href: match.href,
    meta: `${match.short}, ${monthYear(match.date)}`,
  };
}

export const areas: Area[] = [
  {
    slug: 'theory',
    label: 'Theory',
    dot: 'var(--frost-4)',
    description: 'Concepts, models, and instruments for rigorous transdisciplinary systems research.',
    question:
      'What concepts, models, and frameworks support people from diverse backgrounds and disciplines to reason rigorously and collaborate across mind, society, and technology?',
    projects: [projectRef('math.systems'), projectRef('Facets'), projectRef('Information Processing Systems')],
    writing: [
      talkRef('Protocols are Systems'),
      {
        title: 'Why Systems Science?',
        href: '/archive/why-systems-science/',
        meta: 'Essay, 2022',
      },
      {
        title: 'Assessing a System Ontology',
        href: '/archive/assessing-a-system-ontology/',
        meta: 'Essay, 2022',
      },
    ],
  },
  {
    slug: 'mind',
    label: 'Mind',
    dot: 'var(--teal-ink)',
    description: 'Research questions on the fundamental nature of mind and how computers can help us understand it.',
    question: 'What is the fundamental nature of mind, and how might computers help us better understand it?',
    projects: [],
    writing: [],
  },
  {
    slug: 'society',
    label: 'Society',
    dot: 'var(--aurora-orange)',
    description: 'Systems-theoretic research on social forces, institutions, and conditions for human flourishing.',
    question:
      'How can a systems-theoretic approach contribute to a scientific study of society—improving our understanding of social forces and producing knowledge that helps create conditions for greater human flourishing?',
    projects: [projectRef('State Power')],
    writing: [
      talkRef('Eigenvector Centrality Reveals Structural Undervaluation in U.S. Interstate Commerce Networks'),
      talkRef('Building Infrastructure for Hayek: An Anticipatory Systems Simulation'),
      {
        title: 'Hive.one: A Review',
        href: '/archive/hive-one-a-review/',
        meta: 'Essay, 2021',
      },
    ],
  },
  {
    slug: 'technology',
    label: 'Technology',
    dot: 'var(--aurora-purple)',
    description:
      'Research on wise human coordination with machines that outperform humans on tasks tied to security and meaning.',
    question:
      'How can humans wisely coordinate using machines that have become more effective at performing many of the tasks humans have performed to achieve security and meaning?',
    projects: [
      {
        title: 'Limits of LLM Systems',
        blurb: 'A catalog of claims about what systems built around language models can and cannot do.',
        status: 'Coming soon',
      },
      projectRef('Information Processing Systems'),
    ],
    writing: [talkRef('Protocols are Systems')],
  },
];

export function getArea(slug: AreaSlug): Area {
  const area = areas.find((a) => a.slug === slug);
  if (!area) throw new Error(`Unknown area: ${slug}`);
  return area;
}

export function areasForProject(title: string): Area[] {
  return areas.filter((a) => a.projects.some((p) => p.title === title));
}

export function areasForTalk(title: string): Area[] {
  return areas.filter((a) => a.writing.some((w) => w.title === title));
}

export function upcomingProjects(): { project: AreaProject; areas: Area[] }[] {
  const byTitle = new Map<string, { project: AreaProject; areas: Area[] }>();
  for (const area of areas) {
    for (const p of area.projects) {
      if (p.href) continue;
      const existing = byTitle.get(p.title);
      if (existing) existing.areas.push(area);
      else byTitle.set(p.title, { project: p, areas: [area] });
    }
  }
  return [...byTitle.values()];
}
