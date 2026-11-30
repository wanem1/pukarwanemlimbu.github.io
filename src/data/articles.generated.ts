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
