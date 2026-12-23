export function Tags({ tags }: Readonly<{ tags: string[] }>) {
  return (
    <ul className="flex flex-wrap gap-x-1 text-base text-soft">
      {tags.map((tag) => (
        <li key={tag} className="not-last:after:content-[',']">
          {tag}
        </li>
      ))}
    </ul>
  );
}
