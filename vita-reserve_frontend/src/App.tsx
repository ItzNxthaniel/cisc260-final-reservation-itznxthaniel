import { PublicHome, CoordinatorDash, NotFound, IRSFeed } from "./components";
import { BrowserRouter, Route, Routes } from "react-router";

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<PublicHome />} />
                <Route path="/coordinator" element={<CoordinatorDash />} />
	            <Route path="/irs_feed" element={<IRSFeed />} />

                <Route path="*" element={<NotFound />} />
            </Routes>
        </BrowserRouter>
    );
};