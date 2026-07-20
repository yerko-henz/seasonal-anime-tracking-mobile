import axios from 'axios';

// ─── Types ───

export type Season = 'WINTER' | 'SPRING' | 'SUMMER' | 'FALL';

export interface CurrentSeason {
  season: Season;
  year: number;
}

export interface AnimeTitle {
  english?: string | null;
  romaji?: string | null;
}

export interface AnimeCoverImage {
  large?: string | null;
  extraLarge?: string | null;
}

export interface AnimeStudio {
  nodes: { name: string }[];
}

export interface AnimeTrailer {
  id?: string | null;
  site?: string | null;
}

export interface AnimeNextAiringEpisode {
  episode: number;
  airingAt: number;
}

interface RawAnimeCharacterEdge {
  node: {
    name: { full: string };
    image: { medium: string };
  };
  voiceActors: { name: { full: string } }[];
}

export interface AnimeCharacter {
  name: { full: string };
  image: { medium: string };
  voiceActors: { name: { full: string } }[];
}

export interface RawAnime {
  id: number;
  title: AnimeTitle;
  coverImage: AnimeCoverImage;
  bannerImage?: string | null;
  description?: string | null;
  episodes?: number | null;
  format?: string | null;
  status?: string | null;
  meanScore?: number | null;
  genres?: string[] | null;
  studios?: AnimeStudio | null;
  trailer?: AnimeTrailer | null;
  nextAiringEpisode?: AnimeNextAiringEpisode | null;
  characters?: {
    edges: RawAnimeCharacterEdge[];
  } | null;
}

export interface Anime {
  id: number;
  title: AnimeTitle;
  coverImage: AnimeCoverImage;
  bannerImage?: string | null;
  description?: string | null;
  episodes?: number | null;
  format?: string | null;
  status?: string | null;
  meanScore?: number | null;
  genres?: string[] | null;
  studios?: AnimeStudio | null;
  trailer?: AnimeTrailer | null;
  nextAiringEpisode?: AnimeNextAiringEpisode | null;
  characters?: AnimeCharacter[] | null;
}

// ─── Helpers ───

const ANILIST_API_URL = 'https://graphql.anilist.co';

function normalizeAnime(raw: RawAnime): Anime {
  return {
    ...raw,
    characters: raw.characters?.edges
      ? raw.characters.edges.map((edge) => ({
          name: edge.node.name,
          image: edge.node.image,
          voiceActors: edge.voiceActors || [],
        }))
      : null,
  };
}

function buildError(error: unknown): Error {
  if (axios.isAxiosError(error)) {
    if (error.response) {
      return new Error(`API Error: ${error.response.status} - ${error.response.statusText}`);
    }
    if (error.request) {
      return new Error('Network Error: Unable to reach AniList API');
    }
  }
  return new Error(`Error: ${error instanceof Error ? error.message : String(error)}`);
}

interface PageResponse {
  data: {
    Page: {
      media: RawAnime[];
    };
  };
  errors?: { message: string }[];
}

// ─── API Functions ───

export function getCurrentSeason(): CurrentSeason {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  let season: Season;
  if (month >= 1 && month <= 3) season = 'WINTER';
  else if (month >= 4 && month <= 6) season = 'SPRING';
  else if (month >= 7 && month <= 9) season = 'SUMMER';
  else season = 'FALL';

  return { season, year };
}

export async function getSeasonalAnime(season?: Season, year?: number): Promise<Anime[]> {
  if (!season || !year) {
    const current = getCurrentSeason();
    season = current.season;
    year = current.year;
  }

  const query = `
    query ($season: MediaSeason, $seasonYear: Int) {
      Page(page: 1, perPage: 50) {
        media(season: $season, seasonYear: $seasonYear, type: ANIME, sort: POPULARITY_DESC) {
          id
          title { english romaji }
          coverImage { large extraLarge }
          bannerImage
          description
          episodes
          format
          status
          meanScore
          genres
          studios { nodes { name } }
          trailer { id site }
          nextAiringEpisode { episode airingAt }
          characters(sort: ROLE, perPage: 6) {
            edges {
              node { name { full } image { medium } }
              voiceActors(language: JAPANESE) { name { full } }
            }
          }
        }
      }
    }
  `;

  const variables = { season, seasonYear: year };

  try {
    const response = await axios.post<PageResponse>(
      ANILIST_API_URL,
      { query, variables },
      {
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        timeout: 10000,
      }
    );

    if (response.data.errors) {
      throw new Error(response.data.errors[0].message);
    }

    return response.data.data.Page.media.map(normalizeAnime);
  } catch (error) {
    throw buildError(error);
  }
}

export async function getAnimeByIds(ids: number[]): Promise<Anime[]> {
  if (!Array.isArray(ids) || ids.length === 0) {
    return [];
  }

  const query = `
    query ($ids: [Int], $page: Int) {
      Page(page: $page, perPage: 50) {
        media(id_in: $ids, type: ANIME) {
          id
          title { english romaji }
          coverImage { large extraLarge }
          bannerImage
          description
          episodes
          format
          status
          meanScore
          genres
          nextAiringEpisode { episode airingAt }
          studios { nodes { name } }
          trailer { id site }
          characters(sort: ROLE, perPage: 6) {
            edges {
              node { name { full } image { medium } }
              voiceActors(language: JAPANESE) { name { full } }
            }
          }
        }
      }
    }
  `;

  let allMedia: RawAnime[] = [];
  let page = 1;
  let hasMore = true;

  try {
    while (hasMore) {
      const variables = { ids, page };
      const response = await axios.post<PageResponse>(
        ANILIST_API_URL,
        { query, variables },
        {
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          timeout: 10000,
        }
      );

      if (response.data.errors) {
        throw new Error(response.data.errors[0].message);
      }

      const media = response.data.data.Page.media;
      if (media.length === 0) {
        hasMore = false;
      } else {
        allMedia = allMedia.concat(media);
        page++;
      }
    }

    return allMedia.map(normalizeAnime);
  } catch (error) {
    throw buildError(error);
  }
}
