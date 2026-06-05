import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { Utensils, Sparkles, Clock, MapPin } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SiteHeader } from "@/components/site-header";
import { FeedbackDialog } from "@/components/feedback-dialog";
import { supabase } from "@/integrations/supabase/client";
import { HOTEL_NAME, HOTEL_TAGLINE } from "@/lib/constants";
import hero from "@/assets/herotest.jpeg";
import g1 from "@/assets/gallery-1.jpg";
import g2 from "@/assets/gallery-2.jpg";
import g3 from "@/assets/gallery-3.jpg";
import g4 from "@/assets/gallery-4.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: `${HOTEL_NAME} — ${HOTEL_TAGLINE}` },
      { name: "description", content: `${HOTEL_NAME} hotel & restaurant — fine dining, comfortable stays, warm hospitality.` },
      { property: "og:title", content: HOTEL_NAME },
      { property: "og:description", content: HOTEL_TAGLINE },
    ],
  }),
  component: Index,
});

function Index() {
  const { data: discounts } = useQuery({
    queryKey: ["active-discounts"],
    queryFn: async () => {
      const { data } = await supabase
        .from("discounts")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      {/* Hero */}
      <section className="relative h-[78vh] min-h-[520px] w-full overflow-hidden">
        <img src={hero} alt="Restaurant interior" width={1920} height={1080} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/70" />
        <div className="relative z-10 mx-auto flex h-full max-w-4xl flex-col items-center justify-center px-6 text-center text-white">
          <Sparkles className="mb-4 h-8 w-8 text-accent" />
          <h1 className="font-serif text-5xl font-semibold tracking-tight sm:text-7xl">{HOTEL_NAME}</h1>
          <p className="mt-4 max-w-xl text-lg text-white/85">{HOTEL_TAGLINE}. Welcome to an evening crafted around you.</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg" className="h-12 px-8 text-base">
              <Link to="/menu"><Utensils className="mr-2 h-5 w-5" />View Menu</Link>
            </Button>
            <FeedbackDialog trigger={<Button size="lg" variant="outline" className="h-12 border-white/40 bg-white/10 px-6 text-white backdrop-blur hover:bg-white/20 hover:text-white">Leave Feedback</Button>} />
          </div>
        </div>
      </section>

      {/* Offers */}
      <section id="offers" className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="mb-10 text-center">
          <p className="text-sm font-medium uppercase tracking-widest text-accent">Today's Offers</p>
          <h2 className="mt-2 font-serif text-4xl font-semibold text-foreground">Curated for tonight</h2>
        </div>
        {discounts && discounts.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {discounts.map((d) => (
              <Card key={d.id} className="border-accent/30 bg-gradient-to-br from-card to-secondary/40 p-6">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-accent/20 px-3 py-1 text-xs font-medium text-accent-foreground">
                  <Clock className="h-3 w-3" /> Limited time
                </div>
                <h3 className="font-serif text-2xl font-semibold text-foreground">{d.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{d.description}</p>
              </Card>
            ))}
          </div>
        ) : (
          <p className="text-center text-muted-foreground">No active offers right now. Check back soon.</p>
        )}
      </section>

      {/* Gallery */}
      <section className="bg-secondary/40 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-10 text-center">
            <p className="text-sm font-medium uppercase tracking-widest text-accent">Gallery</p>
            <h2 className="mt-2 font-serif text-4xl font-semibold text-foreground">A glimpse inside</h2>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[g1, g2, g3, g4].map((src, i) => (
              <div key={i} className="aspect-square overflow-hidden rounded-xl shadow-md">
                <img src={src} alt={`Gallery ${i + 1}`} loading="lazy" width={1024} height={1024} className="h-full w-full object-cover transition duration-500 hover:scale-105" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="mx-auto max-w-5xl px-4 py-20 text-center sm:px-6">
        <p className="text-sm font-medium uppercase tracking-widest text-accent">About Us</p>
        <h2 className="mt-2 font-serif text-4xl font-semibold text-foreground">Where every meal becomes a memory</h2>
        <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
          {HOTEL_NAME} blends refined dining with warm, personal hospitality. From handcrafted biryanis to slow-cooked
          curries, our chefs build each plate with seasonal ingredients and traditional technique. Stay with us, dine with us —
          you'll be looked after like family.
        </p>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            { icon: Utensils, t: "Fine Dining", d: "Multi-cuisine menu, expertly prepared" },
            { icon: Sparkles, t: "Premium Rooms", d: "Restful suites with thoughtful amenities" },
            { icon: MapPin, t: "Events & Banquets", d: "Memorable celebrations, every detail covered" },
          ].map((s) => (
            <Card key={s.t} className="p-6 text-left">
              <s.icon className="h-6 w-6 text-accent" />
              <h3 className="mt-3 font-serif text-xl font-semibold">{s.t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary py-16 text-center text-primary-foreground">
        <h2 className="font-serif text-3xl font-semibold sm:text-4xl">Hungry? Take a look at our menu.</h2>
        <Button asChild size="lg" variant="secondary" className="mt-6 h-12 px-8 text-base">
          <Link to="/menu">View Menu</Link>
        </Button>
      </section>

      <footer className="border-t border-border/60 py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} {HOTEL_NAME}. All rights reserved.
      </footer>
    </div>
  );
}
