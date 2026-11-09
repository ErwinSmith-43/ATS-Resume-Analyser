// =========================================================
// skillTaxonomy.js – Canonical CS & Engineering Skill Ontology (180+ Skills)
// Author: ErwinSmith-43
//
// Maps aliases/variants to canonical skill names across 6 CS/SE domains
// without double-counting, while preventing English prose false positives.
// =========================================================

export const SKILL_DOMAINS = {
  languages: {
    key: 'languages',
    label: 'Programming Languages',
    hint: 'Core languages such as C++, Python, Java, Go, TypeScript, SQL, Rust.',
    skills: [
      { name: 'C',          match: (t) => /(?:^|[^a-zA-Z0-9+#])C(?![a-zA-Z0-9+#])/.test(t) || /(?:^|[,/|:\s])c(?=\s*[,/|)\n]|$)/i.test(t) },
      { name: 'C++',        match: (t) => /(?:^|[^a-zA-Z0-9_])c\+\+(?=$|[^a-zA-Z0-9_])/i.test(t) || /\bcpp\b/i.test(t) },
      { name: 'C#',         match: (t) => /(?:^|[^a-zA-Z0-9_])c#(?=$|[^a-zA-Z0-9_])/i.test(t) || /\bcsharp\b/i.test(t) },
      { name: 'Python',     match: (t) => /\b(?:python|python3)\b/i.test(t) || /(?:^|[^.])\bpy\b/i.test(t) },
      { name: 'Java',       pattern: /\bjava\b/i },
      { name: 'JavaScript', match: (t) => /\b(?:javascript|ecmascript|es6)\b/i.test(t) || /(?:^|[^.])\bjs\b/i.test(t) },
      { name: 'TypeScript', match: (t) => /\btypescript\b/i.test(t) || /(?:^|[^.])\bts\b/i.test(t) },
      { name: 'Go',         match: (t) => /\bgolang\b/i.test(t) || /(?:^|[^a-zA-Z-])Go(?![a-zA-Z-])/.test(t) || /(?:^|[,/|])\s*go\s*(?=[,/|)\n]|$)/i.test(t) },
      { name: 'Rust',       pattern: /\brust\b/i },
      { name: 'SQL',        pattern: /\bsql\b/i },
      { name: 'Bash',       pattern: /\b(?:bash|shell\s+scripting|zsh)\b/i },
      { name: 'Kotlin',     pattern: /\bkotlin\b/i },
      { name: 'Swift',      pattern: /\bswift\b/i },
      { name: 'Ruby',       pattern: /\bruby\b/i },
      { name: 'PHP',        pattern: /\bphp\b/i },
      { name: 'Scala',      pattern: /\bscala\b/i },
      { name: 'Dart',       pattern: /\bdart\b/i },
      { name: 'Solidity',   pattern: /\bsolidity\b/i },
      { name: 'MATLAB',     pattern: /\bmatlab\b/i },
      { name: 'Perl',       pattern: /\bperl\b/i },
      { name: 'Lua',        pattern: /\blua\b/i },
      { name: 'Elixir',     pattern: /\belixir\b/i },
      { name: 'Haskell',    pattern: /\bhaskell\b/i },
      { name: 'R',          match: (t) => /(?:^|[\s,|/])R(?=\s*[,/|)\n]|$)/.test(t) || /\br\s+programming\b/i.test(t) },
      { name: 'Assembly',   pattern: /\bassembly\b/i },
      { name: 'Groovy',     pattern: /\bgroovy\b/i },
      { name: 'Julia',      pattern: /\bjulia\b/i },
      { name: 'Zig',        pattern: /\bzig\b/i },
      { name: 'Verilog',    pattern: /\bverilog\b/i },
      { name: 'VHDL',       pattern: /\bvhdl\b/i },
    ],
  },

  frontend: {
    key: 'frontend',
    label: 'Frontend & Web',
    hint: 'Modern UI frameworks & web APIs (React, Next.js, Tailwind CSS, Redux, GraphQL, WebRTC).',
    skills: [
      { name: 'React',          pattern: /\breact(?:\.js|js)?\b(?!\s+native)/i },
      { name: 'Next.js',        pattern: /\bnext(?:\.?js)\b/i },
      { name: 'HTML5',          pattern: /\bhtml5?\b/i },
      { name: 'CSS3',           pattern: /\bcss3?\b/i },
      { name: 'Tailwind CSS',   pattern: /\btailwind(?:\s*css)?\b/i },
      { name: 'Redux',          pattern: /\bredux(?:\s+toolkit)?\b/i },
      { name: 'GraphQL',        pattern: /\bgraphql\b/i },
      { name: 'WebRTC',         pattern: /\bwebrtc\b/i },
      { name: 'WebSockets',     pattern: /\bwebsockets?\b/i },
      { name: 'Vue.js',         pattern: /\bvue(?:\.?js)?\b/i },
      { name: 'Angular',        pattern: /\bangular\b/i },
      { name: 'Svelte',         pattern: /\bsvelte(?:kit)?\b/i },
      { name: 'Zustand',        pattern: /\bzustand\b/i },
      { name: 'Bootstrap',      pattern: /\bbootstrap\b/i },
      { name: 'Material UI',    pattern: /\b(?:material\s*ui|mui)\b/i },
      { name: 'Chakra UI',      pattern: /\bchakra\s*ui\b/i },
      { name: 'Sass',           pattern: /\b(?:sass|scss)\b/i },
      { name: 'Vite',           pattern: /\bvite\b/i },
      { name: 'Webpack',        pattern: /\bwebpack\b/i },
      { name: 'Babel',          pattern: /\bbabel\b/i },
      { name: 'Three.js',       pattern: /\bthree(?:\.?js)\b/i },
      { name: 'D3.js',          pattern: /\bd3(?:\.?js)?\b/i },
      { name: 'Chart.js',       pattern: /\bchart(?:\.?js)\b/i },
      { name: 'React Native',   pattern: /\breact\s+native\b/i },
      { name: 'Flutter',        pattern: /\bflutter\b/i },
      { name: 'Electron',       pattern: /\belectron\b/i },
      { name: 'Axios',          pattern: /\baxios\b/i },
      { name: 'TanStack Query', pattern: /\b(?:tanstack\s+query|react\s+query)\b/i },
      { name: 'Storybook',      pattern: /\bstorybook\b/i },
      { name: 'Playwright',     pattern: /\bplaywright\b/i },
    ],
  },

  backend: {
    key: 'backend',
    label: 'Backend & Distributed Systems',
    hint: 'APIs, backend frameworks & messaging (Node.js, Express, Go-Gin, FastAPI, gRPC, Kafka).',
    skills: [
      { name: 'Node.js',                 pattern: /\bnode(?:\.?js)\b/i },
      { name: 'Express',                 pattern: /\bexpress(?:\.?js)?\b/i },
      { name: 'Go-Gin',                  pattern: /\b(?:go-gin|gin-gonic|gin)\b/i },
      { name: 'Django',                  pattern: /\bdjango\b/i },
      { name: 'Flask',                   pattern: /\bflask\b/i },
      { name: 'Spring Boot',             pattern: /\bspring(?:\s+boot)?\b/i },
      { name: 'FastAPI',                 pattern: /\bfastapi\b/i },
      { name: 'REST API',                pattern: /\b(?:rest|restful)(?:\s+apis?)?\b/i },
      { name: 'gRPC',                    pattern: /\bgrpc\b/i },
      { name: 'Kafka',                   pattern: /\b(?:apache\s+)?kafka\b/i },
      { name: 'Microservices',           pattern: /\bmicroservices?\b/i },
      { name: 'Distributed Systems',     pattern: /\bdistributed\s+(?:systems?|computing|architecture)\b/i },
      { name: 'NestJS',                  pattern: /\bnest(?:\.?js)\b/i },
      { name: 'tRPC',                    pattern: /\btrpc\b/i },
      { name: 'Ruby on Rails',           pattern: /\b(?:ruby\s+on\s+rails|rails)\b/i },
      { name: 'ASP.NET Core',            pattern: /\basp\.net(?:\s+core)?\b/i },
      { name: 'Laravel',                 pattern: /\blaravel\b/i },
      { name: 'Fiber',                   pattern: /\bgofiber|fiber\b/i },
      { name: 'RabbitMQ',                pattern: /\brabbitmq\b/i },
      { name: 'Celery',                  pattern: /\bcelery\b/i },
      { name: 'BullMQ',                  pattern: /\bbullmq\b/i },
      { name: 'Socket.IO',               pattern: /\bsocket\.?io\b/i },
      { name: 'Event-Driven Architecture', pattern: /\bevent[- ]driven\b/i },
      { name: 'Message Queues',          pattern: /\b(?:message\s+queues?|pub\/sub|dead[- ]letter)\b/i },
      { name: 'Webhooks',                pattern: /\bwebhooks?\b/i },
      { name: 'OpenAPI / Swagger',       pattern: /\b(?:openapi|swagger)\b/i },
      { name: 'Load Balancing',          pattern: /\bload\s+balanc(?:ing|er)\b/i },
      { name: 'Rate Limiting',           pattern: /\brate\s+limit(?:ing|er)\b/i },
      { name: 'Serverless',              pattern: /\bserverless\b/i },
      { name: 'API Gateway',             pattern: /\bapi\s+gateway\b/i },
    ],
  },

  cloud: {
    key: 'cloud',
    label: 'Cloud, DevOps & Observability',
    hint: 'Containers, cloud & telemetry (Docker, Kubernetes, AWS, CI/CD, Linux, OpenTelemetry).',
    skills: [
      { name: 'Docker',         pattern: /\bdocker\b/i },
      { name: 'Kubernetes',     pattern: /\b(?:kubernetes|k8s)\b/i },
      { name: 'AWS',            pattern: /\b(?:aws|amazon\s+web\s+services)\b/i },
      { name: 'GCP',            pattern: /\b(?:gcp|google\s+cloud(?:\s+platform)?)\b/i },
      { name: 'Azure',          pattern: /\b(?:microsoft\s+)?azure\b/i },
      { name: 'Linux',          pattern: /\blinux\b/i },
      { name: 'Git',            pattern: /\bgit\b(?!\s*hub|\s*lab)/i },
      { name: 'GitHub',         pattern: /\bgithub\b/i },
      { name: 'CI/CD',          pattern: /\bci\s*\/\s*cd\b/i },
      { name: 'Vercel',         pattern: /\bvercel\b/i },
      { name: 'Heroku',         pattern: /\bheroku\b/i },
      { name: 'Cloudflare',     pattern: /\bcloudflare\b/i },
      { name: 'MinIO',          pattern: /\bminio\b/i },
      { name: 'OpenTelemetry',  pattern: /\bopentelemetry\b/i },
      { name: 'Nginx',          pattern: /\bnginx\b/i },
      { name: 'GitHub Actions', pattern: /\bgithub\s+actions\b/i },
      { name: 'GitLab CI',      pattern: /\bgitlab\s+ci\b/i },
      { name: 'Jenkins',        pattern: /\bjenkins\b/i },
      { name: 'Terraform',      pattern: /\bterraform\b/i },
      { name: 'Ansible',        pattern: /\bansible\b/i },
      { name: 'Prometheus',     pattern: /\bprometheus\b/i },
      { name: 'Grafana',        pattern: /\bgrafana\b/i },
      { name: 'Datadog',        pattern: /\bdatadog\b/i },
      { name: 'ELK Stack',      pattern: /\b(?:elk\s+stack|elasticsearch.*kibana|logstash)\b/i },
      { name: 'Helm',           pattern: /\bhelm\b/i },
      { name: 'ArgoCD',         pattern: /\bargocd\b/i },
      { name: 'Netlify',        pattern: /\bnetlify\b/i },
      { name: 'Render',         pattern: /\brender\.com|\brender\b(?=\s*[,/|])/i },
      { name: 'Docker Compose', pattern: /\bdocker[- ]compose\b/i },
      { name: 'Apache',         pattern: /\bapache(?:\s+http)?\b/i },
    ],
  },

  databases: {
    key: 'databases',
    label: 'Databases & Caching',
    hint: 'Relational, NoSQL, caching & ORMs (PostgreSQL, MySQL, MongoDB, Redis, Prisma, GORM).',
    skills: [
      { name: 'PostgreSQL',    pattern: /\b(?:postgresql|postgres)\b/i },
      { name: 'MySQL',         pattern: /\bmysql\b/i },
      { name: 'MongoDB',       pattern: /\b(?:mongodb|mongo)\b/i },
      { name: 'Redis',         pattern: /\bredis\b/i },
      { name: 'NeonDB',        pattern: /\bneondb\b/i },
      { name: 'SQLite',        pattern: /\bsqlite\b/i },
      { name: 'DynamoDB',      pattern: /\bdynamodb\b/i },
      { name: 'Firebase',      pattern: /\b(?:firebase|firestore)\b/i },
      { name: 'Prisma',        pattern: /\bprisma\b/i },
      { name: 'GORM',          pattern: /\bgorm\b/i },
      { name: 'Supabase',      pattern: /\bsupabase\b/i },
      { name: 'Cassandra',     pattern: /\bcassandra\b/i },
      { name: 'Elasticsearch', pattern: /\belasticsearch\b/i },
      { name: 'ClickHouse',    pattern: /\bclickhouse\b/i },
      { name: 'InfluxDB',      pattern: /\binfluxdb\b/i },
      { name: 'MariaDB',       pattern: /\bmariadb\b/i },
      { name: 'Oracle DB',     pattern: /\boracle(?:\s+db)?\b/i },
      { name: 'Neo4j',         pattern: /\bneo4j\b/i },
      { name: 'CockroachDB',   pattern: /\bcockroachdb\b/i },
      { name: 'Drizzle',       pattern: /\bdrizzle(?:\s+orm)?\b/i },
      { name: 'Mongoose',      pattern: /\bmongoose\b/i },
      { name: 'Sequelize',     pattern: /\bsequelize\b/i },
      { name: 'TypeORM',       pattern: /\btypeorm\b/i },
      { name: 'SQLAlchemy',    pattern: /\bsqlalchemy\b/i },
      { name: 'Hibernate',     pattern: /\bhibernate\b/i },
      { name: 'Memcached',     pattern: /\bmemcached\b/i },
      { name: 'Upstash',       pattern: /\bupstash\b/i },
      { name: 'PlanetScale',   pattern: /\bplanetscale\b/i },
      { name: 'TimescaleDB',   pattern: /\btimescaledb\b/i },
      { name: 'Pinecone',      pattern: /\bpinecone\b/i },
    ],
  },

  csCore: {
    key: 'csCore',
    label: 'CS Core, Algorithms & Security',
    hint: 'Foundations & security (Data Structures, Algorithms, OS, DBMS, System Design, JWT, OAuth).',
    skills: [
      { name: 'Data Structures',   pattern: /\b(?:data\s+structures?|dsa)\b/i },
      { name: 'Algorithms',        pattern: /\b(?:algorithms?|algorithmic|competitive\s+programming|dsa)\b/i },
      { name: 'OOP',               pattern: /\b(?:oop|object[- ]oriented(?:\s+programming)?)\b/i },
      { name: 'Operating Systems', pattern: /\b(?:operating\s+systems?)\b/i },
      { name: 'Computer Networks', pattern: /\b(?:computer\s+networks?|networking|tcp\/ip)\b/i },
      { name: 'DBMS',              pattern: /\b(?:dbms|database\s+management(?:\s+systems?)?|relational\s+databases?)\b/i },
      { name: 'System Design',     pattern: /\bsystem\s+design\b/i },
      { name: 'Cryptography',      pattern: /\b(?:cryptography|aes-gcm|aes|rsa|encryption|zero[- ]knowledge)\b/i },
      { name: 'E2EE',              pattern: /\b(?:e2ee|end[- ]to[- ]end\s+encrypt(?:ed|ion))\b/i },
      { name: 'JWT',               pattern: /\bjwt\b/i },
      { name: 'OAuth',             pattern: /\boauth2?\b/i },
      { name: 'Machine Learning',  pattern: /\bmachine\s+learning\b/i },
      { name: 'Deep Learning',     pattern: /\bdeep\s+learning\b/i },
      { name: 'NLP',               pattern: /\b(?:nlp|natural\s+language\s+processing)\b/i },
      { name: 'Computer Vision',   pattern: /\bcomputer\s+vision\b/i },
      { name: 'PyTorch',           pattern: /\bpytorch\b/i },
      { name: 'TensorFlow',        pattern: /\btensorflow\b/i },
      { name: 'Scikit-learn',      pattern: /\bscikit[- ]learn\b/i },
      { name: 'Pandas',            pattern: /\bpandas\b/i },
      { name: 'NumPy',             pattern: /\bnumpy\b/i },
      { name: 'LLMs',              pattern: /\b(?:llms?|large\s+language\s+models?)\b/i },
      { name: 'RAG',               pattern: /\b(?:rag|retrieval[- ]augmented\s+generation)\b/i },
      { name: 'Compiler Design',   pattern: /\bcompiler\s+design\b/i },
      { name: 'Multithreading',    pattern: /\bmultithreading\b/i },
      { name: 'Concurrency',       pattern: /\bconcurrency\b/i },
      { name: 'POSIX',             pattern: /\bposix\b/i },
      { name: 'Unit Testing',      pattern: /\bunit\s+testing\b/i },
      { name: 'Jest',              pattern: /\bjest\b/i },
      { name: 'PyTest',            pattern: /\bpytest\b/i },
      { name: 'RBAC',              pattern: /\b(?:rbac|role[- ]based\s+(?:access|workspace))\b/i },
      { name: 'TLS/SSL',           pattern: /\b(?:tls|ssl|https)\b/i },
      { name: 'Software Engineering', pattern: /\bsoftware\s+engineering\b/i },
    ],
  },
}

export const TOTAL_CATALOG_SKILLS = Object.values(SKILL_DOMAINS)
  .reduce((acc, d) => acc + d.skills.length, 0)

/**
 * Extract deduplicated canonical CS/SE skills grouped by the 6 engineering domains.
 *
 * @param {string} cleanText
 * @returns {{
 *   totalDetected: number,
 *   activeDomains: number,
 *   byDomain: Record<string, string[]>,
 *   missingDomains: string[],
 *   allDetected: string[],
 * }}
 */
export function extractSkillsFromText(cleanText) {
  const byDomain = {}
  const allSet = new Set()
  const missingDomains = []
  let activeDomains = 0

  for (const [domKey, domMeta] of Object.entries(SKILL_DOMAINS)) {
    const matched = []
    for (const skill of domMeta.skills) {
      const hit = skill.match
        ? skill.match(cleanText)
        : skill.pattern.test(cleanText)
      if (hit && !allSet.has(skill.name)) {
        matched.push(skill.name)
        allSet.add(skill.name)
      }
    }
    byDomain[domKey] = matched
    if (matched.length > 0) {
      activeDomains++
    } else {
      missingDomains.push(domKey)
    }
  }

  return {
    totalDetected: allSet.size,
    activeDomains,
    byDomain,
    missingDomains,
    allDetected: Array.from(allSet),
  }
}
