export type ConvertedPage = {
  url: string;
  title: string;
  author: string;
  site: string;
  published: string;
  wordCount: number;
  /** Body only, as extracted by defuddle. */
  markdown: string;
};

export type ConvertError = "fetch" | "empty";

export type ConvertResult =
  | { ok: true; page: ConvertedPage }
  | { ok: false; error: ConvertError };
