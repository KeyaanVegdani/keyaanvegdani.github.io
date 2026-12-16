// The landing page is the site itself (see site.tsx, rendered by the root
// layout); its own content is just the page heading for screen readers.
export default function Home() {
  return <h1 className="sr-only">Keyaan Vegdani, designer</h1>;
}
