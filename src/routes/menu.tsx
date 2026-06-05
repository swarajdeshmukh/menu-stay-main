import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { SiteHeader } from "@/components/site-header";
import { FeedbackDialog } from "@/components/feedback-dialog";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { HOTEL_NAME } from "@/lib/constants";
import { Leaf, Drumstick, MessageSquare } from "lucide-react";

export const Route = createFileRoute("/menu")({
  head: () => ({
    meta: [
      { title: `Menu — ${HOTEL_NAME}` },
      { name: "description", content: "Browse our full digital menu — starters, mains, biryani, desserts and more." },
    ],
  }),
  component: MenuPage,
});

function MenuPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["menu"],
    queryFn: async () => {
      const [{ data: cats }, { data: items }] = await Promise.all([
        supabase.from("menu_categories").select("*").order("sort_order"),
        supabase.from("menu_items").select("*").eq("is_available", true).order("sort_order"),
      ]);
      return { cats: cats ?? [], items: items ?? [] };
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <section className="border-b border-border/60 bg-secondary/30 py-12 text-center">
        <p className="text-sm font-medium uppercase tracking-widest text-accent">Digital Menu</p>
        <h1 className="mt-2 font-serif text-5xl font-semibold text-foreground">Our Menu</h1>
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">Browse the menu and order through your server.</p>
      </section>

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        {isLoading && <p className="text-center text-muted-foreground">Loading menu…</p>}
        {!isLoading && data?.cats.map((cat) => {
          const items = data.items.filter((i) => i.category_id === cat.id);
          if (items.length === 0) return null;
          return (
            <section key={cat.id} className="mb-14">
              <h2 className="mb-6 border-b border-border pb-2 font-serif text-3xl font-semibold text-foreground">{cat.name}</h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((it) => (
                  <Card key={it.id} className="overflow-hidden p-0">
                    {it.image_url ? (
                      <div className="aspect-video w-full overflow-hidden bg-muted">
                        <img src={it.image_url} alt={it.name} loading="lazy" className="h-full w-full object-cover" />
                      </div>
                    ) : null}
                    <div className="space-y-2 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-serif text-lg font-semibold leading-tight">{it.name}</h3>
                        <Badge variant={it.is_veg ? "secondary" : "destructive"} className="shrink-0 gap-1">
                          {it.is_veg ? <Leaf className="h-3 w-3" /> : <Drumstick className="h-3 w-3" />}
                          {it.is_veg ? "Veg" : "Non-Veg"}
                        </Badge>
                      </div>
                      {it.description && <p className="text-sm text-muted-foreground">{it.description}</p>}
                      <p className="pt-1 text-lg font-semibold text-primary">₹{Number(it.price).toFixed(0)}</p>
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          );
        })}
        {!isLoading && (data?.items.length ?? 0) === 0 && (
          <p className="text-center text-muted-foreground">Menu is being prepared. Please check back soon.</p>
        )}
      </main>

      <div className="fixed bottom-6 right-6 z-30">
        <FeedbackDialog trigger={<Button size="lg" className="h-14 rounded-full px-6 shadow-lg"><MessageSquare className="mr-2 h-5 w-5" />Feedback</Button>} />
      </div>
    </div>
  );
}
