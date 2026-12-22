import { Badge } from "@/components/ui/badge";

export function Tags({ tags }: Readonly<{ tags: string[] }>) {
  return (
    <ul className="flex flex-wrap content-start gap-2">
      {tags.map((tag) => (
        <li key={tag} className="flex">
          <Badge>{tag}</Badge>
        </li>
      ))}
    </ul>
  );
}
