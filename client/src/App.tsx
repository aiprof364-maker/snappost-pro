import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import CookieConsent from "@/components/CookieConsent";
import { captureCampaignParams } from "@/lib/campaignParams";
import { trackGooglePageView } from "@/lib/googleAnalytics";
import { captureReferralCode } from "@/lib/referralCode";
import { lazy, Suspense, useEffect, useLayoutEffect } from "react";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";

// Each page is its own chunk. A marketing visit must not download dashboard,
// editor, admin, or charting code before the visitor navigates there.
const Home = lazy(() => import("./pages/Home"));
const Pricing = lazy(() => import("./pages/Pricing"));
const Features = lazy(() => import("./pages/Features"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Analytics = lazy(() => import("./pages/Analytics"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const AdminLeads = lazy(() => import("./pages/AdminLeads"));
const Contact = lazy(() => import("./pages/Contact"));
const Changelog = lazy(() => import("./pages/Changelog"));
const Privacy = lazy(() => import("./pages/Privacy"));
const DeleteAccount = lazy(() => import("./pages/DeleteAccount"));
const VerifyEmail = lazy(() => import("./pages/VerifyEmail"));
const Login = lazy(() => import("./pages/Login"));
const Contractors = lazy(() => import("./pages/Contractors"));
const Landscapers = lazy(() => import("./pages/Landscapers"));
const Hairdressers = lazy(() => import("./pages/Hairdressers"));
const FoodTrucks = lazy(() => import("./pages/FoodTrucks"));
const Realtors = lazy(() => import("./pages/Realtors"));
const Cleaners = lazy(() => import("./pages/Cleaners"));
const AutoDetailers = lazy(() => import("./pages/AutoDetailers"));
const PetGroomers = lazy(() => import("./pages/PetGroomers"));
const Painters = lazy(() => import("./pages/Painters"));
const Salons = lazy(() => import("./pages/Salons"));
const FreePreview = lazy(() => import("./pages/FreePreview"));
const FreePost = lazy(() => import("./pages/FreePost"));
const GuideWhatToPost = lazy(() => import("./pages/GuideWhatToPost"));
const GuidePaintersPosts = lazy(() => import("./pages/GuidePaintersPosts"));
const GuideCompare = lazy(() => import("./pages/GuideCompare"));
const GuidePostHelp = lazy(() => import("./pages/GuidePostHelp"));
const FreeCaptionGenerator = lazy(() => import("./pages/FreeCaptionGenerator"));
const FreeGbpDescriptionGenerator = lazy(
  () => import("./pages/FreeGbpDescriptionGenerator")
);
const FreeReviewLinkGenerator = lazy(
  () => import("./pages/FreeReviewLinkGenerator")
);
const GuideMetaSuite = lazy(() => import("./pages/GuideMetaSuite"));
const FreeSamplesHub = lazy(() => import("./pages/FreeSamplesHub"));
const FreeSampleTradieTracker = lazy(
  () => import("./pages/FreeSampleTradieTracker")
);
const FreeSampleAirbnbWelcomeBook = lazy(
  () => import("./pages/FreeSampleAirbnbWelcomeBook")
);
const FreeSampleAdhdPlanner = lazy(
  () => import("./pages/FreeSampleAdhdPlanner")
);
const FreeSampleChickenEggTracker = lazy(
  () => import("./pages/FreeSampleChickenEggTracker")
);
const FreeSampleCleaningKit = lazy(
  () => import("./pages/FreeSampleCleaningKit")
);
const FreeSampleGbpKit = lazy(() => import("./pages/FreeSampleGbpKit"));
const SalonBeautyKitPage = lazy(() => import("./pages/SalonBeautyKitPage"));
const MeetDavePaulaPage = lazy(() => import("./pages/MeetDavePaulaPage"));
const Terms = lazy(() => import("./pages/Terms"));
const DataDeletion = lazy(() => import("./pages/DataDeletion"));
const NotFound = lazy(() => import("./pages/NotFound"));

function PageFallback() {
  return <div className="min-h-screen bg-background" aria-busy="true" />;
}

function Router() {
  const [location] = useLocation();

  useLayoutEffect(() => {
    captureCampaignParams();
  }, [location]);

  useEffect(() => {
    trackGooglePageView();
    captureReferralCode();
  }, [location]);

  return (
    <Suspense fallback={<PageFallback />}>
      <Switch>
        <Route path={"/"} component={Home} />
        <Route path={"/features"} component={Features} />
        <Route path={"/contractors"} component={Contractors} />
        <Route path={"/landscapers"} component={Landscapers} />
        <Route path={"/hairdressers"} component={Hairdressers} />
        <Route path={"/food-trucks"} component={FoodTrucks} />
        <Route path={"/realtors"} component={Realtors} />
        <Route path={"/cleaners"} component={Cleaners} />
        <Route path={"/auto-detailers"} component={AutoDetailers} />
        <Route path={"/pet-groomers"} component={PetGroomers} />
        <Route path={"/painters"} component={Painters} />
        <Route path={"/salons"} component={Salons} />
        <Route path={"/preview"} component={FreePreview} />
        <Route path={"/pricing"} component={Pricing} />
        <Route path={"/dashboard"} component={Dashboard} />
        <Route path={"/analytics"} component={Analytics} />
        <Route path={"/admin"} component={AdminDashboard} />
        <Route path={"/admin/leads"} component={AdminLeads} />
        <Route path={"/contact"} component={Contact} />
        <Route path={"/changelog"} component={Changelog} />
        <Route path={"/free-post"} component={FreePost} />
        <Route
          path={"/guides/what-to-post-on-facebook-after-every-job"}
          component={GuideWhatToPost}
        />
        <Route
          path={"/guides/facebook-post-ideas-for-painters"}
          component={GuidePaintersPosts}
        />
        <Route
          path={"/guides/snap-post-pro-vs-buffer-canva-hootsuite"}
          component={GuideCompare}
        />
        <Route
          path={"/guides/snap-post-pro-vs-posthelp"}
          component={GuidePostHelp}
        />
        <Route
          path={"/free-caption-generator"}
          component={FreeCaptionGenerator}
        />
        <Route
          path={"/free-google-business-description-generator"}
          component={FreeGbpDescriptionGenerator}
        />
        <Route
          path={"/free-google-review-link-generator"}
          component={FreeReviewLinkGenerator}
        />
        <Route
          path={"/guides/snap-post-pro-vs-meta-business-suite"}
          component={GuideMetaSuite}
        />
        <Route path={"/free-samples"} component={FreeSamplesHub} />
        <Route
          path={"/free-samples/tradie-quote-tracker"}
          component={FreeSampleTradieTracker}
        />
        <Route
          path={"/free-samples/airbnb-welcome-book"}
          component={FreeSampleAirbnbWelcomeBook}
        />
        <Route
          path={"/free-samples/adhd-planner"}
          component={FreeSampleAdhdPlanner}
        />
        <Route
          path={"/free-samples/chicken-egg-tracker"}
          component={FreeSampleChickenEggTracker}
        />
        <Route
          path={"/free-samples/cleaning-business-kit"}
          component={FreeSampleCleaningKit}
        />
        <Route
          path={"/free-samples/google-business-profile-kit"}
          component={FreeSampleGbpKit}
        />
        <Route
          path={"/free-samples/salon-and-beauty-business-kit"}
          component={SalonBeautyKitPage}
        />
        <Route
          path={"/meet-dave-and-paula"}
          component={MeetDavePaulaPage}
        />
        <Route path={"/privacy"} component={Privacy} />
        <Route path={"/terms"} component={Terms} />
        <Route path={"/data-deletion"} component={DataDeletion} />
        <Route path={"/delete-account"} component={DeleteAccount} />
        <Route path={"/verify-email"} component={VerifyEmail} />
        <Route path={"/login"} component={Login} />
        <Route path={"/404"} component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <CookieConsent />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
