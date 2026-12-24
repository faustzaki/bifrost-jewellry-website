export function SiteFooter() {
  return (
    <footer className="bg-night text-canvas">
      <div className="mx-auto grid max-w-[100rem] gap-10 px-5 py-20 lg:grid-cols-2 lg:items-end lg:px-12 lg:py-28">
        <p className="font-display text-5xl leading-none lg:text-[5.5rem]">
          Bifrost
          <br />
          Jewellery
        </p>
        <div className="max-w-sm text-sm lg:justify-self-end">
          <p>Natural and lab-grown diamonds. Opening soon.</p>
          <p className="mt-4 text-line/80">
            Images and film are computer renderings, not photographs of finished pieces.
          </p>
        </div>
      </div>
    </footer>
  );
}
