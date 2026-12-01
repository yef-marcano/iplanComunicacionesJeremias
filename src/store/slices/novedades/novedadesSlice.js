import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    isLoadingNovedades: false,
    novedades: [],
    isLoadingSaveNovedad: false,
};

export const novedadesSlice = createSlice({
  name: "novedades",
  initialState,
  reducers: {
    starLoadingNovedades: (state, action) => {
      state.isLoadingNovedades = action.payload;
    },
    setNovedades: (state, action) => {
      state.novedades = action.payload.novedades;
    },
    setLoadingSaveNovedad: (state, action) => {
      state.isLoadingSaveNovedad = action.payload;
    }
  },
});

export const {
  starLoadingNovedades,
  setNovedades,
  setLoadingSaveNovedad
} = novedadesSlice.actions;
