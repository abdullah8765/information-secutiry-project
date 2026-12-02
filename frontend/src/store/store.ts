import { configureStore, createSlice, PayloadAction } from '@reduxjs/toolkit';
type Activity={label:string;ok:boolean;durationMs?:number;at:string};
const ui=createSlice({name:'ui',initialState:{theme:'dark' as 'dark'|'light',sidebar:true,activity:[] as Activity[],security:[] as {id:string;pass:boolean}[],benchmark:null as unknown},reducers:{toggleTheme(s){s.theme=s.theme==='dark'?'light':'dark';},toggleSidebar(s){s.sidebar=!s.sidebar;},record(s,a:PayloadAction<Omit<Activity,'at'>>){s.activity.unshift({...a.payload,at:new Date().toISOString()});s.activity=s.activity.slice(0,20);},setSecurity(s,a:PayloadAction<{id:string;pass:boolean}[]>){s.security=a.payload;},setBenchmark(s,a:PayloadAction<unknown>){s.benchmark=a.payload;}}});
export const {toggleTheme,toggleSidebar,record,setSecurity,setBenchmark}=ui.actions;
export const store=configureStore({reducer:{ui:ui.reducer}});
export type RootState=ReturnType<typeof store.getState>;export type AppDispatch=typeof store.dispatch;
