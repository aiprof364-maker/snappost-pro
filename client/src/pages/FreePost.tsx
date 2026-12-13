import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { CheckCircle2, ImagePlus, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function FreePost() {
  const [businessName, setBusinessName] = useState("");
  const [town, setTown] = useState("");
  const [trade, setTrade] = useState("");
  const [contact, setContact] = useState("");
  const [consent, setConsent] = useState(false);
  const [photo, setPhoto] = useState("");
  const [photoName, setPhotoName] = useState("");
  const [sent, setSent] = useState(false);

  const submit = trpc.agency.freeSample.useMutation({
    onSuccess: () => setSent(true),
    onError: e => toast.error(e.message),
  });

  const onPhoto = (file: File | undefined) => {
    if (!file) return;
    if (!["image/jpeg", "image/png"].includes(file.type)) {
      toast.error("Please use a JPG or PNG photo.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error("That photo is too large. Please use one under 8 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPhoto(String(reader.result ?? ""));
      setPhotoName(file.name);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="py-16 md:py-20">
          <div className="container max-w-xl">
            <div className="text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <ImagePlus className="h-6 w-6" />
              </span>
              <h1 className="font-display mt-4 text-3xl font-bold sm:text-4xl">
                Get my first post made free
              </h1>
              <p className="mt-3 text-muted-foreground">
                Send one photo of your finished work. We write the caption, add
                your branding, and send the finished post back for your
                approval. No card, no account.
              </p>
              <p className="mt-3 text-sm text-muted-foreground">
                Done-for-you posting after that: NZ$99/mo (US$59) for 8
                Facebook posts, or NZ$149/mo (US$89) for 12 Facebook +
                Instagram posts. Instagram is added when Meta approves our
                Instagram publishing permission. Nothing is published without
                your approval.
              </p>
            </div>

            {sent ? (
              <div className="mt-8 flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-8 text-center">
                <CheckCircle2 className="h-10 w-10 text-emerald-600" />
                <h2 className="font-display text-xl font-bold">Photo received</h2>
                <p className="text-muted-foreground">
                  Thanks. We will make your first branded post and send it back
                  for your approval.
                </p>
              </div>
            ) : (
              <form
                className="mt-8 space-y-4 rounded-xl border border-border bg-card p-6"
                onSubmit={e => {
                  e.preventDefault();
                  if (!photo) {
                    toast.error("Please add a photo of your finished work.");
                    return;
                  }
                  submit.mutate({
                    businessName,
                    town,
                    trade,
                    contact,
                    consent: true,
                    photo,
                  });
                }}
              >
                <div>
                  <Label htmlFor="photo">Photo of finished work</Label>
                  <Input
                    id="photo"
                    type="file"
                    accept="image/jpeg,image/png"
                    required
                    className="mt-1.5"
                    onChange={e => onPhoto(e.target.files?.[0])}
                  />
                  {photoName ? (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {photoName}
                    </p>
                  ) : null}
                </div>
                <div>
                  <Label htmlFor="businessName">Business name</Label>
                  <Input
                    id="businessName"
                    required
                    value={businessName}
                    onChange={e => setBusinessName(e.target.value)}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="town">Town</Label>
                  <Input
                    id="town"
                    required
                    value={town}
                    onChange={e => setTown(e.target.value)}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="trade">Trade</Label>
                  <Input
                    id="trade"
                    required
                    placeholder="e.g. painter, deck builder, hair salon"
                    value={trade}
                    onChange={e => setTrade(e.target.value)}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="contact">Email or mobile</Label>
                  <Input
                    id="contact"
                    required
                    value={contact}
                    onChange={e => setContact(e.target.value)}
                    className="mt-1.5"
                  />
                </div>
                <label className="flex items-start gap-3 text-sm text-muted-foreground">
                  <Checkbox
                    checked={consent}
                    onCheckedChange={v => setConsent(v === true)}
                    required
                    aria-label="Consent"
                  />
                  <span>
                    This is my own work photo (or I have permission to use it),
                    and SnapPost Pro may use it to make my free post and contact
                    me about it. See our{" "}
                    <a href="/privacy" className="underline">
                      privacy policy
                    </a>
                    .
                  </span>
                </label>
                <Button
                  type="submit"
                  className="w-full"
                  disabled={submit.isPending || !consent}
                >
                  {submit.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Make my first post free"
                  )}
                </Button>
              </form>
            )}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
