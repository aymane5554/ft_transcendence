"use client";

import NavBar from "./Components/common/Navbar";
import { useState } from "react"
import Home from "./Components/Home";

export default function App() {
  const [searchVal, setSearchVal] = useState('');
  const [displayBar, setDisplayBar] = useState(false);
  return (
    <div className="h-screen" onClick={() => {setSearchVal(''); setDisplayBar(false);}}>
      <NavBar searchVal={searchVal} setSearchVal={setSearchVal} displayBar={displayBar} setDisplayBar={setDisplayBar}></NavBar>
      <Home />
    </div>
  );
}
