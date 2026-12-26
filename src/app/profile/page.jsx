"use client";
import { useContext, useState, useRef, useEffect } from "react";
import Link from "next/link";
import { StoreContext } from "@/context/StoreContext";
import PageShell, { Field, box, button, heading, smallButton, smallQuietButton, wrap } from "@/components/PageUI";
import Avatar from "@/components/Avatar";
import Food_Item from "@/components/Food_Item";
import PageSkeleton from "@/components/skeletons/PageSkeleton";
import OrderHistoryPanel from "@/components/OrderHistoryPanel";
import { toast } from "react-toastify";
import axios from "axios";

export default function Profile() {
  const { userData, token, url, fetchUserData, data, favorites } = useContext(StoreContext);
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState(null);
  const [name, setName] = useState("");
  const fileInputRef = useRef(null);

  const savedName = userData?.name || "";
  const favoriteItems = data.filter((item) => favorites.includes(item._id));

  // Wait for client hydration before checking token (avoids a flash of the sign-in message)
  useEffect(() => { setMounted(true); }, []);
  useEffect(() => { setName(savedName); }, [savedName]);

  const clearImage = () => {
    setImage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const updateUserImage = async () => {
    if (!image) return;
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("image", image);
      const res = await axios.post(`${url}/api/auth/add-image`, fd, {
        headers: { token, "ngrok-skip-browser-warning": "true" },
      });
      if (res.data.success) {
        toast.success(res.data.message);
        await fetchUserData();
        clearImage();
      }
    } catch { toast.error("Failed to update image"); }
    finally { setLoading(false); }
  };

  const removeUserImage = async () => {
    setLoading(true);
    try {
      const res = await axios.delete(`${url}/api/auth/remove-image`, {
        headers: { token, "ngrok-skip-browser-warning": "true" },
      });
      if (res.data.success) { toast.success(res.data.message); await fetchUserData(); }
    } catch { toast.error("Failed to remove image"); }
    finally { setLoading(false); }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.put(`${url}/api/auth/update-profile`, { name: name.trim() }, {
        headers: { token, "ngrok-skip-browser-warning": "true" },
      });
      toast.success(res.data.message);
      await fetchUserData();
    } catch (err) { toast.error(err.response?.data?.message || "Failed to update profile"); }
    finally { setLoading(false); }
  };

  if (!mounted) return <PageSkeleton type="profile" />;

  return (
    <PageShell
      title="My profile"
      lead="Your details, orders and saved dishes in one place."
      signIn={!token && "Sign in to see your profile."}
    >
      <div className={`${wrap} grid items-start gap-8 pb-20 pt-12 lg:grid-cols-[300px_minmax(0,1fr)]`}>
        <aside className="rounded-2xl bg-fresh-soft p-7">
          <Avatar src={image ? URL.createObjectURL(image) : userData?.image} name={savedName} size="xl" />
          <h2 className={`${heading} mt-4 break-words`}>{savedName || "Welcome"}</h2>
          <p className="break-words text-fresh-mute">{userData?.email}</p>
          {userData?.createdAt && (
            <p className="mt-4">
              Member since {new Date(userData.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            {image ? (
              <>
                <button type="button" onClick={updateUserImage} disabled={loading} className={smallButton}>{loading ? "Saving…" : "Save photo"}</button>
                <button type="button" onClick={clearImage} className={smallQuietButton}>Cancel</button>
              </>
            ) : (
              <>
                <label className={`${smallQuietButton} cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-fresh`}>
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={(e) => setImage(e.target.files[0] || null)} className="sr-only" />
                  {userData?.image ? "Change photo" : "Add photo"}
                </label>
                {userData?.image && (
                  <button type="button" onClick={removeUserImage} disabled={loading} className={smallQuietButton}>Remove</button>
                )}
              </>
            )}
          </div>
        </aside>

        <div className="flex min-w-0 flex-col gap-10">
          <form onSubmit={saveProfile} className={`${box} p-6 sm:p-7`}>
            <h2 className={heading}>Account information</h2>
            <div className="my-[18px] grid gap-[18px] sm:grid-cols-2">
              <Field label="Full name" id="profile-name" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
              <div>
                <p className="mb-1.5 font-semibold">Email</p>
                <p className="flex min-h-[50px] items-center break-all">{userData?.email}</p>
                <p className="text-fresh-mute">Email cannot be changed</p>
              </div>
            </div>
            <button type="submit" disabled={loading || !name.trim() || name.trim() === savedName} className={button}>Save changes</button>
          </form>

          <section>
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pb-4">
              <h2 className={heading}>Latest orders</h2>
              <Link href="/my-orders" className="py-2.5 font-semibold text-fresh underline">View all orders</Link>
            </div>
            <OrderHistoryPanel compact />
          </section>

          <section>
            <h2 className={`${heading} pb-4`}>Saved dishes</h2>
            {favoriteItems.length === 0 ? (
              <p className="text-fresh-mute">No saved dishes yet. Tap the heart on a dish to keep it here.</p>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {favoriteItems.map((item) => <Food_Item key={item._id} item={item} />)}
              </div>
            )}
          </section>
        </div>
      </div>
    </PageShell>
  );
}
