import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { captureCampaignParams } from "@/lib/campaignParams";
import { trpc } from "@/lib/trpc";
import { CheckCircle2, ImagePlus, Loader2, Play } from "lucide-react";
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
  const [heardAbout, setHeardAbout] = useState("");
  const [playingExample, setPlayingExample] = useState(false);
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
                Get a free sample Reel from your job photo
              </h1>
              <p className="mt-3 text-muted-foreground">
                Send one photo of finished work. We make a sample Reel + branded
                post and send it back for approval. No card, no account.
              </p>
              <figure className="mx-auto mt-6 max-w-[280px]">
                <div className="relative aspect-[9/16] overflow-hidden rounded-2xl border border-border bg-black">
                  {playingExample ? (
                    <iframe
                      className="absolute inset-0 h-full w-full"
                      src="https://www.youtube-nocookie.com/embed/maBuOQbWHDk?autoplay=1&rel=0"
                      title="Example sample Reel"
                      allow="autoplay; encrypted-media; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <button
                      type="button"
                      className="group absolute inset-0 h-full w-full"
                      onClick={() => setPlayingExample(true)}
                      aria-label="Play example sample Reel"
                    >
                      <img
                        src="https://i.ytimg.com/vi/maBuOQbWHDk/oar2.jpg"
                        alt="Example Reel made from a sample job photo"
                        className="h-full w-full object-cover"
                        width={1080}
                        height={1920}
                      />
                      <span className="absolute inset-0 flex items-center justify-center bg-black/20">
                        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-black shadow-lg transition group-hover:scale-105">
                          <Play className="ml-1 h-6 w-6 fill-current" />
                        </span>
                      </span>
                    </button>
                  )}
                </div>
                <figcaption className="mt-2 text-sm text-muted-foreground">
                  Example — made from a sample job photo
                </figcaption>
              </figure>
              <ol className="mx-auto mt-6 grid max-w-lg gap-2 text-left text-sm sm:grid-cols-3 sm:text-center">
                <li>
                  <strong>1.</strong> Upload photo
                </li>
                <li>
                  <strong>2.</strong> We make Reel + post
                </li>
                <li>
                  <strong>3.</strong> You approve/post
                </li>
              </ol>
              <p className="mt-5 text-sm text-muted-foreground">
                After your free sample: Posting+Video founding pilot is
                US$249/mo for 4 Reels + 4 posts. Posting-only is NZ$99/mo
                (US$59) for 8 Facebook posts, or NZ$149/mo (US$89) for 12
                Facebook + Instagram posts. Instagram is added when Meta
                approves our Instagram publishing permission. Nothing is
                published without your approval.
              </p>
            </div>

            {sent ? (
              <div className="mt-8 flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-8 text-center">
                <CheckCircle2 className="h-10 w-10 text-emerald-600" />
                <h2 className="font-display text-xl font-bold">
                  Photo received
                </h2>
                <p className="text-muted-foreground">
                  Thanks. We will make your sample Reel + branded post and send
                  it back for your approval.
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
                    heardAbout: heardAbout.trim() || undefined,
                    campaign: captureCampaignParams(),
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
                <div>
                  <Label htmlFor="heardAbout">
                    How did you hear about us? (optional)
                  </Label>
                  <Input
                    id="heardAbout"
                    value={heardAbout}
                    onChange={e => setHeardAbout(e.target.value)}
                    placeholder="e.g. YouTube, Facebook group, email"
                    maxLength={120}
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
                    and SnapPost Pro may use it to make my free sample Reel and
                    post and contact me about it. See our{" "}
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
                    "Make my free sample Reel"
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
