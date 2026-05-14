const TMDB_IMAGE_SIZE_PATTERN = /\/(w92|w185|w342|w500|w780|original)\//

export type TmdbImageSize = 'w92' | 'w185' | 'w342' | 'w500' | 'w780' | 'original'

export const getSizedMediaImageUrl = (
  imageUrl: string | null | undefined,
  size: TmdbImageSize,
) => {
  if (!imageUrl) {
    return null
  }

  if (!TMDB_IMAGE_SIZE_PATTERN.test(imageUrl)) {
    return imageUrl
  }

  return imageUrl.replace(TMDB_IMAGE_SIZE_PATTERN, `/${size}/`)
}
