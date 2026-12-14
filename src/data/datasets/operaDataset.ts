import { AtlasDataset, AtlasItem } from '../../types/atlas';
import { OPERA_HOUSES } from '../operaData';

export const OPERA_ITEMS: AtlasItem[] = OPERA_HOUSES.map((house) => ({
  id: house.id,
  name: house.name,
  city: house.city,
  country: house.country,
  region: house.region,
  latitude: house.latitude,
  longitude: house.longitude,
  tier: house.tier,
  websiteUrl: house.websiteUrl,
  description: house.description,

  yearLabel: 'Inaugurated',
  yearValue: house.inauguratedYear,
  categoryLabel: 'Style',
  categoryValue: house.architecturalStyle,
  statLabel: 'Capacity',
  statValue: house.capacity,

  historicSignificance: house.historicSignificance,
  highlightsTitle: 'World Premieres',
  highlights: house.historicPremieres
    ?.filter((p) => p.type === 'WORLD_PREMIERE')
    .map((p) => ({
      title: p.title,
      subtitle: `by ${p.composer}`,
      badge: String(p.premiereYear),
      datesOrPeriod: String(p.premiereYear),
      curatorOrArchitect: 'World Premiere',
      notes: p.details,
    })),
}));

export const OPERA_DATASET: AtlasDataset = {
  config: {
    id: 'opera',
    title: 'THE WORLD OF OPERA',
    subtitle: 'Interactive 3D Atlas of Historical Opera Houses & Landmark Premieres',
    icon: 'landmark',
    searchPlaceholder: 'Search house, city, composer, or premiere...',
    searchSuggestion: 'Try searching "Nabucco", "Verdi", or "Puccini" to see historical premiere venues!',
    tierLabels: {
      tier1: {
        label: 'Global Premier Houses',
        short: 'T1',
        badge: 'Global Premier Opera House',
        desc: 'Major international opera institutions with large-scale seasonal output, international casts, and extensive premiere histories.',
        color: '#f59e0b',
        icon: 'pin',
      },
      tier2: {
        label: 'Major Metropolitan & National',
        short: 'T2',
        badge: 'Major Metropolitan / National Opera House',
        desc: 'Principal civic, state, and national opera houses with year-round resident companies and pit orchestras.',
        color: '#dc2626',
        icon: 'pin',
      },
      tier3: {
        label: 'Summer Classical Festivals',
        short: 'T3',
        badge: 'Summer Festival Venue',
        desc: 'Seasonal destination classical festivals, open-air amphitheatres, and summer opera pavilions across the globe.',
        color: '#16a34a',
        icon: 'pin',
      },
      tier4: {
        label: 'Regional & Chamber Operas',
        short: 'T4',
        badge: 'Regional & Chamber Opera House',
        desc: 'Civic and regional companies operating in smaller historic theatres, municipal opera houses, and chamber opera stages.',
        color: '#0284c7',
        icon: 'pin',
      },
      tier5: {
        label: 'Historic & Royal Court Theatres',
        short: 'T5',
        badge: 'Historic & Royal Court Theatre',
        desc: 'Intact 16th- to 19th-century royal court theatres, sovereign palaces, and early historical sites preserved with original stage machinery and salons.',
        color: '#9333ea',
        icon: 'pin',
      },
    },
    overviewCards: [
      {
        icon: 'pin',
        title: 'Global Premier Opera Houses',
        color: 'text-amber-300',
        description: 'Major international opera institutions with large-scale seasonal output, international casts, and extensive premiere histories.',
      },
      {
        icon: 'pin',
        title: 'Major Metropolitan & National Houses',
        color: 'text-red-400',
        description: 'Principal civic, state, and national opera houses with year-round resident companies and pit orchestras.',
      },
      {
        icon: 'pin',
        title: 'Summer Classical Festivals & Residencies',
        color: 'text-emerald-400',
        description: 'Seasonal destination classical festivals, acoustic pavilions, and summer residencies of major orchestras.',
      },
      {
        icon: 'pin',
        title: 'Regional & Chamber Operas',
        color: 'text-sky-400',
        description: 'Civic and regional companies operating in smaller historic theatres, municipal opera houses, and chamber opera stages.',
      },
      {
        icon: 'pin',
        title: 'Historic & Royal Court Theatres',
        color: 'text-purple-400',
        description: 'Intact 16th- to 19th-century royal court theatres, sovereign palaces, and early historical sites preserved with original stage machinery.',
      },
    ],
  },
  items: OPERA_ITEMS,
};
