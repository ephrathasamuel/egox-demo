import type { KnowledgeEntry } from './types'

// Sample knowledge base for the mock assistant. Written for this demo in plain
// language from general, widely known information. Not reviewed by experts.
const SRC = 'E-GOX sample knowledge base (demo content, not expert reviewed)'

export const knowledgeBase: KnowledgeEntry[] = [
  {
    id: 'KB-01',
    topic: 'About E-GOX',
    question: 'What is E-GOX?',
    answer:
      'E-GOX (Ethiopia Green Opportunity Exchange) is a concept platform where people can discover climate initiatives, see projects on a map, and follow documented contributions such as individual trees with a QR identity. This site is a prototype with fictional records.',
    keywords: ['egox', 'e-gox', 'platform', 'about', 'what', 'exchange', 'opportunity', 'mission'],
    source: SRC,
    related: { label: 'Back to the home page', to: '/' },
  },
  {
    id: 'KB-02',
    topic: 'Carbon',
    question: 'How do trees help with climate change?',
    answer:
      'Trees take carbon dioxide from the air as they grow and store carbon in their wood, roots and the soil. They also cool the ground with shade, hold soil in place and help rain soak into the land. The benefit builds up over many years, so keeping planted trees alive matters as much as planting them.',
    keywords: ['carbon', 'co2', 'climate', 'change', 'trees', 'help', 'absorb', 'sequestration', 'store', 'why', 'plant'],
    source: SRC,
    related: { label: 'See tree records', to: '/trees' },
  },
  {
    id: 'KB-03',
    topic: 'Native species',
    question: 'Which native trees are used in Ethiopian restoration?',
    answer:
      'Commonly mentioned native trees include African juniper (Juniperus procera, "tid"), Hagenia abyssinica ("kosso"), Cordia africana ("wanza"), Podocarpus falcatus ("zigba") and Acacia species in drier areas. Native species usually suit local soils and wildlife better than fast growing exotic trees.',
    keywords: ['native', 'species', 'indigenous', 'juniper', 'tid', 'kosso', 'hagenia', 'wanza', 'cordia', 'zigba', 'podocarpus', 'acacia', 'which', 'tree', 'trees', 'local'],
    source: SRC,
    related: { label: 'Explore reforestation projects', to: '/projects?category=Reforestation' },
  },
  {
    id: 'KB-04',
    topic: 'Eucalyptus',
    question: 'Is eucalyptus good or bad?',
    answer:
      'Eucalyptus grows fast and is widely planted in Ethiopia for poles and fuelwood, so it supports incomes. It can also use a lot of water and compete with crops nearby. Many restoration projects prefer native species for ecological goals and keep eucalyptus to woodlots away from farmland and streams.',
    keywords: ['eucalyptus', 'bahir zaf', 'water', 'fast', 'exotic', 'good', 'bad'],
    source: SRC,
  },
  {
    id: 'KB-05',
    topic: 'Planting season',
    question: 'When is the best time to plant trees in Ethiopia?',
    answer:
      'In most highland areas the main rainy season (kiremt) runs from about June to September, so planting early in that season gives seedlings the most water to establish roots. Timing differs by region, and dry lowland areas may need watering or water harvesting pits.',
    keywords: ['when', 'time', 'season', 'kiremt', 'rain', 'rainy', 'plant', 'planting', 'month', 'best', 'should', 'start', 'seedlings'],
    source: SRC,
  },
  {
    id: 'KB-06',
    topic: 'Seedling care',
    question: 'How do I keep a seedling alive?',
    answer:
      'Water regularly in the first dry season, add mulch to keep the soil moist, protect the seedling from grazing animals with a guard or fence, and remove weeds around it. Record its height and health a few times a year, which is exactly what the monitoring history on each E-GOX tree profile shows.',
    keywords: ['care', 'alive', 'survive', 'survival', 'seedling', 'water', 'watering', 'mulch', 'protect', 'grazing', 'look', 'after', 'maintain'],
    source: SRC,
    related: { label: 'See a monitoring history', to: '/trees/EGX-T-0001' },
  },
  {
    id: 'KB-07',
    topic: 'Agro-climatic zones',
    question: 'What are the climate zones of Ethiopia?',
    answer:
      'Ethiopia is traditionally described by altitude zones: kolla (hot lowlands, below about 1,500 m), woina dega (temperate midlands, about 1,500 to 2,300 m) and dega (cool highlands, above about 2,300 m), with wurch at the highest elevations and bereha for hot deserts. Good species choice depends on the zone.',
    keywords: ['zone', 'zones', 'climate', 'kolla', 'dega', 'woina', 'altitude', 'highland', 'lowland', 'weather', 'regions', 'agro'],
    source: SRC,
    related: { label: 'See projects on the map', to: '/map' },
  },
  {
    id: 'KB-08',
    topic: 'Soil and water',
    question: 'What is soil and water conservation?',
    answer:
      'It is a set of practices that stop rain from washing soil away: stone or soil terraces on slopes, check dams in gullies, planting grass strips, and closing degraded land to grazing (exclosures) so plants can return. It protects farmland and helps groundwater recharge.',
    keywords: ['soil', 'water', 'conservation', 'erosion', 'terrace', 'terraces', 'exclosure', 'watershed', 'gully', 'runoff', 'land'],
    source: SRC,
    related: { label: 'Explore watershed projects', to: '/projects?category=Watershed' },
  },
  {
    id: 'KB-09',
    topic: 'Clean energy',
    question: 'How does clean energy fit into climate action?',
    answer:
      'Replacing diesel or firewood with solar, improved cookstoves or other clean sources cuts emissions and indoor smoke, and reduces pressure on forests for fuelwood. Solar water pumps are one practical example for small farms.',
    keywords: ['energy', 'solar', 'clean', 'renewable', 'diesel', 'cookstove', 'stove', 'firewood', 'fuel', 'pump', 'electricity'],
    source: SRC,
    related: { label: 'Explore clean energy projects', to: '/projects?category=Clean%20energy' },
  },
  {
    id: 'KB-10',
    topic: 'Tree QR identity',
    question: 'How does the tree QR code work?',
    answer:
      'Every recorded tree gets an ID such as EGX-T-0001. The QR code holds a link to that tree\'s public profile, so anyone who scans the tag on site sees its species, planting date, location, contributor and monitoring history. In this demo the records are fictional.',
    keywords: ['qr', 'code', 'scan', 'tag', 'identity', 'id', 'trace', 'traceable', 'profile', 'track'],
    source: SRC,
    related: { label: 'Open a tree profile', to: '/trees/EGX-T-0001' },
  },
  {
    id: 'KB-11',
    topic: 'Getting involved',
    question: 'How can I get involved?',
    answer:
      'Browse projects near you on the map, read what each one needs, and contact the project lead. In a full version of E-GOX, volunteers and donors could follow the trees they helped plant. In this prototype the leads and contacts are fictional.',
    keywords: ['involved', 'join', 'volunteer', 'help', 'contribute', 'donate', 'participate', 'how', 'can', 'near'],
    source: SRC,
    related: { label: 'Find a project on the map', to: '/map' },
  },
  {
    id: 'KB-12',
    topic: 'Plastic and waste',
    question: 'Why does waste matter for the climate?',
    answer:
      'Burning or dumping waste releases greenhouse gases and pollutes water. Reusing and recycling materials, such as turning plastic into building blocks, keeps waste out of drains and lowers demand for new materials.',
    keywords: ['waste', 'plastic', 'recycle', 'recycling', 'garbage', 'trash', 'circular', 'circularity', 'pollution', 'reuse'],
    source: SRC,
    related: { label: 'Explore waste projects', to: '/projects?category=Waste%20%26%20circularity' },
  },
]
