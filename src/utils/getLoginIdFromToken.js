import {jwtDecode} from "jwt-decode"

export const getLoginIdFromToken = () => {
    const token =
        localStorage.getItem("maximtrip_token") ||
        sessionStorage.getItem("maximtrip_token")

    if (!token) return null

    try {
        const decoded = jwtDecode(token)
        return decoded.loginId
    } catch (e) {
        return null
    }
}
