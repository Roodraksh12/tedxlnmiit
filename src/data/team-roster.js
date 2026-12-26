import { faculty } from './faculty.js';
import { studentLinkedin } from './student-linkedin.js';

export function rosterPortrait(image) {
  const filename = image.split('/').pop().replace(/\.[^.]+$/, '.webp');
  const version = filename === 'garvit-garg.webp' ? 'top-crop' : filename === 'mridul-sharma.webp' ? 'edge-to-edge' : 'opaque';
  return '/team/portraits/' + filename + '?v=' + version;
}

const members = (role, names) => names.map(name => ({ name, role: [role] }));

export const teamGroups = {
  Faculty: faculty,
  Organizers: [
    { name: 'Pranav Vashisth', role: ['Organizer'], image: '/images/pranav-vashisth.png' },
    { name: 'Samar Goyal', role: ['Organizer'], image: '/images/samar-goyal.png' },
    { name: 'Praneel Dev', role: ['Organizer'], image: '/images/praneel-dev.png' },
    { name: 'Vedha Sinkar', role: ['Organizer'], image: '/images/vedha-sinkar.png' },
  ],
  Heads: [
    { name: 'Roodraksh Agrawal', role: ['Website Development Head'], image: '/images/roodraksh-agarwal.png' },
    { name: 'Kavya Jethani', role: ['Sponsorship Head'], image: '/images/kavya-jethani.png' },
    { name: 'Manan Vaish', role: ['Sponsorship Head'], image: '/images/manan-vaish.png' },
    { name: 'Somik Jain', role: ['Creative Head'], image: '/images/somik-jain.png' },
    { name: 'Rutwik Naik', role: ['Creative Head'], image: '/images/rutwik-naik.png' },
    { name: 'Kaustubh Gera', role: ['Creative Head'], image: '/images/kaustubh-gera.png' },
    { name: 'K Arya Sekhar Das', role: ['Creative Head'], image: '/images/k-arya-sekhar-das.png' },
    { name: 'Aayana Jain', role: ['Social Media Head'], image: '/images/aayana-jain.png' },
    { name: 'Diksha Sakhi', role: ['Speaker Outreach Head'], image: '/images/diksha-sakhi.png' },
    { name: 'Adwaiy Mahajan', role: ['Event Management Head'], image: '/images/adwaiy-mahajan.png' },
  ],
  Creative: [
    { name: 'Harshit Lalwani', role: ['Website Development'], image: '/images/harshit-lalwani.png' },
    { name: 'Aanya Agarwal', role: ['Graphic Designing'], image: '/images/aanya-agarwal-tedx.png' },
    { name: 'Gargi Atrey', role: ['Graphic Designing'], image: '/images/gargi-atrey.png' },
    { name: 'Aditya Mittal', role: ['Graphic Designing'], image: '/images/aditya-mittal.png' },
    { name: 'Rehana Sharma', role: ['Graphic Designing'], image: '/images/rehana-sharma.png' },
    { name: 'Sahil Lulani', role: ['Graphic Designing'], image: '/images/sahil-lulani.png' },
    { name: 'Priyanshu Naruka', role: ['Video Editing'], image: '/images/priyanshi-naruka.png' },
    { name: 'Priyam Srivastava', role: ['Video Editing'], image: '/images/priyam-srivastava.png' },
    { name: 'Mridul Sharma', role: ['Video Editing'], image: '/images/mridul-sharma.png' },
  ],
  Outreach: [
    { name: 'Paridhi Goyal', role: ['Speaker Outreach'], image: '/images/paridhi-goyal.png' },
    { name: 'Aadish Khurana', role: ['Speaker Outreach'], image: '/images/aadish-khurana.png' },
    { name: 'Girisha Saini', role: ['Speaker Outreach'], image: '/images/girisha-saini.png' },
    { name: 'Shambhavi Ojha', role: ['Speaker Outreach'], image: '/images/shambhavi-ojha.png' },
    { name: 'Anugya Mittal', role: ['Speaker Outreach'], image: '/images/anugya-mittal.png' },
    { name: 'Varun Rastogi', role: ['Speaker Outreach'], image: '/images/varun-rastogi.png' },
  ],
  Content: [
    { name: 'Madhura Vyas', role: ['Content Writing'], image: '/images/madhura-vyas.png' },
    { name: 'Lavanya Gupta', role: ['Content Writing'], image: '/images/lavanya-gupta.png' },
    { name: 'Garvit Garg', role: ['Content Writing'], image: '/images/garvit-garg.png' },
    { name: 'Sanskriti Singh', role: ['Content Writing'], image: '/images/sanskriti-singh.png' },
    { name: 'Nehal', role: ['Content Writing'], image: '/images/nehal.png' },
    { name: 'Aagam Jain', role: ['Content Writing'], image: '/images/aagam-jain.png' },
  ],
  Sponsor: [
    { name: 'Dev Rastogi', role: ['Sponsorship'], image: '/images/dev-rastogi.png' },
    { name: 'Anshul Bansal', role: ['Sponsorship'], image: '/images/anshul-bansal.png' },
    { name: 'Aditri Bansal', role: ['Sponsorship'], image: '/images/aditri-bansal.png' },
    { name: 'Devansh Katariya', role: ['Sponsorship'], image: '/images/devansh-katariya.png' },
    { name: 'Krish Kumar', role: ['Sponsorship'], image: '/images/krish-kumar.png' },
  ],
  Management: [
    { name: 'Raghav Khandelwal', role: ['Event Management'], image: '/images/raghav-khandelwal.png' },
    { name: 'Kavya Bafna', role: ['Event Management'], image: '/images/kavya-bafna.png' },
    { name: 'Shaurya Agarwal', role: ['Event Management'], image: '/images/shaurya-agarwal.png' },
    { name: 'Dhruv Garg', role: ['Event Management'], image: '/images/dhruv-garg.png' },
    { name: 'Yugank Maheshwari', role: ['Event Management'], image: '/images/yugank-maheshwari.png' },
    { name: 'Ishaan Tandon', role: ['Event Management'], image: '/images/ishaan-tandon.png' },
  ],
  'Social Media': [
    { name: 'Mandira Sarma', role: ['Social Media'], image: '/images/mandira-sarma.png' },
    { name: 'Yuvraj Sahu', role: ['Social Media'], image: '/images/yuvraj-sahu.png' },
  ],
};

for (const [group, roster] of Object.entries(teamGroups)) {
  if (group === 'Faculty') continue;
  for (const member of roster) {
    const slug = studentLinkedin[member.name];
    if (slug) member.linkedin = `https://www.linkedin.com/in/${slug}/`;
  }
}
