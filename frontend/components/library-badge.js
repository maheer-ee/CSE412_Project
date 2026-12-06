export default function LibraryBadge({ children }) {
  return (
    <span className='inline-flex max-w-full items-center rounded-sm border border-muted/45 px-2 py-1 text-xs leading-none font-semibold text-muted'>
      {children}
    </span>
  );
}
