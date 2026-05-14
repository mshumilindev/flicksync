export const toHighQualityGoogleProfileImage = (
  value: string | null | undefined,
  size = 512,
) => {
  const url = value?.trim()

  if (!url) {
    return null
  }

  if (!url.includes('googleusercontent.com')) {
    return url
  }

  if (url.includes('=s')) {
    return url.replace(/=s\d+(-c)?$/, `=s${size}-c`)
  }

  return `${url}=s${size}-c`
}
