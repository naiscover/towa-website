import CircularCarousel from '../CircularCarousel/CircularCarousel';
import cafeFace from '../../assets/gallery/cafe-face.jpg';
import cafeFull from '../../assets/gallery/cafe-full.jpg';
import arcadeFace from '../../assets/gallery/arcade-face.jpg';
import arcadeFull from '../../assets/gallery/arcade-full.jpg';
import summerFace from '../../assets/gallery/summer-face.jpg';
import summerFull from '../../assets/gallery/summer-full.jpg';
import shyFace from '../../assets/gallery/shy-face.jpg';
import shyFull from '../../assets/gallery/shy-full.jpg';
import './Gallery.css';

const credit = artist => (
  <span>
    by <b>@{artist}</b>
  </span>
);

const art = (src, alt, artist, subtitle) => ({
  src,
  alt: `${alt}, art by @${artist}`,
  title: credit(artist),
  subtitle,
});

// Four artworks, two crops each, alternating so the ring keeps rotating between them.
const ITEMS = [
  art(cafeFace, 'Towa resting her head on her hand in a café', 'hetianming11093', 'café'),
  art(arcadeFace, 'Towa grinning under her goggles in a neon arcade', 'hetianming11093', 'arcade'),
  art(summerFace, 'Towa with heart sunglasses pushed up in her hair', 'nerusu_r', 'summer'),
  art(shyFace, 'Towa hiding a blush behind her sweater sleeve', 'su', 'shy'),
  art(cafeFull, 'Towa at a café table with strawberry cake', 'hetianming11093', 'café'),
  art(arcadeFull, 'Towa in a white jacket in front of arcade cabinets', 'hetianming11093', 'arcade'),
  art(summerFull, 'Towa leaning forward by a tiled pool wall', 'nerusu_r', 'summer'),
  art(shyFull, 'Towa in a beret and grey sweater', 'su', 'shy'),
];

export default function Gallery() {
  return (
    <section className="gal" aria-labelledby="gal-title">
      <header className="gal-head reveal">
        <p className="eyebrow">02 — gallery</p>
        <h2 id="gal-title">towa appreciation gallery</h2>
        <p className="gal-note">drag to spin, click a card to bring it forward.</p>
      </header>
      <div className="gal-ring reveal">
        <CircularCarousel
          items={ITEMS}
          preset="cylinder"
          intro="rise"
          cardWidth={292}
          aspectRatio={1}
          speed={12}
          gap={40}
          tilt={-4}
          momentum={0.83}
          parallax={0.91}
          fadeColor="#e6daf7"
          cornerRadius={14}
          captions
        />
      </div>
    </section>
  );
}
