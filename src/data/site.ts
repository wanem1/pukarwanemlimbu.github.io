export type ProjectType = 'Graphics' | '3D'

export interface Project {
  title: string
  type: ProjectType
  tags: string
  image: string
}

export type ShapeName = 'knot' | 'sphere' | 'cube' | 'torus' | 'cone'

export interface ModelEntry {
  name: string
  file?: string
  shape?: ShapeName
}

export interface ExperienceEntry {
  org: string
  role: string
  years: string
  details: string
}

export interface EducationEntry {
  qualification: string
  institution: string
  years: string
  notes: string
}

export interface Certificate {
  provider: string
  title: string
}

export interface SocialLink {
  label: string
  url: string
}

export const site = {
  name: 'Pukar Wanem Limbu',
  initials: 'PWL',
  role: 'Multimedia Generalist',
  location: 'Imadole, Lalitpur',
  availability: 'Commissions, residencies, collaborations',
  email: 'pukarwanemlimbu13@gmail.com',
  artistEmail: 'pukarwanemlimbu13@gmail.com',
  imageFolder: '/images/',
  contact: {
    accessKey: '1f393668-a1ae-4248-aa41-615d925d0920',
    endpoint: 'https://api.web3forms.com/submit',
  },
  supabase: {
    url: 'https://bfdrkgvzlmiruuufxkdb.supabase.co',
    anonKey: 'sb_publishable_jO-QBGv_uHJYQEqoJQJQ8g_ABqEzzWJ',
  },
  taglines: [
    'Turning polygons into worlds',
    'Maya by day, Substance by night',
    'Jewelry, characters and pixels, all hand-built',
    'Blending creativity with technical precision',
    'Rendering at 99% since forever',
  ],
  about: {
    paragraphs: [
      'Multimedia generalist and multidisciplinary designer working across 3D modelling, character design, jewelry design, branding and UI collaboration.',
      'I create game-ready assets in Autodesk Maya, production-ready jewelry in MatrixGold, and marketing visuals in Adobe Photoshop. My experience also covers video editing, AI-driven content and recruitment and HR support.',
      'Passionate about blending creativity with technical precision.',
    ],
    role: 'Multimedia Generalist',
    location: 'Imadole, Lalitpur',
    availability: 'Commissions, residencies, collaborations',
  },
  socials: [
    { label: 'ArtStation', url: 'https://www.artstation.com/pukar_wanem' },
    { label: 'Behance', url: 'https://www.behance.net/pukar_wanem_limbu' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/pukar-wanem/' },
    { label: 'Instagram', url: 'https://www.instagram.com/_igaka15/' },
  ] satisfies SocialLink[],
  projects: [
    { title: 'Rozzum — Front View', type: '3D', tags: 'Character, 3D, Rendering', image: 'rozzum-1-3d.webp' },
    { title: 'Rozzum — Back View', type: '3D', tags: 'Character, 3D, Rendering', image: 'rozzum-2-3d.webp' },
    { title: 'Rozzum — Portrait View', type: '3D', tags: 'Character, 3D, Rendering', image: 'rozzum-3-3d.webp' },
    { title: 'Bold Pixel — Vape Advert', type: 'Graphics', tags: 'Advertising, Graphics, Product', image: 'vape-ad-1.webp' },
    { title: 'Pink Lemonade — Vape Advert', type: 'Graphics', tags: 'Advertising, Graphics, Product', image: 'vape-ad-2.webp' },
    { title: 'Grape Flavour — Vape Advert', type: 'Graphics', tags: 'Advertising, Graphics, Product', image: 'vape-ad-3.webp' },
    { title: 'Ruby Heart — Vape Advert', type: 'Graphics', tags: 'Advertising, Graphics, Product', image: 'vape-ad-4.webp' },
    { title: 'Strawberry Watermelon — Vape Advert', type: 'Graphics', tags: 'Advertising, Graphics, Product', image: 'vape-ad-5.webp' },
    { title: 'Kiwi Splash — Vape Advert', type: 'Graphics', tags: 'Advertising, Graphics, Product', image: 'vape-ad-6.webp' },
    { title: 'Wings of Champions — CS2', type: 'Graphics', tags: 'Esports, Steam Workshop, Graphics', image: 'wings-of-champions-cs2-steamworkshop.webp' },
    { title: 'F1 Championship — Standings', type: 'Graphics', tags: 'Design, Graphics, Sports', image: 'showcase-1.webp' },
    { title: 'Race Winner — Celebration', type: 'Graphics', tags: 'Design, Graphics, Sports', image: 'showcase-2.webp' },
    { title: 'Pole Position — Poster', type: 'Graphics', tags: 'Design, Graphics, Sports', image: 'showcase-3.webp' },
    { title: 'Driver Profile — Concept', type: 'Graphics', tags: 'Design, Graphics, Sports', image: 'showcase-4.webp' },
    { title: 'A-10 Warthog — Poster', type: 'Graphics', tags: 'Design, Graphics, Film', image: 'showcase-5.webp' },
    { title: 'Fernando Alonso — Profile', type: 'Graphics', tags: 'Design, Graphics, Sports', image: 'showcase-6.webp' },
    { title: 'Oscar Piastri — Driver', type: 'Graphics', tags: 'Design, Graphics, Sports', image: 'showcase-7.webp' },
    { title: 'Max Verstappen — F1', type: 'Graphics', tags: 'Design, Graphics, Sports', image: 'showcase-8.webp' },
    { title: 'Lewis Hamilton — Legend', type: 'Graphics', tags: 'Design, Graphics, Sports', image: 'showcase-9.webp' },
    { title: 'Rabindra Dhant — Portrait', type: 'Graphics', tags: 'Design, Graphics, Sports', image: 'showcase-10.webp' },
    { title: 'Rayquaza — Composition', type: 'Graphics', tags: 'Design, Graphics, Photography', image: 'showcase-11.webp' },
    { title: 'T1 Esports — Concept', type: 'Graphics', tags: 'Design, Graphics, Esports', image: 'showcase-12.webp' },
    { title: 'Bingo Bango Bongo — Poster', type: 'Graphics', tags: 'Design, Graphics, Film', image: 'showcase-13.webp' },
    { title: 'Race Week — Infographic', type: 'Graphics', tags: 'Design, Graphics, Sports', image: 'showcase-14.webp' },
    { title: 'Faker — Professional Player', type: 'Graphics', tags: 'Design, Graphics, Esports', image: 'showcase-15.webp' },
    { title: 'Optycygnus', type: '3D', tags: 'Character, 3D, Maya', image: 'cygnus-1.webp' },
    { title: 'Digital Media Project — Game Map', type: '3D', tags: '3D, Maya, Game Design', image: 'dmp-1.webp' },
    { title: 'Digital Media Project — Game Map', type: '3D', tags: '3D, Maya, Game Design', image: 'dmp-2.webp' },
    { title: 'Galaxy', type: '3D', tags: '3D, Maya, Simulation', image: 'galaxy-1.webp' },
    { title: 'Galaxy', type: '3D', tags: '3D, Maya, Simulation', image: 'galaxy-2.webp' },
    { title: 'Atlas Vanguard', type: '3D', tags: 'Character, 3D, Maya', image: 'pukar-wanem-2.webp' },
    { title: 'Atlas Vanguard', type: '3D', tags: 'Character, 3D, Maya', image: 'pukar-wanem-3.webp' },
    { title: 'Atlas Vanguard', type: '3D', tags: 'Character, 3D, Maya', image: 'pukar-wanem-6.webp' },
    { title: 'Galaxy', type: '3D', tags: '3D, Maya, Simulation', image: 'pukar-wanem-milky-3.webp' },
    { title: 'Digital Media Project — Game Map', type: '3D', tags: '3D, Maya, Game Design', image: 'pukar-wanem-l-meuseum-0501.webp' },
  ] satisfies Project[],
  models: [
    { name: 'Floral Earring', file: '/models/FLORAL.glb' },
    { name: 'Sun Earring', file: '/models/sunearring.glb' },
    { name: 'Knot', shape: 'knot' },
    { name: 'Sphere', shape: 'sphere' },
    { name: 'Cube', shape: 'cube' },
    { name: 'Torus', shape: 'torus' },
    { name: 'Cone', shape: 'cone' },
  ] satisfies ModelEntry[],
  experience: [
    {
      org: 'Paradox City Inc.',
      role: 'Junior Graphic Designer / Associate HR',
      years: '2025 — 2026',
      details:
        'Worked as a multi-disciplinary designer and HR associate, handling graphic design, 3D and character design, jewelry design, UI collaboration and AI-based video content. Created branding visuals in Adobe Photoshop, developed 3D assets in Autodesk Maya and produced production-ready jewelry designs using MatrixGold. Collaborated with IT teams on UI design and supported video editing and motion graphics. Also assisted with recruitment and HR operations, including job postings, candidate coordination and administrative tasks.',
    },
    {
      org: 'Islington College',
      role: 'Academic Tutor',
      years: '2023 — 2025',
      details:
        'Delivered 3D Modeling and Texturing modules as a tutor, leading lectures, demonstrations and hands-on practical sessions. Guided students through the complete asset creation pipeline, including modeling fundamentals, UV mapping, texturing workflows and project-based learning, while providing mentorship and technical feedback.',
    },
    {
      org: 'Islington College',
      role: 'Graduate Teaching Assistant',
      years: '',
      details:
        'Supported lecturers in delivering modules on 3D Modeling, Texturing and VFX by guiding students through practical workflows and project development. Conducted hands-on workshops focused on Maya to Substance Painter pipelines, helping students understand asset creation, UV mapping, texturing and real-time rendering integration.',
    },
    {
      org: 'Islington College',
      role: 'Teaching Assistant',
      years: '',
      details:
        'Guided and inspired second-year students through 3D Modeling and Texturing, building a dynamic learning environment that fosters creativity, technical proficiency and a deep understanding of the subject.',
    },
  ] satisfies ExperienceEntry[],
  education: [
    { qualification: 'MBA with Specialisation in Project Management', institution: 'Islington College, London Metropolitan University', years: '2024 — 2026', notes: '' },
    { qualification: 'BSc (Hons) Multimedia', institution: 'Islington College, London Metropolitan University', years: '2021 — 2024', notes: 'First Class Honors' },
    { qualification: 'High School', institution: 'Delhi Public School, B.P.K.I.H.S, Dharan, Sunsari', years: '2018 — 2021', notes: '' },
    { qualification: 'Secondary School', institution: 'Delhi Public School, B.P.K.I.H.S, Dharan, Sunsari', years: '2014 — 2018', notes: '' },
  ] satisfies EducationEntry[],
  skills: {
    software: ['Autodesk Maya', 'Adobe Photoshop', 'Unreal Engine', 'DaVinci Resolve', 'Adobe Premiere Pro', 'Adobe After Effects', '3D Coat', 'Adobe Substance Painter', 'Rizom UV'],
    technical: ['Video Editing', '3D Modelling', 'Visual Effects', 'Audio Editing', 'Motion Graphics', 'Graphics Designing', 'Video Production', '3D Animation', 'Texturing', 'UV Mapping'],
    soft: ['Management Skills', 'Communication', 'Teamwork', 'Critical Thinking', 'Decision-Making', 'Creativity', 'Open to criticism', 'Leadership'],
  },
  certificates: [
    { provider: 'Udemy', title: 'Maya Environment Creation for Film' },
    { provider: 'LinkedIn Learning', title: 'Substance Painter: Photorealistic Techniques' },
  ] satisfies Certificate[],
}
