import { Chapter, chapterMetadata } from "@/components/chapter/Chapter";

export const metadata = chapterMetadata("kz");

export default function Page() {
  return <Chapter code="kz" />;
}
