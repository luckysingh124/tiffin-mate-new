import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import compare from './compareSlice';
// Server data lives in MongoDB and is read by Server Components; Redux only holds client UI state.
export const makeStore = () => configureStore({ reducer: { compare } });
export const useAppDispatch = useDispatch.withTypes();
export const useAppSelector = useSelector.withTypes();
