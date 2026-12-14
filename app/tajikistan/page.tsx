import { Chapter, chapterMetadata } from "@/components/chapter/Chapter";

export const metadata = chapterMetadata("tj");

export default function Page() {
  return <Chapter code="tj" />;
}
