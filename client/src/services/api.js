import axios from "axios"

import { setUserData } from "../Redux/userSlice"
import { serverUrl } from "../config"
import {
  clearAccessToken,
  getAccessToken,
  hasAccessToken,
  setAccessToken,
} from "./authTokens"

export { clearAccessToken, setAccessToken }

export const axiosInstance = axios.create({
  baseURL: serverUrl,
  withCredentials: true,
})

axiosInstance.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const getCurrentUser = async (dispatch) => {
  if (!hasAccessToken()) {
    dispatch(setUserData(null))
    return null
  }

  try {
    const result = await axiosInstance.get("/api/user/currentuser")
    dispatch(setUserData(result.data))
    return result.data
  } catch {
    clearAccessToken()
    dispatch(setUserData(null))
    return null
  }
}

export const generateNotes = async (payload) => {
  const result = await axiosInstance.post(
    "/api/notes/generate-notes",
    payload
  )

  return result.data
}

export const createCreditOrder = async (amount) => {
  const result = await axiosInstance.post("/api/credit/order", { amount })
  return result.data
}

export const confirmPayment = async (sessionId) => {
  const result = await axiosInstance.get("/api/credit/confirm", {
    params: { session_id: sessionId },
  })
  return result.data
}

export const downloadPdf = async (result) => {
  try {
    const response = await axiosInstance.post(
      "/api/pdf/generate-pdf",
      { result },
      {
        responseType: "blob",
      }
    )

    const blob = new Blob([response.data], {
      type: "application/pdf",
    })

    const url = window.URL.createObjectURL(blob)

    const link = document.createElement("a")
    link.href = url
    link.download = "ExamNotesAI.pdf"
    link.click()

    window.URL.revokeObjectURL(url)
  } catch (error) {
    throw new Error("PDF download failed", { cause: error })
  }
}
