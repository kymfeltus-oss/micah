export function initializeLazyImages(root: ParentNode = document): void {
  const images = root.querySelectorAll<HTMLImageElement>("img[data-lazy]");

  images.forEach((image) => {
    if (image.loading === "eager" || image.fetchPriority === "high") {
      return;
    }

    image.loading = "lazy";
    image.decoding = "async";
  });
}
