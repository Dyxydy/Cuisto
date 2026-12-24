import { useEffect, useRef, useState } from 'react';
import { AlertCircle, ChefHat, Clock3, Leaf, RefreshCw } from 'lucide-react';
import { generateSeasonalDishes } from '../lib/aiClient';
import BrandLoader from './BrandLoader';
import EquipmentBadges from './EquipmentBadges';
import { getCalorieProfile } from '../lib/recipeMetadata';

const loadingCards = [0, 1, 2];
const ratingLevels = [0, 1, 2, 3, 4];
const imageSearchStopWords = new Set(['food', 'dish', 'recipe', 'style', 'fresh', 'with', 'from', 'and', 'the', 'aux', 'avec', 'dans', 'des', 'les', 'une', 'pour', 'sur', 'par', 'et', 'de', 'du', 'la', 'le']);

function plainMetadata(value = '') {
  return new DOMParser().parseFromString(value, 'text/html').body.textContent?.trim() || '';
}

function normalizedWords(value = '') {
  return value.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z0-9]+/g) || [];
}

function imageMatchScore(imageTitle, description, dish) {
  const relevantWords = (value) => [...new Set(normalizedWords(value).filter((word) => word.length > 2 && !imageSearchStopWords.has(word)))];
  const dishTitleWords = relevantWords(dish.title);
  const photoWords = relevantWords(dish.imageQuery || '');
  const ingredientWords = relevantWords((dish.ingredients || []).join(' '));
  const query = [...new Set([...dishTitleWords, ...photoWords, ...ingredientWords])];
  if (!query.length) return 0;
  const imageTitleWords = new Set(normalizedWords(imageTitle));
  const descriptionWords = new Set(normalizedWords(description));
  const titleMatches = dishTitleWords.filter((word) => imageTitleWords.has(word)).length;
  const photoMatches = photoWords.filter((word) => imageTitleWords.has(word)).length;
  const ingredientMatches = ingredientWords.filter((word) => imageTitleWords.has(word)).length;
  const descriptionMatches = query.filter((word) => descriptionWords.has(word)).length;
  const totalWeight = dishTitleWords.length * 3 + photoWords.length * 2 + ingredientWords.length;
  const normalizedTitle = normalizedWords(dish.title).join(' ');
  const normalizedImageTitle = [...imageTitleWords].join(' ');
  const exactPhraseBonus = normalizedTitle && normalizedImageTitle.includes(normalizedTitle) ? 1 : 0;
  return totalWeight ? (titleMatches * 3 + photoMatches * 2 + ingredientMatches + descriptionMatches * 0.3) / totalWeight + exactPhraseBonus : 0;
}

async function findRestCommonsImage(searchQuery, dish, signal) {
  const searchParams = new URLSearchParams({ q: searchQuery, limit: '8' });
  const searchResponse = await fetch(`https://commons.wikimedia.org/w/rest.php/v1/search/page?${searchParams}`, { signal });
  if (!searchResponse.ok) return null;
  const searchData = await searchResponse.json();

  const candidates = (searchData.pages || [])
    .filter((result) => result.key?.startsWith('File:') && /^image\//i.test(result.thumbnail?.mimetype || '') && !/logo|icon|illustration|diagram|clipart|map/i.test(result.title || ''))
    .map((result) => ({ result, score: imageMatchScore(result.title, plainMetadata(result.excerpt || ''), dish) }))
    .filter((candidate) => candidate.score > 0.08)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const files = await Promise.all(candidates.map(async ({ result, score }) => {
    const fileResponse = await fetch(`https://commons.wikimedia.org/w/rest.php/v1/file/${encodeURIComponent(result.key)}`, { signal });
    if (!fileResponse.ok) return null;
    const file = await fileResponse.json();
    if (file.preferred?.mediatype !== 'BITMAP' || !file.preferred?.url) return null;
    return {
      src: file.preferred.url,
      page: file.file_description_url?.startsWith('//') ? `https:${file.file_description_url}` : file.file_description_url,
      credit: 'Wikimedia Commons · attribution et licence',
      score,
    };
  }));
  const bestFile = files
    .filter((file) => file !== null)
    .sort((a, b) => b.score - a.score)[0];
  if (bestFile) {
    const { score: _score, ...image } = bestFile;
    return image;
  }
  return null;
}

async function findDishImage(dish, signal) {
  const ingredients = Array.isArray(dish.ingredients) ? dish.ingredients.slice(0, 3).join(' ') : '';
  const queries = [...new Set([dish.imageQuery, dish.title, `${dish.title} ${ingredients}`]
    .filter((query) => typeof query === 'string' && query.trim())
    .map((query) => query.trim()))];

  for (const searchQuery of queries) {
    const params = new URLSearchParams({
      action: 'query',
      generator: 'search',
      gsrsearch: `${searchQuery} filetype:bitmap`,
      gsrnamespace: '6',
      gsrlimit: '8',
      prop: 'imageinfo',
      iiprop: 'url|mime|extmetadata',
      iiurlwidth: '900',
      iiextmetadatafilter: 'LicenseShortName|Artist|ImageDescription',
      format: 'json',
      origin: '*',
    });

    try {
      const response = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`, { signal });
      if (response.ok) {
        const data = await response.json();
        const pages = Object.values(data.query?.pages || {});
        const candidates = pages.flatMap((page) => {
          const info = page.imageinfo?.[0];
          if (!info?.thumburl || !/^image\/(jpeg|png|webp)$/i.test(info.mime || '') || /logo|icon|illustration|diagram|clipart|map/i.test(page.title || '')) return [];
          const description = plainMetadata(info.extmetadata?.ImageDescription?.value || '');
          const score = imageMatchScore(page.title, description, dish);
          if (score <= 0.08) return [];
          return [{ page, info, score }];
        }).sort((a, b) => b.score - a.score);

        if (candidates.length) {
          const { page, info } = candidates[0];
          const license = plainMetadata(info.extmetadata?.LicenseShortName?.value || '');
          const artist = plainMetadata(info.extmetadata?.Artist?.value || '').slice(0, 90);
          return {
            src: info.thumburl,
            page: info.descriptionurl,
            credit: [artist, license].filter(Boolean).join(' · ') || 'Wikimedia Commons',
          };
        }
      }
    } catch (error) {
      if (signal.aborted) throw error;
    }

  }

  const fallbackImages = await Promise.all(queries.slice(0, 2).map((searchQuery) =>
    findRestCommonsImage(searchQuery, dish, signal).catch((error) => {
      if (signal.aborted) throw error;
      return null;
    })
  ));
  return fallbackImages.find(Boolean) || null;
}

export function DishPhoto({ dish }) {
  const [image, setImage] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setImage(null);
    setFailed(false);
    const timeout = setTimeout(() => controller.abort(), 12000);
    findDishImage(dish, controller.signal)
      .then((found) => {
        if (active) {
          setImage(found);
          setFailed(!found);
        }
      })
      .catch(() => { if (active) setFailed(true); });
    return () => {
      active = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [dish.title, dish.ingredients, dish.imageQuery]);

  return (
    <div className={`daily-dish-photo ${failed ? 'is-fallback' : ''}`}>
      {image ? (
        <>
          <img src={image.src} alt={dish.title} loading="lazy" decoding="async" onError={() => { setImage(null); setFailed(true); }} />
          {image.page && <a className="daily-dish-photo-credit" href={image.page} target="_blank" rel="noreferrer" title={`Crédit photo : ${image.credit}`}>{image.credit}</a>}
        </>
      ) : (
        <div className="daily-dish-photo-placeholder" aria-hidden="true"><ChefHat size={34} /><span>{failed ? 'Photo indisponible' : 'Recherche de la photo…'}</span></div>
      )}
    </div>
  );
}

function RatingIcons({ icon: Icon, score, label }) {
  return (
    <div className="daily-rating-icons" role="img" aria-label={`${label} : ${score} sur 5`}>
      {ratingLevels.map((level) => <Icon key={level} className={level < score ? 'is-filled' : ''} size={16} strokeWidth={2.2} aria-hidden="true" />)}
    </div>
  );
}

function formatDuration(minutes) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder ? `${hours} h ${remainder}` : `${hours} h`;
}

export default function DailyDishes({ onOpenRecipe }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const hasLoadedInitially = useRef(false);

  const generate = async () => {
    setResult(null);
    setLoading(true);
    setError('');
    try {
      setResult(await generateSeasonalDishes());
    } catch (generationError) {
      setError(generationError.message || 'Impossible de générer les plats du jour.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hasLoadedInitially.current) return;
    hasLoadedInitially.current = true;
    void generate();
  }, []);

  return (
    <section className="daily-dishes" aria-label="Plats de saison">
      <div className="daily-dishes-toolbar">
        {result && <p className="daily-season-label"><Leaf size={16} /> Idées de saison · {result.season}</p>}
        <button className="daily-refresh-button" type="button" onClick={generate} disabled={loading}>
          <RefreshCw size={16} className={loading ? 'is-spinning' : ''} />
          {loading ? 'Génération…' : result ? 'Autres idées' : 'Réessayer'}
        </button>
      </div>

      {loading && (
        <>
          <p className="daily-dishes-loading"><BrandLoader label="Génération des plats de saison" /> Cuist&apos;o imagine trois plats de saison…</p>
          <div className="daily-dishes-grid" aria-hidden="true">
            {loadingCards.map((card) => <div className="daily-dish-skeleton" key={card}><span /><span /><span /><span /></div>)}
          </div>
        </>
      )}

      {error && !loading && (
        <div className="daily-dishes-error" role="alert">
          <AlertCircle size={19} />
          <p>{error}</p>
          <button type="button" onClick={generate}>Réessayer</button>
        </div>
      )}

      {result && !loading && (
        <div className="daily-dishes-grid" aria-live="polite">
          {result.dishes.map((dish, index) => {
            const profile = getCalorieProfile(dish.caloriesPerServing);
            return (
            <article
              className="menu-section-card daily-dish-card"
              key={`${dish.title}-${index}`}
              role="button"
              tabIndex={0}
              aria-haspopup="dialog"
              aria-label={`Voir la recette : ${dish.title}`}
              onClick={(event) => {
                if (!event.target.closest('a')) onOpenRecipe({ ...dish, id: `${Date.now()}-${index}`, season: result.season });
              }}
              onKeyDown={(event) => {
                if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) {
                  event.preventDefault();
                  onOpenRecipe({ ...dish, id: `${Date.now()}-${index}`, season: result.season });
                }
              }}
            >
              <div className="daily-dish-visual">
                <DishPhoto dish={dish} />
                <span className="daily-dish-number">0{index + 1}</span>
                <span className="daily-dish-season"><Leaf size={13} /> {result.season}</span>
              </div>
              <div className="daily-dish-body">
                <h2>{dish.title}</h2>
                <p className="daily-dish-description">{dish.description}</p>
                <div className="daily-dish-extras">
                  {profile && <span className={`calorie-profile-badge is-${profile.id}`}><span>{profile.label}</span><strong>≈ {dish.caloriesPerServing} kcal / personne</strong></span>}
                  <EquipmentBadges equipment={dish.equipment || []} compact />
                </div>
                <div className="daily-dish-ingredients" aria-label="Ingrédients principaux">
                  {dish.ingredients.map((ingredient) => <span key={ingredient}>{ingredient}</span>)}
                </div>
                <div className="daily-dish-ratings">
                  <div className="daily-dish-rating">
                    <div className="daily-rating-heading"><span>Durée estimée</span><strong>{formatDuration(dish.durationMinutes)}</strong></div>
                    <RatingIcons icon={Clock3} score={dish.clockScore} label={`Durée ${formatDuration(dish.durationMinutes)}`} />
                  </div>
                  <div className="daily-dish-rating">
                    <div className="daily-rating-heading"><span>Complexité</span><strong>{dish.difficulty}</strong></div>
                    <RatingIcons icon={ChefHat} score={dish.toqueScore} label={`Complexité ${dish.difficulty}`} />
                  </div>
                </div>
              </div>
            </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

