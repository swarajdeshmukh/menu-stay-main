import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import {
  LogOut, Users, Star, MessageSquare, Tag, Plus, Pencil, Trash2, Upload, Settings, Utensils,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { ThemeToggle } from "@/components/theme-toggle";
import { supabase } from "@/integrations/supabase/client";
import { emailToUsername, HOTEL_NAME } from "@/lib/constants";
import { updateAdminCredentials } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin")({
  component: AdminPage,
});

function AdminPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) setUser({ id: data.user.id, email: data.user.email ?? "" });
    });
  }, []);

  const stats = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [fb, disc] = await Promise.all([
        supabase.from("feedback").select("rating, customer_name"),
        supabase.from("discounts").select("id").eq("is_active", true),
      ]);
      const ratings = fb.data?.map((f) => f.rating) ?? [];
      const avg = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
      const uniq = new Set(fb.data?.map((f) => f.customer_name) ?? []).size;
      return { totalFeedback: ratings.length, avgRating: avg, totalCustomers: uniq, activeDiscounts: disc.data?.length ?? 0 };
    },
  });

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  };

  return (
    <div className="min-h-screen bg-secondary/30">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <Utensils className="h-5 w-5 text-accent" />
            <h1 className="font-serif text-xl font-semibold">{HOTEL_NAME} Admin</h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-sm text-muted-foreground sm:inline">@{emailToUsername(user?.email)}</span>
            <ThemeToggle />
            <Button variant="outline" size="sm" onClick={signOut}><LogOut className="mr-2 h-4 w-4" />Sign out</Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="flex-wrap">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="menu">Menu</TabsTrigger>
            <TabsTrigger value="discounts">Discounts</TabsTrigger>
            <TabsTrigger value="feedback">Feedback</TabsTrigger>
            <TabsTrigger value="settings"><Settings className="mr-1 h-4 w-4" />Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <StatCard icon={Users} label="Total Customers" value={stats.data?.totalCustomers ?? 0} />
              <StatCard icon={MessageSquare} label="Total Feedback" value={stats.data?.totalFeedback ?? 0} />
              <StatCard icon={Star} label="Avg Rating" value={(stats.data?.avgRating ?? 0).toFixed(1)} />
              <StatCard icon={Tag} label="Active Discounts" value={stats.data?.activeDiscounts ?? 0} />
            </div>
          </TabsContent>

          <TabsContent value="menu"><MenuManager /></TabsContent>
          <TabsContent value="discounts"><DiscountManager onChange={() => qc.invalidateQueries({ queryKey: ["admin-stats"] })} /></TabsContent>
          <TabsContent value="feedback"><FeedbackList /></TabsContent>
          <TabsContent value="settings">{user && <SettingsPanel userId={user.id} currentUsername={emailToUsername(user.email)} />}</TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string | number }) {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 font-serif text-3xl font-semibold">{value}</p>
        </div>
        <Icon className="h-8 w-8 text-accent" />
      </div>
    </Card>
  );
}

// ---------- MENU MANAGEMENT ----------
function MenuManager() {
  const qc = useQueryClient();
  const cats = useQuery({
    queryKey: ["adm-cats"],
    queryFn: async () => (await supabase.from("menu_categories").select("*").order("sort_order")).data ?? [],
  });
  const items = useQuery({
    queryKey: ["adm-items"],
    queryFn: async () => (await supabase.from("menu_items").select("*").order("sort_order")).data ?? [],
  });
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["adm-cats"] });
    qc.invalidateQueries({ queryKey: ["adm-items"] });
    qc.invalidateQueries({ queryKey: ["menu"] });
  };

  return (
    <div className="space-y-8">
      <Card className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold">Categories</h2>
          <CategoryDialog onSaved={refresh} />
        </div>
        <div className="flex flex-wrap gap-2">
          {cats.data?.map((c) => (
            <div key={c.id} className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2">
              <span className="text-sm font-medium">{c.name}</span>
              <CategoryDialog category={c} onSaved={refresh} />
              <Button size="icon" variant="ghost" className="h-7 w-7" onClick={async () => {
                if (!confirm(`Delete category "${c.name}"?`)) return;
                const { error } = await supabase.from("menu_categories").delete().eq("id", c.id);
                if (error) toast.error(error.message); else { toast.success("Deleted"); refresh(); }
              }}><Trash2 className="h-3 w-3" /></Button>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold">Menu Items</h2>
          <ItemDialog categories={cats.data ?? []} onSaved={refresh} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.data?.map((it) => (
            <Card key={it.id} className="overflow-hidden p-0">
              {it.image_url && <img src={it.image_url} alt={it.name} className="aspect-video w-full object-cover" />}
              <div className="space-y-2 p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold">{it.name}</p>
                  <Badge variant={it.is_veg ? "secondary" : "destructive"}>{it.is_veg ? "Veg" : "Non-Veg"}</Badge>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2">{it.description}</p>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-primary">₹{Number(it.price).toFixed(0)}</span>
                  <div className="flex gap-1">
                    <ItemDialog categories={cats.data ?? []} item={it} onSaved={refresh} />
                    <Button size="icon" variant="ghost" className="h-8 w-8" onClick={async () => {
                      if (!confirm(`Delete "${it.name}"?`)) return;
                      const { error } = await supabase.from("menu_items").delete().eq("id", it.id);
                      if (error) toast.error(error.message); else { toast.success("Deleted"); refresh(); }
                    }}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
        {(items.data?.length ?? 0) === 0 && <p className="text-center text-sm text-muted-foreground">No items yet. Add your first dish.</p>}
      </Card>
    </div>
  );
}

function CategoryDialog({ category, onSaved }: { category?: { id: string; name: string; sort_order: number }; onSaved: () => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(category?.name ?? "");
  const [sort, setSort] = useState(category?.sort_order ?? 0);
  const save = async () => {
    if (!name.trim()) return toast.error("Name required");
    const payload = { name: name.trim(), sort_order: sort };
    const res = category
      ? await supabase.from("menu_categories").update(payload).eq("id", category.id)
      : await supabase.from("menu_categories").insert(payload);
    if (res.error) return toast.error(res.error.message);
    toast.success("Saved"); setOpen(false); onSaved();
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {category ? <Button size="icon" variant="ghost" className="h-7 w-7"><Pencil className="h-3 w-3" /></Button> : <Button size="sm"><Plus className="mr-1 h-4 w-4" />Add Category</Button>}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>{category ? "Edit" : "New"} category</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div><Label>Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div><Label>Sort order</Label><Input type="number" value={sort} onChange={(e) => setSort(Number(e.target.value))} /></div>
        </div>
        <DialogFooter><Button onClick={save}>Save</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

type Cat = { id: string; name: string };
type Item = { id: string; name: string; description: string; price: number; image_url: string | null; is_veg: boolean; category_id: string | null; sort_order: number };

function ItemDialog({ categories, item, onSaved }: { categories: Cat[]; item?: Item; onSaved: () => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(item?.name ?? "");
  const [desc, setDesc] = useState(item?.description ?? "");
  const [price, setPrice] = useState<number>(item?.price ?? 0);
  const [veg, setVeg] = useState(item?.is_veg ?? true);
  const [catId, setCatId] = useState(item?.category_id ?? categories[0]?.id ?? "");
  const [imgUrl, setImgUrl] = useState(item?.image_url ?? "");
  const [uploading, setUploading] = useState(false);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const path = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, "_")}`;
    const { error: upErr } = await supabase.storage.from("menu-images").upload(path, file, { upsert: true });
    if (upErr) { setUploading(false); return toast.error(upErr.message); }
    const { data: signed } = await supabase.storage.from("menu-images").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
    setUploading(false);
    if (signed?.signedUrl) { setImgUrl(signed.signedUrl); toast.success("Image uploaded"); }
    else toast.error("Could not get image URL");
  };

  const save = async () => {
    if (!name.trim() || !catId) return toast.error("Name and category required");
    const payload = { name: name.trim(), description: desc, price, is_veg: veg, category_id: catId, image_url: imgUrl || null };
    const res = item
      ? await supabase.from("menu_items").update(payload).eq("id", item.id)
      : await supabase.from("menu_items").insert(payload);
    if (res.error) return toast.error(res.error.message);
    toast.success("Saved"); setOpen(false); onSaved();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {item ? <Button size="icon" variant="ghost" className="h-8 w-8"><Pencil className="h-4 w-4" /></Button> : <Button size="sm"><Plus className="mr-1 h-4 w-4" />Add Item</Button>}
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{item ? "Edit" : "New"} menu item</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div><Label>Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div><Label>Description</Label><Textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={2} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Price (₹)</Label><Input type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} /></div>
            <div>
              <Label>Category</Label>
              <Select value={catId} onValueChange={setCatId}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Switch checked={veg} onCheckedChange={setVeg} id="veg" />
            <Label htmlFor="veg">Vegetarian</Label>
          </div>
          <div>
            <Label>Image</Label>
            {imgUrl && <img src={imgUrl} alt="" className="mb-2 mt-1 aspect-video w-full rounded object-cover" />}
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded border border-dashed border-border p-3 text-sm text-muted-foreground hover:bg-muted">
              <Upload className="h-4 w-4" />{uploading ? "Uploading…" : "Upload image"}
              <input type="file" accept="image/*" className="hidden" onChange={onFile} />
            </label>
          </div>
        </div>
        <DialogFooter><Button onClick={save} disabled={uploading}>Save</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ---------- DISCOUNTS ----------
function DiscountManager({ onChange }: { onChange: () => void }) {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["adm-disc"],
    queryFn: async () => (await supabase.from("discounts").select("*").order("created_at", { ascending: false })).data ?? [],
  });
  const refresh = () => { qc.invalidateQueries({ queryKey: ["adm-disc"] }); qc.invalidateQueries({ queryKey: ["active-discounts"] }); onChange(); };

  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-serif text-xl font-semibold">Discounts & Offers</h2>
        <DiscountDialog onSaved={refresh} />
      </div>
      <div className="space-y-3">
        {data?.map((d) => (
          <Card key={d.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-semibold">{d.title}</p>
                {d.is_active ? <Badge>Active</Badge> : <Badge variant="secondary">Inactive</Badge>}
              </div>
              <p className="text-sm text-muted-foreground">{d.description}</p>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={d.is_active} onCheckedChange={async (v) => {
                await supabase.from("discounts").update({ is_active: v }).eq("id", d.id); refresh();
              }} />
              <DiscountDialog discount={d} onSaved={refresh} />
              <Button size="icon" variant="ghost" onClick={async () => {
                if (!confirm("Delete this offer?")) return;
                await supabase.from("discounts").delete().eq("id", d.id); refresh();
              }}><Trash2 className="h-4 w-4" /></Button>
            </div>
          </Card>
        ))}
        {(data?.length ?? 0) === 0 && <p className="text-center text-sm text-muted-foreground">No offers yet.</p>}
      </div>
    </Card>
  );
}

function DiscountDialog({ discount, onSaved }: { discount?: { id: string; title: string; description: string; is_active: boolean }; onSaved: () => void }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(discount?.title ?? "");
  const [desc, setDesc] = useState(discount?.description ?? "");
  const [active, setActive] = useState(discount?.is_active ?? true);
  const save = async () => {
    if (!title.trim()) return toast.error("Title required");
    const payload = { title: title.trim(), description: desc, is_active: active };
    const res = discount
      ? await supabase.from("discounts").update(payload).eq("id", discount.id)
      : await supabase.from("discounts").insert(payload);
    if (res.error) return toast.error(res.error.message);
    toast.success("Saved"); setOpen(false); onSaved();
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {discount ? <Button size="icon" variant="ghost"><Pencil className="h-4 w-4" /></Button> : <Button size="sm"><Plus className="mr-1 h-4 w-4" />Add Offer</Button>}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>{discount ? "Edit" : "New"} offer</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div><Label>Title</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="10% Off Today" /></div>
          <div><Label>Description</Label><Textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={3} /></div>
          <div className="flex items-center gap-2"><Switch checked={active} onCheckedChange={setActive} id="da" /><Label htmlFor="da">Active</Label></div>
        </div>
        <DialogFooter><Button onClick={save}>Save</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ---------- FEEDBACK ----------
function FeedbackList() {
  const { data } = useQuery({
    queryKey: ["adm-fb"],
    queryFn: async () => (await supabase.from("feedback").select("*").order("created_at", { ascending: false })).data ?? [],
  });
  return (
    <Card className="p-6">
      <h2 className="mb-4 font-serif text-xl font-semibold">Customer Feedback</h2>
      <div className="space-y-3">
        {data?.map((f) => (
          <Card key={f.id} className="p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-semibold">{f.customer_name}</p>
                <p className="text-sm text-muted-foreground">{f.whatsapp_number}</p>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`h-4 w-4 ${i < f.rating ? "fill-accent text-accent" : "text-muted-foreground"}`} />
                  ))}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{new Date(f.created_at).toLocaleDateString()}</p>
              </div>
            </div>
            {f.comment && <p className="mt-2 text-sm">{f.comment}</p>}
          </Card>
        ))}
        {(data?.length ?? 0) === 0 && <p className="text-center text-sm text-muted-foreground">No feedback yet.</p>}
      </div>
    </Card>
  );
}

// ---------- SETTINGS ----------
function SettingsPanel({ userId, currentUsername }: { userId: string; currentUsername: string }) {
  const [username, setUsername] = useState(currentUsername);
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const updateCreds = useServerFn(updateAdminCredentials);
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateCreds({ data: { userId, username: username !== currentUsername ? username : undefined, password: password || undefined } });
      toast.success("Credentials updated. Please sign in again.");
      await supabase.auth.signOut();
      window.location.href = "/auth";
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally { setSaving(false); }
  };
  return (
    <Card className="max-w-md p-6">
      <h2 className="mb-4 font-serif text-xl font-semibold">Account Settings</h2>
      <form onSubmit={save} className="space-y-4">
        <div><Label>Username</Label><Input value={username} onChange={(e) => setUsername(e.target.value)} pattern="[a-zA-Z0-9_]+" minLength={3} /></div>
        <div><Label>New Password (leave blank to keep)</Label><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} /></div>
        <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Update Credentials"}</Button>
      </form>
    </Card>
  );
}
