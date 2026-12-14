import { Chapter, chapterMetadata } from "@/components/chapter/Chapter";

export const metadata = chapterMetadata("tm");

export default function Page() {
  return <Chapter code="tm" />;
}
