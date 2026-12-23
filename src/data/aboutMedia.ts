import type { CmsAboutMedia } from '../types/cms';
import { CONCEPT_MEDIA } from './products';

export const DEFAULT_ABOUT_MEDIA: CmsAboutMedia = {
  hero: [CONCEPT_MEDIA.sanctuaryLight],
  gallery: [CONCEPT_MEDIA.zikrMacroGold, CONCEPT_MEDIA.ecosystemWaves],
};

export function getAboutMedia(media?: CmsAboutMedia): CmsAboutMedia {
  return media ?? DEFAULT_ABOUT_MEDIA;
}
