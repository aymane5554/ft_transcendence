"use client";

import Image from "next/image";
import NavBar from "./Components/common/Navbar";
import { useState } from "react"
import Home from "./Components/Home";

export default function App() {
  const [searchVal, setSearchVal] = useState('');
  return (
    <div className="h-screen" onClick={() => {setSearchVal('')}}>
      <NavBar searchVal={searchVal} setSearchVal={setSearchVal}></NavBar>
      <Home />
    </div>
  );
}
