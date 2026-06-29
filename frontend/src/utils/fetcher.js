import api from "./api";

export const fetcher = async (url) => {
    try {
        const response = await api.get(url);
        return response.data;
    } catch (error) {
        throw new Error(error.response?.data?.message || "An error occurred while fetching data");
    }
}
