export const featuredCourses = [
  {
    id: "featured-react-foundations",
    title: "React Foundations",
    subtitle: "Interactive coding lessons and guided labs",
    image:
      "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1200&q=80",
    level: "Beginner",
    learners: "1.2k learners",
    duration: "6 weeks",
    description:
      "Build production-ready React applications using components, hooks, routing, and API integration.",
    outcomes: [
      "Understand component-based architecture",
      "Build reusable UI with hooks",
      "Connect front-end to API routes",
      "Ship a complete project",
    ],
  },
  {
    id: "featured-data-structures",
    title: "Data Structures",
    subtitle: "Problem-solving and interview preparation",
    image:
      "https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=1200&q=80",
    level: "Intermediate",
    learners: "900 learners",
    duration: "8 weeks",
    description:
      "Master arrays, linked lists, stacks, queues, trees, and graphs with practical coding patterns.",
    outcomes: [
      "Solve algorithmic problems with confidence",
      "Optimize for time and space complexity",
      "Prepare for technical interviews",
      "Write cleaner and testable solutions",
    ],
  },
  {
    id: "featured-database-design",
    title: "Database Design",
    subtitle: "Schema design, queries, and optimization",
    image:
      "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=1200&q=80",
    level: "Advanced",
    learners: "640 learners",
    duration: "7 weeks",
    description:
      "Design scalable relational schemas, write efficient SQL, and optimize query performance.",
    outcomes: [
      "Model real-world entities correctly",
      "Use indexing and joins effectively",
      "Avoid common normalization mistakes",
      "Design maintainable data layers",
    ],
  },
  {
    id: "featured-uiux-essentials",
    title: "UI/UX Essentials",
    subtitle: "Design thinking and usability principles",
    image:
      "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80",
    level: "Beginner",
    learners: "780 learners",
    duration: "5 weeks",
    description:
      "Learn practical UI and UX fundamentals to craft usable, accessible, and consistent interfaces.",
    outcomes: [
      "Use design hierarchy and layout principles",
      "Improve accessibility and readability",
      "Prototype flows for user tasks",
      "Validate choices with usability checks",
    ],
  },
  {
    id: "featured-node-api-development",
    title: "Node API Development",
    subtitle: "Build secure REST APIs with best practices",
    image:
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80",
    level: "Intermediate",
    learners: "1.0k learners",
    duration: "7 weeks",
    description:
      "Develop maintainable Node.js APIs with authentication, validation, and robust error handling.",
    outcomes: [
      "Design clear API contracts",
      "Implement secure auth flows",
      "Handle errors and edge cases",
      "Test and deploy backend services",
    ],
  },
  {
    id: "featured-cloud-deployment",
    title: "Cloud Deployment",
    subtitle: "Deploy and monitor apps in production",
    image:
      "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1200&q=80",
    level: "Advanced",
    learners: "520 learners",
    duration: "6 weeks",
    description:
      "Deploy full-stack applications to cloud environments and monitor performance in real time.",
    outcomes: [
      "Set up production environments",
      "Configure CI/CD basics",
      "Monitor logs and runtime issues",
      "Apply reliability best practices",
    ],
  },
];

export const findFeaturedCourseById = (id) =>
  featuredCourses.find((course) => course.id === id) ?? null;
