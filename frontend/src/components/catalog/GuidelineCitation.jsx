export default function GuidelineCitation({ source, documents }) {
  if (!source) return null;
  const file = documents?.find((item) => item.id === source.documentId);
  const label = file?.displayName || source.title;
  const locator = source.page ? `page ${source.page}`
    : source.lineStart ? `lines ${source.lineStart}–${source.lineEnd}` : source.section;
  return (
    <>
      {source.excerpt && <blockquote>{source.excerpt}</blockquote>}
      {label && <small>{label}{locator && ` · ${locator}`}</small>}
    </>
  );
}
