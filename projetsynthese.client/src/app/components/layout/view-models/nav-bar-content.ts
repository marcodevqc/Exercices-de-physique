interface Link {
  text: string;
  link: string;
  icon: string;
}

export interface NavBarContent {
  title: Link;
  links: Link[];
  dropdown: Link[];
}
