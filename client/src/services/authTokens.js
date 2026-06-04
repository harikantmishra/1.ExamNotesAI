const ACCESS_KEY = "examnotes_access_token"

export const setAccessToken = (accessToken) => {
  if (accessToken) sessionStorage.setItem(ACCESS_KEY, accessToken)
}

export const clearAccessToken = () => {
  sessionStorage.removeItem(ACCESS_KEY)
}

export const getAccessToken = () => sessionStorage.getItem(ACCESS_KEY)

export const hasAccessToken = () => Boolean(getAccessToken())
