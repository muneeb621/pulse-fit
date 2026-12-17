const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, ImageRun, SectionType, PageOrientation,
} = require('docx');

const RENDER = path.join(__dirname, 'render');
const OUT = path.join(__dirname, 'PulseFit_Product_Dossier.docx');

const titles = [
  'Cover — Train smarter. Live stronger.',
  'The idea — Logging is the easy part',
  'The gap — Fitness is fragmented',
  'The platform — One workspace, six surfaces',
  'Dashboard — Your day at a glance',
  'Training — Every rep, remembered',
  'Nutrition — Fuel that follows you',
  'Analytics — The signal inside the noise',
  'Community — Accountability is shared',
  'Admin — Support is a product surface',
  'AI Coach — Reads your logs, grounded in evidence',
  'Mobile — In your pocket, on the gym floor',
  'Architecture — Built like a product',
  'Data model - Eleven collections',
  'Verification — Verified, not assumed',
  'The team — One team, every discipline',
  'Demo access — Nine accounts',
  'Roadmap — Shipped today, ready for tomorrow',
  'Closing — Every rep, one workspace',
];

const files = fs.readdirSync(RENDER)
  .filter((f) => /^slide-\d+\.jpg$/.test(f))
  .sort();

if (files.length !== 19) throw new Error('Expected 19 rendered slides, found ' + files.length);

const sections = files.map((file, index) => ({
  properties: {
    type: SectionType.NEXT_PAGE,
    page: {
      size: { width: 19200, height: 10800 },
      margin: { top: 0, right: 0, bottom: 0, left: 0, header: 0, footer: 0, gutter: 0 },
    },
  },
  children: [
    new Paragraph({
      spacing: { before: 0, after: 0, line: 240, lineRule: 'auto' },
      children: [
        new ImageRun({
          type: 'jpg',
          data: fs.readFileSync(path.join(RENDER, file)),
          transformation: { width: 1280, height: 720 },
          altText: {
            title: titles[index],
            description: titles[index],
            name: `PulseFit slide ${index + 1}`,
          },
        }),
      ],
    }),
  ],
}));

const doc = new Document({
  creator: 'Team Rylen',
  title: 'PulseFit — A product by Team Rylen',
  subject: 'Full-stack fitness platform: product, engineering and team',
  description: 'A cinematic product dossier for PulseFit, a product by Team Rylen — a four-person team led by Rylen.',
  keywords: 'PulseFit, Team Rylen, AI Coach, React, Express, MongoDB, fitness, product dossier',
  lastModifiedBy: 'Team Rylen',
  sections,
});

Packer.toBuffer(doc).then((buffer) => {
  fs.writeFileSync(OUT, buffer);
  console.log('wrote', OUT, (buffer.length / 1024 / 1024).toFixed(2), 'MB');
});
