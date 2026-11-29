import { useEffect, useState } from "react";
import App from "../App";
import Workspace from "./Workspace";
export default function FlakeprintRoot(){
 const [hash,setHash]=useState(window.location.hash);
 useEffect(()=>{const change=()=>{setHash(window.location.hash);if(window.location.hash==="#workspace")window.scrollTo(0,0)};window.addEventListener("hashchange",change);return()=>window.removeEventListener("hashchange",change)},[]);
 return hash==="#workspace"?<Workspace/>:<App/>;
}

