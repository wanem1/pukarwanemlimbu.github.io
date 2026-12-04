/* written by build.js, do not edit */
export interface Article {
  slug: string
  title: string
  category: string
  summary: string
  date: string
  mins: number
  url: string
}

export const articles: Article[] = [
  {
    "slug": "melamchi-water-supply-project",
    "title": "Melamchi Water Supply Project: Governance, Delivery and Lessons",
    "category": "Programme management",
    "summary": "A critical case study of Nepal's Melamchi Water Supply Project, examining programme structure, governance maturity, stakeholder engagement, risk management and the causes of delay and cost escalation.",
    "date": "2026-12",
    "mins": 12,
    "url": "articles/melamchi-water-supply-project.html"
  },
  {
    "slug": "transforming-revenue-volatility-localz-hub",
    "title": "Transforming Revenue Volatility into Sustainable Growth",
    "category": "Business strategy",
    "summary": "A digital transformation and strategic growth roadmap for The Localz Hub, an independent Kathmandu restaurant seeking to replace unpredictable walk-in revenue with a more stable, measurable and repeatable growth model.",
    "date": "2026-12",
    "mins": 17,
    "url": "articles/transforming-revenue-volatility-localz-hub.html"
  },
  {
    "slug": "how-the-uk-manages-people",
    "title": "How the UK manages its people: law, culture and the future of HR",
    "category": "HR analysis",
    "summary": "How UK employers hire, reward and develop staff under new employment rules, a more diverse workforce and a weak productivity outlook, and how the UK model compares with the US, Germany and Japan.",
    "date": "2026-10",
    "mins": 19,
    "url": "articles/how-the-uk-manages-people.html"
  }
];

export const articlesIndex = "articles/index.html";
