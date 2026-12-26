import { useEffect, useState } from "react";

const collections = [
  { slug: "speakers", title: "Speakers", label: "Speakers" },
  { slug: "faculty", title: "Faculty", label: "Faculty" },
  { slug: "volunteers", title: "Volunteers & Students", label: "Volunteers and students" },
  { slug: "networking-dinner", title: "Networking Dinner", label: "Networking dinner" },
].map(({ slug, title, label }) => ({
  slug,
  title,
  photos: Array.from({ length: 15 }, (_, index) => ({
    src: `/Gallery/sorted/${slug}/${String(index).padStart(2, "0")}.webp`,
    alt: `${label} at TEDxLNMIIT, photo ${index + 1}`,
  })),
}));

const focalPositions = {
  speakers: { 1: 'center 8%', 4: 'center 10%' },
  faculty: { 2: 'center 8%', 3: 'center 8%' },
};

export default function Gallery() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const selectFromHash = () => {
      const index = collections.findIndex(({ slug }) => `#${slug}` === window.location.hash);
      if (index !== -1) setActiveIndex(index);
    };
    selectFromHash();
    window.addEventListener("hashchange", selectFromHash);
    return () => window.removeEventListener("hashchange", selectFromHash);
  }, []);

  const selectCollection = (index) => {
    setActiveIndex(index);
    window.history.replaceState(null, "", `#${collections[index].slug}`);
  };

  const handleTabKeyDown = (event, index) => {
    let nextIndex;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % collections.length;
    else if (event.key === "ArrowLeft") nextIndex = (index - 1 + collections.length) % collections.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = collections.length - 1;
    else return;
    event.preventDefault();
    selectCollection(nextIndex);
    document.getElementById(`gallery-tab-${collections[nextIndex].slug}`)?.focus();
  };

  const { slug, title, photos } = collections[activeIndex];

  return (
    <section className="mx-auto max-w-[1440px] px-4 pt-12 pb-20 sm:px-8 lg:pt-16" aria-labelledby="gallery-heading">
      <h1 id="gallery-heading" className="mb-8 text-center text-5xl font-extrabold text-white sm:text-7xl">Gallery</h1>
      <div role="tablist" aria-label="Gallery collections" className="mb-10 flex flex-wrap justify-center gap-3">
        {collections.map(({ slug: tabSlug, title: tabTitle }, index) => (
          <button
            key={tabSlug}
            type="button"
            role="tab"
            id={`gallery-tab-${tabSlug}`}
            aria-controls={tabSlug}
            aria-selected={index === activeIndex}
            tabIndex={index === activeIndex ? 0 : -1}
            onClick={() => selectCollection(index)}
            onKeyDown={(event) => handleTabKeyDown(event, index)}
            className={`rounded-lg border px-4 py-2 text-white transition-colors ${index === activeIndex ? "border-tedx bg-tedx" : "border-white/25 hover:border-tedx"}`}
          >{tabTitle}</button>
        ))}
      </div>
        <section key={slug} id={slug} role="tabpanel" aria-labelledby={`gallery-tab-${slug}`} className="gallery-collection is-active mb-14 scroll-mt-28">
          <h2 id={`${slug}-heading`} className="mb-5 text-2xl font-semibold text-white sm:text-3xl">{title}</h2>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {photos.map(({ src, alt }, index) => (
              <li key={src} className={`aspect-[4/3] overflow-hidden rounded-lg border border-white/10 bg-black [content-visibility:auto]${index === 0 ? ' gallery-photo-lead' : ''}`}>
                <img
                  className="block h-full w-full object-cover"
                  src={src}
                  alt={alt}
                  style={focalPositions[slug]?.[index] ? { objectPosition: focalPositions[slug][index] } : undefined}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  fetchPriority={index === 0 ? 'high' : undefined}
                  decoding="async"
                />
              </li>
            ))}
          </ul>
        </section>
    </section>
  );
}
