// The 37 modules, organised into seven navigation groups. `n` is the module number in the specification.
export type Module = { n: number; href: string; title: string; purpose: string; icon: string };
export type NavGroup = { key: string; title: string; blurb: string; modules: Module[] };

export const NAV: NavGroup[] = [
  { key: "explore", title: "Explore", blurb: "Start here: the sector at a glance, on the map, as journeys and as a network of ideas.", modules: [
    { n: 1, href: "/overview", title: "National Overview", purpose: "Executive food and agriculture dashboard", icon: "LayoutDashboard" },
    { n: 2, href: "/ecosystem", title: "Food System Ecosystem", purpose: "Interactive structure of the food system", icon: "Network" },
    { n: 3, href: "/journeys", title: "Farm-to-Table Journeys", purpose: "Follow a food from the field to your plate", icon: "Route" },
    { n: 14, href: "/atlas", title: "Geographic Atlas", purpose: "State-level agricultural and food statistics", icon: "Map" },
    { n: 22, href: "/graph", title: "Knowledge Graph", purpose: "Interactive semantic relationships", icon: "Share2" },
    { n: 21, href: "/cross-sector", title: "Cross-Sector Dependencies", purpose: "Connections to other infrastructure sectors", icon: "Waypoints" },
  ]},
  { key: "industry", title: "Farms and Industry", blurb: "What the sector grows and makes, how it is supplied and who takes part.", modules: [
    { n: 4, href: "/crops", title: "Crops", purpose: "Grains, oilseeds, fruit, vegetables and nuts", icon: "Wheat" },
    { n: 5, href: "/livestock", title: "Livestock and Aquaculture", purpose: "Animals, animal products and fish farming", icon: "Beef" },
    { n: 6, href: "/inputs", title: "Agricultural Inputs", purpose: "Seed, fertilizer, feed, energy, water and labor", icon: "Sprout" },
    { n: 7, href: "/industries", title: "Food Manufacturing", purpose: "Farming, processing and beverage industries", icon: "Factory" },
    { n: 8, href: "/segments/food-wholesale-distribution", title: "Food Distribution", purpose: "Wholesale, cold chain and transport", icon: "Truck" },
    { n: 9, href: "/segments/grocery-retail", title: "Food Retail and Service", purpose: "Grocery, restaurants and institutions", icon: "Store" },
    { n: 10, href: "/segments", title: "Sector Segments", purpose: "Every segment of the food system", icon: "Layers" },
    { n: 11, href: "/facilities", title: "Facility Type Taxonomy", purpose: "Educational profiles of generic facility types", icon: "Building2" },
    { n: 12, href: "/organizations", title: "Organizations", purpose: "Agencies, programs and sector bodies", icon: "Landmark" },
  ]},
  { key: "intelligence", title: "Intelligence", blurb: "Statistics, supply chains, trade, prices and food security - each number with its source.", modules: [
    { n: 13, href: "/supply-chain", title: "Supply Chain Intelligence", purpose: "Farm-to-fork value chain relationships", icon: "GitBranch" },
    { n: 15, href: "/food-dollar", title: "Food Dollar Explorer", purpose: "Where each food dollar goes", icon: "CircleDollarSign" },
    { n: 16, href: "/economy", title: "Agricultural Economics", purpose: "Farm income, expenses, prices and jobs", icon: "TrendingUp" },
    { n: 17, href: "/statistics", title: "National Statistics", purpose: "Production, yields, inventories and more", icon: "BarChart3" },
    { n: 18, href: "/trade", title: "Trade Intelligence", purpose: "Agricultural imports and exports", icon: "Ship" },
    { n: 19, href: "/food-security", title: "Food Security", purpose: "Household food security and nutrition assistance", icon: "Apple" },
    { n: 20, href: "/environment", title: "Environment and Resources", purpose: "Fertilizer, land, water and sustainability", icon: "Leaf" },
  ]},
  { key: "security", title: "Security and Safety", blurb: "How the sector protects people, animals, plants, food and operations.", modules: [
    { n: 23, href: "/technology", title: "Agricultural and Food Technology", purpose: "IT, OT, precision ag and automation", icon: "Cpu" },
    { n: 24, href: "/cyber", title: "Cybersecurity Intelligence", purpose: "Food and agriculture cyber threat education", icon: "ShieldAlert" },
    { n: 25, href: "/cyber-defense", title: "Cyber Defense Center", purpose: "Defensive controls and implementation guidance", icon: "ShieldCheck" },
    { n: 26, href: "/physical-security", title: "Physical Security", purpose: "Protective security principles", icon: "Lock" },
    { n: 27, href: "/food-safety", title: "Food Safety, Defense and Biosecurity", purpose: "Preventing contamination and disease", icon: "HardHat" },
    { n: 28, href: "/incidents", title: "Incident Intelligence", purpose: "Lessons from outbreaks, recalls and cyber incidents", icon: "History" },
    { n: 29, href: "/regulations", title: "Regulatory Intelligence", purpose: "Laws, rules, programs and guidance", icon: "Scale" },
    { n: 30, href: "/emergency", title: "Emergency Preparedness", purpose: "Preparedness and recovery education", icon: "Siren" },
    { n: 31, href: "/resilience", title: "Resilience Intelligence", purpose: "Business and supply chain resilience", icon: "LifeBuoy" },
  ]},
  { key: "research", title: "Research and Simulation", blurb: "Experiment with fictional systems and follow the research.", modules: [
    { n: 32, href: "/simulation", title: "Simulation Laboratory", purpose: "Synthetic educational simulations", icon: "Activity" },
    { n: 33, href: "/research", title: "Research Intelligence", purpose: "Papers, reports and scientific developments", icon: "BookOpen" },
    { n: 34, href: "/emerging-tech", title: "Emerging Technologies", purpose: "AI, robotics, CEA and future food", icon: "Rocket" },
  ]},
  { key: "learn", title: "Learn", blurb: "Courses, quizzes and things to share.", modules: [
    { n: 35, href: "/academy", title: "Learning Academy", purpose: "Interactive educational courses", icon: "GraduationCap" },
    { n: 36, href: "/reports", title: "Reports and Sharing", purpose: "Publish and export educational insights", icon: "FileText" },
  ]},
  { key: "data", title: "Data and Administration", blurb: "Where every number comes from, and how it is reviewed.", modules: [
    { n: 37, href: "/data", title: "Data and Methodology", purpose: "Dataset sources, definitions and limitations", icon: "Database" },
  ]},
];

export const EXTRA_LINKS = [
  { href: "/assistant", title: "Food and Agriculture Assistant", purpose: "Ask questions answered from Atlas content", icon: "MessagesSquare" },
  { href: "/assessment", title: "Security Maturity Self-Assessment", purpose: "Private, voluntary organisational self-assessment", icon: "ClipboardCheck" },
];

export const ALL_MODULES: Module[] = NAV.flatMap((g) => g.modules);

export function findModule(pathname: string): { group: NavGroup; module: Module } | null {
  let best: { group: NavGroup; module: Module } | null = null;
  for (const group of NAV) for (const module of group.modules) {
    if (pathname === module.href || pathname.startsWith(module.href + "/")) {
      if (!best || module.href.length > best.module.href.length) best = { group, module };
    }
  }
  return best;
}
