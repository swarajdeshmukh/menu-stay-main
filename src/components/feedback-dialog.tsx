import { useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";

const schema = z.object({
  customer_name: z.string().trim().min(2).max(80),
  whatsapp_number: z.string().trim().min(7).max(20).regex(/^[+0-9\s-]+$/, "Invalid phone"),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(500).default(""),
});

export function FeedbackDialog({ trigger }: { trigger?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse({
      customer_name: name,
      whatsapp_number: phone,
      rating,
      comment,
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please fill all fields");
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.from("feedback").insert(parsed.data);
    setSubmitting(false);
    if (error) return toast.error(error.message);
    toast.success("Thank you for your feedback!");
    setOpen(false);
    setName(""); setPhone(""); setRating(0); setComment("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? <Button variant="outline">Leave Feedback</Button>}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">Share your experience</DialogTitle>
          <DialogDescription>We'd love to hear how your visit was.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fb-name">Your name</Label>
            <Input id="fb-name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="fb-phone">WhatsApp number</Label>
            <Input id="fb-phone" value={phone} onChange={(e) => setPhone(e.target.value)} required maxLength={20} placeholder="+91 98765 43210" />
          </div>
          <div className="space-y-2">
            <Label>Rating</Label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className="rounded p-1 transition hover:scale-110"
                  aria-label={`${n} stars`}
                >
                  <Star
                    className={`h-7 w-7 ${n <= rating ? "fill-accent text-accent" : "text-muted-foreground"}`}
                  />
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="fb-comment">Comment (optional)</Label>
            <Textarea id="fb-comment" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={500} rows={3} />
          </div>
          <Button type="submit" disabled={submitting} className="w-full">
            {submitting ? "Sending..." : "Submit Feedback"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
