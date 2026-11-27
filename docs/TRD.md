# Technical Requirements Document (TRD)

## Personal Developer Portfolio – Dilip Kumar Sori

**Version:** 1.0
**Status:** Initial Draft
**Frontend Framework:** Next.js
**Styling:** Tailwind CSS
**Programming Language:** JavaScript
**Deployment:** Vercel

---

## 1. Technical Overview

The portfolio will be developed using Next.js with the App Router architecture and Tailwind CSS.

The initial version will be a frontend-focused application with reusable components and locally maintained data.

Future versions may introduce a backend API, database, and admin dashboard to manage portfolio content dynamically.

---

## 2. Technology Stack

| Layer                 | Technology        | Purpose                |
| --------------------- | ----------------- | ---------------------- |
| Framework             | Next.js           | React application      |
| Language              | JavaScript        | Application logic      |
| Styling               | Tailwind CSS      | Responsive UI          |
| UI Icons              | Lucide React      | Icons                  |
| Animation             | CSS transitions   | Minimal animations     |
| Backend (future)      | Node.js + Express | REST API               |
| Database (future)     | MongoDB           | Portfolio content      |
| File storage (future) | Cloudinary        | Project images         |
| Email (future)        | Nodemailer        | Contact messages       |
| Version control       | Git + GitHub      | Source management      |
| Hosting               | Vercel            | Deployment             |

---

## 3. System Architecture

### Initial architecture

The first version will use a simple frontend architecture.

```
Browser → Next.js Application → Reusable Components → Static Portfolio Data
```

### Future architecture

```
Browser → Next.js Frontend → Express Backend → MongoDB
```

Additional integrations:
- Cloudinary for image storage.
- Email service for contact form notifications.
- Admin authentication for content management.

---

## 4. Project Folder Structure

```
dilip-portfolio/
│
├── public/
│   ├── images/
│   ├── projects/
│   └── resume.pdf
│
├── src/
│   ├── app/
│   │   ├── layout.js
│   │   ├── page.js
│   │   ├── globals.css
│   │   ├── favicon.ico
│   │   └── not-found.js
│   │
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── Hero.jsx
│   │   ├── About.jsx
│   │   ├── Skills.jsx
│   │   ├── Projects.jsx
│   │   ├── Experience.jsx
│   │   ├── Education.jsx
│   │   ├── Achievements.jsx
│   │   ├── Contact.jsx
│   │   └── Footer.jsx
│   │
│   ├── data/
│   │   ├── projects.js
│   │   ├── skills.js
│   │   ├── experience.js
│   │   └── education.js
│   │
│   └── lib/
│       └── utils.js
│
├── docs/
│   ├── PRD.md
│   └── TRD.md
│
├── package.json
├── next.config.mjs
└── README.md
```

---

## 5. Component Architecture

Each website section should be implemented as a reusable React component.

### Navbar.jsx
Responsibilities:
- Display logo/name.
- Display navigation links.
- Support mobile navigation.
- Navigate to page sections.

### Hero.jsx
Responsibilities:
- Display developer introduction.
- Display professional title.
- Provide project and resume buttons.
- Display social links.

### About.jsx
Responsibilities:
- Display biography.
- Explain development journey.
- Show career interests.

### Skills.jsx
Responsibilities:
- Display skills grouped by category.
- Use reusable skill cards.
- Show technology names and icons.

### Projects.jsx
Responsibilities:
- Display project cards.
- Show descriptions and technologies.
- Provide GitHub and live demo links.
- Display project images.

### Experience.jsx
Responsibilities:
- Display professional experience.
- Show organization, position, and duration.
- Use a timeline layout.

### Education.jsx
Responsibilities:
- Display qualifications.
- Show institution, course, and completion status.

### Contact.jsx
Responsibilities:
- Display contact details.
- Provide a contact form.
- Validate input.
- Display submission feedback.

### Footer.jsx
Responsibilities:
- Display copyright information.
- Provide social links.
- Provide navigation shortcuts.

---

## 6. Routing Strategy

The initial application will use the Next.js App Router.

| Route               | Description                          |
| ------------------- | ------------------------------------ |
| `/`                 | Main portfolio (all sections)        |
| `/projects`         | Optional dedicated projects page     |
| `/projects/[slug]`  | Individual project details (future)  |
| `/blog`             | Technical articles (future)          |

The MVP will keep all portfolio sections on the homepage and use anchor navigation.

---

## 7. Styling Requirements

Use Tailwind CSS utility classes.

### Design tokens

| Element          | Value     |
| ---------------- | --------- |
| Background       | `#0A0A0A` |
| Primary text     | `#EDEDED` |
| Secondary text   | `#9CA3AF` |
| Accent           | `#A3E635` |
| Card background  | `#171717` |
| Border           | `#262626` |

### Responsive breakpoints

- Mobile: below 640px.
- Tablet: 640px–1023px.
- Desktop: 1024px and above.

### Styling guidelines

- Use consistent spacing.
- Use readable typography.
- Maintain adequate contrast.
- Avoid excessive shadows and gradients.
- Use subtle hover effects.
- Ensure touch-friendly mobile controls.

---

## 8. Data Management

Initially, use JavaScript data files to maintain portfolio information.

**Example: `src/data/projects.js`**

```js
export const projects = [
  {
    id: 1,
    title: "CouncilTrack AI",
    description: "A platform for managing council goals, progress and reflections.",
    technologies: ["React", "Node.js", "MongoDB"],
    github: "",
    live: "",
    status: "In Development"
  }
];
```

Project information should be rendered dynamically using `.map()`.

Do not hardcode the same project details in multiple components.

---

## 9. Contact Form Technical Specification

### Required fields

- Name
- Email
- Subject
- Message

### Validation rules

- Name must not be empty.
- Email must have a valid format.
- Subject must not be empty.
- Message must meet a minimum length.
- Display meaningful validation errors.

### Future backend API

**Endpoint:** `POST /api/contact`

**Request body:**
```json
{
  "name": "Visitor",
  "email": "visitor@example.com",
  "subject": "Job Opportunity",
  "message": "I would like to discuss an opportunity."
}
```

**Expected response:**
```json
{
  "success": true,
  "message": "Message submitted successfully."
}
```

The backend must implement:
- Input validation.
- Rate limiting.
- Spam protection.
- Secure email delivery.

Do not expose email service credentials in frontend code.

---

## 10. SEO Requirements

Use Next.js metadata configuration.

**Required metadata:**
- Website title.
- Meta description.
- Open Graph title and image.
- Website favicon.
- Relevant keywords.
- Descriptive page headings.

**Example:**
```js
export const metadata = {
  title: "Dilip Kumar Sori | Full-Stack Developer",
  description:
    "Personal portfolio of Dilip Kumar Sori, showcasing full-stack development projects, technical skills and experience.",
};
```

---

## 11. Performance Requirements

- Optimize images using `next/image`.
- Avoid unnecessary client components.
- Use Server Components by default.
- Lazy-load non-critical images.
- Avoid unnecessary dependencies.
- Minimize JavaScript bundle size.
- Test performance using Lighthouse.

---

## 12. Security Requirements

- Validate all user-submitted information.
- Avoid exposing private credentials.
- Use environment variables for API keys.
- Sanitize contact form input.
- Implement server-side validation.
- Use HTTPS in production.
- Protect future admin endpoints with authentication and authorization.

---

## 13. Testing Strategy

### Functional testing
- Navigation links.
- Resume download.
- Project links.
- Contact form validation.
- Mobile menu.

### Responsive testing
- Mobile devices.
- Tablets.
- Desktop screens.

### Browser testing
- Chrome.
- Firefox.
- Edge.

### Quality testing
- Lighthouse performance score.
- Accessibility audit.
- SEO audit.
- Build verification.

---

## 14. Deployment Strategy

### Development
```bash
npm run dev
```

### Production build
```bash
npm run build
```

### Production testing
```bash
npm run start
```

### Deployment steps

1. Push source code to GitHub.
2. Connect GitHub repository to Vercel.
3. Configure environment variables if needed.
4. Deploy the application.
5. Test the production website.
6. Configure a custom domain if available.

---

## 15. Development Phases

### Phase 1: Foundation
- Next.js setup.
- Tailwind configuration.
- Folder structure.
- Global styling.
- Navbar and Hero.

### Phase 2: Portfolio Sections
- About.
- Skills.
- Projects.
- Experience.
- Education.
- Achievements.

### Phase 3: Functionality
- Navigation.
- Resume download.
- Contact form.
- Responsive design.

### Phase 4: Optimization
- SEO.
- Accessibility.
- Performance.
- Browser testing.

### Phase 5: Deployment
- GitHub integration.
- Vercel deployment.
- Production verification.

### Phase 6: Advanced Features (Future)
- Express backend.
- MongoDB integration.
- Admin dashboard.
- Cloudinary integration.
- Dynamic project management.

---

## 16. Technical Acceptance Criteria

The project must:

- Run successfully using Next.js.
- Follow reusable component architecture.
- Use Tailwind CSS consistently.
- Work on mobile and desktop.
- Have functional navigation.
- Display dynamic project data.
- Provide a working resume download.
- Validate contact form submissions.
- Have no critical console or build errors.
- Be successfully deployed on Vercel.

---

*End of TRD — Version 1.0*
