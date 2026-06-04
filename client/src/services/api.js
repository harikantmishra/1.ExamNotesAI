import axios from "axios"

import { setUserData } from "../Redux/userSlice"
import { serverUrl } from "../config"

// Create axios instance with credentials
const axiosInstance = axios.create({
  baseURL: serverUrl,
  withCredentials: true,
})

// Response interceptor to handle token refresh
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        // Try to refresh the token
        await axiosInstance.get("/api/auth/refresh")
        // Retry original request
        return axiosInstance(originalRequest)
      } catch (refreshError) {
        // Refresh failed, redirect to login
        window.location.href = "/auth"
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)

export const getCurrentUser = async (dispatch) => {
  try {
    const result = await axiosInstance.get("/api/user/currentuser")
    dispatch(setUserData(result.data))
    return result.data
  } catch (error) {
    console.log(error)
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
