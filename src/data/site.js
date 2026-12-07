// Single source of truth for the site's identity and canonical domain.
// Changing `url` here updates canonicals, OpenGraph, JSON-LD, sitemap.xml and robots.txt on the next build.
export const siteConfig = {
  name: "Ahmed Raza",
  alternateNames: ["Dev Ahmed Raza", "Ahmed Raza Dev", "Dev Ahmed", "Ahmed Raza Developer", "Ahmed Raza Full Stack Developer"],
  role: "Full Stack Developer",
  description: "Product-focused Full Stack Developer building robust MERN architecture with Node.js, Express, and REST APIs, alongside seamless frontend experiences.",
  // Used for <title> / meta description on the homepage (kept short for search results)
  seoTitle: "Ahmed Raza — Full Stack Developer | Dev Ahmed Raza",
  seoDescription: "Ahmed Raza is a Full Stack Developer in Karachi, Pakistan building production web apps with React, Next.js, Node.js and PostgreSQL. Projects, experience & contact.",
  url: "https://www.devahmedraza.com",
  cvUrl: "/assets/personal/Ahmed_Raza_CV.pdf",
  photo: "/assets/personal/ahmedRazaPhoto.jpg",
  ogImage: "/og-profile.jpg",
  location: { city: "Karachi", country: "Pakistan", countryCode: "PK" },
  worksFor: { name: "Graymat", url: "https://graymat.ai", parentOrganization: "IDM Pakistan" },
  alumniOf: { name: "Saylani Mass IT Training" },
  sameAs: [
    "https://github.com/AhmedRaza186",
    "https://www.linkedin.com/in/ahmed-raza-mun/"
  ],
  knowsAbout: [
    "Full Stack Development", "React", "Next.js", "TypeScript", "JavaScript", "Node.js",
    "Express.js", "PostgreSQL", "MongoDB", "Prisma", "REST APIs", "GSAP", "AI Automation"
  ],
};
