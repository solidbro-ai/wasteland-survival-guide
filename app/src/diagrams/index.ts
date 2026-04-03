export type Diagram = {
  id: string;
  title: string;
  category: string;
  svgPath: string;
  relatedSlugs: string[];
  hasLabels: boolean;
};

export const DIAGRAMS: Diagram[] = [
  {
    id: 'dakota-fire-pit',
    title: 'Dakota Fire Pit (Low Visibility)',
    category: 'Fire',
    svgPath: new URL('./svg/dakota-fire-pit.svg', import.meta.url).toString(),
    relatedSlugs: ['fire-basics', 'panic-fire'],
    hasLabels: true,
  },
  {
    id: 'raised-bed-layout',
    title: 'Raised Bed Layout (2 Beds + Path)',
    category: 'Food',
    svgPath: new URL('./svg/raised-bed-layout.svg', import.meta.url).toString(),
    relatedSlugs: ['food-production-overview'],
    hasLabels: true,
  },
];
