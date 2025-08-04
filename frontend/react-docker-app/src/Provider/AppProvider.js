import axios from "axios";
import React, { createContext, useReducer, useEffect } from "react";
import { CustomProvider } from "rsuite";
import { basicUrl } from "./Backend_URLs";

const LOCAL_STORAGE_KEY = "bookcatalogue";

export const LIGHT_THEME = "LIGHT_THEME";
export const DARK_THEME = "DARK_THEME";
export const HIGH_CONTRAST_THEME = "HIGHCONTRAST_THEME";

export const USER_SIGNOUT = "USER_SIGNOUT";
export const USER_LOGEDIN = "USER_LOGEDIN";
export const USER_GET_DATA = "USER_GET_DATA";
export const USER_UPDATE_DATA = "USER_UPDATE_DATA";

export const ADD_TO_BASKET = "ADD_TO_BASKET";
export const REMOVE_FROM_BASKET = "REMOVE_FROM_BASKET";
export const CLEAR_BASKET = "CLEAR_BASKET";

let storedData = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY));

const initialState = {
  user: null,
  theme: "dark",
  jwt: null,
  basket: storedData
    ? Array.isArray(storedData.basket)
      ? storedData.basket
      : []
    : [],
};

const reducer = (state, action) => {
  switch (action.type) {
    case LIGHT_THEME:
      return {
        ...state,
        theme: "light",
      };
    case DARK_THEME:
      return {
        ...state,
        theme: "dark",
      };
    case HIGH_CONTRAST_THEME:
      return {
        ...state,
        theme: "high-contrast",
      };
    case USER_SIGNOUT:
      return {
        ...state,
        user: null,
        jwt: null,
        basket: [],
      };
    case USER_LOGEDIN:
      return {
        ...state,
        jwt: action.payload.jwt,
      };
    case USER_GET_DATA:
      return {
        ...state,
        user: action.payload.user,
      };
    case USER_UPDATE_DATA:
      return {
        ...state,
        user: action.payload.user,
      };
    case ADD_TO_BASKET:
      return {
        ...state,
        basket: Array.isArray(state.basket)
          ? [...state.basket, action.payload.book]
          : [action.payload.book],
      };
    case REMOVE_FROM_BASKET:
      return {
        ...state,
        basket: Array.isArray(state.basket)
          ? state.basket.filter((book) => book.isbn13 !== action.payload.isbn13)
          : [],
      };
    case CLEAR_BASKET:
      return {
        ...state,
        basket: [],
      };
    default:
      return state;
  }
};

export const AppContext = createContext(initialState);
export const AppProvider = ({ children, ...rest }) => {
  const [store, dispatch] = useReducer(reducer, storedData || initialState);
  const getUserData = () => {
    axios
      .get(basicUrl + "/profile", {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
          Authorization: `Bearer ${store.jwt}`,
        },
      })
      .then((response) => {
        //console.log(response.data);
        dispatch({
          type: USER_GET_DATA,
          payload: { user: response.data },
        });
      })
      .catch((error) => {});
  };
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(store));
  }, [store]);
  useEffect(() => {
    if (store.jwt && !store.user) {
      getUserData();
    }
  }, [store.jwt]);
  useEffect(() => {}, []);
  return (
    <AppContext.Provider value={{ store, dispatch }}>
      <CustomProvider theme={store.theme}>{children}</CustomProvider>
    </AppContext.Provider>
  );
};
