import { Routes, Route } from "react-router-dom";
import TopBanner from "./components/TopBanner.jsx";
import Home from "./pages/Home.jsx";
import WishlistPage from "./pages/WishlistPage.jsx";

export default function App() {
  return (
    <>
      <main>
        <TopBanner />
        
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/:idol" element={<WishlistPage />} />
        </Routes>
      </main>
    </>
  );
}
