import styles from './styles.module.css';

// A post photo linked to its full-size file. `photo` holds the imported file and its own
// width and height, so the page keeps its space before it loads; `text` holds its alt and
// caption (a caption may carry links). `lazy` is off for a photo that is on screen from
// the start.
function Photo({
  photo: {
    src, width, height,
  }, text, lazy = true,
}) {
  return (
    <figure className={styles.photo}>
      <a href={src}>
        <img
          src={src}
          alt={text.alt}
          width={width}
          height={height}
          loading={lazy ? 'lazy' : undefined}
          decoding="async"
        />
      </a>
      {text.caption && <figcaption>{text.caption}</figcaption>}
    </figure>
  );
}

export default Photo;
