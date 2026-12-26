"use client";
import { useContext, useRef, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { StoreContext } from "@/context/StoreContext";
import SearchBar from "@/components/SearchBar";
import Avatar from "@/components/Avatar";
import Logo from "@/components/Logo";
import axios from "axios";
import { toast } from "react-toastify";

const Navbar = ({ setIsLogin }) => {
  const [menu, setMenu] = useState("");
  const [isOpenMenu, setIsOpenMenu] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [image, setImage] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const fileInputRef = useRef(null);

  const { cartItems, token, setToken, setCartItems, setPromoCode, userData, url, fetchUserData } =
    useContext(StoreContext);

  useEffect(() => { setMounted(true); }, []);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Set active menu based on pathname
  useEffect(() => {
    if (pathname === '/') setMenu('home');
    else if (pathname === '/search') setMenu('search');
    else if (pathname === '/about') setMenu('about');
    else if (pathname === '/contact') setMenu('contact');
    else if (pathname === '/cart') setMenu('cart');
    else if (pathname === '/my-orders') setMenu('orders');
    else if (pathname === '/profile') setMenu('profile');
    else setMenu('');
  }, [pathname]);

  const logout = () => {
    setToken("");
    setIsOpenMenu(false);
    setImage(false);
    if (typeof window !== 'undefined') {
      localStorage.removeItem("food_flow_token");
    }
    setCartItems({});
    setPromoCode("");
    router.push("/");
    toast.success("Logged out successfully");
  };

  const updateUserImage = async () => {
    try {
      const formData = new FormData();
      if (image) formData.append("image", image);
      const res = await axios.post(`${url}/api/auth/add-image`, formData, {
        headers: { token, "ngrok-skip-browser-warning": "true" },
      });
      toast.success(res.data.message);
      await fetchUserData();
    } catch (e) { 
      toast.error("Failed to update image");
      console.log(e); 
    } finally { 
      setIsOpenMenu(false); 
      setImage(false); 
    }
  };

  const removeUserImage = async () => {
    try {
      const res = await axios.delete(`${url}/api/auth/remove-image`, {
        headers: { token, "ngrok-skip-browser-warning": "true" },
      });
      toast.success(res.data.message);
      await fetchUserData();
    } catch (e) { 
      toast.error("Failed to remove image");
      console.log(e); 
    } finally { 
      setIsOpenMenu(false); 
      setImage(false); 
    }
  };

  const cartCount = cartItems ? Object.values(cartItems).filter(v => v > 0).length : 0;

  const navItems = [
    { name: "home", href: "/", label: "Home" },
    { name: "search", href: "/search", label: "Menu" },
    { name: "about", href: "/about", label: "About us" },
    { name: "orders", href: "/my-orders", label: "My orders" },
    { name: "contact", href: "/contact", label: "Contact" },
  ];

  const accountLinks = [
    { href: "/profile", label: "Profile" },
    { href: "/my-orders", label: "My orders" },
    { href: "/cart", label: cartCount > 0 ? `Basket (${cartCount})` : "Basket" },
  ];

  const iconButton = "flex h-11 min-w-[44px] items-center justify-center rounded-full transition-colors hover:bg-fresh-tint";
  const photoButton = "min-h-[44px] cursor-pointer rounded-full px-4 text-[15px] font-semibold transition-colors";
  const iconProps = { className: "h-[22px] w-[22px]", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", "aria-hidden": true };
  const stroke = { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 1.8 };

  const openLogin = () => {
    setIsMobileMenuOpen(false);
    if (setIsLogin) setIsLogin(true);
  };

  return (
    <div className="fresh text-fresh-ink">
      <header className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
        isScrolled || isMobileMenuOpen ? "border-fresh-line bg-white" : "border-transparent bg-fresh-soft"
      }`}>
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-5 py-4">
          <Link href="/" aria-label="Verdish, home"><Logo /></Link>

          {/* Desktop navigation */}
          <nav aria-label="Main" className="hidden items-center gap-6 lg:flex lg:gap-8">
            {navItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                aria-current={menu === item.name ? "page" : undefined}
                className={`py-2.5 font-medium transition-colors hover:text-fresh ${
                  menu === item.name ? "text-fresh underline decoration-2 underline-offset-8" : ""
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <button type="button" aria-label="Search" onClick={() => setIsSearchOpen(true)} className={`${iconButton} hidden sm:flex`}>
              <svg {...iconProps}><path {...stroke} d="M20 20l-4-4m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </button>

            <Link href="/cart" aria-label={`Basket, ${cartCount} items`} className={`${iconButton} gap-2 px-3 font-semibold`}>
              <svg {...iconProps}><path {...stroke} d="M5 8h14l1 12H4L5 8zm4 0V7a3 3 0 016 0v1" /></svg>
              {cartCount}
            </Link>

            {!mounted ? (
              /* Hydration placeholder, so the signed-in state does not flash */
              <div className="h-[46px] w-[46px] rounded-full bg-fresh-tint" />
            ) : token ? (
              <div className="relative">
                <button
                  type="button"
                  aria-label="Your account"
                  aria-expanded={isOpenMenu}
                  onClick={() => setIsOpenMenu((p) => !p)}
                  className="block rounded-full"
                >
                  <Avatar src={userData?.image} name={userData?.name} size="sm" />
                </button>

                {isOpenMenu && (
                  <div className="absolute right-0 mt-3 w-[min(320px,calc(100vw-40px))] overflow-hidden rounded-2xl border border-fresh-line bg-white shadow-xl">
                    <div className="bg-fresh-soft p-5">
                      <div className="flex items-center gap-4">
                        <Avatar src={image ? URL.createObjectURL(image) : userData?.image} name={userData?.name} size="lg" />
                        <div className="min-w-0">
                          <p className="truncate text-lg font-bold">{userData?.name || "User"}</p>
                          <p className="truncate text-[15px] text-fresh-mute">{userData?.email}</p>
                        </div>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {image ? (
                          <>
                            <button type="button" onClick={updateUserImage} className={`${photoButton} bg-fresh text-white hover:bg-fresh-dark`}>Save photo</button>
                            <button
                              type="button"
                              onClick={() => {
                                setImage(null);
                                if (fileInputRef.current) fileInputRef.current.value = "";
                              }}
                              className={`${photoButton} bg-white hover:bg-fresh-tint`}
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <label className={`${photoButton} flex items-center bg-white focus-within:outline focus-within:outline-2 focus-within:outline-fresh hover:bg-fresh-tint`}>
                              <input
                                ref={fileInputRef}
                                onChange={(e) => setImage(e.target.files[0])}
                                type="file"
                                accept="image/*"
                                className="sr-only"
                              />
                              {userData?.image ? "Change photo" : "Add photo"}
                            </label>
                            {userData?.image && (
                              <button type="button" onClick={removeUserImage} className={`${photoButton} bg-white hover:bg-fresh-tint`}>Remove</button>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col p-2">
                      {accountLinks.map((link) => (
                        <Link key={link.href} href={link.href} onClick={() => setIsOpenMenu(false)} className="rounded-xl px-4 py-3 font-medium hover:bg-fresh-pale">
                          {link.label}
                        </Link>
                      ))}
                      <button type="button" onClick={logout} className="mt-1 border-t border-fresh-line px-4 py-3 text-left font-medium hover:bg-fresh-pale">
                        Log out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button type="button" onClick={openLogin} className="hidden min-h-[46px] rounded-full bg-fresh px-[22px] font-semibold text-white transition-colors hover:bg-fresh-dark sm:block">
                Sign in
              </button>
            )}

            <button
              type="button"
              aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMobileMenuOpen}
              onClick={() => setIsMobileMenuOpen((p) => !p)}
              className={`${iconButton} lg:hidden`}
            >
              <svg {...iconProps}><path {...stroke} d={isMobileMenuOpen ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"} /></svg>
            </button>
          </div>
        </div>

        {/* Phone and tablet navigation */}
        {isMobileMenuOpen && (
          <nav aria-label="Main" className="flex max-h-[calc(100vh-80px)] flex-col overflow-y-auto border-t border-fresh-line bg-white px-5 py-3 lg:hidden">
            {navItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                aria-current={menu === item.name ? "page" : undefined}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`rounded-xl px-4 py-3 font-medium ${menu === item.name ? "bg-fresh-tint text-fresh-dark" : "hover:bg-fresh-pale"}`}
              >
                {item.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                setIsSearchOpen(true);
              }}
              className="rounded-xl px-4 py-3 text-left font-medium hover:bg-fresh-pale sm:hidden"
            >
              Search dishes
            </button>
            {mounted && !token && (
              <button type="button" onClick={openLogin} className="mt-2 min-h-[50px] rounded-full bg-fresh font-semibold text-white sm:hidden">
                Sign in
              </button>
            )}
          </nav>
        )}
      </header>

      {isSearchOpen && <SearchBar onClose={() => setIsSearchOpen(false)} />}
    </div>
  );
};

export default Navbar;
