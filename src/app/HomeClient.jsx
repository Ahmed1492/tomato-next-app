"use client";
import { useState } from "react";
import Navbar from "@/components/Navbar";
import Header from "@/components/Header";
import Features from "@/components/Features";
import ExploreMenu from "@/components/ExploreMenu";
import ClientFoodDisplay from "@/components/ClientFoodDisplay";
import MobileApp from "@/components/MobileApp";
import Footer from "@/components/Footer";
import LoginPop from "@/components/LoginPop";

export default function HomeClient({ initialFoods }) {
  const [category, setCategory] = useState("All");
  const [isLogin, setIsLogin] = useState(false);

  return (
    <div className="fresh bg-white text-fresh-ink">
      <Navbar setIsLogin={setIsLogin} />
      {isLogin && <LoginPop setIsLogin={setIsLogin} />}

      <main>
        <Header />
        <ExploreMenu category={category} setCategory={setCategory} />
        <ClientFoodDisplay
          foods={initialFoods}
          category={category}
          onClear={() => setCategory("All")}
        />
        <Features />
        <MobileApp />
      </main>

      <Footer />
    </div>
  );
}
