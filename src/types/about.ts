export interface AboutLink {
  label: string;
  href: string;
}

export interface About {
  title: string;
  name: string;
  handle: string;
  role: string;
  summary: string;
  skills: string[];
  languages: string;
  links: AboutLink[];
}
