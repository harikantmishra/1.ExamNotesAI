import { createSlice } from "@reduxjs/toolkit";

const userSlice = createSlice({
    name: "user",

    initialState: {
        userData: null
    },

    reducers: {
        setUserData: (state, action) => {
            state.userData = action.payload;
        },
        decreaseCredits: (state, action) => {
            if (!state.userData) {
                return;
            }

            const amount = action.payload ?? 10;
            state.userData.credits = Math.max(
                0,
                (state.userData.credits || 0) - amount
            );
        }
    }
});

export const { setUserData, decreaseCredits } = userSlice.actions;

export default userSlice.reducer;
