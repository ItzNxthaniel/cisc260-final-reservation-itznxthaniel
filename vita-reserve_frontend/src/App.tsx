import { BrowserRouter, Route, Routes } from "react-router";
import { PublicHome, CoordinatorDash, NotFound } from "./components";

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<PublicHome />} />
                <Route path="/coordinator" element={<CoordinatorDash />} />

                <Route path="*" element={<NotFound />} />
            </Routes>
        </BrowserRouter>
    );
};