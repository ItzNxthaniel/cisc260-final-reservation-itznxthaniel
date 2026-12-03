import { BrowserRouter, Route, Routes } from "react-router";
import { PublicHome, CoordinatorDash } from "./components";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicHome />}></Route>
        <Route path="/coordinator" element={<CoordinatorDash />}></Route>
      </Routes>
    </BrowserRouter>
  );

};